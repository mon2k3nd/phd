"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Download,
  FileText,
  FolderArchive,
  Grid3X3,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/components/ui/cn";

interface GuideGeometry {
  P: string;
  D: string;
  H: string;
  L: [number, number][];
  R: [number, number][];
  curves: [number, number][][];
}

interface GuideMetaResponse {
  ok: boolean;
  j: GuideGeometry;
  names: string[];
  pdf: string;
  kit: string;
  svg1: string;
  svg2: string;
  px: string[];
  gif: string[];
  links: [number, number, number, number, number][][];
  totalPages: number;
}

interface GuidePagesResponse {
  ok: boolean;
  total: number;
  start: number;
  pages: string[];
}

const MODES = ["Cấu trúc", "Tọa độ", "Cung D", "16 px", "Loading"] as const;
const BACKGROUNDS = [
  { hex: "#ebf1ff", label: "Nền lam" },
  { hex: "#111b2c", label: "Nền tối" },
  { hex: "#fcf8ef", label: "Nền kem" },
  { hex: "#ffffff", label: "Nền trắng" },
] as const;
const VARIANTS = ["H xanh", "Đơn sắc", "Tách khối"] as const;

const POINT_OFFSETS: readonly [number, number][] = [
  [0, -14],
  [0, -14],
  [20, 4],
  [-21, 4],
  [23, 5],
  [-22, 5],
  [-2, 24],
  [0, 24],
  [0, 24],
  [-21, 5],
  [21, 5],
  [-21, 5],
  [21, 5],
  [17, -10],
  [23, 5],
  [1, 24],
];

function fmt(n: number): string {
  return String(n).padStart(2, "0");
}

function pointName(i: number): string {
  return i < 8 ? `P${i + 1}` : `D${i - 7}`;
}

