/**
 * NGUỒN DỮ LIỆU DUY NHẤT CHO KHU VỰC "DỰ ÁN TIÊU BIỂU" & 3 MÀN HÌNH THIẾT BỊ (iPhone / iPad / PC)
 * ===============================================================================================
 * Cách đưa dự án THẬT của bạn lên cực nhanh & siêu nhẹ (không cần Database, không iframe nặng máy):
 *
 * 1. Bỏ 2–4 ảnh chụp màn hình thật (.webp hoặc .png, dung lượng < 150KB) vào thư mục:
 *      public/projects/<ten-du-an>/
 *    (hoặc 1 clip quay màn hình ngắn 5–10s định dạng .mp4/.webm < 1.5MB, không tiếng)
 *
 * 2. Chỉnh sửa trực tiếp dự án tương ứng bên dưới:
 *    - Sửa title, domain, liveUrl (link thật để khách mở tab mới nếu muốn), metric, summary, stack...
 *    - Đổi `preview` sang một trong 2 chế độ nhẹ chuẩn 120Hz:
 *
 *      // Chế độ ảnh slide bấm chuyển màn hình (KHUYÊN DÙNG — siêu nhẹ, 0 lag):
 *      preview: {
 *        type: "slides",
 *        slides: [
 *          { label: "Trang chủ", src: "/projects/du-an-a/01-home.webp" },
 *          { label: "Chi tiết",  src: "/projects/du-an-a/02-detail.webp" },
 *          { label: "Giỏ hàng",  src: "/projects/du-an-a/03-cart.webp" },
 *        ],
 *      },
 *
 *      // Hoặc chế độ video ngắn tự phát khi cuộn tới & tự dừng khi rời khỏi khung hình:
 *      preview: {
 *        type: "video",
 *        src: "/projects/du-an-a/demo.mp4",
 *        poster: "/projects/du-an-a/poster.webp",
 *      },
 *
 * 3. (Tùy chọn) Gắn `xrayCode` để khách bật "Soi Code" thấy đúng đoạn mã nguồn thật của dự án đó.
 *    Lưu file → hệ thống tự động đồng bộ Thẻ dự án + Hồ sơ chi tiết + Màn hình iPhone/iPad/PC.
 */

export type ProjectCategory = "SaaS" | "E-Commerce" | "FinTech" | "AI";
export type ProjectBand = "mobile" | "tablet" | "desktop";

export interface ProjectSlide {
  label: string;
  src: string;
  alt?: string;
  /** "cover" fills screen edge-to-edge; "contain" preserves full image with zero cropping when aspect differs */
  fit?: "cover" | "contain";
  position?: "top" | "center" | "bottom";
  width?: number;
  height?: number;
}

export type ProjectMedia =
  | { type: "interactive" }
  | { type: "slides"; slides: ProjectSlide[] }
  | {
      type: "video";
      src: string;
      poster?: string;
      fit?: "cover" | "contain";
      width?: number;
      height?: number;
    };

export interface ProjectXrayCode {
  file: string;
  lang: "swift" | "ts" | "go";
  badge: string;
  code: string;
}

export type AppPermissionKey =
  | "camera"
  | "microphone"
  | "location"
  | "photos"
  | "internet";

export type AppThirdPartySdkKey =
  | "admob"
  | "play_billing"
  | "openstreetmap"
  | "open_meteo";

export interface ProjectHighlightItem {
  title: string;
  desc: string;
}

export interface ProjectLandingConfig {
  enabled: boolean;
  /** URL slug: e.g. "fulook" -> /p/fulook (and /fulook alias) */
  slug: string;
  heroTitle: string;
  heroSubtitle: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  highlights: ProjectHighlightItem[];
  privacyEnabled: boolean;
  termsEnabled?: boolean;
  supportEmail?: string;
  appVersion?: string;
  permissions: AppPermissionKey[];
  sdks: AppThirdPartySdkKey[];
}

