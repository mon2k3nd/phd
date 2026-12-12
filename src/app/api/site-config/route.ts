import { NextResponse } from "next/server";
import {
  deleteRuntimeSiteConfig,
  readRuntimeSiteConfig,
  writeRuntimeSiteConfig,
} from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const override = await readRuntimeSiteConfig();
  return NextResponse.json(
    {
      ok: true,
      hasServerOverride: Boolean(override),
      config: override,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { ok: false, error: "Dữ liệu cấu hình phải là JSON Object hợp lệ." },
        { status: 400 },
      );
    }

    const persistedToDisk = await writeRuntimeSiteConfig(
      body as Record<string, unknown>,
    );

    return NextResponse.json({
      ok: true,
      persistedToDisk,
      savedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Không thể đọc nội dung JSON gửi lên." },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  await deleteRuntimeSiteConfig();
  return NextResponse.json({ ok: true });
}