export function DesignGuidePanel() {
  const [meta, setMeta] = useState<GuideMetaResponse | null>(null);
  const [pages, setPages] = useState<(string | undefined)[]>(() =>
    Array(16).fill(undefined),
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  const [view, setView] = useState<"lab" | "book">("lab");
  const [mode, setMode] = useState<number>(0);
  const [bgIdx, setBgIdx] = useState<number>(0);
  const [variantIdx, setVariantIdx] = useState<number>(0);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [ptIdx, setPtIdx] = useState<number>(0);
  const [bookIdx, setBookIdx] = useState<number>(0);
  const [zoom, setZoom] = useState<boolean>(false);

  // Load metadata immediately, then stream 16 manual pages in 4 compact batches
  useEffect(() => {
    let cancelled = false;

    const loadAll = async () => {
      try {
        const metaRes = await fetch("/api/type-studio/design-guide?part=meta");
        if (!metaRes.ok) throw new Error(`HTTP ${metaRes.status}`);
        const metaJson = (await metaRes.json()) as GuideMetaResponse;
        if (cancelled) return;
        setMeta(metaJson);

        const batchStarts = [0, 4, 8, 12];
        await Promise.all(
          batchStarts.map(async (start) => {
            const pRes = await fetch(
              `/api/type-studio/design-guide?part=pages&start=${start}&count=4`,
            );
            if (!pRes.ok) return;
            const pJson = (await pRes.json()) as GuidePagesResponse;
            if (cancelled || !pJson.pages) return;
            setPages((prev) => {
              const next = prev.slice();
              pJson.pages.forEach((p, idx) => {
                next[start + idx] = p;
              });
              return next;
            });
          }),
        );
      } catch {
        if (!cancelled) {
          setLoadError("Không thể tải dữ liệu Cẩm nang thiết kế. Vui lòng thử lại.");
        }
      }
    };

    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const openBookPage = useCallback((idx: number) => {
    const clamped = Math.min(15, Math.max(0, idx));
    setBookIdx(clamped);
    setView("book");
  }, []);

  // Keyboard Arrow navigation when reading Sổ tay 16 trang
  useEffect(() => {
    if (view !== "book") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setBookIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setBookIdx((prev) => Math.min(15, prev + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view]);

  const points = useMemo(() => {
    if (!meta) return [];
    return meta.j.L.concat(meta.j.R, [
      [418, 200],
      [248, 400],
    ]);
  }, [meta]);

  const dark = bgIdx === 1;
  const currentBg = BACKGROUNDS[bgIdx].hex;
  const inkHex = dark ? "#FFFFFF" : "#090F19";
  const blueHex = dark ? "#76C9FF" : "#214DF4";
  const gridVisible = showGrid && mode < 3;

  const inspector = useMemo(() => {
    if (mode === 0) {
      return {
        category: `${fmt(mode + 1)} / ${MODES[mode].toUpperCase()}`,
        heading: "Góc nghiêng",
        value: "15,376°",
        blurb:
          "Cạnh trái dịch 110 đơn vị trên chiều cao 400. Năm đường xiên cùng độ dốc giữ hai khe của H song song.",
        facts: [
          ["Khung ôm sát", "418 × 400 u"],
          ["Thân chữ", "68 u"],
          ["Khe dọc H", "44 u"],
          ["Ngang H", "36 u"],
        ] as [string, string][],
        page: 4,
      };
    }
    if (mode === 1) {
      const pt = points[ptIdx] ?? [110, 0];
      return {
        category: `${fmt(mode + 1)} / ${MODES[mode].toUpperCase()}`,
        heading: `Điểm neo ${pointName(ptIdx)}`,
        value: `x ${pt[0]} · y ${pt[1]}`,
        blurb:
          "Chọn một điểm trên hình hoặc trong danh sách. Gốc tọa độ nằm ở góc trên trái. Trục y hướng xuống dưới.",
        facts: [
          ["Khối", ptIdx < 8 ? "P" : "D"],
          [
            "Đoạn kế tiếp",
            [13, 14].includes(ptIdx) ? "Bézier bậc ba" : "Đoạn thẳng",
          ],
        ] as [string, string][],
        page: 5,
      };
    }
    if (mode === 2) {
      return {
        category: `${fmt(mode + 1)} / ${MODES[mode].toUpperCase()}`,
        heading: "Đường cong chữ D",
        value: "508,44 u",
        blurb:
          "Hai đoạn Bézier cùng tiếp tuyến dọc tại D7. Ở D8, tiếp tuyến nằm ngang để nối vào chân D.",
        facts: [
          ["C1", "387 · 43"],
          ["C2", "418 · 117"],
          ["C3", "418 · 310"],
          ["C4", "348 · 400"],
        ] as [string, string][],
        page: 6,
      };
    }
    if (mode === 3) {
      return {
        category: `${fmt(mode + 1)} / ${MODES[mode].toUpperCase()}`,
        heading: "Bản thử Micro 16",
        value: "1,09 → 1,82 px",
        blurb:
          "Thanh ngang H mở rộng từ 36 lên 60 u. Hai ảnh bên dưới là PNG hiển thị ở 16 CSS px, ảnh trên phóng lớn để kiểm tra pixel.",
        facts: [
          ["Alpha gốc", "117 / 255"],
          ["Alpha thử", "17 / 255"],
          ["Điểm đo", "(8, 7)"],
        ] as [string, string][],
        page: 12,
      };
    }
    return {
      category: `${fmt(mode + 1)} / ${MODES[mode].toUpperCase()}`,
      heading: "Mã nguồn · 01",
      value: "2,00 giây",
      blurb:
        "Hai khối mở ra thành dấu ngoặc. Nét xanh ở giữa tạo dấu gạch chéo rồi khép lại thành logo.",
      facts: [
        ["Kích thước", "256 × 256 px"],
        ["Khung hình", "100"],
        ["Nhịp mã hóa", "50 fps"],
      ] as [string, string][],
      page: 14,
    };
  }, [mode, points, ptIdx]);

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-center text-[14px] font-medium text-rose-700"
      >
        {loadError}
      </div>
    );
  }

  if (!meta) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 rounded-[22px] border border-white/85 bg-white/90 p-8 text-[#0B172A] shadow-sm backdrop-blur-xl">
        <Loader2 className="h-6 w-6 animate-spin text-[#0284C7]" aria-hidden="true" />
        <p className="text-[14px] font-medium text-slate-600">
          Đang tải Cẩm nang thiết kế PHD…
        </p>
      </div>
    );
  }

  const guideNames = meta.names;
  const activeBookSrc = pages[bookIdx];
  const activeBookLinks = meta.links[bookIdx] ?? [];

  return (
    <div className="space-y-4">
      {/* Sub-header Bar: Xưởng hình học vs Sổ tay 16 trang + Download PDF / Kit */}
      <div
        data-surface="content"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-white/85 bg-white/92 px-4 py-3 text-[#0B172A] shadow-[0_12px_32px_rgba(12,74,110,0.08)] backdrop-blur-xl sm:px-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-sky-950/10 bg-slate-100/90 p-1">
            <button
              type="button"
              onClick={() => setView("lab")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition-colors",
                view === "lab"
                  ? "bg-white text-[#0284C7] shadow-xs"
                  : "text-slate-600 hover:text-[#0B172A]",
              )}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xưởng hình học</span>
            </button>
            <button
              type="button"
              onClick={() => openBookPage(bookIdx)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition-colors",
                view === "book"
                  ? "bg-white text-[#0284C7] shadow-xs"
                  : "text-slate-600 hover:text-[#0B172A]",
              )}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sổ tay 16 trang</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={meta.pdf}
            download="PHD-Design-Manual.pdf"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-950/14 bg-white px-3 text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:border-[#0284C7]"
          >
            <FileText className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
            <span>Tải PDF</span>
          </a>
          <a
            href={meta.kit}
            download="PHD-Logo-Kit.zip"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_rgba(2,132,199,0.22)] transition-colors hover:bg-[#0369A1]"
          >
            <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tải bộ logo</span>
          </a>
        </div>
      </div>

      {view === "lab" ? (
        /* LAB VIEW: Geometry Anatomy + Inspector + Vector Export */
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-stretch">
            {/* Stage Card */}
            <div
              data-surface="content"
              className="flex flex-col overflow-hidden rounded-[22px] border border-white/85 bg-white/95 shadow-[0_18px_46px_rgba(12,74,110,0.10)] backdrop-blur-xl"
            >
              {/* Top Stage Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-950/[0.08] px-3.5 py-2.5 sm:px-4">
                <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100/90 p-1">
                  {MODES.map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setMode(idx)}
                      className={cn(
                        "h-8 cursor-pointer rounded-lg px-2.5 text-[12.5px] font-semibold transition-all sm:px-3",
                        mode === idx
                          ? "bg-white text-[#0284C7] shadow-xs"
                          : "text-slate-600 hover:text-[#0B172A]",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {mode < 3 && (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={showGrid}
                      onChange={(e) => setShowGrid(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0284C7]"
                    />
                    <Grid3X3 className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>Lưới dựng</span>
                  </label>
                )}
              </div>

              {/* Interactive Geometry Field */}
              <div
                id="design-guide-art"
                style={{
                  backgroundColor: currentBg,
                  color: inkHex,
                  ...(gridVisible
                    ? {
                        backgroundImage:
                          "linear-gradient(rgba(114, 145, 207, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(114, 145, 207, 0.14) 1px, transparent 1px)",
                        backgroundSize: "26px 26px",
                      }
                    : {}),
                }}
                className="relative grid min-h-[290px] flex-1 place-items-center p-4 transition-colors duration-200 sm:min-h-[390px]"
              >
                {mode <= 2 ? (
                  <svg
                    viewBox="-94 -56 606 512"
                    aria-label="Bản dựng logo PHD"
                    className="max-h-[50vh] min-h-[230px] w-full sm:min-h-[310px]"
                  >
                    {mode === 0 && variantIdx === 2 ? (
                      <>
                        <g transform="translate(-39 0)">
                          <path d={meta.j.P} fill={inkHex} />
                        </g>
                        <path d={meta.j.H} fill="#76C9FF" />
                        <g transform="translate(39 0)">
                          <path d={meta.j.D} fill={inkHex} />
                        </g>
                      </>
                    ) : (
                      <>
                        <path
                          d={meta.j.P}
                          fill={
                            mode === 2
                              ? dark
                                ? "#2C425F"
                                : "#C7D6ED"
                              : inkHex
                          }
                        />
                        <path d={meta.j.D} fill={inkHex} />
                        {mode === 0 && variantIdx === 0 && (
                          <path d={meta.j.H} fill="#76C9FF" />
                        )}
                      </>
                    )}

                    {/* Construction Grid */}
                    {gridVisible && (
                      <g opacity={0.68} strokeDasharray="5 5">
                        {[0, 90, 182, 218, 344, 400].map((y) => (
                          <g key={`hy-${y}`}>
                            <line
                              x1={-48}
                              y1={y}
                              x2={466}
                              y2={y}
                              stroke="#528CE7"
                              strokeWidth={1.2}
                            />
                            <text
                              x={-65}
                              y={y + 5}
                              fill={blueHex}
                              fontSize={15}
                              fontFamily="monospace"
                              textAnchor="middle"
                            >
                              {y}
                            </text>
                          </g>
                        ))}
                        {[0, 68, 112, 180, 224].map((x) => (
                          <line
                            key={`vx-${x}`}
                            x1={x + 119}
                            y1={-33}
                            x2={x - 9}
                            y2={433}
                            stroke="#528CE7"
                            strokeWidth={1.2}
                          />
                        ))}
                      </g>
                    )}

                    {/* 16 Interactive Anchor Points */}
                    {mode === 1 &&
                      points.map(([x, y], i) => {
                        const [dx, dy] = POINT_OFFSETS[i] ?? [0, -14];
                        const isInnerPoint = [4, 5, 11, 12].includes(i);
                        const activePt = i === ptIdx;
                        return (
                          <g
                            key={pointName(i)}
                            tabIndex={0}
                            role="button"
                            aria-label={pointName(i)}
                            onClick={() => setPtIdx(i)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setPtIdx(i);
                              }
                            }}
                            className="cursor-pointer outline-none"
                          >
                            <circle cx={x} cy={y} r={15} fill="transparent" />
                            <circle
                              cx={x}
                              cy={y}
                              r={activePt ? 9 : 6}
                              fill={activePt ? "#FF7145" : "#459EFF"}
                            />
                            <text
                              x={x + dx}
                              y={y + dy}
                              fill={isInnerPoint ? currentBg : inkHex}
                              fontSize={15}
                              fontFamily="monospace"
                              textAnchor="middle"
                            >
                              {pointName(i)}
                            </text>
                          </g>
                        );
                      })}

                    {/* 4 Bézier Handles on D curve */}
                    {mode === 2 &&
                      (() => {
                        let handleIndex = 0;
                        return meta.j.curves.map((curve, ci) =>
                          (
                            [
                              [0, 1],
                              [3, 2],
                            ] as const
                          ).map(([aIdx, bIdx]) => {
                            const [x, y] = curve[aIdx];
                            const [u, v] = curve[bIdx];
                            handleIndex += 1;
                            const label = `C${handleIndex}`;
                            return (
                              <g key={`${ci}-${label}`}>
                                <line
                                  x1={x}
                                  y1={y}
                                  x2={u}
                                  y2={v}
                                  stroke="#FF7547"
                                  strokeWidth={1.3}
                                />
                                <circle cx={x} cy={y} r={6} fill="#58AAFF" />
                                <circle cx={u} cy={v} r={5} fill="#FF7547" />
                                <text
                                  x={u + 22}
                                  y={v + 5}
                                  fill={inkHex}
                                  fontSize={15}
                                  fontFamily="monospace"
                                  textAnchor="middle"
                                >
                                  {label}
                                </text>
                              </g>
                            );
                          }),
                        );
                      })()}
                  </svg>
                ) : mode === 3 ? (
                  /* Micro 16 Pixel Proof Comparison */
                  <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-10">
                    {["V1 gốc", "Micro 16"].map((label, i) => {
                      const imgSrc = meta.px[(dark ? 2 : 0) + i];
                      return (
                        <div
                          key={label}
                          className="flex flex-col items-center gap-2.5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgSrc}
                            alt={label}
                            style={{ imageRendering: "pixelated" }}
                            className="w-[120px] rounded-lg border border-sky-500/35 sm:w-[170px]"
                          />
                          <strong className="text-[13.5px] font-semibold">
                            {label}
                          </strong>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgSrc}
                            width={16}
                            height={16}
                            alt={`${label} 16 px`}
                            style={{ imageRendering: "pixelated" }}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Loading Animated Preview */
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt="Mẫu 01 — Mã nguồn"
                    src={meta.gif[dark ? 1 : 0]}
                    className="w-[220px] max-w-full sm:w-[256px]"
                  />
                )}
              </div>

              {/* Bottom Stage Toolbar: Variant pills + 4 Background Swatches */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-950/[0.08] px-3.5 py-2.5 sm:px-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {mode === 0 ? (
                    VARIANTS.map((v, idx) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVariantIdx(idx)}
                        className={cn(
                          "h-8 cursor-pointer rounded-lg border px-2.5 text-[12.5px] font-semibold transition-colors",
                          variantIdx === idx
                            ? "border-[#0284C7] bg-sky-50 text-[#0284C7]"
                            : "border-sky-950/12 bg-white text-slate-600 hover:text-[#0B172A]",
                        )}
                      >
                        {v}
                      </button>
                    ))
                  ) : (
                    <span className="text-[12.5px] font-semibold text-slate-500">
                      {mode === 1
                        ? "16 điểm neo"
                        : mode === 2
                          ? "Tay nắm Bézier"
                          : mode === 3
                            ? "Khung vuông 528 u"
                            : "GIF · Nền trong suốt"}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {BACKGROUNDS.map((b, idx) => (
                    <button
                      key={b.label}
                      type="button"
                      title={b.label}
                      aria-label={b.label}
                      onClick={() => setBgIdx(idx)}
                      style={{ backgroundColor: b.hex }}
                      className={cn(
                        "h-6 w-6 cursor-pointer rounded-full border border-slate-400/50 transition-transform hover:scale-110",
                        bgIdx === idx && "ring-2 ring-[#0284C7] ring-offset-2",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Geometry Metrics Inspector */}
            <aside
              data-surface="content"
              className="flex flex-col justify-between gap-4 rounded-[22px] border border-white/85 bg-white/95 p-5 text-[#0B172A] shadow-[0_18px_46px_rgba(12,74,110,0.10)] backdrop-blur-xl"
            >
              <div className="space-y-3.5">
                <span className="block font-mono text-[11.5px] font-semibold tracking-wider text-[#0284C7]">
                  {inspector.category}
                </span>
                <div>
                  <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-[#0B172A]">
                    {inspector.heading}
                  </h2>
                  <div className="mt-1 font-mono text-[28px] font-bold tracking-[-0.03em] text-[#0284C7] sm:text-[32px]">
                    {inspector.value}
                  </div>
                </div>
                <p className="text-[13.5px] leading-relaxed text-slate-600">
                  {inspector.blurb}
                </p>

                <div className="divide-y divide-sky-950/10 border-t border-sky-950/10">
                  {inspector.facts.map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between py-2.5 text-[13.5px]"
                    >
                      <span className="text-slate-500">{k}</span>
                      <strong className="font-semibold text-[#0B172A]">{v}</strong>
                    </div>
                  ))}
                </div>

                {mode === 1 && (
                  <div className="pt-1">
                    <select
                      aria-label="Chọn điểm neo"
                      value={ptIdx}
                      onChange={(e) => setPtIdx(Number(e.target.value))}
                      className="h-10 w-full cursor-pointer rounded-xl border border-sky-950/14 bg-white px-3 font-mono text-[13px] font-semibold text-[#0B172A] outline-none focus:border-[#0284C7]"
                    >
                      {points.map((p, i) => (
                        <option key={pointName(i)} value={i}>
                          {pointName(i)} · {p.join(" / ")}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openBookPage(inspector.page - 1)}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-sky-950/14 bg-sky-50/70 px-4 text-[13.5px] font-semibold text-[#0284C7] transition-colors hover:border-[#0284C7] hover:bg-sky-50"
              >
                <span>Xem trang {fmt(inspector.page)} →</span>
              </button>
            </aside>
          </div>

          {/* Vector V1 Download Bar */}
          <div
            data-surface="content"
            className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-white/85 bg-white/92 px-5 py-4 text-[#0B172A] shadow-[0_12px_32px_rgba(12,74,110,0.08)] backdrop-blur-xl"
          >
            <div>
              <strong className="text-[14.5px] font-semibold text-[#0B172A]">
                Xuất logo V1
              </strong>
              <p className="text-[12.5px] text-slate-600">
                SVG ôm sát 418 × 400 u, nền trong suốt. Bản Micro 16 nằm sẵn trong bộ logo ZIP.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={meta.svg1}
                download="PHD-V1.svg"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-950/14 bg-white px-3.5 text-[13px] font-semibold text-[#0284C7] transition-colors hover:border-[#0284C7]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đơn sắc</span>
              </a>
              <a
                href={meta.svg2}
                download="PHD-H.svg"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-950/14 bg-white px-3.5 text-[13px] font-semibold text-[#0284C7] transition-colors hover:border-[#0284C7]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>H xanh</span>
              </a>
            </div>
          </div>
        </div>
      ) : (
        /* BOOK VIEW: 16 Interactive Manual SVG Pages */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[235px_minmax(0,1fr)] lg:items-start">
          {/* Desktop Sticky Sidebar TOC */}
          <aside
            data-surface="content"
            className="hidden rounded-[20px] border border-white/85 bg-white/95 p-3 shadow-[0_14px_38px_rgba(12,74,110,0.09)] backdrop-blur-xl lg:sticky lg:top-20 lg:block"
          >
            <div className="space-y-0.5">
              {guideNames.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setBookIdx(i)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors",
                    bookIdx === i
                      ? "bg-sky-50 font-semibold text-[#0284C7]"
                      : "text-[#0B172A] hover:bg-slate-100/80",
                  )}
                >
                  <span className="font-mono text-[11.5px] text-slate-500">
                    {fmt(i + 1)}
                  </span>
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Main Book Reader */}
          <div className="min-w-0 space-y-2.5">
            <div
              data-surface="content"
              className="overflow-hidden rounded-[22px] border border-white/85 bg-white shadow-[0_18px_46px_rgba(12,74,110,0.10)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-950/[0.08] px-3.5 py-2.5 sm:px-4">
                <select
                  aria-label="Chọn trang cẩm nang"
                  value={bookIdx}
                  onChange={(e) => setBookIdx(Number(e.target.value))}
                  className="h-9 max-w-full cursor-pointer rounded-xl border border-sky-950/14 bg-white px-3 text-[13px] font-semibold text-[#0B172A] outline-none focus:border-[#0284C7] sm:min-w-[230px]"
                >
                  {guideNames.map((label, i) => (
                    <option key={label} value={i}>
                      {fmt(i + 1)} · {label}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={bookIdx === 0}
                    onClick={() => setBookIdx((p) => Math.max(0, p - 1))}
                    aria-label="Trang trước"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-sky-950/14 bg-white text-[#0B172A] transition-colors hover:border-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span className="min-w-[54px] text-center font-mono text-[13px] font-semibold text-[#0B172A] tabular-nums">
                    {fmt(bookIdx + 1)} / 16
                  </span>

                  <button
                    type="button"
                    disabled={bookIdx === 15}
                    onClick={() => setBookIdx((p) => Math.min(15, p + 1))}
                    aria-label="Trang sau"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-sky-950/14 bg-white text-[#0B172A] transition-colors hover:border-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setZoom((z) => !z)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-sky-950/14 bg-white px-3 text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:border-[#0284C7]"
                  >
                    {zoom ? (
                      <>
                        <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Thu nhỏ</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Phóng to</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Scrollable Interactive SVG Spread */}
              <div className="overflow-auto bg-slate-50">
                {activeBookSrc ? (
                  <div
                    id="design-guide-canvas"
                    style={{ width: zoom ? "165%" : "100%" }}
                    className="relative min-w-[600px] sm:min-w-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeBookSrc}
                      alt={guideNames[bookIdx]}
                      className="block h-auto w-full select-none"
                    />
                    {activeBookLinks.map(([x, y, w, h, targetPage], li) => (
                      <button
                        key={`${bookIdx}-${li}-${targetPage}`}
                        type="button"
                        title={guideNames[targetPage]}
                        aria-label={guideNames[targetPage]}
                        onClick={() => setBookIdx(targetPage)}
                        style={{
                          left: `${x}%`,
                          top: `${y}%`,
                          width: `${w}%`,
                          height: `${h}%`,
                        }}
                        className="absolute cursor-pointer rounded bg-transparent transition-colors hover:bg-sky-400/20 hover:ring-1 hover:ring-sky-400"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex min-h-[380px] items-center justify-center gap-2 text-sm text-slate-500">
                    <Loader2 className="h-5 w-5 animate-spin text-[#0284C7]" aria-hidden="true" />
                    <span>Đang tải trang {fmt(bookIdx + 1)}…</span>
                  </div>
                )}
              </div>
            </div>

            <p className="px-1 text-[12px] text-slate-600">
              Dùng phím ← → để lật trang. Trên điện thoại, vuốt ngang để xem hết bản vẽ kỹ thuật.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
