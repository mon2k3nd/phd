"use client";

import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/components/ui/cn";

export const GLASS_PANEL =
  "bg-white/86 backdrop-blur-xl border border-sky-950/[0.09] rounded-[28px] shadow-[0_22px_60px_rgba(12,74,110,0.11)] ring-1 ring-inset ring-white/95";

export const GLASS_SUBCARD =
  "rounded-[22px] border border-sky-950/[0.08] bg-white/74 shadow-[0_8px_28px_rgba(12,74,110,0.06)] ring-1 ring-inset ring-white/90";

export const PILL_PRIMARY =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B172A] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_8px_22px_rgba(11,23,42,0.18)] transition-all duration-200 hover:bg-[#0284C7] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";

export const PILL_SECONDARY =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-sky-950/[0.12] bg-white/90 px-3.5 py-2 text-[13px] font-medium text-[#0B172A] shadow-[0_4px_14px_rgba(12,74,110,0.06)] transition-all duration-200 hover:border-[#0284C7]/45 hover:bg-white hover:text-[#0284C7] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";

export const PILL_DANGER =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50/90 px-3.5 py-2 text-[13px] font-medium text-red-700 transition-all duration-200 hover:border-red-300 hover:bg-red-100/90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";

/**
 * Bespoke geometric P brand monogram matching Header.tsx 1-to-1.
 */
export function ArchitecturalMark({
  accentColor = "#0284C7",
  size = 20,
}: {
  accentColor?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3 3.25H10.8C13.85 3.25 16 5.1 16 7.85C16 10.6 13.85 12.45 10.8 12.45H6.2V16.75H3V3.25ZM6.2 6.1V9.6H10.45C11.85 9.6 12.75 8.9 12.75 7.85C12.75 6.8 11.85 6.1 10.45 6.1H6.2Z"
        fill="currentColor"
      />
      <path
        d="M11.15 13.95H16.85L15.1 16.75H9.4L11.15 13.95Z"
        style={{ fill: accentColor }}
      />
    </svg>
  );
}

export function GlassSectionCard({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(GLASS_PANEL, "p-5 sm:p-7", className)}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-sky-950/[0.07] pb-4">
        <div className="min-w-0 space-y-1">
          <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[21px]">
            {title}
          </h2>
          {description && (
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-slate-600">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

export function FieldGroup({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#0B172A]"
        >
          {label}
        </label>
        {hint && (
          <span className="text-[11.5px] text-slate-500">{hint}</span>
        )}
      </div>
      {children}
    </div>
  );
}

const INPUT_BASE =
  "w-full rounded-2xl border border-sky-950/[0.12] bg-white/92 px-3.5 py-2.5 text-[13.5px] text-[#0B172A] placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(12,74,110,0.03)] transition-all duration-150 focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0284C7]/14";

export function GlassInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(INPUT_BASE, className)} />;
}

export function GlassTextarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(INPUT_BASE, "min-h-[86px] resize-y leading-relaxed", className)}
    />
  );
}

export function GlassSelect({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(INPUT_BASE, "cursor-pointer pr-8", className)}
    >
      {children}
    </select>
  );
}

export type ToastVariant = "success" | "info" | "error";

export interface AdminToast {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: AdminToast[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-5 z-[80] flex w-[min(390px,calc(100vw-2rem))] flex-col gap-2.5 sm:right-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === "error"
              ? AlertCircle
              : toast.variant === "info"
                ? Info
                : CheckCircle2;
          const iconTone =
            toast.variant === "error"
              ? "text-red-600 bg-red-50"
              : toast.variant === "info"
                ? "text-[#0284C7] bg-sky-50"
                : "text-emerald-600 bg-emerald-50";

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-start gap-3 rounded-[22px] border border-sky-950/[0.10] bg-white/94 p-3.5 shadow-[0_18px_46px_rgba(12,74,110,0.16)] ring-1 ring-inset ring-white backdrop-blur-xl"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  iconTone,
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#0B172A]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 text-[12px] leading-relaxed text-slate-600">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Đóng thông báo"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-sky-950/[0.06] hover:text-[#0B172A]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export interface UploadedMediaResult {
  ok: boolean;
  url?: string;
  filename?: string;
  kind?: "image" | "video";
  error?: string;
}

export async function uploadAdminMedia(
  file: File,
): Promise<UploadedMediaResult> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = (await res.json()) as UploadedMediaResult;
    if (!res.ok || !data.ok || !data.url) {
      return {
        ok: false,
        error: data.error ?? "Không thể tải tệp lên máy chủ.",
      };
    }
    return data;
  } catch {
    return {
      ok: false,
      error: "Lỗi kết nối khi tải tệp lên máy chủ.",
    };
  }
}
