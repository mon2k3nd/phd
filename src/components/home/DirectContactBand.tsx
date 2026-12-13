"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowUpRight,
  Calculator,
  Check,
  Code2,
  Compass,
  Copy,
  FileSearch,
  RefreshCw,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import {
  WhatsAppIcon,
  ZaloIcon,
} from "@/components/ui/contact-channel-icons";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { cn } from "@/components/ui/cn";

interface SdlcStage {
  readonly step: string;
  readonly short: string;
  readonly title: string;
  readonly deliverable: string;
}

const STAGE_ICONS = [
  FileSearch,
  Calculator,
  Compass,
  Code2,
  ShieldCheck,
  Rocket,
  RefreshCw,
] as const;

const DEFAULT_STAGES: readonly SdlcStage[] = [
  {
    step: "01",
    short: "Phân tích",
    title: "Phân tích yêu cầu",
    deliverable: "Tài liệu đặc tả SRS & danh sách tính năng",
  },
  {
    step: "02",
    short: "Báo giá",
    title: "Kế hoạch & Báo giá",
    deliverable: "Timeline triển khai & báo giá minh bạch",
  },
  {
    step: "03",
    short: "Thiết kế",
    title: "Thiết kế UI/UX",
    deliverable: "Bản vẽ giao diện & kiến trúc hệ thống",
  },
  {
    step: "04",
    short: "Phát triển",
    title: "Phát triển sản phẩm",
    deliverable: "Các bản build hoàn chỉnh theo từng Sprint",
  },
  {
    step: "05",
    short: "Kiểm thử",
    title: "Kiểm thử & UAT",
    deliverable: "Báo cáo QA & nghiệm thu thực tế",
  },
  {
    step: "06",
    short: "Triển khai",
    title: "Triển khai & Bàn giao",
    deliverable: "Hệ thống chạy Production & mã nguồn",
  },
  {
    step: "07",
    short: "Bảo trì",
    title: "Bảo trì & Nâng cấp",
    deliverable: "Vận hành ổn định theo SLA dài hạn",
  },
];

const AUTO_CYCLE_MS = 5200;

