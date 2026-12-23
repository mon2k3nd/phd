"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Copy, Mail, Send } from "lucide-react";
import {
  getLatestContactPreset,
  type ContactPreset,
} from "@/lib/contact-preset";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { cn } from "@/components/ui/cn";

const TARGET_EMAIL = "contact@phddeveloper.vn";

const SCOPES = [
  "Mobile App",
  "Web & SaaS",
  "Hệ thống DN",
  "MVP / Tư vấn",
] as const;

const BUDGETS = [
  "Trao đổi thêm",
  "Dưới 30tr",
  "30 – 80tr",
  "80tr+",
] as const;

interface FormErrors {
  name?: string;
  replyTo?: string;
  message?: string;
}

export function ContactTabletForm({
  compact = false,
  inTablet = false,
}: {
  compact?: boolean;
  inTablet?: boolean;
}) {
  const uid = useId();
  const [name, setName] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [scope, setScope] = useState<string>(SCOPES[0]);
  const [budget, setBudget] = useState<string>(BUDGETS[0]);
  const [message, setMessage] = useState("");
  const [notePlaceholder, setNotePlaceholder] = useState(
    "Mô tả ngắn yêu cầu và thời gian dự kiến",
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [mailtoUrl, setMailtoUrl] = useState("");
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    const applyPreset = (preset: ContactPreset | null) => {
      if (!preset) return;
      if (
        preset.scope &&
        (SCOPES as readonly string[]).includes(preset.scope)
      ) {
        setScope(preset.scope);
      }
      if (
        preset.budget &&
        (BUDGETS as readonly string[]).includes(preset.budget)
      ) {
        setBudget(preset.budget);
      }
      if (preset.noteHint) {
        setNotePlaceholder(preset.noteHint);
      }
    };

    applyPreset(getLatestContactPreset());

    const handler = (event: Event) => {
      applyPreset((event as CustomEvent<ContactPreset>).detail);
    };
    window.addEventListener("phd:select-contact", handler);
    return () => window.removeEventListener("phd:select-contact", handler);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    const cleanName = name.trim();
    const cleanReply = replyTo.trim();
    const cleanMsg = message.trim();

    if (!cleanName) {
      nextErrors.name = "Vui lòng nhập họ tên hoặc đơn vị.";
    }

    if (!cleanReply) {
      nextErrors.replyTo = "Vui lòng nhập Email hoặc SĐT.";
    } else {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanReply);
      const digitsOnly = cleanReply.replace(/\D/g, "");
      const isPhone = digitsOnly.length >= 9 && digitsOnly.length <= 15;
      if (!isEmail && !isPhone) {
        nextErrors.replyTo = "Email hoặc SĐT chưa đúng định dạng.";
      }
    }

    if (!cleanMsg) {
      nextErrors.message = "Vui lòng nhập nội dung yêu cầu.";
    } else if (cleanMsg.length < 8) {
      nextErrors.message = "Nội dung cần tối thiểu 8 ký tự.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);

    const subject = `[PHD Developer] Yêu cầu hợp tác — ${scope} (${cleanName})`;
    const body = [
      `Họ tên / Đơn vị: ${cleanName}`,
      `Email / SĐT liên hệ: ${cleanReply}`,
      `Hạng mục: ${scope}`,
      `Ngân sách dự kiến: ${budget}`,
      "",
      "Nội dung chi tiết:",
      cleanMsg,
    ].join("\n");

    setErrors({});
    setMailtoUrl(
      `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
    setSubmitted(true);
    setCopiedSummary(false);

    void fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cleanName,
        replyTo: cleanReply,
        scope,
        budget,
        message: cleanMsg,
        source: "home",
      }),
    }).catch(() => {});
  };

  const handleCopySubmission = async () => {
    const text = `Họ tên: ${name.trim()} | Liên hệ: ${replyTo.trim()} | Hạng mục: ${scope} | Ngân sách: ${budget}\n${message.trim()}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "flex h-full w-full flex-col bg-[#F1F5F9] text-[#0B172A]",
        inTablet ? "p-3.5" : compact ? "p-4" : "p-5",
      )}
    >
      {/* Balanced White Elevated Sheet filling the tablet screen evenly */}
      <div
        className={cn(
          "flex flex-1 flex-col justify-between overflow-y-auto border border-slate-200/90 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)]",
          inTablet ? "rounded-[14px] px-4 py-3" : "rounded-2xl p-5",
        )}
      >
        {/* Top Brand Header */}
        <div
          className={cn(
            "flex items-center justify-between border-b border-slate-100",
            inTablet ? "pb-2.5" : "pb-3",
          )}
        >
          <div className="flex items-center gap-2">
            <svg
              width={inTablet ? 14 : 18}
              height={inTablet ? 14 : 18}
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#0B172A]"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M3 3.25H10.8C13.85 3.25 16 5.1 16 7.85C16 10.6 13.85 12.45 10.8 12.45H6.2V16.75H3V3.25ZM6.2 6.1V9.6H10.45C11.85 9.6 12.75 8.9 12.75 7.85C12.75 6.8 11.85 6.1 10.45 6.1H6.2Z"
                fill="currentColor"
              />
              <path
                d="M11.15 13.95H16.85L15.1 16.75H9.4L11.15 13.95Z"
                fill="#0284C7"
              />
            </svg>
            <span
              className={cn(
                "font-semibold tracking-[-0.02em] text-[#0B172A]",
                inTablet ? "text-[11px]" : "text-[14px]",
              )}
            >
              PHD Developer
            </span>
          </div>

          <span
            className={cn(
              "font-medium text-slate-400",
              inTablet ? "text-[9px]" : "text-[12px]",
            )}
          >
            Hà Nội, Việt Nam
          </span>
        </div>

        {/* Form Body — Full Width & Evenly Distributed */}
        <div
          className={cn(
            "flex flex-1 flex-col justify-between",
            inTablet ? "gap-2 py-2" : "gap-3.5 py-4",
          )}
        >
          {/* Row 1: 2 Equal Columns */}
          <div
            className={cn(
              "grid grid-cols-1 sm:grid-cols-2",
              inTablet ? "gap-3" : "gap-3.5",
            )}
          >
            <div>
              <label
                htmlFor={`${uid}-name`}
                className={cn(
                  "block font-medium text-slate-700",
                  inTablet ? "mb-1 text-[8.8px]" : "mb-1.5 text-[12px]",
                )}
              >
                Họ tên / Doanh nghiệp <span className="text-rose-500">*</span>
              </label>
              <input
                id={`${uid}-name`}
                name="name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name)
                    setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Nhập tên hoặc đơn vị"
                className={cn(
                  "w-full border bg-[#F8FAFC] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:bg-white",
                  inTablet
                    ? "h-7.5 rounded-lg px-2.5 text-[9.5px]"
                    : "h-10 rounded-xl px-3.5 text-[13.5px]",
                  errors.name
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-200 focus:border-[#0284C7]",
                )}
              />
              {errors.name && (
                <p
                  className={cn(
                    "mt-0.5 flex items-center gap-1 font-medium text-rose-600",
                    inTablet ? "text-[7.8px]" : "text-[11px]",
                  )}
                >
                  <AlertCircle className={cn("shrink-0", inTablet ? "h-2.5 w-2.5" : "h-3 w-3")} />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${uid}-reply`}
                className={cn(
                  "block font-medium text-slate-700",
                  inTablet ? "mb-1 text-[8.8px]" : "mb-1.5 text-[12px]",
                )}
              >
                Email hoặc Số điện thoại <span className="text-rose-500">*</span>
              </label>
              <input
                id={`${uid}-reply`}
                name="replyTo"
                type="text"
                value={replyTo}
                onChange={(e) => {
                  setReplyTo(e.target.value);
                  if (errors.replyTo)
                    setErrors((prev) => ({ ...prev, replyTo: undefined }));
                }}
                placeholder="Email hoặc SĐT liên hệ"
                className={cn(
                  "w-full border bg-[#F8FAFC] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:bg-white",
                  inTablet
                    ? "h-7.5 rounded-lg px-2.5 text-[9.5px]"
                    : "h-10 rounded-xl px-3.5 text-[13.5px]",
                  errors.replyTo
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-200 focus:border-[#0284C7]",
                )}
              />
              {errors.replyTo && (
                <p
                  className={cn(
                    "mt-0.5 flex items-center gap-1 font-medium text-rose-600",
                    inTablet ? "text-[7.8px]" : "text-[11px]",
                  )}
                >
                  <AlertCircle className={cn("shrink-0", inTablet ? "h-2.5 w-2.5" : "h-3 w-3")} />
                  {errors.replyTo}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Scope & Budget Selectors */}
          <div className={cn("grid grid-cols-1", inTablet ? "gap-2" : "gap-3")}>
            <div>
              <span
                className={cn(
                  "block font-medium text-slate-700",
                  inTablet ? "mb-1 text-[8.8px]" : "mb-1.5 text-[12px]",
                )}
              >
                Hạng mục
              </span>
              <div className={cn("grid grid-cols-2 sm:grid-cols-4", inTablet ? "gap-1.5" : "gap-2")}>
                {SCOPES.map((item) => {
                  const active = scope === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setScope(item)}
                      className={cn(
                        "cursor-pointer border text-center font-medium transition-colors",
                        inTablet
                          ? "h-6.5 rounded-lg px-1.5 text-[8.2px]"
                          : "h-9 rounded-xl px-2.5 text-[12px]",
                        active
                          ? "border-[#0B172A] bg-[#0B172A] text-white"
                          : "border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-slate-300 hover:text-[#0B172A]",
                      )}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span
                className={cn(
                  "block font-medium text-slate-700",
                  inTablet ? "mb-1 text-[8.8px]" : "mb-1.5 text-[12px]",
                )}
              >
                Ngân sách dự kiến
              </span>
              <div className={cn("grid grid-cols-2 sm:grid-cols-4", inTablet ? "gap-1.5" : "gap-2")}>
                {BUDGETS.map((item) => {
                  const active = budget === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setBudget(item)}
                      className={cn(
                        "cursor-pointer border text-center font-medium transition-colors",
                        inTablet
                          ? "h-6.5 rounded-lg px-1.5 text-[8.2px]"
                          : "h-8.5 rounded-xl px-2.5 text-[12px]",
                        active
                          ? "border-[#0284C7] bg-sky-50 text-[#0284C7]"
                          : "border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-slate-300 hover:text-[#0B172A]",
                      )}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 3: Flex-Fill Message Textarea */}
          <div className="flex flex-1 flex-col">
            <label
              htmlFor={`${uid}-message`}
              className={cn(
                "block font-medium text-slate-700",
                inTablet ? "mb-1 text-[8.8px]" : "mb-1.5 text-[12px]",
              )}
            >
              Nội dung yêu cầu <span className="text-rose-500">*</span>
            </label>
            <textarea
              id={`${uid}-message`}
              name="message"
              rows={inTablet ? 2 : 4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message)
                  setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              placeholder={notePlaceholder}
              className={cn(
                "w-full flex-1 resize-none border bg-[#F8FAFC] leading-relaxed text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:bg-white",
                inTablet
                  ? "min-h-[48px] rounded-lg px-2.5 py-1.5 text-[9.5px]"
                  : "min-h-[104px] rounded-xl px-3.5 py-2.5 text-[13.5px]",
                errors.message
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-slate-200 focus:border-[#0284C7]",
              )}
            />
            {errors.message && (
              <p
                className={cn(
                  "mt-0.5 flex items-center gap-1 font-medium text-rose-600",
                  inTablet ? "text-[7.8px]" : "text-[11px]",
                )}
              >
                <AlertCircle className={cn("shrink-0", inTablet ? "h-2.5 w-2.5" : "h-3 w-3")} />
                {errors.message}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 border-t border-slate-100",
            inTablet ? "pt-2.5" : "pt-3.5",
          )}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {submitted && (
              <>
                <p
                  className={cn(
                    "inline-flex items-center gap-1.5 font-medium text-emerald-700",
                    inTablet ? "text-[8.8px]" : "text-[12.5px]",
                  )}
                >
                  <CheckCircle2 className={cn("shrink-0", inTablet ? "h-3 w-3" : "h-4 w-4")} />
                  <span>Đã tiếp nhận yêu cầu.</span>
                </p>
                {mailtoUrl && (
                  <a
                    href={mailtoUrl}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 font-medium text-slate-700 transition-colors hover:border-[#0284C7] hover:text-[#0284C7]",
                      inTablet ? "px-2 py-0.5 text-[7.8px]" : "px-2.5 py-1 text-[11.5px]",
                    )}
                  >
                    <Mail className={inTablet ? "h-2.5 w-2.5" : "h-3 w-3"} />
                    <span>Gửi qua Email</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopySubmission}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 font-medium text-slate-700 transition-colors hover:border-[#0284C7] hover:text-[#0284C7]",
                    inTablet ? "px-2 py-0.5 text-[7.8px]" : "px-2.5 py-1 text-[11.5px]",
                  )}
                >
                  <Copy className={inTablet ? "h-2.5 w-2.5" : "h-3 w-3"} />
                  <span>{copiedSummary ? "Đã chép" : "Sao chép"}</span>
                </button>
              </>
            )}
          </div>

          <button
            type="submit"
            onClick={(e) => triggerButtonPulse(e, "accent")}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-2 bg-[#0B172A] font-semibold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]",
              inTablet
                ? "h-7.5 rounded-lg px-4 text-[9.2px]"
                : "h-10 rounded-xl px-5 text-[13px]",
            )}
          >
            <Send className={inTablet ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
            <span>Gửi yêu cầu</span>
          </button>
        </div>
      </div>
    </form>
  );
}
