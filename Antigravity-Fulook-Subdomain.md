# Antigravity — Chuyển Fulook sang https://fulook.phd.ap.vn

Bạn là kỹ sư phụ trách dự án PHD Developer. Đọc hết yêu cầu, sau đó kiểm tra mã nguồn, triển khai bản sửa cục bộ, viết kiểm thử, chạy thử và bàn giao bản vá. Đừng dừng ở đề xuất. Báo cáo bằng tiếng Việt. Giữ thay đổi nhỏ, có thể kiểm chứng và hoàn tác được.

## 1. Kết quả người dùng cần thấy

Khi mở https://fulook.phd.ap.vn/ trên trình duyệt, hiện đúng trang Fulook hiện có, thanh địa chỉ giữ nguyên tên miền phụ. Khi tải lại hoặc chia sẻ đường dẫn con, người nhận thấy đúng nội dung. Trang chủ https://phd.ap.vn/ vẫn là PHD Developer. Dùng chung nguồn Next.js và Worker Cloudflare hiện hữu. Không tạo website thứ hai hoặc sao chép giao diện Fulook.

Phạm vi lần này chỉ gồm Fulook. Dự kiến repo mon2k3nd/phd, nhánh production main, Worker phd, Next.js App Router và OpenNext. Xác nhận theo repo thực tế. Worker đã có lần deploy thành công. Lỗi 10143 cũ không phải yêu cầu sửa lần này. Không đổi tên package, Worker, WORKER_SELF_REFERENCE hay chạy lại migrate chỉ để thêm subdomain. Ảnh cuối về truy cập tên miền chính từng báo NXDOMAIN. Tình trạng hiện tại chưa xác minh. DNS lỗi vẫn có thể làm và thử bản sửa cục bộ, nhưng chưa được chuyển người dùng thật.

## 2. Bảo vệ dự án và dữ liệu

- Đọc hướng dẫn dự án và kiểm tra repo, HEAD, nhánh, trạng thái Git cùng các thay đổi chưa commit. Không in URL chứa token. Nếu đúng dự án, ưu tiên worktree riêng và nhánh mới fix/fulook-subdomain. Nếu không dùng được worktree, tạo bản sao cô lập. Giữ nguyên thư mục gốc và mọi thay đổi của tôi. Nếu thay đổi đang làm ảnh hưởng định tuyến, đối chiếu và chỉ sao chép phần nguồn cần thiết vào bản làm việc. Báo nếu bản thử chỉ phản ánh HEAD.
- Không chạy reset --hard, clean -fd, stash tự động, xóa lockfile, cài --force hoặc nâng cấp hàng loạt. Không sao chép bí mật, ghi đè .env, hạ bảo mật, tắt xác thực hay bỏ qua lỗi build. Đọc scripts trước khi chạy. Không gửi email thật, ghi dữ liệu thật hoặc đăng nhập bằng tài khoản production.
- Không push, deploy thật, đổi thiết lập Vercel, Cloudflare, iNET, Google Play, AdMob, DNS, email, tên miền hoặc dịch vụ trả phí trong nhiệm vụ này. Không tác động Worker stayhub. Chỉ làm trong bản sao và bàn giao hướng dẫn phát hành riêng.
- Giữ nguyên layout, animation, font, màu, ảnh, chữ, ngôn ngữ, giao diện mobile, nút tải app, liên kết Google Play và nội dung chính sách. Không tự tạo trang hay mã quảng cáo. Không chuyển Next.js sang static export vì dự án có API và các trang động.

## 3. Khảo sát trước khi sửa

1. Đọc package.json, lockfile, next.config.*, proxy.ts hoặc middleware.ts, app hay src/app, layout, metadata, sitemap, robots, cấu hình OpenNext, Wrangler và các quy tắc redirect hiện tại. Xác nhận những gì thực sự tồn tại. Tìm các chỗ sinh URL từ /fulook, /p/fulook, tên miền chính, địa chỉ Vercel, Link, router, location, fetch, metadataBase, canonical, Open Graph và dữ liệu có cấu trúc.
2. Lập bảng đường dẫn hiện có, trang trả về, mã HTTP và redirect. Kiểm tra /fulook/privacy với /fulook/privacy-policy có trỏ cùng nội dung hay khác nhau. Kiểm tra /p/fulook và các trang con có phải bản sao không. Không suy đoán theo tên.
3. Xác định URL nào được ứng dụng di động hoặc liên kết ngoài dùng trực tiếp. Kiểm tra API, session, cookies, callback, Origin, CORS, CSP, CSRF, Next Image, service worker và manifest nếu có. Phân biệt điều hướng trong Fulook với nút về PHD. Ghi nhận baseline trước khi sửa bằng test/build đang có nếu an toàn.
4. Xác định phiên bản Next.js và adapter. Đối chiếu tính tương thích của cách định tuyến đã chọn với đúng phiên bản. Đừng mặc định next dev chạy được là Workers cũng chạy được.

