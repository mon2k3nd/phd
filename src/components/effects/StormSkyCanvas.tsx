"use client";

import { useEffect, useRef } from "react";

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
  depthFrac: number;
}

interface LightningBolt {
  segments: BoltSegment[];
  originX: number;
  originY: number;
  life: number;
  maxLife: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
}

function buildJaggedBolt(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  width: number,
  alpha: number,
  depth: number,
  maxDepth: number,
  fStart: number,
  fEnd: number,
  out: BoltSegment[],
) {
  if (displace < 4 || depth >= maxDepth) {
    out.push({ x1, y1, x2, y2, width, alpha, depthFrac: fStart });
    return;
  }

  const kick = (Math.random() - 0.5) * 2.0;
  const sharp = Math.sign(kick) * Math.pow(Math.abs(kick), 0.72);
  const midX = (x1 + x2) * 0.5 + sharp * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.24;
  const fMid = (fStart + fEnd) * 0.5;

  const nextW = Math.max(0.45, width * 0.91);
  buildJaggedBolt(x1, y1, midX, midY, displace * 0.56, width, alpha, depth + 1, maxDepth, fStart, fMid, out);
  buildJaggedBolt(midX, midY, x2, y2, displace * 0.56, nextW, alpha * 0.96, depth + 1, maxDepth, fMid, fEnd, out);

  if (depth >= 1 && depth <= 4 && Math.random() < 0.34) {
    const dir = Math.random() > 0.5 ? 1 : -1;
    const angle = dir * (0.28 + Math.random() * 0.55);
    const len = Math.hypot(x2 - x1, y2 - y1) * (0.55 + Math.random() * 0.55);
    const bx = midX + Math.sin(angle) * len;
    const by = midY + Math.cos(angle) * len * 0.92;
    buildJaggedBolt(
      midX,
      midY,
      bx,
      by,
      displace * 0.44,
      Math.max(0.35, width * 0.44),
      alpha * 0.62,
      depth + 2,
      maxDepth,
      fMid,
      Math.min(1, fMid + 0.32),
      out,
    );
  }
}

