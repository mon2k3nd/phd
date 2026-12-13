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

  const formContent = (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "flex h-full w-full flex-col justify-between bg-[#F8FAFC] text-[#0B172A]",
        compact ? "p-5" : "px-10 pt-4 pb-3",
      )}
    >
      {/* iPadOS Status Bar */}
      {!compact && (
        <div className="flex items-center justify-between text-[11.5px] font-semibold tracking-tight text-slate-700 select-none">
          <span>9:41</span>
          <div className="flex items-center gap-2 text-slate-600">
            <Wifi className="h-3.5 w-3.5" />
            <div className="flex items-center gap-0.5">
              <div className="flex h-2.5 w-5 items-center rounded-[3px] border border-slate-400 p-[1.5px]">
                <div className="h-full w-full rounded-[1.5px] bg-slate-700" />
              </div>
              <div className="h-1 w-[1.5px] rounded-r bg-slate-400" />
            </div>
          </div>
        </div>
      )}

      {/* Centered High-DPI Sheet */}
      <div className={cn("mx-auto w-full", !compact && "my-auto max-w-[660px]")}>
        <div className="mb-5 flex items-center justify-between border-b border-slate-200/80 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[14px] font-semibold tracking-[-0.015em] text-[#0B172A]">
              Yêu cầu hợp tác
            </span>
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-400">
            PHD Studio
          </span>
        </div>

        <div className="space-y-4">
          {/* Name + Reply Contact */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${uid}-name`}
                className="mb-1.5 block text-[12px] font-medium text-slate-600"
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
                  "h-10 w-full rounded-xl border bg-white px-3.5 text-[13.5px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                  errors.name
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-200/90 focus:border-[#0284C7]",
                )}
              />
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${uid}-reply`}
                className="mb-1.5 block text-[12px] font-medium text-slate-600"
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
                  "h-10 w-full rounded-xl border bg-white px-3.5 text-[13.5px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                  errors.replyTo
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-200/90 focus:border-[#0284C7]",
                )}
              />
              {errors.replyTo && (
                <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.replyTo}
                </p>
              )}
            </div>
          </div>

          {/* iPadOS Segmented Control for Scope */}
          <div>
            <span className="mb-1.5 block text-[12px] font-medium text-slate-600">
              Hạng mục
            </span>
            <div className="inline-flex w-full flex-wrap gap-1 rounded-xl bg-slate-200/70 p-1 sm:w-auto">
              {SCOPES.map((item) => {
                const active = scope === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setScope(item)}
                    className={cn(
                      "flex-1 cursor-pointer rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-all sm:flex-initial",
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
              className="mb-1.5 block text-[12px] font-medium text-slate-600"
            >
              Nội dung yêu cầu <span className="text-rose-500">*</span>
            </label>
            <textarea
              id={`${uid}-message`}
              name="message"
              rows={compact ? 4 : 4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message)
                  setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              placeholder="Mô tả ngắn mục tiêu sản phẩm hoặc thời gian dự kiến..."
              className={cn(
                "w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                errors.message
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-slate-200/90 focus:border-[#0284C7]",
              )}
            />
            {errors.message && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {errors.message}
              </p>
            )}
          </div>

          {/* Submit Row */}
          <div className="flex items-center justify-between gap-3 pt-1">
            {submitted ? (
              <p className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Đã sẵn sàng gửi yêu cầu.
              </p>
            ) : (
              <span className="text-[12px] text-slate-400">
                Phản hồi trong vòng 4 giờ
              </span>
            )}

            <button
              type="submit"
              onClick={(e) => triggerButtonPulse(e, "accent")}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#0B172A] px-5 text-[13px] font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Gửi yêu cầu</span>
            </button>
          </div>
        </div>
      </div>

      {/* iPadOS Home Indicator */}
      {!compact && (
        <div className="pt-2">
          <div className="mx-auto h-1 w-28 rounded-full bg-slate-900/18" />
        </div>
      )}
    </form>
  );

  if (!inTablet) return formContent;

  // High-DPI 828x564 canvas scaled to 0.72 inside PSCR_W=596 x PSCR_H=406 so typography renders at crisp 1:1 native size when tablet is ~820px wide
  return (
    <div
      style={{
        width: 828,
        height: 564,
        transform: "scale(0.7198)",
        transformOrigin: "top left",
      }}
    >
      {formContent}
    </div>
  );
}