## 4. Bảng ánh xạ bắt buộc

| URL công khai trên fulook.phd.ap.vn | Nội dung dùng lại trong app |
|---|---|
| / | /fulook |
| /privacy | /fulook/privacy |
| /privacy-policy | /fulook/privacy-policy |
| /terms | /fulook/terms |
| /studio | /fulook/studio với nguyên cơ chế bảo vệ |

- Chỉ ánh xạ route có thật. Với đường dẫn đang là alias, giữ đúng đích tương đương trên host mới và tránh chuyển ngược về tên miền chính. Nếu hai trang chính sách có nội dung khác nhau, bảo toàn cả hai. Nếu có thêm route Fulook thực sự liên quan, kiểm tra rồi bổ sung từng route và test. Không tự đưa /p/fulook hoặc các trang sản phẩm khác vào chuyển hướng.
- Trên fulook.phd.ap.vn, các liên kết trong Fulook phải mở đúng /, /privacy, /privacy-policy, /terms và /studio theo chức năng hiện tại, không sinh /fulook/fulook. Nút về PHD phải về https://phd.ap.vn/ khi chạy chính thức. Các URL ngoài như Google Play giữ nguyên. Loại bỏ đường dẫn sai ở nguồn tạo link. Với điều hướng khác origin, dùng điều hướng trình duyệt thích hợp.
- Không công khai Studio dưới tên miền mới nếu không xác minh được bảo vệ đăng nhập tương đương. Trong trường hợp đó, giữ Studio trên URL cũ và không chuyển hướng URL cũ của Studio. Báo rõ ngoại lệ. Không tự mở rộng phạm vi cookie ra toàn bộ .phd.ap.vn. Không truyền token qua query để chia sẻ phiên.
- Trên tên miền phụ, đường dẫn lạ phải trả đúng 404, không trả trang chủ PHD với HTTP 200. Không vô tình hiển thị trang Jotlook, Stayhub, Type Studio hoặc khu quản trị khác. Chỉ cho phép API và tài nguyên thực sự cần cho Fulook trên host mới. Không làm thay đổi hành vi các API hiện hữu trên host chính.

## 5. Cách triển khai

