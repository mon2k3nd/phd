"use client";

import type { CSSProperties } from "react";
import { motion } from "motion/react";

/**
 * Geometric PHD Developer monogram (pure vector planes).
 */
export function ArchitecturalMark({
  accentColor,
  size = 19,
}: {
  accentColor: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3 3.25H10.8C13.85 3.25 16 5.1 16 7.85C16 10.6 13.85 12.45 10.8 12.45H6.2V16.75H3V3.25ZM6.2 6.1V9.6H10.45C11.85 9.6 12.75 8.9 12.75 7.85C12.75 6.8 11.85 6.1 10.45 6.1H6.2Z"
        fill="currentColor"
      />
      <path
        d="M11.15 13.95H16.85L15.1 16.75H9.4L11.15 13.95Z"
        style={{ fill: accentColor }}
        className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1.8px]"
      />
    </svg>
  );
}

/**
 * Shared gliding hover highlight & active underline for header navigation links.
 * Uses unclipped typography so Vietnamese diacritics and sky legibility shadows never clip.
 */
export function HeaderNavLinkContent({
  label,
  active,
  hovered,
  isDock,
  hoverLayoutId,
  activeLayoutId,
  accentColor,
}: {
  label: string;
  active: boolean;
  hovered: boolean;
  isDock: boolean;
  hoverLayoutId: string;
  activeLayoutId: string;
  accentColor: string;
}) {
  const hoverPillStyle: CSSProperties = isDock
    ? {
        backgroundColor:
          "color-mix(in oklab, var(--sky-glass-ink, #0B172A) 8%, transparent)",
      }
    : {
        backgroundColor: "var(--sky-glass-hover, rgba(255, 255, 255, 0.52))",
      };

  return (
    <>
      {hovered && (
        <motion.span
          layoutId={hoverLayoutId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            type: "spring",
            stiffness: 520,
            damping: 38,
            mass: 0.6,
          }}
          style={hoverPillStyle}
          className="pointer-events-none absolute inset-0 rounded-full"
        />
      )}

      <span className="relative z-10">{label}</span>

      {active && (
        <motion.span
          layoutId={activeLayoutId}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 34,
          }}
          style={{ backgroundColor: accentColor }}
          className="pointer-events-none absolute inset-x-3 bottom-1 z-10 h-[2px] rounded-full"
        />
      )}
    </>
  );
}
