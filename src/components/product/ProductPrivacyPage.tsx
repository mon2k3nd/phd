"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { ShowcaseProject } from "@/data/showcase-projects";
import {
  PERMISSION_CATALOG,
  SDK_CATALOG,
  getProjectLandingPath,
  getProjectPrivacyPath,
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
  { id: "muc-7", label: "7. Liên hệ & English Version" },
] as const;

export function ProductPrivacyPage({
  project,
  developerName,
  contactEmail,
  location,
}: DynamicPrivacyProps) {
  const basePath = getProjectLandingPath(project) ?? `/p/${project.id}`;
  const privacyPath = getProjectPrivacyPath(project);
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

  return (
    <div className="relative min-h-screen bg-transparent text-[#0B172A]">
      <ProductHeader
        appName={project.title}
        appIcon={project.appIcon}
        tagline={project.tagline}
        basePath={basePath}
        privacyPath={privacyPath}
        developerName={developerName}
        version={version}
      />

      <main className="relative z-10 pt-24 pb-24 sm:pt-28 lg:pb-32">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="flex items-center print:hidden">
            <Link
              href={basePath}
              className="inline-flex items-center gap-2 rounded-full border border-sky-950/[0.10] bg-white/88 px-4 py-2 text-[13px] font-semibold text-[#0B172A] shadow-[0_8px_22px_rgba(12,74,110,0.08)] backdrop-blur-xl transition-colors hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại trang {project.title}</span>
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Sticky TOC */}
            <aside className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block print:hidden">
              <nav
                aria-label="Mục lục Chính sách Quyền riêng tư"
                className="rounded-[24px] border border-sky-950/[0.10] bg-white/90 p-5 shadow-[0_14px_38px_rgba(12,74,110,0.08)] backdrop-blur-xl"
              >
                <div className="flex items-center gap-2.5 border-b border-slate-900/[0.08] pb-3.5">
                  {project.appIcon && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={project.appIcon}
                      alt={project.title}
                      className="h-9 w-9 rounded-[10px] border border-black/10 object-cover"
                    />
                  )}
                  <div>
                    <div className="text-[13.5px] font-bold text-[#0B172A]">
                      {project.title} Privacy
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Google Play Compliance
                    </div>
                  </div>
                </div>

                <ul className="mt-3.5 space-y-1">
                  {TOC_ITEMS.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-slate-600 transition-colors hover:bg-sky-50 hover:text-[#0284C7]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-slate-900/[0.08] pt-3.5">
                  <a
                    href="#english-policy"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#0284C7]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>English Version</span>
                  </a>
                </div>
              </nav>
            </aside>

            {/* Legal Paper */}
            <article className="min-w-0 rounded-[30px] border border-sky-950/[0.10] bg-white/[0.97] p-6 shadow-[0_24px_68px_rgba(12,74,110,0.11)] ring-1 ring-inset ring-white sm:p-9 lg:col-span-9 lg:p-11">
              <header className="border-b border-slate-900/[0.10] pb-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    GOOGLE PLAY (CH PLAY) · DATA SAFETY · NĐ 13/2023/NĐ-CP · GDPR
                  </span>
                </div>

                <h1 className="mt-4 text-[30px] leading-[1.12] font-bold tracking-[-0.03em] text-[#0B172A] sm:text-[38px]">
                  Chính sách Quyền riêng tư — {project.title}
                </h1>
                <p className="mt-2 text-[15px] text-slate-600">
                  Privacy Policy for <strong>{project.title}</strong> (Android &amp; iOS Mobile Application)
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-900/[0.08] bg-[#F8FAFC] p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
                      Ứng dụng
                    </div>
                    <div className="mt-0.5 text-[14px] font-bold text-[#0B172A]">
                      {project.title} (v{version})
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
                      Nền tảng phát hành
                    </div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#0284C7]">
                      Google Play &amp; App Store
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
                      Đơn vị phát triển
                    </div>
                    <div className="mt-0.5 text-[14px] font-bold text-[#0B172A]">
                      {developerName}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
                      Ngày hiệu lực
                    </div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#0B172A]">
                      12 tháng 12, 2026
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-[14px] font-bold text-emerald-950">
                    <Lock className="h-4 w-4 text-emerald-700" />
                    <span>Cam kết bảo vệ quyền riêng tư của {project.title}</span>
                  </div>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 text-[13.5px] leading-[1.6] text-emerald-950/90 sm:grid-cols-2">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>
                        <strong>Lưu trữ cục bộ trên máy:</strong> nội dung do bạn tạo ra được lưu trực tiếp trên thiết bị, không tự động tải lên máy chủ bên ngoài.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>
                        <strong>Không theo dõi nền:</strong> chỉ dùng quyền thiết bị khi bạn chủ động thao tác trong ứng dụng.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>
                        <strong>Không bán dữ liệu cá nhân:</strong> tuyệt đối không bán, cho thuê hay trao đổi dữ liệu người dùng.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>
                        <strong>Toàn quyền xóa dữ liệu:</strong> bạn có thể xóa toàn bộ dữ liệu ứng dụng bất kỳ lúc nào ngay trên thiết bị.
                      </span>
                    </li>
                  </ul>
                </div>
              </header>

              <div className="mt-8 space-y-10 text-[14.5px] leading-[1.78] text-slate-700">
                <section id="muc-1" className="scroll-mt-28">
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                    1. Thông tin chung &amp; Phạm vi áp dụng
                  </h2>
                  <p className="mt-3">
                    Chính sách Quyền riêng tư này mô tả cách{" "}
                    <strong>{developerName}</strong> (&ldquo;chúng tôi&rdquo;,
                    &ldquo;Nhà phát triển&rdquo;) xử lý thông tin khi bạn tải xuống và sử
                    dụng ứng dụng di động <strong>{project.title}</strong> trên Google Play
                    (CH Play), App Store và các nền tảng được hỗ trợ.
                  </p>
                  <p className="mt-2.5">
                    Tài liệu tuân thủ Chính sách Dữ liệu Người dùng Google Play (User Data
                    Policy &amp; Data Safety),{" "}
                    <strong>Nghị định 13/2023/NĐ-CP</strong> của Việt Nam về Bảo vệ Dữ
                    liệu Cá nhân, <strong>GDPR</strong>, <strong>CCPA/CPRA</strong> và{" "}
                    <strong>COPPA</strong>.
                  </p>
                </section>

                <section id="muc-2" className="scroll-mt-28">
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                    2. Nguyên tắc lưu trữ cục bộ &amp; Dữ liệu xử lý
                  </h2>
                  <p className="mt-3">
                    <strong>{project.title}</strong> hoạt động theo nguyên tắc ưu tiên lưu
                    trữ cục bộ trên thiết bị của người dùng. Ảnh, video, tài liệu, cấu hình
                    cá nhân và lịch sử thao tác do bạn tạo ra được lưu trực tiếp trong bộ nhớ
                    thiết bị và chỉ được chia sẻ ra ngoài khi chính bạn chủ động nhấn nút
                    Chia sẻ của hệ điều hành.
                  </p>
                </section>

                <section id="muc-3" className="scroll-mt-28">
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                    3. Giải trình Quyền truy cập Android &amp; Thiết bị
                  </h2>
                  <p className="mt-2.5">
                    Ứng dụng chỉ yêu cầu các quyền sau tại thời điểm bạn sử dụng tính năng
                    tương ứng. Bạn có thể thu hồi quyền bất cứ lúc nào trong phần{" "}
                    <em>Cài đặt → Ứng dụng → {project.title} → Quyền</em>.
                  </p>

                  {permissions.length > 0 ? (
                    <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-900/[0.10]">
                      <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-slate-900/[0.10] bg-slate-100/90 text-[11.5px] font-bold uppercase tracking-wider text-slate-700">
                            <th className="px-4 py-3">Quyền hệ thống</th>
                            <th className="px-4 py-3">Mục đích sử dụng</th>
                            <th className="px-4 py-3">Chia sẻ bên thứ ba</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/[0.07] bg-white">
                          {permissions.map((row) => (
                            <tr key={row.key} className="align-top">
                              <td className="px-4 py-3.5">
                                <div className="font-semibold text-[#0B172A]">
                                  {row.category}
                                </div>
                                <code className="mt-1 block break-all font-mono text-[11px] text-[#0284C7]">
                                  {row.permission}
                                </code>
                              </td>
                              <td className="px-4 py-3.5 leading-[1.6] text-slate-700">
                                {row.purposeVi}
                              </td>
                              <td className="px-4 py-3.5 leading-[1.55] text-slate-600">
                                {row.sharedWithThirdParty}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-3 text-[13.5px] text-slate-600">
                      Ứng dụng không yêu cầu quyền nhạy cảm đặc biệt nào trên thiết bị.
                    </p>
                  )}
                </section>

                <section id="muc-4" className="scroll-mt-28">
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                    4. Dịch vụ &amp; SDK bên thứ ba
                  </h2>
                  {sdks.length > 0 ? (
                    <div className="mt-4 space-y-3.5">
                      {sdks.map((sdk) => (
                        <div
                          key={sdk.key}
                          className="rounded-2xl border border-slate-900/[0.09] bg-[#F8FAFC] p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-[15.5px] font-bold text-[#0B172A]">
                                {sdk.name}
                              </h3>
                              <p className="text-[12px] text-slate-500">
                                {sdk.packageName}
                              </p>
                            </div>
                            <span className="rounded-full bg-sky-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
                              {sdk.scope}
                            </span>
                          </div>
                          <p className="mt-2.5 text-[13.5px] leading-[1.65] text-slate-700">
                            <strong>Dữ liệu liên quan:</strong> {sdk.dataProcessedVi}
                          </p>
                          <p className="mt-1.5 text-[13px] leading-[1.6] text-slate-600">
                            <strong>Quyền kiểm soát:</strong> {sdk.optOutVi}
                          </p>
                          <a
                            href={sdk.policyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0284C7] hover:underline"
                          >
                            <span>{sdk.policyLabel}</span>
                            <ExternalLink className="h-3.5 w-3.5" />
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

                <section id="muc-5" className="scroll-mt-28">
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                    5. Tóm tắt Khai báo An toàn Dữ liệu (Google Play Data Safety)
                  </h2>
                  <p className="mt-2.5">
                    Toàn bộ kết nối mạng (nếu có) đều được mã hóa bằng{" "}
                    <strong>HTTPS/TLS</strong>. Nhà phát triển không thu thập tên, email, số
                    điện thoại hay ảnh cá nhân của người dùng lên máy chủ riêng. Dữ liệu
                    quảng cáo/thanh toán (nếu bật trên phiên bản miễn phí/trả phí) được xử
                    lý trực tiếp bởi Google AdMob và Google Play Billing theo chính sách của
                    Google.
                  </p>
                </section>

                <section id="muc-6" className="scroll-mt-28">
                  <div
                    id="data-deletion"
                    className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5 sm:p-6"
                  >
                    <div className="flex items-center gap-2 text-[#0B172A]">
                      <Trash2 className="h-5 w-5 text-rose-700" />
                      <h2 className="text-[20px] font-bold tracking-[-0.02em]">
                        6. Hướng dẫn Xóa dữ liệu &amp; Quyền riêng tư trẻ em (COPPA)
                      </h2>
                    </div>
                    <p className="mt-3">
                      <strong>Cách xóa 100% dữ liệu của {project.title}:</strong> Vào{" "}
                      <em>
                        Cài đặt thiết bị → Ứng dụng → {project.title} → Bộ nhớ → Xóa dữ liệu
                      </em>{" "}
                      hoặc gỡ cài đặt ứng dụng. Để đặt lại mã quảng cáo, vào{" "}
                      <em>Cài đặt Android → Google → Quảng cáo</em>. Nếu cần hỗ trợ xóa dữ
                      liệu hoặc câu hỏi bảo mật, liên hệ{" "}
                      <a
                        href={`mailto:${contactEmail}`}
                        className="font-semibold text-[#0284C7] underline"
                      >
                        {contactEmail}
                      </a>
                      .
                    </p>
                    <p className="mt-2.5">
                      <strong>Quyền riêng tư của trẻ em:</strong> {project.title} không hướng
                      tới trẻ em dưới 13 tuổi và không cố ý thu thập dữ liệu cá nhân từ trẻ
                      em.
                    </p>
                  </div>
                </section>

                <section id="muc-7" className="scroll-mt-28">
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                    7. Liên hệ Nhà phát triển
                  </h2>
                  <div className="mt-3 rounded-2xl border border-sky-950/[0.10] bg-[#F5FAFF] p-5">
                    <div className="grid grid-cols-1 gap-2.5 text-[14px] sm:grid-cols-2">
                      <div>
                        <span className="text-slate-500">Đơn vị phát triển: </span>
                        <strong className="text-[#0B172A]">{developerName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Ứng dụng: </span>
                        <strong className="text-[#0B172A]">{project.title}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Email bảo mật: </span>
                        <a
                          href={`mailto:${contactEmail}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#0284C7] hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>{contactEmail}</span>
                        </a>
                      </div>
                      <div>
                        <span className="text-slate-500">Địa chỉ: </span>
                        <span className="font-medium text-[#0B172A]">{location}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    id="english-policy"
                    className="mt-8 border-t border-slate-900/[0.12] pt-6"
                  >
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 font-mono text-[11px] font-semibold text-white">
                      <Globe className="h-3.5 w-3.5" />
                      ENGLISH SUMMARY · GOOGLE PLAY REVIEW
                    </div>
                    <h3 className="mt-3 text-[20px] font-bold text-[#0B172A]">
                      Privacy Policy — {project.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.7] text-slate-700">
                      <strong>{project.title}</strong>, developed by{" "}
                      <strong>{developerName}</strong>, stores user-created media and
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
                        className="font-semibold text-[#0284C7] underline"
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
        developerName={developerName}
        version={version}
      />
    </div>
  );
}
