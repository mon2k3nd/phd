import { NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";
import { readStudioTextAsset } from "@/lib/studio-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isTypeStudioAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Phiên đăng nhập chưa hợp lệ hoặc đã hết hạn." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const html = await readStudioTextAsset("jotlook-studio/studio-shell.html");

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Frame-Options": "SAMEORIGIN",
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}
