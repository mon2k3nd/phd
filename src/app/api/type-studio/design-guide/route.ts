import { readFileSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";

export interface DesignGuideDataset {
  j: {
    source: string;
    d: string;
    P: string;
    D: string;
    H: string;
    L: [number, number][];
    R: [number, number][];
    curves: [number, number][][];
    [key: string]: unknown;
  };
  names: string[];
  pdf: string;
  kit: string;
  svg1: string;
  svg2: string;
  px: string[];
  gif: string[];
  links: [number, number, number, number, number][][];
  pages: string[];
}

let cachedGuide: DesignGuideDataset | null = null;

function getDesignGuideDataset(): DesignGuideDataset {
  if (cachedGuide) return cachedGuide;
  const filePath = path.join(process.cwd(), "src", "data", "design-guide.json");
  const raw = readFileSync(filePath, "utf8");
  cachedGuide = JSON.parse(raw) as DesignGuideDataset;
  return cachedGuide;
}

export async function GET(req: Request) {
  const authenticated = await isTypeStudioAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Phiên đăng nhập chưa được xác thực." },
      { status: 401 },
    );
  }

  const data = getDesignGuideDataset();
  const url = new URL(req.url);
  const part = url.searchParams.get("part");

  if (part === "meta") {
    return NextResponse.json(
      {
        ok: true,
        j: data.j,
        names: data.names,
        pdf: data.pdf,
        kit: data.kit,
        svg1: data.svg1,
        svg2: data.svg2,
        px: data.px,
        gif: data.gif,
        links: data.links,
        totalPages: data.pages.length,
      },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  }

  if (part === "pages") {
    const total = data.pages.length;
    const startRaw = Number(url.searchParams.get("start") ?? "0");
    const countRaw = Number(url.searchParams.get("count") ?? "4");
    const start = Number.isFinite(startRaw)
      ? Math.max(0, Math.min(total, Math.floor(startRaw)))
      : 0;
    const count = Number.isFinite(countRaw)
      ? Math.max(1, Math.min(total - start, Math.floor(countRaw)))
      : Math.max(0, total - start);

    return NextResponse.json(
      {
        ok: true,
        total,
        start,
        pages: data.pages.slice(start, start + count),
      },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  }

  return NextResponse.json(
    { ok: true, ...data },
    { headers: { "Cache-Control": "private, max-age=3600" } },
  );
}
