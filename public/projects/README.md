# Thư mục ảnh & clip demo dự án thật

Bỏ ảnh chụp màn hình thật (khuyên dùng `.webp` nhẹ dưới `150KB`) hoặc clip ngắn (`5–10s`, `.mp4` không tiếng dưới `1.5MB`) vào thư mục con theo tên dự án, ví dụ:

```text
public/projects/
  aura-commerce/
    01-home.webp
    02-product.webp
    03-checkout.webp
  ledgerx-web/
    01-dashboard.webp
    02-reconcile.webp
```

Sau đó mở `src/data/showcase-projects.ts` và đổi `preview` của dự án tương ứng sang `type: "slides"` (hoặc `type: "video"`) + thêm `liveUrl` nếu muốn hiện nút mở sản phẩm thật.
