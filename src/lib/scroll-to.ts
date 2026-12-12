type PhdLenis = {
  scrollTo: (
    target: string | HTMLElement | number,
    opts?: Record<string, unknown>,
  ) => void;
};

type WindowWithLenis = Window & {
  __phdLenis?: PhdLenis;
};

export function scrollToSection(id: string): void {
  if (typeof window === "undefined") return;

  const cleanId = id.replace(/^#/, "");
  if (!cleanId) return;

  const targetSelector = `#${cleanId}`;
  const lenis = (window as WindowWithLenis).__phdLenis;

  if (lenis && typeof lenis.scrollTo === "function") {
    lenis.scrollTo(targetSelector, {
      offset: -72,
      duration: 1.25,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    const el = document.getElementById(cleanId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  try {
    window.history.replaceState(null, "", targetSelector);
  } catch {
    // Ignore history state restrictions
  }
}
