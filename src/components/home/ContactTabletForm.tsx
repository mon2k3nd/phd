"use client";

import { useId, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Send, Wifi } from "lucide-react";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { cn } from "@/components/ui/cn";

const TARGET_EMAIL = "mon2k3nd@gmail.com";

const SCOPES = [
  "Mobile App",
  "Web / SaaS",
  "Hệ thống Doanh nghiệp",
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
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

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
      "",
      "Nội dung chi tiết:",
      cleanMsg,
    ].join("\n");

    window.location.href = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  // Authored natively at PSCR_W=546 x PSCR_H=378 (no CSS double-scaling!) so ScaledStage scales crisply once
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "flex h-full w-full flex-col justify-between bg-[#F8FAFC] text-[#0B172A]",
        inTablet ? "px-6 pt-2.5 pb-2" : compact ? "p-5" : "p-6",
      )}
    >
      {/* iPadOS Status Bar */}
      {!compact && (
        <div className="flex items-center justify-between text-[8.5px] font-semibold tracking-tight text-slate-700 select-none">
          <span>9:41</span>
          <div className="flex items-center gap-1.5 text-slate-600">
            <Wifi className="h-2.5 w-2.5" />
            <div className="flex items-center gap-0.5">
              <div className="flex h-[8px] w-3.5 items-center rounded-[2px] border border-slate-400 p-[1px]">
                <div className="h-full w-full rounded-[1px] bg-slate-700" />
              </div>
              <div className="h-[3.5px] w-[1px] rounded-r bg-slate-400" />
            </div>
          </div>
        </div>
      )}

      {/* Centered Sheet */}
      <div className={cn("mx-auto w-full", inTablet && "my-auto max-w-[440px]")}>
        <div
          className={cn(
            "flex items-center justify-between border-b border-slate-200/80",
            inTablet ? "mb-3 pb-2" : "mb-4 pb-2.5",
          )}
        >
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span
              className={cn(
                "font-semibold tracking-[-0.015em] text-[#0B172A]",
                inTablet ? "text-[10.5px]" : "text-[13px]",
              )}
            >
              Yêu cầu hợp tác
            </span>
          </div>
          <span
            className={cn(
              "font-mono uppercase tracking-[0.16em] text-slate-400",
              inTablet ? "text-[7.5px]" : "text-[10px]",
            )}
          >
            PHD Studio
          </span>
        </div>

        <div className={inTablet ? "space-y-2.5" : "space-y-3.5"}>
          {/* Name + Reply Contact */}
          <div className={cn("grid grid-cols-1 sm:grid-cols-2", inTablet ? "gap-2.5" : "gap-3")}>
            <div>
              <label
                htmlFor={`${uid}-name`}
                className={cn(
                  "block font-medium text-slate-600",
                  inTablet ? "mb-1 text-[8.5px]" : "mb-1 text-[11.5px]",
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
                placeholder="Nguyễn Văn A"
                className={cn(
                  "w-full border bg-white text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                  inTablet
                    ? "h-7 rounded-lg px-2.5 text-[9.5px]"
                    : "h-9.5 rounded-xl px-3 text-[13px]",
                  errors.name
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-200/90 focus:border-[#0284C7]",
                )}
              />
              {errors.name && (
                <p
                  className={cn(
                    "mt-0.5 flex items-center gap-1 font-medium text-rose-600",
                    inTablet ? "text-[7.5px]" : "text-[10.5px]",
                  )}
                >
                  <AlertCircle className={cn("shrink-0", inTablet ? "h-2 w-2" : "h-3 w-3")} />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${uid}-reply`}
                className={cn(
                  "block font-medium text-slate-600",
                  inTablet ? "mb-1 text-[8.5px]" : "mb-1 text-[11.5px]",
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
                placeholder="email@domain.com / 09xx..."
                className={cn(
                  "w-full border bg-white text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                  inTablet
                    ? "h-7 rounded-lg px-2.5 text-[9.5px]"
                    : "h-9.5 rounded-xl px-3 text-[13px]",
                  errors.replyTo
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-200/90 focus:border-[#0284C7]",
                )}
              />
              {errors.replyTo && (
                <p
                  className={cn(
                    "mt-0.5 flex items-center gap-1 font-medium text-rose-600",
                    inTablet ? "text-[7.5px]" : "text-[10.5px]",
                  )}
                >
                  <AlertCircle className={cn("shrink-0", inTablet ? "h-2 w-2" : "h-3 w-3")} />
                  {errors.replyTo}
                </p>
              )}
            </div>
          </div>

          {/* iPadOS Segmented Control for Scope */}
          <div>
            <span
              className={cn(
                "block font-medium text-slate-600",
                inTablet ? "mb-1 text-[8.5px]" : "mb-1 text-[11.5px]",
              )}
            >
              Hạng mục
            </span>
            <div
              className={cn(
                "inline-flex w-full flex-wrap bg-slate-200/70 sm:w-auto",
                inTablet ? "gap-0.5 rounded-lg p-[2.5px]" : "gap-1 rounded-xl p-1",
              )}
            >
              {SCOPES.map((item) => {
                const active = scope === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setScope(item)}
                    className={cn(
                      "flex-1 cursor-pointer font-medium whitespace-nowrap transition-all sm:flex-initial",
                      inTablet
                        ? "rounded-md px-2.5 py-1 text-[8.8px]"
                        : "rounded-lg px-3 py-1.5 text-[12px]",
                      active
                        ? "bg-white text-[#0B172A] shadow-xs"
                        : "text-slate-600 hover:text-[#0B172A]",
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor={`${uid}-message`}
              className={cn(
                "block font-medium text-slate-600",
                inTablet ? "mb-1 text-[8.5px]" : "mb-1 text-[11.5px]",
              )}
            >
              Nội dung yêu cầu <span className="text-rose-500">*</span>
            </label>
            <textarea
              id={`${uid}-message`}
              name="message"
              rows={inTablet ? 3 : 4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message)
                  setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              placeholder="Mô tả ngắn mục tiêu sản phẩm hoặc thời gian dự kiến..."
              className={cn(
                "w-full resize-none border bg-white leading-relaxed text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                inTablet
                  ? "rounded-lg px-2.5 py-1.5 text-[9.5px]"
                  : "rounded-xl px-3 py-2 text-[13px]",
                errors.message
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-slate-200/90 focus:border-[#0284C7]",
              )}
            />
            {errors.message && (
              <p
                className={cn(
                  "mt-0.5 flex items-center gap-1 font-medium text-rose-600",
                  inTablet ? "text-[7.5px]" : "text-[10.5px]",
                )}
              >
                <AlertCircle className={cn("shrink-0", inTablet ? "h-2 w-2" : "h-3 w-3")} />
                {errors.message}
              </p>
            )}
          </div>

          {/* Submit Row */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            {submitted ? (
              <p
                className={cn(
                  "inline-flex items-center gap-1 font-medium text-emerald-700",
                  inTablet ? "text-[8.8px]" : "text-[12px]",
                )}
              >
                <CheckCircle2 className={cn("shrink-0", inTablet ? "h-2.5 w-2.5" : "h-3.5 w-3.5")} />
                Đã sẵn sàng gửi yêu cầu.
              </p>
            ) : (
              <span className={cn("text-slate-400", inTablet ? "text-[8.5px]" : "text-[11.5px]")}>
                Phản hồi trong vòng 4 giờ
              </span>
            )}

            <button
              type="submit"
              onClick={(e) => triggerButtonPulse(e, "accent")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 bg-[#0B172A] font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98]",
                inTablet
                  ? "h-7 rounded-lg px-3.5 text-[9.2px]"
                  : "h-9.5 rounded-xl px-5 text-[12.5px]",
              )}
            >
              <Send className={inTablet ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
              <span>Gửi yêu cầu</span>
            </button>
          </div>
        </div>
      </div>

      {/* iPadOS Home Indicator */}
      {!compact && (
        <div className="pt-1">
          <div className="mx-auto h-[3px] w-20 rounded-full bg-slate-900/18" />
        </div>
      )}
    </form>
  );
}
