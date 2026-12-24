import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProductTermsPage } from "@/components/product/ProductTermsPage";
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
    ? `https://${matched.host}/terms`
    : `${MAIN_SITE_ORIGIN}/fulook/terms`;

  return {
    title: `Điều khoản Sử dụng — ${project.title} (Google Play & App Store)`,
    description: `Điều khoản Sử dụng chính thức của ứng dụng ${project.title} phát triển bởi ${DEFAULT_SITE_CONFIG.brand.name}. Quy định về quyền sở hữu dữ liệu cục bộ, giới hạn GPS/cảm biến, quảng cáo, gói Fulook Pro và hỗ trợ trên Google Play & App Store.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      url: canonicalUrl,
    },
    robots:
      isFulookHost && mode === "preview"
        ? { index: false, follow: false }
        : { index: true, follow: true },
  };
}

export default function FulookTermsPage() {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <ProductTermsPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
      contactEmail={DEFAULT_SITE_CONFIG.contact.email}
      location={DEFAULT_SITE_CONFIG.contact.location}
    />
  );
}
