"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react";
import type { SdlcStageConfig, SiteConfig } from "@/types/site";
import { cn } from "@/components/ui/cn";
import {
  FieldGroup,
  GLASS_PANEL,
  GlassInput,
  GlassTextarea,
  PILL_PRIMARY,
  type ToastVariant,
} from "../AdminUi";

function renumberSteps(stages: SdlcStageConfig[]): SdlcStageConfig[] {
  return stages.map((stage, idx) => ({
    ...stage,
    step: String(idx + 1).padStart(2, "0"),
  }));
}

export function SdlcStagesModule({
  draft,
  onChange,
  onNotify,
}: {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onNotify: (title: string, description?: string, variant?: ToastVariant) => void;
}) {
  const stages = draft.sdlcStages ?? [];
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  const setStages = (nextStages: SdlcStageConfig[]) => {
    onChange({ ...draft, sdlcStages: nextStages });
  };

  const handleAddStage = () => {
    const nextStep = String(stages.length + 1).padStart(2, "0");
    const created: SdlcStageConfig = {
      step: nextStep,
      short: `Bước ${nextStep}`,
      title: "Giai đoạn triển khai mới",
      en: "New Stage",
      provider: "Mô tả công việc đội ngũ PHD Developer trực tiếp thực hiện.",
      client: "Mô tả phần phối hợp hoặc duyệt xác nhận từ phía khách hàng.",
      output: "Tài liệu hoặc sản phẩm bàn giao sau khi hoàn tất giai đoạn này.",
    };
    const next = [...stages, created];
    setStages(next);
    setExpandedIdx(next.length - 1);
    onNotify("Đã thêm bước quy trình mới", `Bước ${nextStep}`, "info");
  };

  const updateStage = (idx: number, patch: Partial<SdlcStageConfig>) => {
    setStages(stages.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const moveStage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= stages.length) return;
    const copy = [...stages];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setStages(renumberSteps(copy));
    if (expandedIdx === idx) setExpandedIdx(target);
    else if (expandedIdx === target) setExpandedIdx(idx);
  };

  const deleteStage = (idx: number) => {
    const removed = stages[idx];
    const remaining = renumberSteps(stages.filter((_, i) => i !== idx));
    setStages(remaining);
    if (expandedIdx === idx) {
      setExpandedIdx(remaining.length > 0 ? Math.min(idx, remaining.length - 1) : null);
    } else if (expandedIdx !== null && expandedIdx > idx) {
      setExpandedIdx(expandedIdx - 1);
    }
    onNotify(
      "Đã xóa giai đoạn",
      removed ? `${removed.step} · ${removed.title}` : undefined,
      "info",
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Quick Pill Step Strip */}
      <div className={cn(GLASS_PANEL, "p-5 sm:p-7")}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[22px]">
              Quy trình 7 bước Triển khai (SDLC)
            </h2>
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-slate-600">
              Chọn từng bước để chỉnh nội dung Bên làm, Khách hàng và Đầu ra hiển thị tại mục <strong className="text-[#0B172A]">Liên hệ</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddStage}
            className={cn(PILL_PRIMARY, "px-5 py-2.5 text-[13.5px]")}
          >
            <Plus className="h-4 w-4" />
            <span>Thêm bước mới</span>
          </button>
        </div>

        {/* Interactive Step Pills matching homepage */}
        {stages.length === 0 ? (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
            Không được để trống: Quy trình SDLC cần ít nhất 1 giai đoạn.
          </p>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-sky-950/[0.07] pt-4">
            {stages.map((stage, idx) => {
              const active = expandedIdx === idx;
              const stageHasError =
                !stage.short.trim() ||
                !stage.title.trim() ||
                !stage.provider.trim() ||
                !stage.client.trim() ||
                !stage.output.trim();
              return (
                <button
                  key={`${stage.step}-${idx}`}
                  type="button"
                  onClick={() => setExpandedIdx(active ? null : idx)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
                    active
                      ? "border-[#0284C7] bg-[#0284C7] text-white shadow-sm"
                      : stageHasError
                        ? "border-red-300 bg-red-50/85 text-red-800 hover:border-red-400"
                        : "border-sky-950/[0.11] bg-white/85 text-[#0B172A] hover:border-[#0284C7]/45 hover:text-[#0284C7]",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[11px]",
                      active
                        ? "text-sky-100"
                        : stageHasError
                          ? "text-red-600"
                          : "text-[#0284C7]",
                    )}
                  >
                    {stage.step}
                  </span>
                  <span>{stage.short || stage.title || "Chưa đặt tên"}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Stage Accordion Cards */}
      <div className="space-y-3">
        {stages.map((stage, idx) => {
          const isOpen = expandedIdx === idx;
          const shortMissing = !stage.short.trim();
          const titleMissing = !stage.title.trim();
          const providerMissing = !stage.provider.trim();
          const clientMissing = !stage.client.trim();
          const outputMissing = !stage.output.trim();
          const stageErrorCount = [
            shortMissing,
            titleMissing,
            providerMissing,
            clientMissing,
            outputMissing,
          ].filter(Boolean).length;
          return (
            <article
              key={`${stage.step}-${idx}`}
              className={cn(GLASS_PANEL, "overflow-hidden")}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setExpandedIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100/85 font-mono text-[13.5px] font-bold text-[#0284C7]">
                    {stage.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[15.5px] font-semibold text-[#0B172A]">
                        {stage.title || "Chưa đặt tiêu đề"}
                      </h3>
                      <span className="rounded-full border border-sky-950/[0.08] bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {stage.short || "Thiếu nhãn"}
                      </span>
                      {stageErrorCount > 0 && (
                        <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                          Thiếu {stageErrorCount} mục
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-slate-500">
                      {stage.en} · Đầu ra: {stage.output}
                    </p>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform duration-200",
                      isOpen && "rotate-180 text-[#0284C7]",
                    )}
                  />
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStage(idx, -1)}
                    aria-label="Di chuyển bước lên"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-600 transition hover:border-[#0284C7]/45 hover:text-[#0284C7] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === stages.length - 1}
                    onClick={() => moveStage(idx, 1)}
                    aria-label="Di chuyển bước xuống"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-600 transition hover:border-[#0284C7]/45 hover:text-[#0284C7] disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStage(idx)}
                    aria-label="Xóa bước quy trình"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden border-t border-sky-950/[0.07]"
                  >
                    <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-12">
                      <FieldGroup label="Số bước" className="md:col-span-2">
                        <GlassInput
                          value={stage.step}
                          onChange={(e) =>
                            updateStage(idx, { step: e.target.value })
                          }
                          className="font-mono font-semibold"
                        />
                      </FieldGroup>

                      <FieldGroup
                        label="Nhãn ngắn *"
                        className="md:col-span-4"
                      >
                        <GlassInput
                          value={stage.short}
                          onChange={(e) =>
                            updateStage(idx, { short: e.target.value })
                          }
                          placeholder="Phân tích yêu cầu"
                          className={
                            shortMissing
                              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                              : undefined
                          }
                        />
                        {shortMissing && (
                          <p className="text-[11.5px] font-medium text-red-600">
                            Không được để trống
                          </p>
                        )}
                      </FieldGroup>

                      <FieldGroup
                        label="Tiêu đề đầy đủ *"
                        className="md:col-span-6"
                      >
                        <GlassInput
                          value={stage.title}
                          onChange={(e) =>
                            updateStage(idx, { title: e.target.value })
                          }
                          placeholder="Tiếp nhận & Phân tích yêu cầu"
                          className={
                            titleMissing
                              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                              : undefined
                          }
                        />
                        {titleMissing && (
                          <p className="text-[11.5px] font-medium text-red-600">
                            Không được để trống
                          </p>
                        )}
                      </FieldGroup>

                      <FieldGroup
                        label="Phụ đề tiếng Anh"
                        className="md:col-span-12"
                      >
                        <GlassInput
                          value={stage.en}
                          onChange={(e) =>
                            updateStage(idx, { en: e.target.value })
                          }
                          placeholder="Requirement Analysis"
                        />
                      </FieldGroup>

                      <FieldGroup
                        label="Bên làm (PHD Developer) *"
                        className="md:col-span-4"
                      >
                        <GlassTextarea
                          value={stage.provider}
                          onChange={(e) =>
                            updateStage(idx, { provider: e.target.value })
                          }
                          className={cn(
                            "min-h-[108px]",
                            providerMissing &&
                              "border-red-400 focus:border-red-500 focus:ring-red-200",
                          )}
                        />
                        {providerMissing && (
                          <p className="text-[11.5px] font-medium text-red-600">
                            Không được để trống
                          </p>
                        )}
                      </FieldGroup>

                      <FieldGroup
                        label="Khách hàng phối hợp *"
                        className="md:col-span-4"
                      >
                        <GlassTextarea
                          value={stage.client}
                          onChange={(e) =>
                            updateStage(idx, { client: e.target.value })
                          }
                          className={cn(
                            "min-h-[108px]",
                            clientMissing &&
                              "border-red-400 focus:border-red-500 focus:ring-red-200",
                          )}
                        />
                        {clientMissing && (
                          <p className="text-[11.5px] font-medium text-red-600">
                            Không được để trống
                          </p>
                        )}
                      </FieldGroup>

                      <FieldGroup
                        label="Đầu ra bàn giao *"
                        className="md:col-span-4"
                      >
                        <GlassTextarea
                          value={stage.output}
                          onChange={(e) =>
                            updateStage(idx, { output: e.target.value })
                          }
                          className={cn(
                            "min-h-[108px]",
                            outputMissing &&
                              "border-red-400 focus:border-red-500 focus:ring-red-200",
                          )}
                        />
                        {outputMissing && (
                          <p className="text-[11.5px] font-medium text-red-600">
                            Không được để trống
                          </p>
                        )}
                      </FieldGroup>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          );
        })}
      </div>
    </div>
  );
}
