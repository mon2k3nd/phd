import type {
  FulookDataSafetyRow,
  FulookFaqItem,
  FulookPermissionRow,
  FulookTermsSection,
  FulookThirdPartySdk,
} from "@/data/fulook-data";

export const JOTLOOK_META = {
  appName: "Jotlook",
  displayTitle: "Jotlook — Nhật Ký Ảnh Giọt Nước Sống & Hộp Thời Gian",
  shortTagline: "Nhật ký ảnh · 4.5s Âm thanh · 100% Ngoại tuyến",
  version: "2.0.0",
  packageId: "com.phd.jotlook",
  platform: "Android & iOS",
  developerName: "PHD Developer",
  developerWebsite: "https://phddeveloper.vn",
  canonicalShowcasePath: "/jotlook",
  canonicalPrivacyPath: "/jotlook/privacy-policy",
  effectiveDateVi: "24 tháng 12, 2026",
  effectiveDateEn: "December 24, 2026",
  iconPath: "/images/jotlook/icon.png",
} as const;

export const JOTLOOK_PERMISSIONS: FulookPermissionRow[] = [
  {
    permission: "android.permission.CAMERA",
    androidApi: "API 21+",
    category: "Máy ảnh (Camera)",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Chụp khoảnh khắc 1:1 khung giọt hữu cơ và quay clip LIVE 3 giây ngay khi người dùng mở Camera. Không chụp ngầm dưới nền.",
    purposeEn:
      "Captures 1:1 organic droplet photos and 3-second LIVE clips strictly when you open the in-app camera. Never captures in the background.",
    sharedWithThirdParty: "Không — lưu 100% cục bộ trong kho riêng ứng dụng",
  },
  {
    permission: "android.permission.RECORD_AUDIO",
    androidApi: "API 21+",
    category: "Micro (Ghi âm môi trường)",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Thu tối đa 4.5–5 giây âm thanh không gian khi bạn nhấn giữ nút chụp hoặc tạo ghi âm kỷ niệm. Bị từ chối vẫn cho phép chụp ảnh tĩnh bình thường.",
    purposeEn:
      "Records up to 4.5–5s of ambient sound only while holding shutter or recording an audio note. Still-photo capture continues cleanly if denied.",
    sharedWithThirdParty: "Không — tệp âm thanh giữ riêng trong bộ nhớ máy",
  },
  {
    permission: "android.permission.ACCESS_FINE_LOCATION & ACCESS_COARSE_LOCATION",
    androidApi: "API 21+",
    category: "Vị trí GPS (Tùy chọn, tắt mặc định)",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Tắt mặc định (autoGpsTag = false). Chỉ xin khi bạn chủ động gắn địa điểm lên kỷ niệm hoặc xem cụm điểm trên Bản đồ kỷ niệm; chia sẻ mặc định tự động gỡ GPS/EXIF nhạy cảm.",
    purposeEn:
      "Disabled by default (autoGpsTag = false). Requested only when you opt to tag a location or open the Memory Map; public sharing strips sensitive GPS/EXIF by default.",
    sharedWithThirdParty:
      "Không chia sẻ định danh cá nhân; chỉ tải mảnh bản đồ tĩnh nếu bạn mở Bản đồ ở chế độ trực tuyến",
  },
  {
    permission: "READ_MEDIA_IMAGES / WRITE_EXTERNAL_STORAGE (maxSdk 32)",
    androidApi: "Android 5–15+",
    category: "Thư viện Ảnh",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Nhập ảnh có sẵn từ thiết bị vào nhật ký Jotlook hoặc xuất Signature Card, sách PDF và bản sao lưu khi bạn yêu cầu.",
    purposeEn:
      "Imports existing device photos into Jotlook spaces and saves Signature Cards, Memory Book PDFs, or backups when explicitly triggered.",
    sharedWithThirdParty: "Không — không tải ảnh lên bất kỳ máy chủ nào",
  },
  {
    permission: "android.permission.USE_BIOMETRIC",
    androidApi: "API 28+",
    category: "Sinh trắc học (Vân tay / Face ID)",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Mở khóa nhanh kho nhật ký và Hộp Thời Gian kết hợp với mã PIN 6 số PBKDF2 trên thiết bị.",
    purposeEn:
      "Optional biometric unlock paired with your local PBKDF2 6-digit PIN for private spaces and Time Capsules.",
    sharedWithThirdParty: "Không — xác thực do hệ điều hành xử lý cục bộ",
  },
  {
    permission: "POST_NOTIFICATIONS & RECEIVE_BOOT_COMPLETED",
    androidApi: "API 33+ / API 21+",
    category: "Thông báo cục bộ",
    required: "Cần khi dùng tính năng",
    purposeVi:
      "Tùy chọn nhắc viết nhật ký nhẹ nhàng hoặc báo khi Hộp Thời Gian đến ngày mở niêm phong (nhắc chung chung, không làm lộ nội dung thư).",
    purposeEn:
      "Optional local reminders for daily journaling or Time Capsule unlock dates with neutral notification copy that never leaks private contents.",
    sharedWithThirdParty: "Không — lập lịch hoàn toàn nội bộ trên thiết bị",
  },
  {
    permission: "android.permission.INTERNET",
    androidApi: "API 21+",
    category: "Kết nối mạng (Chỉ dùng cho OpenStreetMap)",
    required: "Bắt buộc mạng/tuỳ chọn",
    purposeVi:
      "Chỉ sử dụng khi bạn mở màn Bản đồ và chưa bật chế độ Bản đồ ngoại tuyến. Luồng chụp, nhật ký, Hộp Thời Gian, Recap và sao lưu hoạt động 100% không cần Internet.",
    purposeEn:
      "Used solely for optional OpenStreetMap tile loading when offline-only map mode is off. Core capture, diary, Time Capsules, Recap, and backup work 100% offline.",
    sharedWithThirdParty: "OpenStreetMap tile CDN (không gửi tài khoản hay ảnh)",
  },
];

