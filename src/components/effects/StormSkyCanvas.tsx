"use client";

import { useEffect, useRef } from "react";

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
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

function buildRealisticBolt(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  width: number,
  alpha: number,
  depth: number,
  out: BoltSegment[],
) {
  if (displace < 3 || depth > 7) {
    out.push({ x1, y1, x2, y2, width, alpha });
    return;
  }

  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.35;

  const nextW = Math.max(0.45, width * 0.92);
  buildRealisticBolt(x1, y1, midX, midY, displace * 0.53, width, alpha, depth + 1, out);
  buildRealisticBolt(midX, midY, x2, y2, displace * 0.53, nextW, alpha * 0.96, depth + 1, out);

  if (depth <= 4 && Math.random() < 0.36) {
    const dir = Math.random() > 0.5 ? 1 : -1;
    const angle = dir * (0.28 + Math.random() * 0.52);
    const len = Math.hypot(x2 - x1, y2 - y1) * (0.38 + Math.random() * 0.34);
    const bx = midX + Math.sin(angle) * len;
    const by = midY + Math.cos(angle) * len * 0.84;
    buildRealisticBolt(
      midX,
      midY,
      bx,
      by,
      displace * 0.36,
      Math.max(0.35, width * 0.42),
      alpha * 0.55,
      depth + 2,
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

  // Base deep pre-rain storm atmosphere
  vec3 zenith = vec3(0.025, 0.045, 0.085);
  vec3 midSky = vec3(0.055, 0.095, 0.165);
  vec3 horizon = vec3(0.115, 0.170, 0.255);
  vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.55, uv.y));
  sky = mix(sky, zenith, smoothstep(0.48, 1.0, uv.y));

  // Turbulent cumulonimbus storm deck
  vec2 q = vec2(p.x * 1.15 + uTime * 0.028, (1.0 - uv.y) * 2.2 + uTime * 0.008);
  float warp = fbm(q * 0.85 + vec2(uTime * 0.015, 0.0));
  float n1 = fbm(q + warp * 0.85);
  float n2 = fbm(q * 2.1 - vec2(uTime * 0.04, warp * 0.5));

  float cloudMask = smoothstep(0.32, 0.78, n1 * 0.72 + n2 * 0.28);
  float heightWeight = smoothstep(0.05, 0.85, uv.y);
  float density = cloudMask * mix(0.45, 1.0, heightWeight);

  // Dark heavy rain-bellies vs silver-slate upper edges
  vec3 cloudDark = vec3(0.032, 0.048, 0.082);
  vec3 cloudMid = vec3(0.095, 0.135, 0.205);
  float rim = smoothstep(0.45, 0.85, n2) * (1.0 - smoothstep(0.6, 0.92, n1));
  vec3 cloudCol = mix(cloudMid, cloudDark, smoothstep(0.35, 0.78, n1));
  cloudCol += vec3(0.10, 0.15, 0.22) * rim * 0.45;

  // Subsurface sheet-lightning scattering inside the storm clouds
  vec2 flashDelta = vec2((uv.x - uFlashPos.x) * aspect, uv.y - uFlashPos.y);
  float flashDist = length(flashDelta);
  float internalScatter = exp(-flashDist * 2.8) * uFlash;
  float edgeGlow = exp(-flashDist * 4.6) * uFlash * (1.0 - n1 * 0.55);
  vec3 lightningTint = vec3(0.58, 0.78, 0.98);

  sky += lightningTint * internalScatter * 0.16;
  cloudCol += lightningTint * (internalScatter * 0.24 + edgeGlow * 0.36);

  vec3 col = mix(sky, cloudCol, density * 0.92);

  // Subtle horizon mist + dither to eliminate 8-bit gradient banding
  float mist = smoothstep(0.28, 0.0, uv.y) * 0.16;
  col = mix(col, vec3(0.14, 0.20, 0.30), mist);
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

    const gl = glCanvas.getContext("webgl2", { antialias: false, powerPreference: "high-performance" });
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
    let flashNormX = 0.5;
    let flashNormY = 0.78;
    let nextStrikeIn = 0.7;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      // Render WebGL FBM clouds at balanced internal resolution for silky 60-120fps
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
      const dropCount = width < 768 ? 75 : 145;
      for (let i = 0; i < dropCount; i++) {
        const depth = Math.random();
        drops.push({
          x: Math.random() * (width + 260),
          y: Math.random() * height,
          len: 14 + depth * 26,
          speed: 860 + depth * 640,
          alpha: 0.06 + depth * 0.16,
          width: 0.65 + depth * 0.75,
        });
      }
    };

    const spawnStrike = () => {
      const originX = width * (0.14 + Math.random() * 0.72);
      const originY = height * (0.04 + Math.random() * 0.14);
      const endX = originX + (Math.random() - 0.5) * Math.min(260, width * 0.24);
      const endY = height * (0.62 + Math.random() * 0.34);

      const segments: BoltSegment[] = [];
      buildRealisticBolt(
        originX,
        originY,
        endX,
        endY,
        Math.min(120, width * 0.13),
        3.1,
        1,
        0,
        segments,
      );

      bolts.push({
        segments,
        originX,
        originY,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.16,
      });

      skyFlash = 1.0;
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
        if (Math.random() < 0.34) {
          window.setTimeout(() => spawnStrike(), 150);
        }
        nextStrikeIn = 2.4 + Math.random() * 3.6;
      }

      skyFlash = Math.max(0, skyFlash - dt * 3.2);

      // 1. Render WebGL2 FBM volumetric storm sky
      if (gl && prog && vao) {
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.uniform1f(uTime, (now - startTime) * 0.001);
        gl.uniform1f(uFlash, skyFlash);
        gl.uniform2f(uFlashPos, flashNormX, flashNormY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // 2. Render crisp lightning bolts & heavy wind rain on 2D overlay
      ctx.clearRect(0, 0, width, height);

      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]!;
        b.life += dt;
        if (b.life >= b.maxLife) {
          bolts.splice(i, 1);
          continue;
        }
        const p = b.life / b.maxLife;
        const flicker =
          p < 0.2
            ? 1
            : p < 0.36
              ? 0.22
              : p < 0.54
                ? 0.88
                : Math.max(0, 1 - (p - 0.54) / 0.46);

        // Bright burst inside cloud deck where bolt originates
        const cloudBurst = ctx.createRadialGradient(
          b.originX,
          b.originY,
          2,
          b.originX,
          b.originY,
          140,
        );
        cloudBurst.addColorStop(0, `rgba(224, 242, 254, ${0.85 * flicker})`);
        cloudBurst.addColorStop(0.35, `rgba(125, 211, 252, ${0.32 * flicker})`);
        cloudBurst.addColorStop(1, "rgba(125, 211, 252, 0)");
        ctx.fillStyle = cloudBurst;
        ctx.beginPath();
        ctx.arc(b.originX, b.originY, 140, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(147, 197, 253, 0.95)";
        ctx.shadowBlur = 16;

        for (const s of b.segments) {
          ctx.strokeStyle = `rgba(191, 219, 254, ${s.alpha * flicker * 0.65})`;
          ctx.lineWidth = s.width * 2.2;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        ctx.shadowBlur = 4;
        for (const s of b.segments) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha * flicker})`;
          ctx.lineWidth = s.width * 0.85;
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
        ctx.strokeStyle = `rgba(203, 213, 225, ${d.alpha + skyFlash * 0.16})`;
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
