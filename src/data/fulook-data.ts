export interface FulookPermissionRow {
  permission: string;
  androidApi: string;
  category: string;
  required: "Cần khi dùng tính năng" | "Bắt buộc mạng/tuỳ chọn" | "Tương thích Android cũ";
  purposeVi: string;
  purposeEn: string;
  sharedWithThirdParty: string;
}

export interface FulookThirdPartySdk {
  name: string;
  packageName: string;
  scope: string;
  dataProcessedVi: string;
  dataProcessedEn: string;
  optOutVi: string;
  policyUrl: string;
  policyLabel: string;
}

export interface FulookDataSafetyRow {
  dataTypeVi: string;
  dataTypeEn: string;
  collected: "Không thu thập lên máy chủ nhà phát triển" | "Chỉ SDK bên thứ ba (bản miễn phí)";
  shared: string;
  purposeVi: string;
  ephemeralOrLocal: string;
}

export const FULOOK_META = {
  appName: "Fulook",
  displayTitle: "Fulook — Camera GPS Hiện Trường & Tài Liệu",
  shortTagline: "Camera GPS · Ngoại tuyến · Tài liệu PDF",
  version: "1.0.0",
  platform: "Android & iOS",
  developerName: "PHD Developer",
  developerWebsite: "https://phddeveloper.vn",
  canonicalShowcasePath: "/fulook",
  canonicalPrivacyPath: "/fulook/privacy-policy",
  effectiveDateVi: "12 tháng 12, 2026",
  effectiveDateEn: "December 12, 2026",
  iconPath: "/images/fulook/icon.png",
  logoColorPath: "/images/fulook/logo-color.png",
  wordmarkPath: "/images/fulook/wordmark.png",
  iconWhitePath: "/images/fulook/icon-white.png",
} as const;

export const FULOOK_STAMP_STYLES = [
  {
    id: 0,
    name: "1. Hiện đại",
    short: "Hiện đại",
    desc: "Đồng hồ lớn rõ nét, thanh nhấn màu thương hiệu và địa chỉ tự động.",
  },
  {
    id: 1,
    name: "2. Tối giản",
    short: "Tối giản",
    desc: "Một cột gọn nhẹ ở góc khung hình, giữ tối đa diện tích hiện trường.",
  },
  {
    id: 2,
    name: "3. Kỹ thuật",
    short: "Kỹ thuật",
    desc: "Font đơn cách hiển thị tọa độ DEC/DMS/UTM, cao độ MSL & hướng la bàn.",
  },
  {
    id: 3,
    name: "4. Nghiệm thu",
    short: "Nghiệm thu",
    desc: "Đóng dấu tên dự án, người giám sát, bộ đếm ảnh và ghi chú công trình.",
  },
  {
    id: 4,
    name: "5. Bản đồ mini",
    short: "Bản đồ mini",
    desc: "Nhúng trực tiếp khung bản đồ OpenStreetMap mờ sương ngay trên ảnh.",
  },
] as const;

export const FULOOK_THEMES = [
  {
    id: "soft",
    name: "Sáng dịu",
    bgHex: "#F6F1E7",
    cardHex: "#FDFBF7",
    inkHex: "#1C1917",
    note: "Nền giấy alabaster giảm chói ngoài trời nắng gắt",
  },
  {
    id: "white",
    name: "Sáng trắng",
    bgHex: "#FFFFFF",
    cardHex: "#F4F4F5",
    inkHex: "#0F172A",
    note: "Tương phản cao chuẩn tài liệu khảo sát & nghiệm thu",
  },
  {
    id: "dark",
    name: "Tối dịu",
    bgHex: "#0E141B",
    cardHex: "#1B2633",
    inkHex: "#F1F5F9",
    note: "Chống lóa khi giám sát công trường ban đêm hoặc hầm mỏ",
  },
] as const;

