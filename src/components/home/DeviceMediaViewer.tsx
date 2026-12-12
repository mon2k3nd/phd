"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import { ProjectMiniPreview } from "@/components/home/ProjectMiniPreviews";

interface DeviceMediaViewerProps {
  project: ShowcaseProject;
  variant: "phone" | "tablet" | "pc";
  topOffset?: number;
}

/**
 * Pure, button-free 120Hz-safe real media player for iPhone, iPad Pro, and Studio Display PC.
 * - `"slides"`: Auto-cycles smoothly in randomized order across uploaded screenshots (pauses off-screen).
 * - `"video"`: Muted auto-loop clip (pauses immediately when scrolled off-screen via IntersectionObserver).
 */
export function DeviceMediaViewer({
  project,
  topOffset = 0,
}: DeviceMediaViewerProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [inView, setInView] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const preview = project.preview;
  const videoSrc = preview?.type === "video" ? preview.src : "";
  const rawSlides = useMemo(
    () => (preview?.type === "slides" ? preview.slides : []),
    [preview],
  );
  const slidesKey = useMemo(
    () => rawSlides.map((s) => s.src).join("|"),
    [rawSlides],
  );

  useEffect(() => {
    setSlideIdx(0);
    setFailedSrcs({});
  }, [project.id, slidesKey]);

  useEffect(() => {
    setVideoError(false);
  }, [project.id, videoSrc]);

  const validSlides = useMemo(
    () => rawSlides.filter((s) => Boolean(s.src) && !failedSrcs[s.src]),
    [rawSlides, failedSrcs],
  );
  const validSlideCount = validSlides.length;

  useEffect(() => {
    setSlideIdx((prev) =>
      validSlideCount === 0 ? 0 : Math.min(prev, validSlideCount - 1),
    );
  }, [validSlideCount]);

  // Pause both video playback and slide timer whenever scrolled out of viewport
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setInView(visible);
        const video = videoRef.current;
        if (video) {
          if (visible) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.2 },
    );
    io.observe(wrap);
    return () => {
      io.disconnect();
      videoRef.current?.pause();
    };
  }, [project.id, preview?.type]);

  // Pick a random next slide (never repeating the current one) every 3.2s while visible
  useEffect(() => {
    if (!inView || validSlideCount <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => {
        const offset = 1 + Math.floor(Math.random() * (validSlideCount - 1));
        return (prev + offset) % validSlideCount;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [inView, validSlideCount]);

  if (!preview || preview.type === "interactive") return null;

  const fallbackPreview = (
    <ProjectMiniPreview
      projectId={project.id}
      domain={project.domain}
      metric={project.metric}
      inDrawer
    />
  );

  if (preview.type === "video") {
    const videoFitClass =
      preview.fit === "contain" ? "object-contain" : "object-cover object-top";
    return (
      <div
        ref={wrapRef}
        className="relative h-full w-full overflow-hidden bg-[#070b14]"
        style={{ paddingTop: topOffset }}
      >
        {videoError || !preview.src ? (
          fallbackPreview
        ) : (
          <video
            ref={videoRef}
            src={preview.src}
            poster={preview.poster}
            muted
            loop
            playsInline
            autoPlay
            preload="none"
            onError={() => setVideoError(true)}
            className={`h-full w-full ${videoFitClass}`}
          />
        )}
      </div>
    );
  }

  if (validSlides.length === 0) {
    return (
      <div
        ref={wrapRef}
        className="relative h-full w-full overflow-hidden bg-[#070b14]"
        style={{ paddingTop: topOffset }}
      >
        {fallbackPreview}
      </div>
    );
  }

  const getSlideImgClass = (slide: (typeof validSlides)[number]) =>
    slide.fit === "contain"
      ? "object-contain object-center"
      : slide.position === "center"
        ? "object-cover object-center"
        : slide.position === "bottom"
          ? "object-cover object-bottom"
          : "object-cover object-top";

  const markSlideFailed = (src: string) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  if (validSlides.length === 1) {
    const onlySlide = validSlides[0]!;
    return (
      <div
        ref={wrapRef}
        className="relative h-full w-full overflow-hidden bg-[#070b14]"
        style={{ paddingTop: topOffset }}
      >
        <div className="relative h-full w-full overflow-hidden bg-[#070b14]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={onlySlide.src}
            alt={onlySlide.alt || `${project.title} — ${onlySlide.label}`}
            loading="eager"
            decoding="async"
            draggable={false}
            onError={() => markSlideFailed(onlySlide.src)}
            className={`pointer-events-none h-full w-full select-none ${getSlideImgClass(onlySlide)}`}
          />
        </div>
      </div>
    );
  }

  const safeIdx = Math.min(slideIdx, validSlides.length - 1);

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full overflow-hidden bg-[#070b14]"
      style={{ paddingTop: topOffset }}
    >
      <div className="relative h-full w-full overflow-hidden bg-[#070b14]">
        {validSlides.map((slide, idx) => {
          const active = idx === safeIdx;
          return (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={`${slide.src}-${idx}`}
              src={slide.src}
              alt={slide.alt || `${project.title} — ${slide.label}`}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              onError={() => markSlideFailed(slide.src)}
              style={{ opacity: active ? 1 : 0 }}
              className={`pointer-events-none absolute inset-0 h-full w-full select-none transition-opacity duration-700 ease-out ${getSlideImgClass(slide)}`}
            />
          );
        })}
      </div>
    </div>
  );
}
