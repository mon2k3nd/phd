"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { scrollToSection } from "@/lib/scroll-to";
import {
  IPadProLandscape,
  IPhone18ProMax,
} from "@/components/home/RealisticDevices";

/**
 * DeviceChoreographyLayer — 3-stop zero-collision scroll-linked flight engine.
 *
 * - iPhone 18 Pro Max (3 stops):
 *   1) `hero-phone` (Hero left wing, X-ray + click-through)
 *   2) `work-phone` (#work Band 1 left, direct interactive mobile app + X-ray toggle)
 *      → gracefully banks outward left & fades to 0 during Band 2 (iPad) & Band 3 (PC)
 *   3) `contact-phone` (#contact right, swoops in from right sky as live Interactive Contact App)
 *      → gracefully banks outward right & fades to 0 before #arsenal & Footer
 *
 * - iPad Pro Landscape (2 stops, zero overlap on Band 1):
 *   1) `hero-tablet` (Hero right wing, X-ray + click-through)
 *      → banks outward right & fades to 0 while Band 1 Mobile projects are in view
 *   2) `work-tablet` (#work Band 2 right, swoops in from right sky as direct interactive Web App)
 *      → banks outward right & fades to 0 before Band 3 PC
 *
 * Rides ONLY `window.__phdFrameSubs` (single master 120Hz loop, zero extra rAF loops, zero
 * per-frame React re-renders; React state updates ONLY on discrete stop-mode transitions).
 */

type SlotKey =
  | "hero-phone"
  | "work-phone"
  | "contact-phone"
  | "hero-tablet"
  | "work-tablet"
  | "contact-tablet";

type PhoneMode = "hero" | "work" | "contact";
type TabletMode = "hero" | "work" | "contact";

const PERSPECTIVE = 1750;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

function useDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => setDesktop(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return desktop;
}