- Ưu tiên tái sử dụng cơ chế định tuyến sẵn có của dự án. Dùng rewrite nội bộ có điều kiện khớp chính xác host fulook.phd.ap.vn và từng đường dẫn công khai. Nếu dùng next.config rewrites, cân nhắc beforeFiles để / không bị trang chủ PHD chiếm trước. Nếu cần proxy hoặc middleware để giới hạn route, tích hợp vào điểm vào hiện hữu, bảo toàn matcher, xác thực và thứ tự xử lý. Không tạo hai lớp redirect trùng chức năng. Không sửa nội dung build tự sinh.
- Chỉ dùng host cố định trong danh sách cho phép. Với điều kiện regex, escape dấu chấm và khớp toàn bộ hostname. Không dùng contains, không lấy host hoặc URL chuyển hướng từ query hay header chuyển tiếp chưa xác minh. Không thay đổi cách xử lý localhost, Vercel, workers.dev hay preview ngoài phạm vi test. Không kiểm tra host bằng JavaScript phía client rồi mới đổi trang.
- Giữ nguyên query, tham số lặp, ký tự có dấu và encoding. Kiểm tra fragment bằng trình duyệt vì server không nhận phần sau dấu #. Kiểm tra trailing slash, request prefetch và RSC. Không khiến đổi trang bị nháy nội dung PHD, lỗi hydration, lỗi usePathname hoặc tải sai dữ liệu khi bấm Back/Forward.
- Không thêm tiền tố /fulook vào /_next/*, API, ảnh, CSS, JS, font, favicon hay tài nguyên công khai. Kiểm tra đặc biệt /api/fulook/seasonal-icon, /api/fulook-studio/app, /api/fulook-studio/assets và /api/contact nếu được dùng. Giữ nguyên method, body và xử lý lỗi. Không chuyển hướng POST, PUT, PATCH, DELETE, OPTIONS, callback đăng nhập hoặc webhook sang host khác.
- Với API dùng chung, giữ nguyên kiểm tra quyền ở handler phía máy chủ trước và sau rewrite. Xác minh đường dẫn /studio mới không vượt qua matcher chỉ bảo vệ /fulook/studio cũ. Chỉ cập nhật danh sách origin đáng tin khi thực sự cần. Không dùng CORS * cho phiên đăng nhập.
- Kiểm tra cache tách biệt theo host và đường dẫn. Tải xen kẽ trang chủ và Fulook để phát hiện trả nhầm HTML, metadata hoặc dữ liệu RSC. Không cache công khai phản hồi cá nhân hóa hoặc có session. Tránh biến toàn site thành render động vì đọc host trong root layout. Chọn thay đổi hẹp nhất.

## 6. Phát hành từng bước để không làm hỏng link cũ

Tạo tùy chọn chuyển đổi rõ ràng, ưu tiên cơ chế dự án đã có. Nếu cần cờ mới, có thể dùng FULOOK_DOMAIN_MODE với các giá trị preview, temporary và permanent. Mặc định preview khi thiếu hoặc giá trị lạ. Ghi rõ cờ được đọc lúc build hay runtime và thao tác cần thiết để thay đổi có hiệu lực. Không bắt buộc ba cờ riêng biệt.

- preview — Tên miền phụ có thể phục vụ Fulook khi được gắn vào Worker. Giữ nguyên toàn bộ URL, liên kết chính, canonical và sitemap cũ đang dùng. Không chuyển hướng khách hiện tại sang tên miền chưa kiểm tra. Tránh để bản xem thử được lập chỉ mục trùng. Không thêm noindex toàn site hoặc làm bản gốc bị ảnh hưởng.
- temporary — Chỉ sau khi HTTPS, DNS, trang đích và chức năng đã được xác minh, đổi liên kết công khai sang host mới. Chuyển hướng tạm 307 cho GET/HEAD từ đúng host phd.ap.vn với các đường dẫn /fulook và các trang con đã đối chiếu sang URL tương ứng. Giữ query, tránh cache redirect dài hạn. Ví dụ https://phd.ap.vn/fulook/privacy?lang=vi phải tới https://fulook.phd.ap.vn/privacy?lang=vi. Không redirect toàn host hoặc mọi path bắt đầu bằng /fulook. Phân biệt /fulook với /fulook-demo. Không áp dụng chính quy tắc cũ cho đích rewrite nội bộ.
- permanent — Sau khi tôi xác nhận các test thực tế, đổi các redirect tạm phù hợp sang 308 hoặc 301. Ưu tiên 308 nếu dùng permanent redirect của Next.js. Tránh chuỗi nhiều bước và loop. Các đường dẫn nhạy cảm chưa xác minh giữ nguyên. Không bật sẵn permanent. Redirect vĩnh viễn có thể còn trong bộ nhớ đệm sau rollback.
- Khi phát hành chính thức, kiểm tra canonical, og:url, JSON-LD, hreflang nếu có, robots và sitemap tương ứng từng host. Sitemap của mỗi host chỉ chứa URL phù hợp với host đó. Không đưa Studio riêng tư vào sitemap. Không chặn tài liệu chính sách công khai.
- Giữ nguyên https://phd.ap.vn/app-ads.txt và nội dung thật nếu có. Kiểm tra đường dẫn /app-ads.txt trên subdomain có phục vụ đúng tệp văn bản khi cần. Không để trả HTML hoặc chuyển tới /fulook/app-ads.txt. Nếu tệp chưa có, báo thiếu, không bịa publisher ID. Ghi rõ URL nào cần kiểm tra lại trên Google Play và AdMob sau khi phát hành. Không đổi thông tin trên các tài khoản đó.

## 7. Kiểm thử và tiêu chí nghiệm thu

Dùng package manager đúng với lockfile. Chạy các script kiểm tra có sẵn, typecheck, lint, build Next.js, build OpenNext và preview Workers cục bộ khi môi trường cho phép. Đọc nội dung script trước, chỉ chạy lệnh local không có tác dụng triển khai hoặc truy cập dịch vụ thật. Không dùng npm run deploy hay wrangler deploy thật. Nếu thiếu cấu hình local, không tự tạo pipeline hay chạy auto-migrate. Nêu rõ phần bị chặn.

Thêm test hồi quy bằng công cụ có sẵn. Dùng hai Host header trong HTTP test cục bộ hoặc ánh xạ hostname trong trình duyệt thử nghiệm cô lập. Không sửa DNS thật hoặc file hosts hệ thống. Ví dụ sau khi xác nhận server chỉ nghe local và đúng cổng, trên Windows dùng curl.exe thay curl nếu cần.

```sh
curl -i -H "Host: phd.ap.vn" http://127.0.0.1:3000/
curl -i -H "Host: fulook.phd.ap.vn" http://127.0.0.1:3000/
curl -i -H "Host: fulook.phd.ap.vn" http://127.0.0.1:3000/privacy
curl -I -H "Host: phd.ap.vn" "http://127.0.0.1:3000/fulook?utm_source=test"
```

Không tự động theo Location ra production khi test local. Kiểm tra mã HTTP, Location, nội dung đặc trưng của từng trang và số lần chuyển hướng. Với browser test, bảo đảm các tên miền test đều trỏ tới môi trường thử. Thử các chế độ riêng và khôi phục preview làm mặc định.

| Tình huống | Kết quả cần thấy |
|---|---|
| Host chính / và host Fulook / | Hai trang đúng, không lẫn giao diện, canonical hoặc cache |
| Host chính /fulook trong preview | Giữ hành vi ban đầu, chưa redirect sang subdomain |
| Host chính /fulook ở hai chế độ phát hành | Chuyển đúng host mới và giữ query, không loop |
| Host Fulook /privacy, /privacy-policy, /terms | Đúng tài liệu, reload được, alias hợp lệ |
| Host Fulook /studio | Quyền như trước, không lộ dữ liệu khi chưa đăng nhập |
| /jotlook, /p/fulook, /p/stayhub, /type-studio trên host chính | Không hồi quy |
| Host giả có hậu tố khác hoặc URL lạ | Không kích hoạt quy tắc của Fulook |
| Liên kết tải app, ảnh, font, JS, CSS, metadata | Không sai host, không lỗi 404 bất thường |
| API, session, form liên hệ | Test bằng mock, giữ nguyên quyền, không gửi thật |
| Mobile và desktop, điều hướng client và reload | Giữ UI/UX, không lỗi console hoặc hydration |

## 8. Bàn giao cho tôi

1. Báo kết quả ngắn gọn bằng tiếng Việt. Liệt kê file đã sửa, lý do, đường dẫn bản làm việc, commit gốc và cấu hình đã chọn. Đưa bảng ĐẠT / LỖI / CHƯA KIỂM TRA cùng bằng chứng. Phân biệt build thành công và xác minh đầy đủ trên tên miền thật.
2. Chạy git diff --check và kiểm tra cả tệp mới. Nếu làm ở worktree riêng, xuất bản vá Git gồm file mới, không chứa secret, không gồm output build hay thay đổi không liên quan. Kiểm tra git apply --check trên bản sao sạch tương ứng. Chỉ cách áp dụng mà không làm mất chỉnh sửa của tôi.
3. Ghi lại quy trình sau khi tôi duyệt. Xác minh zone phd.ap.vn Active, phân giải được và trang chủ chạy HTTPS. Phát hành mã ở chế độ preview qua quy trình sẵn có. Kiểm tra cấu hình deploy có quản lý custom domains từ Wrangler hay dashboard để tránh mất domain khi deploy lại. Trong Cloudflare mở Workers & Pages → phd → Domains → Add Domain, thêm riêng fulook.phd.ap.vn nếu chưa có. Giữ phd.ap.vn trên cùng Worker. Không tạo wildcard, không tự thêm bản ghi A hay CNAME trùng, không xóa 5 bản ghi mail. Chờ tên miền phụ và chứng chỉ sẵn sàng. Kiểm thử URL thật rồi mới chuyển sang temporary và cuối cùng permanent.
4. Ghi rõ cách quay lại preview, phục hồi liên kết cũ và phiên bản Worker hoạt động trước đó. Giữ subdomain mới phục vụ trong quá trình hoàn tác để tránh làm hỏng liên kết đã lưu. Không tự xóa Vercel hoặc sửa DNS. Nếu DNS vẫn NXDOMAIN, tách việc xử lý DNS khỏi lỗi ứng dụng.
5. Chỉ nêu các quyết định tôi thực sự cần đưa ra. Nếu có việc không thể xác minh, ghi chính xác dữ kiện còn thiếu và hoàn thành những phần độc lập còn lại.

Bắt đầu kiểm tra nguồn ngay. Mục tiêu là một bản sửa có thể xem lại, chạy thử và hoàn tác, với trang PHD và các ứng dụng khác giữ nguyên hoạt động.