export const JOTLOOK_THIRD_PARTY_SDKS: FulookThirdPartySdk[] = [
  {
    name: "OpenStreetMap (Mảnh bản đồ tĩnh tùy chọn)",
    packageName: "Dịch vụ bản đồ cộng đồng · Hỗ trợ tắt mạng 1 chạm",
    scope:
      "Chỉ kích hoạt khi người dùng mở tab Bản đồ và chưa bật chế độ Ngoại tuyến",
    dataProcessedVi:
      "Thiết bị gửi yêu cầu tải ảnh mảnh bản đồ (tile PNG) theo vùng đang xem từ tile.openstreetmap.org, kèm ghi công bắt buộc © OpenStreetMap contributors. Tuyệt đối không đính kèm ảnh, ghi chú, tên người dùng hay danh sách kỷ niệm.",
    dataProcessedEn:
      "Fetches static map tiles for the visible viewport from tile.openstreetmap.org when online maps are enabled. No photos, diary notes, or personal identifiers are ever transmitted.",
    optOutVi:
      "Bật tùy chọn 'Bản đồ ngoại tuyến (Tắt tải mạng)' ngay trong Cài đặt Jotlook để ngắt hoàn toàn kết nối mạng.",
    policyUrl: "https://osmfoundation.org/wiki/Privacy_Policy",
    policyLabel: "Chính sách Quyền riêng tư OpenStreetMap",
  },
];

export const JOTLOOK_DATA_SAFETY_ROWS: FulookDataSafetyRow[] = [
  {
    dataTypeVi: "Ảnh, LIVE 3s, 4.5s Âm thanh & Ghi chú",
    dataTypeEn: "Photos, LIVE Clips, 4.5s Audio & Journal Notes",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không chia sẻ với bên thứ ba",
    purposeVi:
      "Lưu trữ 100% ngoại tuyến trong bộ nhớ riêng ứng dụng; chỉ rời máy khi bạn chủ động chia sẻ thiệp hoặc xuất sao lưu.",
    ephemeralOrLocal: "Lưu cục bộ + Hỗ trợ sao lưu mã hóa AES-GCM-256 (.jlbak)",
  },
  {
    dataTypeVi: "Vị trí địa lý (GPS tùy chọn)",
    dataTypeEn: "Optional Foreground Location (GPS)",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không chia sẻ — tự động gỡ khỏi ảnh khi xuất công khai",
    purposeVi:
      "Tắt mặc định; chỉ dùng khi bạn bật gắn địa danh cho kỷ niệm hoặc xem cụm điểm trên Bản đồ.",
    ephemeralOrLocal: "Lưu cục bộ · Có nút gỡ GPS/EXIF khi chia sẻ",
  },
  {
    dataTypeVi: "Mã PIN 6 số & Hộp Thời Gian",
    dataTypeEn: "6-Digit App Lock PIN & Time Capsules",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không chia sẻ",
    purposeVi:
      "Bảo vệ không gian riêng tư và thư gửi tương lai bằng hàm băm PBKDF2 / khóa Keystore thiết bị.",
    ephemeralOrLocal: "Xử lý & bảo vệ hoàn toàn trên thiết bị (NSPrivacyTracking = false)",
  },
  {
    dataTypeVi: "Chẩn đoán chất lượng cục bộ",
    dataTypeEn: "On-device Diagnostic Counters",
    collected: "Không thu thập lên máy chủ nhà phát triển",
    shared: "Không chứa ảnh, văn bản, tọa độ hay mã định danh",
    purposeVi:
      "Chỉ lưu bộ đếm hiệu năng cục bộ giúp kiểm tra ổn định; người dùng xem và xóa sạch bất kỳ lúc nào.",
    ephemeralOrLocal: "Lưu cục bộ · Có nút Xóa bộ đếm 1 chạm",
  },
];

