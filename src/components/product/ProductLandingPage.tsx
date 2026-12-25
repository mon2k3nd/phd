"use client";

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  FileText,
  MapPin,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { ProjectMiniPreview } from "@/components/home/ProjectMiniPreviews";
import {
  FULOOK_FAQS,
  FULOOK_SUPPORT,
  type FulookFaqItem,
} from "@/data/fulook-data";
import { JOTLOOK_FAQS } from "@/data/jotlook-data";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  getProjectLandingPath,
  getProjectPrivacyPath,
  getProjectTermsPath,
} from "@/lib/project-landing";
import { useAppSubdomain } from "@/components/providers/AppSubdomainProvider";
import { MAIN_SITE_ORIGIN, joinBaseHash } from "@/lib/app-domains";
import { cn } from "@/components/ui/cn";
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
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-white/90"
      />
    );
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

const SUPPORT_TOPICS = [
  "Hỗ trợ kỹ thuật",
  "Khôi phục gói Pro",
  "Góp ý tính năng",
  "Yêu cầu quyền riêng tư",
] as const;

interface SupportFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

function buildFallbackFaqs(
  project: ShowcaseProject,
  basePath: string,
): FulookFaqItem[] {
  return [
    {
      id: "data-privacy",
      question: `${project.title} xử lý dữ liệu và quyền truy cập thiết bị như thế nào?`,
      answer: `${project.title} chỉ yêu cầu quyền hệ thống cần thiết tại thời điểm bạn sử dụng tính năng tương ứng và ưu tiên lưu trữ trực tiếp trên thiết bị. Chi tiết đầy đủ được công bố minh bạch trong Chính sách quyền riêng tư.`,
    },
    {
      id: "platforms",
      question: `Tôi có thể cài đặt ${project.title} trên những nền tảng nào?`,
      answer: `Ứng dụng hỗ trợ ${project.platform}. Bạn có thể sử dụng nút tải trên cửa hàng ứng dụng chính thức hoặc quét mã QR tại mục Tải ứng dụng bên trên.`,
    },
    {
      id: "support-contact",
      question: `Làm thế nào để liên hệ hỗ trợ kỹ thuật hoặc yêu cầu xóa dữ liệu?`,
      answer: `Bạn có thể xóa dữ liệu cục bộ trong cài đặt thiết bị hoặc gửi yêu cầu trực tiếp qua biểu mẫu hỗ trợ tại ${basePath}#ho-tro để được phản hồi trong 24 giờ làm việc.`,
    },
  ];
}

