"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Expand,
  FlipHorizontal2,
  Loader2,
  Minimize2,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { GLASS_PANEL, PILL_PRIMARY, PILL_SECONDARY } from "./AdminUi";

export type CropPresetId = "9:16" | "16:10" | "16:9" | "1:1" | "3:2" | "free";

export interface ImageCropTarget {
  fileOrUrl: File | string;
  fileName?: string;
  title: string;
  defaultPreset: CropPresetId;
  lockPreset?: boolean; // true for App Icon 1:1 or Hero Portrait 3:2
  outputWidth: number; // e.g. 720 for 9:16, 1280 for 16:10, 1600 for 16:9, 512 for 1:1, 1200 for 3:2
  outputHeight: number;
  showPortraitGuide?: boolean; // subtle translucent head/shoulders alignment silhouette for 3:2 Hero Portraits
  preserveAlpha?: boolean; // keep transparent background (WebP supports alpha!)
}

export interface ImageCropModalProps {
  target: ImageCropTarget | null;
  onClose: () => void;
  onApply: (result: {
    file: File;
    width: number;
    height: number;
    previewUrl: string;
  }) => Promise<void> | void;
}

interface PresetOption {
  id: CropPresetId;
  label: string;
  width: number;
  height: number;
}

const PRESET_OPTIONS: PresetOption[] = [
  { id: "9:16", label: "9:16 (Điện thoại)", width: 720, height: 1280 },
  { id: "16:10", label: "16:10 (Máy tính bảng)", width: 1280, height: 800 },
  { id: "16:9", label: "16:9 (Máy tính để bàn)", width: 1600, height: 900 },
  { id: "1:1", label: "1:1 (Icon)", width: 512, height: 512 },
  { id: "3:2", label: "3:2 (Hero)", width: 1200, height: 800 },
  { id: "free", label: "Tự do", width: 1200, height: 900 },
];

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3.5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toWebpFileName(rawName?: string): string {
  const base = (rawName || "cropped-image")
    .split(/[\\/]/)
    .pop()
    ?.replace(/\.[^.]+$/, "")
    .trim();
  return `${base || "cropped-image"}.webp`;
}

