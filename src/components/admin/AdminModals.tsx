"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  FileJson,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import {
  GLASS_PANEL,
  GlassTextarea,
  PILL_DANGER,
  PILL_PRIMARY,
  PILL_SECONDARY,
} from "./AdminUi";

export function RestoreModal({
  open,
  onClose,
  onImportJson,
  onResetDefaults,
}: {
  open: boolean;
  onClose: () => void;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onResetDefaults: () => void;
}) {
  const [mode, setMode] = useState<"import" | "reset">("import");
  const [rawJson, setRawJson] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      setRawJson(text);
      setError(null);
    } catch {
      setError("Không thể đọc nội dung tệp JSON đã chọn.");
    }
  };

  const handleApplyImport = () => {
    if (!rawJson.trim()) {
      setError("Vui lòng chọn tệp hoặc dán nội dung JSON trước khi khôi phục.");
      return;
    }
    const res = onImportJson(rawJson);
    if (res.ok) {
      setRawJson("");
      setError(null);
      onClose();
    } else {
      setError(res.error ?? "Dữ liệu JSON không hợp lệ.");
    }
  };

  const handleReset = () => {
    onResetDefaults();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0B172A]/28 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="restore-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={cn(GLASS_PANEL, "w-full max-w-xl bg-white/95 p-6")}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="restore-modal-title"
                  className="text-[19px] font-semibold tracking-[-0.025em] text-[#0B172A]"
                >
                  Khôi phục cấu hình
                </h2>
                <p className="mt-1 text-[13px] text-slate-600">
                  Nhập lại bản sao lưu JSON trước đó hoặc đưa toàn bộ website về cấu hình mặc định.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-sky-950/[0.06] hover:text-[#0B172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="mt-4 inline-flex rounded-full border border-sky-950/[0.09] bg-sky-50/70 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("import");
                  setError(null);
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
                  mode === "import"
                    ? "bg-[#0B172A] text-white shadow-sm"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                <FileJson className="h-3.5 w-3.5" />
                <span>Nhập bản sao lưu JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("reset");
                  setError(null);
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
                  mode === "reset"
                    ? "bg-red-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-red-700",
                )}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Đưa về mặc định gốc</span>
              </button>
            </div>

            {mode === "import" ? (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-sky-950/[0.16] bg-sky-50/45 px-4 py-3">
                  <div className="text-[12.5px] text-slate-600">
                    Chọn file <span className="font-mono font-medium text-[#0B172A]">.json</span> đã tải từ nút Sao lưu
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      void handleFilePick(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(PILL_SECONDARY, "py-1.5 text-[12.5px]")}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Chọn tệp JSON</span>
                  </button>
                </div>

                <GlassTextarea
                  value={rawJson}
                  onChange={(e) => {
                    setRawJson(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder='Dán nội dung cấu hình JSON tại đây ({ "brand": ..., "showcaseProjects": ... })'
                  className="min-h-[180px] font-mono text-[12px]"
                />

                {error && (
                  <p className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className={PILL_SECONDARY}
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyImport}
                    className={PILL_PRIMARY}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Áp dụng cấu hình JSON</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/75 p-4 text-[13px] leading-relaxed text-amber-950">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">
                      Khôi phục toàn bộ website về cấu hình gốc?
                    </p>
                    <p className="mt-1 text-amber-900/85">
                      Mọi tùy chỉnh dự án, ảnh Hero, quy trình 7 bước, nút kỹ thuật và thông tin liên hệ đã lưu trên máy chủ sẽ quay về mặc định ban đầu. Nên bấm <strong>Sao lưu</strong> trước nếu bạn muốn giữ lại bản hiện tại.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className={PILL_SECONDARY}
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className={PILL_DANGER}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Xác nhận khôi phục mặc định</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
