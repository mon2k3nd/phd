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
  ArrowUpRight,
  FolderKanban,
  GitBranch,
  Home,
  Layers,
  Menu,
  MessageSquare,
  X,
} from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { cn } from "@/components/ui/cn";
import { FloatingContactHub } from "@/components/layout/FloatingContactHub";
import {
  ArchitecturalMark,
  HeaderNavLinkContent,
} from "@/components/layout/NavChromePrimitives";
import { scrollToSection } from "@/lib/scroll-to";

const NAV_ITEMS = [
  { id: "hero", label: "Trang chủ" },
  { id: "work", label: "Dự án" },
  { id: "services", label: "Dịch vụ" },
  { id: "process", label: "Quy trình" },
  { id: "contact", label: "Liên hệ" },
] as const;

type SectionId = (typeof NAV_ITEMS)[number]["id"];

export function Header() {
  const pathname = usePathname();
  const isDedicatedProduct =
    pathname === "/fulook" ||
    pathname?.startsWith("/fulook/") ||
    pathname === "/p" ||
    pathname?.startsWith("/p/");
  const isHome = pathname === "/";
  const { config } = useSiteConfig();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<SectionId>("hero");
  const [hoveredId, setHoveredId] = useState<SectionId | null>(null);

  const progressThreadRef = useRef<HTMLDivElement | null>(null);

  const scrolledRef = useRef(false);
  const hiddenRef = useRef(false);
  const mobileOpenRef = useRef(false);
  const hoveringHeaderRef = useRef(false);
  const lockExpandedUntilRef = useRef(0);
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

  // Zero-reflow 120Hz Smart Retract/Reveal (slides completely out on scroll down, glides back in on scroll up or top-edge hover)
  useEffect(() => {
    if (isDedicatedProduct) return;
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

      if (
        !isHome ||
        mobileOpenRef.current ||
        hoveringHeaderRef.current ||
        y < 110 ||
        performance.now() < lockExpandedUntilRef.current
      ) {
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

    // Instant 0ms reveal on upward wheel flick
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < -4 && hiddenRef.current) {
        scrollDeltaRef.current = 0;
        setHiddenSafe(false);
      }
    };

    // Smart top-edge proximity reveal on desktop: moving mouse to top 56px glides Header smoothly down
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
  }, [isDedicatedProduct, isHome, setHiddenSafe]);

  // Lightweight IntersectionObserver for active section tracking on "/"
  useEffect(() => {
    if (!isHome) return;

    const elements = NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleRatios = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        }

        if (visibleRatios.size > 0) {
          let bestId: SectionId = "hero";
          let bestRatio = -1;
          for (const [id, ratio] of visibleRatios.entries()) {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          }
          setActiveId(bestId);
        }
      },
      {
        rootMargin: "-20% 0px -50% 0px",
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [isHome]);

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

  const handleHomeNav = useCallback(
    (id: SectionId, e: MouseEvent<HTMLAnchorElement>, fromMobile = false) => {
      if (!isHome) {
        if (fromMobile) setMobileOpen(false);
        return;
      }

      e.preventDefault();
      setActiveId(id);
      lockExpandedUntilRef.current = performance.now() + 900;
      setHiddenSafe(false);

      if (fromMobile) {
        setMobileOpen(false);
        document.body.style.overflow = "";
        window.requestAnimationFrame(() => {
          scrollToSection(id);
        });
      } else {
        scrollToSection(id);
      }
    },
    [isHome, setHiddenSafe],
  );

  const handleTabBarClick = useCallback(
    (id: SectionId, e: MouseEvent<HTMLAnchorElement>) => {
      handleHomeNav(id, e, false);
    },
    [handleHomeNav],
  );

  if (isDedicatedProduct) return null;

  const useLiveSkyGlass = isHome && !mobileOpen;

  // Clean 2-mode smart auto-hide Header:
  // - TOP (!isDock): 100% transparent open sky, full 1560px span, Brand Left & ALL functions flush Right.
  // - SCROLLED (isDock): Crisp Obsidian/Crystal Floating Bar that smoothly hides off-screen on scroll DOWN and glides right back in on scroll UP or top-edge hover!
  const isDock = scrolled || !isHome || mobileOpen;
  const isHidden = isHome && scrolled && hidden && !mobileOpen;

  const glassStyle: CSSProperties = useLiveSkyGlass
    ? {
        backgroundColor: "var(--sky-glass-bg, rgba(255, 255, 255, 0.76))",
        borderColor: "var(--sky-glass-border, rgba(11, 23, 42, 0.10))",
        color: "var(--sky-glass-ink, #0B172A)",
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        borderColor: "rgba(11, 23, 42, 0.10)",
        color: "#0B172A",
      };

  const shellStyle: CSSProperties = isDock
    ? glassStyle
    : {
        backgroundColor: "transparent",
        borderColor: "transparent",
        color: useLiveSkyGlass ? "var(--sky-glass-ink, #0B172A)" : "#0B172A",
      };

  const accentToken = useLiveSkyGlass
    ? "var(--sky-glass-accent, #0284C7)"
    : "#0284C7";

  const dividerStyle: CSSProperties = {
    backgroundColor: useLiveSkyGlass
      ? "var(--sky-glass-divider, rgba(11, 23, 42, 0.14))"
      : "rgba(11, 23, 42, 0.12)",
  };

  const skyLegibilityShadow =
    !isDock && isHome
      ? "[text-shadow:0_1px_14px_rgba(255,255,255,0.58)]"
      : "";

  const brandContent = (
    <>
      <ArchitecturalMark accentColor={accentToken} />
      <span
        className={cn(
          "font-semibold tracking-[-0.028em] transition-opacity duration-200 group-hover:opacity-85",
          isDock ? "text-[14px]" : "text-[15px]",
        )}
      >
        {config.brand.name}
      </span>
    </>
  );

  return (
    <MotionConfig reducedMotion="never">
      {/* Whisper-thin 1.5px scroll progress thread at very top edge */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[55] h-[1.5px] transition-opacity duration-300",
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

      {/* SMART THÒ-THỤT HEADER:
          - Top: 100% open sky, full 1560px, all links flushed right.
          - Scrolled Down: Slides cleanly completely out of view (zero lingering pill clutter!).
          - Scroll Up / Hover top 56px: Glides smoothly back in as a crisp Obsidian/Crystal Floating Bar. */}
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
          "pointer-events-none fixed inset-x-0 top-0 z-50 px-[clamp(16px,4vw,64px)] pt-3.5 transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:pt-4",
          isHidden
            ? "-translate-y-[calc(100%+24px)] opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <LayoutGroup id="phd-smart-header">
          <div className="mx-auto flex w-full max-w-[1440px] justify-center">
            <div
              style={shellStyle}
              className={cn(
                "pointer-events-auto relative flex items-center rounded-full border transition-[background-color,border-color,box-shadow,padding,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isDock
                  ? "h-12 w-full justify-between px-4 shadow-[0_14px_38px_-6px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.22)] md:h-[46px] md:w-auto md:gap-5 md:px-5 lg:gap-6"
                  : "h-12 w-full justify-between px-0 shadow-none md:h-[60px]",
              )}
            >
                  {/* LEFT: Architectural Brand Signature */}
                  <div className="flex shrink-0 items-center gap-3">
                    {isHome ? (
                      <a
                        href="#hero"
                        onClick={(e) => handleHomeNav("hero", e)}
                        className={cn(
                          "group inline-flex items-center gap-2.5 whitespace-nowrap",
                          skyLegibilityShadow,
                        )}
                      >
                        {brandContent}
                      </a>
                    ) : (
                      <Link
                        href="/#hero"
                        prefetch={false}
                        className="group inline-flex items-center gap-2.5 whitespace-nowrap"
                      >
                        {brandContent}
                      </Link>
                    )}

                    {/* Studio tagline ONLY in spacious open-sky Top state */}
                    {!isDock && (
                      <span className="hidden items-center gap-3 2xl:inline-flex">
                        <span
                          aria-hidden="true"
                          style={dividerStyle}
                          className="h-3.5 w-px shrink-0"
                        />
                        <span
                          className={cn(
                            "select-none text-[11px] font-medium tracking-[0.15em] uppercase opacity-60",
                            skyLegibilityShadow,
                          )}
                        >
                          {config.brand.subtitle || "SOFTWARE STUDIO"}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Delicate separator inside scrolled dock */}
                  {isDock && (
                    <span
                      aria-hidden="true"
                      style={dividerStyle}
                      className="hidden h-3.5 w-px shrink-0 md:block"
                    />
                  )}

                  {/* RIGHT CLUSTER (at Top) / CENTER-RIGHT CLUSTER (in Scrolled Dock) */}
                  <div
                    className={cn(
                      "flex items-center",
                      isDock ? "gap-4 lg:gap-5" : "gap-4 lg:gap-5",
                    )}
                  >
                    {/* PRIMARY NAVIGATION — Gliding glass hover highlight + 2px active hairline */}
                    <nav
                      aria-label="Điều hướng chính"
                      onMouseLeave={() => setHoveredId(null)}
                      className="hidden items-center gap-0.5 md:flex lg:gap-1"
                    >
                      {NAV_ITEMS.map((item) => {
                        const active = isHome && activeId === item.id;
                        const hovered = hoveredId === item.id;

                        const itemClass = cn(
                          "relative inline-flex h-9 items-center rounded-full px-3.5 text-[13.5px] tracking-[-0.012em] transition-opacity duration-200",
                          active
                            ? "font-semibold opacity-100"
                            : hovered
                              ? "font-medium opacity-100"
                              : "font-medium opacity-72",
                          !isDock && skyLegibilityShadow,
                        );

                        const inner = (
                          <HeaderNavLinkContent
                            label={item.label}
                            active={active}
                            hovered={hovered}
                            isDock={isDock}
                            hoverLayoutId="phd-nav-hover"
                            activeLayoutId="phd-nav-indicator"
                            accentColor={accentToken}
                          />
                        );

                        return isHome ? (
                          <a
                            key={item.id}
                            href={`#${item.id}`}
                            onMouseEnter={() => setHoveredId(item.id)}
                            onFocus={() => setHoveredId(item.id)}
                            onBlur={() => setHoveredId(null)}
                            onClick={(e) => handleHomeNav(item.id, e)}
                            aria-current={active ? "page" : undefined}
                            className={itemClass}
                          >
                            {inner}
                          </a>
                        ) : (
                          <Link
                            key={item.id}
                            href={`/#${item.id}`}
                            prefetch={false}
                            onMouseEnter={() => setHoveredId(item.id)}
                            onFocus={() => setHoveredId(item.id)}
                            onBlur={() => setHoveredId(null)}
                            className={itemClass}
                          >
                            {inner}
                          </Link>
                        );
                      })}
                    </nav>

                    {/* Mobile Menu Toggle */}
                    <button
                      type="button"
                      onClick={() => setMobileOpen((prev) => !prev)}
                      aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
                      aria-expanded={mobileOpen}
                      className={cn(
                        "flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full transition-colors duration-200 md:hidden",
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

      {/* BOTTOM-RIGHT MINIMAL FLOATING CONTACT PILL (Tablet & Desktop only) */}
      <FloatingContactHub isHome={isHome} hidden={mobileOpen} />

      {/* Mobile Floating Bottom Tab Bar (< 768px on Home) */}
      {isHome && !mobileOpen && (
        <nav
          data-surface="content"
          aria-label="Điều hướng nhanh di động"
          className="fixed inset-x-3 bottom-3 z-45 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <div
            style={glassStyle}
            className="mx-auto grid max-w-md grid-cols-5 items-center rounded-2xl border px-1 py-1 shadow-[0_14px_34px_rgba(2,6,23,0.22)] backdrop-blur-md"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.id;
              const Icon =
                item.id === "hero"
                  ? Home
                  : item.id === "work"
                    ? FolderKanban
                    : item.id === "services"
                      ? Layers
                      : item.id === "process"
                        ? GitBranch
                        : MessageSquare;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleTabBarClick(item.id, e)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10.5px] font-medium transition-colors",
                    active
                      ? "bg-sky-500/15 font-semibold text-[#0284C7]"
                      : "opacity-75 hover:opacity-100",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </a>
              );
            })}
          </div>
        </nav>
      )}

      {/* Clean Minimalist Mobile Sheet */}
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
            <div>
              <nav
                aria-label="Menu di động"
                className="flex flex-col divide-y divide-[#0B172A]/[0.08] border-y border-[#0B172A]/[0.08]"
              >
                {NAV_ITEMS.map((item) => {
                  const active = isHome && activeId === item.id;
                  const rowClass = cn(
                    "flex items-center justify-between py-5 text-[24px] font-semibold tracking-[-0.03em] transition-colors duration-200",
                    active
                      ? "text-[#0284C7]"
                      : "text-[#0B172A] hover:text-[#0284C7]",
                  );

                  return isHome ? (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => handleHomeNav(item.id, e, true)}
                      className={rowClass}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-5 w-5 opacity-45" />
                    </a>
                  ) : (
                    <Link
                      key={item.id}
                      href={`/#${item.id}`}
                      prefetch={false}
                      onClick={() => setMobileOpen(false)}
                      className={rowClass}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-5 w-5 opacity-45" />
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-4 border-t border-[#0B172A]/[0.08] pt-6">
              <p className="text-[13px] text-slate-600">
                {config.contact.email}
              </p>
              {isHome ? (
                <a
                  href="#contact"
                  onClick={(e) => handleHomeNav("contact", e, true)}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#0B172A] text-[14px] font-medium text-white transition-colors hover:bg-[#0284C7]"
                >
                  <span>Liên hệ</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href="/#contact"
                  prefetch={false}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#0B172A] text-[14px] font-medium text-white transition-colors hover:bg-[#0284C7]"
                >
                  <span>Liên hệ</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
