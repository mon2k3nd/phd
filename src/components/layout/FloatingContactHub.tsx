"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail, MessageSquareText, Plus } from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import {
  WhatsAppIcon,
  ZaloIcon,
} from "@/components/ui/contact-channel-icons";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { scrollToSection } from "@/lib/scroll-to";

interface FloatingContactHubProps {
  isHome: boolean;
  hidden?: boolean;
}

export function FloatingContactHub({
  isHome,
  hidden = false,
}: FloatingContactHubProps) {
  const { config } = useSiteConfig();

  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [copied, setCopied] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const emailDisplay = config.contact.email || "mon2k3nd@gmail.com";
  const zaloHref = config.contact.zaloUrl || "https://zalo.me/phddeveloper";
  const whatsappHref =
    config.contact.whatsappUrl || "https://wa.me/84909000000";

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setPinned(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const handleContainerEnter = useCallback(() => {
    if (window.__phdScrolling) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    clearTimers();
    openTimerRef.current = window.setTimeout(() => {
      setOpen(true);
    }, 40);
  }, [clearTimers]);

  const handleContainerLeave = useCallback(() => {
    clearTimers();
    if (pinned) return;
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 220);
  }, [clearTimers, pinned]);

  const handleTriggerClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      triggerButtonPulse(e, "light");
      clearTimers();
      setOpen((prev) => {
        const next = !prev;
        setPinned(next);
        return next;
      });
    },
    [clearTimers],
  );

  const handleCopyEmail = useCallback(
    async (e: MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(emailDisplay);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        window.location.href = `mailto:${emailDisplay}`;
      }
    },
    [emailDisplay],
  );

  const handleGoToForm = useCallback(() => {
    setOpen(false);
    setPinned(false);
    if (isHome) {
      const formEl = document.getElementById("contact-form");
      if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      scrollToSection("contact");
    } else {
      window.location.href = "/#contact-form";
    }
  }, [isHome]);

  if (hidden) return null;

  return (
    <div
      ref={rootRef}
      data-surface="content"
      onMouseEnter={handleContainerEnter}
      onMouseLeave={handleContainerLeave}
      className="fixed right-4 bottom-4 z-45 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            role="region"
            aria-label="Kênh liên hệ trực tiếp"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="flex w-[256px] flex-col gap-1.5 rounded-[22px] border border-sky-950/12 bg-white/96 p-2 text-[#0B172A] shadow-[0_24px_54px_rgba(2,6,23,0.22)]"
          >
            <button
              type="button"
              onClick={handleGoToForm}
              className="group flex w-full cursor-pointer items-center justify-between rounded-[14px] bg-[#0B172A] px-3.5 py-2.5 text-left text-[13px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
            >
              <span className="inline-flex items-center gap-2.5">
                <MessageSquareText className="h-4 w-4 text-sky-300" />
                <span>Gửi form dự án</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <div className="flex items-center justify-between rounded-[14px] border border-sky-950/[0.08] bg-slate-50/90 px-3.5 py-2 text-[12.5px]">
              <a
                href={`mailto:${emailDisplay}`}
                className="inline-flex min-w-0 items-center gap-2 font-medium text-[#0B172A] hover:text-[#0284C7]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                <span className="truncate font-mono text-[11.5px]">
                  {emailDisplay}
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Sao chép email"
                className="ml-1.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-sky-100 hover:text-[#0284C7]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={zaloHref}
                target={zaloHref.startsWith("http") ? "_blank" : undefined}
                rel={
                  zaloHref.startsWith("http") ? "noopener noreferrer" : undefined
                }
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[12px] border border-sky-950/[0.08] bg-white text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:border-[#0068FF]/40 hover:bg-sky-50"
              >
                <ZaloIcon className="h-3.5 w-3.5 text-[#0068FF]" />
                <span>Zalo</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[12px] border border-sky-950/[0.08] bg-white text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:border-[#16A34A]/40 hover:bg-emerald-50"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 text-[#16A34A]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern Floating Pill Trigger */}
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-expanded={open}
        aria-label={open ? "Đóng menu liên hệ" : "Mở kênh liên hệ nhanh"}
        className="group inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/25 bg-[#0B172A] pl-4 pr-1.5 text-[13.5px] font-semibold text-white shadow-[0_14px_34px_rgba(2,6,23,0.28)] transition-[transform,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[#0F2342] active:scale-[0.97]"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
        <span>Liên hệ</span>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/14 transition-colors group-hover:bg-[#0284C7]">
          <Plus
            className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "rotate-45" : "rotate-0"
            }`}
          />
        </span>
      </button>
    </div>
  );
}
