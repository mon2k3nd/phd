"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/components/ui";
import { scrollToSection } from "@/lib/scroll-to";
import { triggerButtonPulse } from "@/components/ui/tactile-press";

const PROCESS_STEPS = [
  {
    step: "01",
    short: "Chốt bài toán",
    title: "Khảo sát & Chốt phạm vi",
    desc: "Trao đổi 30 phút để làm rõ mục tiêu, luồng người dùng và những tính năng cần ưu tiên ở bản đầu tiên.",
    output: "Đặc tả tính năng · Kiến trúc đề xuất",
    focusLon: 106.7,
    focusLat: 15,
  },
  {
    step: "02",
    short: "Báo giá cố định",
    title: "Báo giá & Lộ trình minh bạch",
    desc: "Chốt timeline từng tuần và chi phí rõ ràng theo cột mốc — sẵn sàng ký NDA bảo mật trước khi bắt đầu.",
    output: "Timeline từng tuần · Hợp đồng & NDA",
    focusLon: 139.7,
    focusLat: 24,
  },
  {
    step: "03",
    short: "Demo mỗi tuần",
    title: "Thiết kế, Lập trình & Demo định kỳ",
    desc: "Mỗi tuần đều có bản chạy thử (staging) để bạn bấm test trực tiếp và điều chỉnh kịp thời.",
    output: "Bản build chạy thử hàng tuần",
    focusLon: 12,
    focusLat: 28,
  },
  {
    step: "04",
    short: "Bàn giao 100%",
    title: "Kiểm thử, Go-live & Bàn giao",
    desc: "Đưa sản phẩm lên server thật hoặc App Store / CH Play, bàn giao toàn bộ source code và tài liệu.",
    output: "100% mã nguồn Git · Quyền server & store",
    focusLon: -74,
    focusLat: 24,
  },
  {
    step: "05",
    short: "Bảo hành go-live",
    title: "Bảo hành & Đồng hành mở rộng",
    desc: "Theo dõi vận hành, xử lý nhanh lỗi phát sinh sau khi ra mắt và nâng cấp tính năng khi lượng dùng tăng.",
    output: "Bảo hành kỹ thuật · Nâng cấp linh hoạt",
    focusLon: 103.8,
    focusLat: 10,
  },
];

const COOPERATION_MODELS = [
  {
    title: "Trọn gói theo dự án",
    meta: "Chốt scope & giá từ đầu",
    desc: "Hợp làm MVP, app hoặc web đã rõ yêu cầu. Thanh toán chia 3–4 đợt theo tiến độ.",
  },
  {
    title: "Đồng hành theo tháng",
    meta: "Linh hoạt theo sprint",
    desc: "Hợp sản phẩm cần phát triển và cải tiến liên tục mỗi tuần.",
  },
  {
    title: "Tư vấn & Tối ưu",
    meta: "3 – 10 ngày",
    desc: "Đo kiểm, sửa lỗi và tăng tốc cho hệ thống đang chạy chậm.",
  },
];

const FAQS = [
  {
    q: "Chưa có thiết kế Figma có làm được không?",
    a: "Có. Mình thiết kế giao diện trực tiếp trước khi lập trình để bạn duyệt luồng dùng.",
  },
  {
    q: "Quyền sở hữu source code thuộc về ai?",
    a: "100% thuộc về bạn. Toàn bộ mã nguồn trên Git, server và tài khoản store đều bàn giao đầy đủ.",
  },
  {
    q: "Thanh toán và bảo hành sau bàn giao thế nào?",
    a: "Thanh toán chia đợt theo từng mốc demo thực tế và có bảo hành kỹ thuật miễn phí sau khi go-live.",
  },
  {
    q: "Có hỗ trợ ký bảo mật thông tin (NDA) không?",
    a: "Có. Sẵn sàng ký NDA trước khi trao đổi chi tiết về nghiệp vụ và dữ liệu của bạn.",
  },
];

