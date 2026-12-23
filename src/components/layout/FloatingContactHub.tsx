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
    "group inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border pl-2 pr-3.5 text-[12.5px] font-semibold shadow-[0_10px_28px_rgba(2,6,23,0.22)] transition-[transform,background-color,color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.97] sm:h-11 sm:gap-2.5 sm:pl-2.5 sm:pr-4 sm:text-[13.5px]";

  const content = (
    <>
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0284C7] text-white shadow-[0_2px_10px_rgba(2,132,199,0.45)] sm:h-7 sm:w-7">
        <MessageSquare className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
      </span>
      <span>Liên hệ</span>
      <ArrowUpRight
        className="h-3 w-3 opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 sm:h-3.5 sm:w-3.5"
        aria-hidden="true"
      />
    </>
  );

  return (
    <div
      data-surface="content"
      className="fixed right-6 bottom-6 z-45 hidden md:block"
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
