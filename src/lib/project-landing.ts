import {
  SHOWCASE_PROJECTS,
  type AppPermissionKey,
  type AppThirdPartySdkKey,
  type ShowcaseProject,
} from "@/data/showcase-projects";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import type { SiteConfig } from "@/types/site";

export interface PermissionCatalogItem {
  key: AppPermissionKey;
  label: string;
  permission: string;
  androidApi: string;
  category: string;
  purposeVi: string;
  purposeEn: string;
  sharedWithThirdParty: string;
}

export interface SdkCatalogItem {
  key: AppThirdPartySdkKey;
  label: string;
  name: string;
  packageName: string;
  scope: string;
  dataProcessedVi: string;
  dataProcessedEn: string;
  optOutVi: string;
  policyUrl: string;
  policyLabel: string;
}

export const PERMISSION_CATALOG: PermissionCatalogItem[] = [
  {
    key: "camera",
    label: "Máy ảnh (Camera)",
    permission: "android.permission.CAMERA",
    androidApi: "API 21+",
    category: "Máy ảnh",
    purposeVi:
      "Chụp ảnh, quay video và quét tài liệu khi người dùng chủ động mở tính năng chụp. Tuyệt đối không chụp ngầm ở chế độ nền.",
    purposeEn:
      "Captures photos, records video, and scans documents strictly while you actively use the camera. Never captures in the background.",
    sharedWithThirdParty: "Không — tệp lưu cục bộ trên thiết bị",
  },
  {
    key: "microphone",
    label: "Micro (Ghi âm)",
    permission: "android.permission.RECORD_AUDIO",
    androidApi: "API 21+",
    category: "Micro",
    purposeVi:
      "Thu âm thanh kèm video khi bạn nhấn quay video. Không tự động ghi âm hay phân tích giọng nói.",
    purposeEn:
      "Records audio alongside video only when you press record. Never records ambient audio in the background.",
    sharedWithThirdParty: "Không — lưu cục bộ trong tệp video của bạn",
  },
  {
    key: "location",
    label: "Vị trí GPS (Khi dùng app)",
    permission: "android.permission.ACCESS_FINE_LOCATION & ACCESS_COARSE_LOCATION",
    androidApi: "API 21+",
    category: "Vị trí GPS (Khi dùng ứng dụng)",
    purposeVi:
      "Lấy tọa độ và địa chỉ để hiển thị hoặc đóng dấu lên nội dung khi bạn sử dụng tính năng định vị. Không thu thập vị trí nền.",
    purposeEn:
      "Obtains foreground GPS coordinates while using location features. Background location is never requested.",
    sharedWithThirdParty:
      "Chỉ gửi tọa độ tức thời (không kèm danh tính) tới dịch vụ bản đồ/thời tiết nếu bật tính năng trực tuyến",
  },
  {
    key: "photos",
    label: "Thư viện Ảnh & Video",
    permission: "READ_MEDIA_IMAGES, READ_MEDIA_VIDEO, READ_MEDIA_VISUAL_USER_SELECTED",
    androidApi: "Android 5–15+",
    category: "Ảnh & Video",
    purposeVi:
      "Hiển thị, chọn ảnh/logo từ thư viện và lưu tệp ảnh, video hoặc tài liệu PDF vào bộ nhớ thiết bị của bạn.",
    purposeEn:
      "Displays, imports selected media/logos, and saves exported photos, videos, or PDFs to your device gallery.",
    sharedWithThirdParty: "Không — không tải lên bất kỳ máy chủ nào",
  },
  {
    key: "internet",
    label: "Kết nối Internet",
    permission: "android.permission.INTERNET",
    androidApi: "API 21+",
    category: "Kết nối Internet",
    purposeVi:
      "Phục vụ tải dữ liệu bản đồ, quảng cáo (nếu có ở bản miễn phí) và xác thực thanh toán Google Play / App Store.",
    purposeEn:
      "Used for optional map lookups, free-tier ads (if enabled), and Google Play / App Store billing verification.",
    sharedWithThirdParty: "Xem chi tiết tại Mục Dịch vụ bên thứ ba",
  },
];

