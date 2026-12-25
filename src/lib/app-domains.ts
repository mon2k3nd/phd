export const MAIN_SITE_HOST = "phd.ap.vn";
export const MAIN_SITE_ORIGIN = `https://${MAIN_SITE_HOST}`;

export type AppDomainMode = "preview" | "temporary" | "permanent";

export interface AppSubdomainConfig {
  /** Stable app identifier (matches internal App Router segment, e.g. "fulook"). */
  id: string;
  /** Exact lowercase public hostname (no port), e.g. "fulook.phd.ap.vn". */
  host: string;
  /** Internal App Router prefix, e.g. "/fulook". */
  internalPrefix: string;
  /** Runtime environment variable controlling rollout mode. */
  modeEnvKey: string;
  /** Toggle to activate this subdomain in routing without rewriting proxy logic. */
  enabled: boolean;
  /** When true, main-host (phd.ap.vn) client cards link directly to https://<host>/ to avoid cross-origin RSC redirect hops. */
  directMainHostLink: boolean;
  /** Exact public path -> internal App Router path rewrite map on this subdomain. */
  routes: Readonly<Record<string, string>>;
  /** Exact public alias path -> canonical public path redirect map on this subdomain. */
  aliases: Readonly<Record<string, string>>;
  /** Exact main-host paths redirected to this subdomain when mode is temporary/permanent. */
  redirectFromMainPaths: Readonly<Record<string, string>>;
  /** Allowed API path prefixes when accessed via this subdomain. */
  allowedApiPrefixes: readonly string[];
  /** Exact root static/metadata paths served directly on this subdomain. */
  allowedStaticExact: readonly string[];
  /** Static asset prefixes served directly on this subdomain without internal prefixing. */
  allowedStaticPrefixes: readonly string[];
  /** Public canonical paths included in this subdomain's sitemap.xml (excludes private studio). */
  sitemapPaths: readonly string[];
  /** Private paths on this subdomain that must never be indexed or publicly cached. */
  privatePaths: readonly string[];
}

export interface ActiveSubdomainInfo {
  appId: string;
  host: string;
  internalPrefix: string;
  mainSiteOrigin: string;
  mode: AppDomainMode;
}

/**
 * Scalable registry of dedicated app subdomains sharing this Next.js app & Cloudflare Worker.
 * To onboard Jotlook, Jetlook, or future apps later, add a new entry here and wrap its
 * route layout with <AppSubdomainProvider> — no changes needed in proxy.ts or chrome components.
 */
export const APP_SUBDOMAINS: readonly AppSubdomainConfig[] = [
  {
    id: "fulook",
    host: "fulook.phd.ap.vn",
    internalPrefix: "/fulook",
    modeEnvKey: "FULOOK_DOMAIN_MODE",
    enabled: true,
    directMainHostLink: true,
    routes: {
      "/": "/fulook",
      "/privacy": "/fulook/privacy",
      "/privacy-policy": "/fulook/privacy-policy",
      "/terms": "/fulook/terms",
      "/studio": "/fulook/studio",
    },
    aliases: {
      "/privacy": "/privacy-policy",
    },
    // Public Fulook routes redirected from phd.ap.vn in temporary/permanent modes.
    // Sensitive /fulook/studio stays accessible on phd.ap.vn to preserve admin sessions.
    redirectFromMainPaths: {
      "/fulook": "/",
      "/fulook/privacy": "/privacy",
      "/fulook/privacy-policy": "/privacy-policy",
      "/fulook/terms": "/terms",
    },
    allowedApiPrefixes: [
      "/api/fulook/",
      "/api/fulook-studio/",
      "/api/type-studio/auth",
      "/api/contact",
    ],
    allowedStaticExact: [
      "/app-ads.txt",
      "/favicon.svg",
      "/robots.txt",
      "/sitemap.xml",
      "/share.jpg",
      "/googlef36d5bd4519ed8c4.html",
    ],
    allowedStaticPrefixes: ["/_next/", "/images/"],
    sitemapPaths: ["/", "/privacy-policy", "/terms"],
    privatePaths: ["/studio"],
  },
] as const;

export function normalizeHostname(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  const first = rawHost.split(",")[0]?.trim().toLowerCase() ?? "";
  // Strip optional port (handles IPv4/domain host:port)
  return first.replace(/:\d+$/, "");
}

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
}

export function parseAppDomainMode(raw: string | undefined): AppDomainMode {
  const normalized = raw?.trim().toLowerCase();
  if (normalized === "temporary" || normalized === "permanent") {
    return normalized;
  }
  return "preview";
}

export function getAppDomainMode(app: AppSubdomainConfig): AppDomainMode {
  return parseAppDomainMode(process.env[app.modeEnvKey]);
}

export function getPublicFulookDomainMode(): AppDomainMode {
  return parseAppDomainMode(
    process.env.NEXT_PUBLIC_FULOOK_DOMAIN_MODE ??
      process.env.FULOOK_DOMAIN_MODE,
  );
}

export function findAppSubdomainByHost(
  rawHost: string | null | undefined,
): AppSubdomainConfig | null {
  const host = normalizeHostname(rawHost);
  if (!host) return null;
  for (const app of APP_SUBDOMAINS) {
    if (app.enabled && app.host === host) {
      return app;
    }
  }
  return null;
}

export function findAppSubdomainById(id: string): AppSubdomainConfig | null {
  for (const app of APP_SUBDOMAINS) {
    if (app.enabled && app.id === id) {
      return app;
    }
  }
  return null;
}

export function isAllowedSubdomainApi(
  app: AppSubdomainConfig,
  pathname: string,
): boolean {
  for (const prefix of app.allowedApiPrefixes) {
    if (prefix.endsWith("/")) {
      if (pathname.startsWith(prefix)) return true;
    } else if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return true;
    }
  }
  return false;
}

export function isAllowedSubdomainStatic(
  app: AppSubdomainConfig,
  pathname: string,
): boolean {
  if (app.allowedStaticExact.includes(pathname)) return true;
  for (const prefix of app.allowedStaticPrefixes) {
    if (pathname.startsWith(prefix)) return true;
  }
  return false;
}

export function toActiveSubdomainInfo(
  app: AppSubdomainConfig,
): ActiveSubdomainInfo {
  return {
    appId: app.id,
    host: app.host,
    internalPrefix: app.internalPrefix,
    mainSiteOrigin: MAIN_SITE_ORIGIN,
    mode: getAppDomainMode(app),
  };
}

/** Joins a base path ("/" or "/fulook") with a hash anchor ("faq") without double slashes. */
export function joinBaseHash(basePath: string, hash: string): string {
  const cleanHash = hash.startsWith("#") ? hash.slice(1) : hash;
  if (basePath === "/") return `/#${cleanHash}`;
  return `${basePath}#${cleanHash}`;
}
