"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { cn } from "@/components/ui";
import { triggerButtonPulse } from "@/components/ui/tactile-press";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

interface TechNode {
  id: string;
  name: string;
  icon: string;
  layer: string;
  role: string;
  accentHex: string;
  signalHex: string;
  metricValue: string;
  metricLabel: string;
  note: string;
  snippetFile: string;
  snippetLines: readonly string[];
  col: number; // 0..3
  row: number; // 0..1
}

const TECH_NODES: readonly TechNode[] = [
  {
    id: "nextjs",
    name: "Next.js",
    icon: "/assets/icons/nextjs.svg",
    layer: "Frontend",
    role: "Web & Edge SSR",
    accentHex: "#38BDF8",
    signalHex: "#38BDF8",
    metricValue: "0.6s",
    metricLabel: "LCP Edge",
    note: "Streaming SSR, App Router và tách bundle theo tuyến đường.",
    snippetFile: "app/page.tsx",
    snippetLines: [
      'export const runtime = "edge";',
      "export default async function Page() {",
      "  return <StreamView cache={60} />;",
      "}",
    ],
    col: 0,
    row: 0,
  },
  {
    id: "typescript",
    name: "TypeScript",
    icon: "/assets/icons/typescript.svg",
    layer: "Frontend",
    role: "End-to-End Types",
    accentHex: "#3B82F6",
    signalHex: "#60A5FA",
    metricValue: "100%",
    metricLabel: "Type-Safe API",
    note: "Kiểu tĩnh đồng bộ từ giao diện đến hợp đồng dữ liệu Backend.",
    snippetFile: "schema/contract.ts",
    snippetLines: [
      "export type OrderEvent = {",
      "  readonly id: string;",
      "  readonly amountVnd: number;",
      "};",
    ],
    col: 0,
    row: 1,
  },
  {
    id: "go",
    name: "Go",
    icon: "/assets/icons/go.svg",
    layer: "Backend",
    role: "Concurrent API",
    accentHex: "#0EA5E9",
    signalHex: "#38BDF8",
    metricValue: "< 12ms",
    metricLabel: "p99 Latency",
    note: "API Gateway, worker bất đồng bộ và WebSocket chịu tải cao.",
    snippetFile: "cmd/gateway/main.go",
    snippetLines: [
      'mux.Handle("GET /v1/pulse", stream)',
      "srv := &http.Server{ReadTimeout: 3 * s}",
      "log.Fatal(srv.ListenAndServe())",
    ],
    col: 1,
    row: 0,
  },
  {
    id: "rust",
    name: "Rust",
    icon: "/assets/icons/rust.svg",
    layer: "Backend",
    role: "Zero-GC Core",
    accentHex: "#F97316",
    signalHex: "#FB923C",
    metricValue: "0 GC",
    metricLabel: "Memory Safe",
    note: "Xử lý nhị phân thời gian thực với độ chính xác và tốc độ tuyệt đối.",
    snippetFile: "src/engine.rs",
    snippetLines: [
      "pub fn match_order(b: &[u8]) -> Result<Tx> {",
      "  let frame = decode_zero_copy(b)?;",
      "  Ok(settle_atomic(frame))",
      "}",
    ],
    col: 1,
    row: 1,
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    icon: "/assets/icons/postgres.svg",
    layer: "Data",
    role: "ACID & Vector",
    accentHex: "#60A5FA",
    signalHex: "#7DD3FC",
    metricValue: "ACID",
    metricLabel: "Partitioned DB",
    note: "Lược đồ chuẩn hóa, chỉ mục tối ưu và pgvector cho tìm kiếm AI.",
    snippetFile: "migrations/004_idx.sql",
    snippetLines: [
      "CREATE INDEX CONCURRENTLY idx_ledger",
      "  ON entries (tenant_id, created_at DESC)",
      "  INCLUDE (balance_after);",
    ],
    col: 2,
    row: 0,
  },
  {
    id: "redis",
    name: "Redis",
    icon: "/assets/icons/redis.svg",
    layer: "Data",
    role: "Sub-ms Cache",
    accentHex: "#EF4444",
    signalHex: "#F87171",
    metricValue: "< 1ms",
    metricLabel: "Cache & Streams",
    note: "Bộ nhớ đệm nhiều tầng, hàng đợi tác vụ và đồng bộ trạng thái tức thì.",
    snippetFile: "cache/streams.redis",
    snippetLines: [
      "XADD events:live MAXLEN ~ 10000 *",
      '  node "edge-sg1" status "ready"',
      "EXPIRE session:user 900",
    ],
    col: 2,
    row: 1,
  },
  {
    id: "docker",
    name: "Docker",
    icon: "/assets/icons/docker.svg",
    layer: "Cloud",
    role: "Distroless Build",
    accentHex: "#38BDF8",
    signalHex: "#38BDF8",
    metricValue: "0s",
    metricLabel: "Zero Downtime",
    note: "Multi-stage container nhẹ, khởi chạy nhanh và đồng nhất mọi môi trường.",
    snippetFile: "Dockerfile",
    snippetLines: [
      "FROM gcr.io/distroless/static:nonroot",
      "COPY --from=build /bin/api /api",
      'ENTRYPOINT ["/api"]',
    ],
    col: 3,
    row: 0,
  },
  {
    id: "aws",
    name: "AWS",
    icon: "/assets/icons/aws.svg",
    layer: "Cloud",
    role: "Multi-AZ Edge",
    accentHex: "#F59E0B",
    signalHex: "#FBBF24",
    metricValue: "99.98%",
    metricLabel: "Global SLA",
    note: "Hạ tầng tự động co giãn, CDN toàn cầu và sao lưu đa vùng chủ động.",
    snippetFile: "infra/cluster.tf",
    snippetLines: [
      'resource "aws_ecs_service" "core" {',
      "  desired_count = 6",
      '  deployment    = "blue_green"',
      "}",
    ],
    col: 3,
    row: 1,
  },
] as const;