export const JOTLOOK_FAQS: FulookFaqItem[] = [
  {
    id: "offline-first",
    question: "Jotlook có bắt tạo tài khoản hay đẩy ảnh lên đám mây không?",
    answer:
      "Không. Jotlook vận hành theo triết lý 100% offline-first: không bắt đăng nhập, không chạy máy chủ thu thập ảnh, không chứa quảng cáo và không cài SDK theo dõi hành vi. Toàn bộ ảnh, âm thanh 4.5 giây và ghi chú nằm hoàn toàn trong bộ nhớ riêng trên thiết bị của bạn.",
  },
  {
    id: "droplet-audio",
    question: "Camera Giọt Nước Sống và giữ âm thanh 4.5s hoạt động thế nào?",
    answer:
      "Chạm nhanh để chụp khoảnh khắc qua khung giọt nước hữu cơ hoặc quay clip LIVE 3 giây; nhấn giữ để thu thêm 4.5 giây âm thanh không gian xung quanh. Các bong bóng ảnh nổi mượt theo hiệu ứng vật lý để bạn chạm vào viết nhanh vài dòng cảm xúc hoặc đặt lịch gửi tương lai.",
  },
  {
    id: "multi-space",
    question: "Một ứng dụng có tách riêng được nhật ký của bé, thú cưng và du lịch không?",
    answer:
      "Có. Jotlook hỗ trợ nhiều Không gian (Space) độc lập gồm Góc Lặng (nhật ký cá nhân), Bé yêu (tự tính tuổi chuẩn theo lịch dân sự kể cả năm nhuận), Thú cưng (tách ngày sinh & ngày đón về) và Xê dịch (tự đánh số #01, #02 theo lịch trình kèm Bản đồ kỷ niệm).",
  },
  {
    id: "time-capsule",
    question: "Hộp Thời Gian (Time Capsule) & Signature Card có gì đặc biệt?",
    answer:
      "Bạn có thể niêm phong thư kèm ảnh và âm thanh theo mốc 1 tháng, 6 tháng, 12 tháng hoặc tùy chọn đến 25 năm. Ngoài ra, Jotlook trích xuất màu pixel thực từ ảnh để tạo 5 mẫu Recap (Calendar Poster, Year in Real Color 365 ô, Organic Contact Sheet, Life Receipt, Film Strip) và xuất Sách kỷ niệm PDF A4/A5.",
  },
  {
    id: "backup-security",
    question: "Chuyển điện thoại mới thì khôi phục toàn bộ nhật ký ra sao?",
    answer:
      "Jotlook tích hợp Khóa PIN 6 số (PBKDF2 + Sinh trắc học) và cho phép đóng gói toàn bộ không gian, ảnh, âm thanh gốc thành tệp sao lưu mã hóa chuẩn AES-GCM-256 (.jlbak) kèm checksum SHA-256 hoặc file ZIP để khôi phục nguyên vẹn từ Android sang iOS và ngược lại.",
  },
];

