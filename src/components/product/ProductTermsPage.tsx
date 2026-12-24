"use client";

import Link from "next/link";
import {
  ArrowLeft,
  LifeBuoy,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  FULOOK_META,
  FULOOK_SUPPORT,
  FULOOK_TERMS_SECTIONS,
  type FulookTermsSection,
} from "@/data/fulook-data";
import { JOTLOOK_META, JOTLOOK_TERMS_SECTIONS } from "@/data/jotlook-data";
import {
  getProjectLandingPath,
  getProjectPrivacyPath,
  getProjectTermsPath,
} from "@/lib/project-landing";
import { useAppSubdomain } from "@/components/providers/AppSubdomainProvider";
import { joinBaseHash } from "@/lib/app-domains";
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
        `Mọi thắc mắc hoặc yêu cầu hỗ trợ kỹ thuật xin gửi trực tiếp qua trang hỗ trợ ${supportHref}, ${FULOOK_SUPPORT.responseTimeVi.toLowerCase()}.`,
      ],
      paragraphsEn: [
        `${developerName} may update these Terms of Use to reflect product updates, Google Play / Apple App Store requirements, or legal changes. Updates take effect when published at ${termsPath}.`,
        `For questions or technical support, please submit a request via our support portal at ${supportHref} (${FULOOK_SUPPORT.responseTimeEn}).`,
      ],
    },
  ];
}

