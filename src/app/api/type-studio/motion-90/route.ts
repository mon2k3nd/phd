import { NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";
import { readMotion90Slice } from "@/lib/studio-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authenticated = await isTypeStudioAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Phiên đăng nhập chưa được xác thực." },
      { status: 401 },
    );
  }

  const url = new URL(req.url);
  const startParam = Number(url.searchParams.get("start") ?? "0");
  const countParam = Number(url.searchParams.get("count") ?? "90");

  const slice = await readMotion90Slice(startParam, countParam);

  return NextResponse.json(
    {
      ok: true,
      ...slice,
    },
    {
      headers: {
        "Cache-Control": "private, max-age=3600",
      },
    },
  );
}