export function ProductLandingPage({
  project,
  developerName = "PHD Developer",
  extraSection,
}: {
  project: ShowcaseProject;
  developerName?: string;
  supportEmail?: string;
  extraSection?: ReactNode;
}) {
  const landing = project.landing;
  const subdomain = useAppSubdomain();
  const isFulook =
    project.id === "fulook-app" || landing?.slug === "fulook";
  const isJotlook =
    project.id === "jotlook-app" || landing?.slug === "jotlook";
  const isActiveSubdomain = Boolean(
    subdomain &&
      ((subdomain.appId === "fulook" && isFulook) ||
        (subdomain.appId === "jotlook" && isJotlook) ||
        subdomain.appId === landing?.slug),
  );
  const basePath = isActiveSubdomain
    ? "/"
    : (getProjectLandingPath(project) ?? `/p/${project.id}`);
  const privacyPath = isActiveSubdomain
    ? "/privacy-policy"
    : getProjectPrivacyPath(project);
  const termsPath = isActiveSubdomain
    ? "/terms"
    : getProjectTermsPath(project);
  const privacyEnabled = landing?.privacyEnabled !== false;
  const termsEnabled = landing?.termsEnabled !== false;
  const faqs = isJotlook
    ? JOTLOOK_FAQS
    : isFulook
      ? FULOOK_FAQS
      : buildFallbackFaqs(project, basePath);

  const formId = useId();
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqs[0]?.id ?? null,
  );
  const [supportTopic, setSupportTopic] = useState<string>(SUPPORT_TOPICS[0]);
  const [supportName, setSupportName] = useState("");
  const [supportEmailInput, setSupportEmailInput] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportErrors, setSupportErrors] = useState<SupportFormErrors>({});
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [supportServerError, setSupportServerError] = useState<string | null>(null);
  const [supportSubmitted, setSupportSubmitted] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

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

  const isExternalUrl = (url: string) => /^https?:\/\//i.test(url);
  const qrValue =
    (isExternalUrl(playStoreUrl) ? playStoreUrl : "") ||
    (isExternalUrl(appStoreUrl) ? appStoreUrl : "") ||
    (isExternalUrl(liveUrl) ? liveUrl : "") ||
    (isActiveSubdomain && subdomain
      ? `https://${subdomain.host}/#tai-app`
      : `${MAIN_SITE_ORIGIN}${joinBaseHash(basePath, "tai-app")}`);

  const handleSupportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (supportSubmitting) return;
    const nextErrors: SupportFormErrors = {};
    const cleanName = supportName.trim();
    const cleanContact = supportEmailInput.trim();
    const cleanMessage = supportMessage.trim();

    if (!cleanName) {
      nextErrors.name = "Vui lòng nhập họ tên của bạn.";
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);
    const digitsOnly = cleanContact.replace(/\D/g, "");
    const isPhone = digitsOnly.length >= 9 && digitsOnly.length <= 15;
    if (!cleanContact || (!isEmail && !isPhone)) {
      nextErrors.email = "Vui lòng nhập Email hoặc SĐT hợp lệ để nhận phản hồi.";
    }

    if (!cleanMessage || cleanMessage.length < 8) {
      nextErrors.message = "Vui lòng nhập nội dung cần hỗ trợ (tối thiểu 8 ký tự).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setSupportErrors(nextErrors);
      setSupportServerError(null);
      setSupportSubmitted(false);
      return;
    }

    setSupportErrors({});
    setSupportServerError(null);
    setSupportSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          replyTo: cleanContact,
          scope: supportTopic,
          message: cleanMessage,
          source: project.id || "product",
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setSupportServerError(
          data.error || "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.",
        );
        setSupportSubmitted(false);
        return;
      }
      setSupportSubmitted(true);
    } catch {
      setSupportServerError(
        "Mất kết nối mạng khi gửi yêu cầu. Vui lòng kiểm tra kết nối và thử lại.",
      );
      setSupportSubmitted(false);
    } finally {
      setSupportSubmitting(false);
    }
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.origin + window.location.pathname
        : isActiveSubdomain && subdomain
          ? `https://${subdomain.host}/`
          : `${MAIN_SITE_ORIGIN}${basePath}`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: project.title,
          text: heroSubtitle,
          url: shareUrl,
        });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2200);
      }
    } catch {
      // User dismissed share dialog or clipboard unavailable
    }
  };

  const handleResetSupportForm = () => {
    setSupportName("");
    setSupportEmailInput("");
    setSupportMessage("");
    setSupportErrors({});
    setSupportServerError(null);
    setSupportSubmitted(false);
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#0B172A]">
      <ProductHeader
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        termsPath={termsPath}
        faqHref={joinBaseHash(basePath, "faq")}
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={landing?.appVersion || "1.0.0"}
      />

      <main className="relative z-10 pb-10 sm:pt-28 lg:pt-32 lg:pb-16">
        <div className="mx-auto w-full max-w-[1560px] px-4 sm:px-10 lg:px-14 xl:px-16">
          {/* HERO — cleanly fills mobile viewport height so next section never peeks behind bottom Safari pill */}
          <section className="flex min-h-[100lvh] flex-col justify-between pt-[max(4.25rem,calc(env(safe-area-inset-top)+3.35rem))] pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:min-h-0 sm:pt-0 sm:pb-0 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                {project.appIcon && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={project.appIcon}
                    alt={project.title}
                    className="h-7 w-7 object-contain drop-shadow-[0_6px_14px_rgba(12,74,110,0.18)] sm:h-12 sm:w-12"
                  />
                )}
                <span className="text-[15.5px] font-semibold tracking-[-0.025em] text-[#0B172A] [text-shadow:0_1px_12px_rgba(255,255,255,0.85)] sm:text-[20px]">
                  {project.title}
                </span>
              </div>

              <h1 className="mt-2 text-balance text-[clamp(22px,6.1vw,28px)] leading-[1.12] font-semibold tracking-[-0.032em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.7)] sm:mt-6 sm:text-[46px] sm:leading-[1.08] lg:text-[58px] xl:text-[64px]">
                {heroTitle}
              </h1>

              <p className="mt-1.5 max-w-[560px] text-pretty text-[12.5px] leading-[1.48] text-[#142642] [text-shadow:0_1px_16px_rgba(255,255,255,0.8)] sm:mt-5 sm:text-[17px] sm:leading-[1.68]">
                {heroSubtitle}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
                {playStoreUrl ? (
                  <a
                    href={playStoreUrl}
                    target={isExternalUrl(playStoreUrl) ? "_blank" : undefined}
                    rel={isExternalUrl(playStoreUrl) ? "noopener noreferrer" : undefined}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#0B172A] px-3 text-[12px] font-medium text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#0284C7] sm:h-11 sm:w-auto sm:gap-2 sm:px-6 sm:text-[14px]"
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                    <span>
                      Google Play<span className="hidden sm:inline"> (CH Play)</span>
                    </span>
                  </a>
                ) : !appStoreUrl ? (
                  <a
                    href="#tai-app"
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#0B172A] px-3 text-[12px] font-medium text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#0284C7] sm:h-11 sm:w-auto sm:gap-2 sm:px-6 sm:text-[14px]"
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                    <span>
                      {liveUrl ? "Mở ứng dụng / Tải về" : "Tải & Trải nghiệm"}
                    </span>
                  </a>
                ) : null}

                {appStoreUrl && (
                  <a
                    href={appStoreUrl}
                    target={isExternalUrl(appStoreUrl) ? "_blank" : undefined}
                    rel={isExternalUrl(appStoreUrl) ? "noopener noreferrer" : undefined}
                    className={cn(
                      "inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-[background-color,transform] duration-200 hover:-translate-y-0.5 sm:h-11 sm:w-auto sm:gap-2 sm:px-5 sm:text-[14px]",
                      playStoreUrl
                        ? "border border-sky-950/15 bg-white/88 text-[#0B172A] shadow-[0_6px_20px_rgba(12,74,110,0.08)] hover:bg-white"
                        : "bg-[#0B172A] text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] hover:bg-[#0284C7]",
                    )}
                  >
                    <Smartphone
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4",
                        playStoreUrl ? "text-[#0284C7]" : "text-white",
                      )}
                    />
                    <span className="truncate">App Store (iOS)</span>
                  </a>
                )}

                <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 sm:col-span-1">
                  {privacyEnabled && (
                    <Link
                      href={privacyPath}
                      className="inline-flex h-10 w-fit items-center gap-1 text-[12.5px] font-semibold text-[#0B172A]/85 transition-colors hover:text-[#0284C7] sm:h-11 sm:text-[13.5px]"
                    >
                      <span>Chính sách quyền riêng tư</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-slate-600 transition-colors hover:text-[#0284C7] sm:h-11 sm:text-[13.5px]"
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{shareCopied ? "Đã sao chép link" : "Chia sẻ"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Titanium Hardware Mockup matching Homepage Devices */}
            <div className="mt-3 flex flex-1 items-center justify-center sm:mt-8 lg:col-span-5 lg:mt-0 lg:justify-end">
              {project.band === "mobile" ? (
                <div className="relative w-full max-w-[204px] sm:max-w-[264px] lg:max-w-[292px]">
                  {/* Tactile metallic side hardware buttons */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[2.5px] top-[19%] h-[4.5%] w-[3px] rounded-l-sm bg-gradient-to-b from-[#d8cab8] via-[#8b7b67] to-[#cbbba7]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[2.5px] top-[26.5%] h-[8%] w-[3px] rounded-l-sm bg-gradient-to-b from-[#d8cab8] via-[#8b7b67] to-[#cbbba7]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[2.5px] top-[36.5%] h-[8%] w-[3px] rounded-l-sm bg-gradient-to-b from-[#d8cab8] via-[#8b7b67] to-[#cbbba7]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-[2.5px] top-[28.5%] h-[12.5%] w-[3px] rounded-r-sm bg-gradient-to-b from-[#d8cab8] via-[#8b7b67] to-[#cbbba7]"
                  />

                  {/* CNC Titanium Outer Frame + Specular Chamfer */}
                  <div
                    style={{
                      background:
                        "linear-gradient(155deg,#e2d6c5 0%,#b8a790 22%,#8d7d69 52%,#cbbba6 78%,#f3eadb 100%)",
                      boxShadow:
                        "inset 0 0 0 1px rgba(255,255,255,0.52), 0 26px 54px -14px rgba(7,18,38,0.38), 0 10px 24px rgba(7,18,38,0.16)",
                    }}
                    className="relative rounded-[36px] p-[3px] sm:rounded-[44px] sm:p-[3.5px]"
                  >
                    {/* Inner ceramic-shield black bezel */}
                    <div className="relative rounded-[33px] bg-[#0B0C0F] p-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] sm:rounded-[40.5px] sm:p-[5px]">
                      {/* Subtle earpiece speaker slit */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[2px] left-1/2 z-20 h-[2px] w-7 -translate-x-1/2 rounded-full bg-[#1C1D22]"
                      />

                      {/* Super Retina OLED screen */}
                      <div className="relative aspect-[9/19.5] w-full overflow-hidden rounded-[29px] bg-[#0B172A] sm:rounded-[35.5px]">
                        {/* Precision Dynamic Island */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-2 left-1/2 z-20 flex h-[15px] w-[54px] -translate-x-1/2 items-center justify-between rounded-full bg-[#050507] px-1.5 shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.10),0_1px_3px_rgba(0,0,0,0.45)] sm:top-2.5 sm:h-[18px] sm:w-[66px] sm:px-2"
                        >
                          <span className="h-[5px] w-[5px] rounded-full bg-[#151822] ring-1 ring-white/10" />
                          <span className="h-[7px] w-[7px] rounded-full bg-[#0a1324] ring-1 ring-sky-400/25" />
                        </div>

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
                            className="h-full w-full object-cover object-top"
                          />
                        ) : project.id === "jotlook-app" ? (
                          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#F6F7F9] via-[#FFFFFF] to-[#EEF2F7] px-3 pt-8 pb-4 text-[#08090D] sm:px-3.5 sm:pt-9 sm:pb-5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-tight text-[#08090D] sm:text-[11px]">
                                <span className="h-2 w-2 rounded-full bg-[#FF2D22]" />
                                {project.title}
                              </span>
                              <span className="whitespace-nowrap rounded-full bg-[#08090D] px-2 py-0.5 text-[8px] font-semibold text-white sm:text-[8.5px]">
                                100% Offline
                              </span>
                            </div>

                            {/* Floating memory bubbles + Organic Droplet Viewfinder */}
                            <div className="my-auto flex flex-col items-center gap-2">
                              <div className="flex w-full items-center justify-between px-3">
                                <span
                                  style={{
                                    borderRadius: "48% 52% 45% 55%",
                                    background:
                                      "linear-gradient(135deg,#93C5FD,#FDE68A)",
                                  }}
                                  className="h-6 w-6 border-2 border-white shadow-sm sm:h-7 sm:w-7"
                                />
                                <span className="text-[8.5px] font-medium text-slate-500">
                                  3 bong bóng ký ức
                                </span>
                                <span
                                  style={{
                                    borderRadius: "54% 46% 52% 48%",
                                    background:
                                      "linear-gradient(135deg,#FCA5A5,#60A5FA)",
                                  }}
                                  className="h-5 w-5 border-2 border-white shadow-sm sm:h-6 sm:w-6"
                                />
                              </div>

                              <div
                                style={{
                                  borderRadius:
                                    "45% 55% 51% 49% / 47% 43% 57% 53%",
                                  background:
                                    "linear-gradient(155deg, #38BDF8 0%, #FBBF24 50%, #FB7185 86%, #1E293B 100%)",
                                  boxShadow:
                                    "0 14px 30px -10px rgba(8,9,13,0.28)",
                                }}
                                className="relative flex aspect-square w-[114px] items-center justify-center overflow-hidden border-[3px] border-white sm:w-[144px]"
                              >
                                <svg
                                  viewBox="0 0 120 120"
                                  fill="none"
                                  aria-hidden="true"
                                  className="h-full w-full"
                                >
                                  <circle
                                    cx="84"
                                    cy="34"
                                    r="14"
                                    fill="#FEF08A"
                                    fillOpacity="0.92"
                                  />
                                  <path
                                    d="M0 84 Q34 58 64 72 T120 68 L120 120 L0 120 Z"
                                    fill="#0F172A"
                                    fillOpacity="0.55"
                                  />
                                  <path
                                    d="M0 96 Q44 82 88 92 T120 88 L120 120 L0 120 Z"
                                    fill="#08090D"
                                    fillOpacity="0.86"
                                  />
                                </svg>
                                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 font-mono text-[7.5px] font-semibold text-white backdrop-blur-sm sm:bottom-2.5 sm:text-[8px]">
                                  ● 4.5s Âm thanh
                                </span>
                              </div>

                              <div className="w-full rounded-xl border border-slate-900/[0.08] bg-white px-2.5 py-1.5 shadow-xs sm:py-2">
                                <div className="flex items-center justify-between gap-1.5">
                                  <div className="min-w-0">
                                    <div className="text-[7.5px] font-semibold uppercase tracking-wider text-slate-400 sm:text-[8px]">
                                      Không gian
                                    </div>
                                    <div className="truncate text-[9.5px] font-bold text-[#08090D] sm:text-[10.5px]">
                                      Góc Lặng · Bé Sóc
                                    </div>
                                  </div>
                                  <span className="shrink-0 whitespace-nowrap rounded-lg bg-[#FF2D22]/10 px-1.5 py-0.5 text-[8px] font-semibold text-[#FF2D22] sm:px-2 sm:text-[8.5px]">
                                    Hộp Thời Gian
                                  </span>
                                </div>
                              </div>

                              {/* Camera shutter bar */}
                              <div className="flex w-full items-center justify-between px-2 pt-0.5">
                                <span className="text-[8px] font-semibold text-slate-400">
                                  Recap 365
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="h-7 w-7 rounded-full border-2 border-[#08090D] bg-white shadow-xs sm:h-8 sm:w-8"
                                />
                                <span className="text-[8px] font-semibold text-[#08090D]">
                                  Nhật ký
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-900/[0.08] pt-1.5 text-[8.5px] font-medium text-slate-500 sm:pt-2 sm:text-[9px]">
                              <span className="truncate">{project.domain}</span>
                              <span className="whitespace-nowrap">AES-256 · .jlbak</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#F4F8FC] via-white to-[#EAF2FA] px-3.5 pt-10 pb-6 text-[#0B172A]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold tracking-tight text-[#0B172A]">
                                {project.title}
                              </span>
                              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[9px] font-semibold text-[#0284C7]">
                                {project.id === "stayhub-app" ? "48/50 phòng" : "StayReels"}
                              </span>
                            </div>

                            {project.id === "stayhub-app" ? (
                              <div className="my-auto space-y-2.5">
                                <div className="rounded-2xl border border-sky-950/[0.08] bg-white p-3 shadow-xs">
                                  <div className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-400">
                                    Doanh thu tháng
                                  </div>
                                  <div className="mt-1 text-[16px] font-bold tracking-tight text-[#0B172A]">
                                    184.500.000đ
                                  </div>
                                  <div className="mt-1 text-[9.5px] font-medium text-emerald-600">
                                    Đã thu 96% · 2 chờ duyệt
                                  </div>
                                </div>

                                <div className="rounded-2xl bg-[#0B172A] p-3 text-white">
                                  <div className="flex items-center justify-between text-[10px] font-semibold">
                                    <span>Hợp đồng &amp; QR</span>
                                    <span className="rounded-md bg-[#0284C7] px-2 py-0.5 text-[8.5px]">
                                      Xuất PDF
                                    </span>
                                  </div>
                                  <div className="mt-1 text-[9px] text-slate-300">
                                    Quét CCCD OCR · Chốt điện nước
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="my-auto space-y-2.5">
                                <div className="rounded-2xl border border-sky-950/[0.08] bg-white p-3 shadow-xs">
                                  <div className="text-[9px] font-semibold text-[#2563EB]">
                                    Bản tin khu vực
                                  </div>
                                  <div className="mt-1 text-[11px] font-semibold leading-snug text-[#0B172A]">
                                    Cộng đồng cư dân theo tòa nhà &amp; khu vực
                                  </div>
                                </div>
                                <div className="rounded-2xl bg-[#0B172A] p-3 text-white">
                                  <div className="text-[9px] font-semibold text-sky-300">
                                    Chợ Pass đồ &amp; Reels
                                  </div>
                                  <div className="mt-1 text-[10px] text-slate-200">
                                    Video 60fps &amp; chat trực tiếp nội bộ
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between border-t border-sky-950/[0.08] pt-2 text-[9px] font-medium text-slate-500">
                              <span className="truncate">{project.domain}</span>
                              <span>iOS · Android</span>
                            </div>
                          </div>
                        )}

                        {/* Bottom iOS Home Indicator */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 h-[3px] w-[32%] -translate-x-1/2 rounded-full bg-white/60 mix-blend-difference"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    background:
                      "linear-gradient(155deg,#e2d6c5 0%,#b8a790 28%,#8d7d69 58%,#dfd2c0 100%)",
                    boxShadow:
                      "inset 0 0 0 1px rgba(255,255,255,0.48), 0 32px 70px -14px rgba(7,18,38,0.40)",
                  }}
                  className="relative w-full max-w-[520px] rounded-[24px] p-[3px]"
                >
                  <div className="rounded-[21px] bg-[#0B0C0F] p-[6px]">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[15px] bg-[#0B172A]">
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
                        <div className="h-full w-full">
                          <ProjectMiniPreview
                            projectId={project.id}
                            domain={project.domain}
                            metric={project.metric}
                            inDrawer
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 2: 3 Highlights with crisp icons & balanced OCD alignment */}
          <section
            id="tinh-nang"
            className="mt-4 grid scroll-mt-24 grid-cols-1 gap-2.5 sm:mt-16 sm:grid-cols-2 sm:gap-5 lg:mt-20 lg:grid-cols-3 lg:gap-6"
          >
            {highlights.slice(0, 3).map((item, idx) => {
              const IconComp = idx === 0 ? Camera : idx === 1 ? MapPin : FileText;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  style={{
                    backgroundColor: "var(--sky-card-bg)",
                    borderColor: "var(--sky-card-border)",
                  }}
                  className="flex items-start gap-3 rounded-[18px] border p-3.5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:block sm:rounded-[24px] sm:p-7"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-950/[0.08] bg-sky-50 text-[#0284C7] sm:h-11 sm:w-11">
                    <IconComp className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 sm:mt-4">
                    <h2 className="text-[14px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[19px]">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-2 text-[12px] leading-[1.48] text-[#334155] sm:mt-2 sm:line-clamp-none sm:text-[14.5px] sm:leading-[1.68]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* SECTION 3: Download & Scannable QR */}
          <section
            id="tai-app"
            style={{
              backgroundColor: "var(--sky-card-bg)",
              borderColor: "var(--sky-card-border)",
            }}
            className="mt-3.5 scroll-mt-24 rounded-[18px] border p-4 text-[#0B172A] shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:mt-10 sm:rounded-[24px] sm:p-8 lg:p-10"
          >
            <div className="flex flex-col items-start justify-between gap-4 sm:gap-8 lg:flex-row lg:items-center">
              <div className="w-full min-w-0 max-w-[640px]">
                <div className="flex items-center justify-between gap-2 sm:block">
                  <h2 className="text-[17px] leading-[1.18] font-semibold tracking-[-0.03em] text-[#0B172A] sm:text-[32px]">
                    <span className="sm:hidden">Tải {project.title}</span>
                    <span className="hidden sm:inline">Quét mã QR để tải {project.title} trên điện thoại</span>
                  </h2>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1] sm:hidden">
                    Android &amp; iOS
                  </span>
                </div>
                <p className="mt-2 hidden text-[15px] leading-[1.68] text-[#334155] sm:mt-3 sm:block">
                  Hướng camera điện thoại vào mã QR để mở nhanh liên kết cài đặt trên Android &amp; iOS hoặc trải nghiệm trực tiếp.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  {playStoreUrl && (
                    <a
                      href={playStoreUrl}
                      target={isExternalUrl(playStoreUrl) ? "_blank" : undefined}
                      rel={isExternalUrl(playStoreUrl) ? "noopener noreferrer" : undefined}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#0B172A] px-3 text-[12px] font-medium text-white shadow-[0_10px_24px_rgba(11,23,42,0.16)] transition-colors hover:bg-[#0284C7] sm:h-11 sm:w-auto sm:gap-2 sm:px-6 sm:text-[14px]"
                    >
                      <ArrowDownToLine className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                      <span>
                        Google Play<span className="hidden sm:inline"> (CH Play)</span>
                      </span>
                    </a>
                  )}

                  {appStoreUrl && (
                    <a
                      href={appStoreUrl}
                      target={isExternalUrl(appStoreUrl) ? "_blank" : undefined}
                      rel={isExternalUrl(appStoreUrl) ? "noopener noreferrer" : undefined}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-sky-950/15 bg-white px-3 text-[12px] font-medium text-[#0B172A] transition-colors hover:border-[#0284C7]/45 hover:bg-sky-50 sm:h-11 sm:w-auto sm:gap-2 sm:px-5 sm:text-[14px]"
                    >
                      <Smartphone className="h-3.5 w-3.5 shrink-0 text-[#0284C7] sm:h-4 sm:w-4" />
                      <span className="truncate">App Store (iOS)</span>
                    </a>
                  )}
                </div>

                {(privacyEnabled || termsEnabled) && (
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-sky-950/[0.06] pt-2.5 text-[11.5px] font-semibold sm:mt-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:border-t-0 sm:pt-0 sm:text-[13.5px]">
                    {privacyEnabled && (
                      <Link
                        href={privacyPath}
                        className="inline-flex items-center justify-center gap-1 whitespace-nowrap text-[#0369A1] hover:underline sm:justify-start sm:gap-1.5"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                        <span>Quyền riêng tư</span>
                      </Link>
                    )}
                    {termsEnabled && (
                      <Link
                        href={termsPath}
                        className="inline-flex items-center justify-center gap-1 whitespace-nowrap text-[#0369A1] hover:underline sm:justify-start sm:gap-1.5"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                        <span>Điều khoản sử dụng</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>

              <div className="hidden shrink-0 flex-col items-center gap-2 self-center rounded-2xl border border-sky-950/[0.08] bg-white p-3 text-[#0B172A] shadow-sm sm:flex lg:self-auto">
                <ScannableQr value={qrValue} size={136} />
                <span className="text-[12px] font-medium text-slate-600">
                  {project.title}
                </span>
              </div>
            </div>
          </section>

          {/* SECTION 4: FAQ */}
          <section id="faq" className="mt-6 scroll-mt-24 sm:mt-16">
            <div className="grid grid-cols-1 items-start gap-3 sm:gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="flex min-w-0 items-baseline justify-between gap-3 lg:col-span-4 lg:block">
                <h2 className="text-[18px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#0B172A] [text-shadow:0_2px_18px_rgba(255,255,255,0.75)] sm:text-[32px]">
                  Câu hỏi thường gặp
                </h2>
                <p className="mt-3 hidden text-[14.5px] leading-[1.68] text-[#142642] [text-shadow:0_1px_12px_rgba(255,255,255,0.75)] sm:block">
                  {isJotlook
                    ? "Thông tin minh bạch về hoạt động 100% ngoại tuyến, Camera Giọt Nước Sống, Hộp Thời Gian 25 năm và sao lưu mã hóa AES-GCM-256 trên thiết bị."
                    : "Thông tin minh bạch về hoạt động ngoại tuyến, bảo mật dữ liệu trên thiết bị, quảng cáo bản miễn phí và quyền lợi gói Pro."}
                </p>
                <a
                  href="#ho-tro"
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12px] font-semibold text-[#0369A1] [text-shadow:0_1px_12px_rgba(255,255,255,0.8)] hover:underline sm:mt-3 sm:text-[13.5px]"
                >
                  <span>Hỗ trợ trực tiếp</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div
                data-surface="content"
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                }}
                className="min-w-0 rounded-[18px] border px-4 py-1.5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:px-7 sm:py-2.5 lg:col-span-8"
              >
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqId === faq.id;
                  const panelId = `faq-panel-${faq.id}`;
                  return (
                    <div
                      key={faq.id}
                      style={{
                        borderColor:
                          idx > 0
                            ? "var(--sky-card-divider, rgba(11,23,42,0.08))"
                            : "transparent",
                      }}
                      className={cn("py-2 sm:py-4", idx > 0 && "border-t")}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenFaqId(isOpen ? null : faq.id)
                        }
                        className="flex w-full cursor-pointer items-center justify-between gap-3 py-0.5 text-left text-[13px] font-semibold tracking-[-0.015em] text-[#0B172A] transition-opacity hover:opacity-80 sm:py-1 sm:text-[15.5px]"
                      >
                        <span className="flex items-baseline gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#0284C7] opacity-80">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{faq.question}</span>
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform duration-200",
                            isOpen
                              ? "rotate-180 text-[#0284C7]"
                              : "text-slate-500",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p
                          id={panelId}
                          className="mt-1.5 pl-6 pr-2 pb-0.5 text-[12px] leading-[1.6] text-[#334155] sm:mt-2 sm:pl-6 sm:pr-4 sm:pb-1 sm:text-[14px] sm:leading-[1.7]"
                        >
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 5: Support & Developer Info + Support Request Form (Zero exposed email / fake gmail placeholders) */}
          <section
            id="ho-tro"
            data-surface="content"
            style={{
              backgroundColor: "var(--sky-card-bg)",
              borderColor: "var(--sky-card-border)",
            }}
            className="mt-6 scroll-mt-24 rounded-[18px] border p-4 text-[#0B172A] shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:mt-10 sm:rounded-[24px] sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12 lg:items-start">
              <div className="min-w-0 lg:col-span-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[18px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#0B172A] sm:text-[32px]">
                    Hỗ trợ trực tuyến
                  </h2>
                  <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1] lg:hidden">
                    Phản hồi 24h
                  </span>
                </div>
                <p className="mt-1 max-w-[460px] text-[12px] leading-[1.5] text-[#334155] sm:mt-3 sm:text-[14.5px] sm:leading-[1.7]">
                  <span className="sm:hidden">
                    Tiếp nhận góp ý, khôi phục gói Pro &amp; yêu cầu quyền riêng tư cho {project.title}.
                  </span>
                  <span className="hidden sm:inline">
                    Trang hỗ trợ chính thức cho {project.title} trên Google Play và App Store. Tiếp nhận góp ý tính năng, hỗ trợ khôi phục gói Pro, báo cáo sự cố và yêu cầu quyền riêng tư. {FULOOK_SUPPORT.responseTimeVi}.
                  </span>
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-2.5 rounded-2xl border border-sky-950/[0.08] bg-slate-50/70 p-3 text-[12px] sm:mt-6 sm:gap-4 sm:p-4 sm:text-[13.5px]">
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-slate-500 sm:text-[12px]">
                      Nhà phát triển
                    </dt>
                    <dd className="mt-0.5 truncate font-semibold text-[#0B172A]">
                      {developerName}
                    </dd>
                  </div>

                  <div className="min-w-0 text-right sm:text-left">
                    <dt className="text-[11px] font-medium text-slate-500 sm:text-[12px]">
                      Ứng dụng
                    </dt>
                    <dd className="mt-0.5 truncate font-semibold text-[#0B172A]">
                      {project.title}
                    </dd>
                  </div>
                </dl>

                {(privacyEnabled || termsEnabled) && (
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                    {privacyEnabled && (
                      <Link
                        href={privacyPath}
                        className="inline-flex h-8.5 items-center justify-center gap-1 rounded-full border border-sky-950/12 bg-white px-2 text-[11.5px] font-semibold whitespace-nowrap text-[#0369A1] transition-colors hover:border-[#0284C7]/45 hover:bg-sky-50 sm:h-10 sm:gap-1.5 sm:px-4 sm:text-[13px]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                        <span className="sm:hidden">Quyền riêng tư</span>
                        <span className="hidden sm:inline">Chính sách quyền riêng tư</span>
                      </Link>
                    )}
                    {termsEnabled && (
                      <Link
                        href={termsPath}
                        className="inline-flex h-8.5 items-center justify-center gap-1 rounded-full border border-sky-950/12 bg-white px-2 text-[11.5px] font-semibold whitespace-nowrap text-[#0B172A] transition-colors hover:border-[#0284C7]/45 hover:bg-sky-50 sm:h-10 sm:gap-1.5 sm:px-4 sm:text-[13px]"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#0369A1] sm:h-4 sm:w-4" />
                        <span>Điều khoản sử dụng</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>

              <div className="min-w-0 border-t border-sky-950/[0.08] pt-4 sm:pt-7 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-9">
                {supportSubmitted ? (
                  <div
                    role="status"
                    className="space-y-3 rounded-2xl border border-emerald-500/20 bg-emerald-50/60 p-4 sm:space-y-4 sm:p-5"
                  >
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <h3 className="text-[15.5px] font-semibold text-[#0B172A] sm:text-[18px]">
                          Đã gửi yêu cầu hỗ trợ
                        </h3>
                        <p className="mt-1 text-[12.5px] leading-[1.6] text-[#334155] sm:text-[14px] sm:leading-[1.65]">
                          Cảm ơn bạn đã liên hệ về{" "}
                          <strong className="text-[#0B172A]">{project.title}</strong>. Đội ngũ {developerName} sẽ kiểm tra và phản hồi qua kênh bạn đã điền trong 24 giờ làm việc.
                        </p>
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={handleResetSupportForm}
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-sky-950/15 bg-white px-4 text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:bg-sky-50 sm:h-10 sm:px-5 sm:text-[13.5px]"
                      >
                        Gửi yêu cầu mới
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSupportSubmit}
                    noValidate
                    className="space-y-3 sm:space-y-4"
                  >
                    <div>
                      <div className="text-[12px] font-medium text-slate-600 sm:text-[13px]">
                        Chủ đề hỗ trợ
                      </div>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-2 sm:flex sm:flex-wrap sm:gap-2">
                        {SUPPORT_TOPICS.map((topic) => {
                          const active = supportTopic === topic;
                          return (
                            <button
                              key={topic}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSupportTopic(topic)}
                              className={cn(
                                "inline-flex h-8.5 w-full shrink-0 cursor-pointer items-center justify-center rounded-full border px-2 text-[11.5px] font-medium whitespace-nowrap transition-colors sm:h-9 sm:w-auto sm:px-3.5 sm:text-[13px]",
                                active
                                  ? "border-[#0B172A] bg-[#0B172A] text-white"
                                  : "border-sky-950/12 bg-white/85 text-[#0B172A] hover:border-[#0284C7]/45 hover:bg-sky-50",
                              )}
                            >
                              {topic}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
                      <div className="min-w-0">
                        <label
                          htmlFor={`${formId}-name`}
                          className="block text-[12px] font-medium text-slate-700 sm:text-[13px]"
                        >
                          Họ tên
                        </label>
                        <input
                          id={`${formId}-name`}
                          name="name"
                          type="text"
                          value={supportName}
                          onChange={(e) => {
                            setSupportName(e.target.value);
                            if (supportErrors.name) {
                              setSupportErrors((prev) => ({
                                ...prev,
                                name: undefined,
                              }));
                            }
                          }}
                          aria-invalid={Boolean(supportErrors.name)}
                          placeholder="Họ và tên của bạn"
                          className={cn(
                            "mt-1 h-10 w-full rounded-xl border bg-white/95 px-3 text-[16px] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none sm:mt-1.5 sm:h-11 sm:px-3.5 sm:text-[14px]",
                            supportErrors.name
                              ? "border-rose-500"
                              : "border-sky-950/14",
                          )}
                        />
                        {supportErrors.name && (
                          <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-rose-600 sm:mt-1.5 sm:text-[12.5px]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{supportErrors.name}</span>
                          </p>
                        )}
                      </div>

                      <div className="min-w-0">
                        <label
                          htmlFor={`${formId}-email`}
                          className="block text-[12px] font-medium text-slate-700 sm:text-[13px]"
                        >
                          Kênh nhận phản hồi
                        </label>
                        <input
                          id={`${formId}-email`}
                          name="email"
                          type="text"
                          value={supportEmailInput}
                          onChange={(e) => {
                            setSupportEmailInput(e.target.value);
                            if (supportErrors.email) {
                              setSupportErrors((prev) => ({
                                ...prev,
                                email: undefined,
                              }));
                            }
                          }}
                          aria-invalid={Boolean(supportErrors.email)}
                          placeholder="Email hoặc SĐT của bạn"
                          className={cn(
                            "mt-1 h-10 w-full rounded-xl border bg-white/95 px-3 text-[16px] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none sm:mt-1.5 sm:h-11 sm:px-3.5 sm:text-[14px]",
                            supportErrors.email
                              ? "border-rose-500"
                              : "border-sky-950/14",
                          )}
                        />
                        {supportErrors.email && (
                          <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-rose-600 sm:mt-1.5 sm:text-[12.5px]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{supportErrors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor={`${formId}-message`}
                        className="block text-[12px] font-medium text-slate-700 sm:text-[13px]"
                      >
                        Nội dung cần hỗ trợ
                      </label>
                      <textarea
                        id={`${formId}-message`}
                        name="message"
                        rows={2}
                        value={supportMessage}
                        onChange={(e) => {
                          setSupportMessage(e.target.value);
                          if (supportErrors.message) {
                            setSupportErrors((prev) => ({
                              ...prev,
                              message: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(supportErrors.message)}
                        placeholder="Mô tả ngắn vấn đề hoặc yêu cầu của bạn..."
                        className={cn(
                          "mt-1 w-full resize-y rounded-xl border bg-white/95 px-3 py-2 text-[16px] leading-[1.5] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none sm:mt-1.5 sm:px-3.5 sm:py-2.5 sm:text-[14px] sm:leading-[1.6]",
                          supportErrors.message
                            ? "border-rose-500"
                            : "border-sky-950/14",
                        )}
                      />
                      {supportErrors.message && (
                        <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-rose-600 sm:mt-1.5 sm:text-[12.5px]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{supportErrors.message}</span>
                        </p>
                      )}
                    </div>

                    {supportServerError && (
                      <p
                        role="alert"
                        className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-700"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{supportServerError}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5 sm:gap-3 sm:pt-1">
                      <span className="hidden text-[13px] text-slate-500 sm:inline">
                        {FULOOK_SUPPORT.responseTimeVi}
                      </span>
                      <button
                        type="submit"
                        disabled={supportSubmitting}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0B172A] px-5 text-[13px] font-medium text-white shadow-[0_10px_24px_rgba(11,23,42,0.16)] transition-colors hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:w-auto sm:gap-2 sm:px-6 sm:text-[14px]"
                      >
                        <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <span>
                          {supportSubmitting ? "Đang gửi..." : "Gửi yêu cầu hỗ trợ"}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>
          {extraSection}
        </div>
      </main>

      <ProductFooter
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        termsPath={termsPath}
        faqHref={joinBaseHash(basePath, "faq")}
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={landing?.appVersion || "1.0.0"}
      />
    </div>
  );
}
