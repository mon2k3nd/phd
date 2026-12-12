"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export interface PhdScrollKinematics {
  y: number;
  progress: number;
  velocity: number;
  speed: number;
}

declare global {
  interface Window {
    __phdScroll?: PhdScrollKinematics;
    __phdLenis?: Lenis;
    __phdFrameSubs?: Set<(now: number) => void>;
    __phdScrolling?: boolean;
  }
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

const SCROLL_OFFSET = -72;

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const lenis = new Lenis({
      // 120Hz/144Hz liquid-smooth exponential damping (frame-rate independent via Lenis 1.3 damp())
      lerp: 0.13,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.4,
      syncTouch: false,
      autoRaf: false,
      respectReducedMotion: false,
      stopInertiaOnNavigate: true,
      prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
    });

    lenisRef.current = lenis;
    window.__phdLenis = lenis;
    if (!window.__phdFrameSubs) {
      window.__phdFrameSubs = new Set();
    }

    const kinematics: PhdScrollKinematics = {
      y: window.scrollY || 0,
      progress: 0,
      velocity: 0,
      speed: 0,
    };
    window.__phdScroll = kinematics;

    // Unified single master 120Hz rAF: Lenis advances scroll FIRST, then all visual subscribers
    // (WebGL sky, Hero exit, header progress hairline) render in the EXACT SAME VSync frame with zero lag!
    let rafId = 0;
    let scrollingFlag = false;
    let lastActiveScrollMs = 0;

    const raf = (time: number) => {
      lenis.raf(time);

      const y = lenis.scroll || 0;
      const limit = lenis.limit > 1 ? lenis.limit : 1;
      const rawVel = Number.isFinite(lenis.velocity) ? lenis.velocity : 0;
      const vel = clamp(rawVel / 42, -1, 1);
      kinematics.y = y;
      kinematics.progress = clamp(y / limit, 0, 1);
      kinematics.velocity = vel;
      kinematics.speed = Math.min(1, Math.abs(vel));

      // Guard expensive hover React re-renders & portrait masks while fast-scrolling at 120Hz (never blocks clicks!)
      const isMovingFast = Math.abs(rawVel) > 1.25;
      if (isMovingFast) {
        lastActiveScrollMs = time;
        if (!scrollingFlag) {
          scrollingFlag = true;
          window.__phdScrolling = true;
          document.documentElement.classList.add("phd-scrolling");
        }
      } else if (scrollingFlag && time - lastActiveScrollMs > 80) {
        scrollingFlag = false;
        window.__phdScrolling = false;
        document.documentElement.classList.remove("phd-scrolling");
      }

      const subs = window.__phdFrameSubs;
      if (subs && subs.size > 0) {
        subs.forEach((fn) => fn(time));
      }

      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        lenis.stop();
      } else {
        lenis.start();
        rafId = window.requestAnimationFrame(raf);
      }
    };

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!target) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el, {
        offset: SCROLL_OFFSET,
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    };

    // If URL has a hash on mount, smooth-scroll to that element once layout settles
    let hashTimer = 0;
    if (window.location.hash && window.location.hash.length > 1) {
      const hash = window.location.hash;
      hashTimer = window.setTimeout(() => {
        const el = document.querySelector<HTMLElement>(hash);
        if (el) {
          lenis.scrollTo(el, {
            offset: SCROLL_OFFSET,
            duration: 1.0,
            easing: (t) => 1 - Math.pow(1 - t, 4),
          });
        }
      }, 60);
    }

    // Immediately arm scroll-hover guard on the very first wheel tick (frame 0) — passive, zero scroll blocking!
    const onWheelSignal = () => {
      lastActiveScrollMs = performance.now();
      if (!scrollingFlag) {
        scrollingFlag = true;
        window.__phdScrolling = true;
        document.documentElement.classList.add("phd-scrolling");
      }
    };

    window.addEventListener("wheel", onWheelSignal, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("click", onAnchorClick);

    return () => {
      window.clearTimeout(hashTimer);
      window.removeEventListener("wheel", onWheelSignal);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("click", onAnchorClick);
      window.cancelAnimationFrame(rafId);
      window.__phdScrolling = false;
      document.documentElement.classList.remove("phd-scrolling");
      if (window.__phdLenis === lenis) {
        delete window.__phdLenis;
      }
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Re-sync Lenis bounds and honor hash targets when Next.js route changes
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const frame = window.requestAnimationFrame(() => {
      lenis.resize();
      if (window.location.hash && window.location.hash.length > 1) {
        const el = document.querySelector<HTMLElement>(window.location.hash);
        if (el) {
          lenis.scrollTo(el, {
            offset: SCROLL_OFFSET,
            duration: 1.1,
            easing: (t) => 1 - Math.pow(1 - t, 4),
          });
        }
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return <>{children}</>;
}
