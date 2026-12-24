"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, LifeBuoy, MapPin } from "lucide-react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  FULOOK_DATA_SAFETY_ROWS,
  FULOOK_META,
  FULOOK_PERMISSIONS,
  FULOOK_THIRD_PARTY_SDKS,
} from "@/data/fulook-data";
import {
  JOTLOOK_DATA_SAFETY_ROWS,
  JOTLOOK_META,
  JOTLOOK_PERMISSIONS,
  JOTLOOK_THIRD_PARTY_SDKS,
} from "@/data/jotlook-data";
import {
  PERMISSION_CATALOG,
  SDK_CATALOG,
  getProjectLandingPath,
  getProjectPrivacyPath,
  getProjectTermsPath,
} from "@/lib/project-landing";
import { ProductFooter, ProductHeader } from "@/components/product/ProductChrome";
import { useAppSubdomain } from "@/components/providers/AppSubdomainProvider";
import { joinBaseHash } from "@/lib/app-domains";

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
  location,
}: DynamicPrivacyProps) {
  const subdomain = useAppSubdomain();
  const isFulook =
    project.id === "fulook-app" || project.landing?.slug === "fulook";
  const isJotlook =
    project.id === "jotlook-app" || project.landing?.slug === "jotlook";
  const isActiveSubdomain = Boolean(
    subdomain &&
      ((subdomain.appId === "fulook" && isFulook) ||
        (subdomain.appId === "jotlook" && isJotlook) ||
        subdomain.appId === project.landing?.slug),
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
  const supportHref = joinBaseHash(basePath, "ho-tro");
  const privacyEnabled = project.landing?.privacyEnabled !== false;
  const termsEnabled = project.landing?.termsEnabled !== false;
  const version = project.landing?.appVersion || FULOOK_META.version;
  const effectiveDateVi = isJotlook
    ? JOTLOOK_META.effectiveDateVi
    : FULOOK_META.effectiveDateVi;
  const effectiveDateEn = isJotlook
    ? JOTLOOK_META.effectiveDateEn
    : FULOOK_META.effectiveDateEn;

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

  const customPermissions = isJotlook
    ? JOTLOOK_PERMISSIONS
    : isFulook
      ? FULOOK_PERMISSIONS
      : null;

  const permissions = customPermissions
    ? customPermissions.map((row) => ({
        key: row.permission,
        category: row.category,
        permission: row.permission,
        androidApi: row.androidApi,
        required: row.required,
        purposeVi: row.purposeVi,
        purposeEn: row.purposeEn,
        sharedWithThirdParty: row.sharedWithThirdParty,
      }))
    : PERMISSION_CATALOG.filter((p) => activePermKeys.has(p.key)).map((row) => ({
        key: row.key,
        category: row.category,
        permission: row.permission,
        androidApi: row.androidApi,
        required: "Cần khi dùng tính năng",
        purposeVi: row.purposeVi,
        purposeEn: row.purposeEn,
        sharedWithThirdParty: row.sharedWithThirdParty,
      }));

  const customSdks = isJotlook
    ? JOTLOOK_THIRD_PARTY_SDKS
    : isFulook
      ? FULOOK_THIRD_PARTY_SDKS
      : null;

  const sdks = customSdks
    ? customSdks.map((sdk) => ({
        key: sdk.name,
        name: sdk.name,
        packageName: sdk.packageName,
        scope: sdk.scope,
        dataProcessedVi: sdk.dataProcessedVi,
        dataProcessedEn: sdk.dataProcessedEn,
        optOutVi: sdk.optOutVi,
        policyUrl: sdk.policyUrl,
        policyLabel: sdk.policyLabel,
      }))
    : SDK_CATALOG.filter((s) => activeSdkKeys.has(s.key)).map((sdk) => ({
        key: sdk.key,
        name: sdk.name,
        packageName: sdk.packageName,
        scope: sdk.scope,
        dataProcessedVi: sdk.dataProcessedVi,
        dataProcessedEn: sdk.dataProcessedEn,
        optOutVi: sdk.optOutVi,
        policyUrl: sdk.policyUrl,
        policyLabel: sdk.policyLabel,
      }));

  const dataSafetyRows = isJotlook
    ? JOTLOOK_DATA_SAFETY_ROWS
    : isFulook
      ? FULOOK_DATA_SAFETY_ROWS
      : null;

  const cardStyle = {
    backgroundColor: "var(--sky-card-bg)",
    borderColor: "var(--sky-card-border)",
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

      <main className="relative z-10 pt-16 pb-10 sm:pt-28 lg:pt-32 lg:pb-16">
        <div className="mx-auto w-full max-w-[1560px] px-4 sm:px-10 lg:px-14 xl:px-16">
          {/* Open-sky Editorial Header matching /fulook/terms */}
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <Link
                href={basePath}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7] sm:text-[13.5px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>Quay lại {project.title}</span>
              </Link>
              {termsEnabled && (
                <Link
                  href={termsPath}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0369A1] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7] sm:text-[13.5px]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Điều khoản sử dụng</span>
                </Link>
              )}
            </div>

            <h1 className="mt-2.5 text-[22px] leading-[1.1] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_20px_rgba(255,255,255,0.75)] sm:mt-3.5 sm:text-5xl xl:text-[54px]">
              Chính sách Quyền riêng tư — {project.title}
            </h1>

            <p className="mt-2 text-[12px] leading-relaxed font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] sm:mt-3.5 sm:text-[15.5px]">
              Privacy Policy for <strong>{project.title}</strong> (Android &amp; iOS) · Phiên bản {version} · Hiệu lực {effectiveDateVi} · {developerName}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 items-start gap-4 sm:mt-8 sm:gap-7 lg:mt-10 lg:grid-cols-12">
            {/* Single Responsive TOC: Compact Pills (< lg) & Sticky Sidebar (lg+) */}
            <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-3 print:hidden">
              <nav
                data-surface="content"
                aria-label="Mục lục Chính sách Quyền riêng tư"
                className="lg:rounded-[24px] lg:border lg:border-[var(--sky-card-border)] lg:bg-[var(--sky-card-bg)] lg:p-5 lg:shadow-[0_14px_38px_rgba(12,74,110,0.09)]"
              >
                <div className="hidden text-[13px] font-semibold text-slate-500 lg:block">
                  Mục lục
                </div>
                <ul className="flex flex-wrap gap-1.5 lg:mt-3.5 lg:block lg:space-y-1.5">
                  {TOC_ITEMS.map((item) => (
                    <li key={item.id} className="shrink-0">
                      <a
                        href={`#${item.id}`}
                        className="inline-flex items-center rounded-full border border-[var(--sky-card-border)] bg-[var(--sky-card-bg)] px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-[#142642] shadow-xs transition-colors hover:text-[#0369A1] lg:block lg:rounded-lg lg:border-0 lg:bg-transparent lg:px-2.5 lg:py-1.5 lg:text-[13px] lg:whitespace-normal lg:text-[#334155] lg:shadow-none lg:hover:bg-sky-50/90 lg:hover:text-[#0369A1]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            {/* Modular Legal Cards Column matching /fulook/terms visual rhythm */}
            <article className="min-w-0 space-y-3 text-[12.5px] leading-[1.6] text-[#334155] sm:space-y-6 sm:text-[15px] sm:leading-[1.78] lg:col-span-9">
              {/* 1. Thông tin chung */}
              <section
                id="muc-1"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    1. Thông tin chung &amp; Phạm vi áp dụng
                  </h2>
                  <p className="mt-1.5 sm:mt-3">
                    Chính sách Quyền riêng tư này mô tả cách{" "}
                    <strong className="text-[#0B172A]">{developerName}</strong> (&ldquo;chúng tôi&rdquo;,
                    &ldquo;Nhà phát triển&rdquo;) xử lý thông tin khi bạn tải xuống và sử
                    dụng ứng dụng di động{" "}
                    <strong className="text-[#0B172A]">{project.title}</strong> trên Google Play
                    (CH Play), Apple App Store và các nền tảng được hỗ trợ.
                  </p>
                  <p className="mt-2.5">
                    Tài liệu tuân thủ Chính sách Dữ liệu Người dùng Google Play (User Data
                    Policy &amp; Data Safety),{" "}
                    <strong className="text-[#0B172A]">Nghị định 13/2023/NĐ-CP</strong> của Việt Nam về Bảo vệ Dữ
                    liệu Cá nhân, <strong className="text-[#0B172A]">GDPR</strong>,{" "}
                    <strong className="text-[#0B172A]">CCPA/CPRA</strong> và{" "}
                    <strong className="text-[#0B172A]">COPPA</strong>.
                  </p>
                </div>
              </section>

              {/* 2. Nguyên tắc lưu trữ cục bộ */}
              <section
                id="muc-2"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    2. Nguyên tắc lưu trữ cục bộ &amp; Dữ liệu xử lý
                  </h2>
                  <p className="mt-1.5 sm:mt-3">
                    <strong className="text-[#0B172A]">{project.title}</strong> hoạt động theo nguyên tắc lưu trữ cục
                    bộ trên thiết bị của người dùng. Ảnh, video, tài liệu PDF, cấu hình cá
                    nhân và ghi chú hiện trường do bạn tạo ra được lưu trực tiếp trong bộ nhớ
                    máy, không tự động tải lên máy chủ riêng của nhà phát triển và chỉ được chia sẻ ra
                    ngoài khi chính bạn chủ động thao tác chia sẻ. Chúng tôi không bán, cho
                    thuê hay trao đổi dữ liệu cá nhân của người dùng.
                  </p>
                </div>
              </section>

              {/* 3. Quyền truy cập thiết bị */}
              <section
                id="muc-3"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                  3. Giải trình Quyền truy cập Android &amp; Thiết bị
                </h2>
                <p className="mt-1.5 max-w-[74ch] sm:mt-2.5">
                  Ứng dụng chỉ yêu cầu các quyền sau tại thời điểm bạn sử dụng tính năng
                  tương ứng. Bạn có thể thu hồi quyền bất cứ lúc nào trong phần{" "}
                  <em>Cài đặt → Ứng dụng → {project.title} → Quyền</em>.
                </p>

                {permissions.length > 0 ? (
                  <>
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
                                <span className="mt-1 inline-block text-[11.5px] text-slate-500">
                                  {row.androidApi} · {row.required}
                                </span>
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

                    <div className="mt-3 divide-y divide-sky-950/[0.08] border-y border-sky-950/[0.10] md:hidden">
                      {permissions.map((row) => (
                        <div key={row.key} className="py-2.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                            <span className="text-[12.5px] font-semibold text-[#0B172A]">
                              {row.category}
                            </span>
                            <code className="break-all font-mono text-[10.5px] text-[#0369A1]">
                              {row.permission}
                            </code>
                          </div>
                          <p className="mt-1 text-[12px] leading-[1.5] text-[#334155]">
                            {row.purposeVi}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-slate-500">
                            Chia sẻ: {row.sharedWithThirdParty}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-[14px] text-slate-600">
                    Ứng dụng không yêu cầu quyền nhạy cảm đặc biệt nào trên thiết bị.
                  </p>
                )}
              </section>

              {/* 4. Dịch vụ & SDK bên thứ ba */}
              <section
                id="muc-4"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                  4. Dịch vụ &amp; SDK bên thứ ba
                </h2>
                {sdks.length > 0 ? (
                  <div className="mt-2.5 divide-y divide-sky-950/[0.08] border-y border-sky-950/[0.10] sm:mt-4">
                    {sdks.map((sdk) => (
                      <div key={sdk.key} className="py-2.5 sm:py-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-1.5 sm:gap-2">
                          <div>
                            <h3 className="inline text-[13px] font-semibold text-[#0B172A] sm:text-[15.5px]">
                              {sdk.name}
                            </h3>
                            <span className="ml-1.5 text-[11.5px] text-slate-500 sm:ml-2 sm:text-[13px]">
                              {sdk.packageName}
                            </span>
                          </div>
                          <span className="text-[11.5px] font-medium text-[#0369A1] sm:text-[13px]">
                            {sdk.scope}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] leading-[1.5] text-[#334155] sm:mt-2 sm:text-[14px] sm:leading-[1.65]">
                          <strong className="text-[#0B172A]">Dữ liệu liên quan:</strong>{" "}
                          {sdk.dataProcessedVi}
                        </p>
                        <p className="mt-1 text-[11.5px] leading-[1.5] text-slate-600 sm:text-[13.5px] sm:leading-[1.6]">
                          <strong className="text-[#0B172A]">Quyền kiểm soát:</strong>{" "}
                          {sdk.optOutVi}
                        </p>
                        <a
                          href={sdk.policyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0369A1] hover:underline sm:mt-2 sm:text-[13px]"
                        >
                          <span>{sdk.policyLabel}</span>
                          <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-[14px] text-slate-600">
                    Ứng dụng không tích hợp SDK quảng cáo hay phân tích theo dõi của bên
                    thứ ba.
                  </p>
                )}
              </section>

              {/* 5. Google Play Data Safety */}
              <section
                id="muc-5"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                  5. Tóm tắt Khai báo An toàn Dữ liệu (Google Play Data Safety)
                </h2>
                <p className="mt-1.5 max-w-[74ch] sm:mt-2.5">
                  Toàn bộ kết nối mạng (nếu có) đều được mã hóa bằng{" "}
                  <strong className="text-[#0B172A]">HTTPS/TLS</strong>. Nhà phát triển không thu thập tên, email, số
                  điện thoại hay ảnh cá nhân của người dùng lên máy chủ riêng.{" "}
                  {isJotlook ? (
                    <>
                      {project.title} hoạt động 100% offline-first,{" "}
                      <strong className="text-[#0B172A]">không tích hợp quảng cáo hay SDK theo dõi</strong> và bảo vệ sao lưu bằng chuẩn{" "}
                      <strong className="text-[#0B172A]">AES-GCM-256</strong>.
                    </>
                  ) : (
                    "Dữ liệu quảng cáo và thanh toán (khi dùng bản miễn phí hoặc nâng cấp gói trả phí) được xử lý trực tiếp bởi Google AdMob và Google Play Billing / App Store theo chính sách bảo mật của từng nền tảng."
                  )}
                </p>

                {dataSafetyRows && (
                  <>
                    <div className="mt-4 hidden overflow-x-auto border-y border-sky-950/[0.10] md:block">
                      <table className="w-full min-w-[620px] border-collapse text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-sky-950/[0.10] text-[12.5px] font-semibold text-slate-500">
                            <th className="py-3 pr-4">Loại dữ liệu</th>
                            <th className="px-4 py-3">Thu thập / Chia sẻ</th>
                            <th className="px-4 py-3">Mục đích</th>
                            <th className="py-3 pl-4">Lưu trữ &amp; Bảo mật</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-950/[0.08]">
                          {dataSafetyRows.map((row) => (
                            <tr key={row.dataTypeEn} className="align-top">
                              <td className="py-3 pr-4">
                                <div className="font-semibold text-[#0B172A]">
                                  {row.dataTypeVi}
                                </div>
                                <div className="mt-0.5 text-[11.5px] text-slate-500">
                                  {row.dataTypeEn}
                                </div>
                              </td>
                              <td className="px-4 py-3 leading-[1.55] text-[#334155]">
                                <div className="font-medium text-[#0369A1]">
                                  {row.collected}
                                </div>
                                <div className="mt-0.5 text-[12px] text-slate-600">
                                  {row.shared}
                                </div>
                              </td>
                              <td className="px-4 py-3 leading-[1.55] text-[#334155]">
                                {row.purposeVi}
                              </td>
                              <td className="py-3 pl-4 leading-[1.55] text-slate-600">
                                {row.ephemeralOrLocal}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-3 divide-y divide-sky-950/[0.08] border-y border-sky-950/[0.10] md:hidden">
                      {dataSafetyRows.map((row) => (
                        <div key={row.dataTypeEn} className="py-2.5">
                          <div className="text-[12.5px] font-semibold text-[#0B172A]">
                            {row.dataTypeVi}
                          </div>
                          <div className="mt-0.5 text-[11.5px] font-medium text-[#0369A1]">
                            {row.collected} · {row.shared}
                          </div>
                          <p className="mt-1 text-[12px] text-[#334155]">
                            {row.purposeVi} ({row.ephemeralOrLocal})
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </section>

              {/* 6. Xóa dữ liệu & Trẻ em */}
              <section
                id="muc-6"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div id="data-deletion" className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    6. Hướng dẫn Xóa dữ liệu &amp; Quyền riêng tư trẻ em (COPPA)
                  </h2>
                  <p className="mt-1.5 sm:mt-3">
                    <strong className="text-[#0B172A]">Cách xóa 100% dữ liệu của {project.title}:</strong>{" "}
                    {isJotlook ? (
                      <>
                        Bạn có thể xóa từng kỷ niệm (vào thùng rác 30 ngày), dọn bộ nhớ tạm hoặc dùng mục{" "}
                        <em>Xóa toàn bộ dữ liệu</em> trực tiếp trong Cài đặt của Jotlook, hoặc gỡ cài đặt ứng dụng.
                      </>
                    ) : (
                      <>
                        Vào{" "}
                        <em>
                          Cài đặt thiết bị → Ứng dụng → {project.title} → Bộ nhớ → Xóa dữ liệu
                        </em>{" "}
                        hoặc gỡ cài đặt ứng dụng. Để đặt lại mã quảng cáo, vào{" "}
                        <em>Cài đặt Android → Google → Quảng cáo</em> (hoặc Quyền riêng tư &amp; Theo dõi trên iOS).
                      </>
                    )}{" "}
                    Nếu cần hỗ trợ xóa dữ liệu hoặc câu hỏi bảo mật, hãy gửi yêu cầu trực tiếp qua{" "}
                    <Link
                      href={supportHref}
                      className="inline-block whitespace-nowrap font-semibold text-[#0369A1] underline underline-offset-2"
                    >
                      Trung tâm hỗ trợ {project.title}
                    </Link>
                    .
                  </p>
                  <p className="mt-2.5">
                    <strong className="text-[#0B172A]">Quyền riêng tư của trẻ em:</strong> {project.title} không hướng
                    tới trẻ em dưới 13 tuổi và không cố ý thu thập dữ liệu cá nhân từ trẻ
                    em. Nếu phụ huynh phát hiện trẻ em đã gửi thông tin liên hệ qua biểu mẫu hỗ trợ, vui lòng thông báo để chúng tôi xóa ngay lập tức.
                  </p>
                </div>
              </section>

              {/* 7. Liên hệ Nhà phát triển */}
              <section
                id="muc-7"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    7. Liên hệ Nhà phát triển
                  </h2>
                  <dl className="mt-3 grid grid-cols-1 gap-y-2 border-t border-sky-950/[0.10] pt-3.5 text-[12.5px] sm:pt-4 sm:text-[14px] md:grid-cols-2 md:gap-x-8 md:gap-y-2.5">
                    <div>
                      <dt className="inline text-slate-500">Đơn vị phát triển: </dt>
                      <dd className="inline font-semibold text-[#0B172A]">{developerName}</dd>
                    </div>
                    <div>
                      <dt className="inline text-slate-500">Ứng dụng: </dt>
                      <dd className="inline font-semibold text-[#0B172A]">{project.title}</dd>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <LifeBuoy className="h-3.5 w-3.5 shrink-0 text-[#0369A1] sm:h-4 sm:w-4" aria-hidden="true" />
                      <dt className="text-slate-500">Hỗ trợ trực tuyến:</dt>
                      <dd>
                        <Link
                          href={supportHref}
                          className="inline-flex min-h-[36px] items-center whitespace-nowrap font-semibold text-[#0369A1] hover:underline md:min-h-0"
                        >
                          Trung tâm hỗ trợ {project.title}
                        </Link>
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0369A1] sm:h-4 sm:w-4" aria-hidden="true" />
                      <dt className="text-slate-500">Địa chỉ:</dt>
                      <dd className="font-medium text-[#0B172A]">{location}</dd>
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
                </div>
              </section>

              {/* English Summary Card for App Store / Google Play Reviewers */}
              <section
                id="english-policy"
                data-surface="content"
                style={cardStyle}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    Privacy Policy — {project.title}
                  </h2>
                  <p className="mt-1 text-[12px] font-medium text-slate-600 sm:mt-2 sm:text-[14px]">
                    English Summary · Android &amp; iOS · Version {version} ·
                    Effective {effectiveDateEn} · {developerName}
                  </p>

                  <div className="mt-4 space-y-4 border-t border-sky-950/[0.10] pt-4 text-[12.5px] leading-[1.6] text-[#334155] sm:mt-6 sm:space-y-5 sm:pt-6 sm:text-[14.5px] sm:leading-[1.75]">
                    <div>
                      <h3 className="text-[13.5px] font-semibold text-[#0B172A] sm:text-[16px]">
                        1. Overview &amp; Local-First Processing
                      </h3>
                      <p className="mt-1">
                        <strong>{project.title}</strong>, developed by <strong>{developerName}</strong>, is built with a local-first architecture. Photos, videos, PDF scans, project notes, and custom logos are processed and stored directly on your device and are never uploaded to developer servers or sold to third parties.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-[13.5px] font-semibold text-[#0B172A] sm:text-[16px]">
                        2. App Permissions &amp; Purposes
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                        {permissions.map((perm) => (
                          <li key={perm.key}>
                            <code className="font-mono text-[12px] text-[#0369A1]">
                              {perm.permission}
                            </code>{" "}
                            — {perm.purposeEn}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-[13.5px] font-semibold text-[#0B172A] sm:text-[16px]">
                        3. Third-Party Services &amp; Data Safety
                      </h3>
                      <p className="mt-1">
                        All network communications (when active) are encrypted in transit via HTTPS/TLS.
                        {sdks.length > 0 && (
                          <>
                            {" "}
                            Integrated services include{" "}
                            {sdks.map((s) => s.name).join(", ")}, each governed by its respective privacy policy:
                          </>
                        )}
                      </p>
                      {sdks.length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                          {sdks.map((sdk) => (
                            <li key={sdk.key}>
                              <strong>{sdk.name}:</strong> {sdk.dataProcessedEn}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <h3 className="text-[13.5px] font-semibold text-[#0B172A] sm:text-[16px]">
                        4. Data Deletion &amp; Children&apos;s Privacy (COPPA)
                      </h3>
                      <p className="mt-1">
                        Because media and settings reside locally on your device, you can delete all app data at any time through device storage settings or by uninstalling {project.title}. The app is not directed at children under 13 and does not knowingly collect personal information from children.
                      </p>
                    </div>

                    <p className="border-t border-sky-950/[0.08] pt-4 text-[14px] text-slate-600">
                      Developer Support:{" "}
                      <Link
                        href={supportHref}
                        className="inline-block whitespace-nowrap font-semibold text-[#0369A1] underline underline-offset-2"
                      >
                        {project.title} Support Portal
                      </Link>{" "}
                      · {location}
                      {termsEnabled && (
                        <>
                          {" "}
                          ·{" "}
                          <Link
                            href={termsPath}
                            className="font-semibold text-[#0369A1] underline underline-offset-2"
                          >
                            Terms of Use
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </section>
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