export const JOTLOOK_TERMS_SECTIONS: FulookTermsSection[] = [
  {
    id: "purpose-offline",
    titleVi: "1. Mục đích ứng dụng & Cam kết ngoại tuyến",
    titleEn: "1. Application Purpose & Offline Commitment",
    paragraphsVi: [
      "Jotlook là ứng dụng nhật ký ảnh, âm thanh không gian và tạo Recap kỷ niệm hoạt động theo kiến trúc ưu tiên ngoại tuyến (100% offline-first) trên Android và iOS, được thiết kế và phát triển bởi PHD Developer.",
      "Ứng dụng không yêu cầu đăng ký tài khoản trực tuyến, không chèn quảng cáo (Ads) và không tải ảnh, đoạn thu âm hay ghi chú cá nhân của bạn lên máy chủ bên ngoài.",
    ],
    paragraphsEn: [
      "Jotlook is a 100% offline-first photo, ambient sound diary, and memory recap application built for Android and iOS by PHD Developer.",
      "The app requires no account registration, displays no third-party ads, and never uploads your private photos, audio bites, or journal entries to external developer servers.",
    ],
  },
  {
    id: "ownership-backup",
    titleVi: "2. Quyền sở hữu kỷ niệm & Trách nhiệm sao lưu",
    titleEn: "2. Content Ownership & Local Backup Responsibility",
    paragraphsVi: [
      "Bạn giữ 100% quyền sở hữu trí tuệ và quyền kiểm soát đối với mọi bức ảnh, clip LIVE, đoạn ghi âm, ghi chú, thẻ Recap và tệp PDF xuất ra từ Jotlook.",
      "Do ứng dụng không lưu bản sao trên đám mây nhà phát triển, bạn cần chủ động tạo bản sao lưu định kỳ bằng tệp .jlbak (mã hóa AES-GCM-256 có mật khẩu riêng) hoặc .zip trước khi đổi máy hay gỡ ứng dụng.",
    ],
    paragraphsEn: [
      "You retain 100% ownership and control over all captured photos, LIVE clips, audio bites, notes, Recap cards, and exported PDF memory books.",
      "Because no developer cloud copy is maintained, please create periodic encrypted .jlbak (AES-GCM-256) or .zip backups before switching devices or uninstalling the app.",
    ],
  },
  {
    id: "time-capsule-privacy",
    titleVi: "3. Hộp Thời Gian & Quyền riêng tư khi chia sẻ",
    titleEn: "3. Time Capsules & Share Redaction Controls",
    paragraphsVi: [
      "Tính năng Hộp Thời Gian sử dụng đồng hồ và lịch hệ thống trên thiết bị để xác định mốc mở niêm phong (1/6/12 tháng đến 25 năm). Đồng hồ có thể chịu ảnh hưởng khi người dùng thay đổi thủ công thời gian hệ thống trên thiết bị.",
      "Khi chia sẻ Signature Card, MP4 hoặc PDF ra bên ngoài, Jotlook mặc định ẩn tọa độ GPS, metadata EXIF nhạy cảm và tên đối tượng cho tới khi bạn chủ động cho phép hiển thị.",
    ],
    paragraphsEn: [
      "Time Capsules rely on the local device clock to enforce unlock milestones (1/6/12 months up to 25 years). System clock adjustments on the user's device may affect local unlock evaluation.",
      "When exporting or sharing Signature Cards, MP4 reels, or PDFs, Jotlook strips sensitive GPS coordinates, EXIF metadata, and subject labels by default unless explicitly enabled by you.",
    ],
  },
  {
    id: "license-conduct",
    titleVi: "4. Quyền sử dụng ứng dụng & Hành vi hợp lệ",
    titleEn: "4. License Grant & Acceptable Use",
    paragraphsVi: [
      "Bạn được cấp quyền sử dụng phi độc quyền để cài đặt và sử dụng Jotlook cho mục đích lưu giữ kỷ niệm cá nhân, gia đình hoặc công việc hợp pháp trên thiết bị Android/iOS.",
      "Không được phép dịch ngược, chỉnh sửa mã nhị phân nhằm vượt qua cơ chế khóa bảo vệ hoặc phân phối lại gói ứng dụng dưới danh nghĩa khác.",
    ],
    paragraphsEn: [
      "You are granted a personal, non-exclusive license to use Jotlook on Android and iOS devices for lawful personal and family journaling.",
      "Reverse engineering, tampering with security lock mechanisms, or unauthorized redistribution of the application binary is prohibited.",
    ],
  },
  {
    id: "liability-disclaimer",
    titleVi: "5. Miễn trừ & Giới hạn trách nhiệm",
    titleEn: "5. Disclaimers & Limitation of Liability",
    paragraphsVi: [
      "Các chỉ số khoảng cách trên Bản đồ ký niệm được ước tính theo công thức Haversine giữa các tọa độ hiện có để phục vụ trực quan hóa hành trình, không dùng cho dẫn đường hàng hải hay đo đạc địa chính.",
      "Nhà phát triển không chịu trách nhiệm đối với trường hợp mất dữ liệu do thiết bị hư hỏng, mất mật khẩu tệp sao lưu mã hóa .jlbak hoặc người dùng tự ý xóa bộ nhớ ứng dụng.",
    ],
    paragraphsEn: [
      "Distance figures shown in Memory Map & Life Receipt are Haversine approximations between tagged coordinates for storytelling purposes and must not be used for navigation or surveying.",
      "The developer is not liable for data loss caused by hardware failure, forgotten encrypted .jlbak backup passwords, or manual app storage deletion.",
    ],
  },
  {
    id: "updates-contact",
    titleVi: "6. Cập nhật điều khoản & Kênh hỗ trợ",
    titleEn: "6. Policy Updates & Support Channel",
    paragraphsVi: [
      "PHD Developer có thể cập nhật Điều khoản Sử dụng này khi bổ sung tính năng mới hoặc tuân thủ quy định cập nhật của Google Play Console và Apple App Store.",
      "Mọi yêu cầu hỗ trợ kỹ thuật, khôi phục tính năng hoặc giải đáp quyền riêng tư xin gửi qua trang /jotlook#ho-tro để được phản hồi trong 24 giờ làm việc.",
    ],
    paragraphsEn: [
      "PHD Developer may update these Terms of Use alongside feature releases or Google Play Console and Apple App Store policy updates.",
      "Technical inquiries or privacy requests can be submitted anytime via /jotlook#ho-tro with a 24-business-hour response target.",
    ],
  },
];
