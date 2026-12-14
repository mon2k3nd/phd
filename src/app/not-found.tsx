"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StormSkyCanvas } from "@/components/effects/StormSkyCanvas";

export default function NotFound() {
  const [flashing, setFlashing] = useState(false);
  const [strikeSignal, setStrikeSignal] = useState(0);
  const flashTimerRef = useRef<number>(0);

  // Lock root scroll while 404 screen is active so underlying Footer never creates dead scrollbars
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    window.__phdLenis?.stop();

    return () => {
      window.clearTimeout(flashTimerRef.current);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.__phdLenis?.start();
    };
  }, []);

  const handleStrike = () => {
    window.clearTimeout(flashTimerRef.current);
    setFlashing(true);
    flashTimerRef.current = window.setTimeout(() => setFlashing(false), 180);
  };

  return (
    <div
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        setStrikeSignal((n) => n + 1);
      }}
      className="fixed inset-0 z-[80] flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#060C18] px-6 text-center text-white select-none"
    >
      <StormSkyCanvas onBoltStrike={handleStrike} strikeSignal={strikeSignal} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(4,9,20,0.22)_0%,rgba(4,8,16,0.72)_100%)]"
      />

      <main className="relative z-10 mx-auto flex max-w-[640px] flex-col items-center">
        <h1
          className="font-sans text-[112px] leading-none font-bold tracking-[-0.06em] transition-[text-shadow,color] duration-150 sm:text-[156px]"
          style={{
            color: flashing ? "#FFFFFF" : "#F1F5F9",
            textShadow: flashing
              ? "0 0 48px rgba(147,197,253,0.9), 0 18px 42px rgba(0,0,0,0.75)"
              : "0 18px 40px rgba(0,0,0,0.65)",
          }}
        >
          404
        </h1>

        <p className="mt-4 text-[24px] leading-[1.25] font-semibold tracking-[-0.025em] text-white sm:text-[32px]">
          Trang này không tồn tại.
        </p>

        <p className="mt-3 max-w-[460px] text-[15px] leading-[1.65] text-slate-200/85">
          Đường dẫn bạn truy cập không khả dụng hoặc đã được di chuyển. Quay về trang chủ để tiếp tục.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-semibold text-[#0B172A] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về trang chủ</span>
          </Link>

          <Link
            href="/#work"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-white/20"
          >
            <span>Xem dự án tiêu biểu</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
