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
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { cn } from "@/components/ui/cn";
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
    pathname?.startsWith("/p/") ||
    pathname === "/type-studio" ||
    pathname?.startsWith("/type-studio/");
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

  if (isDedicatedProduct) return null;

  const useLiveSkyGlass = isHome && !mobileOpen;

  // Clean 2-mode smart auto-hide Header:
  // - TOP (!isDock): 100% transparent open sky, full 1560px span, Brand Left & ALL functions flush Right.
  // - SCROLLED (isDock): Crisp Obsidian/Crystal Floating Bar that smoothly hides off-screen on scroll DOWN and glides right back in on scroll UP or top-edge hover!
  const isDock = scrolled || !isHome || mobileOpen;
  const isHidden = isHome && scrolled && hidden && !mobileOpen;

  const glassStyle: CSSProperties = useLiveSkyGlass
    ? {
        backgroundColor: "var(--sky-popover-bg, rgba(255, 255, 255, 0.95))",
        borderColor: "var(--sky-glass-border, rgba(11, 23, 42, 0.12))",
        color: "var(--sky-glass-ink, #0B172A)",
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        borderColor: "rgba(11, 23, 42, 0.12)",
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
          "pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-3 transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:px-10 sm:pt-4 lg:px-14 xl:px-16",
          isHidden
            ? "-translate-y-[calc(100%+24px)] opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <LayoutGroup id="phd-smart-header">
          <div className="mx-auto flex w-full max-w-[1560px] justify-center">
            <div
              style={shellStyle}
              className={cn(
                "pointer-events-auto relative flex items-center rounded-full border transition-[background-color,border-color,box-shadow,padding,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isDock
                  ? "h-11 w-full justify-between px-3.5 shadow-[0_12px_32px_-6px_rgba(2,6,23,0.22),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-xl backdrop-saturate-150 md:h-[46px] md:w-auto md:gap-5 md:px-5 lg:gap-6"
                  : "h-11 w-full justify-between px-0 shadow-none md:h-[60px]",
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

      {/* Compact Floating Popover Mobile Menu */}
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
              className="fixed inset-x-4 top-[66px] z-50 rounded-[22px] border border-sky-950/10 bg-white/97 p-2.5 text-[#0B172A] shadow-[0_24px_60px_-10px_rgba(7,18,38,0.28)] backdrop-blur-xl md:hidden"
            >
              <nav
                aria-label="Menu di động"
                className="flex flex-col gap-0.5"
              >
                {NAV_ITEMS.map((item) => {
                  const active = isHome && activeId === item.id;
                  const rowClass = cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-colors duration-150",
                    active
                      ? "bg-sky-50 font-semibold text-[#0284C7]"
                      : "text-[#0B172A] hover:bg-slate-100/80 active:bg-slate-100",
                  );

                  return isHome ? (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => handleHomeNav(item.id, e, true)}
                      className={rowClass}
                    >
                      <span>{item.label}</span>
                      {active ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 opacity-35" />
                      )}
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
                      <ArrowUpRight className="h-4 w-4 opacity-35" />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-2 border-t border-slate-200/80 pt-2">
                {isHome ? (
                  <a
                    href="#contact"
                    onClick={(e) => handleHomeNav("contact", e, true)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0B172A] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <span>Liên hệ hợp tác</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href="/#contact"
                    prefetch={false}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0B172A] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <span>Liên hệ hợp tác</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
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
