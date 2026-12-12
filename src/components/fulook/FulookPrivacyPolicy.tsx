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
import {
  FULOOK_DATA_SAFETY_ROWS,
  FULOOK_META,
  FULOOK_PERMISSIONS,
  FULOOK_THIRD_PARTY_SDKS,
} from "@/data/fulook-data";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { cn } from "@/components/ui/cn";

export interface PrivacyContactProps {
  developerName: string;
  contactEmail: string;
  location: string;
  website: string;
}

const TOC_ITEMS = [
  { id: "muc-1", label: "1. Thông tin chung & Phạm vi" },
  { id: "muc-2", label: "2. Nguyên tắc Offline-First" },
  { id: "muc-3", label: "3. Dữ liệu thu thập & xử lý" },
  { id: "muc-4", label: "4. Quyền truy cập Android" },
  { id: "muc-5", label: "5. Mục đích sử dụng" },
  { id: "muc-6", label: "6. SDK & Dịch vụ bên thứ ba" },
  { id: "muc-7", label: "7. Google Play Data Safety" },
  { id: "muc-8", label: "8. Bảo mật & Chứng thực SHA-256" },
  { id: "muc-9", label: "9. Lưu giữ & Xóa dữ liệu" },
  { id: "muc-10", label: "10. Quyền riêng tư trẻ em" },
  { id: "muc-11", label: "11. Quyền của người dùng" },
  { id: "muc-12", label: "12. Liên hệ & Bản tiếng Anh" },
] as const;

