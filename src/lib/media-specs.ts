import type { ProjectBand } from "@/data/showcase-projects";

export type MediaSpecKey = ProjectBand | "heroPortrait";

export interface MediaSlotSpec {
  key: MediaSpecKey;
  title: string;
  orientation: "portrait" | "landscape";
  orientationLabel: string;
  ratioLabel: string;
  targetRatio: number; // width / height
  recommendedPx: string;
  maxUploadWidth: number;
  maxUploadHeight: number;
  imageSizeHint: string;
  videoSizeHint: string;
  /** Tailwind aspect class matching the real display slot for accurate Admin previews */
  previewAspectClass: string;
  note: string;
}

/**
 * Exact viewport math from RealisticDevices.tsx & HeroIntro.tsx:
 * - iPhone 18 Pro Max active screen: 205 × 349 (~0.587 -> 9:16 portrait)
 * - iPad Pro active viewport:        546 × 308 (~1.773 -> 16:9 landscape)
 * - Studio Display PC active window: 636 × 280..356 (~16:9 landscape)
 * - Hero Dual Portrait stage:        1200 × 800 (1.500 -> 3:2 landscape transparent PNG/WebP)
 */
export const MEDIA_SPECS: Record<MediaSpecKey, MediaSlotSpec> = {
  mobile: {
    key: "mobile",
    title: "iPhone 18 Pro Max (Màn dọc)",
    orientation: "portrait",
    orientationLabel: "Khổ dọc",
    ratioLabel: "9:16 (hoặc 9:19.5)",
    targetRatio: 9 / 16,
    recommendedPx: "720 × 1280 px",
    maxUploadWidth: 1080,
    maxUploadHeight: 2340,
    imageSizeHint: "WebP / PNG < 300 KB",
    videoSizeHint: "MP4 / WebM dọc 720×1280 < 3 MB (5–10s)",
    previewAspectClass: "aspect-[9/16]",
    note: "Dùng ảnh chụp dọc màn hình điện thoại. Nếu lỡ tải ảnh ngang, hệ thống tự chuyển 'Vừa khung' để không cắt mất chữ.",
  },
  tablet: {
    key: "tablet",
    title: "iPad Pro (Màn ngang)",
    orientation: "landscape",
    orientationLabel: "Khổ ngang",
    ratioLabel: "16:9 (hoặc 16:10)",
    targetRatio: 16 / 9,
    recommendedPx: "1280 × 720 px",
    maxUploadWidth: 1600,
    maxUploadHeight: 1080,
    imageSizeHint: "WebP / PNG < 400 KB",
    videoSizeHint: "MP4 / WebM ngang 1280×720 < 4 MB (5–10s)",
    previewAspectClass: "aspect-[16/10]",
    note: "Dùng ảnh chụp ngang giao diện Web/Tablet. Hệ thống tự nén ảnh quá lớn xuống chuẩn Retina mượt 120Hz.",
  },
  desktop: {
    key: "desktop",
    title: "Studio Display PC (Màn rộng)",
    orientation: "landscape",
    orientationLabel: "Khổ ngang rộng",
    ratioLabel: "16:9 (Desktop)",
    targetRatio: 16 / 9,
    recommendedPx: "1600 × 900 px",
    maxUploadWidth: 1920,
    maxUploadHeight: 1200,
    imageSizeHint: "WebP / PNG < 500 KB",
    videoSizeHint: "MP4 / WebM ngang 1600×900 < 5 MB (5–10s)",
    previewAspectClass: "aspect-[16/9]",
    note: "Dùng ảnh chụp toàn màn hình Desktop 16:9 (VD: 1600×900 hoặc 1920×1080) để không bị cắt mép giao diện.",
  },
  heroPortrait: {
    key: "heroPortrait",
    title: "Chân dung Kép Hero (2 lớp)",
    orientation: "landscape",
    orientationLabel: "Khổ ngang 3:2 (Tách nền)",
    ratioLabel: "3:2 (1200 × 800)",
    targetRatio: 1.5,
    recommendedPx: "1200 × 800 px",
    maxUploadWidth: 1600,
    maxUploadHeight: 1200,
    imageSizeHint: "PNG / WebP nền trong suốt < 600 KB",
    videoSizeHint: "Không dùng video",
    previewAspectClass: "aspect-[3/2]",
    note: "Cả 2 ảnh lớp trên và lớp dưới BẮT BUỘC cùng kích thước & cùng vị trí khuôn mặt (chừa trống 2 bên cho iPhone & iPad).",
  },
};

