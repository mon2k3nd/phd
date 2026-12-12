"use client";

import { useEffect, useRef } from "react";

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
  depthFrac: number; // 0 = cloud origin, 1 = ground/bottom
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
  if (displace < 3.5 || depth >= maxDepth) {
    out.push({ x1, y1, x2, y2, width, alpha, depthFrac: fStart });
    return;
  }

  // Biased angular kick creates realistic sharp dog-legs instead of smooth sine waves
  const kick = (Math.random() - 0.5) * 2.0;
  const sharp = Math.sign(kick) * Math.pow(Math.abs(kick), 0.72);
  const midX = (x1 + x2) * 0.5 + sharp * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.24;
  const fMid = (fStart + fEnd) * 0.5;

  const nextW = Math.max(0.45, width * 0.91);
  buildJaggedBolt(
    x1,
    y1,
    midX,
    midY,
    displace * 0.56,
    width,
    alpha,
    depth + 1,
    maxDepth,
    fStart,
    fMid,
    out,
  );
  buildJaggedBolt(
    midX,
    midY,
    x2,
    y2,
    displace * 0.56,
    nextW,
    alpha * 0.96,
    depth + 1,
    maxDepth,
    fMid,
    fEnd,
    out,
  );

  // Realistic downward forked branches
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

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uFlash;
uniform vec2 uFlashPos;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(11.3, 7.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);

  // Moody deep pre-rain storm sky
  vec3 zenith = vec3(0.018, 0.032, 0.065);
  vec3 midSky = vec3(0.042, 0.072, 0.130);
  vec3 horizon = vec3(0.085, 0.128, 0.205);
  vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.55, uv.y));
  sky = mix(sky, zenith, smoothstep(0.48, 1.0, uv.y));

  // Turbulent cumulonimbus storm deck
  vec2 q = vec2(p.x * 1.18 + uTime * 0.025, (1.0 - uv.y) * 2.25 + uTime * 0.007);
  float warp = fbm(q * 0.85 + vec2(uTime * 0.014, 0.0));
  float n1 = fbm(q + warp * 0.85);
  float n2 = fbm(q * 2.2 - vec2(uTime * 0.036, warp * 0.5));

  float cloudMask = smoothstep(0.30, 0.78, n1 * 0.72 + n2 * 0.28);
  float heightWeight = smoothstep(0.06, 0.88, uv.y);
  float density = cloudMask * mix(0.40, 1.0, heightWeight);

  vec3 cloudDark = vec3(0.024, 0.036, 0.065);
  vec3 cloudMid = vec3(0.078, 0.112, 0.175);
  float rim = smoothstep(0.46, 0.86, n2) * (1.0 - smoothstep(0.58, 0.90, n1));
  vec3 cloudCol = mix(cloudMid, cloudDark, smoothstep(0.34, 0.76, n1));
  cloudCol += vec3(0.08, 0.12, 0.19) * rim * 0.4;

  // Localized subtle sheet-lightning scatter inside the upper cloud deck (never blows out center!)
  vec2 flashDelta = vec2((uv.x - uFlashPos.x) * aspect, (uv.y - uFlashPos.y) * 1.45);
  float flashDist = length(flashDelta);
  float scatter = exp(-flashDist * 4.2) * uFlash * (1.0 - n1 * 0.55);
  vec3 lightningTint = vec3(0.52, 0.72, 0.98);

  sky += lightningTint * scatter * 0.22;
  cloudCol += lightningTint * scatter * 0.42;

  vec3 col = mix(sky, cloudCol, density * 0.92);

  // Soft horizon mist + filmic tone-map shoulder so highlights never clip flat white
  float mist = smoothstep(0.28, 0.0, uv.y) * 0.14;
  col = mix(col, vec3(0.10, 0.15, 0.24), mist);
  col = col / (1.0 + col * 0.45);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) / 255.0;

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
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas) return;

    const gl = glCanvas.getContext("webgl2", {
      antialias: false,
      powerPreference: "high-performance",
    });
    const ctx = fxCanvas.getContext("2d");
    if (!ctx) return;

    let prog: WebGLProgram | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uFlash: WebGLUniformLocation | null = null;
    let uFlashPos: WebGLUniformLocation | null = null;
    let vao: WebGLVertexArrayObject | null = null;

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
    let dpr = 1;
    let rafId = 0;

    const drops: RainDrop[] = [];
    const bolts: LightningBolt[] = [];
    let skyFlash = 0;
    let flashNormX = 0.2;
    let flashNormY = 0.88;
    let nextStrikeIn = 0.65;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      const glScale = Math.min(dpr, 1.25);
      glCanvas.width = Math.max(1, Math.floor(width * glScale));
      glCanvas.height = Math.max(1, Math.floor(height * glScale));
      glCanvas.style.width = `${width}px`;
      glCanvas.style.height = `${height}px`;
      if (gl) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }

      fxCanvas.width = Math.max(1, Math.floor(width * dpr));
      fxCanvas.height = Math.max(1, Math.floor(height * dpr));
      fxCanvas.style.width = `${width}px`;
      fxCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drops.length = 0;
      const dropCount = width < 768 ? 80 : 155;
      for (let i = 0; i < dropCount; i++) {
        const depth = Math.random();
        drops.push({
          x: Math.random() * (width + 260),
          y: Math.random() * height,
          len: 14 + depth * 28,
          speed: 880 + depth * 660,
          alpha: 0.06 + depth * 0.16,
          width: 0.65 + depth * 0.75,
        });
      }
    };

    const spawnStrike = () => {
      // Strike on left or right flank so lightning dramatically frames the 404 center
      const leftSide = Math.random() > 0.5;
      const originX = leftSide
        ? width * (0.08 + Math.random() * 0.22)
        : width * (0.70 + Math.random() * 0.22);
      const originY = height * (0.02 + Math.random() * 0.11);
      const endX = originX + (Math.random() - 0.5) * Math.min(220, width * 0.18);
      const endY = height * (0.74 + Math.random() * 0.26);

      const segments: BoltSegment[] = [];
      buildJaggedBolt(
        originX,
        originY,
        endX,
        endY,
        Math.min(95, width * 0.10),
        2.4,
        1,
        0,
        8,
        0,
        1,
        segments,
      );

      bolts.push({
        segments,
        originX,
        originY,
        life: 0,
        maxLife: 0.44 + Math.random() * 0.14,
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
        if (Math.random() < 0.35) {
          window.setTimeout(() => spawnStrike(), 160);
        }
        nextStrikeIn = 2.2 + Math.random() * 3.2;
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
        // Stepped leader races down in first 12% of life, then return-stroke flickers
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
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Focused cloud-base flash where bolt breaks through
        const cloudBurst = ctx.createRadialGradient(
          b.originX,
          b.originY,
          1,
          b.originX,
          b.originY,
          90,
        );
        cloudBurst.addColorStop(0, `rgba(191, 219, 254, ${0.55 * flicker})`);
        cloudBurst.addColorStop(0.45, `rgba(96, 165, 250, ${0.18 * flicker})`);
        cloudBurst.addColorStop(1, "rgba(96, 165, 250, 0)");
        ctx.fillStyle = cloudBurst;
        ctx.beginPath();
        ctx.arc(b.originX, b.originY, 90, 0, Math.PI * 2);
        ctx.fill();

        // Outer electric blue-violet plasma halo
        ctx.shadowColor = "rgba(96, 165, 250, 0.95)";
        ctx.shadowBlur = 14;
        for (const s of b.segments) {
          if (s.depthFrac > leaderReach) continue;
          ctx.strokeStyle = `rgba(147, 197, 253, ${s.alpha * flicker * 0.65})`;
          ctx.lineWidth = s.width * 2.4;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        // Razor-crisp white-hot discharge core
        ctx.shadowBlur = 3;
        ctx.shadowColor = "#FFFFFF";
        for (const s of b.segments) {
          if (s.depthFrac > leaderReach) continue;
          ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha * flicker})`;
          ctx.lineWidth = s.width * 0.78;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Wind-driven pre-rain streaks
      ctx.save();
      for (const d of drops) {
        d.x -= d.speed * 0.22 * dt;
        d.y += d.speed * dt;
        if (d.y > height + 30 || d.x < -40) {
          d.x = Math.random() * (width + 260);
          d.y = -20 - Math.random() * 80;
        }
        ctx.lineWidth = d.width;
        ctx.strokeStyle = `rgba(203, 213, 225, ${d.alpha + skyFlash * 0.12})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
        ctx.stroke();
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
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
