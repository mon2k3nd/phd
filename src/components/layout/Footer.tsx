"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Mail } from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import {
  WhatsAppIcon,
  ZaloIcon,
} from "@/components/ui/contact-channel-icons";
import { cn } from "@/components/ui/cn";
import { scrollToSection } from "@/lib/scroll-to";

const SECTION_LINKS = [
  { id: "hero", label: "Trang chủ" },
  { id: "work", label: "Dự án" },
  { id: "contact", label: "Liên hệ" },
  { id: "arsenal", label: "Kỹ thuật" },
] as const;

function FooterRollLink({ text }: { text: string }) {
  return (
    <span className="relative inline-grid overflow-hidden py-[2px] -my-[2px] leading-[1.3]">
      <span className="col-start-1 row-start-1 block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[120%]">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 block translate-y-[120%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}

function GitHubGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.4 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.4 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.25 8.22C14.38 8.22 13.49 9.25 13.01 9.98V8.5H9.64C9.68 9.48 9.64 19.5 9.64 19.5H13.01V13.36C13.01 13.02 13.04 12.69 13.14 12.45C13.41 11.78 14.03 11.09 15.07 11.09C16.43 11.09 17.07 12.12 17.07 13.63V19.5H20.44V13.02Z" />
    </svg>
  );
}

