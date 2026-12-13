"use client";

import { useState, type FormEvent } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  AlertCircle,
  Calculator,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  FileSearch,
  Mail,
  RefreshCw,
  Rocket,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import {
  WhatsAppIcon,
  ZaloIcon,
} from "@/components/ui/contact-channel-icons";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { cn } from "@/components/ui/cn";

const TARGET_EMAIL = "mon2k3nd@gmail.com";

const MOBILE_STAGES = [
  { step: "01", short: "Phân tích", Icon: FileSearch },
  { step: "02", short: "Báo giá", Icon: Calculator },
  { step: "03", short: "Thiết kế", Icon: Compass },
  { step: "04", short: "Phát triển", Icon: Code2 },
  { step: "05", short: "Kiểm thử", Icon: ShieldCheck },
  { step: "06", short: "Triển khai", Icon: Rocket },
  { step: "07", short: "Bảo trì", Icon: RefreshCw },
] as const;

const SCOPES = [
  "Ứng dụng di động (iOS / Android)",
  "Website & Nền tảng SaaS",
  "Hệ thống Doanh nghiệp",
] as const;

interface FormErrors {
  name?: string;
  replyTo?: string;
  message?: string;
}

export function DirectContactBand() {
  const { config } = useSiteConfig();

  const emailDisplay = config.contact.email || TARGET_EMAIL;
  const zaloHref = config.contact.zaloUrl || "https://zalo.me/phddeveloper";
  const whatsappHref =
    config.contact.whatsappUrl || "https://wa.me/84909000000";

  const [copied, setCopied] = useState(false);
  const [mobileStep, setMobileStep] = useState(0);

  // Contact form state
  const [name, setName] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [scope, setScope] = useState<string>(SCOPES[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${emailDisplay}`;
    }
  };

  const buildMailUrls = () => {
    const subject = `[PHD Developer] Yêu cầu hợp tác — ${scope} (${name.trim()})`;
    const body = [
      `Họ tên / Đơn vị: ${name.trim()}`,
      `Email / SĐT liên hệ: ${replyTo.trim()}`,
      `Hạng mục: ${scope}`,
      "",
      "Nội dung chi tiết:",
      message.trim(),
    ].join("\n");

    const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TARGET_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { mailtoUrl, gmailUrl };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    const cleanName = name.trim();
    const cleanReply = replyTo.trim();
    const cleanMsg = message.trim();

    if (!cleanName) {
      nextErrors.name = "Vui lòng nhập họ tên hoặc tên doanh nghiệp.";
    }

    if (!cleanReply) {
      nextErrors.replyTo = "Vui lòng nhập Email hoặc Số điện thoại liên hệ.";
    } else {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanReply);
      const digitsOnly = cleanReply.replace(/\D/g, "");
      const isPhone = digitsOnly.length >= 9 && digitsOnly.length <= 15;
      if (!isEmail && !isPhone) {
        nextErrors.replyTo =
          "Email hoặc số điện thoại chưa đúng định dạng.";
      }
    }

    if (!cleanMsg) {
      nextErrors.message = "Vui lòng mô tả ngắn yêu cầu dự án của bạn.";
    } else if (cleanMsg.length < 8) {
      nextErrors.message = "Nội dung cần tối thiểu 8 ký tự để tư vấn chính xác.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);
    const { mailtoUrl } = buildMailUrls();
    window.location.href = mailtoUrl;
  };

  const { gmailUrl } = buildMailUrls();

  return (
    <MotionConfig reducedMotion="never">
      <section
        id="contact"
        data-scene="contact"
        aria-labelledby="process-heading"
        style={{ contain: "layout style" }}
        className="relative bg-transparent"
      >
        <span id="lien-he" aria-hidden="true" className="sr-only" />

        {/* ═══════════════ BAND 1: QUY TRÌNH HỢP TÁC (LANDSCAPE PHONE) ═══════════════ */}
        <div className="mx-auto flex min-h-[82vh] w-full max-w-[1560px] flex-col items-center justify-center px-6 py-24 sm:px-10 lg:px-14 lg:py-28 xl:px-16">
          <div data-surface="content" className="text-center">
            <h2
              id="process-heading"
              className="text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.72)] sm:text-5xl xl:text-[54px]"
            >
              Quy trình hợp tác.
            </h2>
          </div>

          {/* Desktop (lg+): Landscape iPhone 18 Pro Max docks here with all 7 hanging cards inside */}
          <div className="mt-10 flex w-full justify-center lg:mt-12">
            <div
              data-device-slot="contact-phone"
              className="mx-auto hidden h-[324px] w-[660px] max-w-full lg:block xl:h-[364px] xl:w-[740px] 2xl:h-[396px] 2xl:w-[806px]"
            />

            {/* Mobile (< lg): Compact Horizontal Wire + 7 Hanging Cards */}
            <div className="w-full lg:hidden">
              <div
                aria-hidden="true"
                className="relative hidden h-[2px] w-full bg-[#0B172A]/25 sm:block"
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {MOBILE_STAGES.map((s, idx) => {
                  const active = idx === mobileStep;
                  const Icon = s.Icon;
                  return (
                    <motion.button
                      key={s.step}
                      type="button"
                      onClick={() => setMobileStep(idx)}
                      whileTap={{ scale: 0.96 }}
                      className={cn(
                        "flex cursor-pointer flex-col items-center rounded-2xl border p-3.5 text-center transition-colors",
                        active
                          ? "border-[#0B172A] bg-[#0B172A] text-white shadow-lg"
                          : "border-sky-950/10 bg-white/92 text-[#0B172A] shadow-sm",
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono text-[10px] font-bold",
                          active ? "text-[#38BDF8]" : "text-[#0284C7]",
                        )}
                      >
                        {s.step}
                      </span>
                      <Icon className="my-2 h-4.5 w-4.5" />
                      <span className="text-[12.5px] font-semibold">
                        {s.short}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════ BAND 2: LIÊN HỆ HỢP TÁC (VALIDATED EMAIL FORM) ═══════════════ */}
        <div
          id="contact-form"
          className="mx-auto flex min-h-[78vh] w-full max-w-[1560px] items-center border-t border-sky-950/[0.08] px-6 py-24 sm:px-10 lg:px-14 lg:py-28 xl:px-16"
        >
          <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 xl:gap-16">
            {/* Left Info & Direct Channels */}
            <div data-surface="content" className="lg:col-span-5">
              <h2
                id="contact-heading"
                className="text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.72)] sm:text-5xl xl:text-[52px]"
              >
                Liên hệ hợp tác.
              </h2>

              <div className="mt-7 flex flex-wrap items-center gap-3">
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

            {/* Right: Validated Project Inquiry Form -> mon2k3nd@gmail.com */}
            <div data-surface="content" className="lg:col-span-7">
              <div className="rounded-[28px] border border-sky-950/[0.10] bg-white/95 p-6 shadow-[0_24px_64px_rgba(12,24,48,0.14)] sm:p-8">
                {submitted ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-[22px] font-bold text-[#0B172A]">
                      Đã chuẩn bị nội dung gửi tới {TARGET_EMAIL}
                    </h3>
                    <p className="mt-2 max-w-[440px] text-[14.5px] text-slate-600">
                      Ứng dụng email của bạn đã được mở. Nếu chưa thấy cửa sổ soạn thư, bấm trực tiếp nút Gmail bên dưới.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <a
                        href={gmailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0B172A] px-6 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Mở Gmail Web</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setName("");
                          setReplyTo("");
                          setMessage("");
                        }}
                        className="inline-flex h-11 cursor-pointer items-center rounded-full border border-sky-950/15 bg-white px-5 text-[13.5px] font-semibold text-[#0B172A] hover:bg-slate-50"
                      >
                        Gửi yêu cầu khác
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-[13px] font-semibold text-[#0B172A]"
                        >
                          Họ tên / Doanh nghiệp <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                          }}
                          placeholder="Ví dụ: Nguyễn Văn A"
                          className={cn(
                            "h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-[14px] text-[#0B172A] outline-none transition-colors focus:bg-white",
                            errors.name
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-sky-950/12 focus:border-[#0284C7]",
                          )}
                        />
                        {errors.name && (
                          <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-rose-600">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-reply"
                          className="mb-1.5 block text-[13px] font-semibold text-[#0B172A]"
                        >
                          Email hoặc Số điện thoại <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="contact-reply"
                          type="text"
                          value={replyTo}
                          onChange={(e) => {
                            setReplyTo(e.target.value);
                            if (errors.replyTo)
                              setErrors((p) => ({ ...p, replyTo: undefined }));
                          }}
                          placeholder="email@domain.com hoặc 09xx..."
                          className={cn(
                            "h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-[14px] text-[#0B172A] outline-none transition-colors focus:bg-white",
                            errors.replyTo
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-sky-950/12 focus:border-[#0284C7]",
                          )}
                        />
                        {errors.replyTo && (
                          <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-rose-600">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{errors.replyTo}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="mb-1.5 block text-[13px] font-semibold text-[#0B172A]">
                        Hạng mục hợp tác
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {SCOPES.map((item) => {
                          const active = scope === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setScope(item)}
                              className={cn(
                                "cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                                active
                                  ? "border-[#0B172A] bg-[#0B172A] text-white"
                                  : "border-sky-950/12 bg-slate-50 text-slate-700 hover:border-sky-400/50 hover:bg-white",
                              )}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-[13px] font-semibold text-[#0B172A]"
                      >
                        Nội dung yêu cầu <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message)
                            setErrors((p) => ({ ...p, message: undefined }));
                        }}
                        placeholder="Mô tả ngắn mục tiêu sản phẩm, tính năng chính hoặc thời gian dự kiến…"
                        className={cn(
                          "w-full resize-none rounded-xl border bg-slate-50/70 p-3.5 text-[14px] text-[#0B172A] outline-none transition-colors focus:bg-white",
                          errors.message
                            ? "border-rose-400 focus:border-rose-500"
                            : "border-sky-950/12 focus:border-[#0284C7]",
                        )}
                      />
                      {errors.message && (
                        <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-[11.5px] text-slate-500">
                        Gửi trực tiếp tới {TARGET_EMAIL}
                      </span>

                      <button
                        type="submit"
                        onClick={(e) => triggerButtonPulse(e, "dark")}
                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0B172A] px-6 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(11,23,42,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0284C7] active:scale-[0.97]"
                      >
                        <Send className="h-4 w-4" />
                        <span>Gửi yêu cầu</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
