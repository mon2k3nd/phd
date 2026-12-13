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
import { ArrowUp, Mail, MapPin } from "lucide-react";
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
    if (isDedicatedProduct) return;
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
  }, [isDedicatedProduct]);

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
  const zaloHref = config.contact.zaloUrl || "https://zalo.me/phddeveloper";
  const whatsappHref =
    config.contact.whatsappUrl || "https://wa.me/84909000000";
  const emailDisplay = config.contact.email || "hello@phddeveloper.example";

  const iconBtnClass = cn(
    "group inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
    isNight
      ? "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/50 hover:bg-white hover:text-[#07132B]"
      : "border-sky-950/12 bg-white/80 text-slate-700 hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white",
  );

  return (
    <footer
      className={cn(
        "relative overflow-hidden bg-transparent px-6 sm:px-10 lg:px-14 xl:px-20",
        isHome
          ? "flex min-h-screen flex-col justify-between pt-20 pb-10 sm:pt-28 sm:pb-12"
          : "pt-14 pb-12",
      )}
    >
      <div
        data-surface="content"
        className={cn(
          "mx-auto w-full max-w-[1720px] border-t pt-12 sm:pt-16",
          isHome && "flex flex-1 flex-col justify-between",
          isNight
            ? "border-white/14 text-white/85"
            : "border-sky-950/12 text-slate-700",
        )}
      >
        {/* 1. EXPANSIVE EDITORIAL STUDIO GRID */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Brand Statement + Direct Mail CTA */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3.5">
              <svg
                width="26"
                height="26"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="h-6.5 w-6.5 shrink-0"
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
              <span
                className={cn(
                  "text-[18px] font-semibold tracking-[-0.025em] sm:text-[20px]",
                  isNight ? "text-white" : "text-[#0B172A]",
                )}
              >
                {config.brand.name}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11.5px] tabular-nums",
                  isNight
                    ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-200"
                    : "border-emerald-600/20 bg-emerald-50 text-emerald-700",
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Hà Nội{localTime ? ` · ${localTime} ICT` : " · GMT+7"}
              </span>
            </div>

            <h2
              className={cn(
                "mt-6 max-w-xl text-[26px] leading-[1.2] font-semibold tracking-[-0.03em] sm:text-[34px] lg:text-[38px]",
                isNight ? "text-white" : "text-[#0B172A]",
              )}
            >
              Sẵn sàng đồng hành xây dựng sản phẩm số tiếp theo của bạn.
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${emailDisplay}`}
                className={cn(
                  "group inline-flex items-center gap-2.5 rounded-full border px-5 py-3 text-[14.5px] font-medium transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:text-[15.5px]",
                  isNight
                    ? "border-white/20 bg-white/[0.06] text-white hover:border-white hover:bg-white hover:text-[#07132B]"
                    : "border-sky-950/15 bg-white text-[#0B172A] hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white",
                )}
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>{emailDisplay}</span>
              </a>
            </div>
          </div>

          {/* Middle: Large Navigation Links */}
          <div className="lg:col-span-3">
            <p
              className={cn(
                "font-mono text-[11.5px] tracking-[0.2em] uppercase",
                isNight ? "text-sky-300/70" : "text-sky-700/80",
              )}
            >
              Điều hướng
            </p>
            <nav
              aria-label="Điều hướng chân trang"
              className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-y-3.5"
            >
              {SECTION_LINKS.map((item) =>
                isHome ? (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleSectionClick(item.id, e)}
                    className={cn(
                      "group w-fit text-[18px] font-medium tracking-[-0.015em] transition-opacity duration-200 sm:text-[20px]",
                      isNight
                        ? "text-white/80 hover:text-white"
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
                    className="group w-fit text-[18px] font-medium tracking-[-0.015em] text-slate-700 transition-colors hover:text-[#0B172A] sm:text-[20px]"
                  >
                    <FooterRollLink text={item.label} />
                  </Link>
                ),
              )}
            </nav>
          </div>

          {/* Right: Hanoi Location Card + Social Dock + Back-to-Top */}
          <div className="lg:col-span-4">
            <p
              className={cn(
                "font-mono text-[11.5px] tracking-[0.2em] uppercase",
                isNight ? "text-sky-300/70" : "text-sky-700/80",
              )}
            >
              Vị trí &amp; Kết nối
            </p>

            <div
              className={cn(
                "mt-5 rounded-2xl border p-5",
                isNight
                  ? "border-white/12 bg-slate-950/35"
                  : "border-sky-950/10 bg-white/75",
              )}
            >
              <div className="flex items-start gap-3">
                <MapPin
                  className={cn(
                    "mt-0.5 h-5 w-5 shrink-0",
                    isNight ? "text-sky-300" : "text-sky-600",
                  )}
                />
                <div>
                  <p
                    className={cn(
                      "text-[16px] font-semibold tracking-[-0.015em]",
                      isNight ? "text-white" : "text-[#0B172A]",
                    )}
                  >
                    Hà Nội, Việt Nam
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[13.5px]",
                      isNight ? "text-white/62" : "text-slate-600",
                    )}
                  >
                    {config.contact.responseSla || "Phản hồi trong vòng 4 giờ làm việc"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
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
                <ZaloIcon className="h-4.5 w-4.5" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className={iconBtnClass}
              >
                <WhatsAppIcon className="h-4.5 w-4.5" />
              </a>
              <a
                href={`mailto:${emailDisplay}`}
                aria-label="Email"
                title={emailDisplay}
                className={iconBtnClass}
              >
                <Mail className="h-4.5 w-4.5" />
              </a>

              {isHome && (
                <button
                  type="button"
                  onClick={() => scrollToSection("hero")}
                  aria-label="Cuộn lên đầu trang"
                  title="Lên đầu trang"
                  className={cn(
                    "group ml-auto inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4.5 text-[13.5px] font-medium transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
                    isNight
                      ? "border-white/20 bg-white/[0.06] text-white/90 hover:border-white hover:bg-white hover:text-[#07132B]"
                      : "border-sky-950/12 bg-white/80 text-[#0B172A] hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white",
                  )}
                >
                  <ArrowUp className="h-4 w-4 transition-transform duration-250 group-hover:-translate-y-0.5" />
                  <span>Đầu trang</span>
                </button>
              )}
            </div>
          </div>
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
            className="group relative block w-full cursor-pointer overflow-hidden py-3 text-center select-none focus-visible:outline-none"
          >
            {/* Base architectural carved ghost typography letting stars shine gently through */}
            <span
              className={cn(
                "block whitespace-nowrap text-[clamp(38px,10.6vw,210px)] leading-[0.86] font-semibold tracking-[-0.048em] uppercase transition-colors duration-300",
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
                "pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap py-3 text-[clamp(38px,10.6vw,210px)] leading-[0.86] font-semibold tracking-[-0.048em] uppercase transition-opacity duration-350 ease-out will-change-[opacity]",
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
            "flex flex-col gap-2 border-t pt-5 text-[13px] sm:flex-row sm:items-center sm:justify-between sm:pr-40",
            isNight
              ? "border-white/10 text-white/55"
              : "border-sky-950/10 text-slate-500",
          )}
        >
          <span>© 2026 PHD Developer</span>
          <span className="font-mono text-[12px]">
            Kiến trúc &amp; Sản phẩm số · Hà Nội, Việt Nam
          </span>
        </div>
      </div>
    </footer>
  );
}