const TOPOLOGY_LAYERS = ["Frontend", "Backend", "Data", "Cloud"] as const;

// Normalized SVG coordinate centers matching exact percentage grid positions
const COL_X = [100, 300, 500, 700] as const;
const ROW_Y = [112, 246] as const;

const TOPOLOGY_EDGES: readonly (readonly [string, string])[] = [
  ["nextjs", "go"],
  ["nextjs", "rust"],
  ["typescript", "nextjs"],
  ["typescript", "go"],
  ["go", "postgres"],
  ["go", "redis"],
  ["rust", "postgres"],
  ["rust", "redis"],
  ["postgres", "docker"],
  ["postgres", "aws"],
  ["redis", "docker"],
  ["redis", "aws"],
  ["docker", "aws"],
] as const;

const PROOF_METRICS = [
  { value: "9", suffix: "+", label: "năm" },
  { value: "35", suffix: "+", label: "hệ thống" },
  { value: "100", suffix: "%", label: "mã nguồn" },
] as const;

function buildEdgePath(from: TechNode, to: TechNode): string {
  const x1 = COL_X[from.col];
  const y1 = ROW_Y[from.row];
  const x2 = COL_X[to.col];
  const y2 = ROW_Y[to.row];

  if (from.col === to.col) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const mx = (x1 + x2) * 0.5;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export function SpiderWebArsenal() {
  const { config } = useSiteConfig();
  const proofMetrics =
    config.arsenalMetrics && config.arsenalMetrics.length > 0
      ? config.arsenalMetrics
      : PROOF_METRICS;
  const techNodes: readonly TechNode[] =
    config.arsenalNodes && config.arsenalNodes.length > 0
      ? config.arsenalNodes.map((node) => ({
          id: node.id,
          name: node.name,
          icon: node.icon,
          layer: node.layer,
          role: node.role,
          accentHex: node.accentHex || "#38BDF8",
          signalHex: node.accentHex || "#38BDF8",
          metricValue: node.metricValue,
          metricLabel: node.metricLabel,
          note: node.note,
          snippetFile: node.snippetFile,
          snippetLines: node.snippetLines ?? [],
          col: Math.max(0, Math.min(COL_X.length - 1, node.col ?? 0)),
          row: Math.max(0, Math.min(ROW_Y.length - 1, node.row ?? 0)),
        }))
      : TECH_NODES;
  const [selectedId, setSelectedId] = useState<string>(techNodes[0].id);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const activeTech =
    techNodes.find((item) => item.id === selectedId) ?? techNodes[0];

  const connectedIds = new Set<string>([activeTech.id]);
  for (const [a, b] of TOPOLOGY_EDGES) {
    if (a === activeTech.id) connectedIds.add(b);
    if (b === activeTech.id) connectedIds.add(a);
  }

  // Subtle 3D tilt on the right obsidian inspector card (pure GPU, 0 React re-renders)
  const handleInspectorMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (window.__phdScrolling || !inspectorRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const rotY = (nx - 0.5) * 7;
      const rotX = (0.5 - ny) * 5.5;
      inspectorRef.current.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0,0,0)`;
    },
    [],
  );

  const handleInspectorLeave = useCallback(() => {
    if (inspectorRef.current) {
      inspectorRef.current.style.transform =
        "perspective(950px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)";
    }
  }, []);

  return (
    <MotionConfig reducedMotion="never">
      <section
        id="arsenal"
        data-scene="arsenal"
        aria-labelledby="arsenal-heading"
        style={{ contain: "layout style" }}
        className="relative flex min-h-screen flex-col justify-center bg-transparent py-28 sm:py-36 lg:py-40"
      >
        <span id="ky-thuat" aria-hidden="true" className="sr-only" />

        <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14 xl:px-16">
          <div className="border-t border-white/14 pt-12 sm:pt-16">
            {/* 1. STARLIGHT NIGHT SCULPTURAL HEADER + BARE PROOF METRICS */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div data-surface="content">
                <h2
                  id="arsenal-heading"
                  className="text-4xl leading-[1.03] font-semibold tracking-[-0.035em] text-white [text-shadow:0_4px_24px_rgba(2,6,23,0.55)] sm:text-5xl xl:text-[56px]"
                >
                  Kiến trúc &amp; Kỹ thuật.
                </h2>
              </div>

              <div
                data-surface="content"
                className="flex flex-wrap items-baseline gap-x-6 gap-y-2 sm:gap-9"
              >
                {proofMetrics.map((m, i) => (
                  <div
                    key={m.label}
                    className="flex items-baseline gap-6 sm:gap-9"
                  >
                    {i > 0 && (
                      <span
                        aria-hidden="true"
                        className="hidden h-6 w-px bg-white/18 sm:block"
                      />
                    )}
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-semibold tracking-[-0.035em] text-white [text-shadow:0_2px_20px_rgba(56,189,248,0.22)] sm:text-4xl">
                        {m.value}
                        <span className="text-sky-300">{m.suffix}</span>
                      </span>
                      <span className="text-[13.5px] font-medium text-slate-300/80">
                        {m.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. INTERACTIVE 4-TIER LIVE SYSTEM TOPOLOGY (LEFT 7) + 3D OBSIDIAN INSPECTOR (RIGHT 5) */}
            <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 xl:gap-8">
              {/* LEFT: Starlight Obsidian Glass Connected Production Topology */}
              <div
                data-surface="content"
                className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[#07142D]/58 p-5 shadow-[0_24px_64px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md sm:p-7 lg:col-span-7"
              >
                {/* Desktop 4-Column Connected Interactive Topology Graph */}
                <div className="relative hidden h-[338px] w-full md:block">
                  {/* 4 Layer Labels across top */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-4 text-center font-mono text-[11px] font-semibold tracking-[0.12em] text-sky-300/75 uppercase">
                    {TOPOLOGY_LAYERS.map((layer) => (
                      <div key={layer}>{layer}</div>
                    ))}
                  </div>

                  {/* Live Luminous Sky-Blue SVG Data-Flow Conduits */}
                  <svg
                    viewBox="0 0 800 330"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {TOPOLOGY_EDGES.map(([fromId, toId]) => {
                      const from = techNodes.find((n) => n.id === fromId);
                      const to = techNodes.find((n) => n.id === toId);
                      if (!from || !to) return null;
                      const d = buildEdgePath(from, to);
                      const isHot =
                        fromId === activeTech.id || toId === activeTech.id;

                      return (
                        <g key={`${fromId}-${toId}`}>
                          {/* Luminous base circuit line */}
                          <path
                            d={d}
                            fill="none"
                            stroke="rgba(125,211,252,0.22)"
                            strokeOpacity={isHot ? 1 : 0.78}
                            strokeWidth={isHot ? 2 : 1.35}
                            vectorEffect="non-scaling-stroke"
                          />
                          {/* Active animated streaming data packets */}
                          {isHot && (
                            <motion.path
                              d={d}
                              fill="none"
                              stroke={activeTech.signalHex}
                              strokeWidth="2.3"
                              strokeLinecap="round"
                              strokeDasharray="10 18"
                              vectorEffect="non-scaling-stroke"
                              initial={{ strokeDashoffset: 28, opacity: 0 }}
                              animate={{ strokeDashoffset: 0, opacity: 0.96 }}
                              transition={{
                                strokeDashoffset: {
                                  duration: 1.15,
                                  repeat: Infinity,
                                  ease: "linear",
                                },
                                opacity: { duration: 0.25 },
                              }}
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  {/* 8 Tactile Obsidian Nodes with Crisp White Icon Plates */}
                  {techNodes.map((tech) => {
                    const isSelected = tech.id === activeTech.id;
                    const isNeighbor = connectedIds.has(tech.id);
                    const leftPct = `${(COL_X[tech.col] / 800) * 100}%`;
                    const topPct = `${(ROW_Y[tech.row] / 330) * 100}%`;

                    return (
                      <button
                        key={tech.id}
                        type="button"
                        onMouseEnter={() => {
                          if (!window.__phdScrolling) setSelectedId(tech.id);
                        }}
                        onFocus={() => setSelectedId(tech.id)}
                        onClick={(e) => {
                          triggerButtonPulse(e, "accent");
                          setSelectedId(tech.id);
                        }}
                        aria-pressed={isSelected}
                        style={{ left: leftPct, top: topPct }}
                        className={cn(
                          "group absolute flex w-[116px] -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-2 rounded-2xl border px-3 py-3 text-white transition-[transform,opacity,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300",
                          isSelected
                            ? "z-20 scale-[1.09] border-sky-300/45 bg-[#0F244A]/95 shadow-[0_18px_40px_rgba(2,6,23,0.55)]"
                            : isNeighbor
                              ? "z-10 border-white/22 bg-[#0B1B38]/90 shadow-[0_10px_24px_rgba(2,6,23,0.38)] hover:scale-[1.06] hover:border-sky-300/45 hover:bg-[#0F244A]/95"
                              : "z-10 border-white/14 bg-[#0B1B38]/85 opacity-68 shadow-[0_6px_16px_rgba(2,6,23,0.28)] hover:scale-[1.06] hover:border-white/30 hover:bg-[#0F244A]/90 hover:opacity-100",
                        )}
                      >
                        {/* Luminous spring aura ring on active node */}
                        {isSelected && (
                          <motion.span
                            layoutId="topology-active-ring"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            style={{ borderColor: tech.signalHex }}
                            className="pointer-events-none absolute -inset-[2px] rounded-[18px] border-2"
                          />
                        )}

                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 p-1.5 shadow-[0_4px_12px_rgba(2,6,23,0.32)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={tech.icon}
                            alt={tech.name}
                            width={24}
                            height={24}
                            className={cn(
                              "h-6 w-6 object-contain transition-transform duration-300",
                              isSelected
                                ? "scale-105"
                                : "group-hover:scale-110",
                            )}
                          />
                        </span>
                        <span className="text-[12.5px] font-semibold tracking-[-0.015em] text-white">
                          {tech.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Clean 4x2 Starlight Obsidian Icon Node Grid (< md) */}
                <div className="grid grid-cols-4 gap-2.5 md:hidden">
                  {techNodes.map((tech) => {
                    const isSelected = tech.id === activeTech.id;
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        onClick={() => setSelectedId(tech.id)}
                        aria-pressed={isSelected}
                        style={
                          isSelected
                            ? { borderColor: tech.signalHex }
                            : undefined
                        }
                        className={cn(
                          "flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-2 py-2.5 text-white transition-all duration-200",
                          isSelected
                            ? "bg-[#0F244A]/95 shadow-[0_10px_24px_rgba(2,6,23,0.45)]"
                            : "border-white/14 bg-[#0B1B38]/85 opacity-82",
                        )}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 p-1.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={tech.icon}
                            alt={tech.name}
                            width={20}
                            height={20}
                            className="h-5 w-5 object-contain"
                          />
                        </span>
                        <span className="max-w-full truncate text-[11px] font-semibold text-white">
                          {tech.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: Single Sculpted 3D-Tilt Obsidian Technical Inspector */}
              <div
                data-surface="content"
                onMouseMove={handleInspectorMove}
                onMouseLeave={handleInspectorLeave}
                className="flex lg:col-span-5"
              >
                <div
                  ref={inspectorRef}
                  className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-[#07142D]/82 p-6 text-white shadow-[0_26px_64px_rgba(2,6,23,0.52),inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md transition-transform duration-300 ease-out will-change-transform sm:p-7"
                >
                  {/* Delicate brand-colored corner ambient glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-26 blur-3xl transition-colors duration-500"
                    style={{ backgroundColor: activeTech.signalHex }}
                  />

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeTech.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="relative z-10 flex h-full flex-col justify-between gap-6"
                    >
                      {/* Top: Active Node Identity + Big Benchmark Readout */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-2.5 shadow-[0_8px_22px_rgba(0,0,0,0.32)]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activeTech.icon}
                              alt=""
                              width={26}
                              height={26}
                              className="h-6.5 w-6.5 object-contain"
                            />
                          </span>
                          <div>
                            <div className="font-mono text-[11px] font-medium tracking-[0.08em] text-sky-300/88 uppercase">
                              {activeTech.layer} · {activeTech.role}
                            </div>
                            <h3 className="mt-0.5 text-[24px] font-semibold tracking-[-0.025em] text-white">
                              {activeTech.name}
                            </h3>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="whitespace-nowrap font-mono text-[24px] leading-none font-semibold tracking-[-0.03em] text-white sm:text-[30px]">
                            {activeTech.metricValue}
                          </div>
                          <div className="mt-1 font-mono text-[10.5px] text-slate-300/72">
                            {activeTech.metricLabel}
                          </div>
                        </div>
                      </div>

                      {/* Center: Real Idiomatic Code / Config Snippet */}
                      <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#040B1B]/85 p-4">
                        <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[10.5px] text-slate-300/60">
                          <span>{activeTech.snippetFile}</span>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: activeTech.signalHex }}
                          />
                        </div>
                        <pre className="overflow-x-auto font-mono text-[12px] leading-[1.7] text-sky-100/92">
                          {activeTech.snippetLines.join("\n")}
                        </pre>
                      </div>

                      {/* Bottom: Crisp 1-line Vietnamese engineering takeaway */}
                      <p className="text-[14px] leading-[1.6] text-slate-200/86">
                        {activeTech.note}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
