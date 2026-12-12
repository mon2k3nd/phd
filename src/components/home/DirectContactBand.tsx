"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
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
  readonly english: string;
  readonly provider: string;
  readonly client: string;
  readonly deliverable: string;
}

const SDLC_STAGES: readonly SdlcStage[] = [
  {
    step: "01",
    short: "Phân tích yêu cầu",
    title: "Tiếp nhận & Phân tích yêu cầu",
    english: "Requirement Analysis",
    provider:
      "BA, PM và Tech Lead trao đổi trực tiếp với khách hàng để làm rõ mục tiêu, bài toán nghiệp vụ và tính năng mong muốn.",
    client:
      "Mô tả nhu cầu thực tế, luồng sử dụng, đối tượng người dùng và các kỳ vọng chính.",
    deliverable:
      "Tài liệu đặc tả yêu cầu (SRS / BRD) và danh sách tính năng chi tiết.",
  },
  {
    step: "02",
    short: "Kế hoạch & Báo giá",
    title: "Lập kế hoạch & Báo giá",
    english: "Planning & Estimation",
    provider:
      "Ước lượng khối lượng công việc, đề xuất công nghệ, nhân sự, lộ trình và chi phí (kèm 15–20% dự phòng thay đổi).",
    client:
      "Xem xét ngân sách, thời gian dự kiến, mô hình hợp tác (trọn gói, theo sprint/thời gian...) và ký hợp đồng.",
    deliverable:
      "Kế hoạch dự án, timeline, báo giá minh bạch và hợp đồng triển khai.",
  },
  {
    step: "03",
    short: "Thiết kế UI/UX",
    title: "Thiết kế hệ thống & Giao diện",
    english: "UI/UX & System Design",
    provider:
      "Thiết kế kiến trúc hệ thống, cơ sở dữ liệu, API và bản vẽ giao diện (wireframe / mockup / prototype).",
    client:
      "Góp ý và duyệt giao diện, trải nghiệm người dùng trước khi bắt tay lập trình.",
    deliverable:
      "Bản thiết kế giao diện hoàn chỉnh và tài liệu kiến trúc kỹ thuật.",
  },
  {
    step: "04",
    short: "Phát triển",
    title: "Phát triển phần mềm",
    english: "Development",
    provider:
      "Đội Frontend, Backend chia nhỏ công việc theo từng sprint (1–2 tuần Agile/Scrum), viết code, review code nội bộ và demo định kỳ.",
    client:
      "Theo dõi tiến độ, tham gia buổi demo và phản hồi sớm để điều chỉnh kịp thời.",
    deliverable: "Các bản build và tính năng hoàn chỉnh theo từng giai đoạn.",
  },
  {
    step: "05",
    short: "Kiểm thử & UAT",
    title: "Kiểm thử & Nghiệm thu",
    english: "Testing & UAT",
    provider:
      "QA/QC kiểm thử chức năng, hiệu năng, bảo mật và phối hợp xử lý lỗi triệt để cùng Developer.",
    client:
      "Thực hiện kiểm thử chấp nhận người dùng (UAT) trên môi trường thử nghiệm để xác nhận đúng nhu cầu.",
    deliverable:
      "Báo cáo kiểm thử, danh sách lỗi đã khắc phục và biên bản nghiệm thu.",
  },
  {
    step: "06",
    short: "Triển khai",
    title: "Triển khai & Bàn giao",
    english: "Deployment & Handover",
    provider:
      "Đưa hệ thống lên máy chủ thật (production) hoặc kho ứng dụng, cấu hình vận hành, đào tạo sử dụng và bàn giao mã nguồn/tài liệu.",
    client:
      "Tiếp nhận hệ thống, cho đội ngũ vận hành làm quen và đưa vào sử dụng thực tế.",
    deliverable:
      "Hệ thống chạy thực tế, tài liệu hướng dẫn và biên bản bàn giao chính thức.",
  },
  {
    step: "07",
    short: "Bảo trì & Nâng cấp",
    title: "Bảo trì & Nâng cấp",
    english: "Maintenance & Support",
    provider:
      "Theo dõi hệ thống, xử lý sự cố phát sinh, vá lỗi và phát triển tính năng mới theo gói bảo hành/bảo trì.",
    client:
      "Báo cáo sự cố nếu có và đặt thêm các hạng mục nâng cấp theo nhu cầu kinh doanh.",
    deliverable:
      "Vận hành ổn định theo SLA và các bản cập nhật nâng cấp định kỳ.",
  },
] as const;

