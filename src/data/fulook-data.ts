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
  collected:
    | "Không thu thập lên máy chủ nhà phát triển"
    | "Chỉ SDK bên thứ ba (bản miễn phí)"
    | "Google Play / App Store xử lý thanh toán";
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
  developerWebsite: "https://phd.ap.vn",
  canonicalShowcasePath: "/fulook",
  canonicalPrivacyPath: "/fulook/privacy-policy",
  effectiveDateVi: "12 tháng 12, 2026",
  effectiveDateEn: "December 12, 2026",
  iconPath: "/images/fulook/icon.png",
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
    collected: "Google Play / App Store xử lý thanh toán",
    shared: "Google Play Billing / App Store IAP xử lý độc lập",
    purposeVi: "Kích hoạt & khôi phục quyền sử dụng Fulook Pro",
    ephemeralOrLocal: "Mã hóa qua cửa hàng ứng dụng · Fulook không lưu thông tin thẻ",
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

export const FULOOK_SUPPORT = {
  supportPath: "/fulook#ho-tro",
  privacyPath: "/fulook/privacy-policy",
  privacyShortPath: "/fulook/privacy",
  termsPath: "/fulook/terms",
  responseTimeVi: "Phản hồi trong 24 giờ làm việc",
  responseTimeEn: "Within 24 business hours",
} as const;

export interface FulookFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FULOOK_FAQS: FulookFaqItem[] = [
  {
    id: "offline-gps",
    question: "Fulook có hoạt động khi không có Internet hoặc ở vùng mất sóng không?",
    answer:
      "Có. Fulook sử dụng trực tiếp chip vệ tinh GNSS trên thiết bị và cơ sở dữ liệu địa danh cục bộ để lấy tọa độ, cao độ MSL, hướng la bàn và đóng dấu thời gian hoàn toàn ngoại tuyến. Bạn chỉ cần mạng khi bật tra cứu tên đường chi tiết qua OpenStreetMap hoặc tải ô bản đồ mới.",
  },
  {
    id: "integrity-sha256",
    question: "Chữ ký SHA-256 và kiểm tra Fake GPS hoạt động như thế nào?",
    answer:
      "Mỗi ảnh/video chụp trong Fulook được tính mã băm SHA-256 cục bộ trên thiết bị để phát hiện chỉnh sửa tệp sau khi chụp, đồng thời kiểm tra tín hiệu vị trí giả lập (mock location) từ hệ điều hành nhằm tăng tính minh bạch cho hồ sơ nghiệm thu. Mọi kiểm tra diễn ra ngay trên máy, không gửi ảnh lên máy chủ.",
  },
  {
    id: "ads-vs-pro",
    question: "Phiên bản miễn phí có quảng cáo gì và Fulook Pro khác gì?",
    answer:
      "Phiên bản miễn phí hiển thị quảng cáo qua Google AdMob (có sử dụng mã định danh quảng cáo thiết bị theo chính sách của Google) để duy trì phát triển ứng dụng. Khi nâng cấp lên gói Fulook Pro, toàn bộ quảng cáo AdMob được tắt hoàn toàn và mở khóa đầy đủ các tính năng chuyên sâu.",
  },
  {
    id: "billing-restore",
    question: "Thanh toán gói Fulook Pro và khôi phục giao dịch thực hiện ra sao?",
    answer:
      "Mọi giao dịch nâng cấp được xử lý bảo mật trực tiếp qua Google Play Billing (Android) hoặc Apple App Store In-App Purchase (iOS); Fulook không thu thập hay lưu thông tin thẻ thanh toán. Nếu đổi thiết bị hoặc cài lại ứng dụng, bạn chỉ cần đăng nhập đúng tài khoản Google/Apple đã mua và nhấn Khôi phục giao dịch trong ứng dụng.",
  },
  {
    id: "account-local-storage",
    question: "Ứng dụng có yêu cầu đăng ký tài khoản hay đồng bộ ảnh lên cloud không?",
    answer:
      "Không. Fulook dùng ngay không cần tạo tài khoản. Ảnh, video, ghi chú dự án, chữ ký logo và tệp PDF xuất ra được lưu 100% cục bộ trên thiết bị của bạn và chỉ rời khỏi máy khi bạn chủ động nhấn Chia sẻ.",
  },
  {
    id: "delete-data-support",
    question: "Làm thế nào để xóa toàn bộ dữ liệu cục bộ hoặc liên hệ hỗ trợ?",
    answer:
      "Vì dữ liệu lưu hoàn toàn trên thiết bị, bạn có thể xóa từng ảnh/dự án trong Thư viện Fulook hoặc gỡ cài đặt ứng dụng / xóa bộ nhớ ứng dụng trong Cài đặt hệ thống để xóa sạch dữ liệu. Nếu cần hỗ trợ kỹ thuật hoặc hoàn tiền, hãy gửi yêu cầu trực tiếp qua biểu mẫu tại mục Hỗ trợ bên dưới (phản hồi trong 24 giờ làm việc).",
  },
];