export const SDK_CATALOG: SdkCatalogItem[] = [
  {
    key: "admob",
    label: "Google AdMob (Quảng cáo)",
    name: "Google AdMob (Google Mobile Ads)",
    packageName: "Dịch vụ quảng cáo của Google LLC",
    scope: "Chỉ hoạt động ở phiên bản Miễn phí (tắt hoàn toàn ở bản Pro)",
    dataProcessedVi:
      "Mã định danh quảng cáo Android (Advertising ID / AAID), địa chỉ IP (ước lượng khu vực), thông số thiết bị, nhật ký chẩn đoán sự cố và dữ liệu tương tác quảng cáo nhằm phục vụ quảng cáo phù hợp.",
    dataProcessedEn:
      "Android Advertising ID (AAID), IP address (coarse region), device parameters, diagnostics, and ad interaction events.",
    optOutVi:
      "Đặt lại hoặc tắt Cá nhân hóa quảng cáo trong Cài đặt Android → Google → Quảng cáo, hoặc nâng cấp bản Pro để tắt quảng cáo.",
    policyUrl: "https://policies.google.com/privacy",
    policyLabel: "Chính sách Quyền riêng tư Google & AdMob",
  },
  {
    key: "play_billing",
    label: "Google Play Billing (Mua gói Pro)",
    name: "Google Play Billing (Thanh toán trong ứng dụng)",
    packageName: "Hệ thống thanh toán của Google Play",
    scope: "Chỉ kích hoạt khi người dùng nâng cấp hoặc khôi phục gói trả phí",
    dataProcessedVi:
      "Toàn bộ thông tin thẻ thanh toán và hóa đơn được Google Play xử lý độc lập. Ứng dụng tuyệt đối không thu thập hay lưu thông tin thẻ ngân hàng.",
    dataProcessedEn:
      "All payment instruments and billing records are handled exclusively by Google Play.",
    optOutVi:
      "Quản lý hoặc hủy gia hạn trực tiếp tại Google Play → Thanh toán và gói thuê bao.",
    policyUrl:
      "https://payments.google.com/payments/apis-secure/get_legal_document?ldo=0&ldt=privacynotice",
    policyLabel: "Thông báo Quyền riêng tư Google Payments",
  },
  {
    key: "openstreetmap",
    label: "OpenStreetMap / Nominatim",
    name: "OpenStreetMap & Nominatim",
    packageName: "Dịch vụ bản đồ & tra cứu địa chỉ trực tuyến",
    scope: "Chỉ khi có Internet và người dùng bật bản đồ hoặc tra cứu địa chỉ",
    dataProcessedVi:
      "Gửi tọa độ địa lý qua HTTPS để nhận tên đường hoặc ảnh bản đồ (sau đó lưu cục bộ). Không gửi tên người dùng, ảnh hay mã thiết bị.",
    dataProcessedEn:
      "Sends geographic coordinates over HTTPS to resolve addresses or map tiles without personal identifiers.",
    optOutVi: "Tắt tính năng tra cứu trực tuyến hoặc bật Chế độ Offline trong ứng dụng.",
    policyUrl: "https://osmfoundation.org/wiki/Privacy_Policy",
    policyLabel: "Chính sách Quyền riêng tư OpenStreetMap",
  },
  {
    key: "open_meteo",
    label: "Open-Meteo (Thời tiết / Khí áp)",
    name: "Open-Meteo Weather API",
    packageName: "Dịch vụ dữ liệu thời tiết mở",
    scope: "Tùy chọn khi bật thông số môi trường và thiết bị không có cảm biến phần cứng",
    dataProcessedVi:
      "Gửi tọa độ GPS qua HTTPS để nhận nhiệt độ và áp suất tham khảo. Không gửi mã định danh cá nhân.",
    dataProcessedEn:
      "Sends coordinates over HTTPS strictly to read temperature and surface pressure without user identifiers.",
    optOutVi: "Tắt hiển thị thông số môi trường trong Cài đặt ứng dụng.",
    policyUrl: "https://open-meteo.com/en/terms",
    policyLabel: "Điều khoản & Quyền riêng tư Open-Meteo",
  },
];

export function slugifyProjectSlug(input: string): string {
  return (
    input
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "du-an"
  );
}

export function getProjectLandingPath(project: ShowcaseProject): string | null {
  if (project.landing?.enabled) {
    const slug = slugifyProjectSlug(project.landing.slug || project.title || project.id);
    if (slug === "fulook") return "/fulook";
    if (slug === "jotlook") return "/jotlook";
    return `/p/${slug}`;
  }
  if (project.detailHref && project.detailHref.startsWith("/")) {
    return project.detailHref;
  }
  return null;
}

export function getProjectPrivacyPath(project: ShowcaseProject): string {
  const slug = slugifyProjectSlug(
    project.landing?.slug || project.title || project.id,
  );
  if (slug === "fulook") return "/fulook/privacy-policy";
  if (slug === "jotlook") return "/jotlook/privacy-policy";
  return `/p/${slug}/privacy-policy`;
}

export function getProjectTermsPath(project: ShowcaseProject): string {
  const slug = slugifyProjectSlug(
    project.landing?.slug || project.title || project.id,
  );
  if (slug === "fulook") return "/fulook/terms";
  if (slug === "jotlook") return "/jotlook/terms";
  return `/p/${slug}/terms`;
}

export function mergeRuntimeConfig(
  runtime: Record<string, unknown> | null,
): SiteConfig {
  if (!runtime) return DEFAULT_SITE_CONFIG;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...runtime,
    brand: {
      ...DEFAULT_SITE_CONFIG.brand,
      ...(typeof runtime.brand === "object" && runtime.brand !== null
        ? (runtime.brand as SiteConfig["brand"])
        : {}),
    },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...(typeof runtime.contact === "object" && runtime.contact !== null
        ? (runtime.contact as SiteConfig["contact"])
        : {}),
    },
    showcaseProjects: Array.isArray(runtime.showcaseProjects)
      ? (runtime.showcaseProjects as ShowcaseProject[])
      : DEFAULT_SITE_CONFIG.showcaseProjects,
  };
}

export function findProjectBySlug(
  projects: ShowcaseProject[],
  slug: string,
): ShowcaseProject | undefined {
  const normalized = slugifyProjectSlug(slug);
  return projects.find((p) => {
    const candidate = p.landing?.slug
      ? slugifyProjectSlug(p.landing.slug)
      : slugifyProjectSlug(p.title || p.id);
    if (candidate === normalized || p.id === slug) {
      return Boolean(p.landing?.enabled) || p.id === "fulook-app" || p.id === "jotlook-app";
    }
    return false;
  });
}

export function getDefaultFulookProject(): ShowcaseProject {
  return (
    SHOWCASE_PROJECTS.find((p) => p.id === "fulook-app") ?? SHOWCASE_PROJECTS[0]!
  );
}

export function getDefaultJotlookProject(): ShowcaseProject {
  return (
    SHOWCASE_PROJECTS.find((p) => p.id === "jotlook-app") ?? SHOWCASE_PROJECTS[0]!
  );
}