export function FulookPrivacyPolicy({
  initialContact,
}: {
  initialContact: PrivacyContactProps;
}) {
  const { config, hydrated } = useSiteConfig();

  const developerName =
    (hydrated ? config.brand.name : initialContact.developerName) ||
    FULOOK_META.developerName;
  const contactEmail =
    (hydrated ? config.contact.email : initialContact.contactEmail) ||
    "hello@phddeveloper.example";
  const location =
    (hydrated ? config.contact.location : initialContact.location) ||
    "Quận 1, TP. Hồ Chí Minh, Việt Nam";
  const website = initialContact.website || FULOOK_META.developerWebsite;

  return (
    <div className="relative pb-24 pt-24 sm:pt-28 lg:pb-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* Top Back Navigation */}
        <div className="flex items-center print:hidden">
          <Link
            href={FULOOK_META.canonicalShowcasePath}
            className="inline-flex items-center gap-2 rounded-full border border-sky-950/[0.10] bg-white/88 px-4 py-2 text-[13px] font-semibold text-[#0B172A] shadow-[0_8px_22px_rgba(12,74,110,0.08)] backdrop-blur-xl transition-colors hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại trang Fulook</span>
          </Link>
        </div>

        {/* Main 2-column Legal Layout: Sticky TOC (Desktop) + Official Policy Document */}
        <div className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* Sticky Table of Contents */}
          <aside className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block print:hidden">
            <nav
              aria-label="Mục lục Chính sách Quyền riêng tư"
              className="rounded-[24px] border border-sky-950/[0.10] bg-white/90 p-5 shadow-[0_14px_38px_rgba(12,74,110,0.08)] backdrop-blur-xl"
            >
              <div className="flex items-center gap-2.5 border-b border-slate-900/[0.08] pb-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={FULOOK_META.iconPath}
                  alt="Fulook Icon"
                  className="h-9 w-9 rounded-[10px] border border-black/10 object-cover"
                />
                <div>
                  <div className="text-[13.5px] font-bold text-[#0B172A]">
                    Fulook Privacy Policy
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
                  <span>English Version (Google Play)</span>
                </a>
              </div>
            </nav>
          </aside>

          {/* Primary Legal Document Paper */}
          <article className="min-w-0 rounded-[30px] border border-sky-950/[0.10] bg-white/[0.97] p-6 shadow-[0_24px_68px_rgba(12,74,110,0.11)] ring-1 ring-inset ring-white sm:p-9 lg:col-span-9 lg:p-11">
            {/* Document Header */}
            <header className="border-b border-slate-900/[0.10] pb-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  CHUẨN GOOGLE PLAY (CH PLAY) · DATA SAFETY · NĐ 13/2023/NĐ-CP · GDPR
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-semibold text-slate-700">
                  Phiên bản 1.0
                </span>
              </div>

              <h1 className="mt-4 text-[30px] leading-[1.12] font-bold tracking-[-0.03em] text-[#0B172A] sm:text-[38px]">
                Chính sách Quyền riêng tư — Ứng dụng Fulook
              </h1>
              <p className="mt-2 text-[15px] text-slate-600">
                Privacy Policy for <strong>Fulook</strong> (Android &amp; iOS Mobile Application)
              </p>

              {/* Key Metadata Grid (Required for Google Play Automated & Manual Reviewers) */}
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-900/[0.08] bg-[#F8FAFC] p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
                    Ứng dụng
                  </div>
                  <div className="mt-0.5 text-[14px] font-bold text-[#0B172A]">
                    {FULOOK_META.appName} (v{FULOOK_META.version})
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
                    Ngày hiệu lực &amp; Cập nhật
                  </div>
                  <div className="mt-0.5 text-[13.5px] font-semibold text-[#0B172A]">
                    {FULOOK_META.effectiveDateVi}
                  </div>
                </div>
              </div>

              {/* At-a-Glance Summary Box */}
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-[14px] font-bold text-emerald-950">
                  <Lock className="h-4 w-4 text-emerald-700" />
                  <span>Tóm tắt cam kết bảo mật cốt lõi của Fulook</span>
                </div>
                <ul className="mt-2.5 grid grid-cols-1 gap-2 text-[13.5px] leading-[1.6] text-emerald-950/90 sm:grid-cols-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      <strong>Không cần tài khoản &amp; không có máy chủ lưu ảnh:</strong>{" "}
                      100% ảnh, video, tài liệu quét và báo cáo PDF lưu trực tiếp trên
                      máy của bạn.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      <strong>Không theo dõi vị trí nền:</strong> chỉ truy cập GPS khi
                      bạn mở ứng dụng để đóng dấu tọa độ lên ảnh/video.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      <strong>Minh bạch quảng cáo:</strong> bản miễn phí dùng Google
                      AdMob; nâng cấp Fulook Pro tắt 100% quảng cáo và SDK AdMob.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      <strong>Không bán dữ liệu cá nhân:</strong> nhà phát triển không
                      bán, cho thuê hay trao đổi dữ liệu người dùng dưới mọi hình thức.
                    </span>
                  </li>
                </ul>
              </div>
            </header>

            {/* LEGAL BODY SECTIONS */}
            <div className="mt-8 space-y-10 text-[14.5px] leading-[1.78] text-slate-700">
              {/* SECTION 1 */}
              <section id="muc-1" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  1. Thông tin chung &amp; Phạm vi áp dụng
                </h2>
                <p className="mt-3">
                  Chính sách Quyền riêng tư này mô tả cách{" "}
                  <strong>{developerName}</strong> (&ldquo;chúng tôi&rdquo;,
                  &ldquo;Nhà phát triển&rdquo;) thu thập, sử dụng, lưu trữ và bảo vệ
                  thông tin khi bạn tải xuống và sử dụng ứng dụng di động{" "}
                  <strong>Fulook</strong> trên Google Play (CH Play), iOS và các nền
                  tảng được hỗ trợ.
                </p>
                <p className="mt-2.5">
                  Chính sách này được xây dựng tuân thủ Chính sách Dữ liệu Người dùng
                  của Google Play (Google Play User Data Policy), yêu cầu Khai báo An
                  toàn Dữ liệu (Data Safety),{" "}
                  <strong>
                    Nghị định số 13/2023/NĐ-CP của Chính phủ Việt Nam về Bảo vệ Dữ liệu
                    Cá nhân
                  </strong>
                  , Quy định Bảo vệ Dữ liệu Chung của Liên minh Châu Âu (
                  <strong>GDPR</strong>), Đạo luật Quyền riêng tư Người tiêu dùng
                  California (<strong>CCPA/CPRA</strong>) và Đạo luật Bảo vệ Quyền
                  riêng tư Trực tuyến của Trẻ em (<strong>COPPA</strong>).
                </p>
              </section>

              {/* SECTION 2 */}
              <section id="muc-2" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  2. Nguyên tắc cốt lõi: Kiến trúc Offline-First &amp; Lưu trữ cục bộ
                </h2>
                <p className="mt-3">
                  Fulook được thiết kế như một công cụ Camera GPS hiện trường hoạt động
                  độc lập không cần đăng nhập tài khoản.{" "}
                  <strong>
                    Chúng tôi không vận hành máy chủ lưu trữ ảnh, video, lịch sử di
                    chuyển hay hồ sơ cá nhân của bạn.
                  </strong>
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  <li>
                    Mọi hình ảnh, video đã đóng dấu GPS, ảnh gốc, tệp quét tài liệu,
                    báo cáo PDF, siêu dữ liệu kiểm toán SHA-256 và danh sách địa điểm
                    đã lưu (Saved Places) được lưu hoàn toàn trong bộ nhớ cục bộ của
                    thiết bị.
                  </li>
                  <li>
                    Cài đặt tem, logo thương hiệu tùy chỉnh, tên dự án và tên người
                    giám sát bạn nhập vào ứng dụng chỉ được lưu cục bộ ngay trong bộ
                    nhớ ứng dụng trên thiết bị của bạn.
                  </li>
                  <li>
                    Tệp chỉ rời khỏi thiết bị khi chính bạn chủ động nhấn nút{" "}
                    <strong>Chia sẻ</strong> (qua hộp thoại chia sẻ của hệ điều hành)
                    hoặc tự sao lưu bằng công cụ bên ngoài.
                  </li>
                </ul>
              </section>

              {/* SECTION 3 */}
              <section id="muc-3" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  3. Danh mục dữ liệu được thu thập &amp; xử lý
                </h2>
                <div className="mt-3 space-y-4">
                  <div className="rounded-2xl border border-slate-900/[0.08] bg-slate-50/70 p-4">
                    <h3 className="text-[15.5px] font-bold text-[#0B172A]">
                      3.1. Dữ liệu do bạn trực tiếp tạo ra (Chỉ lưu cục bộ trên máy)
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px]">
                      <li>
                        Ảnh chụp, video hiện trường, âm thanh kèm video và bản quét tài
                        liệu.
                      </li>
                      <li>
                        Thông tin văn bản tùy chọn do bạn tự nhập để hiển thị trên tem
                        nghiệm thu: tên dự án, tên người giám sát/kiểm tra, ghi chú
                        hiện trường và tệp hình ảnh logo doanh nghiệp.
                      </li>
                      <li>
                        Địa điểm đánh dấu offline (Saved Places) và album phân loại ảnh
                        trong thư viện.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-slate-900/[0.08] bg-slate-50/70 p-4">
                    <h3 className="text-[15.5px] font-bold text-[#0B172A]">
                      3.2. Dữ liệu vị trí GPS &amp; Cảm biến thiết bị (Khi đang sử dụng
                      ứng dụng)
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px]">
                      <li>
                        Tọa độ GPS chính xác/tương đối (vĩ độ, kinh độ, sai số ngang),
                        độ cao chuẩn mực nước biển (EGM96 MSL), tín hiệu vệ tinh GNSS
                        (GPS, GLONASS, Galileo, BeiDou) và cờ kiểm tra vị trí giả lập
                        (Fake GPS / Mock Location) cùng độ lệch đồng hồ thiết bị so với
                        giờ vệ tinh UTC.
                      </li>
                      <li>
                        Dữ liệu cảm biến phần cứng đọc cục bộ trong RAM: la bàn từ
                        trường (hướng phương vị), gia tốc kế/trọng lực (thước thủy cân
                        bằng), áp suất khí quyển (khí áp kế) và nhiệt độ môi trường.
                      </li>
                      <li>
                        <strong>Xử lý vị trí khi có mạng:</strong> Nếu bạn tắt Chế độ
                        Offline để tra tên đường chi tiết, hiển thị ô bản đồ
                        OpenStreetMap hoặc lấy áp suất/nhiệt độ dự phòng, tọa độ hiện
                        tại có thể được gửi tạm thời (ephemeral) qua kết nối mã hóa
                        HTTPS tới dịch vụ Geocoder hệ thống, OpenStreetMap/Nominatim
                        hoặc Open-Meteo — hoàn toàn không gắn kèm danh tính hay ảnh
                        chụp.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-slate-900/[0.08] bg-slate-50/70 p-4">
                    <h3 className="text-[15.5px] font-bold text-[#0B172A]">
                      3.3. Dữ liệu xử lý tự động bởi SDK bên thứ ba (Quảng cáo &amp;
                      Thanh toán)
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px]">
                      <li>
                        <strong>Chỉ ở phiên bản Miễn phí (Google AdMob):</strong> Mã
                        quảng cáo Android (Advertising ID / AAID), địa chỉ IP, thông số
                        kỹ thuật thiết bị, tương tác quảng cáo và dữ liệu chẩn đoán sự
                        cố của Google Mobile Ads SDK. Khi bạn nâng cấp{" "}
                        <strong>Fulook Pro</strong>, ứng dụng sẽ không khởi tạo quảng
                        cáo AdMob.
                      </li>
                      <li>
                        <strong>Khi mua Fulook Pro (Google Play Billing):</strong> Lịch
                        sử giao dịch và trạng thái quyền sử dụng được xử lý trực tiếp
                        bởi Google Play. Fulook không thu thập số thẻ tín dụng, thông
                        tin tài khoản ngân hàng hay mật khẩu Google của bạn.
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* SECTION 4: FULL ANDROID PERMISSIONS TABLE */}
              <section id="muc-4" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  4. Giải trình chi tiết Quyền truy cập Android (
                  <code className="font-mono text-[17px]">AndroidManifest.xml</code>)
                </h2>
                <p className="mt-2.5">
                  Fulook tuân thủ nguyên tắc <strong>quyền tối thiểu</strong>: chỉ yêu
                  cầu quyền ngay tại thời điểm bạn sử dụng tính năng tương ứng. Bạn có
                  thể thu hồi mọi quyền bất cứ lúc nào trong{" "}
                  <em>Cài đặt Android → Ứng dụng → Fulook → Quyền</em>.
                </p>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-900/[0.10]">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-slate-900/[0.10] bg-slate-100/90 text-[11.5px] font-bold uppercase tracking-wider text-slate-700">
                        <th className="px-4 py-3">Quyền Android</th>
                        <th className="px-4 py-3">Mục đích sử dụng thực tế</th>
                        <th className="px-4 py-3">Chia sẻ bên thứ ba</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/[0.07] bg-white">
                      {FULOOK_PERMISSIONS.map((row) => (
                        <tr key={row.permission} className="align-top">
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-[#0B172A]">
                              {row.category}
                            </div>
                            <code className="mt-1 block break-all font-mono text-[11px] text-[#0284C7]">
                              {row.permission}
                            </code>
                            <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                              {row.androidApi}
                            </span>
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

                <p className="mt-3 text-[13px] text-slate-600">
                  <strong>Cảm biến phần cứng khai báo tùy chọn</strong> (
                  <code>android:required=&quot;false&quot;</code>): Camera, Autofocus,
                  GPS, La bàn (Compass), Gia tốc kế (Accelerometer), Khí áp kế
                  (Barometer). Dữ liệu cảm biến chỉ xử lý trực tiếp trên máy để hiển
                  thị trên khung ngắm và đóng dấu ảnh.
                </p>
              </section>

              {/* SECTION 5 */}
              <section id="muc-5" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  5. Mục đích sử dụng dữ liệu
                </h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Cung cấp tính năng cốt lõi:</strong> chụp ảnh/quay video
                    đóng dấu GPS, hiển thị tọa độ DEC/DMS/UTM, cao độ MSL, la bàn,
                    bản đồ mini, quét tài liệu và xuất báo cáo nghiệm thu PDF.
                  </li>
                  <li>
                    <strong>Đảm bảo tính toàn vẹn chứng cứ hiện trường:</strong> tạo
                    chữ ký mật mã SHA-256 &amp; Android Keystore HMAC-SHA256 và cảnh
                    báo chỉnh sửa đồng hồ hoặc giả lập vị trí (Fake GPS).
                  </li>
                  <li>
                    <strong>Vận hành ngoại tuyến (Offline):</strong> lưu bộ nhớ đệm
                    ô bản đồ OpenStreetMap (tối đa 50MB LRU) và địa chỉ gần nhất trên
                    máy để sử dụng tại công trường không có sóng.
                  </li>
                  <li>
                    <strong>Duy trì phiên bản miễn phí &amp; cung cấp Fulook Pro:</strong>{" "}
                    hiển thị quảng cáo AdMob ở bản miễn phí và xác nhận giao dịch nâng
                    cấp gói Pro qua Google Play Billing.
                  </li>
                </ul>
              </section>

              {/* SECTION 6: THIRD-PARTY SDKS */}
              <section id="muc-6" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  6. Dịch vụ &amp; SDK bên thứ ba
                </h2>
                <p className="mt-2.5">
                  Fulook chỉ tích hợp các dịch vụ cần thiết sau đây. Việc xử lý dữ liệu
                  của từng bên thứ ba tuân theo chính sách quyền riêng tư riêng của họ:
                </p>

                <div className="mt-4 space-y-3.5">
                  {FULOOK_THIRD_PARTY_SDKS.map((sdk) => (
                    <div
                      key={sdk.name}
                      className="rounded-2xl border border-slate-900/[0.09] bg-[#F8FAFC] p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[15.5px] font-bold text-[#0B172A]">
                            {sdk.name}
                          </h3>
                          <p className="font-mono text-[11.5px] text-slate-500">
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
                        <strong>Quyền kiểm soát / Từ chối:</strong> {sdk.optOutVi}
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
              </section>

              {/* SECTION 7: GOOGLE PLAY DATA SAFETY TABLE */}
              <section id="muc-7" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  7. Tóm tắt Khai báo An toàn Dữ liệu (Google Play Data Safety)
                </h2>
                <p className="mt-2.5">
                  Bảng dưới đây đối chiếu trực tiếp cấu trúc dữ liệu thực tế của Fulook
                  với biểu mẫu <strong>Data Safety</strong> trên Google Play Console:
                </p>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-900/[0.10]">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-slate-900/[0.10] bg-slate-100/90 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                        <th className="px-4 py-3">Loại dữ liệu</th>
                        <th className="px-4 py-3">Thu thập</th>
                        <th className="px-4 py-3">Chia sẻ / Xử lý</th>
                        <th className="px-4 py-3">Lưu trữ &amp; Bảo vệ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/[0.07] bg-white">
                      {FULOOK_DATA_SAFETY_ROWS.map((row) => (
                        <tr key={row.dataTypeEn} className="align-top">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#0B172A]">
                              {row.dataTypeVi}
                            </div>
                            <div className="font-mono text-[10.5px] text-slate-500">
                              {row.dataTypeEn}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                row.collected.startsWith("Không")
                                  ? "bg-emerald-50 text-emerald-800"
                                  : "bg-amber-50 text-amber-800",
                              )}
                            >
                              {row.collected}
                            </span>
                          </td>
                          <td className="px-4 py-3 leading-[1.55] text-slate-700">
                            <div>{row.shared}</div>
                            <div className="mt-1 text-[11.5px] text-slate-500">
                              Mục đích: {row.purposeVi}
                            </div>
                          </td>
                          <td className="px-4 py-3 leading-[1.55] text-slate-600">
                            {row.ephemeralOrLocal}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* SECTION 8 */}
              <section id="muc-8" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  8. Bảo mật dữ liệu &amp; Công nghệ chứng thực toàn vẹn
                </h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Mã hóa khi truyền (Encryption in Transit):</strong> Mọi
                    kết nối mạng tùy chọn (Google AdMob, Google Play Billing,
                    OpenStreetMap, Nominatim, Open-Meteo) đều sử dụng giao thức mã hóa{" "}
                    <strong>HTTPS / TLS</strong>.
                  </li>
                  <li>
                    <strong>Bảo mật phần cứng thiết bị:</strong> Cơ chế xác thực tính
                    toàn vẹn ảnh được tạo và bảo vệ ngay trong vùng lưu trữ khóa an toàn
                    phần cứng trên chính thiết bị của bạn và không bao giờ được xuất ra
                    ngoài máy.
                  </li>
                  <li>
                    <strong>Cô lập ứng dụng:</strong> Dữ liệu cấu hình và bộ nhớ đệm
                    nằm trong vùng lưu trữ riêng tư (app sandbox) của hệ điều hành
                    Android/iOS.
                  </li>
                </ul>
              </section>

              {/* SECTION 9: DATA RETENTION & DELETION (CRITICAL FOR PLAY STORE) */}
              <section id="muc-9" className="scroll-mt-28">
                <div
                  id="data-deletion"
                  className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5 sm:p-6"
                >
                  <div className="flex items-center gap-2 text-[#0B172A]">
                    <Trash2 className="h-5 w-5 text-rose-700" />
                    <h2 className="text-[20px] font-bold tracking-[-0.02em]">
                      9. Thời gian lưu giữ &amp; Hướng dẫn Xóa dữ liệu / Xóa tài khoản
                    </h2>
                  </div>

                  <p className="mt-3">
                    <strong>Không có tài khoản máy chủ để lưu giữ dữ liệu cá nhân:</strong>{" "}
                    Fulook <strong>không yêu cầu đăng ký tài khoản</strong> và không
                    lưu trữ dữ liệu cá nhân của bạn trên máy chủ nhà phát triển. Toàn
                    bộ dữ liệu chỉ tồn tại trên thiết bị của bạn cho đến khi bạn tự
                    xóa.
                  </p>

                  <h3 className="mt-4 text-[15px] font-bold text-[#0B172A]">
                    Cách bạn xóa 100% dữ liệu Fulook bất kỳ lúc nào:
                  </h3>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[14px]">
                    <li>
                      <strong>Xóa ảnh/video &amp; bộ nhớ đệm trong ứng dụng:</strong>{" "}
                      Xóa từng ảnh trong Thư viện Fulook hoặc vào{" "}
                      <em>Trung tâm Offline → Xóa bộ nhớ đệm bản đồ</em>.
                    </li>
                    <li>
                      <strong>Xóa toàn bộ cấu hình &amp; dữ liệu cục bộ:</strong> Vào{" "}
                      <em>
                        Cài đặt thiết bị → Ứng dụng → Fulook → Bộ nhớ &amp; Bộ nhớ đệm
                        → Xóa dữ liệu (Clear Storage)
                      </em>{" "}
                      hoặc <strong>Gỡ cài đặt (Uninstall)</strong> ứng dụng. Toàn bộ
                      khóa bảo mật cục bộ và tệp nội bộ sẽ bị xóa vĩnh viễn ngay lập
                      tức.
                    </li>
                    <li>
                      <strong>Đặt lại hoặc xóa Mã quảng cáo (Advertising ID):</strong>{" "}
                      Vào{" "}
                      <em>
                        Cài đặt Android → Google → Quảng cáo → Đặt lại hoặc Xóa mã
                        quảng cáo
                      </em>
                      .
                    </li>
                    <li>
                      <strong>Hủy gói thuê bao Fulook Pro:</strong> Mở{" "}
                      <em>Google Play → Hồ sơ → Thanh toán và gói thuê bao → Fulook</em>{" "}
                      để quản lý hoặc hủy gia hạn tự động.
                    </li>
                    <li>
                      <strong>Gửi yêu cầu hỗ trợ bảo mật trực tiếp:</strong> Nếu bạn
                      cần xác nhận hoặc hỗ trợ về quyền riêng tư / yêu cầu xóa dữ liệu,
                      hãy gửi email tới{" "}
                      <a
                        href={`mailto:${contactEmail}?subject=Yeu%20cau%20Quyen%20rieng%20tu%20%2F%20Xoa%20du%20lieu%20Fulook`}
                        className="font-semibold text-[#0284C7] underline"
                      >
                        {contactEmail}
                      </a>
                      . Chúng tôi phản hồi và xử lý trong vòng tối đa{" "}
                      <strong>48 giờ làm việc</strong> (không quá 30 ngày theo luật
                      định).
                    </li>
                  </ol>
                </div>
              </section>

              {/* SECTION 10 */}
              <section id="muc-10" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  10. Quyền riêng tư của trẻ em (COPPA &amp; Chính sách Gia đình Google
                  Play)
                </h2>
                <p className="mt-3">
                  Fulook là công cụ chuyên môn phục vụ công việc hiện trường, xây dựng
                  và khảo sát, <strong>không hướng đến trẻ em dưới 13 tuổi</strong>{" "}
                  (hoặc dưới 16 tuổi tại các khu vực yêu cầu sự đồng ý của phụ huynh
                  như EEA/Việt Nam). Chúng tôi không cố ý thu thập dữ liệu cá nhân từ
                  trẻ em. Nếu bạn là phụ huynh hoặc người giám hộ và phát hiện trẻ em
                  đã cung cấp thông tin cá nhân qua các kênh hỗ trợ của chúng tôi, vui
                  lòng liên hệ ngay{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-semibold text-[#0284C7] underline"
                  >
                    {contactEmail}
                  </a>{" "}
                  để chúng tôi xóa bỏ tức thì.
                </p>
              </section>

              {/* SECTION 11 */}
              <section id="muc-11" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  11. Quyền của người dùng (Nghị định 13/2023/NĐ-CP, GDPR &amp; CCPA)
                </h2>
                <p className="mt-3">
                  Phù hợp với Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân tại
                  Việt Nam, Quy định GDPR (Châu Âu) và CCPA/CPRA (California), bạn có
                  đầy đủ các quyền sau đối với dữ liệu của mình:
                </p>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Quyền được biết &amp; truy cập:</strong> xem minh bạch mọi
                    quyền và dữ liệu ứng dụng xử lý ngay trong chính sách này và trong
                    phần <em>Cài đặt → Quyền riêng tư</em> của ứng dụng.
                  </li>
                  <li>
                    <strong>Quyền rút lại sự đồng ý:</strong> thu hồi quyền Camera,
                    Micro, Vị trí, Thư viện hoặc tắt quảng cáo cá nhân hóa bất cứ lúc
                    nào trong cài đặt hệ điều hành mà không ảnh hưởng đến tính hợp pháp
                    của quá trình xử lý trước đó.
                  </li>
                  <li>
                    <strong>Quyền chỉnh sửa, xuất &amp; xóa dữ liệu:</strong> bạn toàn
                    quyền kiểm soát, xuất PDF/ảnh hoặc xóa vĩnh viễn mọi dữ liệu ngay
                    trên thiết bị.
                  </li>
                  <li>
                    <strong>Quyền không bị phân biệt đối xử &amp; khiếu nại:</strong>{" "}
                    chúng tôi không bán dữ liệu cá nhân (No Sale / Do Not Sell My
                    Personal Information) và bạn có quyền khiếu nại tới cơ quan bảo vệ
                    dữ liệu có thẩm quyền nếu quyền riêng tư bị xâm phạm.
                  </li>
                </ul>
              </section>

              {/* SECTION 12: UPDATES + CONTACT + ENGLISH REVIEWER SUMMARY */}
              <section id="muc-12" className="scroll-mt-28">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  12. Thay đổi chính sách &amp; Thông tin liên hệ Nhà phát triển
                </h2>
                <p className="mt-3">
                  Chúng tôi có thể cập nhật Chính sách Quyền riêng tư này khi Fulook bổ
                  sung tính năng mới hoặc khi quy định pháp luật / chính sách Google
                  Play thay đổi. Mọi bản cập nhật đều được công bố công khai tại đúng
                  đường dẫn này kèm <strong>Ngày hiệu lực</strong> mới nhất.
                </p>

                <div className="mt-4 rounded-2xl border border-sky-950/[0.10] bg-[#F5FAFF] p-5">
                  <div className="text-[15px] font-bold text-[#0B172A]">
                    Thông tin Nhà phát triển &amp; Đầu mối Bảo vệ Dữ liệu (Data
                    Protection Contact)
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 text-[14px] sm:grid-cols-2">
                    <div>
                      <span className="text-slate-500">Đơn vị phát triển: </span>
                      <strong className="text-[#0B172A]">{developerName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Ứng dụng: </span>
                      <strong className="text-[#0B172A]">Fulook (Android &amp; iOS)</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Email hỗ trợ &amp; Bảo mật: </span>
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
                    <div className="sm:col-span-2">
                      <span className="text-slate-500">Trang chính thức: </span>
                      <Link
                        href="/fulook"
                        className="font-semibold text-[#0284C7] hover:underline"
                      >
                        {website}/fulook
                      </Link>{" "}
                      ·{" "}
                      <Link
                        href="/#contact"
                        className="font-semibold text-[#0284C7] hover:underline"
                      >
                        Gửi yêu cầu trực tuyến →
                      </Link>
                    </div>
                  </div>
                </div>
              </section>

              {/* ENGLISH VERSION FOR GOOGLE PLAY GLOBAL REVIEWERS */}
              <section
                id="english-policy"
                className="scroll-mt-28 border-t border-slate-900/[0.12] pt-8"
              >
                <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 font-mono text-[11px] font-semibold text-white">
                  <Globe className="h-3.5 w-3.5" />
                  ENGLISH SUMMARY · GOOGLE PLAY REVIEW COMPLIANCE
                </div>
                <h2 className="mt-3 text-[22px] font-bold tracking-[-0.02em] text-[#0B172A]">
                  Privacy Policy — Fulook
                </h2>
                <p className="mt-1 font-mono text-[12px] text-slate-500">
                  Effective Date: {FULOOK_META.effectiveDateEn} · Developer:{" "}
                  {developerName} · Contact: {contactEmail}
                </p>

                <div className="mt-4 space-y-3 text-[13.5px] leading-[1.7] text-slate-700">
                  <p>
                    <strong>1. Local-First &amp; Zero-Account Architecture:</strong>{" "}
                    <strong>Fulook</strong>, developed by{" "}
                    <strong>{developerName}</strong>, is an offline-first field survey
                    GPS camera application. Fulook does <strong>not</strong> require
                    account registration or login, and we do <strong>not</strong>{" "}
                    upload or store your photos, videos, audio recordings, PDF field
                    reports, or GPS history on developer servers. All captured media
                    and settings stay 100% locally on your device.
                  </p>
                  <p>
                    <strong>2. Permissions Used:</strong> Fulook requests{" "}
                    <code>CAMERA</code> and <code>RECORD_AUDIO</code> strictly when
                    actively capturing photos, scanning documents, or recording video;{" "}
                    <code>ACCESS_FINE_LOCATION</code> and{" "}
                    <code>ACCESS_COARSE_LOCATION</code> strictly in the foreground
                    (never background location) to stamp GPS coordinates, altitude, and
                    location integrity checks; <code>READ_MEDIA_IMAGES</code> /{" "}
                    <code>READ_MEDIA_VIDEO</code> /{" "}
                    <code>READ_MEDIA_VISUAL_USER_SELECTED</code> (and legacy storage
                    permissions on Android ≤ 12) to save/display stamped media and pick
                    custom watermark logos; and <code>INTERNET</code> for optional
                    online features described below.
                  </p>
                  <p>
                    <strong>3. Third-Party Services &amp; SDKs:</strong> (a){" "}
                    <strong>Google AdMob</strong> is used exclusively in the Free
                    version and may process Android Advertising ID (AAID), IP address,
                    device diagnostics, and ad interaction data under{" "}
                    <a
                      href="https://policies.google.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0284C7] underline"
                    >
                      Google&apos;s Privacy Policy
                    </a>
                    ; AdMob initialization is completely skipped for{" "}
                    <strong>Fulook Pro</strong> subscribers. (b){" "}
                    <strong>Google Play Billing</strong> processes Fulook Pro
                    subscriptions and lifetime purchases securely without exposing
                    payment credentials to Fulook. (c) When online and enabled by the
                    user, ephemeral coordinates or map tile requests are sent over HTTPS
                    to <strong>OpenStreetMap / Nominatim</strong> (
                    <a
                      href="https://osmfoundation.org/wiki/Privacy_Policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0284C7] underline"
                    >
                      OSMF Privacy Policy
                    </a>
                    ) and <strong>Open-Meteo</strong> (
                    <a
                      href="https://open-meteo.com/en/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0284C7] underline"
                    >
                      Open-Meteo Terms
                    </a>
                    ) without personal identifiers.
                  </p>
                  <p>
                    <strong>4. Security, Data Deletion &amp; Children&apos;s Privacy:</strong>{" "}
                    Network requests use HTTPS/TLS encryption, and media integrity
                    protection uses hardware-backed device key storage. Because no
                    server-side accounts exist, users can delete 100% of local app
                    data at any time via in-app cleanup, Android{" "}
                    <em>Settings → Apps → Fulook → Clear Storage</em>, or uninstalling
                    the app, and reset Advertising ID in Android Google Ads settings.
                    Fulook is not directed at children under 13 and does not knowingly
                    collect children&apos;s personal data. For any privacy or deletion
                    inquiry, contact{" "}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="font-semibold text-[#0284C7] underline"
                    >
                      {contactEmail}
                    </a>
                    .
                  </p>
                </div>

                <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[12px] leading-[1.6] text-slate-500">
                  Lưu ý pháp lý: Tài liệu này được soạn thảo đối chiếu sát với mã nguồn
                  kỹ thuật hiện tại của ứng dụng Fulook và tiêu chuẩn công bố Google
                  Play / Nghị định 13/2023/NĐ-CP / GDPR nhằm mục đích cung cấp thông
                  tin minh bạch. Doanh nghiệp/nhà phát triển nên cập nhật email liên hệ
                  chính thức trong trang Quản trị trước khi phát hành chính thức và
                  tham vấn luật sư chuyên môn nếu có yêu cầu pháp lý đặc thù theo thị
                  trường.{" "}
                  <em>
                    (This document is provided for informational and compliance
                    preparation purposes; consult a qualified attorney for legal advice
                    specific to your jurisdiction.)
                  </em>
                </p>
              </section>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