export function Footer() {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname?.startsWith("/admin/");
  const isDedicatedProduct =
    pathname === "/fulook" ||
    pathname?.startsWith("/fulook/") ||
    pathname === "/p" ||
    pathname?.startsWith("/p/");
  const isHome = pathname === "/";
  const { config } = useSiteConfig();

  const [localTime, setLocalTime] = useState<string>("");
  const spotlightLayerRef = useRef<HTMLSpanElement | null>(null);

  // Client-only live Ho Chi Minh City studio clock (zero hydration mismatch)
  useEffect(() => {
    if (isAdmin || isDedicatedProduct) return;
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("vi-VN", {
          timeZone: "Asia/Ho_Chi_Minh",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setLocalTime(formatted);
      } catch {
        setLocalTime("GMT+7");
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, [isAdmin]);

  const handleSectionClick = (
    id: string,
    e: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (!isHome) return;
    e.preventDefault();
    scrollToSection(id);
  };

  // 120Hz pure GPU radial moonlight spotlight sweeping across the monumental wordmark (0 React re-renders)
  const handleWordmarkMove = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const layer = spotlightLayerRef.current;
    if (!layer || window.__phdScrolling) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const mask = `radial-gradient(240px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 0%, rgba(0,0,0,0.65) 42%, transparent 100%)`;
    layer.style.opacity = "1";
    layer.style.maskImage = mask;
    layer.style.webkitMaskImage = mask;
  }, []);

  const handleWordmarkLeave = useCallback(() => {
    if (spotlightLayerRef.current) {
      spotlightLayerRef.current.style.opacity = "0";
    }
  }, []);

  if (isAdmin || isDedicatedProduct) return null;

  const isNight = isHome;
  const zaloHref = config.contact.zaloUrl || "https://zalo.me/phddeveloper";
  const whatsappHref =
    config.contact.whatsappUrl || "https://wa.me/84909000000";
  const emailDisplay = config.contact.email || "hello@phddeveloper.example";

  const iconBtnClass = cn(
    "group inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
    isNight
      ? "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/45 hover:bg-white hover:text-[#07132B]"
      : "border-sky-950/12 bg-white/80 text-slate-700 hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white",
  );

  return (
    <footer
      className={cn(
        "relative overflow-hidden bg-transparent px-6 sm:px-10 lg:px-14 xl:px-16",
        isHome
          ? "flex min-h-[78vh] flex-col justify-between pt-20 pb-12 sm:pt-28 sm:pb-12"
          : "pt-12 pb-12",
      )}
    >
      <div
        data-surface="content"
        className={cn(
          "mx-auto w-full max-w-[1560px] border-t pt-10",
          isHome && "flex flex-1 flex-col justify-between",
          isNight
            ? "border-white/14 text-white/85"
            : "border-sky-950/12 text-slate-700",
        )}
      >
        {/* 1. COMPACT EDITORIAL STUDIO BAR (Single balanced architectural row — zero 3-col boilerplate dump) */}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
          {/* Left: Precision Emblem + Live Studio Time & Coordinates */}
          <div className="flex items-center gap-3.5">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M3 3.25H10.8C13.85 3.25 16 5.1 16 7.85C16 10.6 13.85 12.45 10.8 12.45H6.2V16.75H3V3.25ZM6.2 6.1V9.6H10.45C11.85 9.6 12.75 8.9 12.75 7.85C12.75 6.8 11.85 6.1 10.45 6.1H6.2Z"
                fill="currentColor"
              />
              <path
                d="M11.15 13.95H16.85L15.1 16.75H9.4L11.15 13.95Z"
                fill={isNight ? "#7DD3FC" : "#0284C7"}
              />
            </svg>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span
                className={cn(
                  "text-[14.5px] font-semibold tracking-[-0.02em]",
                  isNight ? "text-white" : "text-[#0B172A]",
                )}
              >
                {config.brand.name}
              </span>
              <span className="opacity-30">·</span>
              <span className="font-mono text-[12px] opacity-65 tabular-nums">
                TP.HCM{localTime ? ` · ${localTime} ICT` : " · GMT+7"}
              </span>
            </div>
          </div>

          {/* Center: Clean Inline Navigation (kinetic roll on hover) */}
          <nav
            aria-label="Điều hướng chân trang"
            className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[13.5px] font-medium"
          >
            {SECTION_LINKS.map((item) =>
              isHome ? (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleSectionClick(item.id, e)}
                  className={cn(
                    "group transition-opacity duration-200",
                    isNight
                      ? "text-white/82 hover:text-white"
                      : "text-slate-700 hover:text-[#0B172A]",
                  )}
                >
                  <FooterRollLink text={item.label} />
                </a>
              ) : (
                <Link
                  key={item.id}
                  href={`/#${item.id}`}
                  prefetch={false}
                  className="group text-slate-700 transition-colors hover:text-[#0B172A]"
                >
                  <FooterRollLink text={item.label} />
                </Link>
              ),
            )}

            <span
              aria-hidden="true"
              className={cn(
                "h-3.5 w-px",
                isNight ? "bg-white/16" : "bg-sky-950/15",
              )}
            />

            <Link
              href="/admin"
              prefetch={false}
              className={cn(
                "group text-[12.5px] transition-opacity duration-200",
                isNight
                  ? "text-white/58 hover:text-white"
                  : "text-slate-500 hover:text-[#0B172A]",
              )}
            >
              <FooterRollLink text="Quản trị" />
            </Link>
          </nav>

          {/* Right: Sleek Circular Icon Social Dock + Back-to-Top */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <a
              href={config.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className={iconBtnClass}
            >
              <GitHubGlyph />
            </a>
            <a
              href={config.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className={iconBtnClass}
            >
              <LinkedInGlyph />
            </a>
            <a
              href={zaloHref}
              target={zaloHref.startsWith("http") ? "_blank" : undefined}
              rel={zaloHref.startsWith("http") ? "noopener noreferrer" : undefined}
              aria-label="Zalo"
              title="Zalo"
              className={iconBtnClass}
            >
              <ZaloIcon className="h-4 w-4" />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className={iconBtnClass}
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${emailDisplay}`}
              aria-label="Email"
              title={emailDisplay}
              className={iconBtnClass}
            >
              <Mail className="h-4 w-4" />
            </a>

            {isHome && (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-1 h-4 w-px",
                    isNight ? "bg-white/15" : "bg-sky-950/15",
                  )}
                />
                <button
                  type="button"
                  onClick={() => scrollToSection("hero")}
                  aria-label="Cuộn lên đầu trang"
                  title="Lên đầu trang"
                  className={cn(
                    "group inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[12px] font-medium transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
                    isNight
                      ? "border-white/18 bg-white/[0.05] text-white/85 hover:border-white hover:bg-white hover:text-[#07132B]"
                      : "border-sky-950/12 bg-white/80 text-[#0B172A] hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white",
                  )}
                >
                  <ArrowUp className="h-3.5 w-3.5 transition-transform duration-250 group-hover:-translate-y-0.5" />
                  <span>Đầu trang</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* 2. MONUMENTAL CURSOR-ILLUMINATED STARLIGHT WORDMARK (Full-width signature closing moment) */}
        <div className="mt-10 sm:mt-14">
          <button
            type="button"
            onMouseMove={handleWordmarkMove}
            onMouseLeave={handleWordmarkLeave}
            onClick={() => {
              if (isHome) scrollToSection("hero");
              else window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            aria-label="PHD Developer — Cuộn lên đầu trang"
            className="group relative block w-full cursor-pointer overflow-hidden py-2 text-center select-none focus-visible:outline-none"
          >
            {/* Base architectural carved ghost typography letting stars shine gently through */}
            <span
              className={cn(
                "block whitespace-nowrap text-[clamp(34px,9.8vw,184px)] leading-[0.88] font-semibold tracking-[-0.048em] uppercase transition-colors duration-300",
                isNight ? "text-white/[0.10]" : "text-[#0B172A]/[0.07]",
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
                "pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap py-2 text-[clamp(34px,9.8vw,184px)] leading-[0.88] font-semibold tracking-[-0.048em] uppercase transition-opacity duration-350 ease-out will-change-[opacity]",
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
            "mt-6 flex flex-col gap-2 border-t pt-5 text-[12px] sm:flex-row sm:items-center sm:justify-between sm:pr-36",
            isNight
              ? "border-white/10 text-white/48"
              : "border-sky-950/10 text-slate-500",
          )}
        >
          <span>© 2026 PHD Developer</span>
          <span className="font-mono text-[11.5px]">
            Kiến trúc &amp; Sản phẩm số · TP. Hồ Chí Minh
          </span>
        </div>
      </div>
    </footer>
  );
}
