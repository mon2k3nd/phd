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
      appStoreUrl: "",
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
      appVersion: "1.0.0",
      permissions: ["camera", "microphone", "location", "photos", "internet"],
      sdks: ["admob", "play_billing", "openstreetmap", "open_meteo"],
    },
  },
  {
    id: "aura-commerce",
    title: "Aura Maison Storefront",
    category: "E-Commerce",
    year: "2026",
    platform: "Mobile & Web",
    band: "mobile",
    domain: "auramaison.vn",
    metric: "+142% Chuyển đổi",
    surfaceClass: "bg-[#EFEAE1]",
    inkClass: "text-[#1C1917]",
    mutedClass: "text-[#78716C]",
    accentHex: "#92400E",
    tagline: "Editorial Luxury Commerce",
    summary:
      "Website thương mại điện tử thời trang cao cấp với trải nghiệm chuyển trang mượt, giỏ hàng tức thì và tốc độ LCP 0.6s.",
    architecture:
      "Streaming SSR kết hợp Edge Caching theo khu vực, thanh toán Stripe/VietQR bất đồng bộ và pipeline ảnh AVIF tự động giúp duy trì điểm Core Web Vitals tối đa.",
    role: "Full-stack Web Developer & Motion Design",
    stack: ["Next.js", "Motion", "Stripe / VietQR", "PostgreSQL"],
    preview: { type: "interactive" },
  },
  {
    id: "veloce-studio",
    title: "Veloce Interactive Launch",
    category: "E-Commerce",
    year: "2025",
    platform: "Mobile & Web",
    band: "mobile",
    domain: "veloce.studio",
    metric: "100/100 Web Vitals",
    surfaceClass: "bg-[#18181B]",
    inkClass: "text-zinc-50",
    mutedClass: "text-zinc-400",
    accentHex: "#38BDF8",
    tagline: "Kinetic Product Flagship",
    summary:
      "Trang ra mắt sản phẩm công nghệ tương tác tinh gọn với chuyển động GPU mượt, typography sắc nét và tỉ lệ đặt trước 18%.",
    architecture:
      "Chuyển động thuần GPU transform/opacity kết hợp pre-rendered asset nhẹ dưới 420KB, giúp trang đạt 100 điểm hiệu năng cả trên thiết bị di động tầm trung.",
    role: "Creative Frontend Developer",
    stack: ["Next.js", "Motion", "Lenis", "Canvas"],
    preview: { type: "interactive" },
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
