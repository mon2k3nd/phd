"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, Globe, Layers, X } from "lucide-react";
import { cn } from "@/components/ui";
import { ProjectMiniPreview } from "@/components/home/ProjectMiniPreviews";
import { StudioDisplayPC } from "@/components/home/RealisticDevices";
import {
  SHOWCASE_PROJECTS,
  getProjectThumbnailSrc,
  type ShowcaseProject,
} from "@/data/showcase-projects";
import { triggerButtonPulse, trackSurfaceEdge } from "@/components/ui/tactile-press";
import { scrollToSection } from "@/lib/scroll-to";
import { getProjectLandingPath } from "@/lib/project-landing";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

function ProjectCard({
  item,
  isDimmed,
  featuredWide = false,
  wideSpanClass = "sm:col-span-2",
  onHoverChange,
  onOpen,
}: {
  item: ShowcaseProject;
  isDimmed: boolean;
  featuredWide?: boolean;
  wideSpanClass?: string;
  onHoverChange: (hovered: boolean) => void;
  onOpen: () => void;
}) {
  const thumbSrc = getProjectThumbnailSrc(item);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  useEffect(() => {
    setThumbFailed(false);
  }, [thumbSrc]);

  useEffect(() => {
    setIconFailed(false);
  }, [item.appIcon]);

  const firstSlide =
    item.preview?.type === "slides" ? item.preview.slides[0] : undefined;
  const isPortraitThumb =
    item.band === "mobile" ||
    Boolean(
      firstSlide?.width &&
        firstSlide?.height &&
        firstSlide.height > firstSlide.width * 1.05,
    );
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: isDimmed ? 0.74 : 1, y: 0, scale: isDimmed ? 0.992 : 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn("h-full min-w-0", featuredWide && wideSpanClass)}
    >
      <button
        type="button"
        data-surface="content"
        onMouseMove={trackSurfaceEdge}
        onMouseEnter={() => {
          if (!window.__phdScrolling) onHoverChange(true);
        }}
        onMouseLeave={() => onHoverChange(false)}
        onFocus={() => onHoverChange(true)}
        onBlur={() => onHoverChange(false)}
        onClick={(e) => {
          triggerButtonPulse(e, "dark");
          onOpen();
        }}
        style={{ ["--edge-glow" as string]: item.accentHex }}
        className={cn(
          "phd-surface-card group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[24px] border border-sky-950/[0.10] bg-white/92 p-2.5 text-left shadow-[0_14px_38px_rgba(12,74,110,0.09)] ring-1 ring-inset ring-white/95 transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-sky-400/50 hover:bg-white hover:shadow-[0_26px_60px_rgba(12,74,110,0.18)] active:translate-y-0 active:scale-[0.988] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] sm:p-3",
          featuredWide && "sm:grid sm:grid-cols-12 sm:items-center sm:gap-5",
        )}
      >
        <div
          className={cn(
            "relative aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-sky-950/[0.08]",
            featuredWide && "sm:col-span-7",
            thumbSrc && !thumbFailed && isPortraitThumb
              ? "bg-gradient-to-br from-[#EEF4FA] via-[#F7FAFD] to-[#E6EFF8]"
              : "bg-[#0B172A]",
          )}
        >
          {thumbSrc && !thumbFailed ? (
            isPortraitThumb ? (
              <div className="relative flex h-full w-full items-center justify-between gap-4 overflow-hidden px-5 pt-4 pb-0">
                {/* Ambient subtle tint */}
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: item.accentHex }}
                  className="pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full opacity-[0.12] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.20]"
                />

                {/* Left editorial copy inside card stage */}
                <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center pb-4">
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                    {item.domain}
                  </span>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.35] font-bold tracking-[-0.02em] text-[#0B172A]">
                    {item.tagline}
                  </p>
                  <div className="mt-3 inline-flex w-fit items-center rounded-full border border-sky-950/[0.08] bg-white/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0B172A] shadow-xs">
                    {item.metric}
                  </div>
                </div>

                {/* Right mini phone bezel peeking cleanly from bottom */}
                <div className="relative z-10 h-[112%] w-[41%] max-w-[144px] shrink-0 translate-y-2 rounded-t-[20px] border-[4px] border-[#1F242C] border-b-0 bg-[#1F242C] p-[2px] pb-0 shadow-[0_14px_34px_rgba(15,23,42,0.28)] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
                  <div className="relative h-full w-full overflow-hidden rounded-t-[15px] bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onError={() => setThumbFailed(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={thumbSrc}
                alt={item.title}
                loading="lazy"
                decoding="async"
                draggable={false}
                onError={() => setThumbFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            )
          ) : (
            <ProjectMiniPreview
              projectId={item.id}
              domain={item.domain}
              metric={item.metric}
            />
          )}
          <span className="phd-sheen" aria-hidden="true" />
        </div>

        <div
          className={cn(
            "relative z-10 flex items-center justify-between gap-3 px-2 pt-3.5 pb-1.5",
            featuredWide && "sm:col-span-5 sm:flex-col sm:items-start sm:justify-between sm:py-2 sm:pr-2 sm:pl-0",
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {item.appIcon && !iconFailed && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.appIcon}
                alt={`Icon ${item.title}`}
                loading="lazy"
                decoding="async"
                draggable={false}
                onError={() => setIconFailed(true)}
                className="h-11 w-11 shrink-0 rounded-[12px] border border-sky-950/[0.10] bg-white object-cover shadow-[0_6px_16px_rgba(12,74,110,0.12)]"
              />
            )}
            <div className="min-w-0">
              <h3 className="truncate text-[16.5px] font-semibold tracking-[-0.022em] text-[#0B172A] transition-colors duration-200 group-hover:text-[#0284C7] 2xl:text-[18px]">
                {item.title}
              </h3>
              <div className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[11px] text-slate-500">
                <span>{item.category}</span>
                <span className="opacity-40">·</span>
                <span className="truncate">{item.stack.slice(0, 2).join(" / ")}</span>
                <span className="opacity-40">·</span>
                <span>{item.year}</span>
              </div>
              <div className="mt-1 truncate font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#0284C7]/85">
                {item.platform}
              </div>
            </div>
          </div>

          {featuredWide && (
            <p className="hidden line-clamp-2 text-[13px] leading-[1.55] text-slate-600 sm:block">
              {item.summary}
            </p>
          )}

          <div className={cn("flex shrink-0 items-center", featuredWide && "sm:w-full sm:justify-between sm:pt-1")}>
            {featuredWide && (
              <span className="hidden text-[12px] font-semibold text-[#0284C7] sm:inline">
                Xem chi tiết
              </span>
            )}
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-950/[0.10] bg-sky-50/80 text-[#0B172A] transition-[background-color,color,border-color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-[#0B172A] group-hover:bg-[#0B172A] group-hover:text-white">
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </button>
    </motion.div>
  );
}

