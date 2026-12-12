"use client";

import { useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Crop,
  ExternalLink,
  Film,
  Globe,
  ImagePlus,
  Images,
  Loader2,
  Monitor,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { SiteConfig } from "@/types/site";
import {
  getProjectThumbnailSrc,
  type AppPermissionKey,
  type AppThirdPartySdkKey,
  type ProjectBand,
  type ProjectCategory,
  type ProjectLandingConfig,
  type ProjectMedia,
  type ProjectSlide,
  type ShowcaseProject,
} from "@/data/showcase-projects";
import {
  PERMISSION_CATALOG,
  SDK_CATALOG,
  getProjectLandingPath,
  getProjectPrivacyPath,
  slugifyProjectSlug,
} from "@/lib/project-landing";
import {
  MEDIA_SPECS,
  evaluateMediaFit,
  optimizeImageFileForSpec,
  readVideoDimensions,
} from "@/lib/media-specs";
import { cn } from "@/components/ui/cn";
import {
  FieldGroup,
  GLASS_PANEL,
  GLASS_SUBCARD,
  GlassInput,
  GlassSelect,
  GlassTextarea,
  PILL_PRIMARY,
  PILL_SECONDARY,
  uploadAdminMedia,
  type ToastVariant,
} from "../AdminUi";
import {
  ImageCropModal,
  type CropPresetId,
  type ImageCropTarget,
} from "../ImageCropModal";

const BAND_CROP_PRESET: Record<
  ProjectBand,
  { preset: CropPresetId; width: number; height: number }
> = {
  mobile: { preset: "9:16", width: 720, height: 1280 },
  tablet: { preset: "16:10", width: 1280, height: 800 },
  desktop: { preset: "16:9", width: 1600, height: 900 },
};

function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

type BandFilter = "all" | ProjectBand;

const DEVICE_OPTIONS: {
  band: ProjectBand;
  platform: ShowcaseProject["platform"];
  title: string;
  subtitle: string;
  filterLabel: string;
  Icon: typeof Smartphone;
}[] = [
  {
    band: "mobile",
    platform: "Mobile & Web",
    title: "Điện thoại",
    subtitle: "Mobile · Màn hình dọc",
    filterLabel: "Điện thoại",
    Icon: Smartphone,
  },
  {
    band: "tablet",
    platform: "Web & Tablet",
    title: "Máy tính bảng",
    subtitle: "Web & Tablet · Khung rộng",
    filterLabel: "Máy tính bảng",
    Icon: Tablet,
  },
  {
    band: "desktop",
    platform: "Enterprise Desktop",
    title: "Máy tính để bàn",
    subtitle: "Enterprise · Màn hình 5K",
    filterLabel: "Máy tính để bàn",
    Icon: Monitor,
  },
];

const CATEGORIES: ProjectCategory[] = ["SaaS", "E-Commerce", "FinTech", "AI"];

const DEFAULT_SLIDE_LABELS = [
  "Trang chủ",
  "Chi tiết",
  "Thanh toán",
  "Bảng điều khiển",
  "Báo cáo",
];

function createEmptyProject(band: ProjectBand): ShowcaseProject {
  const device =
    DEVICE_OPTIONS.find((d) => d.band === band) ?? DEVICE_OPTIONS[0];
  const uid = `du-an-${Date.now().toString(36)}`;
  return {
    id: uid,
    title: "Dự án mới",
    category: "SaaS",
    year: String(new Date().getFullYear()),
    platform: device.platform,
    band: device.band,
    domain: "app.phddeveloper.vn",
    liveUrl: "",
    metric: "+120% Hiệu suất",
    surfaceClass: "bg-[#F3F8FD]",
    inkClass: "text-[#0B172A]",
    mutedClass: "text-[#475569]",
    accentHex: "#0284C7",
    tagline: "Web & Product Engineering",
    summary:
      "Mô tả ngắn gọn giá trị sản phẩm, bài toán giải quyết và trải nghiệm thực tế của khách hàng.",
    architecture:
      "Next.js App Router kết hợp API tối ưu, bộ nhớ đệm thông minh và quy chuẩn hiệu năng Core Web Vitals.",
    role: "Full-stack Product Engineer",
    stack: ["Next.js", "TypeScript", "PostgreSQL"],
    preview: { type: "slides", slides: [] },
  };
}

function deriveSlideLabel(fileName: string, index: number): string {
  const clean = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  if (clean && clean.length <= 24 && !/^\d+$/.test(clean)) {
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return DEFAULT_SLIDE_LABELS[index] ?? `Màn hình ${index + 1}`;
}

export function ProjectsModule({
  draft,
  onChange,
  onNotify,
}: {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onNotify: (title: string, description?: string, variant?: ToastVariant) => void;
}) {
  const projects = draft.showcaseProjects ?? [];
  const [filter, setFilter] = useState<BandFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(
    projects[0]?.id ?? null,
  );

  const setProjects = (nextProjects: ShowcaseProject[]) => {
    onChange({ ...draft, showcaseProjects: nextProjects });
  };

  const handleAddProject = () => {
    const targetBand: ProjectBand = filter === "all" ? "mobile" : filter;
    const created = createEmptyProject(targetBand);
    setProjects([created, ...projects]);
    setExpandedId(created.id);
    onNotify(
      "Đã tạo dự án mới",
      "Tải ảnh chụp màn hình hoặc video ngắn rồi bấm Lưu & Xuất bản để đưa lên thiết bị.",
      "info",
    );
  };

  const updateProjectById = (
    id: string,
    updater: (project: ShowcaseProject) => ShowcaseProject,
  ) => {
    setProjects(projects.map((p) => (p.id === id ? updater(p) : p)));
  };

  const moveProject = (id: string, direction: -1 | 1) => {
    const idx = projects.findIndex((p) => p.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setProjects(copy);
  };

  const duplicateProject = (project: ShowcaseProject) => {
    const idx = projects.findIndex((p) => p.id === project.id);
    const clone: ShowcaseProject = {
      ...project,
      id: `${project.id}-copy-${Date.now().toString(36).slice(-4)}`,
      title: `${project.title} (Bản sao)`,
      stack: [...project.stack],
      preview:
        project.preview?.type === "slides"
          ? {
              type: "slides",
              slides: project.preview.slides.map((s) => ({ ...s })),
            }
          : project.preview
            ? { ...project.preview }
            : { type: "interactive" },
      xrayCode: project.xrayCode ? { ...project.xrayCode } : undefined,
    };
    const copy = [...projects];
    copy.splice(idx + 1, 0, clone);
    setProjects(copy);
    setExpandedId(clone.id);
    onNotify("Đã nhân bản dự án", clone.title, "info");
  };

  const deleteProject = (id: string) => {
    const target = projects.find((p) => p.id === id);
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (expandedId === id) {
      setExpandedId(remaining[0]?.id ?? null);
    }
    onNotify(
      "Đã xóa dự án khỏi danh sách",
      target ? `${target.title} — nhấn Lưu & Xuất bản để xác nhận.` : undefined,
      "info",
    );
  };

  const visibleProjects =
    filter === "all" ? projects : projects.filter((p) => p.band === filter);

  const countByBand = (band: ProjectBand) =>
    projects.filter((p) => p.band === band).length;

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <div className={cn(GLASS_PANEL, "p-5 sm:p-7")}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[22px]">
              Dự án &amp; Màn hình Thiết bị
            </h2>
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-slate-600">
              Chọn thiết bị (<strong className="text-[#0B172A]">iPhone · iPad · PC</strong>), tải ảnh/video và điền thông tin chính để hiển thị lên Trang chủ.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddProject}
            className={cn(PILL_PRIMARY, "px-5 py-2.5 text-[13.5px]")}
          >
            <Plus className="h-4 w-4" />
            <span>Thêm dự án mới</span>
          </button>
        </div>

        {/* Band Filter Pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-sky-950/[0.07] pt-4">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
              filter === "all"
                ? "border-[#0B172A] bg-[#0B172A] text-white shadow-sm"
                : "border-sky-950/[0.11] bg-white/85 text-slate-700 hover:border-[#0284C7]/45 hover:text-[#0284C7]",
            )}
          >
            <span>Tất cả</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 font-mono text-[10.5px]",
                filter === "all"
                  ? "bg-white/20 text-white"
                  : "bg-sky-100/80 text-slate-600",
              )}
            >
              {projects.length}
            </span>
          </button>

          {DEVICE_OPTIONS.map((dev) => {
            const Icon = dev.Icon;
            const active = filter === dev.band;
            return (
              <button
                key={dev.band}
                type="button"
                onClick={() => setFilter(dev.band)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
                  active
                    ? "border-[#0284C7] bg-[#0284C7] text-white shadow-sm"
                    : "border-sky-950/[0.11] bg-white/85 text-slate-700 hover:border-[#0284C7]/45 hover:text-[#0284C7]",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{dev.filterLabel}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10.5px]",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-sky-100/80 text-slate-600",
                  )}
                >
                  {countByBand(dev.band)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Project Cards */}
      {visibleProjects.length === 0 ? (
        <div className={cn(GLASS_PANEL, "p-10 text-center")}>
          <p className="text-[15px] font-semibold text-[#0B172A]">
            Chưa có dự án nào cho nhóm thiết bị này
          </p>
          <p className="mt-1 text-[13px] text-slate-600">
            Bấm nút bên dưới để tạo dự án đầu tiên và tải ảnh chụp sản phẩm lên.
          </p>
          <button
            type="button"
            onClick={handleAddProject}
            className={cn(PILL_PRIMARY, "mt-4")}
          >
            <Plus className="h-4 w-4" />
            <span>Thêm dự án mới</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {visibleProjects.map((project) => {
            const globalIndex = projects.findIndex((p) => p.id === project.id);
            const isExpanded = expandedId === project.id;
            return (
              <ProjectEditorCard
                key={project.id}
                project={project}
                index={globalIndex}
                total={projects.length}
                expanded={isExpanded}
                onToggle={() =>
                  setExpandedId(isExpanded ? null : project.id)
                }
                onUpdate={(updater) => updateProjectById(project.id, updater)}
                onMove={(dir) => moveProject(project.id, dir)}
                onDuplicate={() => duplicateProject(project)}
                onDelete={() => deleteProject(project.id)}
                onNotify={onNotify}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProjectEditorCard({
  project,
  index,
  total,
  expanded,
  onToggle,
  onUpdate,
  onMove,
  onDuplicate,
  onDelete,
  onNotify,
}: {
  project: ShowcaseProject;
  index: number;
  total: number;
  expanded: boolean;
  onToggle: () => void;
  onUpdate: (updater: (prev: ShowcaseProject) => ShowcaseProject) => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onNotify: (title: string, description?: string, variant?: ToastVariant) => void;
}) {
  const [stackInput, setStackInput] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [xrayOpen, setXrayOpen] = useState(Boolean(project.xrayCode));
  const [uploadingSlides, setUploadingSlides] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [cropState, setCropState] = useState<{
    target: ImageCropTarget;
    action:
      | { kind: "new-slide"; fileName: string }
      | { kind: "edit-slide"; slideIdx: number }
      | { kind: "app-icon" }
      | { kind: "video-poster" };
  } | null>(null);

  const slidesFileRef = useRef<HTMLInputElement | null>(null);
  const videoFileRef = useRef<HTMLInputElement | null>(null);
  const posterFileRef = useRef<HTMLInputElement | null>(null);
  const iconFileRef = useRef<HTMLInputElement | null>(null);

  const deviceMeta =
    DEVICE_OPTIONS.find((d) => d.band === project.band) ?? DEVICE_OPTIONS[0];
  const DeviceIcon = deviceMeta.Icon;
  const thumb = project.appIcon || getProjectThumbnailSrc(project);
  const mediaMode: ProjectMedia["type"] = project.preview?.type ?? "interactive";

  const setField = <K extends keyof ShowcaseProject>(
    key: K,
    value: ShowcaseProject[K],
  ) => {
    onUpdate((prev) => ({ ...prev, [key]: value }));
  };

  const setMediaMode = (nextMode: ProjectMedia["type"]) => {
    onUpdate((prev) => {
      if (nextMode === "interactive") {
        return { ...prev, preview: { type: "interactive" } };
      }
      if (nextMode === "slides") {
        const existingSlides =
          prev.preview?.type === "slides" ? prev.preview.slides : [];
        return {
          ...prev,
          preview: { type: "slides", slides: existingSlides },
        };
      }
      const existingSrc =
        prev.preview?.type === "video" ? prev.preview.src : "";
      const existingPoster =
        prev.preview?.type === "video" ? prev.preview.poster : "";
      return {
        ...prev,
        preview: { type: "video", src: existingSrc, poster: existingPoster },
      };
    });
  };

  const handleUploadSlides = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/") || /\.(webp|png|jpe?g|avif|gif)$/i.test(f.name),
    );
    if (files.length === 0) {
      onNotify(
        "Vui lòng chọn tệp hình ảnh",
        "Hỗ trợ .webp, .png, .jpg, .avif (khuyên dùng < 300KB).",
        "error",
      );
      return;
    }

    // Single screenshot: open interactive ImageCropModal locked to the selected device ratio
    if (files.length === 1) {
      const bandSpec = BAND_CROP_PRESET[project.band];
      setCropState({
        target: {
          fileOrUrl: files[0],
          fileName: files[0].name,
          title: `Căn & Cắt ảnh màn hình (${deviceMeta.title})`,
          defaultPreset: bandSpec.preset,
          lockPreset: true,
          outputWidth: bandSpec.width,
          outputHeight: bandSpec.height,
        },
        action: { kind: "new-slide", fileName: files[0].name },
      });
      return;
    }

    setUploadingSlides(true);
    try {
      const spec = MEDIA_SPECS[project.band];
      const currentSlides =
        project.preview?.type === "slides" ? project.preview.slides : [];
      const uploaded: ProjectSlide[] = [];
      let failCount = 0;
      let rejectedCount = 0;
      let optimizedCount = 0;

      const results = await Promise.all(
        files.map(async (rawFile) => {
          const opt = await optimizeImageFileForSpec(rawFile, project.band);
          const check = evaluateMediaFit(opt.width, opt.height, project.band);
          if (!check.ok) {
            return { rawFile, opt, check, res: null };
          }
          const res = await uploadAdminMedia(opt.file);
          return { rawFile, opt, check, res };
        }),
      );

      results.forEach(({ rawFile, opt, check, res }, idx) => {
        if (!res) {
          rejectedCount += 1;
          return;
        }
        if (res.ok && res.url) {
          if (opt.optimized) optimizedCount += 1;
          uploaded.push({
            label: deriveSlideLabel(rawFile.name, currentSlides.length + idx),
            src: res.url,
            fit: check.recommendedFit,
            position: check.recommendedFit === "contain" ? "center" : "top",
            width: opt.width || undefined,
            height: opt.height || undefined,
          });
        } else {
          failCount += 1;
        }
      });

      if (uploaded.length > 0) {
        onUpdate((prev) => {
          const prevSlides =
            prev.preview?.type === "slides" ? prev.preview.slides : [];
          return {
            ...prev,
            preview: {
              type: "slides",
              slides: [...prevSlides, ...uploaded],
            },
          };
        });
        if (rejectedCount > 0) {
          onNotify(
            `Đã tải ${uploaded.length} ảnh (từ chối ${rejectedCount} ảnh sai tỉ lệ)`,
            `Thiết bị ${deviceMeta.title} chỉ nhận ảnh tỉ lệ ${spec.ratioLabel} (${spec.recommendedPx}). Hãy tải từng ảnh để cắt đúng khung.`,
            "info",
          );
        } else {
          onNotify(
            `Đã tải lên ${uploaded.length} ảnh chuẩn khung${optimizedCount > 0 ? " (tự nén WebP nhẹ)" : ""}`,
            failCount > 0
              ? `${failCount} tệp lỗi định dạng hoặc vượt quá 15MB.`
              : "Đổi tên nhãn hoặc sắp xếp thứ tự rồi bấm Lưu & Xuất bản.",
            "success",
          );
        }
      } else if (rejectedCount > 0) {
        onNotify(
          `Từ chối ${rejectedCount} ảnh sai tỉ lệ màn hình ${deviceMeta.title}`,
          `Vui lòng chọn ảnh đúng tỉ lệ ${spec.ratioLabel} (${spec.recommendedPx}), hoặc tải từng ảnh một để cắt chuẩn khung.`,
          "error",
        );
      } else {
        onNotify(
          "Tải ảnh thất bại",
          results.find((r) => r.res && !r.res.ok)?.res?.error ??
            "Không thể lưu ảnh lên máy chủ.",
          "error",
        );
      }
    } finally {
      setUploadingSlides(false);
    }
  };

  const handleUploadVideo = async (file: File | undefined) => {
    if (!file) return;
    setUploadingVideo(true);
    try {
      const spec = MEDIA_SPECS[project.band];
      const vDims = await readVideoDimensions(file);
      if (vDims) {
        const check = evaluateMediaFit(vDims.width, vDims.height, project.band);
        if (!check.ok) {
          onNotify(
            `Video sai tỉ lệ màn hình ${deviceMeta.title}`,
            `Video ${vDims.width}×${vDims.height}px không khớp chuẩn ${spec.ratioLabel} (${spec.recommendedPx}). Vui lòng chọn video đúng tỉ lệ thiết bị.`,
            "error",
          );
          return;
        }
      }
      const res = await uploadAdminMedia(file);
      if (res.ok && res.url) {
        onUpdate((prev) => ({
          ...prev,
          preview: {
            type: "video",
            src: res.url!,
            poster:
              prev.preview?.type === "video" ? prev.preview.poster : undefined,
            fit: "cover",
            width: vDims?.width || undefined,
            height: vDims?.height || undefined,
          },
        }));
        onNotify(
          "Đã tải video demo chuẩn khung",
          vDims
            ? `${file.name} (${vDims.width}×${vDims.height}px)`
            : file.name,
          "success",
        );
      } else {
        onNotify("Tải video thất bại", res.error, "error");
      }
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleUploadPoster = (file: File | undefined) => {
    if (!file) return;
    const bandSpec = BAND_CROP_PRESET[project.band];
    setCropState({
      target: {
        fileOrUrl: file,
        fileName: file.name,
        title: `Căn & Cắt ảnh bìa Video (${deviceMeta.title})`,
        defaultPreset: bandSpec.preset,
        lockPreset: true,
        outputWidth: bandSpec.width,
        outputHeight: bandSpec.height,
      },
      action: { kind: "video-poster" },
    });
  };

  const handleUploadIcon = (file: File | undefined) => {
    if (!file) return;
    setCropState({
      target: {
        fileOrUrl: file,
        fileName: file.name,
        title: "Căn & Cắt Icon App (1:1)",
        defaultPreset: "1:1",
        lockPreset: true,
        outputWidth: 512,
        outputHeight: 512,
        preserveAlpha: true,
      },
      action: { kind: "app-icon" },
    });
  };

  const handleCropApply = async (result: {
    file: File;
    width: number;
    height: number;
    previewUrl: string;
  }) => {
    if (!cropState) return;
    const { action } = cropState;

    if (action.kind === "app-icon") {
      setUploadingIcon(true);
      try {
        const res = await uploadAdminMedia(result.file);
        if (res.ok && res.url) {
          setField("appIcon", res.url);
          onNotify(
            "Đã cập nhật Icon App",
            "Icon 1:1 đã được cắt & tối ưu WebP.",
            "success",
          );
        } else {
          onNotify("Tải Icon App thất bại", res.error, "error");
        }
      } finally {
        setUploadingIcon(false);
        setCropState(null);
      }
      return;
    }

    if (action.kind === "video-poster") {
      setUploadingPoster(true);
      try {
        const res = await uploadAdminMedia(result.file);
        if (res.ok && res.url) {
          onUpdate((prev) => ({
            ...prev,
            preview: {
              type: "video",
              src: prev.preview?.type === "video" ? prev.preview.src : "",
              poster: res.url!,
              fit: prev.preview?.type === "video" ? prev.preview.fit : undefined,
              width: prev.preview?.type === "video" ? prev.preview.width : undefined,
              height:
                prev.preview?.type === "video" ? prev.preview.height : undefined,
            },
          }));
          onNotify(
            "Đã cập nhật ảnh bìa video (Poster)",
            `${result.width}×${result.height}px WebP`,
            "success",
          );
        } else {
          onNotify("Tải ảnh bìa thất bại", res.error, "error");
        }
      } finally {
        setUploadingPoster(false);
        setCropState(null);
      }
      return;
    }

    if (action.kind === "new-slide" || action.kind === "edit-slide") {
      setUploadingSlides(true);
      try {
        const res = await uploadAdminMedia(result.file);
        if (res.ok && res.url) {
          if (action.kind === "new-slide") {
            onUpdate((prev) => {
              const prevSlides =
                prev.preview?.type === "slides" ? prev.preview.slides : [];
              return {
                ...prev,
                preview: {
                  type: "slides",
                  slides: [
                    ...prevSlides,
                    {
                      label: deriveSlideLabel(
                        action.fileName,
                        prevSlides.length,
                      ),
                      src: res.url!,
                      fit: "cover",
                      position: "center",
                      width: result.width,
                      height: result.height,
                    },
                  ],
                },
              };
            });
            onNotify(
              "Đã tải ảnh màn hình đã căn cắt",
              `${result.width}×${result.height}px WebP`,
              "success",
            );
          } else {
            updateSlide(action.slideIdx, {
              src: res.url,
              width: result.width,
              height: result.height,
              fit: "cover",
              position: "center",
            });
            onNotify(
              "Đã cập nhật ảnh đã căn cắt",
              `${result.width}×${result.height}px WebP`,
              "success",
            );
          }
        } else {
          onNotify("Tải ảnh thất bại", res.error, "error");
        }
      } finally {
        setUploadingSlides(false);
        setCropState(null);
      }
    }
  };

  const handleDropSlides = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      void handleUploadSlides(e.dataTransfer.files);
    }
  };

  const updateSlide = (
    slideIdx: number,
    patch: Partial<ProjectSlide>,
  ) => {
    onUpdate((prev) => {
      if (prev.preview?.type !== "slides") return prev;
      return {
        ...prev,
        preview: {
          type: "slides",
          slides: prev.preview.slides.map((s, i) =>
            i === slideIdx ? { ...s, ...patch } : s,
          ),
        },
      };
    });
  };

  const moveSlide = (slideIdx: number, dir: -1 | 1) => {
    onUpdate((prev) => {
      if (prev.preview?.type !== "slides") return prev;
      const target = slideIdx + dir;
      if (target < 0 || target >= prev.preview.slides.length) return prev;
      const copy = [...prev.preview.slides];
      const [item] = copy.splice(slideIdx, 1);
      copy.splice(target, 0, item);
      return {
        ...prev,
        preview: { type: "slides", slides: copy },
      };
    });
  };

  const deleteSlide = (slideIdx: number) => {
    onUpdate((prev) => {
      if (prev.preview?.type !== "slides") return prev;
      return {
        ...prev,
        preview: {
          type: "slides",
          slides: prev.preview.slides.filter((_, i) => i !== slideIdx),
        },
      };
    });
  };

  const addStackTag = () => {
    const tag = stackInput.trim();
    if (!tag) return;
    if (!project.stack.includes(tag)) {
      setField("stack", [...project.stack, tag]);
    }
    setStackInput("");
  };

  const removeStackTag = (tag: string) => {
    setField(
      "stack",
      project.stack.filter((t) => t !== tag),
    );
  };

  const titleMissing = !project.title.trim();
  const domainMissing = !project.domain.trim();
  const summaryMissing = !project.summary.trim();
  const slidesMissing =
    project.preview?.type === "slides" && project.preview.slides.length === 0;
  const videoMissing =
    project.preview?.type === "video" && !project.preview.src.trim();
  const liveUrlInvalid = Boolean(
    project.liveUrl && project.liveUrl.trim() && !isValidHttpUrl(project.liveUrl),
  );
  const landingSlugMissing = Boolean(
    project.landing?.enabled && !project.landing.slug.trim(),
  );
  const projectErrorCount = [
    titleMissing,
    domainMissing,
    summaryMissing,
    slidesMissing,
    videoMissing,
    liveUrlInvalid,
    landingSlugMissing,
  ].filter(Boolean).length;

  const ensureLanding = (base?: ProjectLandingConfig): ProjectLandingConfig => ({
    enabled: true,
    slug: base?.slug || slugifyProjectSlug(project.title || project.id),
    heroTitle: base?.heroTitle || project.title,
    heroSubtitle: base?.heroSubtitle || project.summary,
    playStoreUrl: base?.playStoreUrl ?? "",
    appStoreUrl: base?.appStoreUrl ?? "",
    highlights:
      base?.highlights && base.highlights.length >= 3
        ? base.highlights
        : [
            {
              title: base?.highlights?.[0]?.title || "Tính năng nổi bật 1",
              desc:
                base?.highlights?.[0]?.desc ||
                "Mô tả giá trị cốt lõi đầu tiên của ứng dụng.",
            },
            {
              title: base?.highlights?.[1]?.title || "Tính năng nổi bật 2",
              desc:
                base?.highlights?.[1]?.desc ||
                "Hoạt động mượt mà, ổn định và dễ sử dụng trên điện thoại.",
            },
            {
              title: base?.highlights?.[2]?.title || "Tính năng nổi bật 3",
              desc:
                base?.highlights?.[2]?.desc ||
                "Lưu trữ an toàn trên thiết bị, bảo vệ quyền riêng tư.",
            },
          ],
    privacyEnabled: base?.privacyEnabled ?? true,
    appVersion: base?.appVersion || "1.0.0",
    permissions: base?.permissions ?? [
      "camera",
      "location",
      "photos",
      "internet",
    ],
    sdks: base?.sdks ?? ["admob", "play_billing"],
  });

  const patchLanding = (patch: Partial<ProjectLandingConfig>) => {
    onUpdate((prev) => ({
      ...prev,
      landing: {
        ...ensureLanding(prev.landing),
        ...patch,
      },
    }));
  };

  const toggleLandingPermission = (key: AppPermissionKey) => {
    const cur = ensureLanding(project.landing).permissions;
    const next = cur.includes(key)
      ? cur.filter((k) => k !== key)
      : [...cur, key];
    patchLanding({ permissions: next });
  };

  const toggleLandingSdk = (key: AppThirdPartySdkKey) => {
    const cur = ensureLanding(project.landing).sdks;
    const next = cur.includes(key)
      ? cur.filter((k) => k !== key)
      : [...cur, key];
    patchLanding({ sdks: next });
  };

  const landingPath = getProjectLandingPath(project);
  const privacyPath = getProjectPrivacyPath(project);

  const mediaSummary =
    project.preview?.type === "slides"
      ? `${project.preview.slides.length} ảnh màn hình`
      : project.preview?.type === "video"
        ? project.preview.src
          ? "Video MP4"
          : "Chưa tải video"
        : "Mẫu tương tác sẵn";

  return (
    <article
      className={cn(
        GLASS_PANEL,
        "overflow-hidden transition-shadow duration-200",
        expanded && "shadow-[0_26px_70px_rgba(12,74,110,0.14)]",
      )}
    >
      {/* Card Header Row */}
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
        >
          {/* Mini Thumbnail or Device Plate */}
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-sky-950/[0.09] bg-gradient-to-br from-sky-50 to-white text-[#0284C7] shadow-sm">
            {thumb ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={thumb}
                alt={project.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <DeviceIcon className="h-5 w-5" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h3 className="truncate text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[16px]">
                {project.title || "Dự án chưa đặt tên"}
              </h3>
              <span className="whitespace-nowrap rounded-full bg-sky-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                {deviceMeta.title}
              </span>
              <span className="whitespace-nowrap rounded-full border border-sky-950/[0.08] bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {project.category} · {project.year}
              </span>
              {projectErrorCount > 0 && (
                <span className="whitespace-nowrap rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                  Thiếu {projectErrorCount} mục
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12.5px] text-slate-500">
              <span className="font-mono text-[12px] text-slate-600">
                {project.domain || "chưa nhập domain"}
              </span>
              <span>·</span>
              <span className="whitespace-nowrap">{mediaSummary}</span>
              {project.metric && (
                <>
                  <span>·</span>
                  <span className="whitespace-nowrap font-medium text-[#0B172A]">
                    {project.metric}
                  </span>
                </>
              )}
            </div>
          </div>

          <ChevronDown
            className={cn(
              "h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform duration-200",
              expanded && "rotate-180 text-[#0284C7]",
            )}
          />
        </button>

        {/* Quick Row Controls */}
        <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-sky-950/[0.06] pt-2.5 sm:border-t-0 sm:pt-0">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            title="Di chuyển lên"
            aria-label="Di chuyển dự án lên"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-600 transition-colors hover:border-[#0284C7]/45 hover:text-[#0284C7] disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            title="Di chuyển xuống"
            aria-label="Di chuyển dự án xuống"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-600 transition-colors hover:border-[#0284C7]/45 hover:text-[#0284C7] disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            title="Nhân bản dự án"
            aria-label="Nhân bản dự án"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-600 transition-colors hover:border-[#0284C7]/45 hover:text-[#0284C7]"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Xóa dự án"
            aria-label="Xóa dự án"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white/85 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Editor Body */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-sky-950/[0.07]"
          >
            <div className="space-y-6 p-5 sm:p-6">
              {/* 1. Visual 3-Device Picker */}
              <div className="space-y-2.5">
                <p className="text-[12.5px] font-semibold text-[#0B172A]">
                  1. Chọn thiết bị hiển thị trên Trang chủ
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {DEVICE_OPTIONS.map((dev) => {
                    const Icon = dev.Icon;
                    const active = project.band === dev.band;
                    return (
                      <button
                        key={dev.band}
                        type="button"
                        onClick={() =>
                          onUpdate((prev) => ({
                            ...prev,
                            band: dev.band,
                            platform: dev.platform,
                          }))
                        }
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all",
                          active
                            ? "border-[#0284C7] bg-sky-50/90 shadow-[0_6px_18px_rgba(2,132,199,0.12)] ring-2 ring-[#0284C7]/15"
                            : "border-sky-950/[0.09] bg-white/80 hover:border-sky-950/[0.2] hover:bg-white",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                            active
                              ? "bg-[#0284C7] text-white"
                              : "bg-sky-100/70 text-[#0B172A]",
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-semibold text-[#0B172A]">
                            {dev.title}
                          </div>
                          <div className="truncate text-[11.5px] text-slate-500">
                            {dev.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Icon App (1:1) + Màn hình sản phẩm */}
              <div className={cn(GLASS_SUBCARD, "space-y-4 p-4 sm:p-5")}>
                {/* App Icon Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-950/[0.08] bg-white/85 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[13px] border border-sky-950/[0.10] bg-white shadow-xs">
                      {project.appIcon ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={project.appIcon}
                          alt={`Icon ${project.title}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <DeviceIcon className="h-5 w-5 text-[#0284C7]" />
                      )}
                    </span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-[#0B172A]">
                        Icon App (1:1)
                      </p>
                      <p className="text-[11.5px] text-slate-500">
                        Khuyên dùng <span className="font-mono text-[#0284C7]">512×512 px</span> · hiển thị cạnh tên dự án
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      ref={iconFileRef}
                      type="file"
                      accept="image/webp,image/png,image/jpeg,image/avif"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadIcon(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      disabled={uploadingIcon}
                      onClick={() => iconFileRef.current?.click()}
                      className={cn(PILL_SECONDARY, "py-1.5 text-[12px]")}
                    >
                      {uploadingIcon ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UploadCloud className="h-3.5 w-3.5" />
                      )}
                      <span>{project.appIcon ? "Đổi Icon" : "Tải Icon"}</span>
                    </button>
                    {project.appIcon && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCropState({
                              target: {
                                fileOrUrl: project.appIcon!,
                                fileName: `${project.id}-icon.webp`,
                                title: "Căn & Cắt Icon App (1:1)",
                                defaultPreset: "1:1",
                                lockPreset: true,
                                outputWidth: 512,
                                outputHeight: 512,
                                preserveAlpha: true,
                              },
                              action: { kind: "app-icon" },
                            })
                          }
                          className={cn(PILL_SECONDARY, "py-1.5 text-[12px]")}
                        >
                          <Crop className="h-3.5 w-3.5" />
                          <span>Căn &amp; Cắt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setField("appIcon", undefined)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[12px] font-medium text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold text-[#0B172A]">
                      2. Icon App &amp; Màn hình trình diễn
                    </p>
                    <p className="text-[12px] text-slate-500">
                      Chuẩn {MEDIA_SPECS[project.band].title}:{" "}
                      <span className="font-mono text-[#0284C7]">
                        {MEDIA_SPECS[project.band].recommendedPx}
                      </span>{" "}
                      ({MEDIA_SPECS[project.band].ratioLabel})
                    </p>
                  </div>

                  {/* Mode Switcher */}
                  <div className="inline-flex flex-wrap rounded-full border border-sky-950/[0.09] bg-sky-50/80 p-1">
                    {(
                      [
                        {
                          id: "slides",
                          label: "Ảnh thật",
                          Icon: Images,
                        },
                        {
                          id: "video",
                          label: "Video MP4",
                          Icon: Film,
                        },
                        {
                          id: "interactive",
                          label: "Mẫu sẵn",
                          Icon: Sparkles,
                        },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = mediaMode === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setMediaMode(id)}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all",
                            active
                              ? "bg-[#0B172A] text-white shadow-sm"
                              : "text-slate-600 hover:text-[#0B172A]",
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {slidesMissing && (
                  <p className="rounded-xl border border-red-200 bg-red-50/90 px-3 py-2 text-[12px] font-medium text-red-700">
                    Không được để trống: Chế độ Ảnh thật cần ít nhất 1 ảnh chụp màn hình.
                  </p>
                )}
                {videoMissing && (
                  <p className="rounded-xl border border-red-200 bg-red-50/90 px-3 py-2 text-[12px] font-medium text-red-700">
                    Không được để trống: Vui lòng tải lên hoặc nhập đường dẫn video MP4/WebM.
                  </p>
                )}

                {/* SLIDES MODE */}
                {mediaMode === "slides" && (
                  <div className="space-y-4">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={handleDropSlides}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-6 text-center transition-all",
                        dragActive
                          ? "border-[#0284C7] bg-sky-50/90"
                          : "border-sky-950/[0.14] bg-white/75 hover:border-[#0284C7]/50",
                      )}
                    >
                      <input
                        ref={slidesFileRef}
                        type="file"
                        multiple
                        accept="image/webp,image/png,image/jpeg,image/avif,image/gif"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.length) {
                            void handleUploadSlides(e.target.files);
                          }
                          e.target.value = "";
                        }}
                      />
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100/80 text-[#0284C7]">
                        {uploadingSlides ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <UploadCloud className="h-5 w-5" />
                        )}
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#0B172A]">
                          {uploadingSlides
                            ? "Đang kiểm tra tỷ lệ, tối ưu WebP & tải lên..."
                            : "Kéo thả nhiều ảnh chụp màn hình vào đây"}
                        </p>
                        <p className="mt-0.5 text-[12px] text-slate-500">
                          Giới hạn đúng tỉ lệ màn hình {deviceMeta.title} ({MEDIA_SPECS[project.band].ratioLabel}) — tải 1 ảnh để cắt chuẩn khung hoặc nhiều ảnh đúng tỉ lệ
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={uploadingSlides}
                        onClick={() => slidesFileRef.current?.click()}
                        className={cn(PILL_SECONDARY, "mt-1")}
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>Chọn ảnh từ máy tính</span>
                      </button>
                    </div>

                    {/* Preview Grid — matches real target device aspect ratio + live fit controls */}
                    {project.preview?.type === "slides" &&
                      project.preview.slides.length > 0 && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                          {project.preview.slides.map((slide, sIdx) => {
                            const spec = MEDIA_SPECS[project.band];
                            const assessment =
                              slide.width && slide.height
                                ? evaluateMediaFit(
                                    slide.width,
                                    slide.height,
                                    project.band,
                                  )
                                : null;
                            const curFit = slide.fit ?? "cover";
                            const curPos = slide.position ?? "top";
                            return (
                              <div
                                key={`${slide.src}-${sIdx}`}
                                className="overflow-hidden rounded-2xl border border-sky-950/[0.09] bg-white shadow-sm"
                              >
                                <div className="relative flex items-center justify-center overflow-hidden bg-[#0B172A] p-2">
                                  <div
                                    className={cn(
                                      "relative w-full overflow-hidden rounded-xl bg-[#070b14]",
                                      project.band === "mobile"
                                        ? "mx-auto max-w-[138px] aspect-[9/16]"
                                        : spec.previewAspectClass,
                                    )}
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={slide.src}
                                      alt={slide.label}
                                      onLoad={(e) => {
                                        if (!slide.width || !slide.height) {
                                          const img = e.currentTarget;
                                          if (img.naturalWidth && img.naturalHeight) {
                                            updateSlide(sIdx, {
                                              width: img.naturalWidth,
                                              height: img.naturalHeight,
                                            });
                                          }
                                        }
                                      }}
                                      className={
                                        curFit === "contain"
                                          ? "h-full w-full object-contain object-center"
                                          : curPos === "center"
                                            ? "h-full w-full object-cover object-center"
                                            : "h-full w-full object-cover object-top"
                                      }
                                    />
                                  </div>
                                  <span className="absolute top-2 left-2 rounded-full bg-[#0B172A]/85 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-white backdrop-blur-sm">
                                    #{sIdx + 1}
                                  </span>
                                  <div className="absolute top-2 right-2 flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={sIdx === 0}
                                      onClick={() => moveSlide(sIdx, -1)}
                                      aria-label="Di chuyển ảnh sang trái"
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#0B172A] shadow-sm transition hover:bg-[#0284C7] hover:text-white disabled:pointer-events-none disabled:opacity-35"
                                    >
                                      <ArrowLeft className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={
                                        project.preview?.type === "slides" &&
                                        sIdx === project.preview.slides.length - 1
                                      }
                                      onClick={() => moveSlide(sIdx, 1)}
                                      aria-label="Di chuyển ảnh sang phải"
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#0B172A] shadow-sm transition hover:bg-[#0284C7] hover:text-white disabled:pointer-events-none disabled:opacity-35"
                                    >
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteSlide(sIdx)}
                                      aria-label="Xóa ảnh màn hình"
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/92 text-red-600 shadow-sm transition hover:bg-red-600 hover:text-white"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-2 p-2.5">
                                  {assessment && (
                                    <div
                                      className={cn(
                                        "flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10.5px] font-semibold",
                                        assessment.ok
                                          ? "bg-emerald-50 text-emerald-700"
                                          : "bg-amber-50 text-amber-800",
                                      )}
                                    >
                                      {assessment.ok ? (
                                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                                      ) : (
                                        <AlertTriangle className="h-3 w-3 shrink-0" />
                                      )}
                                      <span className="truncate">
                                        {assessment.badgeText}
                                      </span>
                                    </div>
                                  )}

                                  <input
                                    type="text"
                                    value={slide.label}
                                    onChange={(e) =>
                                      updateSlide(sIdx, { label: e.target.value })
                                    }
                                    placeholder="Nhãn màn hình (VD: Trang chủ)"
                                    aria-label={`Tên nhãn màn hình ${sIdx + 1}`}
                                    className="w-full rounded-xl border border-sky-950/[0.10] bg-sky-50/45 px-2.5 py-1.5 text-[12.5px] font-medium text-[#0B172A] focus:border-[#0284C7] focus:bg-white focus:outline-none"
                                  />

                                  {/* 1-click Fit & Alignment guard controls + Crop button */}
                                  <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                                    <div className="inline-flex rounded-lg border border-sky-950/[0.08] bg-sky-50/70 p-0.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSlide(sIdx, { fit: "cover" })
                                        }
                                        className={cn(
                                          "cursor-pointer rounded-md px-2 py-0.5 font-semibold transition-colors",
                                          curFit === "cover"
                                            ? "bg-[#0B172A] text-white"
                                            : "text-slate-600 hover:text-[#0B172A]",
                                        )}
                                      >
                                        Đầy khung
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSlide(sIdx, { fit: "contain" })
                                        }
                                        className={cn(
                                          "cursor-pointer rounded-md px-2 py-0.5 font-semibold transition-colors",
                                          curFit === "contain"
                                            ? "bg-[#0B172A] text-white"
                                            : "text-slate-600 hover:text-[#0B172A]",
                                        )}
                                      >
                                        Vừa khung
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        const bandSpec = BAND_CROP_PRESET[project.band];
                                        setCropState({
                                          target: {
                                            fileOrUrl: slide.src,
                                            fileName: `${project.id}-slide-${sIdx + 1}.webp`,
                                            title: `Căn & Cắt ảnh #${sIdx + 1} (${deviceMeta.title})`,
                                            defaultPreset: bandSpec.preset,
                                            lockPreset: true,
                                            outputWidth: bandSpec.width,
                                            outputHeight: bandSpec.height,
                                          },
                                          action: { kind: "edit-slide", slideIdx: sIdx },
                                        });
                                      }}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-200 bg-sky-50/80 px-2 py-0.5 font-semibold text-[#0284C7] transition hover:bg-sky-100"
                                    >
                                      <Crop className="h-3 w-3" />
                                      <span>Căn &amp; Cắt</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                  </div>
                )}

                {/* VIDEO MODE */}
                {mediaMode === "video" && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-3 rounded-2xl border border-sky-950/[0.09] bg-white/85 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-[#0B172A]">
                          Tệp Video ngắn (.mp4 / .webm)
                        </span>
                        <input
                          ref={videoFileRef}
                          type="file"
                          accept="video/mp4,video/webm,.mp4,.webm"
                          className="hidden"
                          onChange={(e) => {
                            void handleUploadVideo(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                        <button
                          type="button"
                          disabled={uploadingVideo}
                          onClick={() => videoFileRef.current?.click()}
                          className={cn(PILL_SECONDARY, "py-1.5 text-[12px]")}
                        >
                          {uploadingVideo ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UploadCloud className="h-3.5 w-3.5" />
                          )}
                          <span>Tải video</span>
                        </button>
                      </div>

                      <GlassInput
                        value={
                          project.preview?.type === "video"
                            ? project.preview.src
                            : ""
                        }
                        onChange={(e) =>
                          onUpdate((prev) => ({
                            ...prev,
                            preview: {
                              type: "video",
                              src: e.target.value,
                              poster:
                                prev.preview?.type === "video"
                                  ? prev.preview.poster
                                  : undefined,
                            },
                          }))
                        }
                        placeholder="/uploads/demo.mp4"
                        className="font-mono text-[12px]"
                      />

                      {project.preview?.type === "video" && project.preview.src && (
                        <div className="space-y-2">
                          <video
                            src={project.preview.src}
                            poster={project.preview.poster}
                            muted
                            loop
                            playsInline
                            controls
                            className={cn(
                              "w-full rounded-xl border border-sky-950/[0.08] bg-slate-900",
                              project.band === "mobile"
                                ? "mx-auto max-w-[180px] aspect-[9/16]"
                                : "aspect-video",
                              project.preview.fit === "contain"
                                ? "object-contain"
                                : "object-cover",
                            )}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            {project.preview.width && project.preview.height ? (
                              <span className="font-mono text-slate-500">
                                {project.preview.width}×{project.preview.height} px
                              </span>
                            ) : (
                              <span className="text-slate-500">Chế độ căn khung video</span>
                            )}
                            <div className="inline-flex rounded-lg border border-sky-950/[0.08] bg-sky-50/70 p-0.5">
                              {(["cover", "contain"] as const).map((fitOpt) => (
                                <button
                                  key={fitOpt}
                                  type="button"
                                  onClick={() =>
                                    onUpdate((prev) =>
                                      prev.preview?.type === "video"
                                        ? {
                                            ...prev,
                                            preview: {
                                              ...prev.preview,
                                              fit: fitOpt,
                                            },
                                          }
                                        : prev,
                                    )
                                  }
                                  className={cn(
                                    "cursor-pointer rounded-md px-2 py-0.5 font-semibold",
                                    (project.preview?.type === "video"
                                      ? project.preview.fit ?? "cover"
                                      : "cover") === fitOpt
                                      ? "bg-[#0B172A] text-white"
                                      : "text-slate-600",
                                  )}
                                >
                                  {fitOpt === "cover" ? "Đầy khung" : "Vừa khung"}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 rounded-2xl border border-sky-950/[0.09] bg-white/85 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-[#0B172A]">
                          Ảnh bìa video (Poster)
                        </span>
                        <input
                          ref={posterFileRef}
                          type="file"
                          accept="image/webp,image/png,image/jpeg,image/avif"
                          className="hidden"
                          onChange={(e) => {
                            void handleUploadPoster(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                        <button
                          type="button"
                          disabled={uploadingPoster}
                          onClick={() => posterFileRef.current?.click()}
                          className={cn(PILL_SECONDARY, "py-1.5 text-[12px]")}
                        >
                          {uploadingPoster ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" />
                          )}
                          <span>Tải ảnh bìa</span>
                        </button>
                      </div>

                      <GlassInput
                        value={
                          project.preview?.type === "video"
                            ? (project.preview.poster ?? "")
                            : ""
                        }
                        onChange={(e) =>
                          onUpdate((prev) => ({
                            ...prev,
                            preview: {
                              type: "video",
                              src:
                                prev.preview?.type === "video"
                                  ? prev.preview.src
                                  : "",
                              poster: e.target.value,
                            },
                          }))
                        }
                        placeholder="/uploads/poster.webp"
                        className="font-mono text-[12px]"
                      />

                      {project.preview?.type === "video" &&
                        project.preview.poster && (
                          <div className="space-y-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={project.preview.poster}
                              alt="Poster preview"
                              className="aspect-video w-full rounded-xl border border-sky-950/[0.08] object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const bandSpec = BAND_CROP_PRESET[project.band];
                                setCropState({
                                  target: {
                                    fileOrUrl:
                                      project.preview?.type === "video"
                                        ? project.preview.poster!
                                        : "",
                                    fileName: `${project.id}-poster.webp`,
                                    title: `Căn & Cắt ảnh bìa Video (${deviceMeta.title})`,
                                    defaultPreset: bandSpec.preset,
                                    lockPreset: true,
                                    outputWidth: bandSpec.width,
                                    outputHeight: bandSpec.height,
                                  },
                                  action: { kind: "video-poster" },
                                });
                              }}
                              className={cn(PILL_SECONDARY, "py-1 text-[11.5px]")}
                            >
                              <Crop className="h-3 w-3" />
                              <span>Căn &amp; Cắt ảnh bìa</span>
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                )}

                {/* INTERACTIVE MODE */}
                {mediaMode === "interactive" && (
                  <div className="rounded-2xl border border-sky-950/[0.08] bg-white/80 px-4 py-3 text-[12.5px] text-slate-600">
                    Đang dùng giao diện tương tác dựng sẵn cho <strong className="text-[#0B172A]">{deviceMeta.title}</strong>. Chọn <strong>Ảnh thật</strong> hoặc <strong>Video MP4</strong> để thay bằng sản phẩm thật.
                  </div>
                )}
              </div>

              {/* 3. Thông tin chính */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <FieldGroup
                  label="Tên dự án *"
                  className="md:col-span-5"
                >
                  <GlassInput
                    value={project.title}
                    onChange={(e) => setField("title", e.target.value)}
                    placeholder="VD: Aura Maison Storefront"
                    className={titleMissing ? "border-red-400 focus:border-red-500 focus:ring-red-200" : undefined}
                  />
                  {titleMissing && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>

                <FieldGroup label="Danh mục" className="md:col-span-4">
                  <GlassSelect
                    value={project.category}
                    onChange={(e) =>
                      setField("category", e.target.value as ProjectCategory)
                    }
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </GlassSelect>
                </FieldGroup>

                <FieldGroup label="Năm" className="md:col-span-3">
                  <GlassInput
                    value={project.year}
                    onChange={(e) => setField("year", e.target.value)}
                    placeholder="2026"
                  />
                </FieldGroup>

                <FieldGroup label="Domain *" className="md:col-span-4">
                  <GlassInput
                    value={project.domain}
                    onChange={(e) => setField("domain", e.target.value)}
                    placeholder="app.example.vn"
                    className={cn(
                      "font-mono text-[13px]",
                      domainMissing && "border-red-400 focus:border-red-500 focus:ring-red-200",
                    )}
                  />
                  {domainMissing && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>

                <FieldGroup
                  label="Link bản thật"
                  hint="Tùy chọn"
                  className="md:col-span-4"
                >
                  <GlassInput
                    type="url"
                    value={project.liveUrl ?? ""}
                    onChange={(e) =>
                      setField("liveUrl", e.target.value || undefined)
                    }
                    placeholder="https://example.vn"
                    className={liveUrlInvalid ? "border-red-400 focus:border-red-500 focus:ring-red-200" : undefined}
                  />
                  {liveUrlInvalid && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Phải bắt đầu bằng http:// hoặc https://
                    </p>
                  )}
                </FieldGroup>

                <FieldGroup label="Chỉ số" className="md:col-span-4">
                  <GlassInput
                    value={project.metric}
                    onChange={(e) => setField("metric", e.target.value)}
                    placeholder="+142% Chuyển đổi"
                  />
                </FieldGroup>

                <FieldGroup label="Mô tả ngắn *" className="md:col-span-12">
                  <GlassTextarea
                    value={project.summary}
                    onChange={(e) => setField("summary", e.target.value)}
                    placeholder="Tóm tắt ngắn gọn bài toán và kết quả sản phẩm..."
                    className={cn(
                      "min-h-[76px]",
                      summaryMissing && "border-red-400 focus:border-red-500 focus:ring-red-200",
                    )}
                  />
                  {summaryMissing && (
                    <p className="text-[11.5px] font-medium text-red-600">
                      Không được để trống
                    </p>
                  )}
                </FieldGroup>
              </div>

              {/* Công nghệ */}
              <div className="space-y-2.5">
                <p className="text-[12.5px] font-semibold text-[#0B172A]">
                  Công nghệ (Tech Stack)
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {project.stack.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-950/[0.10] bg-sky-50/80 px-3 py-1 text-[12.5px] font-medium text-[#0B172A]"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeStackTag(tag)}
                        aria-label={`Xóa ${tag}`}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-sky-200/80 hover:text-[#0B172A]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <div className="inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      value={stackInput}
                      onChange={(e) => setStackInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addStackTag();
                        }
                      }}
                      placeholder="Thêm công nghệ..."
                      className="h-8.5 w-40 rounded-full border border-sky-950/[0.12] bg-white px-3 text-[12.5px] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addStackTag}
                      className={cn(PILL_SECONDARY, "h-8.5 px-3 py-0 text-[12px]")}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Thêm</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Zero-Code Dedicated Landing Page, QR & CH Play Privacy Policy */}
              <div className="rounded-2xl border border-sky-200/80 bg-sky-50/45 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#0B172A]">
                      <Globe className="h-4 w-4 text-[#0284C7]" />
                      <span>Trang giới thiệu riêng, mã QR &amp; Chính sách CH Play</span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-slate-600">
                      Tự động tạo trang riêng &amp; Chính sách Quyền riêng tư khi thêm app mới — không cần sửa mã nguồn.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(project.landing?.enabled)}
                    onClick={() => {
                      const nextEnabled = !project.landing?.enabled;
                      onUpdate((prev) => ({
                        ...prev,
                        landing: {
                          ...ensureLanding(prev.landing),
                          enabled: nextEnabled,
                        },
                      }));
                    }}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                      project.landing?.enabled
                        ? "border-[#0284C7] bg-[#0284C7] text-white"
                        : "border-sky-950/15 bg-white text-slate-700 hover:bg-sky-50",
                    )}
                  >
                    <span>
                      {project.landing?.enabled ? "Đang bật trang riêng" : "Bật trang riêng"}
                    </span>
                  </button>
                </div>

                {project.landing?.enabled && (
                  <div className="mt-4 space-y-4 border-t border-sky-950/[0.08] pt-4">
                    {/* Generated live URLs */}
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-950/[0.08] bg-white/90 px-3.5 py-2.5 text-[12px]">
                      <span className="font-semibold text-slate-600">Đường dẫn tự động:</span>
                      {landingPath && (
                        <a
                          href={landingPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 font-mono font-semibold text-[#0284C7] hover:underline"
                        >
                          <span>{landingPath}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {project.landing.privacyEnabled && (
                        <a
                          href={privacyPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono font-semibold text-emerald-700 hover:underline"
                        >
                          <ShieldCheck className="h-3 w-3" />
                          <span>{privacyPath}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
                      <FieldGroup
                        label="Đường dẫn (Slug) *"
                        className="md:col-span-4"
                      >
                        <GlassInput
                          value={project.landing.slug}
                          onChange={(e) =>
                            patchLanding({ slug: slugifyProjectSlug(e.target.value) })
                          }
                          placeholder="vd: ten-app"
                          className={
                            landingSlugMissing
                              ? "border-red-400 focus:border-red-500"
                              : undefined
                          }
                        />
                        {landingSlugMissing && (
                          <p className="text-[11.5px] font-medium text-red-600">
                            Không được để trống
                          </p>
                        )}
                      </FieldGroup>

                      <FieldGroup label="Phiên bản app" className="md:col-span-2">
                        <GlassInput
                          value={project.landing.appVersion ?? "1.0.0"}
                          onChange={(e) => patchLanding({ appVersion: e.target.value })}
                          placeholder="1.0.0"
                        />
                      </FieldGroup>

                      <FieldGroup
                        label="Link Google Play (CH Play)"
                        className="md:col-span-3"
                      >
                        <GlassInput
                          type="url"
                          value={project.landing.playStoreUrl ?? ""}
                          onChange={(e) => patchLanding({ playStoreUrl: e.target.value })}
                          placeholder="https://play.google.com/..."
                        />
                      </FieldGroup>

                      <FieldGroup
                        label="Link App Store (iOS)"
                        className="md:col-span-3"
                      >
                        <GlassInput
                          type="url"
                          value={project.landing.appStoreUrl ?? ""}
                          onChange={(e) => patchLanding({ appStoreUrl: e.target.value })}
                          placeholder="https://apps.apple.com/..."
                        />
                      </FieldGroup>

                      <FieldGroup label="Tiêu đề lớn trang riêng" className="md:col-span-6">
                        <GlassInput
                          value={project.landing.heroTitle}
                          onChange={(e) => patchLanding({ heroTitle: e.target.value })}
                          placeholder="Tiêu đề ngắn gọn, ấn tượng cho người dùng..."
                        />
                      </FieldGroup>

                      <FieldGroup label="Mô tả ngắn trang riêng" className="md:col-span-6">
                        <GlassInput
                          value={project.landing.heroSubtitle}
                          onChange={(e) => patchLanding({ heroSubtitle: e.target.value })}
                          placeholder="1–2 câu giới thiệu công dụng chính của ứng dụng..."
                        />
                      </FieldGroup>
                    </div>

                    {/* 3 Highlights */}
                    <div className="space-y-2">
                      <span className="text-[12px] font-semibold text-[#0B172A]">
                        3 điểm nổi bật hiển thị trên trang riêng
                      </span>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {ensureLanding(project.landing).highlights.slice(0, 3).map((hl, hIdx) => (
                          <div
                            key={hIdx}
                            className="space-y-2 rounded-xl border border-sky-950/[0.08] bg-white/85 p-3"
                          >
                            <GlassInput
                              value={hl.title}
                              onChange={(e) => {
                                const list = [...ensureLanding(project.landing).highlights];
                                list[hIdx] = { ...list[hIdx]!, title: e.target.value };
                                patchLanding({ highlights: list });
                              }}
                              placeholder={`Điểm nổi bật 0${hIdx + 1}`}
                              className="h-9 text-[12.5px]"
                            />
                            <GlassTextarea
                              value={hl.desc}
                              onChange={(e) => {
                                const list = [...ensureLanding(project.landing).highlights];
                                list[hIdx] = { ...list[hIdx]!, desc: e.target.value };
                                patchLanding({ highlights: list });
                              }}
                              placeholder="Mô tả ngắn..."
                              className="min-h-[64px] text-[12px]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CH Play Privacy Policy Builder */}
                    <div className="rounded-xl border border-emerald-200/80 bg-white/90 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-emerald-950">
                          <ShieldCheck className="h-4 w-4 text-emerald-600" />
                          <span>Tự động tạo trang Chính sách Quyền riêng tư (CH Play)</span>
                        </span>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-slate-700">
                          <input
                            type="checkbox"
                            checked={project.landing.privacyEnabled}
                            onChange={(e) =>
                              patchLanding({ privacyEnabled: e.target.checked })
                            }
                            className="h-4 w-4 rounded accent-[#0284C7]"
                          />
                          <span>Bật trang Chính sách</span>
                        </label>
                      </div>

                      {project.landing.privacyEnabled && (
                        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div>
                            <p className="mb-1.5 text-[11.5px] font-semibold text-slate-600">
                              Quyền ứng dụng sử dụng:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {PERMISSION_CATALOG.map((perm) => {
                                const active = project.landing?.permissions?.includes(perm.key);
                                return (
                                  <button
                                    key={perm.key}
                                    type="button"
                                    onClick={() => toggleLandingPermission(perm.key)}
                                    className={cn(
                                      "cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                                      active
                                        ? "border-[#0284C7] bg-sky-50 text-[#0284C7]"
                                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                                    )}
                                  >
                                    {perm.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <p className="mb-1.5 text-[11.5px] font-semibold text-slate-600">
                              Dịch vụ bên thứ ba tích hợp:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {SDK_CATALOG.map((sdk) => {
                                const active = project.landing?.sdks?.includes(sdk.key);
                                return (
                                  <button
                                    key={sdk.key}
                                    type="button"
                                    onClick={() => toggleLandingSdk(sdk.key)}
                                    className={cn(
                                      "cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                                      active
                                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                                    )}
                                  >
                                    {sdk.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Collapsible Tùy chọn nâng cao (Tùy chọn) */}
              <div className="rounded-2xl border border-sky-950/[0.08] bg-white/65">
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((v) => !v)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0B172A]">
                    <SlidersHorizontal className="h-4 w-4 text-[#0284C7]" />
                    <span>Tùy chọn nâng cao (Tùy chọn)</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-slate-400 transition-transform",
                      advancedOpen && "rotate-180 text-[#0284C7]",
                    )}
                  />
                </button>

                {advancedOpen && (
                  <div className="space-y-4 border-t border-sky-950/[0.07] p-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      <FieldGroup label="Vai trò đảm nhiệm" className="md:col-span-6">
                        <GlassInput
                          value={project.role}
                          onChange={(e) => setField("role", e.target.value)}
                          placeholder="Full-stack Web Developer & Architect"
                        />
                      </FieldGroup>

                      <FieldGroup label="Dòng định vị (Tagline)" className="md:col-span-6">
                        <GlassInput
                          value={project.tagline}
                          onChange={(e) => setField("tagline", e.target.value)}
                          placeholder="Editorial Luxury Commerce"
                        />
                      </FieldGroup>

                      <FieldGroup
                        label="Trang giới thiệu chi tiết nội bộ"
                        hint="VD: /fulook (bấm thẻ sẽ chuyển thẳng trang)"
                        className="md:col-span-12"
                      >
                        <GlassInput
                          value={project.detailHref ?? ""}
                          onChange={(e) =>
                            setField("detailHref", e.target.value.trim() || undefined)
                          }
                          placeholder="/fulook"
                        />
                      </FieldGroup>

                      <FieldGroup label="Kiến trúc triển khai" className="md:col-span-12">
                        <GlassTextarea
                          value={project.architecture}
                          onChange={(e) => setField("architecture", e.target.value)}
                          placeholder="Mô tả cách tổ chức kiến trúc, tối ưu hiệu năng..."
                        />
                      </FieldGroup>
                    </div>

                    {/* Mã nguồn Soi Code */}
                    <div className="rounded-xl border border-sky-950/[0.08] bg-white/80">
                      <button
                        type="button"
                        onClick={() => setXrayOpen((v) => !v)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left"
                      >
                        <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#0B172A]">
                          <Code2 className="h-4 w-4 text-[#0284C7]" />
                          <span>Mã nguồn Soi Code (X-ray)</span>
                          <span className="rounded-full bg-sky-100/75 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {project.xrayCode ? project.xrayCode.file : "Mặc định"}
                          </span>
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-slate-400 transition-transform",
                            xrayOpen && "rotate-180 text-[#0284C7]",
                          )}
                        />
                      </button>

                      {xrayOpen && (
                        <div className="space-y-3 border-t border-sky-950/[0.07] p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[12px] text-slate-500">
                              Đoạn mã hiển thị khi khách bấm &ldquo;Soi Code&rdquo; trên thiết bị.
                            </p>
                            {project.xrayCode ? (
                              <button
                                type="button"
                                onClick={() => setField("xrayCode", undefined)}
                                className="cursor-pointer text-[12px] font-medium text-red-600 hover:underline"
                              >
                                Dùng mã mặc định
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setField("xrayCode", {
                                    file: "src/app/page.tsx",
                                    lang: "ts",
                                    badge: "TypeScript · Edge",
                                    code: 'export const runtime = "edge";\n\nexport default async function Page() {\n  return <ProductView />;\n}',
                                  })
                                }
                                className={cn(PILL_SECONDARY, "py-1 text-[12px]")}
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>Tùy chỉnh đoạn mã</span>
                              </button>
                            )}
                          </div>

                          {project.xrayCode && (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                              <FieldGroup label="Tên file">
                                <GlassInput
                                  value={project.xrayCode.file}
                                  onChange={(e) =>
                                    setField("xrayCode", {
                                      ...project.xrayCode!,
                                      file: e.target.value,
                                    })
                                  }
                                  className="font-mono text-[12.5px]"
                                />
                              </FieldGroup>
                              <FieldGroup label="Ngôn ngữ">
                                <GlassSelect
                                  value={project.xrayCode.lang}
                                  onChange={(e) =>
                                    setField("xrayCode", {
                                      ...project.xrayCode!,
                                      lang: e.target.value as "swift" | "ts" | "go",
                                    })
                                  }
                                >
                                  <option value="ts">TypeScript / TSX</option>
                                  <option value="go">Go</option>
                                  <option value="swift">Swift</option>
                                </GlassSelect>
                              </FieldGroup>
                              <FieldGroup label="Nhãn góc phải">
                                <GlassInput
                                  value={project.xrayCode.badge}
                                  onChange={(e) =>
                                    setField("xrayCode", {
                                      ...project.xrayCode!,
                                      badge: e.target.value,
                                    })
                                  }
                                />
                              </FieldGroup>
                              <FieldGroup label="Mã nguồn hiển thị" className="md:col-span-3">
                                <GlassTextarea
                                  value={project.xrayCode.code}
                                  onChange={(e) =>
                                    setField("xrayCode", {
                                      ...project.xrayCode!,
                                      code: e.target.value,
                                    })
                                  }
                                  className="min-h-[120px] font-mono text-[12.5px]"
                                />
                              </FieldGroup>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ImageCropModal
        target={cropState?.target ?? null}
        onClose={() => setCropState(null)}
        onApply={handleCropApply}
      />
    </article>
  );
}
