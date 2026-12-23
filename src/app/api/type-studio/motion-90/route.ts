import { readFileSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";

interface MotionStudioDataset {
  names: string[];
  files: string[];
}

let cachedDataset: MotionStudioDataset | null = null;

function getDataset(): MotionStudioDataset {
  if (cachedDataset) return cachedDataset;
  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "motion-studio-90.json",
  );
  const raw = readFileSync(filePath, "utf8");
  cachedDataset = JSON.parse(raw) as MotionStudioDataset;
  return cachedDataset;
}

export async function GET(req: Request) {
  const authenticated = await isTypeStudioAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Phiên đăng nhập chưa được xác thực." },
      { status: 401 },
    );
  }

  const dataset = getDataset();
  const total = dataset.names.length;
  const url = new URL(req.url);
  const startParam = Number(url.searchParams.get("start") ?? "0");
  const countParam = Number(url.searchParams.get("count") ?? String(total));

  const start = Number.isFinite(startParam)
    ? Math.max(0, Math.min(total, Math.floor(startParam)))
    : 0;
  const count = Number.isFinite(countParam)
    ? Math.max(1, Math.min(total - start, Math.floor(countParam)))
    : Math.max(0, total - start);

  const end = start + count;

  return NextResponse.json(
    {
      ok: true,
      total,
      start,
      names: dataset.names.slice(start, end),
      files: dataset.files.slice(start, end),
    },
    {
      headers: {
        "Cache-Control": "private, max-age=3600",
      },
    },
  );
}