function BandHeader({
  title,
  projects,
  activeProjectId,
  layoutGroupId,
  onSelectProject,
}: {
  title: string;
  projects: ShowcaseProject[];
  activeProjectId: string | null;
  layoutGroupId: string;
  onSelectProject: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] text-[#0B172A] [text-shadow:0_2px_18px_rgba(255,255,255,0.78)] sm:text-[34px] xl:text-[38px]">
          {title}
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-950/[0.08] bg-white/75 px-3 py-1 font-mono text-[11px] font-semibold text-[#0369A1] shadow-xs backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          {projects.length} sản phẩm
        </span>
      </div>

      {projects.length > 1 && (
        <div
          role="tablist"
          aria-label={`Chuyển nhanh màn hình ${title}`}
          className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-sky-950/[0.08] bg-white/72 p-1.5 shadow-[0_10px_28px_rgba(12,74,110,0.08)] backdrop-blur-md"
        >
          {projects.map((proj) => {
            const active = proj.id === activeProjectId;
            return (
              <button
                key={proj.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectProject(proj.id)}
                onMouseEnter={() => onSelectProject(proj.id)}
                className={cn(
                  "relative inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                  active
                    ? "text-white"
                    : "text-[#0B172A]/75 hover:text-[#0B172A]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={layoutGroupId}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#0B172A] shadow-sm"
                  />
                )}
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: proj.accentHex }}
                  className="relative z-10 h-2 w-2 rounded-full ring-1 ring-white/50"
                />
                <span className="relative z-10 truncate max-w-[160px]">
                  {proj.title}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SelectedWorkShowcase() {
  const router = useRouter();
  const { config } = useSiteConfig();
  const projects =
    config.showcaseProjects && config.showcaseProjects.length > 0
      ? config.showcaseProjects
      : SHOWCASE_PROJECTS;
  const [activeProject, setActiveProject] = useState<ShowcaseProject | null>(
    null,
  );
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [selectedBand1ProjectId, setSelectedBand1ProjectId] = useState<string | null>(null);
  const [selectedBand2ProjectId, setSelectedBand2ProjectId] = useState<string | null>(null);
  const [selectedBand3ProjectId, setSelectedBand3ProjectId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [drawerThumbFailed, setDrawerThumbFailed] = useState(false);
  const [drawerIconFailed, setDrawerIconFailed] = useState(false);

  const activeDrawerThumbSrc = activeProject
    ? getProjectThumbnailSrc(activeProject)
    : undefined;

  useEffect(() => {
    setDrawerThumbFailed(false);
  }, [activeProject?.id, activeDrawerThumbSrc]);

  useEffect(() => {
    setDrawerIconFailed(false);
  }, [activeProject?.id, activeProject?.appIcon]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const band1Projects = projects.filter((p) => p.band === "mobile");
  const band2Projects = projects.filter((p) => p.band === "tablet");
  const band3Projects = projects.filter((p) => p.band === "desktop");

  const activeBand1ProjectId =
    (hoveredProjectId &&
      band1Projects.some((p) => p.id === hoveredProjectId) &&
      hoveredProjectId) ||
    (selectedBand1ProjectId &&
      band1Projects.some((p) => p.id === selectedBand1ProjectId) &&
      selectedBand1ProjectId) ||
    band1Projects[0]?.id ||
    null;

  const activeBand2ProjectId =
    (hoveredProjectId &&
      band2Projects.some((p) => p.id === hoveredProjectId) &&
      hoveredProjectId) ||
    (selectedBand2ProjectId &&
      band2Projects.some((p) => p.id === selectedBand2ProjectId) &&
      selectedBand2ProjectId) ||
    band2Projects[0]?.id ||
    null;

  // Drive each live device strictly from its own band's active/hovered card (never bleed across bands)
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("phd:work-stage", {
        detail: {
          category: "Tất cả",
          mobileProjectId: activeBand1ProjectId,
          tabletProjectId: activeBand2ProjectId,
        },
      }),
    );
  }, [activeBand1ProjectId, activeBand2ProjectId]);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeProject]);

  const activeBand3ProjectId =
    (hoveredProjectId &&
      band3Projects.some((p) => p.id === hoveredProjectId) &&
      hoveredProjectId) ||
    (selectedBand3ProjectId &&
      band3Projects.some((p) => p.id === selectedBand3ProjectId) &&
      selectedBand3ProjectId) ||
    band3Projects[0]?.id ||
    null;

  const hasBand1 = band1Projects.length > 0;
  const hasBand2 = band2Projects.length > 0;
  const hasBand3 = band3Projects.length > 0;

  const handleOpenProject = (item: ShowcaseProject) => {
    const landingPath = getProjectLandingPath(item);
    if (landingPath) {
      router.push(landingPath);
      return;
    }
    setActiveProject(item);
  };

  const handleContactFromDrawer = () => {
    document.body.style.overflow = "";
    setActiveProject(null);
    window.requestAnimationFrame(() => {
      scrollToSection("contact");
    });
  };

  return (
    <>
      <section
        id="work"
        data-scene="work"
        aria-labelledby="work-heading"
        style={{ contain: "layout style" }}
        className="relative flex min-h-screen flex-col justify-center bg-transparent py-24 sm:py-32 lg:py-36"
      >
        <span id="portfolio" aria-hidden="true" className="sr-only" />

        <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14 xl:px-16">
          <div>
            <h2
              id="work-heading"
              className="text-4xl leading-[1.03] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_20px_rgba(255,255,255,0.75)] sm:text-5xl xl:text-[56px]"
            >
              Dự án tiêu biểu.
            </h2>
          </div>

          <div className="mt-6 lg:mt-8">
            {/* Band 1 — Mobile App: Bare floating iPhone 18 Pro Max (LEFT) + Mobile projects (RIGHT) */}
            {hasBand1 && (
              <div className="grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-20">
                <div className="hidden min-w-0 flex-col items-center lg:col-span-5 lg:flex">
                  <div
                    data-device-slot="work-phone"
                    className="mx-auto hidden h-[476px] w-[234px] max-w-full lg:block xl:h-[512px] xl:w-[252px] 2xl:h-[540px] 2xl:w-[266px]"
                  />
                </div>

                <div className="min-w-0 lg:col-span-7">
                  <BandHeader
                    title="Ứng dụng di động"
                    projects={band1Projects}
                    activeProjectId={activeBand1ProjectId}
                    layoutGroupId="band1-device-pill"
                    onSelectProject={setSelectedBand1ProjectId}
                  />

                  <div
                    className={cn(
                      "mt-7 grid grid-cols-1 gap-6",
                      band1Projects.length > 1
                        ? "sm:grid-cols-2"
                        : "sm:max-w-[440px]",
                    )}
                  >
                    {band1Projects.map((item, idx) => (
                      <ProjectCard
                        key={item.id}
                        item={item}
                        featuredWide={
                          idx === 0 &&
                          band1Projects.length >= 3 &&
                          band1Projects.length % 2 === 1
                        }
                        isDimmed={
                          hoveredProjectId !== null &&
                          hoveredProjectId !== item.id
                        }
                        onHoverChange={(hovered) => {
                          setHoveredProjectId(hovered ? item.id : null);
                          if (hovered) setSelectedBand1ProjectId(item.id);
                        }}
                        onOpen={() => handleOpenProject(item)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Band 2 — Web App & Tablet: SaaS/AI projects (LEFT) + Bare floating iPad Pro (RIGHT) */}
            {hasBand2 && (
              <div
                className={cn(
                  "grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-20",
                  hasBand1 && "border-t border-sky-950/[0.08]",
                )}
              >
                <div className="min-w-0 lg:col-span-6">
                  <BandHeader
                    title="Nền tảng Web & Tablet"
                    projects={band2Projects}
                    activeProjectId={activeBand2ProjectId}
                    layoutGroupId="band2-device-pill"
                    onSelectProject={setSelectedBand2ProjectId}
                  />

                  <div
                    className={cn(
                      "mt-7 grid grid-cols-1 gap-6",
                      band2Projects.length > 1
                        ? "sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                        : "sm:max-w-[440px]",
                    )}
                  >
                    {band2Projects.map((item, idx) => (
                      <ProjectCard
                        key={item.id}
                        item={item}
                        featuredWide={
                          idx === 0 &&
                          band2Projects.length >= 3 &&
                          band2Projects.length % 2 === 1
                        }
                        wideSpanClass="sm:col-span-2 lg:col-span-1 xl:col-span-2"
                        isDimmed={
                          hoveredProjectId !== null &&
                          hoveredProjectId !== item.id
                        }
                        onHoverChange={(hovered) => {
                          setHoveredProjectId(hovered ? item.id : null);
                          if (hovered) setSelectedBand2ProjectId(item.id);
                        }}
                        onOpen={() => handleOpenProject(item)}
                      />
                    ))}
                  </div>
                </div>

                <div className="hidden min-w-0 flex-col items-center lg:col-span-6 lg:flex">
                  <div
                    data-device-slot="work-tablet"
                    className="mx-auto hidden h-[306px] w-[434px] max-w-full lg:block xl:h-[344px] xl:w-[488px] 2xl:h-[378px] 2xl:w-[536px]"
                  />
                </div>
              </div>
            )}

            {/* Band 3 — Enterprise Desktop: Bare floating Studio Display PC (LEFT) + Enterprise projects (RIGHT) */}
            {hasBand3 && (
              <div
                className={cn(
                  "grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-20",
                  (hasBand1 || hasBand2) && "border-t border-sky-950/[0.08]",
                )}
              >
                <div className="hidden min-w-0 flex-col items-center lg:col-span-6 lg:flex">
                  <div
                    data-device-slot="work-pc"
                    className="relative mx-auto hidden h-[388px] w-[540px] max-w-full lg:block xl:h-[438px] xl:w-[608px] 2xl:h-[474px] 2xl:w-[658px]"
                  >
                    <StudioDisplayPC
                      activeCategory="Tất cả"
                      activeProjectId={activeBand3ProjectId}
                    />
                  </div>
                </div>

                <div className="min-w-0 lg:col-span-6">
                  <BandHeader
                    title="Hệ thống Doanh nghiệp"
                    projects={band3Projects}
                    activeProjectId={activeBand3ProjectId}
                    layoutGroupId="band3-device-pill"
                    onSelectProject={setSelectedBand3ProjectId}
                  />

                  <div
                    className={cn(
                      "mt-7 grid grid-cols-1 gap-6",
                      band3Projects.length > 1
                        ? "sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                        : "sm:max-w-[440px]",
                    )}
                  >
                    {band3Projects.map((item, idx) => (
                      <ProjectCard
                        key={item.id}
                        item={item}
                        featuredWide={
                          idx === 0 &&
                          band3Projects.length >= 3 &&
                          band3Projects.length % 2 === 1
                        }
                        wideSpanClass="sm:col-span-2 lg:col-span-1 xl:col-span-2"
                        isDimmed={
                          hoveredProjectId !== null &&
                          hoveredProjectId !== item.id
                        }
                        onHoverChange={(hovered) => {
                          setHoveredProjectId(hovered ? item.id : null);
                          if (hovered) setSelectedBand3ProjectId(item.id);
                        }}
                        onOpen={() => handleOpenProject(item)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {activeProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => setActiveProject(null)}
                className="fixed inset-0 z-[120] flex justify-end bg-[#0B172A]/35"
              >
                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Hồ sơ dự án ${activeProject.title}`}
                  data-lenis-prevent
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex h-full w-full max-w-[580px] flex-col overflow-y-auto border-l border-sky-950/10 bg-white text-[#0B172A] shadow-2xl"
                >
                  <div className="sticky top-0 z-20 flex items-center justify-between border-b border-sky-950/[0.08] bg-white px-6 py-4">
                    <div className="flex items-center gap-2.5 text-[13px] font-medium text-slate-600">
                      <span className="text-[#0B172A]">{activeProject.category}</span>
                      <span>·</span>
                      <span className="font-mono">{activeProject.year}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveProject(null)}
                      aria-label="Đóng hồ sơ dự án"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-sky-50/70 text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-100 hover:text-[#0B172A]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-6 p-6 sm:p-8">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-sky-950/[0.09] bg-[#0B172A]">
                      {activeDrawerThumbSrc && !drawerThumbFailed ? (
                        activeProject.band === "mobile" ? (
                          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B172A] via-[#13294B] to-[#0B172A] p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activeDrawerThumbSrc}
                              alt=""
                              aria-hidden="true"
                              onError={() => setDrawerThumbFailed(true)}
                              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
                            />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activeDrawerThumbSrc}
                              alt={activeProject.title}
                              loading="lazy"
                              decoding="async"
                              onError={() => setDrawerThumbFailed(true)}
                              className="relative z-10 h-full w-auto max-w-full rounded-[12px] border border-white/15 object-contain shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
                            />
                          </div>
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={activeDrawerThumbSrc}
                            alt={activeProject.title}
                            loading="lazy"
                            decoding="async"
                            onError={() => setDrawerThumbFailed(true)}
                            className="h-full w-full object-cover object-top"
                          />
                        )
                      ) : (
                        <ProjectMiniPreview
                          projectId={activeProject.id}
                          domain={activeProject.domain}
                          metric={activeProject.metric}
                          inDrawer={true}
                        />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-[#0284C7]">
                          <Globe className="h-3.5 w-3.5" />
                          <span>{activeProject.domain}</span>
                        </div>
                        {activeProject.liveUrl && (
                          <a
                            href={activeProject.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[12px] font-semibold text-[#0284C7] transition-colors hover:bg-[#0284C7] hover:text-white"
                          >
                            <span>Xem bản thật</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-3.5">
                        {activeProject.appIcon && !drawerIconFailed && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={activeProject.appIcon}
                            alt={`Icon ${activeProject.title}`}
                            onError={() => setDrawerIconFailed(true)}
                            className="h-13 w-13 shrink-0 rounded-[14px] border border-sky-950/[0.10] bg-white object-cover shadow-[0_8px_20px_rgba(12,74,110,0.12)]"
                          />
                        )}
                        <h3 className="text-[26px] font-semibold tracking-[-0.025em] text-[#0B172A]">
                          {activeProject.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-[14.5px] leading-[1.7] text-slate-600">
                        {activeProject.summary}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-sky-950/[0.08] bg-[#F5FAFF] p-4 sm:p-5">
                      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#0B172A]">
                        <Layers className="h-4 w-4 text-[#0284C7]" />
                        <span>Tóm tắt kiến trúc hệ thống</span>
                      </div>
                      <p className="mt-2 text-[13.5px] leading-[1.65] text-slate-600">
                        {activeProject.architecture}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-sky-950/[0.08] bg-white p-4 shadow-[0_6px_20px_rgba(12,74,110,0.05)] sm:grid-cols-2">
                      <div>
                        <p className="text-[12px] font-medium text-slate-500">
                          Chỉ số vận hành
                        </p>
                        <p className="mt-1.5 font-mono text-[15px] font-semibold text-[#0284C7]">
                          {activeProject.metric}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-slate-500">
                          Vai trò triển khai
                        </p>
                        <p className="mt-1.5 text-[13.5px] font-medium leading-[1.45] text-[#0B172A]">
                          {activeProject.role}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2.5 text-[12.5px] font-semibold text-[#0B172A]">
                        Công nghệ cốt lõi
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeProject.stack.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1.5 rounded-full border border-sky-950/[0.09] bg-sky-50/70 px-3 py-1 font-mono text-[12px] font-medium text-[#0B172A]"
                          >
                            <CheckCircle2 className="h-3 w-3 text-[#0284C7]" />
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-3 border-t border-sky-950/[0.08] bg-white px-6 py-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        triggerButtonPulse(e, "light");
                        handleContactFromDrawer();
                      }}
                      className="relative inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-[#0B172A] px-5 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(11,23,42,0.16)] transition-[background-color,transform] duration-200 hover:bg-[#0284C7] active:scale-[0.975]"
                    >
                      <span>Trao đổi dự án tương tự</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
