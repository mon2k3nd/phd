"use client";

import type { CSSProperties } from "react";
import { motion } from "motion/react";

/**
 * Official geometric PHD Developer monogram (P + negative-space H + D),
 * using the tight 418x400 viewBox for crisp optical sizing beside wordmarks.
 */
export function ArchitecturalMark({
  accentColor,
  size = 26,
}: {
  accentColor: string;
  size?: number;
}) {
  const width = Math.round(size * (418 / 400));

  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 418 400"
      fill="none"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <path
        d="M153.25 90H197.25L171.95 182H239.95L290 0H334L239.4 344H195.4L230.05 218H162.05L112 400H68Z"
        style={{ fill: accentColor }}
        className="opacity-0 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-90"
      />
      <path
        d="M110 0H290L239.95 182H171.95L197.25 90H153.25L68 400H0Z"
        fill="currentColor"
      />
      <path
        d="M112 400L162.05 218H230.05L195.4 344H239.4L330.15 14C387 43 418 117 418 200C418 310 348 400 248 400Z"
        fill="currentColor"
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