export interface MediaFitAssessment {
  ok: boolean;
  wrongOrientation: boolean;
  recommendedFit: "cover" | "contain";
  badgeText: string;
  warningText?: string;
}

export function evaluateMediaFit(
  width: number,
  height: number,
  specKey: MediaSpecKey,
): MediaFitAssessment {
  const spec = MEDIA_SPECS[specKey];
  if (!width || !height) {
    return {
      ok: true,
      wrongOrientation: false,
      recommendedFit: "cover",
      badgeText: "Chưa rõ kích thước",
    };
  }

  const ratio = width / height;
  const isPortrait = height > width * 1.04;
  const isLandscape = width > height * 1.04;

  const wrongOrientation =
    (spec.orientation === "portrait" && isLandscape) ||
    (spec.orientation === "landscape" && isPortrait);

  if (wrongOrientation) {
    return {
      ok: false,
      wrongOrientation: true,
      recommendedFit: "contain",
      badgeText: `${width}×${height} · Sai chiều`,
      warningText:
        spec.orientation === "portrait"
          ? `Ảnh ${width}×${height} đang là khổ ngang, còn ${spec.title} cần khổ dọc (${spec.recommendedPx}). Đã tự bật "Vừa khung" để không cắt mất nội dung.`
          : `Ảnh ${width}×${height} đang là khổ dọc, còn ${spec.title} cần khổ ngang (${spec.recommendedPx}). Đã tự bật "Vừa khung" để không cắt mất nội dung.`,
    };
  }

  const ratioDelta = Math.abs(ratio - spec.targetRatio) / spec.targetRatio;
  if (ratioDelta > 0.42) {
    return {
      ok: false,
      wrongOrientation: false,
      recommendedFit: "contain",
      badgeText: `${width}×${height} · Lệch tỷ lệ`,
      warningText: `Tỷ lệ ảnh (${width}×${height}) hơi lệch chuẩn ${spec.ratioLabel}. Đã tự bật "Vừa khung" — bạn có thể chuyển lại "Đầy khung" nếu muốn.`,
    };
  }

  return {
    ok: true,
    wrongOrientation: false,
    recommendedFit: "cover",
    badgeText: `${width}×${height} · Chuẩn khung`,
  };
}

export function readImageDimensions(
  file: File,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

export function readVideoDimensions(
  file: File,
): Promise<{ width: number; height: number; duration: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () => {
      const dims = {
        width: video.videoWidth,
        height: video.videoHeight,
        duration: Number.isFinite(video.duration) ? video.duration : 0,
      };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    video.src = url;
  });
}

/**
 * Downscales oversized raw images (e.g. 4K 5MB PNG/JPG) on client canvas into a crisp Retina WebP
 * bounded by the target device's exact max dimensions so the live site stays lightweight & 120Hz smooth.
 * Never upscales small images; preserves transparency on WebP.
 */
export async function optimizeImageFileForSpec(
  file: File,
  specKey: MediaSpecKey,
): Promise<{ file: File; width: number; height: number; optimized: boolean }> {
  const dims = await readImageDimensions(file);
  if (!dims) {
    return { file, width: 0, height: 0, optimized: false };
  }

  // Skip animated GIFs
  if (file.type === "image/gif" || /\.gif$/i.test(file.name)) {
    return { file, width: dims.width, height: dims.height, optimized: false };
  }

  const spec = MEDIA_SPECS[specKey];
  const scale = Math.min(
    1,
    spec.maxUploadWidth / dims.width,
    spec.maxUploadHeight / dims.height,
  );
  const needsResize = scale < 0.99;
  const isHeavy = file.size > 380 * 1024;

  // Already lightweight WebP within bounds -> upload as-is
  if (!needsResize && !isHeavy && file.type === "image/webp") {
    return { file, width: dims.width, height: dims.height, optimized: false };
  }

  const targetW = Math.max(1, Math.round(dims.width * scale));
  const targetH = Math.max(1, Math.round(dims.height * scale));

  try {
    const bitmapUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = rej;
      el.src = bitmapUrl;
    });
    URL.revokeObjectURL(bitmapUrl);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file, width: dims.width, height: dims.height, optimized: false };
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, "image/webp", 0.88),
    );
    if (!blob || blob.size === 0 || (!needsResize && blob.size >= file.size)) {
      return { file, width: dims.width, height: dims.height, optimized: false };
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "screen";
    const optimizedFile = new File([blob], `${baseName}.webp`, {
      type: "image/webp",
    });
    return {
      file: optimizedFile,
      width: targetW,
      height: targetH,
      optimized: true,
    };
  } catch {
    return { file, width: dims.width, height: dims.height, optimized: false };
  }
}
