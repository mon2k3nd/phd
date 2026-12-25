"use client";

import { useEffect, useRef } from "react";

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export function StormSkyCanvas({
  onBoltStrike,
  strikeSignal = 0,
}: {
  onBoltStrike?: () => void;
  strikeSignal?: number;
}) {
  const cloudWrapRef = useRef<HTMLDivElement | null>(null);
  const boltLayerRef = useRef<HTMLDivElement | null>(null);
  const flashTintRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onBoltStrikeRef = useRef(onBoltStrike);
  const triggerStrikeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onBoltStrikeRef.current = onBoltStrike;
  }, [onBoltStrike]);

  useEffect(() => {
    if (strikeSignal > 0) {
      triggerStrikeRef.current?.();
    }
  }, [strikeSignal]);

  useEffect(() => {
    // Pause background sunlit WebGL sky while 404 storm sky is active (0 WebGL contention)
    document.documentElement.dataset.phdStorm = "1";

    const fxCanvas = fxCanvasRef.current;
    if (!fxCanvas) {
      return () => {
        delete document.documentElement.dataset.phdStorm;
      };
    }

    const ctx = fxCanvas.getContext("2d");
    if (!ctx) {
      return () => {
        delete document.documentElement.dataset.phdStorm;
      };
    }

    let width = 0;
    let height = 0;
    let rafId = 0;
    let subscribed = false;
    let disposed = false;

    const drops: RainDrop[] = [];

    // Lightning strike envelope state
    let boltLife = 99;
    let boltMaxLife = 0.52;
    let flipBolt = false;
    let nextStrikeIn = 0.45;
    let driftTime = 0;
    let lastNow = performance.now();
    let doubleBoltTimer = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      fxCanvas.width = Math.max(1, width);
      fxCanvas.height = Math.max(1, height);
      fxCanvas.style.width = `${width}px`;
      fxCanvas.style.height = `${height}px`;

      drops.length = 0;
      const dropCount = width < 768 ? 64 : 115;
      for (let i = 0; i < dropCount; i++) {
        const depth = Math.random();
        drops.push({
          x: Math.random() * (width + 280),
          y: Math.random() * height,
          len: 16 + depth * 28,
          speed: 920 + depth * 640,
          alpha: 0.12 + depth * 0.22,
        });
      }
    };

    const spawnStrike = (alternateFlip = false) => {
      if (disposed) return;
      boltLife = 0;
      boltMaxLife = 0.46 + Math.random() * 0.14;
      if (alternateFlip) {
        flipBolt = !flipBolt;
      } else {
        flipBolt = Math.random() > 0.5;
      }
      if (boltLayerRef.current) {
        boltLayerRef.current.style.transform = flipBolt
          ? "scaleX(-1) scale(1.04)"
          : "scaleX(1) scale(1.04)";
      }
      onBoltStrikeRef.current?.();
    };

    triggerStrikeRef.current = () => spawnStrike(true);

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const step = (now: number) => {
      if (disposed || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      driftTime += dt;

      // Natural slow brooding cloud drift (pure GPU translate3d)
      if (cloudWrapRef.current) {
        const dx = Math.sin(driftTime * 0.08) * 14;
        const dy = Math.cos(driftTime * 0.06) * 6;
        cloudWrapRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.05)`;
      }

      nextStrikeIn -= dt;
      if (nextStrikeIn <= 0) {
        spawnStrike(true);
        if (Math.random() < 0.35) {
          window.clearTimeout(doubleBoltTimer);
          doubleBoltTimer = window.setTimeout(() => spawnStrike(true), 170);
        }
        nextStrikeIn = 3.2 + Math.random() * 3.4;
      }

      // Realistic double-pulse electrical discharge flicker
      let flashAlpha = 0;
      if (boltLife < boltMaxLife) {
        boltLife += dt;
        const p = Math.min(1, boltLife / boltMaxLife);
        if (p < 0.10) flashAlpha = 0.85;
        else if (p < 0.24) flashAlpha = 1.0;
        else if (p < 0.38) flashAlpha = 0.20;
        else if (p < 0.56) flashAlpha = 0.88;
        else flashAlpha = Math.max(0, 1 - (p - 0.56) / 0.44);
      }

      if (boltLayerRef.current) {
        boltLayerRef.current.style.opacity = (flashAlpha * 0.92).toFixed(3);
      }
      if (flashTintRef.current) {
        flashTintRef.current.style.opacity = (flashAlpha * 0.28).toFixed(3);
      }

      // Single-batched diagonal wind-driven rain
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = `rgba(219, 234, 254, ${(0.22 + flashAlpha * 0.18).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (const d of drops) {
        d.x -= d.speed * 0.22 * dt;
        d.y += d.speed * dt;
        if (d.y > height + 36 || d.x < -48) {
          d.x = Math.random() * (width + 280);
          d.y = -24 - Math.random() * 80;
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
      }
      ctx.stroke();
    };

    const standaloneLoop = (now: number) => {
      if (disposed || subscribed) return;
      step(now);
      rafId = window.requestAnimationFrame(standaloneLoop);
    };

    if (window.__phdFrameSubs) {
      window.__phdFrameSubs.add(step);
      subscribed = true;
    } else {
      rafId = window.requestAnimationFrame(standaloneLoop);
    }

    return () => {
      disposed = true;
      triggerStrikeRef.current = null;
      window.clearTimeout(doubleBoltTimer);
      delete document.documentElement.dataset.phdStorm;
      window.removeEventListener("resize", resize);
      if (subscribed && window.__phdFrameSubs) {
        window.__phdFrameSubs.delete(step);
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden bg-[#060C18]">
      {/* 1. Real Photorealistic Storm Cloud Sky */}
      <div
        ref={cloudWrapRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.05)" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sky-storm.webp"
          alt=""
          draggable={false}
          className="h-full w-full object-cover brightness-[0.68] contrast-[1.12] saturate-[0.95]"
        />
      </div>

      {/* 2. Photorealistic Branching Lightning Composite (screen-blended, zero MS-Paint lines) */}
      <div
        ref={boltLayerRef}
        className="pointer-events-none absolute inset-0 mix-blend-screen will-change-[opacity,transform]"
        style={{ opacity: 0 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sky-storm-bolt.webp"
          alt=""
          draggable={false}
          className="h-full w-full object-cover brightness-[1.15] contrast-[1.18]"
        />
      </div>

      {/* 3. Atmospheric Sheet-Lightning Illumination */}
      <div
        ref={flashTintRef}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_28%,rgba(147,197,253,0.45)_0%,rgba(59,130,246,0.12)_48%,transparent_80%)] will-change-[opacity]"
        style={{ opacity: 0 }}
      />

      {/* 4. Fast Single-Pass Diagonal Rain Streaks */}
      <canvas ref={fxCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