// Fast precomputed tileable 256x256 2-channel noise LUT (runs once at mount, ~50x faster than per-pixel FBM)
function buildStormNoiseLUT(size = 256): Uint8Array {
  const data = new Uint8Array(size * size * 4);
  const grid = (period: number, seed: number) => {
    const out = new Float32Array(size * size);
    const h = (x: number, y: number) => {
      const gx = ((x % period) + period) % period;
      const gy = ((y % period) + period) % period;
      let n = Math.imul(gx * 374761393 + gy * 668265263 + seed * 1442695041, 1274126177);
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * period;
      const iy = Math.floor(fy);
      const ty = fy - iy;
      const sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * period;
        const ix = Math.floor(fx);
        const tx = fx - ix;
        const sx = tx * tx * (3 - 2 * tx);
        const a = h(ix, iy);
        const b = h(ix + 1, iy);
        const c = h(ix, iy + 1);
        const d = h(ix + 1, iy + 1);
        out[y * size + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
      }
    }
    return out;
  };

  const o1 = grid(4, 11);
  const o2 = grid(8, 29);
  const o3 = grid(16, 47);
  const o4 = grid(32, 83);
  for (let i = 0; i < size * size; i++) {
    const base = o1[i]! * 0.52 + o2[i]! * 0.28 + o3[i]! * 0.14 + o4[i]! * 0.06;
    const fine = o2[i]! * 0.45 + o3[i]! * 0.35 + o4[i]! * 0.20;
    data[i * 4] = Math.round(base * 255);
    data[i * 4 + 1] = Math.round(fine * 255);
    data[i * 4 + 2] = Math.round(o3[i]! * 255);
    data[i * 4 + 3] = 255;
  }
  return data;
}

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(pos_fix(aPos), 0.0, 1.0);
}`.replace("pos_fix(aPos)", "aPos");

const FRAG_SRC = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uNoiseTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uFlash;
uniform vec2 uFlashPos;

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(1.0, uRes.y);

  // Moody deep pre-rain storm sky
  vec3 zenith = vec3(0.018, 0.032, 0.065);
  vec3 midSky = vec3(0.042, 0.072, 0.130);
  vec3 horizon = vec3(0.085, 0.128, 0.205);
  vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.55, uv.y));
  sky = mix(sky, zenith, smoothstep(0.48, 1.0, uv.y));

  // Ultra-fast 3-tap LUT cloud sampling (zero per-pixel FBM loops!)
  vec2 q = vec2(uv.x * aspect * 0.32 + uTime * 0.012, (1.0 - uv.y) * 0.48 + uTime * 0.003);
  vec4 t1 = texture(uNoiseTex, q);
  vec4 t2 = texture(uNoiseTex, q * 2.15 + vec2(t1.g * 0.14 - uTime * 0.018, t1.r * 0.10));
  vec4 t3 = texture(uNoiseTex, q * 4.4 - vec2(uTime * 0.025, 0.0));

  float n1 = t1.r * 0.58 + t2.g * 0.30 + t3.b * 0.12;
  float cloudMask = smoothstep(0.28, 0.78, n1);
  float density = cloudMask * mix(0.40, 1.0, smoothstep(0.06, 0.88, uv.y));

  vec3 cloudDark = vec3(0.024, 0.036, 0.065);
  vec3 cloudMid = vec3(0.078, 0.112, 0.175);
  vec3 cloudCol = mix(cloudMid, cloudDark, smoothstep(0.32, 0.76, n1));

  // Localized subtle sheet-lightning scatter in upper cloud deck
  vec2 flashDelta = vec2((uv.x - uFlashPos.x) * aspect, (uv.y - uFlashPos.y) * 1.45);
  float flashDist = length(flashDelta);
  float scatter = exp(-flashDist * 4.2) * uFlash * (1.0 - n1 * 0.55);
  vec3 lightningTint = vec3(0.52, 0.72, 0.98);

  sky += lightningTint * scatter * 0.22;
  cloudCol += lightningTint * scatter * 0.42;

  vec3 col = mix(sky, cloudCol, density * 0.92);
  float mist = smoothstep(0.28, 0.0, uv.y) * 0.14;
  col = mix(col, vec3(0.10, 0.15, 0.24), mist);
  col = col / (1.0 + col * 0.45);

  fragColor = vec4(col, 1.0);
}`;

