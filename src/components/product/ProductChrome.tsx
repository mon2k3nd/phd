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
  ArrowUp,
  ArrowUpRight,
  FileText,
  HelpCircle,
  Home,
  Mail,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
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
  const brandName = config.brand.name || developerName;
  const pathname = usePathname();
  const isPrivacy = pathname?.includes("/privacy");
  const isTerms = pathname?.includes("/terms");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeBottomId, setActiveBottomId] = useState<string>("overview");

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
    if (isPrivacy || isTerms) {
      setActiveBottomId("");
      return;
    }
    const sectionIds = ["tinh-nang", "tai-app", "faq", "ho-tro"] as const;
    const mapId: Record<string, string> = {
      "tinh-nang": "features",
      "tai-app": "download",
      faq: "faq",
      "ho-tro": "support",
    };

    const updateActiveFromScroll = () => {
      if (window.scrollY < 180) {
        setActiveBottomId("overview");
        return;
      }
      const probeY = window.innerHeight * 0.42;
      let matched = "overview";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          matched = mapId[id] ?? "overview";
        }
      }
      setActiveBottomId(matched);
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", updateActiveFromScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveFromScroll);
  }, [isPrivacy, isTerms]);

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

  const resolvedFaqHref = faqHref || `${basePath}#faq`;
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
      href: `${basePath}#tinh-nang`,
      label: "Tính năng",
      active: false,
    },
    {
      id: "faq",
      href: resolvedFaqHref,
      label: "FAQ",
      active: false,
    },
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
      href: `${basePath}#tinh-nang`,
      label: "Tính năng",
      active: false,
    },
    ...(showDownloadAction
      ? [
          {
            id: "download",
            href: `${basePath}#tai-app`,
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
        backgroundColor: "var(--sky-glass-bg, rgba(255, 255, 255, 0.84))",
        borderColor: "var(--sky-glass-border, rgba(11, 23, 42, 0.10))",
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
          "pointer-events-none fixed inset-x-0 top-0 z-50 px-[clamp(16px,4vw,64px)] pt-3.5 transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:pt-4 print:hidden",
          isHidden
            ? "-translate-y-[calc(100%+24px)] opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <LayoutGroup id={`product-header-${appName}`}>
          <div className="mx-auto flex w-full max-w-[1440px] justify-center">
            <div
              style={shellStyle}
              className={cn(
                "pointer-events-auto relative flex items-center rounded-full border transition-[background-color,border-color,box-shadow,padding,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isDock
                  ? "h-12 w-full justify-between px-4 shadow-[0_14px_38px_-6px_rgba(2,6,23,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] md:h-[46px] md:w-auto md:gap-5 md:px-5 lg:gap-6"
                  : "h-12 w-full justify-between px-0 shadow-none md:h-[60px]",
              )}
            >
              {/* Brand — exact PHD Developer signature matching "/" */}
              <div className="flex shrink-0 items-center gap-3">
                <Link
                  href="/"
                  className={cn(
                    "group inline-flex items-center gap-2.5 whitespace-nowrap",
                    skyLegibilityShadow,
                  )}
                >
                  <ArchitecturalMark accentColor={accentToken} />
                  <span
                    className={cn(
                      "font-semibold tracking-[-0.028em] transition-opacity duration-200 group-hover:opacity-85",
                      isDock ? "text-[14px]" : "text-[15px]",
                    )}
                  >
                    {brandName}
                  </span>
                </Link>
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
                    href={`${basePath}#tai-app`}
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
                    "flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full transition-colors duration-200 md:hidden",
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
          <motion.div
            data-surface="content"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#F8FBFF]/96 px-6 pt-24 pb-10 backdrop-blur-[18px] md:hidden"
          >
            <nav
              aria-label={`Menu di động ${appName}`}
              className="flex flex-col divide-y divide-[#0B172A]/[0.08] border-y border-[#0B172A]/[0.08]"
            >
              {mobileNavItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between py-5 text-[22px] font-semibold tracking-[-0.03em] transition-colors duration-200",
                    item.active
                      ? "text-[#0284C7]"
                      : "text-[#0B172A] hover:text-[#0284C7]",
                  )}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-5 w-5 opacity-45" />
                </Link>
              ))}
            </nav>

            <div className="border-t border-[#0B172A]/[0.08] pt-6">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#0B172A] text-[14px] font-medium text-white transition-colors hover:bg-[#0284C7]"
              >
                <span>Về {developerName}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Bottom Tab Bar (< 768px) */}
      {!mobileOpen && (
        <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[45] pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
          <nav
            aria-label={`Thanh điều hướng nhanh ${appName}`}
            className="pointer-events-auto mx-auto grid max-w-[440px] grid-cols-5 items-center gap-0.5 rounded-[22px] border border-sky-950/12 bg-white/92 p-1 shadow-[0_14px_34px_rgba(11,23,42,0.16)] backdrop-blur-md"
          >
            {[
              {
                id: "overview",
                href: basePath,
                label: "Tổng quan",
                icon: Home,
              },
              {
                id: "features",
                href: `${basePath}#tinh-nang`,
                label: "Tính năng",
                icon: Sparkles,
              },
              {
                id: "faq",
                href: resolvedFaqHref,
                label: "Hỏi đáp",
                icon: HelpCircle,
              },
              {
                id: "download",
                href: `${basePath}#tai-app`,
                label: "Tải app",
                icon: ArrowDownToLine,
              },
              {
                id: "support",
                href: `${basePath}#ho-tro`,
                label: "Hỗ trợ",
                icon: Mail,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeBottomId === tab.id;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  onClick={() => setActiveBottomId(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[16px] px-1 py-1 text-[10.5px] leading-none font-medium transition-colors duration-200",
                    isActive
                      ? "bg-[#0B172A] text-white shadow-xs"
                      : "text-slate-700 hover:bg-sky-50 hover:text-[#0369A1]",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-full">{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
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
  const resolvedFaqHref = faqHref || `${basePath}#faq`;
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

  return (
    <footer className="relative z-10 overflow-hidden bg-transparent px-[clamp(16px,4vw,64px)] pt-16 pb-28 md:pb-12 print:hidden">
      <div
        data-surface="content"
        className="mx-auto w-full max-w-[1440px] border-t border-sky-950/12 pt-12 text-slate-700 sm:pt-14"
      >
        {/* 1. Minimal Studio Bar matching "/" Footer */}
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-3">
            {appIcon && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={appIcon}
                alt={appName}
                className="h-8 w-8 object-contain drop-shadow-[0_2px_8px_rgba(11,23,42,0.14)]"
              />
            )}
            <span className="text-[18px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[20px]">
              {appName}
            </span>
          </div>

          <nav
            aria-label={`Liên kết chân trang ${appName}`}
            className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] font-medium text-slate-700"
          >
            <Link
              href={`${basePath}#tinh-nang`}
              className="inline-flex min-h-[44px] items-center hover:text-[#0284C7]"
            >
              Tính năng
            </Link>
            {showDownloadAction && (
              <Link
                href={`${basePath}#tai-app`}
                className="inline-flex min-h-[44px] items-center hover:text-[#0284C7]"
              >
                Tải ứng dụng
              </Link>
            )}
            <Link
              href={resolvedFaqHref}
              className="inline-flex min-h-[44px] items-center hover:text-[#0284C7]"
            >
              FAQ &amp; Hỗ trợ
            </Link>
            {showPrivacyLink && (
              <Link
                href={privacyPath}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#0369A1] hover:text-[#0284C7]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Chính sách quyền riêng tư</span>
              </Link>
            )}
            {hasTermsLink && termsPath && (
              <Link
                href={termsPath}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-slate-700 hover:text-[#0284C7]"
              >
                <FileText className="h-4 w-4 text-[#0369A1]" />
                <span>Điều khoản sử dụng</span>
              </Link>
            )}
          </nav>

          <div className="inline-flex items-center gap-0.5 rounded-full border border-sky-950/12 bg-white/86 p-1 shadow-[0_8px_24px_rgba(12,74,110,0.08)]">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-full px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-sky-950/[0.06] hover:text-[#0B172A] md:min-h-[36px]"
            >
              {developerName} ↗
            </Link>
            <span
              aria-hidden="true"
              className="mx-0.5 h-4 w-px bg-sky-950/12"
            />
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Cuộn lên đầu trang"
              className="group inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0B172A] px-3.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#0284C7] md:min-h-[36px]"
            >
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
              <span>Đầu trang</span>
            </button>
          </div>
        </div>

        {/* 2. Cursor-Illuminated Wordmark matching "/" Footer */}
        <div className="my-auto py-8 sm:py-10">
          <button
            type="button"
            onMouseMove={handleWordmarkMove}
            onMouseLeave={handleWordmarkLeave}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={`${appName} — Cuộn lên đầu trang`}
            className="group relative block w-full cursor-pointer overflow-hidden py-3 text-center select-none focus-visible:outline-none"
          >
            <span className="block whitespace-nowrap text-[clamp(44px,11vw,200px)] leading-[0.86] font-semibold tracking-[-0.048em] uppercase text-[#0B172A]/[0.07] transition-colors duration-300">
              {appName}
            </span>
            <span
              ref={spotlightLayerRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap py-3 text-[clamp(44px,11vw,200px)] leading-[0.86] font-semibold tracking-[-0.048em] uppercase text-[#0284C7] transition-opacity duration-350 ease-out will-change-[opacity]"
            >
              {appName}
            </span>
          </button>
        </div>

        {/* 3. Whisper Legal Bar */}
        <div className="flex flex-col gap-2 border-t border-sky-950/10 pt-5 text-[13px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 {appName}</span>
          <span className="text-[12.5px]">
            {tagline} · {developerName}
          </span>
        </div>
      </div>
    </footer>
  );
}