function drawCroppedFrame(params: {
  ctx: CanvasRenderingContext2D;
  canvasW: number;
  canvasH: number;
  outW: number;
  outH: number;
  img: HTMLImageElement;
  coverScale: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  flipX: boolean;
  preserveAlpha: boolean;
}) {
  const {
    ctx,
    canvasW,
    canvasH,
    outW,
    outH,
    img,
    coverScale,
    zoom,
    offsetX,
    offsetY,
    rotation,
    flipX,
    preserveAlpha,
  } = params;

  ctx.clearRect(0, 0, canvasW, canvasH);
  if (!preserveAlpha) {
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  const previewScale = canvasW / outW;
  const drawScale = coverScale * zoom * previewScale;
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(
    canvasW / 2 + offsetX * previewScale,
    canvasH / 2 + offsetY * previewScale,
  );
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(flipX ? -1 : 1, 1);
  ctx.drawImage(
    img,
    (-natW * drawScale) / 2,
    (-natH * drawScale) / 2,
    natW * drawScale,
    natH * drawScale,
  );
  ctx.restore();
}

export function ImageCropModal({ target, onClose, onApply }: ImageCropModalProps) {
  const [preset, setPreset] = useState<CropPresetId>("16:9");
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);

  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [stageBox, setStageBox] = useState({ width: 640, height: 320 });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!target) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [target]);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Reset state & load image whenever target changes
  useEffect(() => {
    if (!target) {
      setLoadedImg(null);
      setLoadError(null);
      return;
    }

    setPreset(target.defaultPreset);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotation(0);
    setFlipX(false);
    setLoadError(null);
    setLoadedImg(null);
    setIsApplying(false);

    let revokedUrl: string | null = null;
    let cancelled = false;
    const img = new Image();

    if (typeof target.fileOrUrl === "string") {
      img.crossOrigin = "anonymous";
      img.src = target.fileOrUrl;
    } else {
      revokedUrl = URL.createObjectURL(target.fileOrUrl);
      img.src = revokedUrl;
    }

    img.onload = () => {
      if (cancelled) return;
      setLoadedImg(img);
    };
    img.onerror = () => {
      if (cancelled) return;
      setLoadError(
        "Không thể tải ảnh để cắt. Vui lòng kiểm tra định dạng tệp hoặc quyền CORS của đường dẫn.",
      );
    };

    return () => {
      cancelled = true;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [target]);

  // Escape key to close
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isApplying) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, isApplying, onClose]);

  // Measure available stage box
  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el || !target) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageBox({ width: rect.width, height: rect.height });
      }
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  const rotatedDims = useMemo(() => {
    if (!loadedImg) return { width: 1, height: 1 };
    const isQuarterTurn = Math.abs(rotation) % 180 !== 0;
    return {
      width: isQuarterTurn ? loadedImg.naturalHeight : loadedImg.naturalWidth,
      height: isQuarterTurn ? loadedImg.naturalWidth : loadedImg.naturalHeight,
    };
  }, [loadedImg, rotation]);

  const outputSize = useMemo(() => {
    if (!target) return { width: 1200, height: 800 };
    if (target.lockPreset || preset === target.defaultPreset) {
      return { width: target.outputWidth, height: target.outputHeight };
    }
    if (preset === "free" && loadedImg) {
      const maxEdge = Math.max(rotatedDims.width, rotatedDims.height);
      const scale = maxEdge > 1600 ? 1600 / maxEdge : 1;
      return {
        width: Math.max(1, Math.round(rotatedDims.width * scale)),
        height: Math.max(1, Math.round(rotatedDims.height * scale)),
      };
    }
    const found = PRESET_OPTIONS.find((opt) => opt.id === preset);
    return found
      ? { width: found.width, height: found.height }
      : { width: target.outputWidth, height: target.outputHeight };
  }, [target, preset, loadedImg, rotatedDims]);

  const coverScale = useMemo(() => {
    if (!loadedImg) return 1;
    return Math.max(
      outputSize.width / rotatedDims.width,
      outputSize.height / rotatedDims.height,
    );
  }, [loadedImg, outputSize, rotatedDims]);

  const containZoom = useMemo(() => {
    if (!loadedImg) return 1;
    const containScale = Math.min(
      outputSize.width / rotatedDims.width,
      outputSize.height / rotatedDims.height,
    );
    return clamp(containScale / coverScale, 0.25, MAX_ZOOM);
  }, [loadedImg, outputSize, rotatedDims, coverScale]);

  const stageCssSize = useMemo(() => {
    const padX = 24;
    const padY = 24;
    const availW = Math.max(160, stageBox.width - padX);
    const availH = Math.max(160, stageBox.height - padY);
    const aspect = outputSize.width / outputSize.height;

    let w = availW;
    let h = w / aspect;
    if (h > availH) {
      h = availH;
      w = h * aspect;
    }
    return { width: Math.round(w), height: Math.round(h) };
  }, [stageBox, outputSize]);

  // Render live preview canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg || !target) return;

    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const canvasW = Math.max(1, Math.round(stageCssSize.width * dpr));
    const canvasH = Math.max(1, Math.round(stageCssSize.height * dpr));
    if (canvas.width !== canvasW) canvas.width = canvasW;
    if (canvas.height !== canvasH) canvas.height = canvasH;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawCroppedFrame({
      ctx,
      canvasW,
      canvasH,
      outW: outputSize.width,
      outH: outputSize.height,
      img: loadedImg,
      coverScale,
      zoom,
      offsetX,
      offsetY,
      rotation,
      flipX,
      preserveAlpha: Boolean(target.preserveAlpha),
    });
  }, [
    loadedImg,
    target,
    stageCssSize,
    outputSize,
    coverScale,
    zoom,
    offsetX,
    offsetY,
    rotation,
    flipX,
  ]);

  // Non-passive wheel zoom on canvas stage
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.07 : 1 / 1.07;
      setZoom((prev) => clamp(prev * factor, MIN_ZOOM, MAX_ZOOM));
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleWheel);
  }, [loadedImg]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!loadedImg || isApplying) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      offsetX,
      offsetY,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dxCss = e.clientX - dragStartRef.current.clientX;
    const dyCss = e.clientY - dragStartRef.current.clientY;
    const scaleX = outputSize.width / Math.max(1, stageCssSize.width);
    const scaleY = outputSize.height / Math.max(1, stageCssSize.height);
    setOffsetX(dragStartRef.current.offsetX + dxCss * scaleX);
    setOffsetY(dragStartRef.current.offsetY + dyCss * scaleY);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleFit = useCallback(() => {
    setZoom(containZoom);
    setOffsetX(0);
    setOffsetY(0);
  }, [containZoom]);

  const handleFill = useCallback(() => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  }, []);

  const handleReset = useCallback(() => {
    if (target) setPreset(target.defaultPreset);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotation(0);
    setFlipX(false);
  }, [target]);

  const handleApply = async () => {
    if (!target || !loadedImg || isApplying) return;
    setIsApplying(true);
    setLoadError(null);

    try {
      const offscreen = document.createElement("canvas");
      offscreen.width = outputSize.width;
      offscreen.height = outputSize.height;
      const ctx = offscreen.getContext("2d");
      if (!ctx) throw new Error("Trình duyệt không hỗ trợ Canvas 2D.");

      drawCroppedFrame({
        ctx,
        canvasW: outputSize.width,
        canvasH: outputSize.height,
        outW: outputSize.width,
        outH: outputSize.height,
        img: loadedImg,
        coverScale,
        zoom,
        offsetX,
        offsetY,
        rotation,
        flipX,
        preserveAlpha: Boolean(target.preserveAlpha),
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        offscreen.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error("Không thể xuất ảnh WebP."));
          },
          "image/webp",
          0.9,
        );
      });

      const rawName =
        target.fileName ??
        (target.fileOrUrl instanceof File ? target.fileOrUrl.name : "cropped-image");
      const file = new File([blob], toWebpFileName(rawName), {
        type: "image/webp",
      });
      const previewUrl = URL.createObjectURL(file);

      await onApply({
        file,
        width: outputSize.width,
        height: outputSize.height,
        previewUrl,
      });
      onClose();
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi xử lý và tải ảnh lên.",
      );
    } finally {
      setIsApplying(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {target && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            if (!isApplying) onClose();
          }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B172A]/40 p-3 backdrop-blur-md sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="image-crop-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              GLASS_PANEL,
              "flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden bg-white/95",
            )}
          >
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-sky-950/[0.08] px-5 py-3.5 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id="image-crop-modal-title"
                    className="text-[18px] font-semibold tracking-[-0.025em] text-[#0B172A]"
                  >
                    {target.title}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-950/[0.1] bg-sky-50/90 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0284C7]">
                    {outputSize.width} × {outputSize.height} px · WebP
                    {target.preserveAlpha ? " · Alpha" : ""}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-slate-500">
                  Kéo để căn vị trí, cuộn chuột hoặc kéo thanh trượt để phóng to/thu nhỏ.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isApplying}
                aria-label="Đóng trình cắt ảnh"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-sky-950/[0.06] hover:text-[#0B172A] disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Ratio pills */}
            {!target.lockPreset && (
              <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-sky-950/[0.07] bg-slate-50/60 px-5 py-2 sm:px-6">
                {PRESET_OPTIONS.map((opt) => {
                  const active = preset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPreset(opt.id);
                        setOffsetX(0);
                        setOffsetY(0);
                        setZoom(1);
                      }}
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-all",
                        active
                          ? "bg-[#0B172A] text-white shadow-sm"
                          : "border border-sky-950/[0.09] bg-white/90 text-slate-600 hover:border-[#0284C7]/40 hover:text-[#0284C7]",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Interactive Canvas Crop Stage */}
            <div
              ref={stageContainerRef}
              className="relative flex min-h-[220px] max-h-[44vh] flex-1 items-center justify-center overflow-hidden bg-slate-900/[0.04] p-3"
            >
              {loadError ? (
                <div className="max-w-md rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-center text-[13px] font-medium text-red-700">
                  {loadError}
                </div>
              ) : !loadedImg ? (
                <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0284C7]" />
                  Đang tải ảnh...
                </div>
              ) : (
                <div
                  className="relative overflow-hidden rounded-2xl border border-sky-950/15 shadow-[0_14px_40px_rgba(11,23,42,0.18)]"
                  style={{
                    width: stageCssSize.width,
                    height: stageCssSize.height,
                    backgroundImage: target.preserveAlpha
                      ? "linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)"
                      : undefined,
                    backgroundSize: target.preserveAlpha ? "16px 16px" : undefined,
                    backgroundPosition: target.preserveAlpha
                      ? "0 0, 0 8px, 8px -8px, -8px 0px"
                      : undefined,
                    backgroundColor: target.preserveAlpha ? "#f8fafc" : "#070b14",
                  }}
                >
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="block h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
                  />

                  {/* Rule-of-thirds hairline grid overlay */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 transition-opacity duration-150",
                      isDragging ? "opacity-85" : "opacity-25",
                    )}
                  >
                    <div className="absolute inset-y-0 left-1/3 w-px bg-white/60 shadow-[0_0_2px_rgba(0,0,0,0.45)]" />
                    <div className="absolute inset-y-0 left-2/3 w-px bg-white/60 shadow-[0_0_2px_rgba(0,0,0,0.45)]" />
                    <div className="absolute inset-x-0 top-1/3 h-px bg-white/60 shadow-[0_0_2px_rgba(0,0,0,0.45)]" />
                    <div className="absolute inset-x-0 top-2/3 h-px bg-white/60 shadow-[0_0_2px_rgba(0,0,0,0.45)]" />
                  </div>

                  {/* Hero Portrait head & shoulders alignment guide */}
                  {target.showPortraitGuide && (
                    <svg
                      viewBox="0 0 300 200"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <g
                        fill="none"
                        stroke="rgba(56, 189, 248, 0.65)"
                        strokeWidth="1.25"
                        strokeDasharray="4 4"
                      >
                        {/* Head oval */}
                        <ellipse cx="150" cy="64" rx="26" ry="33" />
                        {/* Shoulders arc */}
                        <path d="M84 198 C86 142 112 118 150 118 C188 118 214 142 216 198" />
                        {/* Center vertical axis */}
                        <line x1="150" y1="14" x2="150" y2="190" strokeOpacity="0.45" />
                      </g>
                    </svg>
                  )}
                </div>
              )}
            </div>

            {/* Controls: Zoom slider + Quick toolbar */}
            <div className="shrink-0 space-y-2.5 border-t border-sky-950/[0.08] bg-white/85 px-5 py-3 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Zoom slider */}
                <div className="flex min-w-[220px] flex-1 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clamp(z - 0.15, MIN_ZOOM, MAX_ZOOM))}
                    disabled={!loadedImg}
                    aria-label="Thu nhỏ"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.1] bg-white text-slate-600 transition-colors hover:text-[#0284C7] disabled:opacity-40"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="range"
                    min={MIN_ZOOM}
                    max={MAX_ZOOM}
                    step={0.01}
                    value={clamp(zoom, MIN_ZOOM, MAX_ZOOM)}
                    disabled={!loadedImg}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    aria-label="Mức thu phóng"
                    className="h-1.5 flex-1 cursor-pointer accent-[#0284C7]"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clamp(z + 0.15, MIN_ZOOM, MAX_ZOOM))}
                    disabled={!loadedImg}
                    aria-label="Phóng to"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.1] bg-white text-slate-600 transition-colors hover:text-[#0284C7] disabled:opacity-40"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-12 text-right font-mono text-[12px] font-semibold text-slate-600">
                    {zoom.toFixed(2)}x
                  </span>
                </div>

                {/* Quick toolbar */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    disabled={!loadedImg}
                    className={cn(PILL_SECONDARY, "px-3 py-1.5 text-[12px]")}
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Xoay 90°
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipX((f) => !f)}
                    disabled={!loadedImg}
                    className={cn(
                      PILL_SECONDARY,
                      "px-3 py-1.5 text-[12px]",
                      flipX && "border-[#0284C7]/50 bg-sky-50 text-[#0284C7]",
                    )}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    Lật ngang
                  </button>
                  <button
                    type="button"
                    onClick={handleFit}
                    disabled={!loadedImg}
                    className={cn(PILL_SECONDARY, "px-3 py-1.5 text-[12px]")}
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    Căn vừa khung
                  </button>
                  <button
                    type="button"
                    onClick={handleFill}
                    disabled={!loadedImg}
                    className={cn(PILL_SECONDARY, "px-3 py-1.5 text-[12px]")}
                  >
                    <Expand className="h-3.5 w-3.5" />
                    Phủ đầy khung
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={!loadedImg}
                    className={cn(PILL_SECONDARY, "px-3 py-1.5 text-[12px]")}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Đặt lại
                  </button>
                </div>
              </div>

              {/* Footer actions */}
              <div className="flex items-center justify-end gap-2.5 border-t border-sky-950/[0.06] pt-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isApplying}
                  className={PILL_SECONDARY}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={!loadedImg || isApplying}
                  className={PILL_PRIMARY}
                >
                  {isApplying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Áp dụng &amp; Tải lên
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
