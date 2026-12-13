"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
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

export function ContactTabletForm({ compact = false }: { compact?: boolean }) {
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

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "flex h-full w-full flex-col justify-between bg-[#FAFCFF] text-[#0B172A]",
        compact ? "p-5" : "p-6 sm:p-7",
      )}
    >
      <div className="space-y-3.5">
        {/* Minimalist Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[12px] font-semibold tracking-[-0.01em] text-[#0B172A]">
              Yêu cầu hợp tác
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
            PHD Studio
          </span>
        </div>

        {/* Name + Reply Contact */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            >
              Họ tên / Doanh nghiệp <span className="text-rose-500">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="Nguyễn Văn A"
              className={cn(
                "h-9.5 w-full rounded-xl border bg-white px-3 text-[12.5px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                errors.name
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-slate-200 focus:border-[#0284C7]",
              )}
            />
            {errors.name && (
              <p className="mt-1 flex items-center gap-1 text-[10.5px] font-medium text-rose-600">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-reply"
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            >
              Email hoặc Số điện thoại <span className="text-rose-500">*</span>
            </label>
            <input
              id="contact-reply"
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
                "h-9.5 w-full rounded-xl border bg-white px-3 text-[12.5px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
                errors.replyTo
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-slate-200 focus:border-[#0284C7]",
              )}
            />
            {errors.replyTo && (
              <p className="mt-1 flex items-center gap-1 text-[10.5px] font-medium text-rose-600">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {errors.replyTo}
              </p>
            )}
          </div>
        </div>

        {/* Scope Selection */}
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-slate-700">
            Hạng mục
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SCOPES.map((item) => {
              const active = scope === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setScope(item)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                    active
                      ? "border-[#0B172A] bg-[#0B172A] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0B172A]",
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
            htmlFor="contact-message"
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Nội dung yêu cầu <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={compact ? 4 : 3}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message)
                setErrors((prev) => ({ ...prev, message: undefined }));
            }}
            placeholder="Mô tả ngắn mục tiêu sản phẩm hoặc thời gian dự kiến..."
            className={cn(
              "w-full resize-none rounded-xl border bg-white px-3 py-2 text-[12.5px] leading-relaxed text-[#0B172A] outline-none transition-colors placeholder:text-slate-400",
              errors.message
                ? "border-rose-400 focus:border-rose-500"
                : "border-slate-200 focus:border-[#0284C7]",
            )}
          />
          {errors.message && (
            <p className="mt-1 flex items-center gap-1 text-[10.5px] font-medium text-rose-600">
              <AlertCircle className="h-3 w-3 shrink-0" />
              {errors.message}
            </p>
          )}
        </div>
      </div>

      {/* Submit Bar */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
        {submitted ? (
          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            Đã sẵn sàng gửi yêu cầu.
          </p>
        ) : (
          <span className="text-[11px] text-slate-400">
            Phản hồi trong vòng 4 giờ
          </span>
        )}

        <button
          type="submit"
          onClick={(e) => triggerButtonPulse(e, "accent")}
          className="inline-flex h-9.5 cursor-pointer items-center gap-2 rounded-full bg-[#0B172A] px-5 text-[12px] font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Gửi yêu cầu</span>
        </button>
      </div>
    </form>
  );
}
