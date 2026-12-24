import { NextResponse } from "next/server";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";
import {
  DEFAULT_SEASONAL_ICON_CONFIG,
  resolveSeasonalIconForDate,
} from "@/lib/fulook-seasonal-icon";
import {
  loadSeasonalIconConfig,
  saveSeasonalIconConfig,
} from "@/lib/fulook-seasonal-icon-store";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: Request) {
  const { config, storageBackend } = await loadSeasonalIconConfig();
  const url = new URL(req.url);
  const previewDateStr = url.searchParams.get("date");

  let targetDate = new Date();
  if (previewDateStr && /^\d{4}-\d{2}-\d{2}$/.test(previewDateStr)) {
    const parsed = new Date(`${previewDateStr}T12:00:00+07:00`);
    if (!Number.isNaN(parsed.getTime())) {
      targetDate = parsed;
    }
  }

  const resolved = resolveSeasonalIconForDate(config, targetDate);

  return NextResponse.json(
    {
      ok: true,
      serverDateIso: resolved.solarIso,
      lunarDate: resolved.lunar,
      resolvedIcon: resolved.icon,
      occasionName: resolved.occasionName,
      matchedRuleId: resolved.matchedRuleId,
      storageBackend,
      config,
    },
    {
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": previewDateStr
          ? "no-store"
          : "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}

export async function PUT(req: Request) {
  const authenticated = await isTypeStudioAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Phiên quản trị chưa đăng nhập." },
      { status: 401, headers: CORS_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON không hợp lệ." },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  const resetDefaults =
    typeof body === "object" &&
    body !== null &&
    (body as { resetDefaults?: boolean }).resetDefaults === true;

  const targetPayload = resetDefaults
    ? DEFAULT_SEASONAL_ICON_CONFIG
    : typeof body === "object" &&
        body !== null &&
        "config" in (body as Record<string, unknown>)
      ? (body as { config: unknown }).config
      : body;

  const saved = await saveSeasonalIconConfig(targetPayload);
  const resolved = resolveSeasonalIconForDate(saved.config, new Date());

  return NextResponse.json(
    {
      ok: true,
      persisted: saved.persisted,
      storageBackend: saved.storageBackend,
      warning: saved.warning,
      serverDateIso: resolved.solarIso,
      lunarDate: resolved.lunar,
      resolvedIcon: resolved.icon,
      occasionName: resolved.occasionName,
      matchedRuleId: resolved.matchedRuleId,
      config: saved.config,
    },
    {
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "no-store",
      },
    },
  );
}