export const FULOOK_PERMISSIONS: FulookPermissionRow[] = [
  {
    permission: "android.permission.CAMERA",
    androidApi: "API 21+",
    category: "Máy ảnh",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Chụp ảnh hiện trường, quay video đóng dấu GPS và quét tài liệu khi người dùng chủ động mở ứng dụng. Tuyệt đối không chụp ngầm ở chế độ nền.",
    purposeEn:
      "Captures field photos, records GPS-watermarked video, and scans documents strictly while you actively use the camera. Never captures in the background.",
    sharedWithThirdParty: "Không — tệp lưu 100% cục bộ trên thiết bị",
  },
  {
    permission: "android.permission.RECORD_AUDIO",
    androidApi: "API 21+",
    category: "Micro",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Thu âm thanh kèm video khảo sát khi bạn nhấn quay video. Không tự động ghi âm hay phân tích giọng nói.",
    purposeEn:
      "Records audio alongside field survey videos only when you press record. Never records ambient audio in the background.",
    sharedWithThirdParty: "Không — lưu cục bộ trong tệp video của bạn",
  },
  {
    permission: "android.permission.ACCESS_FINE_LOCATION & ACCESS_COARSE_LOCATION",
    androidApi: "API 21+",
    category: "Vị trí GPS (Khi dùng ứng dụng)",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Lấy tọa độ chính xác/tương đối, độ cao MSL, tín hiệu vệ tinh GNSS và phát hiện Fake GPS để đóng dấu lên ảnh/video. Không yêu cầu quyền vị trí nền (ACCESS_BACKGROUND_LOCATION).",
    purposeEn:
      "Obtains foreground GPS coordinates, MSL altitude, GNSS satellite telemetry, and mock-location integrity checks to stamp onto photos/videos. Background location is never requested.",
    sharedWithThirdParty:
      "Chỉ gửi tọa độ (không kèm danh tính) tới OpenStreetMap/Nominatim hoặc Open-Meteo khi bạn bật tra cứu địa chỉ/bản đồ/thời tiết trực tuyến",
  },
  {
    permission:
      "READ_MEDIA_IMAGES, READ_MEDIA_VIDEO, READ_MEDIA_VISUAL_USER_SELECTED",
    androidApi: "Android 13–14+ (API 33+)",
    category: "Ảnh & Video",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Hiển thị ảnh/video hiện trường trong Thư viện Fulook, kiểm tra chữ ký SHA-256, tạo báo cáo PDF và cho phép bạn chọn logo thương hiệu riêng để gắn lên tem.",
    purposeEn:
      "Displays captured field media inside Fulook Gallery, verifies SHA-256 integrity, generates offline PDF reports, and lets you pick a custom brand logo image.",
    sharedWithThirdParty: "Không — không tải lên bất kỳ máy chủ nào",
  },
  {
    permission: "READ_EXTERNAL_STORAGE (≤ API 32) & WRITE_EXTERNAL_STORAGE (≤ API 29)",
    androidApi: "Android 5–12",
    category: "Bộ nhớ lưu trữ cũ",
    required: "Tương thích Android cũ",
    purposeVi:
      "Lưu ảnh và video đã đóng dấu vào thư viện hệ thống trên các thiết bị chạy phiên bản Android cũ trước Scoped Storage.",
    purposeEn:
      "Saves stamped photos and videos to the device gallery on legacy Android versions prior to Scoped Storage.",
    sharedWithThirdParty: "Không — lưu cục bộ trên thiết bị",
  },
  {
    permission: "android.permission.INTERNET",
    androidApi: "API 21+",
    category: "Kết nối Internet",
    required: "Bắt buộc mạng/tuỳ chọn",
    purposeVi:
      "Hiển thị quảng cáo Google AdMob ở phiên bản miễn phí, xác thực gói Fulook Pro qua Google Play Billing, tra cứu địa chỉ chi tiết qua Nominatim/Geocoder, tải ô bản đồ OpenStreetMap (cache offline) và lấy nhiệt độ/áp suất từ Open-Meteo khi thiết bị không có cảm biến phần cứng.",
    purposeEn:
      "Loads Google AdMob ads in the free tier, validates Fulook Pro purchases via Google Play Billing, fetches street-level reverse geocoding (Nominatim/Geocoder), caches OpenStreetMap tiles, and optionally retrieves weather pressure/temperature from Open-Meteo.",
    sharedWithThirdParty: "Xem chi tiết danh sách SDK & dịch vụ bên thứ ba ở Mục 6",
  },
];

