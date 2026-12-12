"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail, Plus } from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import {
  WhatsAppIcon,
  ZaloIcon,
} from "@/components/ui/contact-channel-icons";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { cn } from "@/components/ui/cn";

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

  const emailDisplay = config.contact.email || "hello@phddeveloper.example";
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
    }, 200);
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

  const triggerStyle: CSSProperties = isHome
    ? {
        backgroundColor: "var(--sky-glass-cta-bg, #0B172A)",
        color: "var(--sky-glass-cta-ink, #FFFFFF)",
      }
    : {
        backgroundColor: "#0B172A",
        color: "#FFFFFF",
      };

  const pillStyle: CSSProperties = isHome
    ? {
        backgroundColor: "var(--sky-popover-bg, rgba(255, 255, 255, 0.92))",
        borderColor: "var(--sky-glass-border, rgba(255, 255, 255, 0.85))",
        color: "var(--sky-glass-ink, #0B172A)",
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.94)",
        borderColor: "rgba(11, 23, 42, 0.12)",
        color: "#0B172A",
      };

  if (hidden) return null;

  return (
    <div
      ref={rootRef}
      data-surface="content"
      onMouseEnter={handleContainerEnter}
      onMouseLeave={handleContainerLeave}
      className="fixed right-4 bottom-4 z-45 flex flex-col items-end gap-2 sm:right-6 sm:bottom-5"
    >
      {/* Minimalist Staggered Glass Pills — zero SaaS widget box, zero clutter */}
      <AnimatePresence>
        {open && (
          <div
            role="region"
            aria-label="Kênh liên hệ trực tiếp"
            className="flex flex-col items-end gap-1.5"
          >
            {/* 1. ZALO */}
            <motion.a
              key="pill-zalo"
              href={zaloHref}
              target={zaloHref.startsWith("http") ? "_blank" : undefined}
              rel={
                zaloHref.startsWith("http") ? "noopener noreferrer" : undefined
              }
              style={pillStyle}
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 30,
                delay: 0.06,
              }}
              className="group inline-flex h-10 items-center gap-2.5 rounded-full border px-4 text-[13px] font-medium shadow-[0_10px_28px_rgba(2,6,23,0.14)] backdrop-blur-[20px] backdrop-saturate-[170%] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1"
            >
              <ZaloIcon className="h-[15px] w-[15px] opacity-75 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-115 group-hover:-rotate-6 group-hover:text-[#0068FF] group-hover:opacity-100" />
              <span>Zalo</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-45 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </motion.a>

            {/* 2. WHATSAPP */}
            <motion.a
              key="pill-whatsapp"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              style={pillStyle}
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 30,
                delay: 0.03,
              }}
              className="group inline-flex h-10 items-center gap-2.5 rounded-full border px-4 text-[13px] font-medium shadow-[0_10px_28px_rgba(2,6,23,0.14)] backdrop-blur-[20px] backdrop-saturate-[170%] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1"
            >
              <WhatsAppIcon className="h-[15px] w-[15px] opacity-75 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-115 group-hover:rotate-6 group-hover:text-[#16A34A] group-hover:opacity-100" />
              <span>WhatsApp</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-45 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </motion.a>

            {/* 3. EMAIL + subtle inline copy action */}
            <motion.div
              key="pill-email"
              style={pillStyle}
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 30,
                delay: 0,
              }}
              className="group inline-flex h-10 items-center rounded-full border pl-4 pr-1.5 text-[13px] font-medium shadow-[0_10px_28px_rgba(2,6,23,0.14)] backdrop-blur-[20px] backdrop-saturate-[170%] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1"
            >
              <a
                href={`mailto:${emailDisplay}`}
                className="inline-flex items-center gap-2.5 pr-2.5 text-inherit"
              >
                <Mail className="h-[14.5px] w-[14.5px] opacity-75 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-115 group-hover:-translate-y-0.5 group-hover:text-[#0284C7] group-hover:opacity-100" />
                <span>Email</span>
              </a>
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-current opacity-15"
              />
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Sao chép email"
                title={copied ? "Đã sao chép" : "Sao chép địa chỉ email"}
                className="ml-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-current/[0.08]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#0284C7]" />
                ) : (
                  <Copy className="h-3 w-3 opacity-65" />
                )}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pure Editorial Trigger Pill (Liên hệ +) */}
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={
          open ? "Đóng kênh liên hệ" : "Mở kênh liên hệ Zalo, WhatsApp, Email"
        }
        style={triggerStyle}
        className="group relative inline-flex h-10.5 cursor-pointer items-center gap-2.5 overflow-hidden rounded-full px-4.5 text-[13.5px] font-medium tracking-[-0.01em] shadow-[0_12px_30px_rgba(11,23,42,0.22)] transition-[transform,box-shadow,background-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(2,132,199,0.24)] active:scale-[0.97]"
      >
        <span className="phd-sheen" aria-hidden="true" />
        <span className="relative z-10 inline-grid overflow-hidden py-[2px] -my-[2px] leading-[1.3]">
          <span className="col-start-1 row-start-1 block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[120%]">
            Liên hệ
          </span>
          <span
            aria-hidden="true"
            className="col-start-1 row-start-1 block translate-y-[120%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
          >
            Liên hệ
          </span>
        </span>
        <Plus
          aria-hidden="true"
          className={cn(
            "relative z-10 h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open ? "rotate-45" : "group-hover:rotate-90",
          )}
        />
      </button>
    </div>
  );
}