// Coarse real-world continent coastlines (lon, lat) for crisp Fibonacci dotted globe
const LAND_POLYS: number[][] = [
  [-168,65.6,-156,71.3,-135,69.5,-115,68,-94.5,71.8,-81.5,67,-78,58,-64.5,60.3,-55.7,52.1,-66.8,44.8,-75.5,35.25,-80.6,28.4,-82.8,28.5,-90,29,-97.2,27.6,-96.1,19.2,-87,21,-83,10,-77.6,7,-85.8,10,-94.8,16.2,-105.2,20.6,-114.7,31.7,-122.5,37.8,-124.7,48.4,-136.5,58.3,-151.8,59.3,-164.6,60.8],
  [-73,78,-60,82,-22,82,-18,74,-36,65,-49,61,-56,72],
  [-77.4,8.6,-71.6,12.4,-60.8,8.6,-50,1.8,-35.2,-5.4,-39.3,-17.8,-48.6,-28.5,-58.4,-34.6,-65.1,-43.5,-68.5,-53.3,-75,-50.5,-71.6,-33,-70.4,-18.5,-81.3,-5.1],
  [-9,37,-9.3,43,-1.5,46,-4.7,48.4,4,51.5,10.5,57.7,18,54.8,29.8,59.9,25.3,65.5,19,70,41,67.5,60,69.8,86,74,104,77.7,140,72.5,178,66,162,54.5,151,59.2,135.5,43.5,129,35.1,122,40.6,121.6,29.8,114,22.3,108.5,21.6,109.3,12,104.8,8.6,103.3,3.8,98.3,7.9,92.9,20.1,83.3,17.7,77.5,8.1,72.8,19,67,24.8,56.3,26.4,48.5,29.9,55.3,25.3,58.8,20.4,43.4,12.6,34.8,32.1,27.4,37,22.9,39.4,14.5,45,7.8,36.9,-5.4,36.1],
  [-5.7,50.1,1.7,52.7,-1.8,57.6,-5.7,56.5,-4.2,52.3],
  [130.2,31.2,135.8,33.5,140.9,36.9,145.5,43.3,139.8,39.9,133,35.6],
  [109.6,2,117.8,2,116.5,-3.5,110,-2.8],
  [95.3,5.6,104.5,-5.9,106,-3.2,97.5,5.2],
  [114.1,-21.8,130.4,-12.4,142.5,-10.7,153.6,-28.6,146.4,-39.1,134.1,-32.7,118,-35.1,113.4,-26.3],
  [-5.8,35.8,10.2,36.8,32.3,31.3,43.1,11.6,51.4,10.4,40.9,-2.3,34.8,-19.8,27.9,-33,18.4,-34.1,14.5,-22.9,11.9,-4.8,3.4,6.4,-7.5,4.4,-16.6,13.4,-15.9,23.7],
  [49.3,-12,50.5,-15.5,47.1,-24.9,43.6,-23.5,44.4,-16.2],
];

const CITIES: Array<{ lon: number; lat: number; label: string }> = [
  { lon: 106.7, lat: 10.8, label: "SGN" }, // Ho Chi Minh
  { lon: 105.8, lat: 21.0, label: "HAN" }, // Hanoi
  { lon: 103.8, lat: 1.35, label: "SIN" },
  { lon: 139.7, lat: 35.7, label: "TYO" },
  { lon: 127.0, lat: 37.6, label: "SEL" },
  { lon: 114.2, lat: 22.3, label: "HKG" },
  { lon: 151.2, lat: -33.9, label: "SYD" },
  { lon: 55.3, lat: 25.2, label: "DXB" },
  { lon: -0.1, lat: 51.5, label: "LON" },
  { lon: 8.7, lat: 50.1, label: "FRA" },
  { lon: -74.0, lat: 40.7, label: "NYC" },
  { lon: -122.4, lat: 37.8, label: "SFO" },
  { lon: -46.6, lat: -23.5, label: "GRU" },
  { lon: 31.2, lat: 30.0, label: "CAI" },
];

let cachedEarthMask: Uint8Array | null = null;
const MASK_W = 256;
const MASK_H = 128;

function getEarthMask(): Uint8Array | null {
  if (cachedEarthMask) return cachedEarthMask;
  if (typeof document === "undefined") return null;
  try {
    const c = document.createElement("canvas");
    c.width = MASK_W;
    c.height = MASK_H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    const sx = MASK_W / 360;
    const sy = MASK_H / 180;
    ctx.fillStyle = "#fff";
    for (const poly of LAND_POLYS) {
      ctx.beginPath();
      ctx.moveTo((poly[0] + 180) * sx, (90 - poly[1]) * sy);
      for (let i = 2; i < poly.length; i += 2) {
        ctx.lineTo((poly[i] + 180) * sx, (90 - poly[i + 1]) * sy);
      }
      ctx.closePath();
      ctx.fill();
    }
    const img = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
    const out = new Uint8Array(MASK_W * MASK_H);
    for (let i = 0; i < out.length; i++) out[i] = img[i * 4 + 3];
    cachedEarthMask = out;
    return out;
  } catch {
    return null;
  }
}