const AUTO_CYCLE_MS = 5600;

export function DirectContactBand() {
  const { config } = useSiteConfig();
  const stages =
    config.sdlcStages && config.sdlcStages.length > 0
      ? config.sdlcStages.map((s) => ({
          step: s.step,
          short: s.short,
          title: s.title,
          english: s.en,
          provider: s.provider,
          client: s.client,
          deliverable: s.output,
        }))
      : SDLC_STAGES;
  const [copied, setCopied] = useState(false);
  const [mobileCopied, setMobileCopied] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);

  const emailDisplay = config.contact.email || "hello@phddeveloper.example";
  const zaloHref = config.contact.zaloUrl || "https://zalo.me/phddeveloper";
  const whatsappHref =
    config.contact.whatsappUrl || "https://wa.me/84909000000";

  const paused = hoverPaused || manualPaused;
  const stageCount = stages.length;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % stageCount);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [paused, stageCount]);

  const currentStage = stages[activeStep] ?? stages[0];

  // Live-sync the floating Contact iPhone 18 Pro Max screen with the active SDLC stage
  useEffect(() => {
    const stage = stages[activeStep] ?? stages[0];
    if (!stage) return;
    window.dispatchEvent(
      new CustomEvent("phd:contact-stage", {
        detail: {
          stepIndex: activeStep,
          stepTitle: `${stage.step} · ${stage.short}`,
        },
      }),
    );
  }, [activeStep, stages]);

  const selectStage = useCallback(
    (index: number) => {
      const normalized = ((index % stageCount) + stageCount) % stageCount;
      setActiveStep(normalized);
      setManualPaused(true);
    },
    [stageCount],
  );

  const handleQuickInquiry = useCallback(() => {
    if (window.innerWidth < 1024) {
      window.open(zaloHref, "_blank", "noopener,noreferrer");
      return;
    }

    const focusPhoneInput = () => {
      const input = document.querySelector<HTMLInputElement>(
        'input[aria-label="Mô tả nhanh yêu cầu dự án"]',
      );
      if (input) {
        input.focus({ preventScroll: true });
        return true;
      }
      return false;
    };

    const contactSlot = document.querySelector<HTMLElement>(
      '[data-device-slot="contact-phone"]',
    );
    if (contactSlot) {
      contactSlot.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (!focusPhoneInput()) {
      window.setTimeout(focusPhoneInput, 450);
    }
  }, [zaloHref]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${emailDisplay}`;
    }
  };

  const handleMobileCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailDisplay);
      setMobileCopied(true);
      window.setTimeout(() => setMobileCopied(false), 2200);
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
            {/* LEFT (7-8 cols): 7-Stage SDLC Workflow + Direct Action Bar */}
            <div className="flex flex-col gap-5 lg:col-span-7 xl:col-span-8">
              {/* Open-Sky Sculptural Header floating cleanly over Golden Sunset */}
              <div data-surface="content" className="pb-1">
                <div className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#0369A1] uppercase [text-shadow:0_1px_12px_rgba(255,255,255,0.82)]">
                  SDLC · 07 Giai đoạn chuẩn kỹ thuật
                </div>
                <h2
                  id="contact-heading"
                  className="mt-2 text-3xl leading-[1.05] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.72)] sm:text-5xl xl:text-[52px]"
                >
                  Quy trình 7 giai đoạn &amp; Liên hệ.
                </h2>
                <p className="mt-3 max-w-3xl text-[14.5px] leading-[1.55] font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] sm:text-[15.5px]">
                  Vòng đời phát triển phần mềm (SDLC) minh bạch — đồng hành trực
                  tiếp giữa đội kỹ sư và khách hàng ở từng cột mốc.
                </p>
              </div>

              {/* Interactive 7-Stage SDLC Stepper + Active Stage Card */}
              <div
                data-surface="content"
                onMouseEnter={() => setHoverPaused(true)}
                onMouseLeave={() => setHoverPaused(false)}
                className="rounded-[28px] border border-sky-950/[0.10] bg-white/88 p-6 shadow-[0_24px_64px_rgba(12,24,48,0.16)] backdrop-blur-md sm:p-8"
              >
                {/* Interactive 7-Stage Pill Rail (01..07) */}
                <div
                  role="tablist"
                  aria-label="7 giai đoạn phát triển phần mềm"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {stages.map((stage, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <button
                        key={stage.step}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectStage(idx)}
                        className={cn(
                          "relative z-10 inline-flex h-9 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border px-3 text-[12.5px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] sm:px-3.5",
                          isActive
                            ? "border-[#0B172A] text-white"
                            : "border-sky-950/[0.10] bg-slate-100/80 text-slate-700 hover:border-sky-950/25 hover:bg-white hover:text-[#0B172A]",
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sdlc-stage-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-full bg-[#0B172A] shadow-[0_8px_20px_rgba(11,23,42,0.22)]"
                          >
                            {!paused && (
                              <motion.span
                                key={`sdlc-fill-${activeStep}`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                  duration: AUTO_CYCLE_MS / 1000,
                                  ease: "linear",
                                }}
                                style={{ originX: 0 }}
                                className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#38BDF8]"
                              />
                            )}
                          </motion.span>
                        )}
                        <span
                          className={cn(
                            "font-mono text-[11px] font-semibold tabular-nums",
                            isActive ? "text-sky-300" : "text-[#0284C7]",
                          )}
                        >
                          {stage.step}
                        </span>
                        <span>{stage.short}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Hairline divider between Rail & Stage Readout */}
                <div className="my-5 h-px bg-sky-950/[0.08]" />

                {/* Active Stage Header: Step Numeral + Title + Prev/Next Controls */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex shrink-0 items-baseline gap-1 font-mono tabular-nums">
                      <div className="relative h-[46px] w-[52px] overflow-hidden sm:h-[52px] sm:w-[60px]">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={currentStage.step}
                            initial={{ y: 28, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -28, opacity: 0 }}
                            transition={{
                              duration: 0.24,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="absolute inset-0 text-[40px] leading-none font-semibold tracking-[-0.04em] text-[#0B172A] sm:text-[46px]"
                          >
                            {currentStage.step}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                      <span className="text-[13px] font-medium text-slate-400">
                        / {String(stageCount).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={currentStage.step}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{
                            duration: 0.22,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <div className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#0284C7] uppercase">
                            {currentStage.english}
                          </div>
                          <h3 className="mt-0.5 text-[21px] leading-[1.2] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[24px]">
                            {currentStage.title}
                          </h3>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Prev / Next Stepper Arrows */}
                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => selectStage(activeStep - 1)}
                      aria-label="Giai đoạn trước"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.12] bg-white text-[#0B172A] transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white active:scale-95"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectStage(activeStep + 1)}
                      aria-label="Giai đoạn tiếp theo"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.12] bg-white text-[#0B172A] transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#0B172A] hover:bg-[#0B172A] hover:text-white active:scale-95"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Active Stage 3-Column Body: Bên làm · Khách hàng · Đầu ra */}
                <div className="mt-6">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={currentStage.step}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{
                        duration: 0.24,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="grid grid-cols-1 gap-3.5 md:grid-cols-3"
                    >
                      <div className="rounded-2xl border border-sky-950/[0.08] bg-slate-50/85 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-[3px] rounded-full bg-[#0284C7]"
                          />
                          <span className="font-mono text-[11px] font-semibold tracking-[0.09em] text-[#0284C7] uppercase">
                            Bên làm
                          </span>
                        </div>
                        <p className="mt-2.5 text-[13.5px] leading-[1.6] text-slate-700">
                          {currentStage.provider}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-sky-950/[0.08] bg-slate-50/85 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-[3px] rounded-full bg-[#D97706]"
                          />
                          <span className="font-mono text-[11px] font-semibold tracking-[0.09em] text-[#B45309] uppercase">
                            Khách hàng
                          </span>
                        </div>
                        <p className="mt-2.5 text-[13.5px] leading-[1.6] text-slate-700">
                          {currentStage.client}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-sky-950/[0.08] bg-slate-50/85 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-[3px] rounded-full bg-[#059669]"
                          />
                          <span className="font-mono text-[11px] font-semibold tracking-[0.09em] text-[#047857] uppercase">
                            Đầu ra
                          </span>
                        </div>
                        <p className="mt-2.5 text-[13.5px] leading-[1.6] text-slate-800">
                          {currentStage.deliverable}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Bottom Direct Action Bar */}
              <div
                data-surface="content"
                className="flex flex-wrap items-center gap-2.5 sm:gap-3"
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
                  className="group inline-flex h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border border-white/80 bg-white/90 px-4.5 font-mono text-[12.5px] font-medium text-[#0B172A] shadow-[0_10px_26px_rgba(12,24,48,0.12)] backdrop-blur-md transition-[transform,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:bg-white active:scale-[0.97]"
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
                  className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/80 bg-white/88 px-4.5 text-[13.5px] font-medium text-[#0B172A] shadow-[0_10px_26px_rgba(12,24,48,0.10)] backdrop-blur-md transition-[transform,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#0068FF]/50 hover:bg-white"
                >
                  <ZaloIcon className="h-4 w-4 text-[#0068FF] transition-transform duration-250 group-hover:scale-110 group-hover:-rotate-6" />
                  <span>Zalo</span>
                </a>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/80 bg-white/88 px-4.5 text-[13.5px] font-medium text-[#0B172A] shadow-[0_10px_26px_rgba(12,24,48,0.10)] backdrop-blur-md transition-[transform,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#16A34A]/50 hover:bg-white"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#16A34A] transition-transform duration-250 group-hover:scale-110 group-hover:rotate-6" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* RIGHT (4-5 cols): Bare Floating Contact iPhone 18 Pro Max Slot (ZERO glass box on desktop!) */}
            <div className="flex flex-col items-center lg:col-span-5 xl:col-span-4">
              <div
                data-device-slot="contact-phone"
                className="mx-auto hidden h-[504px] w-[248px] lg:block xl:h-[536px] xl:w-[264px] 2xl:h-[556px] 2xl:w-[274px]"
              />
              <p className="mt-5 hidden text-center font-mono text-[11.5px] font-medium tracking-[0.02em] text-[#0B172A]/75 [text-shadow:0_1px_12px_rgba(255,255,255,0.8)] lg:block">
                Liên hệ trực tiếp ngay trên màn hình điện thoại
              </p>

              {/* Mobile (< lg): Compact Interactive Contact Hub */}
              <div
                data-surface="content"
                className="w-full rounded-[24px] border border-sky-950/[0.10] bg-white/90 p-5 shadow-[0_20px_48px_rgba(12,24,48,0.16)] backdrop-blur-md lg:hidden"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[#0284C7] uppercase">
                      Kênh kết nối trực tiếp
                    </div>
                    <div className="mt-0.5 text-[16px] font-semibold text-[#0B172A]">
                      Trao đổi cùng PHD Developer
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Online
                  </span>
                </div>

                <div className="mt-3 rounded-xl border border-sky-950/[0.08] bg-slate-50 px-3.5 py-2.5 font-mono text-[12px] text-slate-700">
                  Mốc đang xem:{" "}
                  <span className="font-semibold text-[#0B172A]">
                    GĐ {currentStage.step} · {currentStage.short}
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
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-sky-950/[0.10] bg-white text-[13px] font-medium text-[#0B172A] transition-colors hover:border-[#0068FF]/50"
                  >
                    <ZaloIcon className="h-4 w-4 text-[#0068FF]" />
                    <span>Zalo Chat</span>
                  </a>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-sky-950/[0.10] bg-white text-[13px] font-medium text-[#0B172A] transition-colors hover:border-[#16A34A]/50"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#16A34A]" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleMobileCopy()}
                    className="col-span-2 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#0284C7]"
                  >
                    {mobileCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Đã chép email</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5 text-sky-300" />
                        <span>Sao chép địa chỉ Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