export function ProductTermsPage({
  project,
  developerName,
  location,
}: ProductTermsProps) {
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
  const privacyEnabled = project.landing?.privacyEnabled !== false;
  const termsEnabled = project.landing?.termsEnabled !== false;
  const supportHref = joinBaseHash(basePath, "ho-tro");
  const version = project.landing?.appVersion || FULOOK_META.version;
  const effectiveDateVi = isJotlook
    ? JOTLOOK_META.effectiveDateVi
    : FULOOK_META.effectiveDateVi;
  const sections: FulookTermsSection[] = isJotlook
    ? JOTLOOK_TERMS_SECTIONS
    : isFulook
      ? FULOOK_TERMS_SECTIONS
      : buildFallbackTermsSections(
          project,
          developerName,
          privacyPath,
          termsPath,
          supportHref,
          "",
        );

  const tocItems = [
    ...sections.map((section) => ({
      id: section.id,
      label: section.titleVi,
    })),
    { id: "lien-he-ho-tro", label: "Liên hệ & Hỗ trợ" },
    { id: "english-terms", label: "English Summary" },
  ];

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
          {/* Open-sky Editorial Header */}
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <Link
                href={basePath}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7] sm:text-[13.5px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>Quay lại {project.title}</span>
              </Link>
              {privacyEnabled && (
                <Link
                  href={privacyPath}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0369A1] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] transition-colors hover:text-[#0284C7] sm:text-[13.5px]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Chính sách quyền riêng tư</span>
                </Link>
              )}
            </div>

            <h1 className="mt-2.5 text-[22px] leading-[1.1] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_20px_rgba(255,255,255,0.75)] sm:mt-3.5 sm:text-5xl xl:text-[54px]">
              Điều khoản Sử dụng — {project.title}
            </h1>

            <p className="mt-2 text-[12px] leading-relaxed font-medium text-[#142642] [text-shadow:0_1px_14px_rgba(255,255,255,0.75)] sm:mt-3.5 sm:text-[15.5px]">
              Terms of Use for <strong>{project.title}</strong> (Android &amp;
              iOS) · Phiên bản {version} · Hiệu lực {effectiveDateVi} ·{" "}
              {developerName}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 items-start gap-4 sm:mt-8 sm:gap-7 lg:mt-10 lg:grid-cols-12">
            {/* Single Responsive TOC: Compact Pills (< lg) & Sticky Sidebar (lg+) */}
            <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-3 print:hidden">
              <nav
                data-surface="content"
                aria-label="Mục lục Điều khoản Sử dụng"
                className="lg:rounded-[24px] lg:border lg:border-[var(--sky-card-border)] lg:bg-[var(--sky-card-bg)] lg:p-5 lg:shadow-[0_14px_38px_rgba(12,74,110,0.09)]"
              >
                <div className="hidden text-[13px] font-semibold text-slate-500 lg:block">
                  Mục lục
                </div>
                <ul className="flex flex-wrap gap-1.5 lg:mt-3.5 lg:block lg:space-y-1.5">
                  {tocItems.map((item) => (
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

            {/* Content Cards Column */}
            <div className="min-w-0 space-y-3 sm:space-y-6 lg:col-span-9">
              {sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  data-surface="content"
                  style={{
                    backgroundColor: "var(--sky-card-bg)",
                    borderColor: "var(--sky-card-border)",
                  }}
                  className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
                >
                  <div className="max-w-[74ch]">
                    <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                      {section.titleVi}
                    </h2>
                    <div className="mt-1.5 space-y-2 text-[12.5px] leading-[1.6] text-[#334155] sm:mt-3 sm:space-y-3 sm:text-[15px] sm:leading-[1.78]">
                      {section.paragraphsVi.map((paragraph, index) => (
                        <p key={index} className="break-words">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </section>
              ))}

              {/* Support Contact Card */}
              <section
                id="lien-he-ho-tro"
                data-surface="content"
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                }}
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    Liên hệ &amp; Hỗ trợ Nhà phát triển
                  </h2>
                  <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#334155] sm:mt-2.5 sm:text-[15px] sm:leading-[1.75]">
                    Nếu bạn có câu hỏi về Điều khoản Sử dụng, hỗ trợ kỹ thuật
                    hoặc xác minh giao dịch của{" "}
                    <strong className="text-[#0B172A]">{project.title}</strong>,
                    vui lòng liên hệ trực tiếp với chúng tôi:
                  </p>

                  <dl className="mt-3 grid grid-cols-1 gap-y-1.5 border-t border-sky-950/[0.10] pt-3 text-[12.5px] sm:mt-4 sm:gap-y-2.5 sm:pt-4 sm:text-[14px] md:grid-cols-2 md:gap-x-8">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <LifeBuoy
                        className="h-3.5 w-3.5 shrink-0 text-[#0369A1] sm:h-4 sm:w-4"
                        aria-hidden="true"
                      />
                      <dt className="text-slate-500">Hỗ trợ trực tuyến:</dt>
                      <dd>
                        <Link
                          href={supportHref}
                          className="inline-flex items-center whitespace-nowrap font-semibold text-[#0369A1] hover:underline"
                        >
                          Trung tâm hỗ trợ {project.title}
                        </Link>
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-[#0369A1] sm:h-4 sm:w-4"
                        aria-hidden="true"
                      />
                      <dt className="text-slate-500">Địa chỉ:</dt>
                      <dd className="font-medium text-[#0B172A]">{location}</dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2 sm:mt-5 sm:gap-3">
                    <Link
                      href={privacyPath}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sky-950/12 bg-white/85 px-3 text-[12px] font-semibold text-[#0369A1] transition-colors hover:bg-sky-50 hover:text-[#0284C7] sm:h-10 sm:px-4 sm:text-[13.5px]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>Chính sách quyền riêng tư</span>
                    </Link>
                    <Link
                      href={supportHref}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sky-950/12 bg-white/85 px-3 text-[12px] font-semibold text-[#0B172A] transition-colors hover:bg-sky-50 hover:text-[#0369A1] sm:h-10 sm:px-4 sm:text-[13.5px]"
                    >
                      <LifeBuoy className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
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
                className="scroll-mt-24 rounded-[16px] border p-4 shadow-[0_14px_38px_rgba(12,74,110,0.09)] sm:rounded-[24px] sm:p-8 lg:p-9"
              >
                <div className="max-w-[74ch]">
                  <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B172A] sm:text-[20px]">
                    Terms of Use — {project.title}
                  </h2>
                  <p className="mt-1 text-[12px] font-medium text-slate-600 sm:mt-2 sm:text-[14px]">
                    English Summary · Android &amp; iOS · Version {version} ·
                    Effective {FULOOK_META.effectiveDateEn} · {developerName}
                  </p>

                  <div className="mt-4 space-y-4 border-t border-sky-950/[0.10] pt-4 text-[12.5px] leading-[1.6] text-[#334155] sm:mt-6 sm:space-y-6 sm:pt-6 sm:text-[14.5px] sm:leading-[1.75]">
                    {sections.map((section) => (
                      <div key={section.id} className="space-y-1.5 sm:space-y-2">
                        <h3 className="text-[13.5px] font-semibold text-[#0B172A] sm:text-[16px]">
                          {section.titleEn}
                        </h3>
                        {section.paragraphsEn.map((paragraph, index) => (
                          <p key={index} className="break-words">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    ))}

                    <p className="border-t border-sky-950/[0.08] pt-4 text-[14px] text-slate-600">
                      Developer Support:{" "}
                      <Link
                        href={supportHref}
                        className="inline-block whitespace-nowrap font-semibold text-[#0369A1] underline underline-offset-2"
                      >
                        {project.title} Support Portal
                      </Link>{" "}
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
        showPrivacyLink={privacyEnabled}
        showTermsLink={termsEnabled}
        developerName={developerName}
        version={version}
      />
    </div>
  );
}
