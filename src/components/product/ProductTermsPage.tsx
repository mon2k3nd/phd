"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  LifeBuoy,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  FULOOK_SUPPORT,
  FULOOK_TERMS_SECTIONS,
  type FulookTermsSection,
} from "@/data/fulook-data";
import {
  getProjectLandingPath,
  getProjectPrivacyPath,
  getProjectTermsPath,
} from "@/lib/project-landing";
import { ProductFooter, ProductHeader } from "@/components/product/ProductChrome";

export interface ProductTermsProps {
  project: ShowcaseProject;
  developerName: string;
  contactEmail: string;
  location: string;
}

function buildFallbackTermsSections(
  project: ShowcaseProject,
  developerName: string,
  privacyPath: string,
  termsPath: string,
  supportHref: string,
  contactEmail: string,
): FulookTermsSection[] {
  const hasAds = project.landing?.sdks?.includes("admob") ?? false;
  const hasBilling = project.landing?.sdks?.includes("play_billing") ?? false;

  return [
    {
      id: "acceptance-scope",
      titleVi: "1. Chấp nhận điều khoản & Phạm vi áp dụng",
      titleEn: "1. Acceptance of Terms & Scope",
      paragraphsVi: [
        `Khi tải xuống, cài đặt hoặc sử dụng ứng dụng di động ${project.title} (trên Android và iOS) do ${developerName} phát triển, bạn xác nhận đã đọc, hiểu và đồng ý tuân thủ các Điều khoản Sử dụng này cùng Chính sách Quyền riêng tư tại ${privacyPath}.`,
        `Nếu bạn không đồng ý với bất kỳ điều khoản nào, vui lòng ngừng sử dụng và gỡ cài đặt ${project.title} khỏi thiết bị của mình.`,
      ],
      paragraphsEn: [
        `By downloading, installing, or using ${project.title} (for Android and iOS) developed by ${developerName}, you agree to these Terms of Use and our Privacy Policy at ${privacyPath}.`,
        `If you do not agree with any part of these terms, please discontinue use and uninstall ${project.title} from your device.`,
      ],
    },
    {
      id: "ownership-local-storage",
      titleVi: "2. Quyền sở hữu nội dung & Lưu trữ cục bộ",
      titleEn: "2. Content Ownership & Local Storage",
      paragraphsVi: [
        `Bạn giữ toàn bộ quyền sở hữu hợp pháp đối với nội dung, tài liệu và tệp phương tiện do bạn tạo ra khi sử dụng ${project.title}. ${developerName} không tuyên bố quyền sở hữu đối với dữ liệu của bạn.`,
        `Dữ liệu ứng dụng được ưu tiên xử lý và lưu trữ cục bộ trên thiết bị. Bạn tự chịu trách nhiệm sao lưu các tệp quan trọng trước khi xóa bộ nhớ ứng dụng hoặc gỡ cài đặt.`,
      ],
      paragraphsEn: [
        `You retain full ownership of all content, documents, and media you create using ${project.title}. ${developerName} claims no ownership rights over your user-generated data.`,
        `App data is primarily processed and stored locally on your device. You are responsible for backing up important files before clearing app data or uninstalling.`,
      ],
    },
    {
      id: "usage-limitations",
      titleVi: "3. Quy định sử dụng hợp lệ & Giới hạn kỹ thuật",
      titleEn: "3. Acceptable Use & Technical Limitations",
      paragraphsVi: [
        `Bạn cam kết sử dụng ${project.title} đúng mục đích hợp pháp, không sao chép, dịch ngược mã nguồn hoặc can thiệp trái phép vào hệ thống vận hành của ứng dụng.`,
        `Độ chính xác của các tính năng phụ thuộc phần cứng (camera, định vị GPS, cảm biến hoặc kết nối mạng) có thể thay đổi tùy theo thiết bị và điều kiện môi trường thực tế.`,
      ],
      paragraphsEn: [
        `You agree to use ${project.title} only for lawful purposes and not to reverse-engineer, redistribute, or tamper with the application's operation.`,
        `The accuracy of hardware-dependent features (such as camera, GPS, sensors, or network lookups) may vary depending on device capabilities and real-world conditions.`,
      ],
    },
    {
      id: "monetization-billing",
      titleVi: "4. Phiên bản miễn phí, Quảng cáo & Thanh toán trong ứng dụng",
      titleEn: "4. Free Tier, Advertising & In-App Purchases",
      paragraphsVi: [
        hasAds
          ? `${project.title} có thể hiển thị quảng cáo từ mạng đối tác ở phiên bản miễn phí và cung cấp tùy chọn nâng cấp trả phí để tắt quảng cáo hoặc mở khóa tính năng nâng cao.`
          : `${project.title} cung cấp các tính năng cốt lõi theo cấu hình phát hành chính thức trên Google Play và Apple App Store.`,
        hasBilling
          ? "Mọi giao dịch mua gói trả phí, gia hạn tự động, hủy gói hoặc yêu cầu hoàn tiền đều do Google Play Billing hoặc Apple App Store In-App Purchase xử lý độc lập theo chính sách của cửa hàng tương ứng."
          : "Nếu ứng dụng phát hành gói mở rộng trả phí trong tương lai, mọi thanh toán và hoàn tiền sẽ được xử lý qua hệ thống thanh toán chính thức của Google Play hoặc Apple App Store.",
      ],
      paragraphsEn: [
        hasAds
          ? `${project.title} may display advertisements in its free tier and offer paid upgrades to remove ads or unlock additional features.`
          : `${project.title} provides its core features as published on Google Play and the Apple App Store.`,
        hasBilling
          ? "All in-app purchases, auto-renewals, cancellations, and refund requests are processed directly by Google Play Billing or Apple App Store In-App Purchase under their respective store policies."
          : "Any paid upgrades offered on Google Play or the Apple App Store are processed exclusively through each store's official billing system.",
      ],
    },
    {
      id: "third-party-liability",
      titleVi: "5. Dịch vụ bên thứ ba & Giới hạn trách nhiệm",
      titleEn: "5. Third-Party Services & Limitation of Liability",
      paragraphsVi: [
        `${project.title} có thể kết nối tới dịch vụ bản đồ, dữ liệu thời tiết, quảng cáo hoặc thanh toán của bên thứ ba khi bạn sử dụng tính năng tương ứng; các dịch vụ đó tuân theo điều khoản riêng của nhà cung cấp.`,
        `Trong phạm vi tối đa pháp luật cho phép, ứng dụng được cung cấp theo nguyên trạng ('AS IS'). ${developerName} không chịu trách nhiệm đối với thiệt hại gián tiếp hoặc mất mát dữ liệu cục bộ do sự cố thiết bị hoặc gián đoạn dịch vụ bên thứ ba.`,
      ],
      paragraphsEn: [
        `${project.title} may interact with third-party services for maps, weather, advertising, or billing when relevant features are used, each governed by its own provider terms.`,
        `To the maximum extent permitted by applicable law, ${project.title} is provided 'AS IS'. ${developerName} shall not be liable for indirect damages, local device data loss, or third-party service interruptions.`,
      ],
    },
    {
      id: "modifications-contact",
      titleVi: "6. Sửa đổi điều khoản & Liên hệ hỗ trợ",
      titleEn: "6. Modifications & Support Contact",
      paragraphsVi: [
        `${developerName} có thể cập nhật Điều khoản Sử dụng này theo lộ trình phát triển sản phẩm hoặc yêu cầu từ Google Play, Apple App Store và pháp luật hiện hành. Phiên bản cập nhật có hiệu lực khi đăng tải tại ${termsPath}.`,
        `Mọi thắc mắc hoặc yêu cầu hỗ trợ kỹ thuật xin liên hệ ${contactEmail} hoặc trang hỗ trợ ${supportHref}, ${FULOOK_SUPPORT.responseTimeVi.toLowerCase()}.`,
      ],
      paragraphsEn: [
        `${developerName} may update these Terms of Use to reflect product updates, Google Play / Apple App Store requirements, or legal changes. Updates take effect when published at ${termsPath}.`,
        `For questions or technical support, please contact ${contactEmail} or visit ${supportHref} (${FULOOK_SUPPORT.responseTimeEn}).`,
      ],
    },
  ];
}

