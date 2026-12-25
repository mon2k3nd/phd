"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
} from "motion/react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  FileText,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { useAppSubdomain } from "@/components/providers/AppSubdomainProvider";
import { joinBaseHash } from "@/lib/app-domains";
import {
  ArchitecturalMark,
  HeaderNavLinkContent,
} from "@/components/layout/NavChromePrimitives";

export interface ProductChromeProps {
  appName: string;
  appIcon?: string;
  tagline: string;
  basePath: string;
  privacyPath: string;
  termsPath?: string;
  faqHref?: string;
  showPrivacyLink?: boolean;
  showTermsLink?: boolean;
  showDownloadAction?: boolean;
  developerName?: string;
  version?: string;
}

export function ProductHeader({
  appName,
  basePath,
  privacyPath,
  termsPath,
  faqHref,
  showPrivacyLink = true,
  showTermsLink = true,
  showDownloadAction = true,
  developerName = "PHD Developer",
}: ProductChromeProps) {
  const { config } = useSiteConfig();
  const subdomain = useAppSubdomain();
  const mainHomeHref = subdomain ? `${subdomain.mainSiteOrigin}/` : "/";
  const brandName = config.brand.name || developerName;
  const pathname = usePathname();
  const isPrivacy = pathname?.includes("/privacy");
  const isTerms = pathname?.includes("/terms");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const progressThreadRef = useRef<HTMLDivElement | null>(null);
  const scrolledRef = useRef(false);
  const hiddenRef = useRef(false);
  const mobileOpenRef = useRef(false);
  const hoveringHeaderRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const scrollDeltaRef = useRef(0);

  const setHiddenSafe = useCallback((next: boolean) => {
    if (next === hiddenRef.current) return;
    hiddenRef.current = next;
    setHidden(next);
  }, []);

  useEffect(() => {
    mobileOpenRef.current = mobileOpen;
    if (mobileOpen) setHiddenSafe(false);
  }, [mobileOpen, setHiddenSafe]);

  // Same smart retract/reveal header behavior & scroll progress thread as "/"
  useEffect(() => {
    let cachedMaxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    let lastY = -1;

    const refreshBounds = () => {
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(refreshBounds)
        : null;
    resizeObserver?.observe(document.documentElement);

    const onFrame = () => {
      const kin = window.__phdScroll;
      const y = kin ? kin.y : window.scrollY;
      if (Math.abs(y - lastY) < 0.05) return;
      lastY = y;

      const progress = kin
        ? kin.progress
        : Math.min(1, Math.max(0, y / cachedMaxScroll));

      if (progressThreadRef.current) {
        progressThreadRef.current.style.transform = `scaleX(${progress})`;
      }

      const nextScrolled = y >= 40;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (mobileOpenRef.current || hoveringHeaderRef.current || y < 110) {
        scrollDeltaRef.current = 0;
        setHiddenSafe(false);
        return;
      }

      if (
        (delta > 0 && scrollDeltaRef.current < 0) ||
        (delta < 0 && scrollDeltaRef.current > 0)
      ) {
        scrollDeltaRef.current = delta;
      } else {
        scrollDeltaRef.current += delta;
      }

      if (scrollDeltaRef.current > 24) {
        setHiddenSafe(true);
      } else if (scrollDeltaRef.current < -8) {
        setHiddenSafe(false);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < -4 && hiddenRef.current) {
        scrollDeltaRef.current = 0;
        setHiddenSafe(false);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (e.clientY <= 56 && hiddenRef.current) {
        setHiddenSafe(false);
      }
    };

    lastScrollYRef.current = window.scrollY;
    onFrame();

    if (!window.__phdFrameSubs) window.__phdFrameSubs = new Set();
    window.__phdFrameSubs.add(onFrame);
    window.addEventListener("resize", refreshBounds, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      resizeObserver?.disconnect();
      window.__phdFrameSubs?.delete(onFrame);
      window.removeEventListener("resize", refreshBounds);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [setHiddenSafe]);

  useEffect(() => {
    setMobileOpen(false);
    setHiddenSafe(false);
  }, [pathname, setHiddenSafe]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const isDock = scrolled || mobileOpen;
  const isHidden = scrolled && hidden && !mobileOpen;

  const resolvedFaqHref = faqHref || joinBaseHash(basePath, "faq");
  const hasTermsLink = Boolean(showTermsLink && termsPath);

  const navItems = [
    {
      id: "overview",
      href: basePath,
      label: "Tổng quan",
      active: !isPrivacy && !isTerms,
    },
    {
      id: "features",
      href: joinBaseHash(basePath, "tinh-nang"),
      label: "Tính năng",
      active: false,
    },
    {
      id: "faq",
      href: resolvedFaqHref,
      label: "FAQ",
      active: false,
    },
    ...(showPrivacyLink
      ? [
          {
            id: "privacy",
            href: privacyPath,
            label: "Quyền riêng tư",
            active: isPrivacy,
          },
        ]
      : []),
    ...(hasTermsLink && termsPath
      ? [
          {
            id: "terms",
            href: termsPath,
            label: "Điều khoản",
            active: isTerms,
          },
        ]
      : []),
  ];

  const mobileNavItems = [
    {
      id: "overview",
      href: basePath,
      label: "Tổng quan",
      active: !isPrivacy && !isTerms,
    },
    {
      id: "features",
      href: joinBaseHash(basePath, "tinh-nang"),
      label: "Tính năng",
      active: false,
    },
    ...(showDownloadAction
      ? [
          {
            id: "download",
            href: joinBaseHash(basePath, "tai-app"),
            label: "Tải ứng dụng",
            active: false,
          },
        ]
      : []),
    {
      id: "faq",
      href: resolvedFaqHref,
      label: "FAQ & Hỗ trợ",
      active: false,
    },
    ...(showPrivacyLink
      ? [
          {
            id: "privacy",
            href: privacyPath,
            label: "Chính sách quyền riêng tư",
            active: isPrivacy,
          },
        ]
      : []),
    ...(hasTermsLink && termsPath
      ? [
          {
            id: "terms",
            href: termsPath,
            label: "Điều khoản sử dụng",
            active: isTerms,
          },
        ]
      : []),
  ];

  const shellStyle: CSSProperties = isDock
    ? {
        backgroundColor: "var(--sky-popover-bg, rgba(255, 255, 255, 0.96))",
        borderColor: "var(--sky-glass-border, rgba(11, 23, 42, 0.12))",
        color: "var(--sky-glass-ink, #0B172A)",
      }
    : {
        backgroundColor: "transparent",
        borderColor: "transparent",
        color: "var(--sky-glass-ink, #0B172A)",
      };

  const accentToken = "var(--sky-glass-accent, #0284C7)";
  const dividerStyle: CSSProperties = {
    backgroundColor: "var(--sky-glass-divider, rgba(11, 23, 42, 0.14))",
  };
  const skyLegibilityShadow = !isDock
    ? "[text-shadow:0_1px_14px_rgba(255,255,255,0.62)]"
    : "";

  return (
    <MotionConfig reducedMotion="never">
      {/* 1.5px scroll progress thread matching "/" */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[55] h-[1.5px] transition-opacity duration-300 print:hidden",
          scrolled && !mobileOpen ? "opacity-100" : "opacity-0",
        )}
      >
        <div
          ref={progressThreadRef}
          style={{
            transform: "scaleX(0)",
            backgroundColor: accentToken,
          }}
          className="h-full w-full origin-left will-change-transform"
        />
      </div>

      <header
        data-surface="content"
        onMouseEnter={() => {
          hoveringHeaderRef.current = true;
          if (hiddenRef.current) setHiddenSafe(false);
        }}
        onMouseLeave={() => {
          hoveringHeaderRef.current = false;
        }}
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:px-10 sm:pt-4 lg:px-14 xl:px-16 print:hidden",
          isHidden
            ? "-translate-y-[calc(100%+24px)] opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <LayoutGroup id={`product-header-${appName}`}>
          <div className="mx-auto flex w-full max-w-[1560px] justify-center">
            <div
              style={shellStyle}
              className={cn(
                "pointer-events-auto relative flex items-center rounded-full border transition-[background-color,border-color,box-shadow,padding,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isDock
                  ? "h-11 w-full justify-between px-3.5 shadow-[0_12px_32px_-6px_rgba(2,6,23,0.20),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl backdrop-saturate-150 md:h-[46px] md:w-auto md:gap-5 md:px-5 lg:gap-6"
                  : "h-11 w-full justify-between px-0 shadow-none md:h-[60px]",
              )}
            >
              {/* Brand — exact PHD Developer signature matching "/" */}
              <div className="flex shrink-0 items-center gap-3">
                {subdomain ? (
                  <a
                    href={mainHomeHref}
                    className={cn(
                      "group inline-flex items-center whitespace-nowrap",
                      isDock ? "gap-2.5" : "gap-2.5 sm:gap-3",
                      skyLegibilityShadow,
                    )}
                  >
                    <ArchitecturalMark
                      accentColor={accentToken}
                      size={isDock ? 22 : 26}
                    />
                    <span
                      className={cn(
                        "font-semibold tracking-[-0.025em] transition-opacity duration-200 group-hover:opacity-85",
                        isDock ? "text-[14.5px]" : "text-[15.5px] sm:text-[16px]",
                      )}
                    >
                      {brandName}
                    </span>
                  </a>
                ) : (
                  <Link
                    href="/"
                    className={cn(
                      "group inline-flex items-center whitespace-nowrap",
                      isDock ? "gap-2.5" : "gap-2.5 sm:gap-3",
                      skyLegibilityShadow,
                    )}
                  >
                    <ArchitecturalMark
                      accentColor={accentToken}
                      size={isDock ? 22 : 26}
                    />
                    <span
                      className={cn(
                        "font-semibold tracking-[-0.025em] transition-opacity duration-200 group-hover:opacity-85",
                        isDock ? "text-[14.5px]" : "text-[15.5px] sm:text-[16px]",
                      )}
                    >
                      {brandName}
                    </span>
                  </Link>
                )}
              </div>

              {isDock && (
                <span
                  aria-hidden="true"
                  style={dividerStyle}
                  className="hidden h-3.5 w-px shrink-0 md:block"
                />
              )}

              {/* Navigation + Download App CTA */}
              <div className="flex items-center gap-3 lg:gap-4">
                <nav
                  aria-label={`Điều hướng ${appName}`}
                  onMouseLeave={() => setHoveredId(null)}
                  className="hidden items-center gap-0.5 md:flex lg:gap-1"
                >
                  {navItems.map((item) => {
                    const hovered = hoveredId === item.id;
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onFocus={() => setHoveredId(item.id)}
                        onBlur={() => setHoveredId(null)}
                        aria-current={item.active ? "page" : undefined}
                        className={cn(
                          "relative inline-flex h-9 items-center rounded-full px-3.5 text-[13.5px] tracking-[-0.012em] transition-opacity duration-200",
                          item.active
                            ? "font-semibold opacity-100"
                            : hovered
                              ? "font-medium opacity-100"
                              : "font-medium opacity-72",
                          !isDock && skyLegibilityShadow,
                        )}
                      >
                        <HeaderNavLinkContent
                          label={item.label}
                          active={item.active}
                          hovered={hovered}
                          isDock={isDock}
                          hoverLayoutId="product-nav-hover"
                          activeLayoutId="product-nav-indicator"
                          accentColor={accentToken}
                        />
                      </Link>
                    );
                  })}
                </nav>

                {showDownloadAction && (
                  <Link
                    href={joinBaseHash(basePath, "tai-app")}
                    style={{
                      backgroundColor: "var(--sky-glass-cta-bg, #0B172A)",
                      color: "var(--sky-glass-cta-ink, #FFFFFF)",
                    }}
                    className={cn(
                      "hidden items-center gap-1.5 rounded-full font-medium shadow-[0_8px_22px_rgba(11,23,42,0.16)] transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:opacity-90 active:scale-[0.98] md:inline-flex",
                      isDock ? "h-8 px-3.5 text-[12.5px]" : "h-9 px-4 text-[13px]",
                    )}
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tải {appName}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  aria-label={
                    mobileOpen ? `Đóng menu ${appName}` : `Mở menu ${appName}`
                  }
                  aria-expanded={mobileOpen}
                  className={cn(
                    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 md:hidden",
                    isDock
                      ? "bg-current/[0.08] hover:bg-current/[0.14]"
                      : "border border-white/75 bg-white/85 shadow-[0_6px_18px_rgba(12,74,110,0.10)] hover:bg-white",
                  )}
                >
                  {mobileOpen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Menu className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </LayoutGroup>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#07132B]/25 backdrop-blur-[3px] md:hidden"
            />
            <motion.div
              data-surface="content"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-4 top-[max(4.125rem,calc(env(safe-area-inset-top)+3.375rem))] z-50 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-[22px] border border-sky-950/10 bg-white/97 p-2.5 text-[#0B172A] shadow-[0_24px_60px_-10px_rgba(7,18,38,0.28)] backdrop-blur-xl md:hidden"
            >
              <nav
                aria-label={`Menu di động ${appName}`}
                className="flex flex-col gap-0.5"
              >
                {mobileNavItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-colors duration-150",
                      item.active
                        ? "bg-sky-50 font-semibold text-[#0284C7]"
                        : item.id === "privacy"
                          ? "text-[#0369A1] hover:bg-sky-50/70"
                          : "text-[#0B172A] hover:bg-slate-100/80 active:bg-slate-100",
                    )}
                  >
                    <span>{item.label}</span>
                    {item.active ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 opacity-35" />
                    )}
                  </Link>
                ))}
              </nav>

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-2">
                {subdomain ? (
                  <a
                    href={mainHomeHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:bg-slate-100"
                  >
                    <span className="truncate">{developerName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  </a>
                ) : (
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:bg-slate-100"
                  >
                    <span className="truncate">{developerName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  </Link>
                )}
                {showDownloadAction ? (
                  <Link
                    href={joinBaseHash(basePath, "tai-app")}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0B172A] px-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Tải {appName}</span>
                  </Link>
                ) : (
                  <Link
                    href={basePath}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center gap-1 rounded-xl bg-[#0B172A] px-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <span className="truncate">Xem {appName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export function ProductFooter({
  appName,
  appIcon,
  tagline,
  basePath,
  privacyPath,
  termsPath,
  faqHref,
  showPrivacyLink = true,
  showTermsLink = true,
  showDownloadAction = true,
  developerName = "PHD Developer",
}: ProductChromeProps) {
  const subdomain = useAppSubdomain();
  const mainHomeHref = subdomain ? `${subdomain.mainSiteOrigin}/` : "/";
  const resolvedFaqHref = faqHref || joinBaseHash(basePath, "faq");
  const hasTermsLink = Boolean(showTermsLink && termsPath);
  const spotlightLayerRef = useRef<HTMLSpanElement | null>(null);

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

  const normalizedTitle = appName.trim();
  const wordmarkSizeClass =
    normalizedTitle.length <= 8
      ? "text-[clamp(62px,18.5vw,210px)]"
      : "text-[clamp(40px,11.5vw,180px)]";

  return (
    <footer className="relative z-10 overflow-hidden bg-transparent px-4 pt-10 pb-10 sm:px-10 sm:pt-16 sm:pb-12 lg:px-14 xl:px-20 print:hidden">
      <div
        data-surface="content"
        className="mx-auto w-full max-w-[1720px] border-t border-sky-950/12 pt-6 text-slate-700 sm:pt-14"
      >
        {/* 1. Minimal Studio Bar matching "/" Footer (no floating dock pill) */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {appIcon && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={appIcon}
                  alt={appName}
                  className="h-7 w-7 object-contain drop-shadow-[0_2px_8px_rgba(11,23,42,0.14)] sm:h-8 sm:w-8"
                />
              )}
              <span className="text-[17px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[20px]">
                {appName}
              </span>
            </div>

            {subdomain ? (
              <a
                href={mainHomeHref}
                className="text-[12.5px] font-medium whitespace-nowrap text-slate-600 transition-colors hover:text-[#0284C7] sm:hidden"
              >
                {developerName} ↗
              </a>
            ) : (
              <Link
                href="/"
                className="text-[12.5px] font-medium whitespace-nowrap text-slate-600 transition-colors hover:text-[#0284C7] sm:hidden"
              >
                {developerName} ↗
              </Link>
            )}
          </div>

          <nav
            aria-label={`Liên kết chân trang ${appName}`}
            className="grid grid-cols-2 gap-x-4 gap-y-0.5 border-t border-sky-950/[0.06] pt-2 text-[12.5px] font-medium text-slate-700 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:border-t-0 sm:pt-0 sm:text-[13.5px]"
          >
            <Link
              href={joinBaseHash(basePath, "tinh-nang")}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap hover:text-[#0284C7] sm:min-h-0"
            >
              Tính năng
            </Link>
            {showDownloadAction && (
              <Link
                href={joinBaseHash(basePath, "tai-app")}
                className="inline-flex min-h-[40px] items-center whitespace-nowrap hover:text-[#0284C7] sm:min-h-0"
              >
                Tải ứng dụng
              </Link>
            )}
            <Link
              href={resolvedFaqHref}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap hover:text-[#0284C7] sm:min-h-0"
            >
              FAQ &amp; Hỗ trợ
            </Link>
            {showPrivacyLink && (
              <Link
                href={privacyPath}
                className="inline-flex min-h-[40px] items-center whitespace-nowrap font-semibold text-[#0369A1] hover:text-[#0284C7] sm:min-h-0"
              >
                Chính sách quyền riêng tư
              </Link>
            )}
            {hasTermsLink && termsPath && (
              <Link
                href={termsPath}
                className="inline-flex min-h-[40px] items-center whitespace-nowrap hover:text-[#0284C7] sm:min-h-0"
              >
                Điều khoản sử dụng
              </Link>
            )}
            {subdomain ? (
              <a
                href={mainHomeHref}
                className="hidden whitespace-nowrap text-slate-600 hover:text-[#0284C7] sm:inline"
              >
                {developerName} ↗
              </a>
            ) : (
              <Link
                href="/"
                className="hidden whitespace-nowrap text-slate-600 hover:text-[#0284C7] sm:inline"
              >
                {developerName} ↗
              </Link>
            )}
          </nav>
        </div>

        {/* 2. Cursor-Illuminated Full-Width Wordmark matching "/" Footer */}
        <div className="my-auto py-5 sm:py-10">
          <button
            type="button"
            onMouseMove={handleWordmarkMove}
            onMouseLeave={handleWordmarkLeave}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={`${appName} — Cuộn lên đầu trang`}
            className="group relative flex w-full cursor-pointer items-center justify-center overflow-hidden py-2 text-center select-none focus-visible:outline-none sm:py-3"
          >
            <span
              className={cn(
                "flex w-full items-center justify-center whitespace-nowrap leading-[0.88] font-semibold tracking-[-0.048em] uppercase text-[#0B172A]/[0.07] transition-colors duration-300",
                wordmarkSizeClass,
              )}
            >
              {appName}
            </span>
            <span
              ref={spotlightLayerRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap leading-[0.88] font-semibold tracking-[-0.048em] uppercase text-[#0284C7] transition-opacity duration-350 ease-out will-change-[opacity]",
                wordmarkSizeClass,
              )}
            >
              {appName}
            </span>
          </button>
        </div>

        {/* 3. Whisper Legal Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sky-950/10 pt-4 text-[12px] text-slate-600 sm:pt-5 sm:text-[13px]">
          <div className="flex flex-wrap items-center gap-3">
            <span>© 2026 {appName}</span>
            {(subdomain ||
              privacyPath.startsWith("/fulook") ||
              privacyPath.startsWith("/jotlook")) && (
              <Link
                href={
                  subdomain
                    ? "/studio"
                    : privacyPath.startsWith("/jotlook")
                      ? "/jotlook/studio"
                      : "/fulook/studio"
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-sky-950/15 bg-white/75 px-3 py-1 text-[11.5px] font-medium text-slate-600 transition hover:border-[#0284C7]/40 hover:text-[#0284C7]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3"
                  aria-hidden="true"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span>
                  {subdomain
                    ? `${appName} Studio ↗`
                    : privacyPath.startsWith("/jotlook")
                      ? "Jotlook Studio ↗"
                      : "Fulook Studio ↗"}
                </span>
              </Link>
            )}
          </div>
          <span className="text-[11.5px] sm:text-[12.5px]">
            {tagline}
            <span className="hidden sm:inline"> · {developerName}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
