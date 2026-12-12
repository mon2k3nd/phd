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
  flickerSeed: number;
}

interface CloudPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  layer: number;
  shade: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface StormSkyCanvasProps {
  soundEnabled: boolean;
  onBoltStrike?: () => void;
  strikeTrigger?: number;
}

function buildBoltSegments(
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
  if (displace < 4 || depth > 6) {
    out.push({ x1, y1, x2, y2, width, alpha });
    return;
  }

  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.45;

  buildBoltSegments(x1, y1, midX, midY, displace * 0.52, width, alpha, depth + 1, out);
  buildBoltSegments(midX, midY, x2, y2, displace * 0.52, width, alpha, depth + 1, out);

  // Forked secondary branch
  if (depth <= 3 && Math.random() < 0.42) {
    const branchAngle = (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.45);
    const branchLen = Math.hypot(x2 - x1, y2 - y1) * (0.45 + Math.random() * 0.35);
    const bx = midX + Math.sin(branchAngle) * branchLen;
    const by = midY + Math.cos(branchAngle) * branchLen * 0.78;
    buildBoltSegments(
      midX,
      midY,
      bx,
      by,
      displace * 0.38,
      Math.max(0.8, width * 0.48),
      alpha * 0.65,
      depth + 2,
      out,
    );
  }
}