export const FULOOK_THIRD_PARTY_SDKS: FulookThirdPartySdk[] = [
  {
    name: "Google AdMob (Google Mobile Ads)",
    packageName: "Dịch vụ quảng cáo của Google LLC",
    scope: "Chỉ hoạt động ở phiên bản Miễn phí (tắt hoàn toàn trên Fulook Pro)",
    dataProcessedVi:
      "Mã định danh quảng cáo Android (Advertising ID / AAID), địa chỉ IP (ước lượng vị trí chung), thông số thiết bị, nhật ký chẩn đoán sự cố và dữ liệu tương tác quảng cáo nhằm phục vụ quảng cáo phù hợp và giới hạn tần suất hiển thị.",
    dataProcessedEn:
      "Android Advertising ID (AAID), IP address (coarse region), device parameters, diagnostics/crash metrics, and ad interaction events to serve ads.",
    optOutVi:
      "Bạn có thể đặt lại hoặc tắt Cá nhân hóa quảng cáo trong Cài đặt Android → Google → Quảng cáo, hoặc nâng cấp Fulook Pro để tắt quảng cáo hoàn toàn.",
    policyUrl: "https://policies.google.com/privacy",
    policyLabel: "Chính sách Quyền riêng tư của Google & AdMob",
  },
  {
    name: "Google Play Billing (Thanh toán trong ứng dụng)",
    packageName: "Hệ thống thanh toán của Google Play",
    scope: "Chỉ kích hoạt khi người dùng chọn nâng cấp hoặc khôi phục gói Fulook Pro",
    dataProcessedVi:
      "Toàn bộ thông tin thẻ thanh toán, ví điện tử và hóa đơn được Google Play xử lý độc lập. Fulook tuyệt đối không nhận hay lưu số thẻ ngân hàng; ứng dụng chỉ nhận trạng thái quyền sử dụng hợp lệ và lưu cục bộ trên máy.",
    dataProcessedEn:
      "All payment instruments and billing records are handled exclusively by Google Play. Fulook never sees or stores payment card data; it only receives purchase entitlement state.",
    optOutVi:
      "Quản lý, hủy gia hạn hoặc yêu cầu hoàn tiền trực tiếp tại ứng dụng Google Play → Thanh toán và gói thuê bao.",
    policyUrl: "https://payments.google.com/payments/apis-secure/get_legal_document?ldo=0&ldt=privacynotice",
    policyLabel: "Thông báo Quyền riêng tư Google Payments",
  },
  {
    name: "OpenStreetMap & Nominatim",
    packageName: "Dịch vụ bản đồ & tra cứu địa chỉ trực tuyến",
    scope: "Chỉ khi thiết bị có Internet và người dùng bật bản đồ mini hoặc tra cứu tên đường chi tiết",
    dataProcessedVi:
      "Gửi tọa độ địa lý (vĩ độ/kinh độ) hoặc vùng bản đồ qua kết nối mã hóa HTTPS để nhận tên đường hoặc ảnh bản đồ (sau đó lưu cục bộ trên máy). Không gửi tên người dùng, ảnh hay mã định danh thiết bị.",
    dataProcessedEn:
      "Sends geographic coordinates or map tile requests over HTTPS to resolve street addresses or cache offline map tiles. Never linked to personal identity or media.",
    optOutVi:
      "Bật Chế độ Offline trong Cài đặt Fulook để sử dụng hoàn toàn cơ sở dữ liệu địa danh cục bộ mà không gửi truy vấn mạng.",
    policyUrl: "https://osmfoundation.org/wiki/Privacy_Policy",
    policyLabel: "Chính sách Quyền riêng tư OpenStreetMap Foundation",
  },
  {
    name: "Open-Meteo Weather API",
    packageName: "Dịch vụ dữ liệu thời tiết mở",
    scope: "Tùy chọn — chỉ chạy khi bạn bật hiển thị thông số môi trường và thiết bị không có cảm biến phần cứng",
    dataProcessedVi:
      "Gửi tọa độ GPS hiện tại qua HTTPS để nhận nhiệt độ và áp suất khí quyển tham khảo. Dịch vụ không gửi mã định danh cá nhân và lưu bộ nhớ đệm cục bộ để hạn chế truy vấn.",
    dataProcessedEn:
      "Sends coordinates over HTTPS strictly to read temperature and surface pressure when hardware sensors are absent and environmental telemetry is enabled. No user identifier is transmitted.",
    optOutVi:
      "Tắt tùy chọn hiển thị Cảm biến môi trường trong Cài đặt hoặc bật Chế độ Offline.",
    policyUrl: "https://open-meteo.com/en/terms",
    policyLabel: "Điều khoản & Quyền riêng tư Open-Meteo",
  },
];

