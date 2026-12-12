import type { MouseEvent as ReactMouseEvent } from "react";

/**
 * Updates cursor coordinates (`--mx`, `--my`) directly on a `.phd-surface-card`
 * DOM node with zero React re-renders so the 1.5px precision border rim
 * illuminates cleanly wherever the pointer touches the card.
 */
export function trackSurfaceEdge(e: ReactMouseEvent<HTMLElement>): void {
  if (typeof window !== "undefined" && window.__phdScrolling) return;
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  target.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
  target.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
}

/**
 * Triggers a restrained, hardware-like internal light pulse strictly inside
 * an `overflow-hidden` interactive button from the exact click coordinates.
 */
export function triggerButtonPulse(
  e: ReactMouseEvent<HTMLElement>,
  tone: "light" | "dark" | "accent" = "light",
): void {
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const size = Math.max(rect.width, rect.height) * 1.45;
  const x = e.clientX ? e.clientX - rect.left : rect.width * 0.5;
  const y = e.clientY ? e.clientY - rect.top : rect.height * 0.5;

  const pulse = document.createElement("span");
  pulse.setAttribute("aria-hidden", "true");
  pulse.style.position = "absolute";
  pulse.style.pointerEvents = "none";
  pulse.style.left = `${x - size * 0.5}px`;
  pulse.style.top = `${y - size * 0.5}px`;
  pulse.style.width = `${size}px`;
  pulse.style.height = `${size}px`;
  pulse.style.borderRadius = "9999px";
  pulse.style.background =
    tone === "dark"
      ? "rgba(11, 23, 42, 0.14)"
      : tone === "accent"
        ? "rgba(56, 189, 248, 0.24)"
        : "rgba(255, 255, 255, 0.26)";
  pulse.style.transform = "scale(0.12)";
  pulse.style.opacity = "0.9";
  pulse.style.transition =
    "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out";

  target.appendChild(pulse);
  window.requestAnimationFrame(() => {
    pulse.style.transform = "scale(1)";
    pulse.style.opacity = "0";
  });

  window.setTimeout(() => {
    pulse.remove();
  }, 460);
}
