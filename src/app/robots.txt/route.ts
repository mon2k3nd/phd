import { NextResponse } from "next/server";
import {
  MAIN_SITE_ORIGIN,
  findAppSubdomainByHost,
  getAppDomainMode,
} from "@/lib/app-domains";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const subdomainApp = findAppSubdomainByHost(request.headers.get("host"));

  if (subdomainApp) {
    const mode = getAppDomainMode(subdomainApp);
    if (mode === "preview") {
      return new NextResponse("User-agent: *\nDisallow: /\n", {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          Vary: "Host",
        },
      });
    }

    const disallowLines = [
      ...subdomainApp.privatePaths.map((p) => `Disallow: ${p}`),
      "Disallow: /api/",
      "Disallow: /_cf_data/",
    ].join("\n");

    const body = [
      "User-agent: *",
      "Allow: /",
      disallowLines,
      "",
      `Sitemap: https://${subdomainApp.host}/sitemap.xml`,
      "",
    ].join("\n");

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        Vary: "Host",
      },
    });
  }

  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /type-studio",
    "Disallow: /fulook/studio",
    "Disallow: /jotlook/studio",
    "Disallow: /api/",
    "Disallow: /_cf_data/",
    "",
    `Sitemap: ${MAIN_SITE_ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      Vary: "Host",
    },
  });
}