export interface FulookTermsSection {
  id: string;
  titleVi: string;
  titleEn: string;
  paragraphsVi: string[];
  paragraphsEn: string[];
}

export const FULOOK_TERMS_SECTIONS: FulookTermsSection[] = [
  {
    id: "acceptance-scope",
    titleVi: "1. Chấp nhận điều khoản & Phạm vi áp dụng",
    titleEn: "1. Acceptance of Terms & Scope",
    paragraphsVi: [
      "Khi tải xuống, cài đặt hoặc sử dụng ứng dụng di động Fulook (trên Android và iOS) do PHD Developer phát triển, bạn xác nhận đã đọc, hiểu và đồng ý tuân thủ các Điều khoản Sử dụng này cùng Chính sách Quyền riêng tư tại https://fulook.phd.ap.vn/privacy-policy.",
      "Fulook là công cụ hỗ trợ chụp ảnh, quay video đóng dấu thời gian/GPS, quét tài liệu PDF và lập hồ sơ hiện trường. Nếu bạn không đồng ý với bất kỳ nội dung nào trong điều khoản này, vui lòng ngừng sử dụng và gỡ cài đặt ứng dụng khỏi thiết bị.",
    ],
    paragraphsEn: [
      "By downloading, installing, or using the Fulook mobile application (for Android and iOS) developed by PHD Developer, you agree to be bound by these Terms of Use and our Privacy Policy available at https://fulook.phd.ap.vn/privacy-policy.",
      "Fulook is a utility designed for GPS-stamped field photography, video recording, document scanning, and offline PDF reporting. If you do not agree with these terms, please discontinue use and uninstall the application.",
    ],
  },
  {
    id: "ownership-local-storage",
    titleVi: "2. Quyền sở hữu nội dung & Lưu trữ cục bộ",
    titleEn: "2. Content Ownership & Local Storage",
    paragraphsVi: [
      "Bạn giữ 100% quyền sở hữu hợp pháp đối với toàn bộ ảnh, video, tài liệu PDF, logo thương hiệu và ghi chú công trình do bạn tạo ra bằng Fulook. Nhà phát triển không thu thập, lưu trữ hay tuyên bố bất kỳ quyền nào đối với tệp phương tiện của bạn.",
      "Mọi dữ liệu ứng dụng được lưu trữ cục bộ trên thiết bị của bạn. Bạn tự chịu trách nhiệm sao lưu các tệp quan trọng trước khi xóa dữ liệu ứng dụng, khôi phục cài đặt gốc hoặc gỡ cài đặt Fulook.",
    ],
    paragraphsEn: [
      "You retain 100% ownership and legal rights to all photos, videos, PDF documents, custom logos, and project notes you capture or generate with Fulook. PHD Developer does not collect, host, or claim any rights over your media files.",
      "All app content is stored locally on your device. You are solely responsible for backing up important files before clearing app storage, resetting your device, or uninstalling Fulook.",
    ],
  },
  {
    id: "gps-sensor-limits",
    titleVi: "3. Giới hạn độ chính xác GPS, Cảm biến & SHA-256",
    titleEn: "3. GPS, Sensor & Integrity Check Limitations",
    paragraphsVi: [
      "Tọa độ GPS, cao độ MSL, hướng la bàn, thời gian thiết bị và thông số môi trường phụ thuộc vào phần cứng điện thoại, điều kiện thu sóng vệ tinh GNSS, nhiễu từ trường và cài đặt hệ thống tại thời điểm ghi hình.",
      "Tính năng kiểm tra vị trí giả lập (Fake GPS) và mã băm SHA-256 chỉ mang tính hỗ trợ đối chiếu kỹ thuật trên thiết bị; Fulook không thay thế thiết bị đo đạc trắc địa chuyên dụng hay chứng thư pháp lý chính thức trừ khi được tổ chức của bạn chấp thuận.",
    ],
    paragraphsEn: [
      "GPS coordinates, MSL altitude, compass heading, device timestamps, and environmental readings depend on your device hardware, GNSS satellite visibility, magnetic interference, and system clock settings at capture time.",
      "Mock-location checks and local SHA-256 hashes are provided as technical verification aids only. Fulook is not a certified surveying instrument and does not constitute standalone legal certification unless accepted by your organization.",
    ],
  },
  {
    id: "free-tier-and-pro",
    titleVi: "4. Bản miễn phí (AdMob) & Gói Fulook Pro (IAP/Billing)",
    titleEn: "4. Free Tier (AdMob) & Fulook Pro (In-App Purchases)",
    paragraphsVi: [
      "Phiên bản Fulook miễn phí được tài trợ bằng quảng cáo từ mạng Google AdMob. Bạn có quyền lựa chọn nâng cấp lên gói Fulook Pro thông qua Google Play Billing (Android) hoặc Apple App Store In-App Purchase (iOS) để tắt hoàn toàn quảng cáo và sử dụng các tính năng mở rộng.",
      "Mọi khoản thanh toán, gia hạn tự động (nếu là gói thuê bao), hủy gói và yêu cầu hoàn tiền đều tuân theo quy định và quy trình xử lý độc lập của Google Play hoặc Apple App Store. Bạn có thể khôi phục gói đã mua trên cùng tài khoản cửa hàng ứng dụng thông qua nút Khôi phục giao dịch.",
    ],
    paragraphsEn: [
      "The free tier of Fulook is supported by advertisements served via Google AdMob. You may optionally upgrade to Fulook Pro via Google Play Billing (Android) or Apple App Store In-App Purchase (iOS) to remove all ads and unlock Pro capabilities.",
      "All billing, auto-renewal management (where applicable), cancellations, and refund requests are processed directly by Google Play or the Apple App Store under their respective terms. Eligible purchases can be restored on the same store account using the in-app Restore Purchases option.",
    ],
  },
  {
    id: "third-party-liability",
    titleVi: "5. Dịch vụ bên thứ ba & Giới hạn trách nhiệm",
    titleEn: "5. Third-Party Services & Limitation of Liability",
    paragraphsVi: [
      "Khi bạn chủ động bật tính năng trực tuyến, Fulook có thể kết nối tới các dịch vụ bên thứ ba gồm Google AdMob, Google Play / App Store Billing, OpenStreetMap/Nominatim và Open-Meteo. Việc sử dụng các dịch vụ này chịu sự điều chỉnh từ chính sách riêng của từng nhà cung cấp tương ứng.",
      "Trong phạm vi tối đa pháp luật cho phép, ứng dụng được cung cấp theo nguyên trạng ('AS IS'). PHD Developer không chịu trách nhiệm đối với thiệt hại gián tiếp, mất dữ liệu thiết bị, sai lệch tín hiệu GPS ngoài tầm kiểm soát hoặc gián đoạn mạng từ bên thứ ba.",
    ],
    paragraphsEn: [
      "When online features or free-tier monetization are active, Fulook interacts with third-party services including Google AdMob, Google Play / App Store Billing, OpenStreetMap/Nominatim, and Open-Meteo, each governed by its own terms and privacy policy.",
      "To the maximum extent permitted by applicable law, Fulook is provided on an 'AS IS' basis. PHD Developer shall not be liable for indirect or consequential damages, local device data loss, external GNSS/sensor inaccuracies, or third-party service outages.",
    ],
  },
  {
    id: "modifications-contact",
    titleVi: "6. Sửa đổi điều khoản & Liên hệ hỗ trợ",
    titleEn: "6. Modifications & Support Contact",
    paragraphsVi: [
      "PHD Developer có thể cập nhật Điều khoản Sử dụng này khi ứng dụng bổ sung tính năng mới hoặc theo yêu cầu của Google Play, Apple App Store và pháp luật hiện hành. Phiên bản mới có hiệu lực ngay khi được công bố trên trang https://fulook.phd.ap.vn/terms.",
      "Mọi câu hỏi về điều khoản, hỗ trợ kỹ thuật, khiếu nại bản quyền hoặc yêu cầu hỗ trợ giao dịch xin gửi trực tiếp qua trang hỗ trợ trực tuyến https://fulook.phd.ap.vn/#ho-tro (thời gian phản hồi trong 24 giờ làm việc).",
    ],
    paragraphsEn: [
      "PHD Developer may update these Terms of Use to reflect new app capabilities, Google Play / Apple App Store requirements, or legal updates. Revised terms take effect upon publication at https://fulook.phd.ap.vn/terms.",
      "For questions regarding these terms, technical support, or purchase inquiries, please submit a request via our support portal at https://fulook.phd.ap.vn/#ho-tro (typical response within 24 business hours).",
    ],
  },
];
