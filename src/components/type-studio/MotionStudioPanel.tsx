"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  Download,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";
import { cn } from "@/components/ui/cn";

type PaletteDef = readonly [name: string, body: string, accent: string, bg: string];

const PALETTES: readonly PaletteDef[] = [
  ["Gốc", "#090F19", "#76C9FF", "#FFFFFF"],
  ["Tối", "#FFFFFF", "#76C9FF", "#111B2C"],
  ["Ngọc", "#073E39", "#10B799", "#F1FBF6"],
  ["San hô", "#302635", "#FF6354", "#FFF6ED"],
  ["Tím", "#2B2163", "#9C73FF", "#F6F3FF"],
  ["Vàng", "#FFF7E8", "#FFC055", "#231F20"],
] as const;

const SIZE_OPTIONS = [24, 32, 64, 128, 192, 256] as const;

const GROUPS = [
  { key: 0, label: "Tất cả", defaultId: 61 },
  { key: 3, label: "Mới · 61–90", defaultId: 61 },
  { key: 1, label: "01–30", defaultId: 1 },
  { key: 2, label: "31–60", defaultId: 31 },
] as const;

const ITEMS_PER_PAGE = 12;

const CRC_TABLE = Array.from({ length: 256 }, (_, a) => {
  let c = a;
  for (let i = 0; i < 8; i++) {
    c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

function padNum(n: number): string {
  return String(n).padStart(2, "0");
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0, 0, 0];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function foldVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
}

function u16(v: number): [number, number] {
  return [v & 255, (v >>> 8) & 255];
}

function u32(v: number): [number, number, number, number] {
  return [...u16(v), ...u16(v >>> 16)] as [number, number, number, number];
}

function paintGifBytes(
  base64: string,
  cols: readonly [string, string, string],
  alpha: boolean,
): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const [body, accent, bg] = cols.map(parseHexRgb);
  const mid: [number, number, number] = [
    Math.round((body[0] + accent[0]) / 2),
    Math.round((body[1] + accent[1]) / 2),
    Math.round((body[2] + accent[2]) / 2),
  ];
  bytes.set([...bg, ...body, ...accent, ...mid], 13);

  if (!alpha) {
    let i = 44;
    while (bytes[i] === 33) {
      bytes[i + 3] = 4;
      i += 19;
      while (bytes[i]) i += 1 + bytes[i];
      i++;
    }
    if (bytes[i] !== 59) {
      throw new Error("Invalid GIF trailer");
    }
  }
  return bytes;
}

interface MotionApiChunk {
  ok?: boolean;
  total?: number;
  start?: number;
  names?: string[];
  files?: string[];
}

export function MotionStudioPanel() {
  const [names, setNames] = useState<(string | undefined)[]>(() =>
    Array(90).fill(undefined),
  );
  const [files, setFiles] = useState<(string | undefined)[]>(() =>
    Array(90).fill(undefined),
  );
  const [loadedCount, setLoadedCount] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [colors, setColors] = useState<[string, string, string]>([
    PALETTES[0][1],
    PALETTES[0][2],
    PALETTES[0][3],
  ]);
  const [hexInputs, setHexInputs] = useState<[string, string, string]>([
    PALETTES[0][1],
    PALETTES[0][2],
    PALETTES[0][3],
  ]);
  const [selected, setSelected] = useState<number>(61);
  const [previewSize, setPreviewSize] = useState<number>(192);
  const [alpha, setAlpha] = useState<boolean>(true);
  const [group, setGroup] = useState<number>(0);
  const [page, setPage] = useState<number>(0);
  const [query, setQuery] = useState<string>("");
  const [zipBusy, setZipBusy] = useState<boolean>(false);
  const [statusText, setStatusText] = useState<string>("");

  const [mainPreviewUrl, setMainPreviewUrl] = useState<string>("");
  const [gridUrls, setGridUrls] = useState<Record<number, string>>({});

  const mainUrlRef = useRef<string>("");
  const gridUrlsRef = useRef<Record<number, string>>({});
  const libraryTopRef = useRef<HTMLDivElement | null>(null);

  // Load batches prioritizing 61-90 first so screen #1 renders cleanly right away
  useEffect(() => {
    let cancelled = false;

    const loadBatch = async (start: number, count: number) => {
      const res = await fetch(
        `/api/type-studio/motion-90?start=${start}&count=${count}`,
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const chunk = (await res.json()) as MotionApiChunk;
      if (cancelled || !chunk.names || !chunk.files) return;

      setNames((prev) => {
        const next = prev.slice();
        chunk.names!.forEach((val, idx) => {
          next[start + idx] = val;
        });
        return next;
      });
      setFiles((prev) => {
        const next = prev.slice();
        chunk.files!.forEach((val, idx) => {
          next[start + idx] = val;
        });
        setLoadedCount(next.filter(Boolean).length);
        return next;
      });
    };

    const runLoad = async () => {
      try {
        await Promise.all([loadBatch(60, 15), loadBatch(75, 15)]);
        await Promise.all([
          loadBatch(0, 15),
          loadBatch(15, 15),
          loadBatch(30, 15),
          loadBatch(45, 15),
        ]);
      } catch {
        if (!cancelled) {
          setLoadError("Không thể tải thư viện 90 GIF. Vui lòng thử tải lại trang.");
        }
      }
    };

    runLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  // Filtered IDs matching category & search query
  const filteredIds = useMemo(() => {
    const base = Array.from({ length: 90 }, (_, idx) => idx + 1);
    const ordered =
      group === 0
        ? base.slice(60).concat(base.slice(0, 60))
        : base.filter((n) => Math.ceil(n / 30) === group);

    const foldedQuery = foldVietnamese(query.trim());
    if (!foldedQuery) return ordered;

    return ordered.filter((n) => {
      const label = `${padNum(n)} ${names[n - 1] ?? ""}`;
      return foldVietnamese(label).includes(foldedQuery);
    });
  }, [group, query, names]);

  const totalPages = Math.max(1, Math.ceil(filteredIds.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleIds = useMemo(
    () =>
      filteredIds.slice(
        safePage * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE,
      ),
    [filteredIds, safePage],
  );

  // Build selected preview GIF blob URL cleanly
  const selectedFile = files[selected - 1];
  useEffect(() => {
    if (!selectedFile) return;
    let nextUrl = "";
    try {
      const patched = paintGifBytes(selectedFile, colors, alpha);
      nextUrl = URL.createObjectURL(
        new Blob([patched.buffer as ArrayBuffer], { type: "image/gif" }),
      );
    } catch {
      return;
    }
    const prevUrl = mainUrlRef.current;
    mainUrlRef.current = nextUrl;
    setMainPreviewUrl(nextUrl);
    if (prevUrl) URL.revokeObjectURL(prevUrl);
  }, [selected, selectedFile, colors, alpha]);

  // Build visible grid card GIF blob URLs with subtle 90ms debounce on rapid color dragging
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const nextMap: Record<number, string> = {};
      for (const id of visibleIds) {
        const b64 = files[id - 1];
        if (!b64) continue;
        try {
          const patched = paintGifBytes(b64, colors, alpha);
          nextMap[id] = URL.createObjectURL(
            new Blob([patched.buffer as ArrayBuffer], { type: "image/gif" }),
          );
        } catch {
          // Skip invalid item
        }
      }
      const oldMap = gridUrlsRef.current;
      gridUrlsRef.current = nextMap;
      setGridUrls(nextMap);
      Object.values(oldMap).forEach((u) => URL.revokeObjectURL(u));
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [visibleIds, files, colors, alpha]);

  // Revoke any dangling object URLs on unmount
  useEffect(() => {
    return () => {
      if (mainUrlRef.current) URL.revokeObjectURL(mainUrlRef.current);
      Object.values(gridUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const applyPalette = useCallback((pal: PaletteDef) => {
    const nextCols: [string, string, string] = [pal[1], pal[2], pal[3]];
    setColors(nextCols);
    setHexInputs(nextCols);
  }, []);

  const handleColorPicker = (idx: 0 | 1 | 2, val: string) => {
    const upper = val.toUpperCase();
    setColors((prev) => {
      const next = [...prev] as [string, string, string];
      next[idx] = upper;
      return next;
    });
    setHexInputs((prev) => {
      const next = [...prev] as [string, string, string];
      next[idx] = upper;
      return next;
    });
  };

  const handleHexInput = (idx: 0 | 1 | 2, raw: string) => {
    setHexInputs((prev) => {
      const next = [...prev] as [string, string, string];
      next[idx] = raw;
      return next;
    });
    const stripped = raw.replace("#", "").trim();
    if (/^[0-9a-fA-F]{6}$/.test(stripped)) {
      const normalized = `#${stripped.toUpperCase()}`;
      setColors((prev) => {
        const next = [...prev] as [string, string, string];
        next[idx] = normalized;
        return next;
      });
    }
  };

  const handleHexBlur = (idx: 0 | 1 | 2) => {
    setHexInputs((prev) => {
      const next = [...prev] as [string, string, string];
      next[idx] = colors[idx];
      return next;
    });
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  const handleDownloadOne = () => {
    const b64 = files[selected - 1];
    if (!b64) return;
    const patched = paintGifBytes(b64, colors, alpha);
    triggerDownload(
      new Blob([patched.buffer as ArrayBuffer], { type: "image/gif" }),
      `PHD-${padNum(selected)}.gif`,
    );
  };

  const handleDownloadZip = async () => {
    if (zipBusy || loadedCount < 90) return;
    setZipBusy(true);
    try {
      const contents: BlobPart[] = [];
      const index: Uint8Array[] = [];
      let offset = 0;
      let length = 0;
      const encoder = new TextEncoder();

      for (let n = 1; n <= 90; n++) {
        const b64 = files[n - 1];
        if (!b64) throw new Error(`Missing GIF ${n}`);
        const bytes = paintGifBytes(b64, colors, alpha);
        const filenameBytes = encoder.encode(`PHD-${padNum(n)}.gif`);
        let crc = -1;
        for (let j = 0; j < bytes.length; j++) {
          crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[j]) & 255];
        }
        const common = [
          20,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          33,
          0,
          ...u32(~crc),
          ...u32(bytes.length),
          ...u32(bytes.length),
          ...u16(filenameBytes.length),
          0,
          0,
        ];
        const header = Uint8Array.from([
          80,
          75,
          3,
          4,
          ...common,
          ...filenameBytes,
        ]);
        const entry = Uint8Array.from([
          80,
          75,
          1,
          2,
          20,
          0,
          ...common,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          ...u32(offset),
          ...filenameBytes,
        ]);
        contents.push(header.buffer as ArrayBuffer, bytes.buffer as ArrayBuffer);
        index.push(entry);
        offset += header.length + bytes.length;
        length += entry.length;

        if (n % 6 === 0) {
          setStatusText(`Đang đóng gói ${n}/90...`);
          await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
        }
      }

      const endRecord = Uint8Array.from([
        80,
        75,
        5,
        6,
        0,
        0,
        0,
        0,
        90,
        0,
        90,
        0,
        ...u32(length),
        ...u32(offset),
        0,
        0,
      ]);
      const zipParts: BlobPart[] = [
        ...contents,
        ...index.map((e) => e.buffer as ArrayBuffer),
        endRecord.buffer as ArrayBuffer,
      ];
      triggerDownload(new Blob(zipParts, { type: "application/zip" }), "PHD-90-GIF.zip");
      setStatusText("Đã tạo gói 90 GIF thành công.");
    } catch {
      setStatusText("Không thể tạo ZIP. Hãy thử tải từng GIF.");
    } finally {
      setZipBusy(false);
    }
  };

  const tipMessage = [2, 3, 5].includes(selected)
    ? "Mẫu đơn sắc chỉ dùng màu thân logo."
    : colors[0] === colors[1]
      ? "Thân và nét nhấn đang cùng màu."
      : colors[0] === colors[2]
        ? "Màu thân trùng với nền xem thử."
        : "";

  const colorLabels = ["Thân logo", "H / Nét nhấn", "Nền"] as const;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
      {/* LEFT STICKY INSPECTOR & PREVIEW */}
      <aside
        data-surface="content"
        className="rounded-[22px] border border-white/85 bg-white/92 p-4 text-[#0B172A] shadow-[0_18px_46px_rgba(12,74,110,0.12)] backdrop-blur-xl sm:p-5 lg:sticky lg:top-20"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-mono text-[11px] font-semibold text-[#0284C7]">
              Mẫu {padNum(selected)} / 90
            </span>
            <h2 className="truncate text-[17px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[18px]">
              {names[selected - 1] ?? `Mẫu ${padNum(selected)}`}
            </h2>
          </div>

          <select
            aria-label="Kích thước xem"
            value={previewSize}
            onChange={(e) => setPreviewSize(Number(e.target.value))}
            className="h-9 shrink-0 cursor-pointer rounded-xl border border-sky-950/14 bg-white px-2.5 text-[12.5px] font-semibold text-[#0B172A] outline-none focus:border-[#0284C7]"
          >
            {SIZE_OPTIONS.map((sz) => (
              <option key={sz} value={sz}>
                {sz} px
              </option>
            ))}
          </select>
        </div>

        {/* Live GIF Preview Box */}
        <div
          id="motion-hero-preview"
          style={{ backgroundColor: colors[2] }}
          className="relative my-3.5 grid min-h-[210px] place-items-center overflow-hidden rounded-2xl border border-sky-950/10 sm:min-h-[250px]"
        >
          {mainPreviewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mainPreviewUrl}
              width={previewSize}
              alt={`GIF ${padNum(selected)} ${names[selected - 1] ?? ""}`}
              className="max-h-[230px] max-w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-[#0284C7]" aria-hidden="true" />
              <span>Đang tải hiệu ứng…</span>
            </div>
          )}
        </div>

        {/* Color Pickers + HEX */}
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-slate-700">Màu sắc</span>
          <button
            type="button"
            onClick={() => applyPalette(PALETTES[0])}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium text-[#0284C7] transition-colors hover:bg-sky-50"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Đặt lại màu</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {colorLabels.map((title, idx) => {
            const i = idx as 0 | 1 | 2;
            return (
              <div key={title} className="min-w-0">
                <span className="block truncate text-[11px] font-medium text-slate-600">
                  {title}
                </span>
                <div className="mt-1 flex items-center gap-1 rounded-xl border border-sky-950/12 bg-white px-1.5 py-1">
                  <input
                    aria-label={title}
                    type="color"
                    value={colors[i]}
                    onChange={(e) => handleColorPicker(i, e.target.value)}
                    className="h-6 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    aria-label={`HEX ${title}`}
                    type="text"
                    maxLength={7}
                    value={hexInputs[i]}
                    onChange={(e) => handleHexInput(i, e.target.value)}
                    onBlur={() => handleHexBlur(i)}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full min-w-0 border-0 bg-transparent font-mono text-[11px] font-semibold text-[#0B172A] outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Preset Palettes */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PALETTES.map((pal) => (
            <button
              key={pal[0]}
              type="button"
              onClick={() => applyPalette(pal)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-sky-950/12 bg-white px-2.5 text-[12px] font-medium text-[#0B172A] transition-colors hover:border-[#0284C7]"
            >
              <span
                aria-hidden="true"
                style={{
                  background: `linear-gradient(115deg, ${pal[1]} 50%, ${pal[2]} 50%)`,
                }}
                className="h-3.5 w-3.5 rounded-full border border-black/15"
              />
              <span>{pal[0]}</span>
            </button>
          ))}
        </div>

        {/* Alpha + Native Dimensions */}
        <div className="mt-3.5 flex items-center justify-between border-t border-sky-950/10 pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
            <input
              type="checkbox"
              checked={alpha}
              onChange={(e) => setAlpha(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0284C7]"
            />
            <span>Nền trong suốt</span>
          </label>
          <span className="font-mono text-[12px] text-slate-500">256 × 256 px</span>
        </div>

        {tipMessage && (
          <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[12px] font-medium text-amber-800">
            {tipMessage}
          </p>
        )}

        {/* Export Actions */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!selectedFile}
            onClick={handleDownloadOne}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-3 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(2,132,199,0.25)] transition-colors hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Tải GIF {padNum(selected)}</span>
          </button>

          <button
            type="button"
            disabled={zipBusy || loadedCount < 90}
            onClick={handleDownloadZip}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-950/14 bg-[#0B172A] px-3 text-[13px] font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {loadedCount < 90
                ? `Nạp ${loadedCount}/90`
                : zipBusy
                  ? "Đang nén..."
                  : "Tải 90 .zip"}
            </span>
          </button>
        </div>

        {statusText && (
          <p role="status" className="mt-2 text-[12px] font-medium text-[#0369A1]">
            {statusText}
          </p>
        )}
        {loadError && (
          <p role="alert" className="mt-2 text-[12px] font-medium text-rose-700">
            {loadError}
          </p>
        )}
      </aside>

      {/* RIGHT 90-GIF LIBRARY */}
      <section
        ref={libraryTopRef}
        data-surface="content"
        className="min-w-0 rounded-[22px] border border-white/85 bg-white/90 p-4 text-[#0B172A] shadow-[0_18px_46px_rgba(12,74,110,0.10)] backdrop-blur-xl sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[18px]">
              Thư viện chuyển động
            </h2>
            <p className="text-[12.5px] text-slate-600">
              Chọn mẫu bất kỳ để tùy biến màu sắc và xuất GIF nền trong suốt.
            </p>
          </div>
          <span className="rounded-full bg-sky-50 px-3 py-1 font-mono text-[12px] font-semibold text-[#0369A1]">
            {filteredIds.length} mẫu
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {GROUPS.map((g) => {
            const active = group === g.key;
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => {
                  setGroup(g.key);
                  setPage(0);
                  setQuery("");
                  setSelected(g.defaultId);
                }}
                className={cn(
                  "h-9 cursor-pointer rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors",
                  active
                    ? "border-[#0B172A] bg-[#0B172A] text-white"
                    : "border-sky-950/12 bg-white text-[#0B172A] hover:border-sky-500/45",
                )}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Tìm theo tên hoặc số mẫu…"
            aria-label="Tìm mẫu"
            className="h-10 w-full rounded-xl border border-sky-950/12 bg-white pr-3.5 pl-10 text-[16px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0284C7] sm:text-[13.5px]"
          />
        </div>

        {/* Cards Grid */}
        {visibleIds.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-sky-950/15 py-12 text-center text-[13.5px] text-slate-500">
            Không tìm thấy mẫu phù hợp.
          </div>
        ) : (
          <div
            id="motion-gif-grid"
            className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3"
          >
            {visibleIds.map((id) => {
              const isOn = id === selected;
              const url = gridUrls[id];
              const label = names[id - 1] ?? `Mẫu ${padNum(id)}`;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelected(id)}
                  className={cn(
                    "group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all duration-150 hover:-translate-y-0.5",
                    isOn
                      ? "border-[#0284C7] ring-2 ring-[#0284C7]"
                      : "border-sky-950/10 hover:border-sky-500/45",
                  )}
                >
                  <figure
                    style={{ backgroundColor: colors[2] }}
                    className="grid h-[108px] w-full place-items-center p-2 sm:h-[136px]"
                  >
                    {url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={label}
                        className="max-h-full max-w-[116px] object-contain"
                      />
                    ) : (
                      <Loader2
                        className="h-4 w-4 animate-spin text-slate-400"
                        aria-hidden="true"
                      />
                    )}
                  </figure>
                  <div className="flex items-center gap-2 border-t border-sky-950/[0.07] bg-white px-2.5 py-2 text-[12.5px]">
                    <span className="font-mono text-[11.5px] font-semibold text-slate-500">
                      {padNum(id)}
                    </span>
                    <span className="truncate font-medium text-[#0B172A]">
                      {label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Phân trang thư viện GIF"
            className="mt-4 flex flex-wrap items-center justify-center gap-1.5"
          >
            {Array.from({ length: totalPages }, (_, idx) => {
              const active = idx === safePage;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPage(idx);
                    libraryTopRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }}
                  className={cn(
                    "h-9 min-w-9 cursor-pointer rounded-xl border px-2.5 text-[13px] font-semibold transition-colors",
                    active
                      ? "border-[#0B172A] bg-[#0B172A] text-white"
                      : "border-sky-950/12 bg-white text-[#0B172A] hover:border-sky-500/45",
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </nav>
        )}
      </section>
    </div>
  );
}