function lonLatToVec(lon: number, lat: number): [number, number, number] {
  const phi = (lat * Math.PI) / 180;
  const lam = (lon * Math.PI) / 180;
  return [
    Math.cos(phi) * Math.sin(lam),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lam),
  ];
}

type RgbTuple = readonly [number, number, number];

function smoothRange(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function mixRgb(a: RgbTuple, b: RgbTuple, w: number): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * w),
    Math.round(a[1] + (b[1] - a[1]) * w),
    Math.round(a[2] + (b[2] - a[2]) * w),
  ];
}

function mix3Rgb(
  day: RgbTuple,
  sunset: RgbTuple,
  night: RgbTuple,
  sunsetW: number,
  nightW: number,
): [number, number, number] {
  const warm = mixRgb(day, sunset, sunsetW);
  return mixRgb(warm, night, nightW);
}

function rgbaStr(c: RgbTuple, a: number): string {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(3)})`;
}

/**
 * Interactive 3D Obsidian-Crystal Earth Globe with Real Continents, Multi-Arc Telemetry,
 * Landing Shockwaves, Orbiting Milestone Beacons & Drag-to-Spin Physics.
 */
function DeliveryGlobeCanvas({ activeStep }: { activeStep: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(activeStep);
  const targetYawRef = useRef<number | null>(null);
  const targetPitchRef = useRef<number | null>(null);
  const burstRef = useRef(1);

  useEffect(() => {
    stepRef.current = activeStep;
    const st = PROCESS_STEPS[activeStep] ?? PROCESS_STEPS[0];
    targetYawRef.current = (-st.focusLon * Math.PI) / 180;
    targetPitchRef.current = (st.focusLat * Math.PI) / 180;
    burstRef.current = 1;
  }, [activeStep]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mask = getEarthMask();
    const isLand = (x: number, y: number, z: number) => {
      if (!mask) return false;
      const lat = Math.asin(Math.max(-1, Math.min(1, y))) * (180 / Math.PI);
      const lon = Math.atan2(x, z) * (180 / Math.PI);
      const u = Math.floor(((lon + 180) / 360) * MASK_W) % MASK_W;
      const v = Math.max(
        0,
        Math.min(MASK_H - 1, Math.floor(((90 - lat) / 180) * MASK_H)),
      );
      return mask[v * MASK_W + ((u + MASK_W) % MASK_W)] > 80;
    };

    // 1,350 Fibonacci-lattice surface points separated into dense glowing continents + faint ocean grid
    const N = 1350;
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));
    const landPts: Array<[number, number, number]> = [];
    const oceanPts: Array<[number, number, number]> = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - ((2 * i + 1) / N);
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = GOLDEN * i;
      const x = Math.cos(th) * r;
      const z = Math.sin(th) * r;
      if (isLand(x, y, z)) {
        landPts.push([x, y, z]);
      } else if (i % 3 === 0) {
        oceanPts.push([x, y, z]);
      }
    }

    const cityVecs = CITIES.map((c) => ({
      ...c,
      v: lonLatToVec(c.lon, c.lat),
    }));

    const arcPairs: Array<[number, number, number]> = [
      [0, 3, 0.0],  // SGN -> TYO
      [0, 2, 0.25], // SGN -> SIN
      [2, 8, 0.5],  // SIN -> LON
      [8, 10, 0.72],// LON -> NYC
      [1, 5, 0.38], // HAN -> HKG
      [10, 11, 0.85],// NYC -> SFO
    ];

    let w = 480;
    let h = 480;
    let dpr = 1;
    let rafId = 0;
    let visible = false;

    let yaw = (-106.7 * Math.PI) / 180;
    let pitch = 0.26;
    let velYaw = 0.16;
    let velPitch = 0;
    let dragging = false;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let hoverX = -999;
    let hoverY = -999;
    let timeAcc = 0;
    let lastNow = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(260, rect.width || 480);
      h = Math.max(260, rect.height || 480);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      targetYawRef.current = null;
      targetPitchRef.current = null;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      velYaw = 0;
      velPitch = 0;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      hoverX = e.clientX - rect.left;
      hoverY = e.clientY - rect.top;
      if (!dragging) return;
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      yaw += dx * 0.0065;
      pitch = Math.max(-0.65, Math.min(0.65, pitch + dy * 0.0055));
      velYaw = dx * 0.18;
      velPitch = dy * 0.12;
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };
    const onLeave = () => {
      hoverX = -999;
      hoverY = -999;
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    const project = (
      px: number,
      py: number,
      pz: number,
      cy: number,
      sy: number,
      cp: number,
      sp: number,
      R: number,
      ox: number,
      oy: number,
    ) => {
      // Y-axis spin
      const x1 = px * cy + pz * sy;
      const z1 = -px * sy + pz * cy;
      // X-axis tilt (invert py so North is UP)
      const yScreen = -py;
      const y2 = yScreen * cp - z1 * sp;
      const z2 = yScreen * sp + z1 * cp;
      return { sx: ox + x1 * R, sy: oy + y2 * R, z: z2 };
    };

    const draw = (now: number) => {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      timeAcc += dt;
      burstRef.current = Math.max(0, burstRef.current - dt * 1.1);

      if (!dragging) {
        if (targetYawRef.current !== null) {
          // Shortest angular delta smoothly glides globe toward focused step region
          let diff = targetYawRef.current - yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          yaw += diff * Math.min(1, dt * 4.5);
          if (Math.abs(diff) < 0.015) targetYawRef.current = null;
        } else {
          velYaw += (0.18 + burstRef.current * 0.35 - velYaw) * Math.min(1, dt * 2.5);
          yaw += velYaw * dt;
        }

        if (targetPitchRef.current !== null) {
          const dp = targetPitchRef.current - pitch;
          pitch += dp * Math.min(1, dt * 4.5);
          if (Math.abs(dp) < 0.01) targetPitchRef.current = null;
        } else {
          velPitch *= Math.pow(0.15, dt);
          pitch = Math.max(-0.55, Math.min(0.55, pitch + velPitch * dt));
          pitch += (0.24 - pitch) * Math.min(1, dt * 0.6);
        }
      }

      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const ox = w * 0.5;
      const oy = h * 0.5;
      const R = Math.min(w, h) * 0.375;

      // Synchronize 3D globe palette smoothly with live sky time-of-day (Day -> Warm Sunset -> Night)
      const tod =
        typeof window.__phdColorTod === "number"
          ? window.__phdColorTod
          : typeof window.__phdScroll?.progress === "number"
            ? window.__phdScroll.progress
            : 0.65;
      const sunsetW =
        smoothRange(0.38, 0.60, tod) * (1 - smoothRange(0.72, 0.90, tod));
      const nightW = smoothRange(0.70, 0.90, tod);

      const haloRgb = mix3Rgb([56, 189, 248], [251, 146, 60], [56, 189, 248], sunsetW, nightW);
      const haloDeepRgb = mix3Rgb([2, 132, 199], [234, 88, 12], [2, 132, 199], sunsetW, nightW);
      const sphereTop = mix3Rgb([37, 99, 235], [124, 62, 102], [21, 54, 104], sunsetW, nightW);
      const sphereMid = mix3Rgb([17, 58, 128], [62, 39, 82], [11, 29, 58], sunsetW, nightW);
      const sphereDeep = mix3Rgb([9, 32, 74], [29, 21, 52], [6, 16, 34], sunsetW, nightW);
      const sphereRim = mix3Rgb([14, 68, 138], [96, 48, 82], [11, 36, 71], sunsetW, nightW);
      const fresnelRgb = mix3Rgb([186, 230, 253], [253, 186, 116], [125, 211, 252], sunsetW, nightW);
      const landRgb = mix3Rgb([240, 249, 255], [255, 237, 213], [186, 230, 253], sunsetW, nightW);
      const oceanRgb = mix3Rgb([186, 230, 253], [253, 186, 116], [125, 211, 252], sunsetW, nightW);
      const arcPrimary = mix3Rgb([56, 189, 248], [251, 146, 60], [125, 211, 252], sunsetW, nightW);
      const arcSecondary = mix3Rgb([14, 165, 233], [253, 186, 116], [56, 189, 248], sunsetW, nightW);
      const orbitRgb = mix3Rgb([255, 255, 255], [255, 237, 213], [186, 230, 253], sunsetW, nightW);

      // 1) Outer Atmospheric Halo
      const halo = ctx.createRadialGradient(ox, oy, R * 0.78, ox, oy, R * 1.38);
      halo.addColorStop(0, rgbaStr(haloRgb, 0.28));
      halo.addColorStop(0.55, rgbaStr(haloDeepRgb, 0.12));
      halo.addColorStop(1, rgbaStr(haloDeepRgb, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ox, oy, R * 1.38, 0, Math.PI * 2);
      ctx.fill();

      // 2) Tilted Back Orbital Ring (behind globe)
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(-0.24);
      ctx.strokeStyle = rgbaStr(orbitRgb, 0.30);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.28, R * 0.34, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 3) Atmospheric Glass Sphere Core (Day Cerulean -> Sunset Plum-Amber -> Night Obsidian)
      const sphereGrad = ctx.createRadialGradient(
        ox - R * 0.34,
        oy - R * 0.36,
        R * 0.08,
        ox + R * 0.1,
        oy + R * 0.12,
        R * 1.05,
      );
      sphereGrad.addColorStop(0, rgbaStr(sphereTop, 1));
      sphereGrad.addColorStop(0.45, rgbaStr(sphereMid, 1));
      sphereGrad.addColorStop(0.86, rgbaStr(sphereDeep, 1));
      sphereGrad.addColorStop(1, rgbaStr(sphereRim, 1));
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(ox, oy, R, 0, Math.PI * 2);
      ctx.fill();

      // Fresnel adaptive inner rim
      ctx.strokeStyle = rgbaStr(fresnelRgb, 0.48);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ox, oy, R - 0.7, 0, Math.PI * 2);
      ctx.stroke();

      // 4) Ocean grid dots (subtle structure)
      for (const [x, y, z] of oceanPts) {
        const p = project(x, y, z, cy, sy, cp, sp, R, ox, oy);
        if (p.z < -0.1) continue;
        const front = Math.max(0, p.z);
        ctx.fillStyle = rgbaStr(oceanRgb, 0.05 + front * 0.14);
        ctx.fillRect(p.sx - 0.6, p.sy - 0.6, 1.2, 1.2);
      }

      // 5) Real Continents Dotted Matrix
      for (const [x, y, z] of landPts) {
        const p = project(x, y, z, cy, sy, cp, sp, R, ox, oy);
        if (p.z < -0.25) {
          ctx.fillStyle = rgbaStr(arcSecondary, 0.09);
          ctx.fillRect(p.sx - 0.6, p.sy - 0.6, 1.2, 1.2);
          continue;
        }
        const depth = Math.max(0, Math.min(1, (p.z + 0.25) / 1.25));
        let hoverGlow = 0;
        if (hoverX > -500) {
          const d = Math.hypot(p.sx - hoverX, p.sy - hoverY);
          if (d < 56) hoverGlow = 1 - d / 56;
        }
        const rad = 1.05 + depth * 1.15 + hoverGlow * 1.3;
        const alpha = 0.24 + depth * 0.72;
        ctx.fillStyle =
          hoverGlow > 0.25
            ? `rgba(255, 255, 255, ${Math.min(1, alpha + 0.3).toFixed(3)})`
            : rgbaStr(landRgb, alpha);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6) City Hubs with breathing rings
      const projectedCities = cityVecs.map((c) => ({
        ...c,
        p: project(c.v[0], c.v[1], c.v[2], cy, sy, cp, sp, R, ox, oy),
      }));

      for (const c of projectedCities) {
        if (c.p.z <= 0.05) continue;
        const depth = c.p.z;
        ctx.fillStyle = rgbaStr(arcPrimary, 0.45 + depth * 0.55);
        ctx.beginPath();
        ctx.arc(c.p.sx, c.p.sy, 2.2 + depth * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7) Simultaneous Animated Great-Circle Telemetry Arcs + Landing Shockwaves
      for (let i = 0; i < arcPairs.length; i++) {
        const [fromIdx, toIdx, phase] = arcPairs[i];
        const A = cityVecs[fromIdx]?.v;
        const B = cityVecs[toIdx]?.v;
        if (!A || !B) continue;

        const prog = (timeAcc * 0.34 + phase) % 1;
        const drawEnd = Math.min(1, prog * 1.45);
        const tailStart = Math.max(0, drawEnd - 0.42);
        const fadeOut = prog > 0.72 ? 1 - (prog - 0.72) / 0.28 : 1;
        const isPrimary = i === stepRef.current % arcPairs.length;

        const steps = 22;
        let prevPt: { sx: number; sy: number; z: number } | null = null;
        let headPt: { sx: number; sy: number; z: number } | null = null;

        for (let s = 0; s <= steps; s++) {
          const u = tailStart + ((drawEnd - tailStart) * s) / steps;
          const ix = A[0] + (B[0] - A[0]) * u;
          const iy = A[1] + (B[1] - A[1]) * u;
          const iz = A[2] + (B[2] - A[2]) * u;
          const len = Math.hypot(ix, iy, iz) || 1;
          const arch = 1 + Math.sin(u * Math.PI) * (isPrimary ? 0.34 : 0.22);
          const pt = project(
            (ix / len) * arch,
            (iy / len) * arch,
            (iz / len) * arch,
            cy,
            sy,
            cp,
            sp,
            R,
            ox,
            oy,
          );
          if (prevPt && (pt.z > -0.25 || prevPt.z > -0.25)) {
            const segAlpha = (s / steps) * fadeOut * (isPrimary ? 0.95 : 0.6);
            ctx.strokeStyle = rgbaStr(
              isPrimary ? arcPrimary : arcSecondary,
              segAlpha,
            );
            ctx.lineWidth = isPrimary ? 2.1 : 1.3;
            ctx.beginPath();
            ctx.moveTo(prevPt.sx, prevPt.sy);
            ctx.lineTo(pt.sx, pt.sy);
            ctx.stroke();
          }
          prevPt = pt;
          headPt = pt;
        }

        // Bright comet head
        if (headPt && headPt.z > -0.15 && drawEnd < 0.99) {
          ctx.fillStyle = `rgba(255, 255, 255, ${fadeOut.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(headPt.sx, headPt.sy, isPrimary ? 3.2 : 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Landing shockwave ring when arc reaches destination
        if (drawEnd >= 0.95) {
          const dest = projectedCities[toIdx]?.p;
          if (dest && dest.z > 0) {
            const ringP = (prog - 0.65) / 0.35;
            const ringR = 3 + Math.max(0, ringP) * 18;
            ctx.strokeStyle = rgbaStr(arcPrimary, fadeOut * 0.85);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(dest.sx, dest.sy, ringR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // 8) Front Tilted Orbital Ring + 5 Milestone Satellites (01..05)
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(-0.24);
      ctx.strokeStyle = rgbaStr(orbitRgb, 0.45);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.28, R * 0.34, 0, 0, Math.PI);
      ctx.stroke();

      for (let m = 0; m < 5; m++) {
        const ang = timeAcc * 0.25 + (m * Math.PI * 2) / 5;
        const mx = Math.cos(ang) * R * 1.28;
        const my = Math.sin(ang) * R * 0.34;
        const isFront = Math.sin(ang) >= 0;
        const active = m === stepRef.current;

        ctx.globalAlpha = isFront ? 1 : 0.38;
        ctx.fillStyle = active ? rgbaStr(arcPrimary, 1) : "#FFFFFF";
        ctx.beginPath();
        ctx.arc(mx, my, active ? 5.2 : 3.0, 0, Math.PI * 2);
        ctx.fill();

        if (active) {
          ctx.strokeStyle = rgbaStr(arcPrimary, 0.72);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(mx, my, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 9) Subtle top-left specular glass reflection across the globe
      const gloss = ctx.createRadialGradient(
        ox - R * 0.42,
        oy - R * 0.42,
        2,
        ox - R * 0.42,
        oy - R * 0.42,
        R * 0.7,
      );
      gloss.addColorStop(0, "rgba(255, 255, 255, 0.16)");
      gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = gloss;
      ctx.beginPath();
      ctx.arc(ox, oy, R, 0, Math.PI * 2);
      ctx.fill();

      rafId = window.requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries.some((e) => e.isIntersecting);
        if (nextVis && !visible) {
          visible = true;
          lastNow = performance.now();
          if (!rafId) rafId = window.requestAnimationFrame(draw);
        } else if (!nextVis) {
          visible = false;
        }
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(canvas);

    return () => {
      visible = false;
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative flex w-full flex-col items-center">
      <canvas
        ref={canvasRef}
        aria-label="Quả cầu dữ liệu 3D tương tác — kéo để xoay"
        className="h-[360px] w-full cursor-grab touch-none active:cursor-grabbing sm:h-[440px] lg:h-[490px]"
      />
      <p
        style={{
          color: "var(--sky-scene-muted)",
          textShadow: "var(--sky-scene-shadow)",
        }}
        className="mt-1 text-[12.5px] font-normal select-none"
      >
        Kéo để xoay · Chọn bước để xem chi tiết
      </p>
    </div>
  );
}

export function ProcessAndProofBand() {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showStepExtra, setShowStepExtra] = useState(false);
  const [expandedModels, setExpandedModels] = useState<Record<string, boolean>>({});
  const activeStep = PROCESS_STEPS[activeStepIdx] ?? PROCESS_STEPS[0];

  const handleSelectStep = (idx: number) => {
    setActiveStepIdx(idx);
    setShowStepExtra(false);
    const step = PROCESS_STEPS[idx];
    if (step) {
      window.dispatchEvent(
        new CustomEvent("phd:contact-stage", {
          detail: {
            stepIndex: idx,
            stepTitle: `${step.step} · ${step.short}`,
          },
        }),
      );
    }
  };

  return (
    <section
      id="process"
      data-scene="arsenal"
      aria-labelledby="process-heading"
      style={{ contain: "layout style" }}
      className="relative flex min-h-screen flex-col justify-center bg-transparent py-[clamp(48px,6.5vw,120px)]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-[clamp(16px,4vw,64px)]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: Editorial Steps & Detail */}
          <div className="min-w-0 lg:col-span-7">
            <h2
              id="process-heading"
              style={{
                color: "var(--sky-scene-ink)",
                textShadow: "var(--sky-scene-shadow)",
              }}
              className="text-[clamp(28px,4vw,52px)] leading-[1.03] font-semibold tracking-[-0.035em]"
            >
              Quy trình triển khai.
            </h2>
            <p
              style={{
                color: "var(--sky-scene-muted)",
                textShadow: "var(--sky-scene-shadow)",
              }}
              className="mt-4 max-w-xl text-[15.5px] leading-relaxed font-medium"
            >
              Rõ phạm vi từ ngày đầu, demo mỗi tuần và bàn giao toàn bộ mã nguồn.
            </p>

            {/* Step Tabs */}
            <div
              data-surface="content"
              className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0"
              role="tablist"
              aria-label="Các bước triển khai dự án"
            >
              {PROCESS_STEPS.map((item, idx) => {
                const active = idx === activeStepIdx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectStep(idx)}
                    style={
                      active
                        ? {
                            backgroundColor: "var(--sky-card-cta-bg)",
                            borderColor: "var(--sky-card-cta-bg)",
                            color: "var(--sky-card-cta-ink)",
                          }
                        : {
                            backgroundColor: "var(--sky-card-bg)",
                            borderColor: "var(--sky-card-border)",
                            color: "var(--sky-card-ink)",
                          }
                    }
                    className="inline-flex min-h-[44px] shrink-0 snap-start cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <span
                      style={{
                        color: "var(--sky-card-accent)",
                      }}
                      className="text-[12px] font-semibold"
                    >
                      {item.step}
                    </span>
                    <span className="whitespace-nowrap">{item.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Step Stage */}
            <div
              data-surface="content"
              style={{
                backgroundColor: "var(--sky-card-bg)",
                borderColor: "var(--sky-card-border)",
              }}
              className="mt-5 rounded-[24px] border p-6 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  style={{ color: "var(--sky-card-accent)" }}
                  className="text-[13px] font-semibold"
                >
                  Bước {Number(activeStep.step)}
                </span>
                <span
                  style={{ color: "var(--sky-card-muted)" }}
                  className={`text-[12.5px] ${showStepExtra ? "block" : "hidden md:block"}`}
                >
                  {activeStep.output}
                </span>
              </div>
              <h3
                style={{ color: "var(--sky-card-ink)" }}
                className="mt-2.5 text-[21px] font-semibold tracking-[-0.02em] sm:text-[25px]"
              >
                {activeStep.title}
              </h3>
              <p
                style={{ color: "var(--sky-card-muted)" }}
                className={`mt-2 text-[14.5px] leading-[1.7] ${showStepExtra ? "" : "line-clamp-2 md:line-clamp-none"}`}
              >
                {activeStep.desc}
              </p>
              <button
                type="button"
                onClick={() => setShowStepExtra((prev) => !prev)}
                className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center text-[13px] font-semibold text-[#0284C7] md:hidden"
              >
                {showStepExtra ? "Thu gọn" : "Xem thêm"}
              </button>
            </div>
          </div>

          {/* RIGHT: Interactive 3D Sky-Synchronized Earth Globe Canvas (hidden on mobile < 768px) */}
          <div className="hidden flex-col items-center justify-center md:flex lg:col-span-5">
            <DeliveryGlobeCanvas activeStep={activeStepIdx} />
          </div>
        </div>

        {/* Bottom Tier: Engagement Models + Compact FAQ */}
        <div
          style={{ borderColor: "var(--sky-card-divider)" }}
          className="mt-12 grid grid-cols-1 gap-6 border-t pt-10 lg:mt-14 lg:grid-cols-12 lg:pt-12"
        >
          <div className="no-scrollbar flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:col-span-7 lg:grid-cols-3">
            {COOPERATION_MODELS.map((model) => {
              const expanded = Boolean(expandedModels[model.title]);
              return (
                <div
                  key={model.title}
                  data-surface="content"
                  style={{
                    backgroundColor: "var(--sky-card-bg)",
                    borderColor: "var(--sky-card-border)",
                  }}
                  className="flex w-[85vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-[22px] border p-5 shadow-[0_10px_28px_rgba(12,74,110,0.07)] md:w-auto md:max-w-none md:shrink"
                >
                  <div>
                    <span
                      style={{ color: "var(--sky-card-accent)" }}
                      className="text-[12px] font-medium"
                    >
                      {model.meta}
                    </span>
                    <h3
                      style={{ color: "var(--sky-card-ink)" }}
                      className="mt-1.5 text-[17px] font-semibold"
                    >
                      {model.title}
                    </h3>
                    <p
                      style={{ color: "var(--sky-card-muted)" }}
                      className={`mt-1.5 text-[13.5px] leading-relaxed ${expanded ? "" : "line-clamp-2 md:line-clamp-none"}`}
                    >
                      {model.desc}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedModels((prev) => ({
                          ...prev,
                          [model.title]: !prev[model.title],
                        }))
                      }
                      className="mt-0.5 inline-flex min-h-[44px] cursor-pointer items-center text-[12.5px] font-semibold text-[#0284C7] md:hidden"
                    >
                      {expanded ? "Thu gọn" : "Xem thêm"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      triggerButtonPulse(e, "dark");
                      scrollToSection("contact");
                    }}
                    style={{ color: "var(--sky-card-ink)" }}
                    className="mt-3 inline-flex min-h-[44px] w-fit cursor-pointer items-center gap-1 text-[13px] font-semibold transition-opacity hover:opacity-75"
                  >
                    <span>Trao đổi hình thức này</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div
            data-surface="content"
            style={{
              backgroundColor: "var(--sky-card-bg)",
              borderColor: "var(--sky-card-border)",
            }}
            className="rounded-[22px] border px-5 py-2.5 shadow-[0_10px_28px_rgba(12,74,110,0.07)] lg:col-span-5"
          >
            <div>
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    style={{
                      borderColor: idx > 0 ? "var(--sky-card-divider)" : "transparent",
                    }}
                    className={cn("py-2", idx > 0 && "border-t")}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      style={{ color: "var(--sky-card-ink)" }}
                      className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 py-1.5 text-left text-[13.5px] font-semibold transition-opacity hover:opacity-80"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        style={{
                          color: isOpen ? "var(--sky-card-accent)" : "var(--sky-card-muted)",
                        }}
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-200",
                          isOpen && "rotate-180",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p
                        style={{ color: "var(--sky-card-muted)" }}
                        className="mt-1.5 pr-5 text-[13px] leading-relaxed"
                      >
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
