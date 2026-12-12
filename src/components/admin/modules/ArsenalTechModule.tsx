"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  ArsenalMetricConfig,
  ArsenalTechNodeConfig,
  SiteConfig,
} from "@/types/site";
import { cn } from "@/components/ui/cn";
import {
  FieldGroup,
  GLASS_SUBCARD,
  GlassInput,
  GlassSectionCard,
  GlassTextarea,
  PILL_SECONDARY,
} from "../AdminUi";

const TOPOLOGY_LAYERS = ["Frontend", "Backend", "Data", "Cloud"] as const;

export function ArsenalTechModule({
  draft,
  onChange,
}: {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
}) {
  const metrics = draft.arsenalMetrics ?? [];
  const nodes = draft.arsenalNodes ?? [];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    nodes[0]?.id ?? "",
  );

  const activeNode =
    nodes.find((n) => n.id === selectedNodeId) ?? nodes[0] ?? null;

  const setMetrics = (nextMetrics: ArsenalMetricConfig[]) => {
    onChange({ ...draft, arsenalMetrics: nextMetrics });
  };

  const updateMetric = (idx: number, patch: Partial<ArsenalMetricConfig>) => {
    setMetrics(metrics.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const addMetric = () => {
    setMetrics([...metrics, { value: "99.9", suffix: "%", label: "uptime" }]);
  };

  const removeMetric = (idx: number) => {
    setMetrics(metrics.filter((_, i) => i !== idx));
  };

  const updateNode = (
    id: string,
    patch: Partial<ArsenalTechNodeConfig>,
  ) => {
    onChange({
      ...draft,
      arsenalNodes: nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    });
  };

  return (
    <div className="space-y-5">
      {/* 1. Proof Metrics */}
      <GlassSectionCard
        title="Chỉ số Năng lực (Proof Metrics)"
        description="Hiển thị tại mục Kiến trúc & Kỹ thuật (#arsenal)."
        actions={
          <button
            type="button"
            onClick={addMetric}
            className={PILL_SECONDARY}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm chỉ số</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {metrics.map((metric, idx) => {
            const valueMissing = !metric.value.trim();
            const labelMissing = !metric.label.trim();
            return (
              <div
                key={idx}
                className={cn(GLASS_SUBCARD, "relative space-y-3 p-4")}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0284C7] uppercase">
                    Chỉ số #{idx + 1}
                  </span>
                  {metrics.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMetric(idx)}
                      aria-label={`Xóa chỉ số ${idx + 1}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <FieldGroup label="Giá trị *">
                    <GlassInput
                      value={metric.value}
                      onChange={(e) =>
                        updateMetric(idx, { value: e.target.value })
                      }
                      placeholder="9"
                      className={cn(
                        "font-mono font-semibold",
                        valueMissing &&
                          "border-red-400 focus:border-red-500 focus:ring-red-200",
                      )}
                    />
                    {valueMissing && (
                      <p className="text-[11px] font-medium text-red-600">
                        Không được để trống
                      </p>
                    )}
                  </FieldGroup>
                  <FieldGroup label="Hậu tố">
                    <GlassInput
                      value={metric.suffix}
                      onChange={(e) =>
                        updateMetric(idx, { suffix: e.target.value })
                      }
                      placeholder="+"
                      className="font-mono font-semibold"
                    />
                  </FieldGroup>
                </div>

                <FieldGroup label="Nhãn đơn vị *">
                  <GlassInput
                    value={metric.label}
                    onChange={(e) => updateMetric(idx, { label: e.target.value })}
                    placeholder="năm"
                    className={
                      labelMissing
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : undefined
                    }
                  />
                  {labelMissing && (
                    <p className="text-[11px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>

                <div className="rounded-xl bg-[#07142D] px-3.5 py-2.5 text-white">
                  <span className="text-[22px] font-semibold tracking-[-0.03em]">
                    {metric.value}
                    <span className="text-sky-300">{metric.suffix}</span>
                  </span>{" "}
                  <span className="text-[12.5px] text-slate-300">
                    {metric.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </GlassSectionCard>

      {/* 2. 8 System Topology Nodes */}
      <GlassSectionCard
        title="Sơ đồ 8 Nút Công nghệ (System Topology)"
        description="Chọn nút công nghệ để chỉnh vai trò, thông số và đoạn mã minh họa."
      >
        {nodes.length === 0 || !activeNode ? (
          <p className="text-[13.5px] text-slate-500">
            Chưa có cấu hình nút công nghệ nào. Hãy khôi phục mặc định để nạp 8 nút chuẩn.
          </p>
        ) : (
          <div className="space-y-6">
            {/* Node Selector Chips */}
            <div className="flex flex-wrap gap-2">
              {nodes.map((node) => {
                const selected = node.id === activeNode.id;
                const nodeHasError =
                  !node.name.trim() || !node.role.trim() || !node.note.trim();
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-all",
                      selected
                        ? "border-[#0B172A] bg-[#0B172A] text-white shadow-[0_8px_22px_rgba(11,23,42,0.18)]"
                        : nodeHasError
                          ? "border-red-300 bg-red-50/85 text-red-800 hover:border-red-400"
                          : "border-sky-950/[0.10] bg-white/88 text-[#0B172A] hover:border-[#0284C7]/45 hover:bg-white",
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={node.icon}
                        alt=""
                        width={16}
                        height={16}
                        className="h-4 w-4 object-contain"
                      />
                    </span>
                    <span>{node.name || node.id}</span>
                    {nodeHasError && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-red-500"
                      />
                    )}
                    <span
                      className={cn(
                        "text-[11px] font-medium",
                        selected ? "text-sky-200" : "text-slate-400",
                      )}
                    >
                      {node.layer}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Node Split Editor + Live Night-Sky Preview */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-7">
                <FieldGroup label="Tên công nghệ *">
                  <GlassInput
                    value={activeNode.name}
                    onChange={(e) =>
                      updateNode(activeNode.id, { name: e.target.value })
                    }
                    className={
                      !activeNode.name.trim()
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : undefined
                    }
                  />
                  {!activeNode.name.trim() && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>

                <FieldGroup label="Tầng kiến trúc (Layer)">
                  <select
                    value={activeNode.layer}
                    onChange={(e) =>
                      updateNode(activeNode.id, { layer: e.target.value })
                    }
                    className="w-full cursor-pointer rounded-2xl border border-sky-950/[0.12] bg-white/92 px-3.5 py-2.5 text-[13.5px] text-[#0B172A] focus:border-[#0284C7] focus:outline-none focus:ring-3 focus:ring-[#0284C7]/14"
                  >
                    {TOPOLOGY_LAYERS.map((layer) => (
                      <option key={layer} value={layer}>
                        {layer}
                      </option>
                    ))}
                  </select>
                </FieldGroup>

                <FieldGroup label="Vai trò ngắn *">
                  <GlassInput
                    value={activeNode.role}
                    onChange={(e) =>
                      updateNode(activeNode.id, { role: e.target.value })
                    }
                    placeholder="Web & Edge SSR"
                    className={
                      !activeNode.role.trim()
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : undefined
                    }
                  />
                  {!activeNode.role.trim() && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>

                <FieldGroup label="Màu tín hiệu (Accent Hex)">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={
                        /^#[0-9a-fA-F]{6}$/.test(activeNode.accentHex)
                          ? activeNode.accentHex
                          : "#38BDF8"
                      }
                      onChange={(e) =>
                        updateNode(activeNode.id, { accentHex: e.target.value })
                      }
                      aria-label="Chọn màu tín hiệu"
                      className="h-10 w-11 shrink-0 cursor-pointer rounded-xl border border-sky-950/[0.12] bg-white p-1"
                    />
                    <GlassInput
                      value={activeNode.accentHex}
                      onChange={(e) =>
                        updateNode(activeNode.id, { accentHex: e.target.value })
                      }
                      className="font-mono text-[13px]"
                    />
                  </div>
                </FieldGroup>

                <FieldGroup label="Thông số nổi bật (Metric Value)">
                  <GlassInput
                    value={activeNode.metricValue}
                    onChange={(e) =>
                      updateNode(activeNode.id, { metricValue: e.target.value })
                    }
                    placeholder="0.6s"
                    className="font-mono font-semibold"
                  />
                </FieldGroup>

                <FieldGroup label="Nhãn thông số (Metric Label)">
                  <GlassInput
                    value={activeNode.metricLabel}
                    onChange={(e) =>
                      updateNode(activeNode.id, { metricLabel: e.target.value })
                    }
                    placeholder="LCP Edge"
                  />
                </FieldGroup>

                <FieldGroup
                  label="Ghi chú kỹ thuật *"
                  className="sm:col-span-2"
                >
                  <GlassTextarea
                    value={activeNode.note}
                    onChange={(e) =>
                      updateNode(activeNode.id, { note: e.target.value })
                    }
                    className={cn(
                      "min-h-[72px]",
                      !activeNode.note.trim() &&
                        "border-red-400 focus:border-red-500 focus:ring-red-200",
                    )}
                  />
                  {!activeNode.note.trim() && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>

                <FieldGroup
                  label="Tên tệp mã nguồn (Snippet File)"
                  className="sm:col-span-2"
                >
                  <GlassInput
                    value={activeNode.snippetFile}
                    onChange={(e) =>
                      updateNode(activeNode.id, { snippetFile: e.target.value })
                    }
                    className="font-mono text-[13px]"
                  />
                </FieldGroup>

                <FieldGroup
                  label="Đoạn mã minh họa (Snippet Lines)"
                  hint="Mỗi dòng là một dòng code"
                  className="sm:col-span-2"
                >
                  <GlassTextarea
                    value={(activeNode.snippetLines ?? []).join("\n")}
                    onChange={(e) =>
                      updateNode(activeNode.id, {
                        snippetLines: e.target.value.split("\n"),
                      })
                    }
                    className="min-h-[126px] font-mono text-[12.5px] leading-[1.65]"
                  />
                </FieldGroup>
              </div>

              {/* Live Inspector Preview Card (matches SpiderWebArsenal) */}
              <div className="xl:col-span-5">
                <div className="relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-[26px] border border-sky-950/[0.15] bg-[#07142D] p-6 text-white shadow-[0_22px_54px_rgba(7,20,45,0.34)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full opacity-28 blur-3xl"
                    style={{ backgroundColor: activeNode.accentHex }}
                  />

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-md">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeNode.icon}
                          alt={activeNode.name}
                          width={24}
                          height={24}
                          className="h-6 w-6 object-contain"
                        />
                      </span>
                      <div>
                        <div className="font-mono text-[10.5px] font-medium tracking-[0.08em] text-sky-300/90 uppercase">
                          {activeNode.layer} · {activeNode.role}
                        </div>
                        <h3 className="mt-0.5 text-[21px] font-semibold tracking-[-0.025em]">
                          {activeNode.name}
                        </h3>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="font-mono text-[22px] leading-none font-semibold">
                        {activeNode.metricValue}
                      </div>
                      <div className="mt-1 font-mono text-[10.5px] text-slate-300/75">
                        {activeNode.metricLabel}
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 overflow-hidden rounded-2xl border border-white/12 bg-[#040B1B]/90 p-4">
                    <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[10.5px] text-slate-300/65">
                      <span>{activeNode.snippetFile}</span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeNode.accentHex }}
                      />
                    </div>
                    <pre className="overflow-x-auto font-mono text-[12px] leading-[1.65] text-sky-100/92">
                      {(activeNode.snippetLines ?? []).join("\n")}
                    </pre>
                  </div>

                  <p className="relative z-10 text-[13.5px] leading-relaxed text-slate-200/88">
                    {activeNode.note}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </GlassSectionCard>
    </div>
  );
}
