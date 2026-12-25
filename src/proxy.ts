import { NextResponse, type NextRequest } from "next/server";
import {
  APP_SUBDOMAINS,
  MAIN_SITE_HOST,
  findAppSubdomainByHost,
  getAppDomainMode,
  isAllowedSubdomainApi,
  isAllowedSubdomainStatic,
  normalizeHostname,
  normalizePathname,
} from "@/lib/app-domains";

function withVaryHost(response: NextResponse): NextResponse {
  const existing = response.headers.get("Vary");
  if (!existing) {
    response.headers.set("Vary", "Host");
  } else if (
    !existing
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .includes("host")
  ) {
    response.headers.set("Vary", `${existing}, Host`);
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Always block direct public access to internal Cloudflare studio assets on every host.
  if (pathname === "/_cf_data" || pathname.startsWith("/_cf_data/")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const host = normalizeHostname(request.headers.get("host"));
  const normalizedPath = normalizePathname(pathname);
  const subdomainApp = findAppSubdomainByHost(host);

  // 1. Dedicated app subdomain handling (e.g. fulook.phd.ap.vn)
  if (subdomainApp) {
    // Allow static files & Next.js assets without prefixing
    if (isAllowedSubdomainStatic(subdomainApp, pathname)) {
      return withVaryHost(NextResponse.next());
    }

    // Allow only explicitly whitelisted APIs for this app; reject all other /api/* with 404
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      if (isAllowedSubdomainApi(subdomainApp, pathname)) {
        return withVaryHost(NextResponse.next());
      }
      return withVaryHost(
        new NextResponse("Not Found", {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }),
      );
    }

    const mode = getAppDomainMode(subdomainApp);

    // Handle same-subdomain aliases (e.g. /privacy -> /privacy-policy) for GET/HEAD only
    const aliasTarget = subdomainApp.aliases[normalizedPath];
    if (
      aliasTarget &&
      (request.method === "GET" || request.method === "HEAD")
    ) {
      const destination = `https://${subdomainApp.host}${aliasTarget}${search}`;
      const res = NextResponse.redirect(destination, 307);
      res.headers.set("Cache-Control", "no-store");
      if (mode === "preview") {
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
      }
      return withVaryHost(res);
    }

    // Exact route rewrite to internal App Router path (e.g. / -> /fulook)
    const internalTarget = subdomainApp.routes[normalizedPath];
    if (internalTarget) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = internalTarget;
      const res = NextResponse.rewrite(rewriteUrl);
      if (
        mode === "preview" ||
        subdomainApp.privatePaths.includes(normalizedPath)
      ) {
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
      }
      if (subdomainApp.privatePaths.includes(normalizedPath)) {
        res.headers.set("Cache-Control", "private, no-store");
      }
      return withVaryHost(res);
    }

    // Unknown paths on the subdomain must return 404 (never PHD homepage 200 or other apps)
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/__subdomain_not_found__";
    const res = NextResponse.rewrite(notFoundUrl, { status: 404 });
    res.headers.set("Cache-Control", "no-store");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return withVaryHost(res);
  }

  // 2. Main host (phd.ap.vn) phased redirects for enabled app subdomains
  if (
    host === MAIN_SITE_HOST &&
    (request.method === "GET" || request.method === "HEAD")
  ) {
    for (const app of APP_SUBDOMAINS) {
      if (!app.enabled) continue;
      const targetSubdomainPath = app.redirectFromMainPaths[normalizedPath];
      if (!targetSubdomainPath) continue;

      const mode = getAppDomainMode(app);
      if (mode === "temporary" || mode === "permanent") {
        const destination = `https://${app.host}${targetSubdomainPath}${search}`;
        const status = mode === "permanent" ? 308 : 307;
        const res = NextResponse.redirect(destination, status);
        if (status === 307) {
          res.headers.set("Cache-Control", "no-store");
        }
        return withVaryHost(res);
      }
    }
  }

  const nextRes = withVaryHost(NextResponse.next());
  // Prevent preview/backup hosts (*.vercel.app, *.workers.dev) from competing in Google SEO
  if (host.endsWith(".vercel.app") || host.endsWith(".workers.dev")) {
    nextRes.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return nextRes;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
