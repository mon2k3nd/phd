import { NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";
import {
  readDesignGuideMeta,
  readDesignGuidePages,
  type DesignGuideMetaPayload,
} from "@/lib/studio-data";

export type DesignGuideDataset = DesignGuideMetaPayload & { pages?: string[] };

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
  const part = url.searchParams.get("part");

  if (part === "meta") {
    const meta = await readDesignGuideMeta();
    return NextResponse.json(
      {
        ok: true,
        ...meta,
      },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  }

  if (part === "pages") {
    const startRaw = Number(url.searchParams.get("start") ?? "0");
    const countRaw = Number(url.searchParams.get("count") ?? "4");
    const slice = await readDesignGuidePages(startRaw, countRaw);

    return NextResponse.json(
      {
        ok: true,
        ...slice,
      },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  }

  const [meta, allPages] = await Promise.all([
    readDesignGuideMeta(),
    readDesignGuidePages(0, 16),
  ]);

  return NextResponse.json(
    { ok: true, ...meta, pages: allPages.pages },
    { headers: { "Cache-Control": "private, max-age=3600" } },
  );
}
