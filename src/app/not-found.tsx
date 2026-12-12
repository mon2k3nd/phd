"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StormSkyCanvas } from "@/components/effects/StormSkyCanvas";

export default function NotFound() {
  const [flashing, setFlashing] = useState(false);

  const handleStrike = () => {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 160);
  };

  return (
    <div className="fixed inset-0 z-[80] flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060C18] px-6 text-center text-white select-none">
      <StormSkyCanvas onBoltStrike={handleStrike} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,transparent_20%,rgba(4,8,16,0.62)_100%)]"
      />

      <main className="relative z-10 mx-auto flex max-w-[640px] flex-col items-center">
        <h1
          className="font-mono text-[104px] leading-none font-extrabold tracking-[-0.06em] transition-[text-shadow,color] duration-150 sm:text-[148px]"
          style={{
            color: flashing ? "#FFFFFF" : "#E2E8F0",
            textShadow: flashing
              ? "0 0 44px rgba(147,197,253,0.85), 0 14px 40px rgba(0,0,0,0.7)"
              : "0 14px 36px rgba(0,0,0,0.6)",
          }}
        >
          404
        </h1>

        <p className="mt-4 text-[24px] leading-[1.25] font-semibold tracking-[-0.025em] text-white sm:text-[32px]">
          Trang này không tồn tại.
        </p>

        <p className="mt-3 max-w-[460px] text-[15px] leading-[1.65] text-slate-300/90">
          Đường dẫn bạn truy cập không khả dụng hoặc đã được di chuyển. Quay về trang chủ để tiếp tục.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-semibold text-[#0B172A] shadow-[0_14px_34px_rgba(0,0,0,0.4)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-50"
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
    </div>
  );
}