export function ProductTermsPage({
  project,
  developerName,
  contactEmail,
  location,
}: ProductTermsProps) {
  const basePath = getProjectLandingPath(project) ?? `/p/${project.id}`;
  const privacyPath = getProjectPrivacyPath(project);
  const termsPath = getProjectTermsPath(project);
  const supportHref = `${basePath}#ho-tro`;
  const version = project.landing?.appVersion || "1.0.0";
  const resolvedEmail =
    contactEmail || project.landing?.supportEmail || FULOOK_SUPPORT.email;

  const isFulook =
    project.id === "fulook-app" || project.landing?.slug === "fulook";
  const sections: FulookTermsSection[] = isFulook
    ? FULOOK_TERMS_SECTIONS
    : buildFallbackTermsSections(
        project,
        developerName,
        privacyPath,
        termsPath,
        supportHref,
        resolvedEmail,
      );

  const tocItems = [
    ...sections.map((section) => ({
      id: section.id,
      label: section.titleVi,
    })),
    { id: "lien-he-ho-tro", label: "Liên hệ & Hỗ trợ" },
    { id: "english-terms", label: "English Summary" },
  ];

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});
  const [englishExpanded, setEnglishExpanded] = useState(false);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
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
        showTermsLink={true}
        developerName={developerName}
        version={version}
      />

      <main className="relative z-10 pt-24 pb-12 sm:pt-28 lg:pt-32 lg:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-[clamp(16px,4vw,64px)]">
          {/* Open-sky Editorial Header */}
          <div className="max-w-3xl">
            <Link
              href={basePath}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại {project.title}</span>
            </Link>

            <h1 className="mt-3 text-[clamp(26px,4.2vw,52px)] leading-[1.08] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_20px_rgba(255,255,255,0.75)]">
              Điều khoản Sử dụng — {project.title}
            </h1>

            <p className="mt-3.5 text-[clamp(14.5px,1.5vw,16px)] leading-relaxed font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)]">
              Terms of Use for <strong>{project.title}</strong> (Android &amp;
              iOS) · Phiên bản {version} · Hiệu lực 12/12/2026 ·{" "}
              {developerName}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 items-start gap-7 lg:mt-10 lg:grid-cols-12">
            {/* Single Responsive TOC: Swipeable Pills (< lg) & Sticky Sidebar (lg+) */}
            <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-3 print:hidden">
              <nav
                data-surface="content"
                aria-label="Mục lục Điều khoản Sử dụng"
                className="lg:rounded-[24px] lg:border lg:border-[var(--sky-card-border)] lg:bg-[var(--sky-card-bg)] lg:p-5 lg:shadow-[0_14px_38px_rgba(12,74,110,0.09)]"
              >
                <div className="hidden text-[13px] font-semibold text-slate-500 lg:block">
                  Mục lục
                </div>
                <ul className="flex snap-x gap-2 overflow-x-auto pb-2 no-scrollbar lg:mt-3.5 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
                  {tocItems.map((item) => (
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

            {/* Content Cards Column */}
            <div className="min-w-0 space-y-5 md:space-y-6 lg:col-span-9">
              {sections.map((section) => {
                const isExpanded = Boolean(expandedSections[section.id]);
                const hasMore = section.paragraphsVi.length > 1;
                return (
                  <section
                    key={section.id}
                    id={section.id}
                    data-surface="content"
                    style={{
                      backgroundColor: "var(--sky-card-bg)",
                      borderColor: "var(--sky-card-border)",
                    }}
                    className="scroll-mt-24 rounded-[24px] border p-5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-7 md:p-8 lg:p-9"
                  >
                    <div className="max-w-[74ch]">
                      <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                        {section.titleVi}
                      </h2>
                      <div className="mt-3 space-y-3 text-[15px] leading-[1.78] text-[#334155]">
                        {section.paragraphsVi[0] && (
                          <p className="break-words">
                            {section.paragraphsVi[0]}
                          </p>
                        )}
                        {hasMore && (
                          <div
                            className={
                              isExpanded
                                ? "space-y-3"
                                : "hidden space-y-3 md:block"
                            }
                          >
                            {section.paragraphsVi
                              .slice(1)
                              .map((paragraph, index) => (
                                <p key={index} className="break-words">
                                  {paragraph}
                                </p>
                              ))}
                          </div>
                        )}
                      </div>
                      {hasMore && (
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleSection(section.id)}
                          className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-semibold text-[#0369A1] md:hidden"
                        >
                          <span>{isExpanded ? "Thu gọn" : "Xem thêm"}</span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}

              {/* Support Contact Card */}
              <section
                id="lien-he-ho-tro"
                data-surface="content"
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                }}
                className="scroll-mt-24 rounded-[24px] border p-5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-7 md:p-8 min-[1025px]:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    Liên hệ &amp; Hỗ trợ Nhà phát triển
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.75] text-[#334155]">
                    Nếu bạn có câu hỏi về Điều khoản Sử dụng, hỗ trợ kỹ thuật
                    hoặc xác minh giao dịch của{" "}
                    <strong className="text-[#0B172A]">{project.title}</strong>,
                    vui lòng liên hệ trực tiếp với chúng tôi:
                  </p>

                  <dl className="mt-4 grid grid-cols-1 gap-y-2.5 border-t border-sky-950/[0.10] pt-4 text-[14px] md:grid-cols-2 md:gap-x-8">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Mail
                        className="h-4 w-4 shrink-0 text-[#0369A1]"
                        aria-hidden="true"
                      />
                      <dt className="text-slate-500">Email hỗ trợ:</dt>
                      <dd>
                        <a
                          href={`mailto:${resolvedEmail}`}
                          className="inline-flex min-h-[44px] items-center break-all font-semibold text-[#0369A1] hover:underline md:min-h-0"
                        >
                          {resolvedEmail}
                        </a>
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-[#0369A1]"
                        aria-hidden="true"
                      />
                      <dt className="text-slate-500">Địa chỉ:</dt>
                      <dd className="font-medium text-[#0B172A]">{location}</dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      href={privacyPath}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-sky-950/12 bg-white/85 px-4 py-2 text-[13.5px] font-semibold text-[#0369A1] transition-colors hover:bg-sky-50 hover:text-[#0284C7]"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Chính sách quyền riêng tư</span>
                    </Link>
                    <Link
                      href={supportHref}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-sky-950/12 bg-white/85 px-4 py-2 text-[13.5px] font-semibold text-[#0B172A] transition-colors hover:bg-sky-50 hover:text-[#0369A1]"
                    >
                      <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                      <span>Trung tâm hỗ trợ {project.title}</span>
                    </Link>
                  </div>
                </div>
              </section>

              {/* English Summary Card for App Store / Google Play Reviewers */}
              <section
                id="english-terms"
                data-surface="content"
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                }}
                className="scroll-mt-24 rounded-[24px] border p-5 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:p-7 md:p-8 min-[1025px]:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    Terms of Use — {project.title}
                  </h2>
                  <p className="mt-2 text-[14px] font-medium text-slate-600">
                    English Summary · Android &amp; iOS · Version {version} ·
                    Effective December 12, 2026 · {developerName}
                  </p>

                  <div className="mt-6 space-y-6 border-t border-sky-950/[0.10] pt-6 text-[14.5px] leading-[1.75] text-[#334155]">
                    {sections[0] && (
                      <div className="space-y-2">
                        <h3 className="text-[16px] font-semibold text-[#0B172A]">
                          {sections[0].titleEn}
                        </h3>
                        {sections[0].paragraphsEn.map((paragraph, index) => (
                          <p key={index} className="break-words">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}

                    {sections.length > 1 && (
                      <div
                        className={
                          englishExpanded
                            ? "space-y-6"
                            : "hidden space-y-6 md:block"
                        }
                      >
                        {sections.slice(1).map((section) => (
                          <div key={section.id} className="space-y-2">
                            <h3 className="text-[16px] font-semibold text-[#0B172A]">
                              {section.titleEn}
                            </h3>
                            {section.paragraphsEn.map((paragraph, index) => (
                              <p key={index} className="break-words">
                                {paragraph}
                              </p>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}

                    {sections.length > 1 && (
                      <button
                        type="button"
                        aria-expanded={englishExpanded}
                        onClick={() => setEnglishExpanded((prev) => !prev)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-semibold text-[#0369A1] md:hidden"
                      >
                        <span>
                          {englishExpanded ? "Thu gọn" : "Xem thêm"}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            englishExpanded ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    )}

                    <p className="border-t border-sky-950/[0.08] pt-4 text-[14px] text-slate-600">
                      Developer Contact:{" "}
                      <a
                        href={`mailto:${resolvedEmail}`}
                        className="break-all font-semibold text-[#0369A1] underline underline-offset-2"
                      >
                        {resolvedEmail}
                      </a>{" "}
                      · {location} ·{" "}
                      <Link
                        href={privacyPath}
                        className="font-semibold text-[#0369A1] underline underline-offset-2"
                      >
                        Privacy Policy
                      </Link>
                    </p>
                  </div>
                </div>
              </section>
            </div>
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
        showTermsLink={true}
        developerName={developerName}
        version={version}
      />
    </div>
  );
}