export function DirectContactBand() {
  const { config } = useSiteConfig();
  const stages: readonly SdlcStage[] =
    config.sdlcStages && config.sdlcStages.length > 0
      ? config.sdlcStages.map((s, i) => ({
          step: s.step,
          short: DEFAULT_STAGES[i]?.short ?? s.short,
          title: s.title,
          deliverable: s.output,
        }))
      : DEFAULT_STAGES;

  const [activeStep, setActiveStep] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const safeStep = Math.min(activeStep, stages.length - 1);
  const currentStage = stages[safeStep] ?? stages[0]!;

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("phd:contact-stage", {
        detail: {
          stepIndex: safeStep,
          stepTitle: `${currentStage.step} · ${currentStage.short}`,
        },
      }),
    );
  }, [safeStep, currentStage.step, currentStage.short]);

  useEffect(() => {
    if (hoverPaused) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % stages.length);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [hoverPaused, stages.length]);

  const emailDisplay = config.contact.email || "hello@phddeveloper.vn";
  const zaloHref = config.contact.zaloUrl || `mailto:${emailDisplay}`;
  const whatsappHref =
    config.contact.whatsappUrl || "https://wa.me/84900000000";

  const handleQuickInquiry = useCallback(() => {
    const contactSlot = document.querySelector<HTMLElement>(
      '[data-device-slot="contact-phone"]',
    );
    if (contactSlot) {
      contactSlot.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const input = document.querySelector<HTMLInputElement>(
      '[data-device="iphone-18-pro-max"][data-device-mode="contact"] input[type="text"]',
    );
    if (input) {
      input.focus({ preventScroll: true });
    }
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${emailDisplay}`;
    }
  };

  return (
    <MotionConfig reducedMotion="never">
      <section
        id="contact"
        data-scene="contact"
        aria-labelledby="contact-heading"
        style={{ contain: "layout style" }}
        className="relative flex min-h-screen flex-col justify-center bg-transparent py-24 sm:py-32 lg:py-36"
      >
        <span id="lien-he" aria-hidden="true" className="sr-only" />

        <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14 xl:px-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 xl:gap-14">
            {/* LEFT (7-8 cols): Horizontal Wire + 7 Hanging Cards */}
            <div className="flex flex-col gap-7 lg:col-span-7 xl:col-span-8">
              <div data-surface="content">
                <h2
                  id="contact-heading"
                  className="text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.72)] sm:text-5xl xl:text-[52px]"
                >
                  Quy trình &amp; Liên hệ.
                </h2>
              </div>

              {/* Horizontal Wire + 7 Hanging Cards Stage */}
              <div
                data-surface="content"
                onMouseEnter={() => setHoverPaused(true)}
                onMouseLeave={() => setHoverPaused(false)}
                className="relative pt-2"
              >
                {/* Taut Horizontal Rail Wire */}
                <div
                  aria-hidden="true"
                  className="relative hidden h-[2px] w-full bg-gradient-to-r from-[#0B172A]/15 via-[#0B172A]/55 to-[#0B172A]/15 sm:block"
                >
                  <span className="absolute -top-[3px] left-0 h-2 w-2 rounded-full bg-[#0B172A]/55" />
                  <span className="absolute -top-[3px] right-0 h-2 w-2 rounded-full bg-[#0B172A]/55" />
                </div>

                {/* 7 Hanging Cards suspended from the wire */}
                <div
                  role="tablist"
                  aria-label="7 giai đoạn quy trình làm việc"
                  className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-7 lg:gap-2.5 xl:gap-3"
                >
                  {stages.map((stage, idx) => {
                    const isActive = idx === safeStep;
                    const Icon = STAGE_ICONS[idx % STAGE_ICONS.length]!;
                    const restTilt = (idx % 2 === 0 ? -1 : 1) * 0.8;

                    return (
                      <div
                        key={stage.step}
                        className="flex flex-col items-center"
                      >
                        {/* Pin + Vertical String */}
                        <div
                          aria-hidden="true"
                          className="hidden flex-col items-center sm:flex"
                        >
                          <span
                            className={cn(
                              "-mt-[5px] h-2.5 w-2.5 rounded-full border-2 border-white shadow-xs transition-colors duration-300",
                              isActive ? "bg-[#0284C7]" : "bg-[#0B172A]/60",
                            )}
                          />
                          <span
                            className={cn(
                              "w-[1.5px] transition-all duration-300",
                              isActive
                                ? "h-6 bg-[#0284C7]"
                                : idx % 2 === 0
                                  ? "h-4 bg-[#0B172A]/30"
                                  : "h-5 bg-[#0B172A]/30",
                            )}
                          />
                        </div>

                        {/* Swinging Hanging Card */}
                        <motion.button
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveStep(idx)}
                          onMouseEnter={() => setActiveStep(idx)}
                          style={{ transformOrigin: "top center" }}
                          initial={false}
                          animate={{
                            rotate: isActive ? 0 : restTilt,
                            y: isActive ? -3 : 0,
                            scale: isActive ? 1.03 : 1,
                          }}
                          whileHover={{
                            rotate: idx % 2 === 0 ? -3.2 : 3.2,
                            y: 3,
                            scale: 1.04,
                          }}
                          whileTap={{ scale: 0.97 }}
                          transition={{
                            type: "spring",
                            stiffness: 320,
                            damping: 18,
                          }}
                          className={cn(
                            "group relative flex w-full cursor-pointer flex-col items-center justify-between rounded-[18px] border px-2.5 py-4 text-center transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]",
                            isActive
                              ? "border-[#0B172A] bg-[#0B172A] text-white shadow-[0_18px_38px_rgba(11,23,42,0.28)]"
                              : "border-sky-950/[0.10] bg-white/92 text-[#0B172A] shadow-[0_12px_28px_rgba(12,24,48,0.10)] hover:border-sky-400/50 hover:bg-white",
                          )}
                        >
                          {/* Top punched eyelet hole */}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mb-2.5 h-1.5 w-1.5 rounded-full transition-colors",
                              isActive ? "bg-[#38BDF8]" : "bg-sky-950/20",
                            )}
                          />

                          <span
                            className={cn(
                              "font-mono text-[10.5px] font-bold tracking-[0.12em]",
                              isActive ? "text-[#38BDF8]" : "text-[#0284C7]",
                            )}
                          >
                            {stage.step}
                          </span>

                          <div
                            className={cn(
                              "my-2.5 flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                              isActive
                                ? "bg-white/12 text-white"
                                : "bg-sky-50 text-[#0369A1] group-hover:bg-sky-100",
                            )}
                          >
                            <Icon className="h-4.5 w-4.5" />
                          </div>

                          <span className="text-[12.5px] leading-tight font-semibold tracking-[-0.01em]">
                            {stage.short}
                          </span>
                        </motion.button>
                      </div>
                    );
                  })}
                </div>

                {/* Single clean 1-line active deliverable bar */}
                <div className="mt-5 flex min-h-[46px] items-center justify-between gap-3 rounded-2xl border border-sky-950/[0.08] bg-white/88 px-4 py-2.5 shadow-[0_10px_28px_rgba(12,24,48,0.08)]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStage.step}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-wrap items-center gap-2 text-[13px]"
                    >
                      <span className="font-mono font-bold text-[#0284C7]">
                        {currentStage.step} · {currentStage.title}
                      </span>
                      <span className="hidden text-slate-300 sm:inline">—</span>
                      <span className="text-slate-600">
                        {currentStage.deliverable}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Direct Contact Action Bar */}
              <div
                data-surface="content"
                className="flex flex-wrap items-center gap-3"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    triggerButtonPulse(e, "dark");
                    handleQuickInquiry();
                  }}
                  className="group relative inline-flex h-11 cursor-pointer items-center gap-2 overflow-hidden rounded-full bg-[#0B172A] px-6 text-[14px] font-semibold text-white shadow-[0_14px_32px_rgba(11,23,42,0.28)] transition-[background-color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[#0284C7] active:scale-[0.97]"
                >
                  <span className="phd-sheen" aria-hidden="true" />
                  <span className="relative z-10">Gửi yêu cầu dự án</span>
                  <span
                    aria-hidden="true"
                    className="relative z-10 inline-flex h-4 w-4 overflow-hidden"
                  >
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-full group-hover:-translate-y-full" />
                    <ArrowUpRight className="absolute inset-0 h-4 w-4 -translate-x-full translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
                  </span>
                </button>

                {/* Primary One-Click Copy Email Button (PHD_NAV_TC_004) */}
                <button
                  type="button"
                  onClick={(e) => {
                    triggerButtonPulse(e, "accent");
                    void handleCopy();
                  }}
                  className="group inline-flex h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border border-white/80 bg-white/94 px-4.5 font-mono text-[12.5px] font-medium text-[#0B172A] shadow-[0_10px_26px_rgba(12,24,48,0.12)] transition-[transform,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:bg-white active:scale-[0.97]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
                      <span className="text-[#047857]">Đã sao chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0 text-[#0284C7] opacity-80 transition-opacity group-hover:opacity-100" />
                      <span className="truncate">{emailDisplay}</span>
                    </>
                  )}
                </button>

                <a
                  href={zaloHref}
                  target={zaloHref.startsWith("http") ? "_blank" : undefined}
                  rel={
                    zaloHref.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/80 bg-white/94 px-4.5 text-[13.5px] font-medium text-[#0B172A] shadow-[0_10px_26px_rgba(12,24,48,0.10)] transition-[transform,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#0068FF]/50 hover:bg-white"
                >
                  <ZaloIcon className="h-4 w-4 text-[#0068FF] transition-transform duration-250 group-hover:scale-110 group-hover:-rotate-6" />
                  <span>Zalo</span>
                </a>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/80 bg-white/94 px-4.5 text-[13.5px] font-medium text-[#0B172A] shadow-[0_10px_26px_rgba(12,24,48,0.10)] transition-[transform,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#16A34A]/50 hover:bg-white"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#16A34A] transition-transform duration-250 group-hover:scale-110 group-hover:rotate-6" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* RIGHT (4-5 cols): Bare Floating Contact iPhone Slot */}
            <div className="flex flex-col items-center lg:col-span-5 xl:col-span-4">
              <div
                data-device-slot="contact-phone"
                className="mx-auto hidden h-[504px] w-[248px] lg:block xl:h-[536px] xl:w-[264px] 2xl:h-[556px] 2xl:w-[274px]"
              />

              {/* Mobile (< lg): Compact Contact Card */}
              <div
                data-surface="content"
                className="w-full rounded-[24px] border border-sky-950/[0.10] bg-white/94 p-5 shadow-[0_20px_48px_rgba(12,24,48,0.16)] lg:hidden"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[16px] font-semibold text-[#0B172A]">
                    Trao đổi trực tiếp
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Online
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href={zaloHref}
                    target={zaloHref.startsWith("http") ? "_blank" : undefined}
                    rel={
                      zaloHref.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0068FF] px-4 text-[13.5px] font-semibold text-white shadow-sm"
                  >
                    <ZaloIcon className="h-4 w-4" />
                    <span>Zalo</span>
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#16A34A] px-4 text-[13.5px] font-semibold text-white shadow-sm"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
