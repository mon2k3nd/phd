"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { scrollToSection } from "@/lib/scroll-to";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import {
  IPadProLandscape,
  IPhone18ProMax,
} from "@/components/home/RealisticDevices";

export function HeroIntro() {
  const { config } = useSiteConfig();
  const hh = config.homeHero;
  const cyberSrc = hh?.cyberPortrait || "/images/hero-cyber.png";
  const suitSrc = hh?.suitPortrait || "/images/hero-suit.png";
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitHitRef = useRef<HTMLDivElement>(null);
  const cyberImgRef = useRef<HTMLImageElement>(null);
  const suitImgRef = useRef<HTMLImageElement>(null);
  const scanBeamRef = useRef<HTMLDivElement>(null);

  const wipeTargetRef = useRef(0);
  const kickRafRef = useRef<(() => void) | null>(null);
  const [highlightIdx, setHighlightIdx] = useState(0);

  const primaryHighlight = hh?.headlineHighlight || "chuẩn mực.";
  const rotatingHighlights = [primaryHighlight, "tốc độ cao.", "bền vững."];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHighlightIdx((prev) => (prev + 1) % 3);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  // Lockstep 120Hz GPU scroll-exit choreography on the single master rAF (ZERO Framer Motion useScroll overhead!)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let heroH = Math.max(1, section.offsetHeight || window.innerHeight);
    let lastP = -1;

    const refreshH = () => {
      heroH = Math.max(1, section.offsetHeight || window.innerHeight);
    };

    const onFrame = () => {
      const y = window.__phdScroll ? window.__phdScroll.y : window.scrollY;
      const p = Math.min(1, Math.max(0, y / heroH));
      if (Math.abs(p - lastP) < 0.0005) return;
      lastP = p;

      const headEl = headlineRef.current;
      if (headEl) {
        const exitT = Math.min(1, p / 0.72);
        const hy = Math.round(exitT * -40);
        const hs = 1 - exitT * 0.08;
        const hop = Math.max(0, 1 - p / 0.58);
        headEl.style.transform = `translate3d(0, ${hy}px, 0) scale(${hs.toFixed(4)})`;
        headEl.style.opacity = hop.toFixed(3);
      }

      const portEl = portraitWrapRef.current;
      if (portEl) {
        // Snap Y to integer pixels so the portrait image never blurs on fractional subpixels while scrolling
        const py = Math.round(p * 28);
        portEl.style.transform = `translate3d(0, ${py}px, 0)`;
      }
    };

    if (!window.__phdFrameSubs) window.__phdFrameSubs = new Set();
    window.__phdFrameSubs.add(onFrame);
    window.addEventListener("resize", refreshH, { passive: true });
    onFrame();

    return () => {
      window.__phdFrameSubs?.delete(onFrame);
      window.removeEventListener("resize", refreshH);
    };
  }, []);

  // Clicking the portrait triggers a clean vertical scan-wipe between Cyber & Founder Suit
  const handlePortraitClick = useCallback(() => {
    wipeTargetRef.current = wipeTargetRef.current > 0.5 ? 0 : 1;
    kickRafRef.current?.();
  }, []);

  // Single lightweight 60fps rAF loop strictly for the dual-portrait reveal:
  // - Portrait stays 100% ROCK-SOLID STILL (zero 3D tilt, zero wobble, zero scale jump)
  // - Hover glides a clean, tight feathered optical oval (faruq 11:14 proportion, lerp 0.22)
  // - Click sweeps a sleek vertical light-curtain scan strictly clipped to the silhouette
  // - Auto-sleeps at 0ms GPU cost whenever settled
  useEffect(() => {
    const section = sectionRef.current;
    const hitEl = portraitHitRef.current;
    const cyberImg = cyberImgRef.current;
    const suitImg = suitImgRef.current;
    const scanBeam = scanBeamRef.current;
    if (!section || !hitEl || !cyberImg || !suitImg) return;

    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    let hoverTarget = 0;
    let hoverCur = 0;
    let wipeCur = wipeTargetRef.current;

    let spotTargetX = hitEl.offsetWidth * 0.5;
    let spotTargetY = hitEl.offsetHeight * 0.28;
    let spotCurX = spotTargetX;
    let spotCurY = spotTargetY;
    let hasPortraitPointer = false;

    let rafId = 0;
    let isVisible = true;
    let lastMaskState: "cyber" | "suit" | "active" = "cyber";

    const hideScanBeam = () => {
      if (scanBeam) scanBeam.style.opacity = "0";
    };

    const setRestCyber = () => {
      if (lastMaskState === "cyber") return;
      lastMaskState = "cyber";
      cyberImg.style.opacity = "1";
      cyberImg.style.maskImage = "none";
      cyberImg.style.webkitMaskImage = "none";
      suitImg.style.opacity = "0";
      suitImg.style.maskImage = "none";
      suitImg.style.webkitMaskImage = "none";
      hideScanBeam();
    };

    const setFullSuit = () => {
      if (lastMaskState === "suit") return;
      lastMaskState = "suit";
      cyberImg.style.opacity = "0";
      cyberImg.style.maskImage = "none";
      cyberImg.style.webkitMaskImage = "none";
      suitImg.style.opacity = "1";
      suitImg.style.maskImage = "none";
      suitImg.style.webkitMaskImage = "none";
      hideScanBeam();
    };

    const applyDualMask = () => {
      const w = hitEl.offsetWidth || 640;
      const h = hitEl.offsetHeight || 426;
      const wipeTarget = wipeTargetRef.current;

      // Is a click-triggered vertical scan-wipe currently in flight?
      const isWiping =
        (wipeCur > 0.004 && wipeCur < 0.996) ||
        Math.abs(wipeTarget - wipeCur) > 0.004;

      if (isWiping) {
        lastMaskState = "active";
        // Smooth top-down curtain position (-10% -> 110% so feather enters & exits cleanly)
        const p = wipeCur * 120 - 10;
        const soft = 11;
        const cStart = Math.max(-15, p - soft).toFixed(2);
        const cEnd = Math.min(115, p + soft).toFixed(2);

        // Top Cyber visible BELOW curtain; Bottom Suit visible ABOVE curtain (exact complementary wipe)
        const cyberMask = `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${cStart}%, #000 ${cEnd}%, #000 100%)`;
        const suitMask = `linear-gradient(to bottom, #000 0%, #000 ${(Number(cStart) + 1.5).toFixed(2)}%, rgba(0,0,0,0) ${(Number(cEnd) + 1.5).toFixed(2)}%, rgba(0,0,0,0) 100%)`;

        cyberImg.style.opacity = "1";
        cyberImg.style.maskImage = cyberMask;
        cyberImg.style.webkitMaskImage = cyberMask;

        suitImg.style.opacity = "1";
        suitImg.style.maskImage = suitMask;
        suitImg.style.webkitMaskImage = suitMask;

        // Silhouette-clipped crisp luminous optical scan hairline riding the wipe frontier
        if (scanBeam) {
          const beamFade = Math.sin(Math.min(1, Math.max(0, wipeCur)) * Math.PI);
          scanBeam.style.opacity = (beamFade * 0.92).toFixed(3);
          scanBeam.style.transform = `translate3d(0, ${(wipeCur * h).toFixed(1)}px, 0)`;
        }
        return;
      }

      hideScanBeam();

      // Settled at rest: 0ms mask cost!
      if (hoverCur < 0.004) {
        if (wipeCur >= 0.5) setFullSuit();
        else setRestCyber();
        return;
      }

      lastMaskState = "active";

      // Clean, tight vertical portrait oval (faruq 11:14 aspect ratio, crisp 70% core -> smooth 30% feather)
      const scale = 0.8 + 0.2 * hoverCur;
      const rx = Math.max(88, Math.min(126, w * 0.155)) * scale;
      const ry = rx * 1.27;
      const cx = spotCurX;
      const cy = spotCurY;
      const s = hoverCur;

      const isSuitBase = wipeCur >= 0.5;
      if (isSuitBase) {
        // In locked Founder Suit mode: hovering peeks Cyber-Techwear cleanly under cursor
        const cyberInner = s.toFixed(3);
        const cyberMid = (s * 0.55).toFixed(3);
        const suitInner = (1 - s).toFixed(3);
        const suitMid = (1 - s * 0.5).toFixed(3);

        const cyberMask = `radial-gradient(ellipse ${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, rgba(0,0,0,${cyberInner}) 0%, rgba(0,0,0,${cyberInner}) 70%, rgba(0,0,0,${cyberMid}) 84%, rgba(0,0,0,0) 100%)`;
        const suitMask = `radial-gradient(ellipse ${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, rgba(0,0,0,${suitInner}) 0%, rgba(0,0,0,${suitInner}) 68%, rgba(0,0,0,${suitMid}) 82%, #000 100%)`;

        cyberImg.style.opacity = "1";
        cyberImg.style.maskImage = cyberMask;
        cyberImg.style.webkitMaskImage = cyberMask;

        suitImg.style.opacity = "1";
        suitImg.style.maskImage = suitMask;
        suitImg.style.webkitMaskImage = suitMask;
      } else {
        // Default Cyber-Techwear on top: hovering cleanly reveals Founder Suit underneath
        const cyberInner = (1 - s).toFixed(3);
        const cyberMid = (1 - s * 0.5).toFixed(3);
        const suitInner = s.toFixed(3);
        const suitMid = (s * 0.56).toFixed(3);

        const cyberMask = `radial-gradient(ellipse ${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, rgba(0,0,0,${cyberInner}) 0%, rgba(0,0,0,${cyberInner}) 68%, rgba(0,0,0,${cyberMid}) 82%, #000 100%)`;
        const suitMask = `radial-gradient(ellipse ${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, rgba(0,0,0,${suitInner}) 0%, rgba(0,0,0,${suitInner}) 72%, rgba(0,0,0,${suitMid}) 85%, rgba(0,0,0,0) 100%)`;

        cyberImg.style.opacity = "1";
        cyberImg.style.maskImage = cyberMask;
        cyberImg.style.webkitMaskImage = cyberMask;

        suitImg.style.opacity = "1";
        suitImg.style.maskImage = suitMask;
        suitImg.style.webkitMaskImage = suitMask;
      }
    };

    const tick = () => {
      if (document.hidden || !isVisible) {
        rafId = 0;
        return;
      }

      const hoverLerp = hoverTarget > hoverCur ? 0.18 : 0.12;
      hoverCur += (hoverTarget - hoverCur) * hoverLerp;

      const wipeTarget = wipeTargetRef.current;
      wipeCur += (wipeTarget - wipeCur) * 0.11;

      spotCurX += (spotTargetX - spotCurX) * 0.22;
      spotCurY += (spotTargetY - spotCurY) * 0.22;

      applyDualMask();

      const settled =
        Math.abs(hoverTarget - hoverCur) < 0.002 &&
        Math.abs(wipeTarget - wipeCur) < 0.002 &&
        Math.abs(spotTargetX - spotCurX) < 0.25 &&
        Math.abs(spotTargetY - spotCurY) < 0.25;

      if (settled) {
        hoverCur = hoverTarget;
        wipeCur = wipeTarget;
        spotCurX = spotTargetX;
        spotCurY = spotTargetY;
        applyDualMask();
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    kickRafRef.current = kick;

    const onPortraitMove = (e: PointerEvent) => {
      if (window.__phdScrolling) return;
      if (!isFinePointer && e.pointerType !== "mouse") return;
      const rect = hitEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const scaleX = hitEl.offsetWidth / rect.width;
      const scaleY = hitEl.offsetHeight / rect.height;
      spotTargetX = (e.clientX - rect.left) * scaleX;
      spotTargetY = (e.clientY - rect.top) * scaleY;
      hoverTarget = 1;

      if (!hasPortraitPointer) {
        hasPortraitPointer = true;
        spotCurX = spotTargetX;
        spotCurY = spotTargetY;
      }
      kick();
    };

    const onPortraitLeave = () => {
      hoverTarget = 0;
      hasPortraitPointer = false;
      kick();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) kick();
      },
      { threshold: 0.02 },
    );
    observer.observe(section);

    hitEl.addEventListener("pointermove", onPortraitMove, { passive: true });
    hitEl.addEventListener("pointerenter", onPortraitMove, { passive: true });
    hitEl.addEventListener("pointerleave", onPortraitLeave);

    return () => {
      kickRafRef.current = null;
      observer.disconnect();
      hitEl.removeEventListener("pointermove", onPortraitMove);
      hitEl.removeEventListener("pointerenter", onPortraitMove);
      hitEl.removeEventListener("pointerleave", onPortraitLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-scene="hero"
      style={{ contain: "layout style" }}
      className="relative flex min-h-[100lvh] w-full flex-col justify-between overflow-hidden bg-transparent pt-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] pb-[env(safe-area-inset-bottom)] text-[#0B172A] sm:pt-20 lg:min-h-screen lg:pb-0"
    >
      {/* Steady soft dawn sky warmth behind typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-start justify-center overflow-hidden"
      >
        <div
          className="mt-[-120px] h-[540px] w-[760px] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse 56% 52% at 54% 38%, rgba(255, 250, 235, 0.48) 0%, rgba(224, 242, 254, 0.22) 46%, rgba(186, 230, 253, 0) 76%)",
          }}
        />
      </div>

      {/* Crisp Editorial Statement — tight cohesive typography + CTA block */}
      <div
        ref={headlineRef}
        className="relative z-10 mx-auto flex w-full max-w-[1560px] flex-1 flex-col items-center justify-center px-4 pt-5 pb-1 text-center will-change-transform sm:flex-none sm:px-10 sm:pt-8 sm:pb-2 lg:px-14 lg:pt-8 lg:pb-2 xl:px-16"
      >
        <motion.h1
          initial={false}
          className="max-w-[1280px] text-[clamp(27px,7.5vw,38px)] font-semibold leading-[1.08] tracking-[-0.036em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.65)] sm:text-[52px] sm:leading-[1.05] lg:text-[62px] xl:text-[68px]"
        >
          <span className="whitespace-nowrap sm:whitespace-normal">
            {hh?.headlinePrefix || "Kiến tạo sản phẩm số"}
          </span>{" "}
          <span className="relative mt-0.5 block min-h-[1.15em] w-full sm:mt-0 sm:inline-flex sm:w-auto sm:items-baseline sm:justify-center">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={rotatingHighlights[highlightIdx]}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block whitespace-nowrap text-[#0284C7]"
              >
                {rotatingHighlights[highlightIdx]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-3.5 max-w-[740px] text-balance text-[15px] font-medium leading-[1.52] text-[#142642] [text-shadow:0_1px_16px_rgba(255,255,255,0.75)] sm:mt-3.5 sm:text-[17px] sm:leading-relaxed"
        >
          {hh?.subtitle ||
            "Thiết kế và trực tiếp lập trình Web App, SaaS và hệ thống doanh nghiệp hiệu năng cao."}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          data-surface="content"
          className="mt-4.5 grid w-full max-w-[336px] grid-cols-2 gap-2.5 sm:mt-5 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-3"
        >
          <button
            type="button"
            onClick={(e) => {
              triggerButtonPulse(e, "light");
              scrollToSection("work");
            }}
            className="relative inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[#0B172A] px-3 text-[13.5px] font-medium text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#0284C7] hover:shadow-[0_14px_32px_rgba(2,132,199,0.28)] active:translate-y-0 active:scale-[0.97] sm:w-auto sm:gap-2 sm:px-6 sm:text-sm"
          >
            <span className="relative z-10">{hh?.primaryCtaLabel || "Xem dự án"}</span>
            <ArrowDown className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              triggerButtonPulse(e, "dark");
              scrollToSection("contact");
            }}
            className="relative inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full border border-sky-950/15 bg-white/85 px-3 text-[13.5px] font-medium text-[#0B172A] shadow-[0_6px_20px_rgba(12,74,110,0.08)] transition-[background-color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-sky-500/45 hover:bg-white hover:shadow-[0_10px_26px_rgba(2,132,199,0.14)] active:translate-y-0 active:scale-[0.97] sm:w-auto sm:gap-2 sm:px-6 sm:text-sm"
          >
            <span className="relative z-10">
              {hh?.secondaryCtaLabel || "Liên hệ hợp tác"}
            </span>
            <ArrowUpRight
              className="relative z-10 h-3.5 w-3.5 text-[#0284C7] sm:h-4 sm:w-4"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </div>

      {/* Unified Portrait + Devices Visual Stage + Grounded Bottom Info Dock (< lg) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1560px] flex-none flex-col items-center justify-end px-0 pt-0 sm:flex-1 sm:px-10 lg:px-14 lg:pt-2 xl:px-16">
        <div className="relative flex w-full items-end justify-center pb-0">
          {/* Mobile & Tablet (< lg): Real IPhone18ProMax & IPadProLandscape bridging top CTAs to outstretched hands */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: [0, -5, 0], scale: 1 }}
            transition={{
              opacity: { duration: 0.55, delay: 0.22 },
              scale: { duration: 0.55, delay: 0.22 },
              y: { duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
            }}
            style={{ rotate: "-4deg" }}
            className="absolute bottom-[56%] left-3.5 z-20 h-[170px] w-[83px] sm:bottom-[50%] sm:left-10 sm:h-[256px] sm:w-[125px] lg:hidden"
          >
            <IPhone18ProMax
              activeCategory="Tất cả"
              mode="hero"
              onActivate={() => scrollToSection("work")}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: [0, 5, 0], scale: 1 }}
            transition={{
              opacity: { duration: 0.55, delay: 0.3 },
              scale: { duration: 0.55, delay: 0.3 },
              y: { duration: 5.4, repeat: Infinity, ease: "easeInOut", delay: 0.9 },
            }}
            style={{ rotate: "3.5deg" }}
            className="absolute right-3.5 bottom-[67%] z-20 h-[94px] w-[133px] sm:right-10 sm:bottom-[58%] sm:h-[154px] sm:w-[218px] lg:hidden"
          >
            <IPadProLandscape
              activeCategory="Tất cả"
              mode="hero"
              onActivate={() => scrollToSection("work")}
            />
          </motion.div>

          {/* Grounded Bottom Glass Summary Bar (< lg) — safe clear above iOS/Android bottom chrome */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            data-surface="content"
            className="absolute inset-x-4 bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+1rem))] z-25 mx-auto grid max-w-[348px] grid-cols-3 divide-x divide-sky-950/10 rounded-2xl border border-white/90 bg-white/90 py-2.5 text-center shadow-[0_4px_14px_rgba(12,74,110,0.06)] backdrop-blur-md sm:bottom-6 sm:max-w-[460px] sm:py-3 lg:hidden"
          >
            <div className="px-2">
              <div className="text-[12.5px] font-semibold text-[#0B172A] sm:text-[14px]">Trực tiếp</div>
              <div className="mt-0.5 text-[10.5px] text-slate-600 sm:text-[12px]">UI/UX &amp; Code</div>
            </div>
            <div className="px-2">
              <div className="text-[12.5px] font-semibold text-[#0B172A] sm:text-[14px]">4 – 10 tuần</div>
              <div className="mt-0.5 text-[10.5px] text-slate-600 sm:text-[12px]">Demo mỗi tuần</div>
            </div>
            <div className="px-2">
              <div className="text-[12.5px] font-semibold text-[#0B172A] sm:text-[14px]">100% Git</div>
              <div className="mt-0.5 text-[10.5px] text-slate-600 sm:text-[12px]">Bàn giao nguồn</div>
            </div>
          </motion.div>
          {/* Calm Atmospheric Backlight behind portrait (hidden on mobile < 768px) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[4%] top-[4%] z-0 hidden justify-center md:flex"
          >
            <div
              className="h-full w-[min(92vw,920px)]"
              style={{
                opacity: 0.56,
                background:
                  "radial-gradient(ellipse 54% 56% at 50% 52%, rgba(255, 255, 255, 0.72) 0%, rgba(186, 230, 253, 0.30) 46%, rgba(224, 242, 254, 0) 76%)",
              }}
            />
          </div>

          {/* Measured invisible anchor slots: the flying iPhone 18 Pro Max & iPad Pro (DeviceChoreographyLayer) dock here */}
          <div
            aria-hidden="true"
            data-device-slot="hero-phone"
            className="pointer-events-none absolute left-0 bottom-[16%] z-20 hidden h-[364px] w-[178px] lg:block xl:bottom-[15%] xl:h-[430px] xl:w-[210px] 2xl:bottom-[14%] 2xl:h-[464px] 2xl:w-[228px]"
          />
          <div
            aria-hidden="true"
            data-device-slot="hero-tablet"
            className="pointer-events-none absolute right-0 bottom-[52%] z-20 hidden h-[214px] w-[304px] lg:block xl:bottom-[53%] xl:h-[248px] xl:w-[352px] 2xl:bottom-[52%] 2xl:h-[268px] 2xl:w-[380px]"
          />

          {/* Rock-Steady Dual-Layer Waist-Up Portrait with Curved Organic Sky Dissolve (zero hard horizontal cut) */}
          <div
            ref={portraitWrapRef}
            style={{
              maskImage:
                "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.85) 57%, rgba(0,0,0,0.44) 71%, rgba(0,0,0,0.12) 82%, transparent 90%), radial-gradient(ellipse 68% 88% at 50% 40%, #000 0%, #000 62%, rgba(0,0,0,0.72) 76%, rgba(0,0,0,0.22) 88%, transparent 98%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.85) 57%, rgba(0,0,0,0.44) 71%, rgba(0,0,0,0.12) 82%, transparent 90%), radial-gradient(ellipse 68% 88% at 50% 40%, #000 0%, #000 62%, rgba(0,0,0,0.72) 76%, rgba(0,0,0,0.22) 88%, transparent 98%)",
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
            className="relative z-10 flex w-full origin-bottom justify-center overflow-visible px-0 pt-0 pb-0 will-change-transform sm:w-auto sm:px-6 sm:pt-3"
          >
            <div
              ref={portraitHitRef}
              data-surface="content"
              onClick={handlePortraitClick}
              className="relative block w-[112vw] max-w-[520px] shrink-0 cursor-pointer select-none sm:inline-block sm:w-auto sm:max-w-none"
              style={{ contain: "layout style paint" }}
            >
              {/* BOTTOM LAYER (Image 2): Tailored Black Suit Founder */}
              <img
                ref={suitImgRef}
                src={suitSrc}
                alt="PHD Developer — Chân dung Founder trong trang phục vest đen"
                width={1200}
                height={800}
                draggable={false}
                decoding="sync"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-[5] h-full w-full select-none object-contain object-bottom will-change-[opacity]"
              />

              {/* TOP LAYER (Image 1): Cyber-Techwear Developer */}
              <img
                ref={cyberImgRef}
                src={cyberSrc}
                alt="PHD Developer — Kiến trúc sư phần mềm & Full-stack Developer"
                width={1200}
                height={800}
                draggable={false}
                fetchPriority="high"
                decoding="sync"
                className="relative z-10 block h-auto w-full select-none object-contain object-bottom will-change-[opacity] sm:h-[min(60vh,580px)] sm:w-auto sm:max-w-[90vw] lg:h-[min(64vh,675px)]"
              />

              {/* Soft neutral atmospheric horizon mist on tablet/desktop (removed on mobile so zero cream stripe) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-8%] bottom-0 z-[15] hidden h-[34%] sm:block"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 72% at 50% 98%, rgba(244, 249, 255, 0.42) 0%, rgba(240, 247, 255, 0.18) 50%, transparent 80%)",
                }}
              />

              {/* Silhouette-Clipped Optical Scan Hairline (appears ONLY during vertical click wipe, never in empty sky) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                style={{
                  maskImage: `url(${cyberSrc})`,
                  WebkitMaskImage: `url(${cyberSrc})`,
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
                  maskPosition: "bottom center",
                  WebkitMaskPosition: "bottom center",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                }}
              >
                <div
                  ref={scanBeamRef}
                  style={{
                    opacity: 0,
                    background:
                      "linear-gradient(to bottom, rgba(56,189,248,0) 0%, rgba(56,189,248,0.42) 44%, rgba(255,255,255,0.92) 50%, rgba(56,189,248,0.42) 56%, rgba(56,189,248,0) 100%)",
                  }}
                  className="absolute inset-x-0 -top-4 h-8 will-change-transform"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