export function StormSkyCanvas({
  soundEnabled,
  onBoltStrike,
  strikeTrigger = 0,
}: StormSkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const onBoltStrikeRef = useRef(onBoltStrike);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const spawnStrikeRef = useRef<((targetX?: number) => void) | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    onBoltStrikeRef.current = onBoltStrike;
  }, [onBoltStrike]);

  useEffect(() => {
    if (strikeTrigger > 0) {
      spawnStrikeRef.current?.();
    }
  }, [strikeTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const clouds: CloudPuff[] = [];
    const drops: RainDrop[] = [];
    const bolts: LightningBolt[] = [];
    let skyFlash = 0;
    let nextStrikeIn = 0.75; // First dramatic strike soon after load
    let lastTime = performance.now();

    const playThunder = (intensity: number) => {
      if (!soundEnabledRef.current) return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtor();
        }
        const actx = audioCtxRef.current;
        if (actx.state === "suspended") {
          void actx.resume();
        }

        const duration = 2.6;
        const sampleRate = actx.sampleRate;
        const buffer = actx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < data.length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.04 * white) / 1.04;
          const t = i / sampleRate;
          const crack = t < 0.14 ? Math.exp(-t * 16) * 1.4 : 0;
          const rumble = Math.exp(-t * 1.15) * (0.65 + 0.35 * Math.sin(t * 11));
          data[i] = lastOut * (crack + rumble) * 3.2;
        }

        const src = actx.createBufferSource();
        src.buffer = buffer;

        const filter = actx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(520, actx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(75, actx.currentTime + 2.2);

        const gain = actx.createGain();
        gain.gain.setValueAtTime(0.001, actx.currentTime);
        gain.gain.linearRampToValueAtTime(0.45 * intensity, actx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + duration);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(actx.destination);
        src.start();
      } catch {
        // Ignore audio errors when blocked by browser policy
      }
    };

    const initScene = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      clouds.length = 0;
      const puffCount = width < 768 ? 18 : 28;
      for (let i = 0; i < puffCount; i++) {
        const layer = i % 3;
        clouds.push({
          x: Math.random() * (width + 400) - 200,
          y: height * (0.04 + layer * 0.09 + Math.random() * 0.12),
          rx: (width < 768 ? 140 : 230) + Math.random() * 190,
          ry: 55 + Math.random() * 68,
          speed: (14 + layer * 10 + Math.random() * 12) * (Math.random() > 0.1 ? 1 : 0.7),
          layer,
          shade: 0.25 + Math.random() * 0.4,
        });
      }

      drops.length = 0;
      const dropCount = width < 768 ? 55 : 105;
      for (let i = 0; i < dropCount; i++) {
        drops.push({
          x: Math.random() * (width + 200),
          y: Math.random() * height,
          len: 14 + Math.random() * 22,
          speed: 780 + Math.random() * 520,
          alpha: 0.08 + Math.random() * 0.18,
        });
      }
    };

    const spawnStrike = (targetX?: number) => {
      const originX =
        targetX !== undefined
          ? targetX
          : width * (0.12 + Math.random() * 0.76);
      const originY = height * (0.04 + Math.random() * 0.12);
      const endX = originX + (Math.random() - 0.5) * Math.min(240, width * 0.22);
      const endY = height * (0.58 + Math.random() * 0.34);

      const segments: BoltSegment[] = [];
      buildBoltSegments(
        originX,
        originY,
        endX,
        endY,
        Math.min(130, width * 0.14),
        2.9,
        1,
        0,
        segments,
      );

      bolts.push({
        segments,
        originX,
        originY,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.18,
        flickerSeed: Math.random() * 10,
      });

      skyFlash = Math.max(skyFlash, 0.92);
      onBoltStrikeRef.current?.();
      playThunder(0.95);
    };

    spawnStrikeRef.current = spawnStrike;

    const handleResize = () => initScene();
    initScene();
    window.addEventListener("resize", handleResize);

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      nextStrikeIn -= dt;
      if (nextStrikeIn <= 0) {
        spawnStrike();
        // Occasional double strike for dramatic thunderfeel
        if (Math.random() < 0.32) {
          window.setTimeout(() => spawnStrike(), 170);
        }
        nextStrikeIn = 2.6 + Math.random() * 3.4;
      }

      skyFlash = Math.max(0, skyFlash - dt * 2.9);

      // 1. Deep pre-rain storm sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      const flashBoost = skyFlash * 0.38;
      skyGrad.addColorStop(
        0,
        `rgb(${Math.round(7 + flashBoost * 45)}, ${Math.round(13 + flashBoost * 62)}, ${Math.round(25 + flashBoost * 95)})`,
      );
      skyGrad.addColorStop(
        0.52,
        `rgb(${Math.round(16 + flashBoost * 58)}, ${Math.round(28 + flashBoost * 78)}, ${Math.round(48 + flashBoost * 112)})`,
      );
      skyGrad.addColorStop(
        1,
        `rgb(${Math.round(28 + flashBoost * 45)}, ${Math.round(44 + flashBoost * 62)}, ${Math.round(68 + flashBoost * 85)})`,
      );
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Internal sheet-lightning glow behind clouds
      for (const b of bolts) {
        const progress = b.life / b.maxLife;
        const flicker =
          progress < 0.25
            ? 1
            : progress < 0.42
              ? 0.28
              : progress < 0.62
                ? 0.85
                : Math.max(0, 1 - (progress - 0.62) / 0.38);
        if (flicker > 0.05) {
          const glow = ctx.createRadialGradient(
            b.originX,
            b.originY + 30,
            10,
            b.originX,
            b.originY + 30,
            Math.max(width, height) * 0.55,
          );
          glow.addColorStop(0, `rgba(186, 230, 253, ${0.42 * flicker})`);
          glow.addColorStop(0.35, `rgba(56, 189, 248, ${0.16 * flicker})`);
          glow.addColorStop(1, "rgba(15, 23, 42, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }
      }

      // 3. Drifting heavy storm cloud banks
      for (const c of clouds) {
        c.x += c.speed * dt;
        if (c.x - c.rx > width + 120) {
          c.x = -c.rx - 100;
        }
        const cloudGrad = ctx.createRadialGradient(
          c.x,
          c.y - c.ry * 0.15,
          c.rx * 0.12,
          c.x,
          c.y,
          c.rx,
        );
        const rimAlpha = 0.16 + skyFlash * 0.26;
        const bodyDark = Math.round(14 + c.shade * 18 + skyFlash * 30);
        cloudGrad.addColorStop(0, `rgba(${bodyDark + 12}, ${bodyDark + 22}, ${bodyDark + 38}, 0.72)`);
        cloudGrad.addColorStop(0.55, `rgba(${bodyDark}, ${bodyDark + 8}, ${bodyDark + 20}, 0.52)`);
        cloudGrad.addColorStop(0.85, `rgba(125, 211, 252, ${rimAlpha * 0.25})`);
        cloudGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Jagged forked lightning bolts
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]!;
        b.life += dt;
        if (b.life >= b.maxLife) {
          bolts.splice(i, 1);
          continue;
        }
        const progress = b.life / b.maxLife;
        const flicker =
          progress < 0.22
            ? 1
            : progress < 0.38
              ? 0.22
              : progress < 0.56
                ? 0.92
                : Math.max(0, 1 - (progress - 0.56) / 0.44);

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Outer electric blue halo
        ctx.shadowColor = "rgba(125, 211, 252, 0.95)";
        ctx.shadowBlur = 18;
        for (const s of b.segments) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${s.alpha * flicker * 0.7})`;
          ctx.lineWidth = s.width * 2.3;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        // Crisp white-hot core
        ctx.shadowBlur = 6;
        for (const s of b.segments) {
          ctx.strokeStyle = `rgba(248, 250, 252, ${s.alpha * flicker})`;
          ctx.lineWidth = s.width * 0.9;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Wind-driven pre-rain streaks
      ctx.save();
      ctx.lineWidth = 1.1;
      for (const d of drops) {
        d.x -= d.speed * 0.22 * dt;
        d.y += d.speed * dt;
        if (d.y > height + 30 || d.x < -40) {
          d.x = Math.random() * (width + 240);
          d.y = -20 - Math.random() * 80;
        }
        ctx.strokeStyle = `rgba(186, 230, 253, ${d.alpha + skyFlash * 0.14})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
        ctx.stroke();
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
