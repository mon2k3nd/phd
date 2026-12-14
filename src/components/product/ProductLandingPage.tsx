"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileText,
  Mail,
  Send,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  FULOOK_FAQS,
  FULOOK_SUPPORT,
  type FulookFaqItem,
} from "@/data/fulook-data";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  getProjectLandingPath,
  getProjectPrivacyPath,
  getProjectTermsPath,
} from "@/lib/project-landing";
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
  supportEmail: string,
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
      answer: `Bạn có thể xóa dữ liệu cục bộ trong cài đặt thiết bị hoặc gửi email trực tiếp tới ${supportEmail} để được đội ngũ hỗ trợ phản hồi trong 24 giờ làm việc.`,
    },
  ];
}

export function ProductLandingPage({
  project,
  developerName = "PHD Developer",
  supportEmail,
}: {
  project: ShowcaseProject;
  developerName?: string;
  supportEmail?: string;
}) {
  const landing = project.landing;
  const basePath = getProjectLandingPath(project) ?? `/p/${project.id}`;
  const privacyPath = getProjectPrivacyPath(project);
  const termsPath = getProjectTermsPath(project);
  const privacyEnabled = landing?.privacyEnabled !== false;
  const termsEnabled = landing?.termsEnabled !== false;
  const resolvedSupportEmail =
    supportEmail?.trim() ||
    landing?.supportEmail?.trim() ||
    FULOOK_SUPPORT.email;

  const isFulook =
    project.id === "fulook-app" || landing?.slug === "fulook";
  const faqs = isFulook
    ? FULOOK_FAQS
    : buildFallbackFaqs(project, resolvedSupportEmail);

  const formId = useId();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroExpanded, setHeroExpanded] = useState(false);
  const [expandedHighlights, setExpandedHighlights] = useState<
    Record<number, boolean>
  >({});
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqs[0]?.id ?? null,
  );
  const [supportTopic, setSupportTopic] = useState<string>(SUPPORT_TOPICS[0]);
  const [supportName, setSupportName] = useState("");
  const [supportEmailInput, setSupportEmailInput] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportErrors, setSupportErrors] = useState<SupportFormErrors>({});
  const [supportSubmitted, setSupportSubmitted] = useState(false);
  const [submittedMailtoUrl, setSubmittedMailtoUrl] = useState("");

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

  const qrValue =
    playStoreUrl ||
    appStoreUrl ||
    liveUrl ||
    (typeof window !== "undefined"
      ? `${window.location.origin}${basePath}#tai-app`
      : basePath);

  const handleCopySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText(resolvedSupportEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSupportSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: SupportFormErrors = {};
    const cleanName = supportName.trim();
    const cleanEmail = supportEmailInput.trim();
    const cleanMessage = supportMessage.trim();

    if (!cleanName) {
      nextErrors.name = "Vui lòng nhập họ tên của bạn.";
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = "Vui lòng nhập email hợp lệ để nhận phản hồi.";
    }

    if (!cleanMessage || cleanMessage.length < 8) {
      nextErrors.message = "Vui lòng nhập nội dung cần hỗ trợ (tối thiểu 8 ký tự).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setSupportErrors(nextErrors);
      setSupportSubmitted(false);
      return;
    }

    const subject = `[${project.title}] ${supportTopic} — ${cleanName}`;
    const body = [
      `Ứng dụng: ${project.title}`,
      `Chủ đề: ${supportTopic}`,
      `Họ tên: ${cleanName}`,
      `Email nhận phản hồi: ${cleanEmail}`,
      "",
      "Nội dung cần hỗ trợ:",
      cleanMessage,
    ].join("\n");

    const mailtoUrl = `mailto:${resolvedSupportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSupportErrors({});
    setSubmittedMailtoUrl(mailtoUrl);
    setSupportSubmitted(true);
    window.location.href = mailtoUrl;
  };

  const handleResetSupportForm = () => {
    setSupportName("");
    setSupportEmailInput("");
    setSupportMessage("");
    setSupportErrors({});
    setSupportSubmitted(false);
    setSubmittedMailtoUrl("");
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
        faqHref={`${basePath}#faq`}
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={landing?.appVersion || "1.0.0"}
      />

      <main className="relative z-10 pt-24 pb-16 sm:pt-32 lg:pt-36 lg:pb-20">
        <div className="mx-auto w-full max-w-[1440px] px-[clamp(16px,4vw,64px)]">
          {/* HERO */}
          <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex items-center gap-3.5">
                {project.appIcon && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={project.appIcon}
                    alt={project.title}
                    className="h-12 w-12 object-contain drop-shadow-[0_6px_14px_rgba(12,74,110,0.18)]"
                  />
                )}
                <span className="text-[20px] font-semibold tracking-[-0.025em] text-[#0B172A] [text-shadow:0_1px_12px_rgba(255,255,255,0.85)]">
                  {project.title}
                </span>
              </div>

              <h1 className="mt-5 text-[clamp(28px,4.8vw,60px)] leading-[1.06] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.7)] sm:mt-6">
                {heroTitle}
              </h1>

              <p className="mt-4 max-w-[560px] text-[15.5px] leading-[1.68] text-[#142642] [text-shadow:0_1px_16px_rgba(255,255,255,0.8)] sm:mt-5 sm:text-[17px]">
                {heroSubtitle}
              </p>

              {project.summary && project.summary !== heroSubtitle && (
                <div className="md:hidden">
                  {heroExpanded && (
                    <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#1E293B]">
                      {project.summary}
                    </p>
                  )}
                  <button
                    type="button"
                    aria-expanded={heroExpanded}
                    onClick={() => setHeroExpanded((prev) => !prev)}
                    className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center text-[13.5px] font-semibold text-[#0369A1] hover:underline"
                  >
                    {heroExpanded ? "Thu gọn" : "Xem thêm"}
                  </button>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                {playStoreUrl ? (
                  <a
                    href={playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B172A] px-6 py-2.5 text-[14px] font-medium text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#0284C7] sm:w-auto"
                  >
                    <ArrowDownToLine className="h-4 w-4" />
                    <span>Google Play (CH Play)</span>
                  </a>
                ) : !appStoreUrl ? (
                  <a
                    href="#tai-app"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B172A] px-6 py-2.5 text-[14px] font-medium text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#0284C7] sm:w-auto"
                  >
                    <ArrowDownToLine className="h-4 w-4" />
                    <span>
                      {liveUrl ? "Mở ứng dụng / Tải về" : "Tải & Trải nghiệm"}
                    </span>
                  </a>
                ) : null}

                {appStoreUrl && (
                  <a
                    href={appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-medium transition-[background-color,transform] duration-200 hover:-translate-y-0.5 sm:w-auto",
                      playStoreUrl
                        ? "border border-sky-950/15 bg-white/88 text-[#0B172A] shadow-[0_6px_20px_rgba(12,74,110,0.08)] hover:bg-white"
                        : "bg-[#0B172A] text-white shadow-[0_10px_28px_rgba(11,23,42,0.18)] hover:bg-[#0284C7]",
                    )}
                  >
                    <Smartphone
                      className={cn(
                        "h-4 w-4",
                        playStoreUrl ? "text-[#0284C7]" : "text-white",
                      )}
                    />
                    <span>App Store (iOS)</span>
                  </a>
                )}

                {privacyEnabled && (
                  <Link
                    href={privacyPath}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 px-2 text-[13.5px] font-semibold text-[#0B172A]/85 transition-colors hover:text-[#0284C7] sm:w-auto sm:justify-start"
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
                <div className="relative w-full max-w-[240px] rounded-[38px] border-[7px] border-[#1F242C] bg-[#1F242C] p-1 shadow-[0_24px_48px_-12px_rgba(7,18,38,0.34)] sm:max-w-[300px] sm:rounded-[44px] sm:border-[8px] md:shadow-[0_38px_80px_-14px_rgba(7,18,38,0.44),0_12px_28px_rgba(7,18,38,0.20)]">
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
                            className="h-20 w-20 object-contain drop-shadow-[0_6px_14px_rgba(12,74,110,0.22)]"
                          />
                        )}
                        <div className="mt-4 text-[18px] font-bold">
                          {project.title}
                        </div>
                        <div className="mt-1 text-[12px] text-slate-300">
                          {project.tagline}
                        </div>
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
                        <div className="text-[20px] font-bold">
                          {project.title}
                        </div>
                        <div className="mt-1 text-[13px] text-slate-300">
                          {project.tagline}
                        </div>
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
            className="mt-16 scroll-mt-24 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 no-scrollbar md:mt-24 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:pb-0 lg:grid-cols-3 lg:gap-6"
          >
            {highlights.slice(0, 3).map((item, idx) => {
              const isExpanded = Boolean(expandedHighlights[idx]);
              return (
                <div
                  key={`${item.title}-${idx}`}
                  style={{
                    backgroundColor: "var(--sky-card-bg)",
                    borderColor: "var(--sky-card-border)",
                  }}
                  className="w-[85vw] max-w-[330px] shrink-0 snap-center rounded-[24px] border p-6 shadow-[0_14px_38px_rgba(12,74,110,0.09)] md:w-auto md:max-w-none md:p-7"
                >
                  <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    {item.title}
                  </h2>
                  <p
                    className={cn(
                      "mt-2.5 text-[14.5px] leading-[1.68] text-[#334155]",
                      !isExpanded && "line-clamp-2 md:line-clamp-none",
                    )}
                  >
                    {item.desc}
                  </p>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedHighlights((prev) => ({
                        ...prev,
                        [idx]: !prev[idx],
                      }))
                    }
                    className="mt-1.5 inline-flex min-h-[44px] cursor-pointer items-center text-[13px] font-semibold text-[#0369A1] hover:underline md:hidden"
                  >
                    {isExpanded ? "Thu gọn" : "Xem thêm"}
                  </button>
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
            className="mt-10 scroll-mt-24 rounded-[24px] border p-6 text-[#0B172A] shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-8 lg:p-10"
          >
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="w-full min-w-0 max-w-[640px]">
                <h2 className="text-[clamp(24px,3.2vw,34px)] leading-[1.14] font-semibold tracking-[-0.03em] text-[#0B172A]">
                  Quét mã QR để tải {project.title} trên điện thoại
                </h2>
                <p className="mt-3 text-[15px] leading-[1.68] text-[#334155]">
                  Hướng camera điện thoại vào mã QR bên cạnh để mở nhanh liên kết cài đặt trên Android &amp; iOS hoặc trải nghiệm trực tiếp.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {playStoreUrl && (
                    <a
                      href={playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B172A] px-6 py-2.5 text-[14px] font-medium text-white shadow-[0_10px_24px_rgba(11,23,42,0.16)] transition-colors hover:bg-[#0284C7] sm:w-auto"
                    >
                      <Smartphone className="h-4 w-4" />
                      <span>Google Play (CH Play)</span>
                    </a>
                  )}

                  {appStoreUrl && (
                    <a
                      href={appStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-sky-950/15 bg-white px-5 py-2.5 text-[14px] font-medium text-[#0B172A] transition-colors hover:border-[#0284C7]/45 hover:bg-sky-50 sm:w-auto"
                    >
                      <Smartphone className="h-4 w-4 text-[#0284C7]" />
                      <span>App Store (iOS)</span>
                    </a>
                  )}
                </div>

                {(privacyEnabled || termsEnabled) && (
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] font-semibold">
                    {privacyEnabled && (
                      <Link
                        href={privacyPath}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[#0369A1] hover:underline"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Chính sách quyền riêng tư</span>
                      </Link>
                    )}
                    {termsEnabled && (
                      <Link
                        href={termsPath}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[#0369A1] hover:underline"
                      >
                        <FileText className="h-4 w-4" />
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
          <section id="faq" className="mt-16 scroll-mt-24">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="min-w-0 lg:col-span-4">
                <h2 className="text-[clamp(24px,3.2vw,34px)] leading-[1.14] font-semibold tracking-[-0.03em] text-[#0B172A] [text-shadow:0_2px_18px_rgba(255,255,255,0.75)]">
                  Câu hỏi thường gặp
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.68] text-[#142642] [text-shadow:0_1px_12px_rgba(255,255,255,0.75)]">
                  Thông tin minh bạch về hoạt động ngoại tuyến, bảo mật dữ liệu trên thiết bị, quảng cáo bản miễn phí và quyền lợi gói Pro.
                </p>
                <a
                  href="#ho-tro"
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-semibold text-[#0369A1] [text-shadow:0_1px_12px_rgba(255,255,255,0.8)] hover:underline"
                >
                  <span>Liên hệ hỗ trợ trực tiếp</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div
                data-surface="content"
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                }}
                className="min-w-0 rounded-[24px] border px-5 py-2.5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:px-7 lg:col-span-8"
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
                      className={cn("py-3 sm:py-4", idx > 0 && "border-t")}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenFaqId(isOpen ? null : faq.id)
                        }
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 py-1 text-left text-[15px] font-semibold tracking-[-0.015em] text-[#0B172A] transition-opacity hover:opacity-80 sm:text-[15.5px]"
                      >
                        <span>{faq.question}</span>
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
                          className="mt-2 pr-4 pb-1 text-[14px] leading-[1.7] text-[#334155]"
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

          {/* SECTION 5: Support & Developer Info + Support Request Form */}
          <section
            id="ho-tro"
            data-surface="content"
            style={{
              backgroundColor: "var(--sky-card-bg)",
              borderColor: "var(--sky-card-border)",
            }}
            className="mt-10 scroll-mt-24 rounded-[24px] border p-6 text-[#0B172A] shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="min-w-0 lg:col-span-5">
                <h2 className="text-[clamp(24px,3.2vw,34px)] leading-[1.15] font-semibold tracking-[-0.03em] text-[#0B172A]">
                  Hỗ trợ &amp; Thông tin liên hệ
                </h2>
                <p className="mt-3 max-w-[460px] text-[14.5px] leading-[1.7] text-[#334155]">
                  Trang hỗ trợ chính thức cho {project.title} trên Google Play và App Store. Tiếp nhận góp ý tính năng, hỗ trợ khôi phục gói Pro, báo cáo sự cố và yêu cầu quyền riêng tư. {FULOOK_SUPPORT.responseTimeVi}.
                </p>

                <dl className="mt-6 space-y-4 border-t border-sky-950/[0.08] pt-5 text-[14px]">
                  <div>
                    <dt className="text-[13px] font-medium text-slate-500">
                      Nhà phát triển
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0B172A]">
                      {developerName} · {project.title}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[13px] font-medium text-slate-500">
                      Email hỗ trợ
                    </dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-2.5">
                      <a
                        href={`mailto:${resolvedSupportEmail}`}
                        className="inline-flex min-h-[44px] max-w-full items-center gap-1.5 break-all text-[15px] font-semibold text-[#0369A1] hover:underline"
                      >
                        <Mail className="h-4 w-4 shrink-0" />
                        <span>{resolvedSupportEmail}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopySupportEmail}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-sky-950/12 bg-sky-50/80 px-4 text-[12.5px] font-semibold text-[#0B172A] transition-colors hover:bg-sky-100 md:min-h-[36px] md:px-3"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Đã sao chép email</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#0369A1]" />
                            <span>Sao chép email</span>
                          </>
                        )}
                      </button>
                    </dd>
                  </div>
                </dl>

                {(privacyEnabled || termsEnabled) && (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {privacyEnabled && (
                      <Link
                        href={privacyPath}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-sky-950/12 bg-white px-4 text-[13px] font-semibold text-[#0369A1] transition-colors hover:border-[#0284C7]/45 hover:bg-sky-50"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Chính sách quyền riêng tư</span>
                      </Link>
                    )}
                    {termsEnabled && (
                      <Link
                        href={termsPath}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-sky-950/12 bg-white px-4 text-[13px] font-semibold text-[#0B172A] transition-colors hover:border-[#0284C7]/45 hover:bg-sky-50"
                      >
                        <FileText className="h-4 w-4 text-[#0369A1]" />
                        <span>Điều khoản sử dụng</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>

              <div className="min-w-0 border-t border-sky-950/[0.08] pt-7 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-9">
                {supportSubmitted ? (
                  <div
                    role="status"
                    className="space-y-4 py-2"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <h3 className="text-[18px] font-semibold text-[#0B172A]">
                          Đã chuẩn bị yêu cầu hỗ trợ
                        </h3>
                        <p className="mt-1 text-[14px] leading-[1.65] text-[#334155]">
                          Nội dung đã được điền sẵn để gửi tới{" "}
                          <strong className="text-[#0B172A]">
                            {resolvedSupportEmail}
                          </strong>
                          . Nếu trình duyệt chưa tự mở ứng dụng thư, bạn có thể nhấn nút bên dưới.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                      <a
                        href={submittedMailtoUrl || `mailto:${resolvedSupportEmail}`}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B172A] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#0284C7] sm:w-auto"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Mở ứng dụng Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleResetSupportForm}
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border border-sky-950/15 bg-white px-5 text-[13.5px] font-semibold text-[#0B172A] transition-colors hover:bg-sky-50 sm:w-auto"
                      >
                        Gửi yêu cầu mới
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSupportSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    <div>
                      <div className="text-[13px] font-medium text-slate-600">
                        Chủ đề hỗ trợ
                      </div>
                      <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
                        {SUPPORT_TOPICS.map((topic) => {
                          const active = supportTopic === topic;
                          return (
                            <button
                              key={topic}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSupportTopic(topic)}
                              className={cn(
                                "inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-full border px-4 text-[13px] font-medium transition-colors md:min-h-[38px] md:px-3.5",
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

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label
                          htmlFor={`${formId}-name`}
                          className="block text-[13px] font-medium text-slate-700"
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
                          placeholder="Nguyễn Văn A"
                          className={cn(
                            "mt-1.5 min-h-[44px] w-full rounded-xl border bg-white/95 px-3.5 text-[14px] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none",
                            supportErrors.name
                              ? "border-rose-500"
                              : "border-sky-950/14",
                          )}
                        />
                        {supportErrors.name && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-rose-600">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{supportErrors.name}</span>
                          </p>
                        )}
                      </div>

                      <div className="min-w-0">
                        <label
                          htmlFor={`${formId}-email`}
                          className="block text-[13px] font-medium text-slate-700"
                        >
                          Email nhận phản hồi
                        </label>
                        <input
                          id={`${formId}-email`}
                          name="email"
                          type="email"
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
                          placeholder="ban@email.com"
                          className={cn(
                            "mt-1.5 min-h-[44px] w-full rounded-xl border bg-white/95 px-3.5 text-[14px] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none",
                            supportErrors.email
                              ? "border-rose-500"
                              : "border-sky-950/14",
                          )}
                        />
                        {supportErrors.email && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-rose-600">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{supportErrors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor={`${formId}-message`}
                        className="block text-[13px] font-medium text-slate-700"
                      >
                        Nội dung cần hỗ trợ
                      </label>
                      <textarea
                        id={`${formId}-message`}
                        name="message"
                        rows={3}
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
                        placeholder="Mô tả vấn đề bạn gặp phải hoặc yêu cầu cần hỗ trợ..."
                        className={cn(
                          "mt-1.5 w-full resize-y rounded-xl border bg-white/95 px-3.5 py-2.5 text-[14px] leading-[1.6] text-[#0B172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none",
                          supportErrors.message
                            ? "border-rose-500"
                            : "border-sky-950/14",
                        )}
                      />
                      {supportErrors.message && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{supportErrors.message}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                      <span className="text-[13px] text-slate-500">
                        {FULOOK_SUPPORT.responseTimeVi}
                      </span>
                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B172A] px-6 text-[14px] font-medium text-white shadow-[0_10px_24px_rgba(11,23,42,0.16)] transition-colors hover:bg-[#0284C7] sm:w-auto"
                      >
                        <Send className="h-4 w-4" />
                        <span>Gửi yêu cầu hỗ trợ</span>
                      </button>
                    </div>
                  </form>
                )}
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
        termsPath={termsPath}
        faqHref={`${basePath}#faq`}
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={landing?.appVersion || "1.0.0"}
      />
    </div>
  );
}
