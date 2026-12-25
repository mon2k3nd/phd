import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProductLandingPage } from "@/components/product/ProductLandingPage";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import {
  MAIN_SITE_ORIGIN,
  findAppSubdomainByHost,
  getAppDomainMode,
} from "@/lib/app-domains";
import {
  findProjectBySlug,
  getDefaultFulookProject,
} from "@/lib/project-landing";

export async function generateMetadata(): Promise<Metadata> {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();
  const headerList = await headers();
  const matched = findAppSubdomainByHost(headerList.get("host"));
  const isFulookHost = matched?.id === "fulook";
  const mode = matched ? getAppDomainMode(matched) : "preview";
  const canonicalUrl = isFulookHost
    ? `https://${matched.host}/`
    : `${MAIN_SITE_ORIGIN}/fulook`;

  return {
    title: `${project.title} — ${project.tagline || "Camera GPS & Quét Tài Liệu"}`,
    description: project.landing?.heroSubtitle || project.summary,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(isFulookHost && mode === "preview"
      ? { robots: { index: false, follow: false } }
      : {}),
    openGraph: project.appIcon
      ? {
          title: project.title,
          description: project.summary,
          url: canonicalUrl,
          images: [
            {
              url: isFulookHost
                ? `https://${matched.host}${project.appIcon}`
                : `${MAIN_SITE_ORIGIN}${project.appIcon}`,
              width: 512,
              height: 512,
            },
          ],
        }
      : {
          title: project.title,
          description: project.summary,
          url: canonicalUrl,
        },
  };
}

export default function FulookPage() {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <ProductLandingPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
    />
  );
}
