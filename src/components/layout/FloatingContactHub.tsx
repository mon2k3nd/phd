"use client";

import { ArrowUpRight, MessageSquare } from "lucide-react";
import { scrollToSection } from "@/lib/scroll-to";

interface FloatingContactHubProps {
  isHome: boolean;
  hidden?: boolean;
}

export function FloatingContactHub({
  isHome,
  hidden = false,
}: FloatingContactHubProps) {
  if (hidden) return null;

  const pillStyle = {
    backgroundColor: isHome ? "var(--sky-glass-cta-bg)" : "#0B172A",
    borderColor: isHome
      ? "var(--sky-glass-border)"
      : "rgba(255, 255, 255, 0.25)",
    color: isHome ? "var(--sky-glass-cta-ink)" : "#FFFFFF",
  };

  const pillClassName =
    "group inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border pl-2.5 pr-4 text-[13.5px] font-semibold shadow-[0_14px_34px_rgba(2,6,23,0.28)] transition-[transform,background-color,color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.97]";

  const content = (
    <>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0284C7] text-white shadow-[0_2px_10px_rgba(2,132,199,0.45)]">
        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span>Liên hệ</span>
      <ArrowUpRight
        className="h-3.5 w-3.5 opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
        aria-hidden="true"
      />
    </>
  );

  return (
    <div
      data-surface="content"
      className="fixed right-4 bottom-4 z-45 hidden sm:right-6 sm:bottom-6 md:block"
    >
      {isHome ? (
        <button
          type="button"
          onClick={() => scrollToSection("contact-form")}
          aria-label="Liên hệ hợp tác"
          style={pillStyle}
          className={pillClassName}
        >
          {content}
        </button>
      ) : (
        <a
          href="/#contact"
          aria-label="Liên hệ hợp tác"
          style={pillStyle}
          className={pillClassName}
        >
          {content}
        </a>
      )}
    </div>
  );
}