export interface ShowcaseProject {
  id: string;
  title: string;
  category: ProjectCategory;
  year: string;
  platform: "Mobile & Web" | "Web & Tablet" | "Enterprise Desktop";
  band: ProjectBand;
  domain: string;
  /** Icon App / Logo vuông (1:1, khuyên dùng 256×256 px) hiển thị cạnh tên dự án. */
  appIcon?: string;
  /** Đường dẫn trang giới thiệu chi tiết nội bộ (VD: "/fulook" hoặc "/p/ten-app"). */
  detailHref?: string;
  /** Cấu hình trang giới thiệu riêng + mã QR tải app + Chính sách quyền riêng tư (không cần sửa code). */
  landing?: ProjectLandingConfig;
  /** Link sản phẩm thật (tùy chọn). Khi điền sẽ tự hiện nút "Xem bản thật ↗" trong Hồ sơ & màn hình thiết bị. */
  liveUrl?: string;
  metric: string;
  surfaceClass: string;
  inkClass: string;
  mutedClass: string;
  accentHex: string;
  tagline: string;
  summary: string;
  architecture: string;
  role: string;
  stack: string[];
  /** Chế độ hiển thị trên thiết bị & thẻ dự án: "interactive" (mặc định) | "slides" (ảnh thật) | "video" (clip ngắn) */
  preview?: ProjectMedia;
  /** Đoạn mã nguồn hiển thị khi khách bật chế độ "Soi Code" X-ray trên thiết bị (tùy chọn). */
  xrayCode?: ProjectXrayCode;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "fulook-app",
    title: "Fulook",
    category: "SaaS",
    year: "2026",
    platform: "Mobile & Web",
    band: "mobile",
    domain: "fulook.app",
    appIcon: "/images/fulook/icon.png",
    detailHref: "/fulook",
    metric: "Camera GPS · Offline",
    surfaceClass: "bg-[#F6F1E7]",
    inkClass: "text-[#1C1917]",
    mutedClass: "text-[#57534E]",
    accentHex: "#8A2811",
    tagline: "Camera gắn thời gian, địa điểm & quét tài liệu",
    summary:
      "Ứng dụng chụp ảnh, quay video đóng dấu thời gian và địa chỉ GPS chính xác theo thời gian thực. Hỗ trợ 5 mẫu tem đẹp mắt, quét tài liệu thành PDF và hoạt động mượt kể cả khi không có mạng.",
    architecture:
      "Thiết kế tối ưu cho di động với khả năng xử lý ảnh và lưu trữ trực tiếp trên thiết bị, tích hợp bản đồ offline 63 tỉnh/thành và xuất báo cáo PDF nhanh chóng.",
    role: "Mobile App Design & Development (iOS & Android)",
    stack: ["Flutter", "Android & iOS", "GPS & Maps", "PDF Scan"],
    preview: {
      type: "slides",
      slides: [
        {
          label: "Camera GPS Fulook",
          src: "/images/fulook/screen-camera.jpg",
          alt: "Giao diện chụp ảnh thực tế trên ứng dụng Fulook",
          fit: "cover",
          position: "center",
        },
      ],
    },
    landing: {
      enabled: true,
      slug: "fulook",
      heroTitle: "Ảnh chụp thực địa, đúng giờ & đúng nơi.",
      heroSubtitle:
        "Chụp ảnh, quay video đóng dấu thời gian và địa chỉ GPS tự động — vận hành ổn định ngay cả khi không có sóng mạng.",
      playStoreUrl: "https://play.google.com/store/apps",
      appStoreUrl: "https://apps.apple.com",
      highlights: [
        {
          title: "Đóng dấu tự động khi chụp",
          desc: "Thời gian, địa chỉ thực tế và logo riêng được gắn gọn gàng lên ảnh hoặc video ngay khoảnh khắc bấm máy.",
        },
        {
          title: "Chụp chuẩn kể cả khi mất mạng",
          desc: "Dữ liệu địa danh và bản đồ khu vực lưu sẵn trên thiết bị, giữ tốc độ ghi hình ổn định tại vùng không có sóng.",
        },
        {
          title: "Quét tài liệu & xuất PDF",
          desc: "Căn thẳng giấy tờ trong một chạm, làm rõ chữ ký và gộp ảnh hiện trường thành tệp PDF để gửi bàn giao ngay.",
        },
      ],
      privacyEnabled: true,
      termsEnabled: true,
      appVersion: "1.0.0",
      permissions: ["camera", "microphone", "location", "photos", "internet"],
      sdks: ["admob", "play_billing", "openstreetmap", "open_meteo"],
    },
  },
  {
    id: "jotlook-app",
    title: "Jotlook",
    category: "SaaS",
    year: "2026",
    platform: "Mobile & Web",
    band: "mobile",
    domain: "jotlook.app",
    appIcon: "/images/jotlook/icon.png",
    detailHref: "/jotlook",
    metric: "Nhật ký ảnh · 100% Offline",
    surfaceClass: "bg-[#F6F7F9]",
    inkClass: "text-[#08090D]",
    mutedClass: "text-slate-600",
    accentHex: "#FF2D22",
    tagline: "Nhật ký ảnh giọt hữu cơ, 4.5s âm thanh & Hộp Thời Gian",
    summary:
      "Ứng dụng nhật ký ảnh riêng tư 100% ngoại tuyến: chụp khung giọt nước sống, thu 4.5 giây âm thanh không gian, tạo 5 mẫu Recap nghệ thuật và niêm phong thư gửi tương lai đến 25 năm.",
    architecture:
      "Xây dựng trên Flutter & Riverpod với SQLite offline-first, CameraX / AVFoundation khung Organic Blob biến thiên, khóa PIN 6 số PBKDF2 và sao lưu mã hóa AES-GCM-256 (.jlbak) xuyên nền tảng Android & iOS.",
    role: "Product Design & Cross-Platform Mobile Engineering (iOS & Android)",
    stack: ["Flutter", "Riverpod", "SQLite + AES-256", "Offline Maps"],
    preview: { type: "interactive" },
    landing: {
      enabled: true,
      slug: "jotlook",
      heroTitle: "Mỗi ký ức đều có một hình dáng riêng.",
      heroSubtitle:
        "Nhật ký ảnh giọt nước hữu cơ, giữ trọn 4.5 giây âm thanh thật và thư gửi tương lai — vận hành 100% ngoại tuyến, không tài khoản, không quảng cáo.",
      playStoreUrl: "https://play.google.com/store/apps",
      appStoreUrl: "https://apps.apple.com",
      highlights: [
        {
          title: "Camera Giọt Nước Sống & 4.5s âm thanh",
          desc: "Chụp ảnh khung Organic Blob mềm mại, quay clip LIVE 3 giây và thu âm thanh môi trường 4.5 giây ngay khoảnh khắc bấm giữ.",
        },
        {
          title: "Đa Không gian & Hộp Thời Gian 25 năm",
          desc: "Tách riêng Góc Lặng, Bé yêu (tự tính tuổi chuẩn năm nhuận), Thú cưng, Chuyến đi đánh số #01–#99 kèm thư niêm phong gửi tương lai.",
        },
        {
          title: "Recap nghệ thuật & Kho bảo mật AES-256",
          desc: "Tự dựng Calendar Poster, Year in Real Color 365 ô, sách PDF A4/A5; khóa PIN 6 số PBKDF2 và sao lưu mã hóa .jlbak không cần Internet.",
        },
      ],
      privacyEnabled: true,
      termsEnabled: true,
      appVersion: "2.0.0",
      permissions: ["camera", "microphone", "location", "photos", "internet"],
      sdks: ["openstreetmap"],
    },
  },
  {
    id: "stayhub-app",
    title: "StayHub",
    category: "SaaS",
    year: "2026",
    platform: "Mobile & Web",
    band: "mobile",
    domain: "stayhub.vn",
    metric: "Quản lý nhà trọ · Liquid Glass",
    surfaceClass: "bg-[#EEF4FA]",
    inkClass: "text-[#0B172A]",
    mutedClass: "text-slate-600",
    accentHex: "#0284C7",
    appIcon: "/images/stayhub/icon.png",
    tagline: "Quản lý nhà trọ, hợp đồng & hóa đơn điện nước",
    summary:
      "Ứng dụng quản lý nhà trọ và căn hộ dịch vụ phong cách iOS Liquid Glass: theo dõi phòng trống, chốt điện nước, xuất hóa đơn PDF/Excel, ký hợp đồng điện tử và quét CCCD/QR ngay trên điện thoại.",
    architecture:
      "Kiến trúc Flutter đa nền tảng (Riverpod, GoRouter, Dio + Hive Cache), đồng bộ thời gian thực qua WebSocket & SSE, tích hợp Google MLKit OCR/QR, bản đồ định vị OpenStreetMap, sinh trắc học & NFC.",
    role: "Lead Mobile & Full-Stack Developer",
    stack: ["Flutter", "Riverpod", "Firebase", "MLKit OCR"],
    preview: { type: "interactive" },
    landing: {
      enabled: true,
      slug: "stayhub",
      heroTitle: "Quản lý nhà trọ thông minh & tự động.",
      heroSubtitle:
        "Theo dõi tỷ lệ lấp đầy, chốt chỉ số điện nước, xuất hóa đơn PDF/Excel và ký hợp đồng điện tử ngay trên điện thoại.",
      playStoreUrl: "https://play.google.com/store",
      highlights: [
        {
          title: "Chốt điện nước & xuất hóa đơn tự động",
          desc: "Tự động tính tiền phòng, dịch vụ, điện nước theo bậc thang và gửi hóa đơn PDF/Excel cho khách thuê trong một chạm.",
        },
        {
          title: "Quét CCCD, QR & ký hợp đồng số",
          desc: "Nhận diện thông tin giấy tờ bằng OCR trên thiết bị, ký hợp đồng điện tử và lưu trữ bảo mật theo từng phòng.",
        },
        {
          title: "Theo dõi doanh thu & sự cố thời gian thực",
          desc: "Cập nhật thanh toán, phiếu bảo trì, chat trực tiếp với cư dân và thông báo nhắc hạn tự động.",
        },
      ],
      privacyEnabled: true,
      appVersion: "1.0.0",
      permissions: ["camera", "location", "photos", "internet"],
      sdks: ["openstreetmap"],
    },
  },
  {
    id: "staynews-app",
    title: "StayNews",
    category: "SaaS",
    year: "2026",
    platform: "Mobile & Web",
    band: "mobile",
    domain: "staynews.vn",
    metric: "Cộng đồng cư dân · StayReels",
    surfaceClass: "bg-[#F0F7FF]",
    inkClass: "text-[#0B172A]",
    mutedClass: "text-slate-600",
    accentHex: "#2563EB",
    appIcon: "/images/staynews/icon.png",
    tagline: "Mạng xã hội cư dân, StayReels & Chợ Pass đồ",
    summary:
      "Ứng dụng kết nối cộng đồng cư dân khu trọ và chung cư: cập nhật bản tin khu vực, xem video ngắn StayReels, mua bán pass đồ nội bộ và nhắn tin thời gian thực.",
    architecture:
      "Flutter kết hợp shader Liquid Glass tùy biến, trình phát video ngắn Chewie/VideoPlayer mượt mà, định vị khu vực cư dân bằng Geolocator/OpenStreetMap và thông báo đẩy Firebase.",
    role: "Lead Mobile Developer & UI Architect",
    stack: ["Flutter", "StayReels", "Liquid Glass", "Firebase"],
    preview: { type: "interactive" },
    landing: {
      enabled: true,
      slug: "staynews",
      heroTitle: "Mạng xã hội cư dân, StayReels & Chợ Pass đồ.",
      heroSubtitle:
        "Kết nối hàng xóm cùng khu vực, khám phá video ngắn StayReels và trao đổi đồ dùng nhanh chóng, an toàn.",
      playStoreUrl: "https://play.google.com/store",
      highlights: [
        {
          title: "Bản tin cư dân theo khu vực",
          desc: "Cập nhật thông báo tòa nhà, sự kiện xung quanh và chia sẻ kinh nghiệm sinh hoạt theo vị trí thực tế.",
        },
        {
          title: "Video ngắn StayReels mượt mà",
          desc: "Đăng tải và lướt video ngắn giới thiệu phòng, review quán ăn và đời sống cư dân chuẩn 60fps.",
        },
        {
          title: "Chợ Pass đồ & chat trực tiếp",
          desc: "Đăng bán, trao đổi đồ gia dụng giữa cư dân cùng khu vực kèm nhắn tin và thông báo tức thì.",
        },
      ],
      privacyEnabled: true,
      appVersion: "1.0.0",
      permissions: ["camera", "location", "photos", "internet"],
      sdks: ["openstreetmap"],
    },
  },
  {
    id: "pulse-saas",
    title: "PHD Pulse Observability",
    category: "SaaS",
    year: "2026",
    platform: "Web & Tablet",
    band: "tablet",
    domain: "pulse.phddeveloper.vn",
    metric: "< 12ms · 28+ Teams",
    surfaceClass: "bg-[#0F172A]",
    inkClass: "text-white",
    mutedClass: "text-slate-400",
    accentHex: "#38BDF8",
    tagline: "Real-time API & Cloud Telemetry",
    summary:
      "Ứng dụng Web SaaS giám sát hiệu năng API thời gian thực, tối ưu chi phí Cloud và cảnh báo độ trễ p99 đa cụm.",
    architecture:
      "Kiến trúc Edge Ingest viết bằng Go kết hợp ClickHouse phân vùng theo chuỗi thời gian, đẩy dữ liệu biểu đồ xuống giao diện Next.js ở tốc độ 60fps không rớt khung hình.",
    role: "Thiết kế UI/UX, Frontend Next.js & Backend Go",
    stack: ["Next.js", "TypeScript", "Go", "ClickHouse", "Tailwind CSS"],
    preview: { type: "interactive" },
  },
  {
    id: "documind-ai",
    title: "DocuMind AI Workspace",
    category: "AI",
    year: "2025",
    platform: "Web & Tablet",
    band: "tablet",
    domain: "ai.documind.vn",
    metric: "4M+ Tài liệu · 1.4s",
    surfaceClass: "bg-[#EAEFEB]",
    inkClass: "text-[#14231A]",
    mutedClass: "text-[#4B6353]",
    accentHex: "#0D9488",
    tagline: "Enterprise Knowledge Retrieval",
    summary:
      "Không gian làm việc Web AI cho doanh nghiệp tra cứu tài liệu nội bộ kèm trích dẫn trực quan theo thời gian thực.",
    architecture:
      "Pipeline hybrid-search kết hợp pgvector và trích dẫn theo từng đoạn văn bản gốc, hỗ trợ phân quyền phòng ban và streaming câu trả lời mượt trên trình duyệt.",
    role: "Full-stack & AI UI Engineering",
    stack: ["Next.js", "TypeScript", "Python", "PostgreSQL"],
    preview: { type: "interactive" },
  },
  {
    id: "ledgerx-web",
    title: "LedgerX Banking Portal",
    category: "FinTech",
    year: "2025",
    platform: "Enterprise Desktop",
    band: "desktop",
    domain: "portal.ledgerx.vn",
    metric: "14.500 TPS · SLA 99.98%",
    surfaceClass: "bg-[#E8EEF5]",
    inkClass: "text-[#0F172A]",
    mutedClass: "text-[#475569]",
    accentHex: "#0369A1",
    tagline: "Institutional Settlement Core",
    summary:
      "Cổng giao dịch tài chính và đối soát sổ cái thời gian thực qua WebSocket nhị phân với bảng điều khiển 60fps.",
    architecture:
      "Lõi đối soát sổ cái kép viết bằng Go & Redis Streams, xác thực đa tầng chuẩn doanh nghiệp và giao diện React 19 tối ưu độ trễ cập nhật từng mili-giây.",
    role: "Principal Web Architect",
    stack: ["React 19", "TypeScript", "Go", "WebSockets", "Redis"],
    preview: { type: "interactive" },
  },
  {
    id: "omnierp-portal",
    title: "OmniERP Retail Web",
    category: "SaaS",
    year: "2024",
    platform: "Enterprise Desktop",
    band: "desktop",
    domain: "erp.omniretail.vn",
    metric: "420+ Chi nhánh",
    surfaceClass: "bg-[#F3F4F6]",
    inkClass: "text-[#111827]",
    mutedClass: "text-[#6B7280]",
    accentHex: "#0284C7",
    tagline: "Multi-Branch Operations Suite",
    summary:
      "Nền tảng Web quản trị tồn kho và bán hàng đa chi nhánh đồng bộ dưới 500ms cho hệ thống bán lẻ toàn quốc.",
    architecture:
      "Thiết kế đồng bộ trạng thái kho theo event-driven trên PostgreSQL & Docker/Kubernetes đa vùng, xử lý mượt hơn 180.000 đơn hàng cao điểm mỗi ngày.",
    role: "Full-stack Lead",
    stack: ["Next.js", "Go", "PostgreSQL", "Docker", "Kubernetes"],
    preview: { type: "interactive" },
  },
];

export function findShowcaseProject(
  projectId: string | null | undefined,
): ShowcaseProject | undefined {
  if (!projectId) return undefined;
  return SHOWCASE_PROJECTS.find((p) => p.id === projectId);
}

export function getDefaultProjectForBand(
  band: ProjectBand,
): ShowcaseProject | undefined {
  return SHOWCASE_PROJECTS.find((p) => p.band === band);
}

export function getProjectThumbnailSrc(project: ShowcaseProject): string | null {
  if (project.preview?.type === "slides" && project.preview.slides.length > 0) {
    return project.preview.slides[0].src;
  }
  if (project.preview?.type === "video" && project.preview.poster) {
    return project.preview.poster;
  }
  return null;
}

export function hasCustomDeviceMedia(
  project: ShowcaseProject | undefined,
): boolean {
  if (!project?.preview) return false;
  if (project.preview.type === "slides") {
    return project.preview.slides.length > 0;
  }
  return project.preview.type === "video" && Boolean(project.preview.src);
}
