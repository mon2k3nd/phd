import { NextResponse } from "next/server";
import path from "node:path";
import { saveUploadedFile } from "@/lib/server-store";

export const dynamic = "force-dynamic";

const ALLOWED_IMAGE_EXT = new Set([
  ".webp",
  ".png",
  ".jpg",
  ".jpeg",
  ".avif",
  ".gif",
]);
const ALLOWED_VIDEO_EXT = new Set([".mp4", ".webm"]);
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function sanitizeBaseName(name: string): string {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "media"
  );
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Chưa chọn tệp để tải lên." },
        { status: 400 },
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        { ok: false, error: "Tệp tải lên đang bị trống." },
        { status: 400 },
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: "Dung lượng tối đa 15MB (khuyên dùng ảnh WebP < 300KB hoặc video < 3MB để web luôn mượt 120Hz).",
        },
        { status: 413 },
      );
    }

    const originalName = path.basename(file.name || "media").replace(/\0/g, "");
    const rawExt = path.extname(originalName).toLowerCase();
    const mimeType = (file.type || "").toLowerCase();

    if (
      rawExt === ".svg" ||
      rawExt === ".svgz" ||
      mimeType === "image/svg+xml"
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Không hỗ trợ định dạng SVG vì lý do bảo mật. Vui lòng dùng .webp, .png, .jpg hoặc .avif.",
        },
        { status: 400 },
      );
    }

    const isImage = ALLOWED_IMAGE_EXT.has(rawExt);
    const isVideo = ALLOWED_VIDEO_EXT.has(rawExt);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Định dạng chưa hỗ trợ. Vui lòng chọn ảnh (.webp, .png, .jpg, .avif) hoặc video (.mp4, .webm).",
        },
        { status: 400 },
      );
    }

    if (
      mimeType &&
      mimeType !== "application/octet-stream" &&
      ((isImage && !mimeType.startsWith("image/")) ||
        (isVideo && !mimeType.startsWith("video/")))
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Loại tệp (MIME type) không khớp với phần mở rộng.",
        },
        { status: 400 },
      );
    }

    const base = sanitizeBaseName(path.basename(originalName, rawExt));
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const filename = `${unique}-${base}${rawExt}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    // Reject disguised SVG/HTML/XML payloads uploaded with an image extension
    if (isImage) {
      const head = bytes.subarray(0, 256).toString("utf-8").trimStart().toLowerCase();
      if (head.startsWith("<svg") || head.startsWith("<?xml") || head.startsWith("<!doctype html") || head.startsWith("<html")) {
        return NextResponse.json(
          {
            ok: false,
            error: "Nội dung tệp không hợp lệ.",
          },
          { status: 400 },
        );
      }
    }

    const { url } = await saveUploadedFile(bytes, filename);

    return NextResponse.json({
      ok: true,
      url,
      filename,
      size: file.size,
      kind: isVideo ? "video" : "image",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Không thể lưu tệp lên máy chủ." },
      { status: 500 },
    );
  }
}
