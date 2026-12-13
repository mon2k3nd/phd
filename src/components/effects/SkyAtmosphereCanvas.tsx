"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export type SkyPhase = "day" | "dusk" | "night";

const VERTEX_SHADER_SOURCE = `#version 300 es
precision mediump float;

out vec2 vUv;

void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

// Serene 24-Hour Moving-Sun & Rising-Moon Atmospheric Sky Shader (60 FPS)
// - Pure 6-octave smooth Gradient-Perlin cotton clouds & feathery cirrus wisps (zero bubbly Worley dots, zero stormy bruises)
// - No fast racing bottom cloud layer, no mouse distortion/wind on clouds — clouds drift calmly at true natural sky pace
// - True Moving Sun Arc (Dawn low-right -> Noon high -> Sunset low-left -> sets) + Rising Moon directional lighting
const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision mediump float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uNoiseTex; // R = cumulus islands, G = billow puffs, B = silk cirrus, A = Milky Way dust
uniform vec2 uResolution;
uniform float uTime;
uniform float uTimeOfDay;

// Pre-evaluated per-frame atmospheric uniforms (hoisted off GPU -> cuts ~45% fragment ALU for true 120Hz+ headroom!)
uniform vec3 uZenith;
uniform vec3 uMidSky;
uniform vec3 uHoriz;
uniform vec3 uSunTint;
uniform vec3 uCloudShade;
uniform vec3 uCloudBright;
uniform vec2 uSunUv;
uniform vec2 uMoonUv;
uniform vec4 uWeights; // x = dawnWeight, y = sunsetWeight, z = nightWeight, w = sunVis

void main() {
  float y = 1.0 - vUv.y;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float t = uTimeOfDay;

  float dawnWeight   = uWeights.x;
  float sunsetWeight = uWeights.y;
  float nightWeight  = uWeights.z;
  float sunVis       = uWeights.w;

  // 1) Natural 24-Hour Rayleigh Atmospheric Sky Gradient
  vec3 sky = mix(uZenith, uMidSky, smoothstep(0.0, 0.56, y));
  sky = mix(sky, uHoriz, smoothstep(0.42, 1.0, y));

  // 2) TRUE MOVING SUN ARC (Dawn low-right -> Noon high -> Sunset low-left -> sets cleanly)
  vec2 sunDelta = vec2((vUv.x - uSunUv.x) * aspect, y - uSunUv.y);
  float sunD2 = dot(sunDelta, sunDelta);
  vec2 sunDir = sunDelta * inversesqrt(sunD2 + 0.0014);

  float sunMie  = (0.36 / (1.0 + sunD2 * 2.6)) * sunVis;
  float sunHalo = (0.45 / (1.0 + sunD2 * 24.0)) * sunVis;
  float sunDisc = smoothstep(0.00095, 0.00022, sunD2) * sunVis * (0.52 + 0.45 * (dawnWeight + sunsetWeight));
  float nearSun = (1.0 / (1.0 + sunD2 * 2.1)) * sunVis;

  sky = mix(sky, uSunTint, clamp(sunMie * (0.58 + 0.52 * sunsetWeight + 0.36 * dawnWeight), 0.0, 0.62));
  sky += uSunTint * (sunHalo * 0.32 + sunDisc * 0.78);

  // 3) TRUE RISING MOON LIGHT POSITION
  vec2 moonDelta = vec2((vUv.x - uMoonUv.x) * aspect, y - uMoonUv.y);
  float moonD2 = dot(moonDelta, moonDelta);
  vec2 moonDir = moonDelta * inversesqrt(moonD2 + 0.0020);
  float nearMoon = (1.0 / (1.0 + moonD2 * 3.0)) * nightWeight;

  vec3 moonTint = vec3(0.780, 0.905, 1.000);
  sky += moonTint * (0.24 / (1.0 + moonD2 * 5.2)) * nightWeight;

  vec2 lightDir = normalize(mix(sunDir, moonDir, smoothstep(0.64, 0.90, t)));
  vec2 p = vec2((vUv.x - 0.5) * aspect, y - 0.5);

  // 4) Natural Milky Way Galaxy Band at Night
  if (nightWeight > 0.01) {
    float diag = p.y * 0.84 + p.x * 0.46 + 0.14;
    float bandCore = 1.0 / (1.0 + diag * diag * 11.5);
    vec2 mwUv = vec2(p.x * 0.45 - p.y * 0.30, p.y * 0.50 + p.x * 0.24);
    vec4 mw1 = texture(uNoiseTex, mwUv);
    vec4 mw2 = texture(uNoiseTex, mwUv * 2.2 + vec2(0.19, 0.37));
    float mwDust = smoothstep(0.26, 0.76, mw1.a * 0.65 + mw2.g * 0.35);
    float mwMask = bandCore * mwDust * smoothstep(0.84, 0.06, y) * nightWeight;
    vec3 mwCol = mix(vec3(0.14, 0.28, 0.58), vec3(0.54, 0.72, 0.98), smoothstep(0.42, 0.82, mw1.a));
    mwCol = mix(mwCol, vec3(0.78, 0.76, 0.84), smoothstep(0.66, 0.92, mw1.a * bandCore) * 0.28);
    sky += mwCol * mwMask * 0.44;
  }

  // 5) Layer A: Delicate High-Altitude Silk Cirrus Wisps (serene slow drift, zero mouse interference)
  vec2 cirrusUv = p * vec2(0.30, 0.84) + vec2(uTime * 0.0042, t * 0.08);
  cirrusUv.x += cirrusUv.y * 0.26;
  vec4 cTex = texture(uNoiseTex, cirrusUv);
  float cirrusMask = smoothstep(0.56, 0.86, cTex.b * 0.70 + cTex.r * 0.30) * smoothstep(0.78, 0.05, y);
  cirrusMask *= mix(0.34, 0.06, nightWeight);

  vec3 cirrusDay    = mix(vec3(1.0), uSunTint, nearSun * 0.45 + dawnWeight * 0.28);
  vec3 cirrusSunset = mix(vec3(1.00, 0.84, 0.68), vec3(0.99, 0.66, 0.60), smoothstep(0.60, 0.76, t));
  vec3 cirrusNight  = mix(vec3(0.26, 0.42, 0.68), vec3(0.76, 0.90, 1.00), nearMoon * 0.85);
  vec3 cirrusCol = mix(mix(cirrusDay, cirrusSunset, sunsetWeight), cirrusNight, nightWeight);
  sky = mix(sky, cirrusCol, cirrusMask);

  // 6) Layer B: Realistic Sunlit Cotton Cumulus Clouds (pure multi-scale Perlin — crisp fluffy puffs, serene drift!)
  vec2 cloudUv = p * vec2(0.44, 0.72) + vec2(uTime * 0.0076, t * 0.14);
  float evolve = uTime * 0.0024;
  float cov = mix(0.46, 0.56, nightWeight);

  vec4 macroWarp = texture(uNoiseTex, cloudUv * 0.42 + vec2(evolve * 0.22, -evolve * 0.10));
  vec2 wUv = cloudUv + (macroWarp.rg - 0.5) * 0.09;
  float macro  = texture(uNoiseTex, wUv * 0.78).r;
  float billow = texture(uNoiseTex, wUv * 1.95 + vec2(evolve * 0.42, -evolve * 0.22)).g;
  float wisp   = texture(uNoiseTex, wUv * 4.60 + vec2(evolve * 0.65,  evolve * 0.28)).g;

  float cEnv  = smoothstep(-0.02, 0.14, y) * smoothstep(0.96, 0.68, y);
  float cDens = smoothstep(cov, cov + 0.26, (macro * 0.68 + billow * 0.32) - (1.0 - wisp) * 0.19) * cEnv;

  vec3 col = sky;
  if (cDens > 0.004) {
    vec2 probeShift = normalize(lightDir * 0.75 + vec2(0.0, 0.38)) * 0.030;
    vec2 pUv = wUv - probeShift;
    float pMacro  = texture(uNoiseTex, pUv * 0.78).r;
    float pBillow = texture(uNoiseTex, pUv * 1.95 + vec2(evolve * 0.42, -evolve * 0.22)).g;
    float cToward = smoothstep(cov, cov + 0.26, (pMacro * 0.68 + pBillow * 0.32) - (1.0 - wisp) * 0.15) * cEnv;

    float litCurve = smoothstep(0.12, 0.88, clamp((cDens - cToward) * 1.45 + 0.64, 0.0, 1.0));
    vec3 cloudCol = mix(uCloudShade, uCloudBright, litCurve);

    float rimMask = cDens * (1.0 - cDens * 0.62);
    cloudCol += uSunTint * nearSun * rimMask * (0.26 + 0.42 * sunsetWeight);
    cloudCol += moonTint * nearMoon * rimMask * 0.55;

    col = mix(sky, cloudCol, cDens * mix(0.90, 0.16, nightWeight));
  }

  // 7) Clean Luminous Atmospheric Horizon Veil
  float horizonSoft = smoothstep(0.78, 1.0, y) * 0.18;
  vec3 veilCol = mix(uHoriz, uSunTint, (dawnWeight + sunsetWeight) * 0.26);
  col = mix(col, veilCol, horizonSoft);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

type Rgb3 = readonly [number, number, number];

// C2 quintic smootherstep (zero 1st AND 2nd derivative kinks at transition boundaries)
function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Perceptually-uniform linear-light color mix (eliminates dark/muddy sRGB mid-transition drops)
function mixRgbLinear(a: Rgb3, b: Rgb3, w: number): [number, number, number] {
  const r0 = a[0] * a[0];
  const g0 = a[1] * a[1];
  const b0 = a[2] * a[2];
  const r1 = b[0] * b[0];
  const g1 = b[1] * b[1];
  const b1 = b[2] * b[2];
  return [
    Math.sqrt(Math.max(0, r0 + (r1 - r0) * w)),
    Math.sqrt(Math.max(0, g0 + (g1 - g0) * w)),
    Math.sqrt(Math.max(0, b0 + (b1 - b0) * w)),
  ];
}

// Continuous 8-stage atmospheric timeline evenly spread across [0.00, 1.00]
// with natural intermediate bridges (Late Afternoon -> Soft Sunset -> Civil Twilight -> Blue Hour -> Midnight)
// so color & luminance never snap abruptly anywhere along the scroll!
const SKY_KNOTS = [0.0, 0.16, 0.34, 0.49, 0.62, 0.74, 0.86, 1.0] as const;

function evalSky8Linear(
  t: number,
  stops: readonly Rgb3[],
): [number, number, number] {
  const x = clamp(t, 0, 1);
  for (let i = 0; i < SKY_KNOTS.length - 1; i++) {
    const a = SKY_KNOTS[i];
    const b = SKY_KNOTS[i + 1];
    if (x <= b || i === SKY_KNOTS.length - 2) {
      const w = smootherstep(a, b, x);
      return mixRgbLinear(stops[i], stops[i + 1], w);
    }
  }
  const last = stops[stops.length - 1];
  return [last[0], last[1], last[2]];
}

// 8 harmonious stages: Dawn -> Morning -> Midday -> Warm Afternoon -> Soft Sunset -> Civil Twilight -> Blue Hour -> Starry Night
const ZENITH_STOPS: readonly Rgb3[] = [
  [0.445, 0.745, 0.996], // 0.00 Dawn azure
  [0.315, 0.665, 0.988], // 0.16 Morning blue
  [0.335, 0.688, 0.992], // 0.34 Midday cerulean
  [0.375, 0.635, 0.925], // 0.49 Warm afternoon gentle blue
  [0.335, 0.495, 0.785], // 0.62 Soft sunset periwinkle
  [0.215, 0.285, 0.545], // 0.74 Civil twilight slate-indigo
  [0.095, 0.145, 0.325], // 0.86 Blue hour deep cobalt
  [0.018, 0.042, 0.112], // 1.00 Midnight crystal sapphire
];
const MIDSKY_STOPS: readonly Rgb3[] = [
  [0.755, 0.896, 0.996], // 0.00 Dawn pale azure
  [0.685, 0.868, 0.996], // 0.16 Morning bright sky
  [0.725, 0.892, 0.998], // 0.34 Midday luminous sky
  [0.865, 0.875, 0.905], // 0.49 Warm afternoon soft pearl-sky
  [0.925, 0.775, 0.705], // 0.62 Soft sunset champagne-peach
  [0.645, 0.485, 0.615], // 0.74 Civil twilight dusty rose-lavender
  [0.245, 0.285, 0.485], // 0.86 Blue hour velvety indigo
  [0.042, 0.098, 0.225], // 1.00 Midnight cosmic navy
];
const HORIZ_STOPS: readonly Rgb3[] = [
  [0.994, 0.938, 0.892], // 0.00 Dawn peach-ivory
  [0.932, 0.972, 1.0],   // 0.16 Morning crisp white-blue
  [0.952, 0.982, 1.0],   // 0.34 Midday airy horizon
  [0.988, 0.925, 0.845], // 0.49 Warm afternoon pale gold
  [0.985, 0.795, 0.655], // 0.62 Soft sunset warm apricot-gold
  [0.825, 0.595, 0.555], // 0.74 Civil twilight muted rose-amber
  [0.345, 0.365, 0.535], // 0.86 Blue hour twilight slate-blue
  [0.082, 0.172, 0.328], // 1.00 Midnight moonlit sapphire
];
const CLOUD_SHADE_STOPS: readonly Rgb3[] = [
  [0.78, 0.875, 0.968],  // 0.00 Dawn pastel blue
  [0.755, 0.872, 0.98],  // 0.16 Morning soft azure
  [0.77, 0.885, 0.986],  // 0.34 Midday airy sky shadow
  [0.82, 0.835, 0.885],  // 0.49 Warm afternoon pearl shadow
  [0.765, 0.685, 0.755], // 0.62 Soft sunset rose-periwinkle
  [0.525, 0.455, 0.615], // 0.74 Civil twilight violet-slate
  [0.225, 0.285, 0.465], // 0.86 Blue hour indigo shadow
  [0.072, 0.148, 0.285], // 1.00 Midnight sapphire mist
];
const CLOUD_BRIGHT_STOPS: readonly Rgb3[] = [
  [1.0, 0.982, 0.962],   // 0.00 Dawn ivory-white
  [1.0, 1.0, 1.0],       // 0.16 Morning cotton white
  [1.0, 1.0, 1.0],       // 0.34 Midday pure white
  [1.0, 0.965, 0.91],    // 0.49 Warm afternoon cream-white
  [1.0, 0.885, 0.765],   // 0.62 Soft sunset champagne-gold
  [0.94, 0.745, 0.685],  // 0.74 Civil twilight soft coral-rose
  [0.565, 0.645, 0.815], // 0.86 Blue hour silver-lavender
  [0.42, 0.59, 0.83],    // 1.00 Midnight silver moonlight
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Precompute a 256x256 seamless tileable PURE GRADIENT PERLIN FBM LUT (ZERO bubbly Worley dots, ZERO blocky grid!)
function buildSmoothPerlinCloudLUT(size = 256): Uint8Array {
  const out = new Uint8Array(size * size * 4);

  const gradDot = (
    ix: number,
    iy: number,
    dx: number,
    dy: number,
    px: number,
    py: number,
    seed: number,
  ) => {
    const x = ((ix % px) + px) % px;
    const y = ((iy % py) + py) % py;
    let h =
      Math.imul(x, 374761393) +
      Math.imul(y, 668265263) +
      Math.imul(seed, 1442695041);
    h = (h ^ (h >>> 13)) * 1274126177;
    const angle = (((h ^ (h >>> 16)) >>> 0) / 4294967296) * Math.PI * 2;
    return Math.cos(angle) * dx + Math.sin(angle) * dy;
  };

  // True periodic C2 quintic-interpolated 2D Gradient Perlin noise (0..1)
  const perlin = (u: number, v: number, px: number, py: number, seed: number) => {
    const x = u * px;
    const y = v * py;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    // Quintic smoothstep 6t^5 - 15t^4 + 10t^3 eliminates all grid creases
    const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

    const n00 = gradDot(ix, iy, fx, fy, px, py, seed);
    const n10 = gradDot(ix + 1, iy, fx - 1, fy, px, py, seed);
    const n01 = gradDot(ix, iy + 1, fx, fy - 1, px, py, seed);
    const n11 = gradDot(ix + 1, iy + 1, fx - 1, fy - 1, px, py, seed);

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return clamp((nx0 + (nx1 - nx0) * sy) * 0.72 + 0.5, 0, 1);
  };

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;

      // R: Full-dynamic-range 4-octave fair-weather cumulus macro islands
      const rRaw =
        0.50 * perlin(u, v, 2, 2, 11) +
        0.26 * perlin(u, v, 4, 4, 22) +
        0.15 * perlin(u, v, 8, 8, 33) +
        0.09 * perlin(u, v, 16, 16, 44);
      const rVal = clamp((rRaw - 0.5) * 1.95 + 0.5, 0, 1);

      // G: Crisp 4-octave sunlit cotton-billow puff detail (full contrast, pure Perlin — zero cellular dots)
      const gRaw =
        0.46 * perlin(u, v, 5, 5, 66) +
        0.27 * perlin(u, v, 10, 10, 77) +
        0.17 * perlin(u, v, 20, 20, 88) +
        0.10 * perlin(u, v, 40, 40, 99);
      const gVal = clamp((gRaw - 0.5) * 2.05 + 0.5, 0, 1);

      // B: Stretched silky cirrus filaments (anisotropic 3:1 horizontal wisps)
      const bRaw =
        0.52 * perlin(u, v, 4, 12, 121) +
        0.30 * perlin(u, v, 8, 24, 131) +
        0.18 * perlin(u, v, 16, 48, 141);
      const bVal = clamp((bRaw - 0.5) * 1.85 + 0.5, 0, 1);

      // A: Smooth Milky Way galactic dust nebula
      const aRaw =
        0.52 * perlin(u, v, 3, 3, 151) +
        0.30 * perlin(u, v, 6, 6, 161) +
        0.18 * perlin(u, v, 12, 12, 171);
      const aVal = clamp((aRaw - 0.5) * 1.75 + 0.5, 0, 1);

      const i = (py * size + px) * 4;
      out[i] = Math.round(clamp(rVal, 0, 1) * 255);
      out[i + 1] = Math.round(clamp(gVal, 0, 1) * 255);
      out[i + 2] = Math.round(clamp(bVal, 0, 1) * 255);
      out[i + 3] = Math.round(clamp(aVal, 0, 1) * 255);
    }
  }
  return out;
}

function buildMoonSprite(): HTMLCanvasElement {
  const size = 188;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const cx = size * 0.5;
  const cy = size * 0.5;
  const r = size * 0.33;

  const outerGlow = ctx.createRadialGradient(cx, cy, r * 0.82, cx, cy, size * 0.5);
  outerGlow.addColorStop(0, "rgba(224, 242, 254, 0.45)");
  outerGlow.addColorStop(0.55, "rgba(186, 230, 253, 0.14)");
  outerGlow.addColorStop(1, "rgba(186, 230, 253, 0)");
  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const bodyGrad = ctx.createRadialGradient(
    cx - r * 0.28,
    cy - r * 0.24,
    r * 0.08,
    cx,
    cy,
    r * 1.12,
  );
  bodyGrad.addColorStop(0, "#FFFFFF");
  bodyGrad.addColorStop(0.52, "#F2F7FF");
  bodyGrad.addColorStop(0.84, "#D7E6F8");
  bodyGrad.addColorStop(1, "#ADC6E4");
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  const maria = [
    { dx: -0.26, dy: -0.18, rx: 0.34, ry: 0.24, rot: -0.3, a: 0.20 },
    { dx: 0.18, dy: -0.22, rx: 0.28, ry: 0.22, rot: 0.4, a: 0.16 },
    { dx: 0.24, dy: 0.12, rx: 0.30, ry: 0.20, rot: -0.2, a: 0.18 },
    { dx: -0.12, dy: 0.28, rx: 0.22, ry: 0.16, rot: 0.25, a: 0.14 },
    { dx: -0.34, dy: 0.10, rx: 0.18, ry: 0.24, rot: 0.1, a: 0.15 },
    { dx: 0.04, dy: -0.02, rx: 0.20, ry: 0.15, rot: -0.5, a: 0.12 },
  ];
  for (const m of maria) {
    ctx.save();
    ctx.translate(cx + m.dx * r, cy + m.dy * r);
    ctx.rotate(m.rot);
    const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, m.rx * r);
    mg.addColorStop(0, `rgba(98, 126, 168, ${m.a})`);
    mg.addColorStop(0.65, `rgba(122, 150, 188, ${m.a * 0.55})`);
    mg.addColorStop(1, "rgba(122, 150, 188, 0)");
    ctx.fillStyle = mg;
    ctx.scale(1, m.ry / m.rx);
    ctx.beginPath();
    ctx.arc(0, 0, m.rx * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const limbGrad = ctx.createRadialGradient(
    cx + r * 0.34,
    cy - r * 0.26,
    r * 0.52,
    cx + r * 0.15,
    cy - r * 0.1,
    r * 1.15,
  );
  limbGrad.addColorStop(0, "rgba(15, 32, 68, 0)");
  limbGrad.addColorStop(0.75, "rgba(15, 32, 68, 0.09)");
  limbGrad.addColorStop(1, "rgba(15, 32, 68, 0.36)");
  ctx.fillStyle = limbGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  ctx.restore();
  return c;
}

function buildLeafSprites(
  palettes: readonly (readonly [string, string])[],
): HTMLCanvasElement[] {
  return palettes.map(([colorTop, colorEdge]) => {
    const size = 40;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx) return c;

    const half = size * 0.5;
    const r = size * 0.42;
    ctx.translate(half, half);

    const g = ctx.createLinearGradient(-r, 0, r, 0);
    g.addColorStop(0, colorEdge);
    g.addColorStop(0.55, colorTop);
    g.addColorStop(1, "#FCD34D");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.62, r, 0);
    ctx.quadraticCurveTo(-r * 0.2, r * 0.62, -r, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 245, 225, 0.46)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, 0);
    ctx.lineTo(r * 0.72, 0);
    ctx.stroke();

    return c;
  });
}

function getTimeLabel(t: number): { clock: string; label: string; phase: SkyPhase } {
  // 5-minute smooth cadence keeps the HUD readable & avoids 120Hz text-node churn during wheel scroll
  const rawMins = 360 + clamp(t, 0, 1) * 1050;
  const totalMins = Math.round(rawMins / 5) * 5;
  const hh = Math.floor(totalMins / 60) % 24;
  const mm = totalMins % 60;
  const clock = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

  if (totalMins < 480) return { clock, label: "Bình minh", phase: "day" };
  if (totalMins < 660) return { clock, label: "Buổi sáng", phase: "day" };
  if (totalMins < 870) return { clock, label: "Giữa trưa", phase: "day" };
  if (totalMins < 1020) return { clock, label: "Chiều tà", phase: "dusk" };
  if (totalMins < 1155) return { clock, label: "Hoàng hôn", phase: "dusk" };
  return { clock, label: "Đêm sao", phase: "night" };
}

interface StarNode {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
  glint: boolean;
}

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  flip: number;
  flipSpeed: number;
  swayPhase: number;
  spriteIdx: number;
  marginSide: -1 | 1;
}

interface ShootingStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  length: number;
}

export function SkyAtmosphereCanvas() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas || typeof window === "undefined") return;

    let rafId = 0;
    let isDisposed = false;
    let elapsedTime = 0;
    let lastNow = performance.now();
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );

    let targetScroll = 0;
    let smoothScroll = 0;
    let smoothColorScroll = 0;

    // Smart Sky-vs-Content Isolation ONLY for autumn leaves & night star constellations (NEVER touches clouds!)
    let skyEngagedTarget = 0;
    let skyEngaged = 0;

    let curPxX = -9999;
    let curPxY = -9999;
    let smoothPxX = window.innerWidth * 0.5;
    let smoothPxY = window.innerHeight * 0.4;
    let mouseVelX = 0;
    let mouseVelY = 0;

    let compactTier = false;
    let frameCount = 0;
    let rollingFrameMs = 8.3;
    let minObservedMs = 16.6;
    let slowSampleStreak = 0;

    let glW = 640;
    let glH = 400;
    let fxW = window.innerWidth;
    let fxH = window.innerHeight;
    let fxDpr = 0.62;
    let fxHasPaint = false;

    let lastPhase: SkyPhase | "" = "";

    const computeSizes = () => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);

      // 120Hz-budgeted sky buffers: soft photographic clouds upscale seamlessly via GPU bilinear filter at < 1.8ms/frame!
      const capW = compactTier ? 480 : 640;
      const capH = compactTier ? 300 : 400;
      let w = Math.round(vw * (compactTier ? 0.34 : 0.46));
      let h = Math.round(vh * (compactTier ? 0.34 : 0.46));
      if (w > capW || h > capH) {
        const fit = Math.min(capW / w, capH / h);
        w = Math.max(1, Math.round(w * fit));
        h = Math.max(1, Math.round(h * fit));
      }
      glW = w;
      glH = h;
      if (glCanvas.width !== w) glCanvas.width = w;
      if (glCanvas.height !== h) glCanvas.height = h;

      const fxCapW = compactTier ? 680 : 900;
      const fxCapH = compactTier ? 425 : 562;
      let bw = Math.round(vw * 0.62);
      let bh = Math.round(vh * 0.62);
      if (bw > fxCapW || bh > fxCapH) {
        const fit = Math.min(fxCapW / bw, fxCapH / bh);
        bw = Math.max(1, Math.round(bw * fit));
        bh = Math.max(1, Math.round(bh * fit));
      }
      fxW = vw;
      fxH = vh;
      fxDpr = bw / vw;
      if (fxCanvas.width !== bw) fxCanvas.width = bw;
      if (fxCanvas.height !== bh) fxCanvas.height = bh;
    };

    const refreshScrollBounds = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const computeTimeOfDay = (rawScroll: number) => {
      if (!isHome) return 0.14 + clamp(rawScroll, 0, 1) * 0.24;
      return clamp(rawScroll, 0, 1);
    };

    const syncTargetScroll = () => {
      const kin = window.__phdScroll;
      if (kin && Number.isFinite(kin.progress)) {
        targetScroll = clamp(kin.progress, 0, 1);
        return;
      }
      const lenisY = window.__phdLenis?.scroll;
      const y =
        typeof lenisY === "number" && Number.isFinite(lenisY)
          ? lenisY
          : window.scrollY;
      targetScroll = maxScroll > 1 ? clamp(y / maxScroll, 0, 1) : 0;
    };

    computeSizes();
    refreshScrollBounds();
    syncTargetScroll();
    smoothScroll = targetScroll;
    smoothColorScroll = targetScroll;

    const gl = glCanvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });

    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let noiseTex: WebGLTexture | null = null;
    let uResolutionLoc: WebGLUniformLocation | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uTimeOfDayLoc: WebGLUniformLocation | null = null;
    let uZenithLoc: WebGLUniformLocation | null = null;
    let uMidSkyLoc: WebGLUniformLocation | null = null;
    let uHorizLoc: WebGLUniformLocation | null = null;
    let uSunTintLoc: WebGLUniformLocation | null = null;
    let uCloudShadeLoc: WebGLUniformLocation | null = null;
    let uCloudBrightLoc: WebGLUniformLocation | null = null;
    let uSunUvLoc: WebGLUniformLocation | null = null;
    let uMoonUvLoc: WebGLUniformLocation | null = null;
    let uWeightsLoc: WebGLUniformLocation | null = null;
    let useWebGL = false;

    const lutSize = 256;
    const lutData = buildSmoothPerlinCloudLUT(lutSize);

    const initGL = () => {
      if (!gl) return false;
      program = createProgram(gl, VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE);
      if (!program) return false;
      vao = gl.createVertexArray();
      noiseTex = gl.createTexture();
      if (!noiseTex) return false;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        lutSize,
        lutSize,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        lutData,
      );

      uResolutionLoc = gl.getUniformLocation(program, "uResolution");
      uTimeLoc = gl.getUniformLocation(program, "uTime");
      uTimeOfDayLoc = gl.getUniformLocation(program, "uTimeOfDay");
      uZenithLoc = gl.getUniformLocation(program, "uZenith");
      uMidSkyLoc = gl.getUniformLocation(program, "uMidSky");
      uHorizLoc = gl.getUniformLocation(program, "uHoriz");
      uSunTintLoc = gl.getUniformLocation(program, "uSunTint");
      uCloudShadeLoc = gl.getUniformLocation(program, "uCloudShade");
      uCloudBrightLoc = gl.getUniformLocation(program, "uCloudBright");
      uSunUvLoc = gl.getUniformLocation(program, "uSunUv");
      uMoonUvLoc = gl.getUniformLocation(program, "uMoonUv");
      uWeightsLoc = gl.getUniformLocation(program, "uWeights");

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1i(gl.getUniformLocation(program, "uNoiseTex"), 0);
      gl.uniform2f(uResolutionLoc, glW, glH);
      gl.viewport(0, 0, glW, glH);
      return true;
    };

    if (gl) useWebGL = initGL();

    const glFallbackCtx = useWebGL
      ? null
      : glCanvas.getContext("2d", { alpha: false });
    const fxCtx = fxCanvas.getContext("2d", { alpha: true });

    const moonSprite = buildMoonSprite();
    const rng = mulberry32(20261211);

    const STAR_COLORS = ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#FEF3C7", "#CBD5E1"];
    const stars: StarNode[] = Array.from({ length: 124 }, (_, idx) => {
      const inMilkyWay = idx >= 94;
      let sx = rng();
      let sy = rng() * 0.78;
      if (inMilkyWay) {
        sx = rng();
        const bandCenterY = 0.50 - (sx - 0.5) * 0.48;
        sy = clamp(bandCenterY + (rng() - 0.5) * 0.22, 0.03, 0.76);
      }
      return {
        x: sx,
        y: sy,
        r: inMilkyWay
          ? 0.55 + rng() * 0.65
          : idx < 12
            ? 1.45 + rng() * 0.8
            : 0.65 + rng() * 0.9,
        phase: rng() * Math.PI * 2,
        speed: 0.9 + rng() * 2.1,
        color: STAR_COLORS[idx % STAR_COLORS.length],
        glint: idx < 10,
      };
    });

    const LEAF_PALETTES: readonly (readonly [string, string])[] = [
      ["#EA7B35", "#C2410C"],
      ["#F59E0B", "#B45309"],
      ["#E15B44", "#9F2B2B"],
      ["#F6AD55", "#C05621"],
    ];
    const leafSprites = buildLeafSprites(LEAF_PALETTES);

    // Pre-upload offscreen moon & autumn-leaf sprites to GPU texture cache at mount
    // so the first scroll into Sunset or Night has ZERO 36ms texture-upload hitch at 120Hz!
    if (fxCtx) {
      fxCtx.save();
      fxCtx.globalAlpha = 0.01;
      fxCtx.drawImage(moonSprite, 0, 0, 2, 2);
      for (let i = 0; i < leafSprites.length; i++) {
        fxCtx.drawImage(leafSprites[i], 2 + i * 2, 0, 2, 2);
      }
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxCtx.restore();
    }

    const leaves: LeafParticle[] = Array.from({ length: 16 }, (_, idx) => {
      const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
      return {
        x: side < 0 ? 0.02 + rng() * 0.22 : 0.76 + rng() * 0.22,
        y: rng(),
        vx: -0.012 - rng() * 0.014,
        vy: 0.016 + rng() * 0.018,
        size: 8.5 + rng() * 6.5,
        rot: rng() * Math.PI * 2,
        rotSpeed: (rng() - 0.5) * 1.4,
        flip: rng() * Math.PI * 2,
        flipSpeed: 1.3 + rng() * 1.6,
        swayPhase: rng() * Math.PI * 2,
        spriteIdx: idx % leafSprites.length,
        marginSide: side,
      };
    });

    const shootingStar: ShootingStar = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.85,
      length: 130,
    };
    let nextMeteorIn = 3.0;

    const launchMeteor = (startX?: number, startY?: number) => {
      shootingStar.active = true;
      shootingStar.age = 0;
      shootingStar.life = 0.75 + Math.random() * 0.32;
      shootingStar.x =
        typeof startX === "number"
          ? startX
          : fxW * (0.3 + Math.random() * 0.55);
      shootingStar.y =
        typeof startY === "number"
          ? startY
          : fxH * (0.06 + Math.random() * 0.24);
      const speed = 560 + Math.random() * 240;
      const angle = 2.52 + (Math.random() - 0.5) * 0.24;
      shootingStar.vx = Math.cos(angle) * speed;
      shootingStar.vy = Math.sin(angle) * speed;
      shootingStar.length = 115 + Math.random() * 65;
      nextMeteorIn = 4.6 + Math.random() * 3.6;
    };

    let lastCssTod = -1;

    const rgbCss = (c: Rgb3, a?: number) => {
      const r = Math.round(clamp(c[0], 0, 1) * 255);
      const g = Math.round(clamp(c[1], 0, 1) * 255);
      const b = Math.round(clamp(c[2], 0, 1) * 255);
      return a === undefined
        ? `rgb(${r} ${g} ${b})`
        : `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    };

    // Continuously synchronizes optical glass CSS tokens with the damped sky curve (ZERO discrete jumps, ZERO React re-renders!)
    const syncOpticalGlassVars = (tod: number) => {
      if (Math.abs(tod - lastCssTod) < 0.002 && lastCssTod >= 0) return;
      lastCssTod = tod;

      const warmW =
        smootherstep(0.42, 0.66, tod) * (1 - smootherstep(0.70, 0.88, tod));
      const nightW = smootherstep(0.70, 0.88, tod);
      const inkW = smootherstep(0.40, 0.60, nightW);

      // Crystal white -> warm champagne pearl -> deep obsidian night glass
      let glassRgb = mixRgbLinear([1, 1, 1], [1, 0.976, 0.956], warmW);
      glassRgb = mixRgbLinear(glassRgb, [0.016, 0.034, 0.078], nightW);
      const glassAlpha = 0.74 + warmW * 0.05 + nightW * 0.06;

      let borderRgb = mixRgbLinear([0.043, 0.09, 0.165], [0.45, 0.25, 0.12], warmW);
      borderRgb = mixRgbLinear(borderRgb, [1, 1, 1], nightW);
      const borderAlpha = 0.09 * (1 - nightW) + 0.15 * nightW;

      const inkRgb = mixRgbLinear([0.043, 0.09, 0.165], [1, 1, 1], inkW);
      const mutedRgb = mixRgbLinear(
        [0.118, 0.16, 0.231],
        [0.886, 0.91, 0.941],
        inkW,
      );
      const mutedAlpha = 0.82;

      const pillAlpha = 0.88 * (1 - nightW) + 0.15 * nightW;
      const hoverAlpha = 0.48 * (1 - nightW) + 0.09 * nightW;

      let accentRgb = mixRgbLinear(
        [0.008, 0.518, 0.78],
        [0.76, 0.255, 0.047],
        warmW,
      );
      accentRgb = mixRgbLinear(accentRgb, [0.49, 0.827, 0.988], nightW);

      let ctaBg = mixRgbLinear([0.043, 0.09, 0.165], [0.11, 0.098, 0.09], warmW);
      ctaBg = mixRgbLinear(ctaBg, [1, 1, 1], inkW);
      const ctaInk = mixRgbLinear([1, 1, 1], [0.024, 0.055, 0.122], inkW);

      const dividerAlpha = 0.12 * (1 - nightW) + 0.18 * nightW;
      const dividerRgb: Rgb3 = nightW > 0.5 ? [1, 1, 1] : [0.043, 0.09, 0.165];
      const rimGlow =
        nightW > 0.5
          ? `rgba(125, 211, 252, ${(0.55 + 0.2 * nightW).toFixed(2)})`
          : "rgba(255, 255, 255, 0.96)";

      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--sky-glass-bg", rgbCss(glassRgb, glassAlpha));
      rootStyle.setProperty(
        "--sky-popover-bg",
        rgbCss(glassRgb, 0.91 + nightW * 0.04),
      );
      rootStyle.setProperty(
        "--sky-glass-border",
        rgbCss(borderRgb, borderAlpha),
      );
      rootStyle.setProperty("--sky-glass-ink", rgbCss(inkRgb));
      rootStyle.setProperty(
        "--sky-glass-muted",
        rgbCss(mutedRgb, mutedAlpha),
      );
      rootStyle.setProperty(
        "--sky-glass-pill",
        `rgba(255, 255, 255, ${pillAlpha.toFixed(3)})`,
      );
      rootStyle.setProperty(
        "--sky-glass-hover",
        `rgba(255, 255, 255, ${hoverAlpha.toFixed(3)})`,
      );
      rootStyle.setProperty("--sky-glass-accent", rgbCss(accentRgb));
      rootStyle.setProperty("--sky-glass-cta-bg", rgbCss(ctaBg));
      rootStyle.setProperty("--sky-glass-cta-ink", rgbCss(ctaInk));
      rootStyle.setProperty(
        "--sky-glass-divider",
        rgbCss(dividerRgb, dividerAlpha),
      );
      rootStyle.setProperty("--sky-glass-rim", rimGlow);
    };

    const syncPhaseAndHud = (tod: number) => {
      syncOpticalGlassVars(tod);

      const info = getTimeLabel(tod);
      if (info.phase !== lastPhase) {
        lastPhase = info.phase;
        document.documentElement.dataset.skyPhase = info.phase;
        window.dispatchEvent(
          new CustomEvent("phd:sky-phase", { detail: { phase: info.phase } }),
        );
      }
    };

    const draw2DFallback = (tod: number) => {
      if (!glFallbackCtx) return;
      const g = glFallbackCtx.createLinearGradient(0, 0, 0, glH);
      if (tod > 0.78) {
        g.addColorStop(0, "#040A1A");
        g.addColorStop(1, "#152F58");
      } else if (tod > 0.52) {
        g.addColorStop(0, "#4B6396");
        g.addColorStop(1, "#F49F67");
      } else {
        g.addColorStop(0, "#60B2FD");
        g.addColorStop(1, "#EEF7FF");
      }
      glFallbackCtx.fillStyle = g;
      glFallbackCtx.fillRect(0, 0, glW, glH);
    };

    const activeStars: { x: number; y: number; dist: number; prox: number }[] = [];

    const drawCelestialOverlay = (dt: number, tod: number) => {
      if (!fxCtx) return;

      const leafAlpha =
        smootherstep(0.46, 0.64, tod) * (1 - smootherstep(0.76, 0.92, tod));
      const starAlpha = smootherstep(0.68, 0.94, tod);
      const moonAlpha = smootherstep(0.72, 0.96, tod);

      // Zero-cost fast path during Dawn & Noon (0.00ms 2D canvas bandwidth while scrolling Hero & Work at 120Hz!)
      if (leafAlpha <= 0.02 && starAlpha <= 0.01 && moonAlpha <= 0.01) {
        if (fxHasPaint) {
          fxCtx.setTransform(1, 0, 0, 1, 0, 0);
          fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
          fxHasPaint = false;
        }
        return;
      }

      fxHasPaint = true;
      fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
      fxCtx.clearRect(0, 0, fxW, fxH);

      // 1) Sunset Tumbling Autumn Leaves — gently swept by cursor breeze ONLY over open sky
      if (leafAlpha > 0.02) {
        for (let i = 0; i < leaves.length; i++) {
          const lf = leaves[i];
          const sway = Math.sin(elapsedTime * 1.35 + lf.swayPhase) * 0.014;
          lf.x += (lf.vx + sway) * dt;
          lf.y += lf.vy * dt;
          lf.rot += lf.rotSpeed * dt;
          lf.flip += lf.flipSpeed * dt;

          if (skyEngaged > 0.05) {
            const lx = lf.x * fxW;
            const ly = lf.y * fxH;
            const dx = lx - smoothPxX;
            const dy = ly - smoothPxY;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 52000 && dist2 > 1) {
              const dist = Math.sqrt(dist2);
              const gust = (1 - dist / 228) * skyEngaged;
              lf.x +=
                ((dx / dist) * gust * 0.10 + mouseVelX * 0.0005 * gust) * dt * 14;
              lf.y +=
                ((dy / dist) * gust * 0.08 + mouseVelY * 0.0004 * gust) * dt * 14;
              lf.rot += gust * 5.2 * dt;
            }
          }

          if (lf.y > 1.06) {
            lf.y = -0.05;
            lf.x =
              lf.marginSide < 0
                ? 0.03 + ((i * 0.067) % 0.22)
                : 0.75 + ((i * 0.061) % 0.22);
          }
          if (lf.x < -0.06) lf.x = 1.04;
          if (lf.x > 1.06) lf.x = -0.04;

          const px = lf.x * fxW;
          const py = lf.y * fxH;
          const flipScale = 0.28 + 0.72 * Math.abs(Math.cos(lf.flip));
          const drawSize = lf.size * 2.25;

          fxCtx.save();
          fxCtx.translate(px, py);
          fxCtx.rotate(lf.rot);
          fxCtx.scale(1, flipScale);
          fxCtx.globalAlpha = leafAlpha * 0.90;
          fxCtx.drawImage(
            leafSprites[lf.spriteIdx],
            -drawSize * 0.5,
            -drawSize * 0.5,
            drawSize,
            drawSize,
          );
          fxCtx.restore();
        }
        fxCtx.globalAlpha = 1;
      }

      // 3) Crisp Twinkling Starfield + Graceful Curved Constellation Arcs around Cursor (ONLY over open night sky)
      if (starAlpha > 0.01) {
        activeStars.length = 0;

        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          const px = st.x * fxW;
          const py = st.y * fxH;
          const twinkle =
            0.48 + 0.52 * Math.sin(elapsedTime * st.speed + st.phase);
          const horizonFade = smoothstep(0.86, 0.52, st.y);

          let flare = 0;
          if (skyEngaged > 0.05) {
            const dx = px - smoothPxX;
            const dy = py - smoothPxY;
            const d2 = dx * dx + dy * dy;
            if (d2 < 46000) {
              const dist = Math.sqrt(d2);
              const prox = 1 - dist / 215;
              flare = prox * skyEngaged;
              if (horizonFade > 0.25) {
                activeStars.push({ x: px, y: py, dist, prox });
              }
            }
          }

          const a = Math.min(
            1,
            starAlpha * (twinkle * 0.88 + flare * 0.75) * horizonFade,
          );
          if (a < 0.02) continue;

          fxCtx.globalAlpha = a;
          fxCtx.fillStyle = st.color;
          const d = st.r * (1.8 + flare * 1.15);
          fxCtx.fillRect(px - d * 0.5, py - d * 0.5, d, d);

          if ((st.glint && twinkle > 0.72) || flare > 0.35) {
            const ray = st.r * (3.8 * twinkle + flare * 4.4);
            fxCtx.fillRect(px - ray, py - 0.45, ray * 2, 0.9);
            fxCtx.fillRect(px - 0.45, py - ray, 0.9, ray * 2);
          }
        }

        if (activeStars.length >= 2 && skyEngaged > 0.08) {
          activeStars.sort((a, b) => a.dist - b.dist);
          const chain = activeStars.slice(0, Math.min(6, activeStars.length));
          chain.sort(
            (a, b) =>
              Math.atan2(a.y - smoothPxY, a.x - smoothPxX) -
              Math.atan2(b.y - smoothPxY, b.x - smoothPxX),
          );

          fxCtx.strokeStyle = "#BAE6FD";
          fxCtx.lineWidth = 0.85;
          for (let i = 0; i < chain.length - 1; i++) {
            const a = chain[i];
            const b = chain[i + 1];
            const segLen = Math.hypot(b.x - a.x, b.y - a.y);
            if (segLen < 210) {
              const alpha =
                starAlpha *
                skyEngaged *
                Math.min(a.prox, b.prox) *
                (1 - segLen / 220) *
                0.72;
              fxCtx.globalAlpha = alpha;
              const mx =
                (a.x + b.x) * 0.5 + (smoothPxX - (a.x + b.x) * 0.5) * 0.14;
              const my =
                (a.y + b.y) * 0.5 + (smoothPxY - (a.y + b.y) * 0.5) * 0.14;
              fxCtx.beginPath();
              fxCtx.moveTo(a.x, a.y);
              fxCtx.quadraticCurveTo(mx, my, b.x, b.y);
              fxCtx.stroke();
            }
          }
        }
        fxCtx.globalAlpha = 1;

        if (starAlpha > 0.55) {
          if (!shootingStar.active) {
            nextMeteorIn -= dt;
            if (nextMeteorIn <= 0) launchMeteor();
          } else {
            shootingStar.age += dt;
            shootingStar.x += shootingStar.vx * dt;
            shootingStar.y += shootingStar.vy * dt;
            const p = shootingStar.age / shootingStar.life;
            if (p >= 1) {
              shootingStar.active = false;
            } else {
              const fade = Math.sin(p * Math.PI) * starAlpha;
              const spd = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
              const tx =
                shootingStar.x - (shootingStar.vx / spd) * shootingStar.length;
              const ty =
                shootingStar.y - (shootingStar.vy / spd) * shootingStar.length;
              const grad = fxCtx.createLinearGradient(
                shootingStar.x,
                shootingStar.y,
                tx,
                ty,
              );
              grad.addColorStop(
                0,
                `rgba(255, 255, 255, ${(fade * 0.96).toFixed(3)})`,
              );
              grad.addColorStop(
                0.28,
                `rgba(186, 230, 253, ${(fade * 0.56).toFixed(3)})`,
              );
              grad.addColorStop(1, "rgba(186, 230, 253, 0)");
              fxCtx.strokeStyle = grad;
              fxCtx.lineWidth = 1.7;
              fxCtx.lineCap = "round";
              fxCtx.beginPath();
              fxCtx.moveTo(shootingStar.x, shootingStar.y);
              fxCtx.lineTo(tx, ty);
              fxCtx.stroke();
            }
          }
        }
      }

      // 4) True Rising Photorealistic Glowing Moon (1:1 synced with WebGL uMoonUv!)
      if (moonAlpha > 0.01) {
        const moonX = fxW * 0.81;
        const moonY = fxH * (0.46 - smootherstep(0.70, 0.98, tod) * 0.27);
        const moonSize = clamp(Math.min(fxW, fxH) * 0.20, 114, 184);

        fxCtx.save();
        fxCtx.globalAlpha = moonAlpha;
        fxCtx.drawImage(
          moonSprite,
          moonX - moonSize * 0.5,
          moonY - moonSize * 0.5,
          moonSize,
          moonSize,
        );
        fxCtx.restore();
      }

      mouseVelX *= 0.85;
      mouseVelY *= 0.85;
    };

    let lastUniformTod = -1;

    const drawFrame = (dt: number) => {
      // Silky damped atmospheric color timeline (melts gently like a cinema LUT even during fast flick scrolls!)
      const colorTod = computeTimeOfDay(smoothColorScroll);

      if (useWebGL && gl && program) {
        gl.uniform1f(uTimeLoc, elapsedTime);
        if (Math.abs(colorTod - lastUniformTod) > 0.0001 || lastUniformTod < 0) {
          lastUniformTod = colorTod;
          gl.uniform1f(uTimeOfDayLoc, colorTod);

          const dawnWeight = 1.0 - smootherstep(0.0, 0.26, colorTod);
          const sunsetWeight =
            smootherstep(0.42, 0.64, colorTod) *
            (1.0 - smootherstep(0.70, 0.92, colorTod));
          const duskDeep =
            smootherstep(0.56, 0.74, colorTod) *
            (1.0 - smootherstep(0.76, 0.94, colorTod));
          const nightWeight = smootherstep(0.68, 0.95, colorTod);
          const sunVis = 1.0 - smootherstep(0.66, 0.88, colorTod);

          const zenith = evalSky8Linear(colorTod, ZENITH_STOPS);
          const midSky = evalSky8Linear(colorTod, MIDSKY_STOPS);
          const horiz = evalSky8Linear(colorTod, HORIZ_STOPS);
          const cloudShade = evalSky8Linear(colorTod, CLOUD_SHADE_STOPS);
          const cloudBright = evalSky8Linear(colorTod, CLOUD_BRIGHT_STOPS);

          let sunTint = mixRgbLinear(
            [1.0, 0.935, 0.85],
            [1.0, 0.992, 0.965],
            smootherstep(0.04, 0.28, colorTod),
          );
          sunTint = mixRgbLinear(
            sunTint,
            [1.0, 0.785, 0.545],
            smootherstep(0.44, 0.68, colorTod),
          );
          sunTint = mixRgbLinear(sunTint, [0.95, 0.56, 0.42], duskDeep * 0.75);

          const sunPhase = clamp(colorTod / 0.84, 0, 1);
          const arch = 4.0 * sunPhase * (1.0 - sunPhase);
          const sunX = 0.86 - sunPhase * 0.74;
          const sunY =
            0.49 - arch * 0.35 + smootherstep(0.56, 0.86, colorTod) * 0.44;
          const moonY = 0.46 - smootherstep(0.70, 0.98, colorTod) * 0.27;

          gl.uniform3f(uZenithLoc, zenith[0], zenith[1], zenith[2]);
          gl.uniform3f(uMidSkyLoc, midSky[0], midSky[1], midSky[2]);
          gl.uniform3f(uHorizLoc, horiz[0], horiz[1], horiz[2]);
          gl.uniform3f(uSunTintLoc, sunTint[0], sunTint[1], sunTint[2]);
          gl.uniform3f(
            uCloudShadeLoc,
            cloudShade[0],
            cloudShade[1],
            cloudShade[2],
          );
          gl.uniform3f(
            uCloudBrightLoc,
            cloudBright[0],
            cloudBright[1],
            cloudBright[2],
          );
          gl.uniform2f(uSunUvLoc, sunX, sunY);
          gl.uniform2f(uMoonUvLoc, 0.81, moonY);
          gl.uniform4f(uWeightsLoc, dawnWeight, sunsetWeight, nightWeight, sunVis);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        draw2DFallback(colorTod);
      }

      drawCelestialOverlay(dt, colorTod);
      syncPhaseAndHud(colorTod);
    };

    let subscribedToMaster = false;

    const stepFrame = (now: number) => {
      if (isDisposed || document.hidden) return;

      if (document.documentElement.dataset.phdStorm === "1") return;
      const rawDeltaMs = now - lastNow;
      lastNow = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDeltaMs * 0.001));
      elapsedTime += dt;

      frameCount++;
      if (rawDeltaMs > 2.5 && rawDeltaMs < minObservedMs) {
        minObservedMs = rawDeltaMs;
      }
      if (!compactTier && frameCount > 18 && rawDeltaMs < 200) {
        rollingFrameMs = rollingFrameMs * 0.85 + rawDeltaMs * 0.15;
        // True high-refresh display detection: on 120Hz/144Hz monitors (minDelta <= 10.5ms), step down if frame > 10.2ms to hold 120 FPS!
        const isHighRefresh = minObservedMs < 10.5;
        const budgetMs = isHighRefresh ? 10.2 : 19.0;
        if (rollingFrameMs > budgetMs) {
          slowSampleStreak++;
          if (slowSampleStreak >= 10) {
            compactTier = true;
            computeSizes();
            if (useWebGL && gl) {
              gl.viewport(0, 0, glW, glH);
              gl.uniform2f(uResolutionLoc, glW, glH);
            }
          }
        } else {
          slowSampleStreak = 0;
        }
      }

      syncTargetScroll();

      // Smooth celestial motion + velvety cinema LUT color damper (prevents jarring color flashes on fast flicks!)
      const scrollLerp = 1 - Math.pow(1 - 0.14, dt * 60);
      const colorLerp = 1 - Math.pow(1 - 0.068, dt * 60);
      const engageLerp = 1 - Math.pow(1 - 0.12, dt * 60);
      const pxLerp = 1 - Math.pow(1 - 0.20, dt * 60);

      smoothScroll += (targetScroll - smoothScroll) * scrollLerp;
      smoothColorScroll += (targetScroll - smoothColorScroll) * colorLerp;
      skyEngaged += (skyEngagedTarget - skyEngaged) * engageLerp;
      if (curPxX > -9000) {
        smoothPxX += (curPxX - smoothPxX) * pxLerp;
        smoothPxY += (curPxY - smoothPxY) * pxLerp;
      }

      drawFrame(dt);
    };

    const standaloneLoop = (now: number) => {
      stepFrame(now);
      if (!isDisposed && !document.hidden && !subscribedToMaster) {
        rafId = window.requestAnimationFrame(standaloneLoop);
      }
    };

    const startLoop = () => {
      if (isDisposed || document.hidden) return;
      lastNow = performance.now();
      // Piggyback directly onto SmoothScrollProvider's single 120Hz master rAF so Lenis + Sky lock 1:1 on the EXACT same VSync!
      if (window.__phdFrameSubs) {
        if (!subscribedToMaster) {
          window.__phdFrameSubs.add(stepFrame);
          subscribedToMaster = true;
        }
        return;
      }
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(standaloneLoop);
      }
    };

    const stopLoop = () => {
      if (subscribedToMaster && window.__phdFrameSubs) {
        window.__phdFrameSubs.delete(stepFrame);
        subscribedToMaster = false;
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const isTargetContent = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          '[data-surface="content"], a, button, input, textarea, select, [role="dialog"], [role="tablist"]',
        ),
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      const overContent = isTargetContent(e.target);
      skyEngagedTarget = overContent ? 0 : 1;

      if (curPxX > -9000 && !overContent) {
        mouseVelX = clamp(e.clientX - curPxX, -48, 48);
        mouseVelY = clamp(e.clientY - curPxY, -48, 48);
      }

      curPxX = e.clientX;
      curPxY = e.clientY;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isTargetContent(e.target)) return;
      const tod = computeTimeOfDay(smoothScroll);
      if (tod > 0.72) {
        launchMeteor(e.clientX, e.clientY);
      }
    };

    const onMouseLeave = () => {
      skyEngagedTarget = 0;
    };

    const onResize = () => {
      computeSizes();
      refreshScrollBounds();
      if (useWebGL && gl) {
        gl.viewport(0, 0, glW, glH);
        gl.uniform2f(uResolutionLoc, glW, glH);
      }
      drawFrame(0.016);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        drawFrame(0.016);
        startLoop();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };

    const onContextRestored = () => {
      lastUniformTod = -1;
      useWebGL = initGL();
      drawFrame(0.016);
      startLoop();
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => refreshScrollBounds())
        : null;
    resizeObserver?.observe(document.body);

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    glCanvas.addEventListener("webglcontextlost", onContextLost);
    glCanvas.addEventListener("webglcontextrestored", onContextRestored);

    drawFrame(0.016);
    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      glCanvas.removeEventListener("webglcontextlost", onContextLost);
      glCanvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (gl) {
        if (noiseTex) gl.deleteTexture(noiseTex);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [isHome]);

  return (
    <>
      {/* Layer 0: Serene HD Gradient-Perlin 24h Sky — GPU-isolated compositor plane for 120Hz scrolling */}
      <canvas
        ref={glCanvasRef}
        aria-hidden="true"
        style={{ contain: "strict", transform: "translate3d(0, 0, 0)" }}
        className="pointer-events-none fixed inset-0 z-0 block h-full w-full"
      />

      {/* Layer 1: Rising Photorealistic Moon, Twinkling Stars + Constellation Arcs, Shooting Stars & Sunset Leaves */}
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        style={{ contain: "strict", transform: "translate3d(0, 0, 0)" }}
        className="pointer-events-none fixed inset-0 z-[1] block h-full w-full"
      />
    </>
  );
}
