"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowDownToLine, ArrowRight, Check, Copy, Smartphone } from "lucide-react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  getProjectLandingPath,
  getProjectPrivacyPath,
} from "@/lib/project-landing";
import { ProductFooter, ProductHeader } from "@/components/product/ProductChrome";

function ScannableQr({ value, size = 136 }: { value: string; size?: number }) {
  const [svgMarkup, setSvgMarkup] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, {
      type: "svg",
      margin: 1,
      width: size,
      color: { dark: "#0B172A", light: "#FFFFFF" },
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (!svgMarkup) {
    return <div style={{ width: size, height: size }} className="rounded-xl bg-white/90" />;
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="overflow-hidden rounded-xl bg-white p-1.5 shadow-sm [&>svg]:h-full [&>svg]:w-full"
      aria-label={`Mã QR tải ứng dụng (${value})`}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

export function ProductLandingPage({
  project,
  developerName = "PHD Developer",
}: {
  project: ShowcaseProject;
  developerName?: string;
}) {
  const [copiedLink, setCopiedLink] = useState(false);

  const landing = project.landing;
  const basePath = getProjectLandingPath(project) ?? `/p/${project.id}`;
  const privacyPath = getProjectPrivacyPath(project);
  const privacyEnabled = landing?.privacyEnabled !== false;

  const heroTitle = landing?.heroTitle?.trim() || project.title;
  const heroSubtitle = landing?.heroSubtitle?.trim() || project.summary;
  const playStoreUrl = landing?.playStoreUrl?.trim() || "";
  const appStoreUrl = landing?.appStoreUrl?.trim() || "";
  const liveUrl = project.liveUrl?.trim() || "";

  const firstSlideSrc =
    project.preview?.type === "slides" && project.preview.slides.length > 0
      ? project.preview.slides[0]!.src
      : null;
  const videoSrc =
    project.preview?.type === "video" && project.preview.src
      ? project.preview.src
      : null;

  const highlights =
    landing?.highlights && landing.highlights.length > 0
      ? landing.highlights.filter((h) => h.title.trim() || h.desc.trim())
      : [
          { title: project.tagline || project.category, desc: project.summary },
          { title: project.platform, desc: project.architecture },
          { title: project.metric || "Hiệu năng ổn định", desc: project.role },
        ];

  const primaryDownloadUrl =
    playStoreUrl ||
    appStoreUrl ||
    liveUrl ||
    (typeof window !== "undefined"
      ? `${window.location.origin}${basePath}#tai-app`
      : basePath);

  const qrValue =
    typeof window !== "undefined"
      ? playStoreUrl || appStoreUrl || liveUrl || `${window.location.origin}${basePath}#tai-app`
      : primaryDownloadUrl;

  const handleCopyDownloadLink = async () => {
    try {
      await navigator.clipboard.writeText(primaryDownloadUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#0B172A]">
      <ProductHeader
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        showPrivacyLink={privacyEnabled}
        developerName={developerName}
        version={landing?.appVersion || "1.0.0"}
      />

      <main className="relative z-10 pt-28 pb-24 sm:pt-36 lg:pb-32">
        <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
          {/* HERO */}
          <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex items-center gap-3">
                {project.appIcon && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={project.appIcon}
                    alt={project.title}
                    className="h-12 w-12 rounded-[13px] border border-white/60 bg-white object-cover shadow-[0_10px_26px_rgba(12,74,110,0.16)]"
                  />
                )}
                <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0369A1] [text-shadow:0_1px_12px_rgba(255,255,255,0.9)]">
                  {project.title} · {project.platform}
                </span>
              </div>

              <h1 className="mt-6 text-[36px] leading-[1.06] font-bold tracking-[-0.036em] text-[#0B172A] [text-shadow:0_2px_24px_rgba(255,255,255,0.75)] sm:text-[50px] xl:text-[58px]">
                {heroTitle}
              </h1>

              <p className="mt-5 max-w-[560px] text-[16.5px] leading-[1.68] text-[#1E3A5F]/90 [text-shadow:0_1px_16px_rgba(255,255,255,0.85)] sm:text-[18px]">
                {heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#tai-app"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0B172A] px-6 text-[14px] font-semibold text-white shadow-[0_14px_30px_rgba(11,23,42,0.22)] transition-colors hover:bg-[#0284C7]"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  <span>
                    {playStoreUrl
                      ? "Tải trên Google Play (CH Play)"
                      : liveUrl
                        ? "Mở ứng dụng / Tải về"
                        : "Tải & Trải nghiệm"}
                  </span>
                </a>

                {appStoreUrl && (
                  <a
                    href={appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-sky-950/12 bg-white/82 px-5 text-[14px] font-semibold text-[#0B172A] backdrop-blur-xl transition-colors hover:bg-white"
                  >
                    <Smartphone className="h-4 w-4 text-[#0284C7]" />
                    <span>App Store (iOS)</span>
                  </a>
                )}

                {privacyEnabled && (
                  <Link
                    href={privacyPath}
                    className="inline-flex h-12 items-center gap-1.5 px-2 text-[13.5px] font-semibold text-[#0B172A]/80 transition-colors hover:text-[#0284C7]"
                  >
                    <span>Chính sách quyền riêng tư</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Right: Real Device Screenshot / Video */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              {project.band === "mobile" ? (
                <div className="relative w-full max-w-[300px] rounded-[44px] border-[8px] border-[#1F242C] bg-[#1F242C] p-1 shadow-[0_38px_80px_-14px_rgba(7,18,38,0.44),0_12px_28px_rgba(7,18,38,0.20)]">
                  <div className="relative aspect-[9/19.5] w-full overflow-hidden rounded-[36px] bg-[#0B172A]">
                    {videoSrc ? (
                      <video
                        src={videoSrc}
                        poster={
                          project.preview?.type === "video"
                            ? project.preview.poster
                            : undefined
                        }
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : firstSlideSrc ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={firstSlideSrc}
                        alt={`Màn hình thực tế ${project.title}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                        {project.appIcon && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={project.appIcon}
                            alt={project.title}
                            className="h-20 w-20 rounded-[20px] object-cover shadow-lg"
                          />
                        )}
                        <div className="mt-4 text-[18px] font-bold">{project.title}</div>
                        <div className="mt-1 text-[12px] text-slate-300">{project.tagline}</div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative w-full max-w-[520px] rounded-[24px] border-[6px] border-[#1F242C] bg-[#1F242C] p-1 shadow-[0_34px_76px_-14px_rgba(7,18,38,0.42)]">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-[#0B172A]">
                    {videoSrc ? (
                      <video
                        src={videoSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : firstSlideSrc ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={firstSlideSrc}
                        alt={`Màn hình thực tế ${project.title}`}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                        <div className="text-[20px] font-bold">{project.title}</div>
                        <div className="mt-1 text-[13px] text-slate-300">{project.tagline}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 2: 3 Highlights */}
          <section
            id="tinh-nang"
            className="mt-24 scroll-mt-24 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            {highlights.slice(0, 3).map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="rounded-[26px] border border-sky-950/[0.09] bg-white/84 p-7 shadow-[0_14px_38px_rgba(12,74,110,0.08)] ring-1 ring-inset ring-white/95 backdrop-blur-2xl"
              >
                <span className="font-mono text-[12px] font-semibold text-[#0284C7]">
                  0{idx + 1}
                </span>
                <h2 className="mt-3 text-[19px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </section>

          {/* SECTION 3: Download & Scannable QR */}
          <section
            id="tai-app"
            className="mt-14 scroll-mt-24 rounded-[30px] border border-white/15 bg-[#0B172A]/90 p-7 text-white shadow-[0_24px_64px_rgba(11,23,42,0.26)] backdrop-blur-2xl sm:p-10"
          >
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-[580px]">
                <h2 className="text-[28px] leading-[1.15] font-bold tracking-[-0.03em] sm:text-[34px]">
                  Quét mã QR để tải {project.title} trên điện thoại
                </h2>
                <p className="mt-3 text-[15px] leading-[1.68] text-slate-300">
                  Hướng camera điện thoại vào mã QR bên cạnh để mở nhanh liên kết cài đặt hoặc trải nghiệm trực tiếp.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {playStoreUrl && (
                    <a
                      href={playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-bold text-[#0B172A] transition-colors hover:bg-sky-100"
                    >
                      <Smartphone className="h-4 w-4 text-[#0284C7]" />
                      <span>Google Play (CH Play)</span>
                    </a>
                  )}

                  {appStoreUrl && (
                    <a
                      href={appStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-white/20"
                    >
                      <span>App Store (iOS)</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyDownloadLink}
                    className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-300" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Sao chép link tải</span>
                      </>
                    )}
                  </button>

                  {privacyEnabled && (
                    <Link
                      href={privacyPath}
                      className="px-2 text-[13.5px] font-semibold text-sky-300 hover:underline"
                    >
                      Chính sách quyền riêng tư →
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-center gap-2 self-center rounded-2xl bg-white p-3 text-[#0B172A] shadow-xl lg:self-auto">
                <ScannableQr value={qrValue} size={136} />
                <span className="font-mono text-[10.5px] font-semibold text-slate-600">
                  {project.title}
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>

      <ProductFooter
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        showPrivacyLink={privacyEnabled}
        developerName={developerName}
        version={landing?.appVersion || "1.0.0"}
      />
    </div>
  );
}
