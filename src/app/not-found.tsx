"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CloudLightning, Volume2, VolumeX, Zap } from "lucide-react";
import { StormSkyCanvas } from "@/components/effects/StormSkyCanvas";

export default function NotFound() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [strikeTrigger, setStrikeTrigger] = useState(0);
  const [flashing, setFlashing] = useState(false);

  const handleStrike = () => {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 180);
  };

  return (
    <div
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        setStrikeTrigger((n) => n + 1);
      }}
      className="fixed inset-0 z-[80] flex min-h-screen cursor-crosshair flex-col justify-between overflow-hidden bg-[#070D19] text-white select-none"
    >
      <StormSkyCanvas
        soundEnabled={soundEnabled}
        strikeTrigger={strikeTrigger}
        onBoltStrike={handleStrike}
      />

      {/* Subtle atmospheric horizon vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_15%,rgba(4,8,18,0.68)_100%)]"
      />

      {/* Top minimal controls */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-6 sm:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[13px] font-semibold text-white/90 backdrop-blur-md transition-colors hover:bg-white/20"
        >
          <CloudLightning className="h-4 w-4 text-sky-300" />
          <span>PHD Developer</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStrikeTrigger((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-400/10 px-3.5 py-2 text-[12.5px] font-medium text-sky-100 backdrop-blur-md transition-colors hover:bg-sky-400/20"
          >
            <Zap className="h-3.5 w-3.5 text-sky-300" />
            <span>Gọi sét</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-pressed={soundEnabled}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-[12.5px] font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-white/20"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-white/60" />
            )}
            <span>{soundEnabled ? "Đang bật tiếng sấm" : "Bật tiếng sấm"}</span>
          </button>
        </div>
      </header>

      {/* Center 404 Editorial Stage */}
      <main className="relative z-10 mx-auto flex max-w-[720px] flex-col items-center px-6 text-center">
        <h1
          className="font-mono text-[104px] leading-none font-extrabold tracking-[-0.06em] transition-[text-shadow,color] duration-150 sm:text-[148px]"
          style={{
            color: flashing ? "#FFFFFF" : "#E2E8F0",
            textShadow: flashing
              ? "0 0 48px rgba(125,211,252,0.85), 0 12px 40px rgba(0,0,0,0.65)"
              : "0 12px 36px rgba(0,0,0,0.55)",
          }}
        >
          404
        </h1>

        <p className="mt-4 text-[24px] leading-[1.25] font-semibold tracking-[-0.025em] text-white sm:text-[32px]">
          Trang này vừa bị cơn giông cuốn mất.
        </p>

        <p className="mt-3 max-w-[500px] text-[15px] leading-[1.65] text-slate-300/90">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển. Quay lại vùng trời quang đãng để tiếp tục xem dự án.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-semibold text-[#0B172A] shadow-[0_14px_34px_rgba(0,0,0,0.35)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về trang chủ</span>
          </Link>

          <Link
            href="/#work"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <span>Xem dự án tiêu biểu</span>
          </Link>
        </div>
      </main>

      {/* Subtle footer hint */}
      <footer className="relative z-10 pb-6 text-center font-mono text-[11.5px] text-slate-400/75">
        Nhấn vào bầu trời hoặc nút “Gọi sét” để tạo tia chớp mới
      </footer>
    </div>
  );
}