export function DeviceChoreographyLayer() {
  const desktop = useDesktop();
  const [stage, setStage] = useState<{
    category: string;
    mobileProjectId: string | null;
    tabletProjectId: string | null;
  }>({
    category: "Tất cả",
    mobileProjectId: null,
    tabletProjectId: null,
  });
  const [contactStageTitle, setContactStageTitle] = useState<string>(
    "01 · Tiếp nhận & Phân tích",
  );
  const [phoneMode, setPhoneMode] = useState<PhoneMode>("hero");
  const [tabletMode, setTabletMode] = useState<TabletMode>("hero");

  const phoneOuter = useRef<HTMLDivElement>(null);
  const phoneInner = useRef<HTMLDivElement>(null);
  const tabletOuter = useRef<HTMLDivElement>(null);
  const tabletInner = useRef<HTMLDivElement>(null);

  const phoneModeRef = useRef<PhoneMode>("hero");
  const tabletModeRef = useRef<TabletMode>("hero");

  // Listen to #work stage events (category filter + band-isolated hovered card)
  useEffect(() => {
    const onWorkStage = (e: Event) => {
      const d = (
        e as CustomEvent<{
          category?: string;
          mobileProjectId?: string | null;
          tabletProjectId?: string | null;
        }>
      ).detail;
      if (!d) return;
      setStage((prev) => {
        const category = d.category ?? prev.category;
        const mobileProjectId =
          d.mobileProjectId !== undefined ? d.mobileProjectId : prev.mobileProjectId;
        const tabletProjectId =
          d.tabletProjectId !== undefined ? d.tabletProjectId : prev.tabletProjectId;
        return prev.category === category &&
          prev.mobileProjectId === mobileProjectId &&
          prev.tabletProjectId === tabletProjectId
          ? prev
          : { category, mobileProjectId, tabletProjectId };
      });
    };

    const onContactStage = (e: Event) => {
      const d = (
        e as CustomEvent<{ stepIndex?: number; stepTitle?: string }>
      ).detail;
      if (!d?.stepTitle) return;
      setContactStageTitle((prev) =>
        prev === d.stepTitle ? prev : d.stepTitle!,
      );
    };

    window.addEventListener("phd:work-stage", onWorkStage);
    window.addEventListener("phd:contact-stage", onContactStage);
    return () => {
      window.removeEventListener("phd:work-stage", onWorkStage);
      window.removeEventListener("phd:contact-stage", onContactStage);
    };
  }, []);

  useEffect(() => {
    if (!desktop) return;

    interface DocRect {
      left: number;
      docTop: number;
      width: number;
      height: number;
    }

    const slotCache = new Map<SlotKey, HTMLElement | null>();
    const docRectCache = new Map<SlotKey, DocRect | null>();

    const getSlot = (key: SlotKey): HTMLElement | null => {
      const cached = slotCache.get(key);
      if (cached && cached.isConnected) return cached;
      const el = document.querySelector<HTMLElement>(
        `[data-device-slot="${key}"]`,
      );
      slotCache.set(key, el);
      return el;
    };

    const refreshDocRects = () => {
      const scrollY = window.__phdScroll?.y ?? window.scrollY;
      const keys: SlotKey[] = [
        "hero-phone",
        "work-phone",
        "hero-tablet",
        "work-tablet",
        "contact-tablet",
      ];
      for (const key of keys) {
        const el = getSlot(key);
        if (!el) {
          docRectCache.set(key, null);
          continue;
        }
        const r = el.getBoundingClientRect();
        docRectCache.set(key, {
          left: r.left,
          docTop: r.top + scrollY,
          width: r.width,
          height: r.height,
        });
      }
    };

    const getViewportRect = (key: SlotKey, scrollY: number) => {
      const d = docRectCache.get(key);
      if (!d || d.width < 8) return null;
      const top = d.docTop - scrollY;
      return {
        left: d.left,
        top,
        bottom: top + d.height,
        width: d.width,
        height: d.height,
      };
    };

    refreshDocRects();
    const ro = new ResizeObserver(refreshDocRects);
    ro.observe(document.body);
    window.addEventListener("resize", refreshDocRects, { passive: true });

    interface Runtime {
      outer: HTMLDivElement | null;
      inner: HTMLDivElement | null;
      sv: number;
      key: string;
      baseW: number;
      baseH: number;
      visible: boolean;
    }

    const mk = (
      outer: HTMLDivElement | null,
      inner: HTMLDivElement | null,
    ): Runtime => ({
      outer,
      inner,
      sv: 0,
      key: "",
      baseW: 0,
      baseH: 0,
      visible: false,
    });

    const phoneRt = mk(phoneOuter.current, phoneInner.current);
    const tabletRt = mk(tabletOuter.current, tabletInner.current);

    const hide = (rt: Runtime) => {
      if (!rt.outer || !rt.visible) return;
      rt.visible = false;
      rt.key = "";
      rt.outer.style.opacity = "0";
      rt.outer.style.pointerEvents = "none";
      rt.outer.style.visibility = "hidden";
    };

    const ensureSize = (rt: Runtime, w: number, h: number) => {
      if (!rt.outer) return;
      if (Math.abs(rt.baseW - w) > 0.5 || Math.abs(rt.baseH - h) > 0.5) {
        rt.baseW = w;
        rt.baseH = h;
        rt.outer.style.width = `${w}px`;
        rt.outer.style.height = `${h}px`;
      }
    };

    const commitPose = (
      rt: Runtime,
      x: number,
      yy: number,
      s: number,
      rx: number,
      ry: number,
      rz: number,
      opacity: number,
      interactive = true,
    ) => {
      if (!rt.outer || !rt.inner) return;
      const live = opacity > 0.04;
      const flat =
        Math.abs(rx) < 0.08 && Math.abs(ry) < 0.08 && Math.abs(rz) < 0.08;
      const unitScale = Math.abs(s - 1) < 0.004;
      const snapCoord = unitScale || flat;
      const drawX = snapCoord ? Math.round(x) : Number(x.toFixed(2));
      const drawY = snapCoord ? Math.round(yy) : Number(yy.toFixed(2));
      const key = `${drawX}|${drawY}|${unitScale ? 1 : s.toFixed(4)}|${flat ? 0 : rx.toFixed(2)}|${flat ? 0 : ry.toFixed(2)}|${flat ? 0 : rz.toFixed(2)}|${opacity.toFixed(3)}|${rt.baseW.toFixed(1)}|${interactive ? 1 : 0}`;
      if (key === rt.key) return;
      rt.key = key;

      rt.outer.style.transform = unitScale
        ? `translate3d(${Math.round(x)}px, ${Math.round(yy)}px, 0)`
        : `translate3d(${drawX}px, ${drawY}px, 0) scale(${s.toFixed(5)})`;
      rt.outer.style.opacity = opacity.toFixed(3);
      rt.outer.style.visibility = live ? "visible" : "hidden";
      rt.outer.style.pointerEvents = live && interactive ? "auto" : "none";
      rt.visible = true;
      // Dropping to flat removes 3D texture filtering blur so docked UI text/icons render crystal-clear
      rt.inner.style.transformStyle = flat ? "flat" : "preserve-3d";
      rt.inner.style.transform = flat
        ? "none"
        : `perspective(${PERSPECTIVE}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    };

    const syncPhoneMode = (next: PhoneMode) => {
      if (phoneModeRef.current !== next) {
        phoneModeRef.current = next;
        setPhoneMode(next);
      }
    };

    const syncTabletMode = (next: TabletMode) => {
      if (tabletModeRef.current !== next) {
        tabletModeRef.current = next;
        setTabletMode(next);
      }
    };

    const frame = () => {
      if (window.innerWidth < 1024) {
        hide(phoneRt);
        hide(tabletRt);
        return;
      }

      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const kin = window.__phdScroll;
      const y = kin ? kin.y : window.scrollY;
      const vel = kin ? kin.velocity : 0;

      /* ══════════════════ 1. iPhone Pro Max (2 Stops: Hero → Work → 3D Off-Left Exit, ZERO Ghost Fade) ══════════════════ */
      if (phoneRt.outer && phoneRt.inner) {
        const hr = getViewportRect("hero-phone", y);
        const wr = getViewportRect("work-phone", y);

        const validHero = !!hr;
        const validWork = !!wr;

        phoneRt.sv += (vel - phoneRt.sv) * 0.14;

        if (validHero && validWork && hr && wr) {
          ensureSize(phoneRt, wr.width, wr.height);

          const workDoc = wr.top + y;
          const dockTop = Math.max(96, (vh - wr.height) / 2);
          const span = Math.max(1, workDoc - dockTop - 8);
          const raw = y <= 8 ? 0 : (y - 8) / span;
          const t = smootherstep(raw);
          const arc = Math.sin(t * Math.PI);

          if (t > 0.72) syncPhoneMode("work");
          else if (t < 0.65) syncPhoneMode("hero");

          // Smooth 3D bank-out completely past the left viewport edge (opacity stays 1!)
          const exitRaw = (vh * 0.18 - wr.bottom) / Math.max(1, vh * 0.36);
          const u = smootherstep(exitRaw);

          if (u >= 0.995) {
            hide(phoneRt);
          } else {
            const left = lerp(hr.left, wr.left, t);
            const top = lerp(hr.top, wr.top, t);
            const w = lerp(hr.width, wr.width, t);
            const exitDist = wr.left + wr.width + 160;
            const s = (w / wr.width) * (1 - 0.14 * u);

            const x = left - (arc * 125 + u * exitDist);
            const yy = top - arc * 24 - u * 110;

            const travel = clamp(arc + u, 0, 1);
            const ry = lerp(10, 0, t) - (arc * 15 + u * 44);
            const rx = lerp(4, 0, t) - arc * 8 + u * 12 + phoneRt.sv * 4.5 * travel;
            const rz = -(arc * 5.5 + u * 16) + phoneRt.sv * 2.0 * travel;

            commitPose(phoneRt, x, yy, s, rx, ry, rz, 1, t < 0.72 && u < 0.05);
          }
        } else if (validHero && hr) {
          syncPhoneMode("hero");
          ensureSize(phoneRt, hr.width, hr.height);

          const heroExit =
            y <= 8 ? 0 : smootherstep((y - 8) / Math.max(1, vh * 0.42));

          if (heroExit >= 0.995) {
            hide(phoneRt);
          } else {
            const exitDist = hr.left + hr.width + 160;
            const x = hr.left - heroExit * exitDist;
            const yy = hr.top - heroExit * vh * 0.16;
            const s = 1 - heroExit * 0.14;
            const ry = 10 - heroExit * 38;
            const rx = 4 + heroExit * 10 + phoneRt.sv * 4 * heroExit;
            const rz = -heroExit * 14;

            commitPose(phoneRt, x, yy, s, rx, ry, rz, 1, heroExit < 0.05);
          }
        } else {
          hide(phoneRt);
        }
      }

      /* ═══════════════ 2. ONE Continuous iPad Pro M4 (Hero → Work → Contact → 3D Off-Top/Right Exit, ZERO Ghost Fade) ═══════════════ */
      if (tabletRt.outer && tabletRt.inner) {
        const hr = getViewportRect("hero-tablet", y);
        const wr = getViewportRect("work-tablet", y);
        const cr = getViewportRect("contact-tablet", y);

        const validHero = !!hr;
        const validWork = !!wr;
        const validContact = !!cr;

        tabletRt.sv += (vel - tabletRt.sv) * 0.14;

        const wrExitRaw = wr
          ? (vh * 0.18 - wr.bottom) / Math.max(1, vh * 0.36)
          : 1;
        const wExit = validWork ? smootherstep(wrExitRaw) : 1;

        const contactActive =
          validContact &&
          cr.top < vh * 1.24 &&
          (!validWork || wExit >= 0.96 || wr.bottom < -40);

        const workActive =
          validWork &&
          y > 8 &&
          wr.top < vh * 1.18 &&
          !contactActive;

        if (contactActive && cr) {
          syncTabletMode("contact");
          ensureSize(tabletRt, cr.width, cr.height);

          const cT = smootherstep((vh * 1.24 - cr.top) / Math.max(1, vh * 0.68));
          const cExit = smootherstep((vh * 0.16 - cr.bottom) / Math.max(1, vh * 0.42));

          if (cExit >= 0.995) {
            hide(tabletRt);
          } else {
            // Sweeps smoothly down from the right sky (where Work exited) into giant centered Contact slot, then banks smoothly out up-right before Footer
            const enterDistX = Math.max(260, vw - cr.left + 140);
            const exitDistX = Math.max(180, (vw - cr.left) * 0.48 + 140);
            const exitDistY = cr.top + cr.height + 160;

            const x = cr.left + (1 - cT) * enterDistX + cExit * exitDistX;
            const yy = cr.top - (1 - cT) * vh * 0.24 - cExit * exitDistY;
            const s = lerp(0.7, 1, cT) - cExit * 0.16;

            const inFlight = clamp((1 - cT) * 1.15 + cExit * 1.2, 0, 1);
            const ry = (1 - cT) * -40 - cExit * 34;
            const rx = (1 - cT) * 14 + cExit * 16 + tabletRt.sv * 3 * inFlight;
            const rz = (1 - cT) * 10 + cExit * 12 - tabletRt.sv * 1.4 * inFlight;

            commitPose(tabletRt, x, yy, s, rx, ry, rz, 1, cT > 0.85 && cExit < 0.08);
          }
        } else if (workActive && wr) {
          syncTabletMode("work");
          ensureSize(tabletRt, wr.width, wr.height);

          const wT = smootherstep((vh * 1.18 - wr.top) / Math.max(1, vh * 0.58));

          if (wExit >= 0.995) {
            hide(tabletRt);
          } else {
            const offRightX = Math.max(220, vw - wr.left + 160);
            const x = wr.left + (1 - wT) * offRightX + wExit * offRightX;
            const yy = wr.top + (1 - wT) * 70 - wExit * vh * 0.18;
            const s = 1 - (1 - wT) * 0.14 - wExit * 0.14;

            const inFlight = clamp((1 - wT) * 1.15 + wExit * 1.2, 0, 1);
            const ry = (1 - wT) * -42 - wExit * 44;
            const rx = (1 - wT) * 12 + wExit * 14 + tabletRt.sv * 3.5 * inFlight;
            const rz = (1 - wT) * 10 + wExit * 14 - tabletRt.sv * 1.8 * inFlight;

            commitPose(tabletRt, x, yy, s, rx, ry, rz, 1, wT > 0.85 && wExit < 0.08);
          }
        } else if (validHero && hr) {
          syncTabletMode("hero");
          ensureSize(tabletRt, hr.width, hr.height);

          const heroExit =
            y <= 8 ? 0 : smootherstep((y - 8) / Math.max(1, vh * 0.42));

          if (heroExit >= 0.995) {
            hide(tabletRt);
          } else {
            const exitDist = Math.max(200, vw - hr.left + 160);
            const x = hr.left + heroExit * exitDist;
            const yy = hr.top - heroExit * vh * 0.16;
            const s = 1 - heroExit * 0.14;
            const ry = -10 - heroExit * 38;
            const rx = 4 + heroExit * 12 + tabletRt.sv * 4 * heroExit;
            const rz = heroExit * 14 - tabletRt.sv * 2 * heroExit;

            commitPose(tabletRt, x, yy, s, rx, ry, rz, 1, heroExit < 0.05);
          }
        } else {
          hide(tabletRt);
        }
      }
    };

    // Subscribe to the single master loop (retry until SmoothScrollProvider creates it).
    let attached = false;
    let waitRaf = 0;
    const attach = () => {
      if (window.__phdFrameSubs) {
        window.__phdFrameSubs.add(frame);
        attached = true;
        return;
      }
      waitRaf = window.requestAnimationFrame(attach);
    };
    attach();
    frame();

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", refreshDocRects);
      window.cancelAnimationFrame(waitRaf);
      if (attached) window.__phdFrameSubs?.delete(frame);
    };
  }, [desktop]);

  const openWorkFromHero = () => {
    scrollToSection("work");
  };

  if (!desktop) return null;

  const base: CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    opacity: 0,
    visibility: "hidden",
    pointerEvents: "none",
    transformOrigin: "0 0",
  };
  const innerStyle: CSSProperties = {
    width: "100%",
    height: "100%",
  };

  return (
    <div
      aria-hidden="false"
      className="pointer-events-none fixed inset-0 z-[22] hidden lg:block"
      data-device-choreography
    >
      <div ref={phoneOuter} style={base}>
        <div ref={phoneInner} style={innerStyle}>
          <IPhone18ProMax
            activeCategory={stage.category}
            activeProjectId={stage.mobileProjectId}
            mode={phoneMode}
            contactStageTitle={contactStageTitle}
            onActivate={phoneMode === "hero" ? openWorkFromHero : undefined}
          />
        </div>
      </div>
      <div ref={tabletOuter} style={base}>
        <div ref={tabletInner} style={innerStyle}>
          <IPadProLandscape
            activeCategory={stage.category}
            activeProjectId={stage.tabletProjectId}
            mode={tabletMode}
            onActivate={tabletMode === "hero" ? openWorkFromHero : undefined}
          />
        </div>
      </div>
    </div>
  );
}
