"use client";

import {
  useCallback,
  useRef,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Lock } from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { cn } from "@/components/ui/cn";
import { scrollToSection } from "@/lib/scroll-to";

export function Footer() {
  const pathname = usePathname();
  const isDedicatedProduct =
    pathname === "/fulook" ||
    pathname?.startsWith("/fulook/") ||
    pathname === "/jotlook" ||
    pathname?.startsWith("/jotlook/") ||
    pathname === "/p" ||
    pathname?.startsWith("/p/") ||
    pathname === "/type-studio" ||
    pathname?.startsWith("/type-studio/");
  const isHome = pathname === "/";
  const { config } = useSiteConfig();

  const spotlightLayerRef = useRef<HTMLSpanElement | null>(null);

  // 120Hz pure GPU radial moonlight spotlight sweeping across the monumental wordmark (0 React re-renders)
  const handleWordmarkMove = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const layer = spotlightLayerRef.current;
    if (!layer || window.__phdScrolling) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const mask = `radial-gradient(300px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 0%, rgba(0,0,0,0.68) 44%, transparent 100%)`;
    layer.style.opacity = "1";
    layer.style.maskImage = mask;
    layer.style.webkitMaskImage = mask;
  }, []);

  const handleWordmarkLeave = useCallback(() => {
    if (spotlightLayerRef.current) {
      spotlightLayerRef.current.style.opacity = "0";
    }
  }, []);

  if (isDedicatedProduct) return null;

  const isNight = isHome;

  return (
    <footer
      className={cn(
        "relative overflow-hidden bg-transparent px-4 sm:px-10 lg:px-14 xl:px-20",
        isHome
          ? "flex min-h-[48vh] flex-col justify-between pt-10 pb-[max(3.5rem,calc(env(safe-area-inset-bottom)+2.5rem))] sm:min-h-screen sm:pt-28 sm:pb-12"
          : "pt-10 pb-[max(3.5rem,calc(env(safe-area-inset-bottom)+2.5rem))] sm:pt-14 sm:pb-12",
      )}
    >
      <div
        data-surface="content"
        className={cn(
          "mx-auto w-full max-w-[1720px] border-t pt-8 sm:pt-16",
          isHome && "flex flex-1 flex-col justify-between",
          isNight
            ? "border-white/14 text-white/85"
            : "border-sky-950/12 text-slate-700",
        )}
      >
        {/* 1. MINIMAL TOP STUDIO BAR */}
        <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-6">
          <div className="flex flex-wrap items-center gap-3.5">
            <svg
              width="29"
              height="28"
              viewBox="0 0 418 400"
              fill="none"
              shapeRendering="geometricPrecision"
              aria-hidden="true"
              className={cn(
                "h-7 w-[29px] shrink-0",
                isNight ? "text-white" : "text-[#090F19]",
              )}
            >
              <path
                d="M110 0H290L239.95 182H171.95L197.25 90H153.25L68 400H0Z"
                fill="currentColor"
              />
              <path
                d="M112 400L162.05 218H230.05L195.4 344H239.4L330.15 14C387 43 418 117 418 200C418 310 348 400 248 400Z"
                fill="currentColor"
              />
            </svg>
            <span
              className={cn(
                "text-[18px] font-semibold tracking-[-0.025em] sm:text-[20px]",
                isNight ? "text-white" : "text-[#0B172A]",
              )}
            >
              {config.brand.name}
            </span>
          </div>

          <Link
            href="/type-studio"
            prefetch={false}
            aria-label="Mở PHD Studio (yêu cầu đăng nhập)"
            className={cn(
              "group inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-medium backdrop-blur-md transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:h-10 sm:px-4 sm:text-[13px]",
              isNight
                ? "border-white/25 bg-[#071226]/78 text-white shadow-[0_8px_24px_rgba(4,10,26,0.36)] hover:border-sky-300/55 hover:bg-[#0B1D3A]/92"
                : "border-sky-950/12 bg-white/90 text-[#0B172A] shadow-xs hover:border-sky-500/40 hover:bg-white",
            )}
          >
            <Lock
              className="h-3.5 w-3.5 opacity-75 transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            />
            <span>PHD Studio</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* 2. MONUMENTAL CURSOR-ILLUMINATED STARLIGHT WORDMARK (Full-width signature closing moment) */}
        <div className="my-auto py-8 sm:py-12">
          <button
            type="button"
            onMouseMove={handleWordmarkMove}
            onMouseLeave={handleWordmarkLeave}
            onClick={() => {
              if (isHome) scrollToSection("hero");
              else window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            aria-label="PHD Developer — Cuộn lên đầu trang"
            className="group relative flex w-full cursor-pointer items-center justify-center overflow-hidden py-3 text-center select-none focus-visible:outline-none"
          >
            {/* Base architectural carved ghost typography letting stars shine gently through */}
            <span
              className={cn(
                "flex w-full items-center justify-center whitespace-nowrap text-[clamp(28px,7.8vw,160px)] leading-[0.88] font-semibold tracking-[-0.048em] uppercase transition-colors duration-300",
                isNight ? "text-white/[0.11]" : "text-[#0B172A]/[0.07]",
              )}
            >
              PHD DEVELOPER
            </span>

            {/* Live cursor-tracked moonlight spotlight layer illuminating each letter at 120fps */}
            <span
              ref={spotlightLayerRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap text-[clamp(28px,7.8vw,160px)] leading-[0.88] font-semibold tracking-[-0.048em] uppercase transition-opacity duration-350 ease-out will-change-[opacity]",
                isNight
                  ? "bg-gradient-to-b from-white via-sky-100 to-sky-300/80 bg-clip-text text-transparent"
                  : "text-[#0284C7]",
              )}
            >
              PHD DEVELOPER
            </span>
          </button>
        </div>

        {/* 3. WHISPER LEGAL BAR (padded cleanly clear of bottom-right floating Contact pill) */}
        <div
          className={cn(
            "flex flex-col gap-2 border-t pt-5 text-[13px] sm:flex-row sm:items-center sm:justify-between md:pr-40",
            isNight
              ? "border-white/10 text-white/55"
              : "border-sky-950/10 text-slate-500",
          )}
        >
          <span>© 2026 PHD Developer</span>
          <span className="text-[13px]">
            Kiến trúc &amp; Sản phẩm số · Hà Nội, Việt Nam
          </span>
        </div>
      </div>
    </footer>
  );
}