export function StormSkyCanvas({
  onBoltStrike,
}: {
  onBoltStrike?: () => void;
}) {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onBoltStrikeRef = useRef(onBoltStrike);

  useEffect(() => {
    onBoltStrikeRef.current = onBoltStrike;
  }, [onBoltStrike]);

  useEffect(() => {
    // Pause background sunlit WebGL sky while 404 storm sky is mounted
    document.documentElement.dataset.phdStorm = "1";

    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas) {
      return () => {
        delete document.documentElement.dataset.phdStorm;
      };
    }

    const gl = glCanvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    const ctx = fxCanvas.getContext("2d");
    if (!ctx) {
      return () => {
        delete document.documentElement.dataset.phdStorm;
      };
    }

    let prog: WebGLProgram | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uFlash: WebGLUniformLocation | null = null;
    let uFlashPos: WebGLUniformLocation | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let tex: WebGLTexture | null = null;

    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            uRes = gl.getUniformLocation(prog, "uRes");
            uTime = gl.getUniformLocation(prog, "uTime");
            uFlash = gl.getUniformLocation(prog, "uFlash");
            uFlashPos = gl.getUniformLocation(prog, "uFlashPos");

            tex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              256,
              256,
              0,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              buildStormNoiseLUT(256),
            );
            gl.useProgram(prog);
            gl.uniform1i(gl.getUniformLocation(prog, "uNoiseTex"), 0);

            vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW,
            );
            const loc = gl.getAttribLocation(prog, "aPos");
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
          } else {
            prog = null;
          }
        }
      }
    }

    let width = 0;
    let height = 0;
    let rafId = 0;

    const drops: RainDrop[] = [];
    const bolts: LightningBolt[] = [];
    let skyFlash = 0;
    let flashNormX = 0.2;
    let flashNormY = 0.88;
    let nextStrikeIn = 0.6;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      // Soft clouds look identical at 0.55x resolution while cutting GPU fill-rate by ~4x
      const glScale = 0.55;
      glCanvas.width = Math.max(1, Math.floor(width * glScale));
      glCanvas.height = Math.max(1, Math.floor(height * glScale));
      glCanvas.style.width = `${width}px`;
      glCanvas.style.height = `${height}px`;
      if (gl) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }

      // 1x DPR for fast 2D rain & lightning overlay (zero shadowBlur!)
      fxCanvas.width = Math.max(1, width);
      fxCanvas.height = Math.max(1, height);
      fxCanvas.style.width = `${width}px`;
      fxCanvas.style.height = `${height}px`;

      drops.length = 0;
      const dropCount = width < 768 ? 55 : 95;
      for (let i = 0; i < dropCount; i++) {
        const depth = Math.random();
        drops.push({
          x: Math.random() * (width + 260),
          y: Math.random() * height,
          len: 14 + depth * 24,
          speed: 860 + depth * 580,
          alpha: 0.06 + depth * 0.14,
          width: 0.7 + depth * 0.65,
        });
      }
    };

    const spawnStrike = () => {
      const leftSide = Math.random() > 0.5;
      const originX = leftSide
        ? width * (0.08 + Math.random() * 0.22)
        : width * (0.70 + Math.random() * 0.22);
      const originY = height * (0.02 + Math.random() * 0.11);
      const endX = originX + (Math.random() - 0.5) * Math.min(200, width * 0.18);
      const endY = height * (0.74 + Math.random() * 0.26);

      const segments: BoltSegment[] = [];
      buildJaggedBolt(
        originX,
        originY,
        endX,
        endY,
        Math.min(90, width * 0.10),
        2.3,
        1,
        0,
        7,
        0,
        1,
        segments,
      );

      bolts.push({
        segments,
        originX,
        originY,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.14,
      });

      skyFlash = 0.85;
      flashNormX = originX / Math.max(1, width);
      flashNormY = 1.0 - originY / Math.max(1, height);
      onBoltStrikeRef.current?.();
    };

    resize();
    window.addEventListener("resize", resize);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      nextStrikeIn -= dt;
      if (nextStrikeIn <= 0) {
        spawnStrike();
        if (Math.random() < 0.32) {
          window.setTimeout(() => spawnStrike(), 150);
        }
        nextStrikeIn = 2.4 + Math.random() * 3.2;
      }

      skyFlash = Math.max(0, skyFlash - dt * 3.4);

      if (gl && prog && vao) {
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.uniform1f(uTime, (now - startTime) * 0.001);
        gl.uniform1f(uFlash, skyFlash);
        gl.uniform2f(uFlashPos, flashNormX, flashNormY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]!;
        b.life += dt;
        if (b.life >= b.maxLife) {
          bolts.splice(i, 1);
          continue;
        }
        const p = b.life / b.maxLife;
        const leaderReach = Math.min(1, p / 0.12);
        const flicker =
          p < 0.12
            ? 0.72
            : p < 0.28
              ? 1.0
              : p < 0.42
                ? 0.18
                : p < 0.60
                  ? 0.90
                  : Math.max(0, 1 - (p - 0.60) / 0.40);

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Fast multi-stroke plasma glow (NO shadowBlur — 100x faster!)
        for (const s of b.segments) {
          if (s.depthFrac > leaderReach) continue;
          ctx.strokeStyle = `rgba(96, 165, 250, ${s.alpha * flicker * 0.24})`;
          ctx.lineWidth = s.width * 4.2;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(147, 197, 253, ${s.alpha * flicker * 0.55})`;
          ctx.lineWidth = s.width * 2.0;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha * flicker})`;
          ctx.lineWidth = s.width * 0.85;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Batched rain streaks (single beginPath per frame!)
      ctx.strokeStyle = `rgba(203, 213, 225, ${0.14 + skyFlash * 0.12})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of drops) {
        d.x -= d.speed * 0.22 * dt;
        d.y += d.speed * dt;
        if (d.y > height + 30 || d.x < -40) {
          d.x = Math.random() * (width + 260);
          d.y = -20 - Math.random() * 80;
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
      }
      ctx.stroke();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      delete document.documentElement.dataset.phdStorm;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[#060C18]">
      <canvas ref={glCanvasRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={fxCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
