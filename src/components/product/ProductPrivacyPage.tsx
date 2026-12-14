"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ExternalLink, FileText } from "lucide-react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  PERMISSION_CATALOG,
  SDK_CATALOG,
  getProjectLandingPath,
  getProjectPrivacyPath,
  getProjectTermsPath,
} from "@/lib/project-landing";
import { ProductFooter, ProductHeader } from "@/components/product/ProductChrome";

export interface DynamicPrivacyProps {
  project: ShowcaseProject;
  developerName: string;
  contactEmail: string;
  location: string;
}

const TOC_ITEMS = [
  { id: "muc-1", label: "1. Thông tin chung & Phạm vi" },
  { id: "muc-2", label: "2. Lưu trữ & Xử lý dữ liệu" },
  { id: "muc-3", label: "3. Quyền truy cập thiết bị" },
  { id: "muc-4", label: "4. Dịch vụ bên thứ ba" },
  { id: "muc-5", label: "5. Google Play Data Safety" },
  { id: "muc-6", label: "6. Xóa dữ liệu & Trẻ em" },
  { id: "muc-7", label: "7. Liên hệ" },
  { id: "english-policy", label: "English Summary" },
] as const;

export function ProductPrivacyPage({
  project,
  developerName,
  contactEmail,
  location,
}: DynamicPrivacyProps) {
  const basePath = getProjectLandingPath(project) ?? `/p/${project.id}`;
  const privacyPath = getProjectPrivacyPath(project);
  const termsPath = getProjectTermsPath(project);
  const privacyEnabled = project.landing?.privacyEnabled !== false;
  const termsEnabled = project.landing?.termsEnabled !== false;
  const version = project.landing?.appVersion || "1.0.0";

  const activePermKeys = new Set(
    project.landing?.permissions ?? [
      "camera",
      "microphone",
      "location",
      "photos",
      "internet",
    ],
  );
  const activeSdkKeys = new Set(
    project.landing?.sdks ?? ["admob", "play_billing"],
  );

  const permissions = PERMISSION_CATALOG.filter((p) =>
    activePermKeys.has(p.key),
  );
  const sdks = SDK_CATALOG.filter((s) => activeSdkKeys.has(s.key));

  const [expandedPerms, setExpandedPerms] = useState<Record<string, boolean>>({});
  const [expandedSdks, setExpandedSdks] = useState<Record<string, boolean>>({});

  const togglePerm = (key: string) => {
    setExpandedPerms((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSdk = (key: string) => {
    setExpandedSdks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="relative overflow-x-clip bg-transparent text-[#0B172A]">
      <ProductHeader
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        termsPath={termsPath}
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={version}
      />

      <main className="relative z-10 pt-24 pb-12 sm:pt-28 lg:pt-32 lg:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-[clamp(16px,4vw,64px)]">
          {/* Open-sky Editorial Header matching "/" sections */}
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link
                href={basePath}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Quay lại {project.title}</span>
              </Link>
              {termsEnabled && (
                <Link
                  href={termsPath}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-semibold text-[#0369A1] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Điều khoản sử dụng</span>
                </Link>
              )}
            </div>

            <h1 className="mt-3 text-[clamp(26px,4.2vw,52px)] leading-[1.08] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_20px_rgba(255,255,255,0.75)]">
              Chính sách Quyền riêng tư — {project.title}
            </h1>

            <p className="mt-3.5 text-[clamp(14.5px,1.5vw,16px)] leading-relaxed font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)]">
              Privacy Policy for <strong>{project.title}</strong> (Android &amp; iOS) · Phiên bản {version} · Hiệu lực 12/12/2026 · {developerName}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 items-start gap-7 lg:mt-10 lg:grid-cols-12">
            {/* Single Responsive TOC: Swipeable Pills (< lg) & Sticky Sidebar (lg+) */}
            <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-3 print:hidden">
              <nav
                data-surface="content"
                aria-label="Mục lục Chính sách Quyền riêng tư"
                className="lg:rounded-[24px] lg:border lg:border-[var(--sky-card-border)] lg:bg-[var(--sky-card-bg)] lg:p-5 lg:shadow-[0_14px_38px_rgba(12,74,110,0.09)]"
              >
                <div className="hidden text-[13px] font-semibold text-slate-500 lg:block">
                  Mục lục
                </div>
                <ul className="flex snap-x gap-2 overflow-x-auto pb-2 no-scrollbar lg:mt-3.5 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
                  {TOC_ITEMS.map((item) => (
                    <li key={item.id} className="shrink-0 snap-start lg:shrink">
                      <a
                        href={`#${item.id}`}
                        className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--sky-card-border)] bg-[var(--sky-card-bg)] px-4 text-[13.5px] font-medium text-[#142642] shadow-[0_6px_18px_rgba(12,74,110,0.06)] transition-colors hover:text-[#0369A1] lg:block lg:min-h-0 lg:rounded-lg lg:border-0 lg:bg-transparent lg:px-2.5 lg:py-1.5 lg:text-[13px] lg:text-[#334155] lg:shadow-none lg:hover:bg-sky-50/90 lg:hover:text-[#0369A1]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            {/* Clean Sky-Matched Legal Surface Card (same radius/surface tokens as "/") */}
            <article
              data-surface="content"
              style={{
                backgroundColor: "var(--sky-card-bg)",
                borderColor: "var(--sky-card-border)",
              }}
              className="min-w-0 rounded-[24px] border p-5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-7 md:p-8 lg:col-span-9 lg:p-11"
            >
              <div className="max-w-[74ch] space-y-10 text-[15px] leading-[1.78] text-[#334155]">
                <section id="muc-1" className="scroll-mt-24">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    1. Thông tin chung &amp; Phạm vi áp dụng
                  </h2>
                  <p className="mt-3">
                    Chính sách Quyền riêng tư này mô tả cách{" "}
                    <strong className="text-[#0B172A]">{developerName}</strong> (&ldquo;chúng tôi&rdquo;,
                    &ldquo;Nhà phát triển&rdquo;) xử lý thông tin khi bạn tải xuống và sử
                    dụng ứng dụng di động{" "}
                    <strong className="text-[#0B172A]">{project.title}</strong> trên Google Play
                    (CH Play), App Store và các nền tảng được hỗ trợ.
                  </p>
                  <p className="mt-2.5">
                    Tài liệu tuân thủ Chính sách Dữ liệu Người dùng Google Play (User Data
                    Policy &amp; Data Safety),{" "}
                    <strong className="text-[#0B172A]">Nghị định 13/2023/NĐ-CP</strong> của Việt Nam về Bảo vệ Dữ
                    liệu Cá nhân, <strong className="text-[#0B172A]">GDPR</strong>,{" "}
                    <strong className="text-[#0B172A]">CCPA/CPRA</strong> và{" "}
                    <strong className="text-[#0B172A]">COPPA</strong>.
                  </p>
                </section>

                <section id="muc-2" className="scroll-mt-24">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    2. Nguyên tắc lưu trữ cục bộ &amp; Dữ liệu xử lý
                  </h2>
                  <p className="mt-3">
                    <strong className="text-[#0B172A]">{project.title}</strong> hoạt động theo nguyên tắc lưu trữ cục
                    bộ trên thiết bị của người dùng. Ảnh, video, tài liệu, cấu hình cá
                    nhân và lịch sử thao tác do bạn tạo ra được lưu trực tiếp trong bộ nhớ
                    máy, không tự động tải lên máy chủ bên ngoài và chỉ được chia sẻ ra
                    ngoài khi chính bạn chủ động thao tác chia sẻ. Chúng tôi không bán, cho
                    thuê hay trao đổi dữ liệu cá nhân của người dùng.
                  </p>
                </section>

                <section id="muc-3" className="scroll-mt-24">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    3. Giải trình Quyền truy cập Android &amp; Thiết bị
                  </h2>
                  <p className="mt-2.5">
                    Ứng dụng chỉ yêu cầu các quyền sau tại thời điểm bạn sử dụng tính năng
                    tương ứng. Bạn có thể thu hồi quyền bất cứ lúc nào trong phần{" "}
                    <em>Cài đặt → Ứng dụng → {project.title} → Quyền</em>.
                  </p>

                  {permissions.length > 0 ? (
                    <>
                      {/* Tablet & Desktop structured table */}
                      <div className="mt-4 hidden overflow-x-auto border-y border-sky-950/[0.10] md:block">
                        <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
                          <thead>
                            <tr className="border-b border-sky-950/[0.10] text-[13px] font-semibold text-slate-500">
                              <th className="py-3 pr-4">Quyền hệ thống</th>
                              <th className="px-4 py-3">Mục đích sử dụng</th>
                              <th className="py-3 pl-4">Chia sẻ bên thứ ba</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-sky-950/[0.08]">
                            {permissions.map((row) => (
                              <tr key={row.key} className="align-top">
                                <td className="py-3.5 pr-4">
                                  <div className="font-semibold text-[#0B172A]">
                                    {row.category}
                                  </div>
                                  <code className="mt-1 block break-all font-mono text-[11.5px] text-[#0369A1]">
                                    {row.permission}
                                  </code>
                                </td>
                                <td className="px-4 py-3.5 leading-[1.6] text-[#334155]">
                                  {row.purposeVi}
                                </td>
                                <td className="py-3.5 pl-4 leading-[1.55] text-slate-600">
                                  {row.sharedWithThirdParty}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Horizontal Swipe Carousel */}
                      <div className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 no-scrollbar md:hidden">
                        {permissions.map((row) => {
                          const isExpanded = Boolean(expandedPerms[row.key]);
                          return (
                            <div
                              key={row.key}
                              className="flex w-[85vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-[20px] border border-sky-950/10 bg-white/75 p-4"
                            >
                              <div>
                                <div className="text-[15px] font-semibold text-[#0B172A]">
                                  {row.category}
                                </div>
                                <code className="mt-1 block break-all font-mono text-[11.5px] text-[#0369A1]">
                                  {row.permission}
                                </code>
                                <p
                                  className={
                                    isExpanded
                                      ? "mt-2.5 text-[13.5px] leading-[1.6] text-[#334155]"
                                      : "mt-2.5 line-clamp-3 text-[13.5px] leading-[1.6] text-[#334155]"
                                  }
                                >
                                  {row.purposeVi}
                                </p>
                                {isExpanded && (
                                  <p className="mt-2 border-t border-sky-950/[0.08] pt-2 text-[13px] leading-[1.55] text-slate-600">
                                    <strong className="text-[#0B172A]">
                                      Chia sẻ bên thứ ba:
                                    </strong>{" "}
                                    {row.sharedWithThirdParty}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() => togglePerm(row.key)}
                                className="mt-2 inline-flex min-h-[44px] items-center gap-1 text-[13px] font-semibold text-[#0369A1]"
                              >
                                <span>{isExpanded ? "Thu gọn" : "Xem thêm"}</span>
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-200 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="mt-3 text-[14px] text-slate-600">
                      Ứng dụng không yêu cầu quyền nhạy cảm đặc biệt nào trên thiết bị.
                    </p>
                  )}
                </section>

                <section id="muc-4" className="scroll-mt-24">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    4. Dịch vụ &amp; SDK bên thứ ba
                  </h2>
                  {sdks.length > 0 ? (
                    <>
                      {/* Tablet & Desktop SDK dossier */}
                      <div className="mt-4 hidden divide-y divide-sky-950/[0.08] border-y border-sky-950/[0.10] md:block">
                        {sdks.map((sdk) => (
                          <div key={sdk.key} className="py-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div>
                                <h3 className="inline text-[15.5px] font-semibold text-[#0B172A]">
                                  {sdk.name}
                                </h3>
                                <span className="ml-2 text-[13px] text-slate-500">
                                  {sdk.packageName}
                                </span>
                              </div>
                              <span className="text-[13px] font-medium text-[#0369A1]">
                                {sdk.scope}
                              </span>
                            </div>
                            <p className="mt-2 text-[14px] leading-[1.65] text-[#334155]">
                              <strong className="text-[#0B172A]">Dữ liệu liên quan:</strong>{" "}
                              {sdk.dataProcessedVi}
                            </p>
                            <p className="mt-1 text-[13.5px] leading-[1.6] text-slate-600">
                              <strong className="text-[#0B172A]">Quyền kiểm soát:</strong>{" "}
                              {sdk.optOutVi}
                            </p>
                            <a
                              href={sdk.policyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex min-h-[44px] items-center gap-1 text-[13px] font-semibold text-[#0369A1] hover:underline"
                            >
                              <span>{sdk.policyLabel}</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        ))}
                      </div>

                      {/* Mobile Horizontal Swipe Carousel */}
                      <div className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 no-scrollbar md:hidden">
                        {sdks.map((sdk) => {
                          const isExpanded = Boolean(expandedSdks[sdk.key]);
                          return (
                            <div
                              key={sdk.key}
                              className="flex w-[85vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-[20px] border border-sky-950/10 bg-white/75 p-4"
                            >
                              <div>
                                <h3 className="text-[15.5px] font-semibold text-[#0B172A]">
                                  {sdk.name}
                                </h3>
                                <div className="mt-0.5 text-[12.5px] font-medium text-[#0369A1]">
                                  {sdk.scope}
                                </div>
                                <p
                                  className={
                                    isExpanded
                                      ? "mt-2.5 text-[13.5px] leading-[1.6] text-[#334155]"
                                      : "mt-2.5 line-clamp-3 text-[13.5px] leading-[1.6] text-[#334155]"
                                  }
                                >
                                  <strong className="text-[#0B172A]">
                                    Dữ liệu liên quan:
                                  </strong>{" "}
                                  {sdk.dataProcessedVi}
                                </p>
                                {isExpanded && (
                                  <p className="mt-2 border-t border-sky-950/[0.08] pt-2 text-[13px] leading-[1.55] text-slate-600">
                                    <strong className="text-[#0B172A]">
                                      Quyền kiểm soát:
                                    </strong>{" "}
                                    {sdk.optOutVi}
                                  </p>
                                )}
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                <button
                                  type="button"
                                  aria-expanded={isExpanded}
                                  onClick={() => toggleSdk(sdk.key)}
                                  className="inline-flex min-h-[44px] items-center gap-1 text-[13px] font-semibold text-[#0369A1]"
                                >
                                  <span>{isExpanded ? "Thu gọn" : "Xem thêm"}</span>
                                  <ChevronDown
                                    className={`h-4 w-4 transition-transform duration-200 ${
                                      isExpanded ? "rotate-180" : ""
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>
                                <a
                                  href={sdk.policyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[44px] items-center gap-1 text-[12.5px] font-semibold text-[#0369A1] hover:underline"
                                >
                                  <span>Chính sách</span>
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="mt-3 text-[14px] text-slate-600">
                      Ứng dụng không tích hợp SDK quảng cáo hay phân tích theo dõi của bên
                      thứ ba.
                    </p>
                  )}
                </section>

                <section id="muc-5" className="scroll-mt-24">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    5. Tóm tắt Khai báo An toàn Dữ liệu (Google Play Data Safety)
                  </h2>
                  <p className="mt-2.5">
                    Toàn bộ kết nối mạng (nếu có) đều được mã hóa bằng{" "}
                    <strong className="text-[#0B172A]">HTTPS/TLS</strong>. Nhà phát triển không thu thập tên, email, số
                    điện thoại hay ảnh cá nhân của người dùng lên máy chủ riêng. Dữ liệu
                    quảng cáo/thanh toán (nếu bật trên phiên bản miễn phí/trả phí) được xử
                    lý trực tiếp bởi Google AdMob và Google Play Billing theo chính sách của
                    Google.
                  </p>
                </section>

                <section id="muc-6" className="scroll-mt-24">
                  <div id="data-deletion">
                    <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                      6. Hướng dẫn Xóa dữ liệu &amp; Quyền riêng tư trẻ em (COPPA)
                    </h2>
                    <p className="mt-3">
                      <strong className="text-[#0B172A]">Cách xóa 100% dữ liệu của {project.title}:</strong> Vào{" "}
                      <em>
                        Cài đặt thiết bị → Ứng dụng → {project.title} → Bộ nhớ → Xóa dữ liệu
                      </em>{" "}
                      hoặc gỡ cài đặt ứng dụng. Để đặt lại mã quảng cáo, vào{" "}
                      <em>Cài đặt Android → Google → Quảng cáo</em>. Nếu cần hỗ trợ xóa dữ
                      liệu hoặc câu hỏi bảo mật, liên hệ{" "}
                      <a
                        href={`mailto:${contactEmail}`}
                        className="font-semibold text-[#0369A1] underline underline-offset-2"
                      >
                        {contactEmail}
                      </a>
                      .
                    </p>
                    <p className="mt-2.5">
                      <strong className="text-[#0B172A]">Quyền riêng tư của trẻ em:</strong> {project.title} không hướng
                      tới trẻ em dưới 13 tuổi và không cố ý thu thập dữ liệu cá nhân từ trẻ
                      em.
                    </p>
                  </div>
                </section>

                <section id="muc-7" className="scroll-mt-24">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    7. Liên hệ Nhà phát triển
                  </h2>
                  <dl className="mt-3 grid grid-cols-1 gap-y-2.5 border-t border-sky-950/[0.10] pt-4 text-[14px] md:grid-cols-2 md:gap-x-8">
                    <div>
                      <dt className="inline text-slate-500">Đơn vị phát triển: </dt>
                      <dd className="inline font-semibold text-[#0B172A]">{developerName}</dd>
                    </div>
                    <div>
                      <dt className="inline text-slate-500">Ứng dụng: </dt>
                      <dd className="inline font-semibold text-[#0B172A]">{project.title}</dd>
                    </div>
                    <div>
                      <dt className="inline text-slate-500">Email: </dt>
                      <dd className="inline">
                        <a
                          href={`mailto:${contactEmail}`}
                          className="inline-flex min-h-[44px] items-center break-all font-semibold text-[#0369A1] hover:underline md:min-h-0"
                        >
                          {contactEmail}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="inline text-slate-500">Địa chỉ: </dt>
                      <dd className="inline font-medium text-[#0B172A]">{location}</dd>
                    </div>
                    {termsEnabled && (
                      <div className="md:col-span-2">
                        <dt className="inline text-slate-500">Điều khoản sử dụng: </dt>
                        <dd className="inline">
                          <Link
                            href={termsPath}
                            className="inline-flex min-h-[44px] items-center font-semibold text-[#0369A1] hover:underline md:min-h-0"
                          >
                            Điều khoản Sử dụng — {project.title}
                          </Link>
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div
                    id="english-policy"
                    className="mt-10 scroll-mt-24 border-t border-sky-950/[0.10] pt-8"
                  >
                    <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#0B172A]">
                      Privacy Policy — {project.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.75] text-[#334155]">
                      <strong className="text-[#0B172A]">{project.title}</strong>, developed by{" "}
                      <strong className="text-[#0B172A]">{developerName}</strong>, stores user-created media and
                      preferences locally on the device and does not sell personal data.
                      Permissions ({permissions.map((p) => p.permission).join(", ") || "standard network"})
                      are requested strictly when using corresponding features.
                      {sdks.length > 0 && (
                        <>
                          {" "}
                          Third-party services used include{" "}
                          {sdks.map((s) => s.name).join(", ")}, operating under their
                          respective privacy policies over HTTPS/TLS encryption.
                        </>
                      )}{" "}
                      Users may delete all local app data anytime via device settings or
                      uninstallation. This app is not directed at children under 13.
                      Contact:{" "}
                      <a
                        href={`mailto:${contactEmail}`}
                        className="font-semibold text-[#0369A1] underline underline-offset-2"
                      >
                        {contactEmail}
                      </a>
                      .
                    </p>
                  </div>
                </section>
              </div>
            </article>
          </div>
        </div>
      </main>

      <ProductFooter
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        termsPath={termsPath}
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={version}
      />
    </div>
  );
}
