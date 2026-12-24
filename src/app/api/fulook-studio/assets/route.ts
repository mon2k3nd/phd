import { NextRequest, NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";
import {
  readFulookStudioPage,
  readFulookStudioPages,
  readFulookStudioSvg,
  readStudioBinaryAsset,
  readStudioTextAsset,
} from "@/lib/studio-data";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET(request: NextRequest) {
  const authenticated = await isTypeStudioAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Phiên đăng nhập chưa hợp lệ hoặc đã hết hạn." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const { searchParams } = new URL(request.url);
  const part = searchParams.get("part") ?? "";

  if (part === "presets") {
    const raw = await readStudioTextAsset("fulook-studio/presets.json");
    return new NextResponse(raw, {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  }

  if (part === "svg") {
    const index = Number(searchParams.get("index"));
    if (!Number.isInteger(index) || index < 0 || index >= 20) {
      return NextResponse.json(
        { error: "Chỉ số SVG không hợp lệ (0-19)." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    const svg = await readFulookStudioSvg(index);
    return NextResponse.json(
      { index, svg },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  if (part === "page") {
    const index = Number(searchParams.get("index"));
    if (!Number.isInteger(index) || index < 0 || index >= 20) {
      return NextResponse.json(
        { error: "Chỉ số trang cẩm nang không hợp lệ (0-19)." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    const img = await readFulookStudioPage(index);
    return NextResponse.json(
      { index, img },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  if (part === "pages") {
    const startRaw = searchParams.get("start") ?? "0";
    const countRaw = searchParams.get("count") ?? "5";
    const start = Number(startRaw);
    const count = Number(countRaw);
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(count) ||
      start < 0 ||
      start >= 20 ||
      count < 1 ||
      count > 5
    ) {
      return NextResponse.json(
        { error: "Tham số phân trang cẩm nang không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    const pages = await readFulookStudioPages(start, count);
    return NextResponse.json(
      { start, pages },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  if (part === "kit") {
    const buf = await readStudioBinaryAsset("fulook-studio/fulook-kit.zip");
    return new NextResponse(Buffer.from(buf), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="fulook-kit.zip"',
        "Content-Length": String(buf.byteLength),
      },
    });
  }

  if (part === "pdf") {
    const buf = await readStudioBinaryAsset("fulook-studio/Fulook-Brand-Guide.pdf");
    return new NextResponse(Buffer.from(buf), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="Fulook-Brand-Guide.pdf"',
        "Content-Length": String(buf.byteLength),
      },
    });
  }

  return NextResponse.json(
    { error: "Thiếu hoặc sai tham số part." },
    { status: 400, headers: NO_STORE_HEADERS },
  );
}