export const FULOOK_DATA_SAFETY_ROWS: FulookDataSafetyRow[] = [
  {
    dataTypeVi: "Ảnh và Video của người dùng",
    dataTypeEn: "Photos and Videos",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không chia sẻ (trừ khi bạn chủ động nhấn nút Chia sẻ)",
    purposeVi: "Chụp, đóng dấu GPS, quét tài liệu, ký SHA-256 và xuất PDF ngay trên máy",
    ephemeralOrLocal: "100% lưu cục bộ trên thiết bị",
  },
  {
    dataTypeVi: "Âm thanh (khi quay video)",
    dataTypeEn: "Audio (Video Recording)",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không chia sẻ",
    purposeVi: "Ghi âm đồng bộ với video hiện trường",
    ephemeralOrLocal: "100% lưu cục bộ trên thiết bị",
  },
  {
    dataTypeVi: "Vị trí chính xác & Vị trí tương đối (GPS)",
    dataTypeEn: "Precise & Approximate Location",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Chỉ gửi tức thời (không lưu danh tính) tới OSM/Open-Meteo khi dùng tính năng online; vị trí tương đối qua IP bởi AdMob (bản miễn phí)",
    purposeVi: "Đóng dấu tọa độ, địa chỉ, bản đồ mini, kiểm tra Fake GPS & khí áp",
    ephemeralOrLocal: "Xử lý cục bộ / tức thời (Ephemeral) & mã hóa HTTPS",
  },
  {
    dataTypeVi: "Mã định danh thiết bị hoặc mã định danh khác (Advertising ID)",
    dataTypeEn: "Device or Other IDs (AAID)",
    collected: "Chỉ SDK bên thứ ba (bản miễn phí)",
    shared: "Google AdMob (chỉ bản miễn phí — tắt 100% ở Fulook Pro)",
    purposeVi: "Hiển thị quảng cáo, đo lường hiệu quả & chống gian lận quảng cáo",
    ephemeralOrLocal: "Mã hóa khi truyền (TLS/HTTPS) · Có thể đặt lại trong Android Settings",
  },
  {
    dataTypeVi: "Thông tin giao dịch mua hàng trong ứng dụng",
    dataTypeEn: "Purchase History (In-App Billing)",
    collected: "Chỉ SDK bên thứ ba (bản miễn phí)",
    shared: "Google Play Billing xử lý độc lập",
    purposeVi: "Kích hoạt & khôi phục quyền sử dụng Fulook Pro",
    ephemeralOrLocal: "Mã hóa qua Google Play · Fulook không lưu thông tin thẻ",
  },
  {
    dataTypeVi: "Dữ liệu sự cố, hiệu năng & tương tác quảng cáo",
    dataTypeEn: "App Interactions & Diagnostics",
    collected: "Chỉ SDK bên thứ ba (bản miễn phí)",
    shared: "Google AdMob (chỉ bản miễn phí)",
    purposeVi: "Chẩn đoán độ ổn định quảng cáo và ngăn chặn gian lận",
    ephemeralOrLocal: "Mã hóa khi truyền (TLS/HTTPS)",
  },
  {
    dataTypeVi: "Tên, Email, Số điện thoại, Tài khoản đăng nhập",
    dataTypeEn: "Personal Info / Account Credentials",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không yêu cầu đăng ký tài khoản & không thu thập",
    purposeVi: "Ứng dụng dùng ngay không cần đăng nhập (tên dự án/người giám sát trên tem do bạn tự nhập và chỉ lưu trên máy)",
    ephemeralOrLocal: "Không có hệ thống tài khoản máy chủ",
  },
];
