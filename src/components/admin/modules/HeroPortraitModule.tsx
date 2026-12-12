"use client";

import { useRef, useState, type DragEvent } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Crop,
  Loader2,
  RotateCcw,
  UploadCloud,
} from "lucide-react";
import type { SiteConfig } from "@/types/site";
import { MEDIA_SPECS } from "@/lib/media-specs";
import { cn } from "@/components/ui/cn";
import {
  FieldGroup,
  GLASS_SUBCARD,
  GlassInput,
  GlassSectionCard,
  GlassTextarea,
  PILL_SECONDARY,
  uploadAdminMedia,
  type ToastVariant,
} from "../AdminUi";
import { ImageCropModal, type ImageCropTarget } from "../ImageCropModal";

const DEFAULT_CYBER_PORTRAIT = "/images/hero-cyber.png";
const DEFAULT_SUIT_PORTRAIT = "/images/hero-suit.png";

export function HeroPortraitModule({
  draft,
  onChange,
  onNotify,
}: {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onNotify: (title: string, description?: string, variant?: ToastVariant) => void;
}) {
  const hero = draft.homeHero;
  const [cyberDims, setCyberDims] = useState<{ w: number; h: number } | null>(
    null,
  );
  const [suitDims, setSuitDims] = useState<{ w: number; h: number } | null>(
    null,
  );

  const prefixMissing = !hero.headlinePrefix.trim();
  const highlightMissing = !hero.headlineHighlight.trim();
  const subtitleMissing = !hero.subtitle.trim();

  const portraitRatioDiff =
    cyberDims && suitDims && cyberDims.h > 0 && suitDims.h > 0
      ? Math.abs(
          cyberDims.w / cyberDims.h - suitDims.w / suitDims.h,
        ) /
        (cyberDims.w / cyberDims.h)
      : 0;
  const portraitsMatch =
    Boolean(cyberDims && suitDims) && portraitRatioDiff <= 0.04;
  const heroSpec = MEDIA_SPECS.heroPortrait;

  const setHeroField = <K extends keyof SiteConfig["homeHero"]>(
    key: K,
    value: SiteConfig["homeHero"][K],
  ) => {
    onChange({
      ...draft,
      homeHero: {
        ...hero,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* 1. Headline, Subtitle & CTAs */}
      <GlassSectionCard
        title="Tiêu đề & Lời mở đầu Trang chủ"
        description="Nội dung xuất hiện đầu tiên khi khách mở trang chủ trên nền bầu trời xanh."
      >
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-7">
            <FieldGroup label="Dòng tiêu đề chính *">
              <GlassInput
                value={hero.headlinePrefix}
                onChange={(e) => setHeroField("headlinePrefix", e.target.value)}
                placeholder="Kiến tạo sản phẩm số"
                className={
                  prefixMissing
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : undefined
                }
              />
              {prefixMissing && (
                <p className="text-[11.5px] font-medium text-red-600">
                  Không được để trống
                </p>
              )}
            </FieldGroup>

            <FieldGroup label="Từ nhấn nổi bật *">
              <GlassInput
                value={hero.headlineHighlight}
                onChange={(e) =>
                  setHeroField("headlineHighlight", e.target.value)
                }
                placeholder="chuẩn mực."
                className={
                  highlightMissing
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : undefined
                }
              />
              {highlightMissing && (
                <p className="text-[11.5px] font-medium text-red-600">
                  Không được để trống
                </p>
              )}
            </FieldGroup>

            <FieldGroup label="Đoạn giới thiệu ngắn *" className="sm:col-span-2">
              <GlassTextarea
                value={hero.subtitle}
                onChange={(e) => setHeroField("subtitle", e.target.value)}
                placeholder="Thiết kế và lập trình hệ thống web tốc độ cao..."
                className={
                  subtitleMissing
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : undefined
                }
              />
              {subtitleMissing && (
                <p className="text-[11.5px] font-medium text-red-600">
                  Không được để trống
                </p>
              )}
            </FieldGroup>

            <FieldGroup label="Nút hành động chính (Primary CTA)">
              <GlassInput
                value={hero.primaryCtaLabel}
                onChange={(e) =>
                  setHeroField("primaryCtaLabel", e.target.value)
                }
                placeholder="Xem dự án tiêu biểu"
              />
            </FieldGroup>

            <FieldGroup label="Nút hành động phụ (Secondary CTA)">
              <GlassInput
                value={hero.secondaryCtaLabel}
                onChange={(e) =>
                  setHeroField("secondaryCtaLabel", e.target.value)
                }
                placeholder="Trao đổi trực tiếp"
              />
            </FieldGroup>
          </div>

          {/* Crisp Daylight Sky Live Preview */}
          <div className="flex flex-col justify-between rounded-[24px] border border-sky-950/[0.08] bg-gradient-to-b from-[#9ED3FF]/75 via-[#D4ECFF]/85 to-[#F4FAFF]/95 p-6 shadow-inner xl:col-span-5">
            <span className="w-fit rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#0369A1]">
              Xem trước trực tiếp
            </span>

            <div className="my-5 space-y-3">
              <p className="text-[28px] leading-[1.08] font-semibold tracking-[-0.035em] text-[#0B172A] sm:text-[32px]">
                {hero.headlinePrefix || "Kiến tạo sản phẩm số"}{" "}
                <span className="text-[#0284C7]">
                  {hero.headlineHighlight || "chuẩn mực."}
                </span>
              </p>
              <p className="text-[13.5px] leading-relaxed text-slate-700">
                {hero.subtitle || "Chưa nhập đoạn giới thiệu."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B172A] px-4 py-2 text-[12.5px] font-semibold text-white">
                <span>{hero.primaryCtaLabel || "Xem dự án"}</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-950/[0.14] bg-white/90 px-4 py-2 text-[12.5px] font-medium text-[#0B172A]">
                <span>{hero.secondaryCtaLabel || "Liên hệ"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </GlassSectionCard>

      {/* 2. Direct Dual-Portrait Uploader */}
      <GlassSectionCard
        title="Ảnh Chân dung Kép (3:2 · Hiệu ứng lướt chuột)"
        description={`Tải ảnh PNG/WebP nền trong suốt (${heroSpec.recommendedPx}) rồi căn khớp đầu & vai trên khung 3:2.`}
      >
        {cyberDims && suitDims && (
          <div className="mb-4">
            <div
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[12px] font-medium",
                portraitsMatch
                  ? "border-emerald-200 bg-emerald-50/80 text-emerald-800"
                  : "border-amber-200 bg-amber-50/90 text-amber-900",
              )}
            >
              {portraitsMatch ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              )}
              <span>
                {portraitsMatch
                  ? `2 ảnh khớp tỷ lệ (${cyberDims.w}×${cyberDims.h} px & ${suitDims.w}×${suitDims.h} px)`
                  : `2 ảnh lệch tỷ lệ (${cyberDims.w}×${cyberDims.h} vs ${suitDims.w}×${suitDims.h}) — bấm "Căn & Cắt" để chuẩn hóa 1200×800 px.`}
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <PortraitDropCard
            title="Lớp trên (Hiển thị mặc định)"
            subtitle="Xuất hiện ngay khi vào Trang chủ"
            src={hero.cyberPortrait}
            defaultSrc={DEFAULT_CYBER_PORTRAIT}
            dims={cyberDims}
            onMeasure={setCyberDims}
            onChangeUrl={(url) => setHeroField("cyberPortrait", url)}
            onNotify={onNotify}
          />
          <PortraitDropCard
            title="Lớp dưới (Hiện khi di chuột / chạm)"
            subtitle="Lộ diện qua thấu kính quang học khi tương tác"
            src={hero.suitPortrait}
            defaultSrc={DEFAULT_SUIT_PORTRAIT}
            dims={suitDims}
            onMeasure={setSuitDims}
            onChangeUrl={(url) => setHeroField("suitPortrait", url)}
            onNotify={onNotify}
          />
        </div>
      </GlassSectionCard>
    </div>
  );
}

function PortraitDropCard({
  title,
  subtitle,
  src,
  defaultSrc,
  dims,
  onMeasure,
  onChangeUrl,
  onNotify,
}: {
  title: string;
  subtitle: string;
  src: string;
  defaultSrc: string;
  dims: { w: number; h: number } | null;
  onMeasure: (d: { w: number; h: number }) => void;
  onChangeUrl: (url: string) => void;
  onNotify: (title: string, description?: string, variant?: ToastVariant) => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [cropTarget, setCropTarget] = useState<ImageCropTarget | null>(null);

  const openCropFor = (fileOrUrl: File | string, fileName?: string) => {
    setCropTarget({
      fileOrUrl,
      fileName: fileName || "hero-portrait.webp",
      title: `Căn & Cắt ${title} (3:2)`,
      defaultPreset: "3:2",
      lockPreset: true,
      outputWidth: 1200,
      outputHeight: 800,
      showPortraitGuide: true,
      preserveAlpha: true,
    });
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    openCropFor(file, file.name);
  };

  const handleCropApply = async (result: {
    file: File;
    width: number;
    height: number;
    previewUrl: string;
  }) => {
    setUploading(true);
    try {
      const res = await uploadAdminMedia(result.file);
      if (res.ok && res.url) {
        onMeasure({ w: result.width, h: result.height });
        onChangeUrl(res.url);
        onNotify(
          "Đã tải ảnh chân dung mới",
          `${title} (${result.width}×${result.height} px WebP) — bấm Lưu & Xuất bản để áp dụng.`,
          "success",
        );
      } else {
        onNotify("Tải ảnh thất bại", res.error, "error");
      }
    } finally {
      setUploading(false);
      setCropTarget(null);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const urlMissing = !src.trim();
  const previewSrc = src || defaultSrc;

  return (
    <div className={cn(GLASS_SUBCARD, "flex flex-col gap-4 p-4 sm:p-5")}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[14.5px] font-semibold text-[#0B172A]">
            {title}
          </h3>
          <p className="text-[12px] text-slate-500">{subtitle}</p>
        </div>

        {src !== defaultSrc && (
          <button
            type="button"
            onClick={() => onChangeUrl(defaultSrc)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-sky-950/[0.10] bg-white px-2.5 py-1 text-[11.5px] font-medium text-slate-600 transition hover:border-[#0284C7]/40 hover:text-[#0284C7]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Ảnh gốc</span>
          </button>
        )}
      </div>

      {/* Crisp Sky-Backdrop Live Preview + Drag-and-Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "relative flex aspect-[3/2] w-full items-end justify-center overflow-hidden rounded-[20px] border bg-gradient-to-b from-[#7CC2FA] via-[#CBE7FF] to-[#F3F9FF] transition-all",
          dragOver
            ? "border-2 border-[#0284C7] ring-4 ring-[#0284C7]/18"
            : "border-sky-950/[0.08]",
        )}
      >
        {/* Soft sunlit clouds highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/75 to-transparent"
        />

        {dims && (
          <span className="absolute top-2.5 right-2.5 z-20 rounded-full bg-[#0B172A]/80 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white backdrop-blur-sm">
            {dims.w}×{dims.h} px
          </span>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewSrc}
          alt={title}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              onMeasure({ w: img.naturalWidth, h: img.naturalHeight });
            }
          }}
          className="relative z-10 max-h-[94%] max-w-[92%] object-contain object-bottom drop-shadow-[0_14px_26px_rgba(12,74,110,0.16)]"
        />

        {uploading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-white/80 backdrop-blur-sm">
            <Loader2 className="h-6 w-6 animate-spin text-[#0284C7]" />
            <span className="text-[12.5px] font-semibold text-[#0B172A]">
              Đang tải ảnh lên...
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/webp,image/jpeg,image/avif"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className={cn(PILL_SECONDARY, "shrink-0")}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UploadCloud className="h-3.5 w-3.5" />
            )}
            <span>Tải ảnh mới</span>
          </button>

          <button
            type="button"
            disabled={uploading || !previewSrc}
            onClick={() => openCropFor(previewSrc)}
            className={cn(PILL_SECONDARY, "shrink-0")}
          >
            <Crop className="h-3.5 w-3.5" />
            <span>Căn &amp; Cắt</span>
          </button>

          <div className="relative min-w-[160px] flex-1">
            <GlassInput
              value={src}
              onChange={(e) => onChangeUrl(e.target.value)}
              placeholder={defaultSrc}
              aria-label={`Đường dẫn ${title}`}
              className={cn(
                "py-2 font-mono text-[12px]",
                urlMissing && "border-red-400 focus:border-red-500 focus:ring-red-200",
              )}
            />
          </div>
        </div>
        {urlMissing && (
          <p className="text-[11.5px] font-medium text-red-600">
            Không được để trống đường dẫn ảnh chân dung
          </p>
        )}
      </div>

      <ImageCropModal
        target={cropTarget}
        onClose={() => setCropTarget(null)}
        onApply={handleCropApply}
      />
    </div>
  );
}
