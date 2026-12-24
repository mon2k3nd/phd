import { NextResponse } from "next/server";
import {
  APP_SUBDOMAINS,
  MAIN_SITE_ORIGIN,
  findAppSubdomainByHost,
  getAppDomainMode,
} from "@/lib/app-domains";

export const dynamic = "force-dynamic";

function renderSitemapXml(urls: string[]): string {
  const entries = urls
    .map((url) => `  <url>\n    <loc>${url}</loc>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function GET(request: Request) {
  const subdomainApp = findAppSubdomainByHost(request.headers.get("host"));

  if (subdomainApp) {
    const mode = getAppDomainMode(subdomainApp);
    const urls = subdomainApp.sitemapPaths.map(
      (path) => `https://${subdomainApp.host}${path === "/" ? "/" : path}`,
    );
    return new NextResponse(renderSitemapXml(urls), {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control":
          mode === "preview" ? "no-store" : "public, max-age=300",
        ...(mode === "preview" ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
        Vary: "Host",
      },
    });
  }

  const mainPaths: string[] = ["/"];

  // Include an app's legacy path on phd.ap.vn only while its subdomain is still in preview mode
  for (const app of APP_SUBDOMAINS) {
    if (!app.enabled || getAppDomainMode(app) === "preview") {
      mainPaths.push(
        app.internalPrefix,
        `${app.internalPrefix}/privacy-policy`,
        `${app.internalPrefix}/terms`,
      );
    }
  }

  mainPaths.push(
    "/jotlook",
    "/jotlook/privacy-policy",
    "/jotlook/terms",
    "/p/stayhub",
    "/p/stayhub/privacy-policy",
    "/p/stayhub/terms",
    "/p/staynews",
    "/p/staynews/privacy-policy",
    "/p/staynews/terms",
  );

  const urls = mainPaths.map(
    (path) => `${MAIN_SITE_ORIGIN}${path === "/" ? "/" : path}`,
  );

  return new NextResponse(renderSitemapXml(urls), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      Vary: "Host",
    },
  });
}
