import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProductPrivacyPage } from "@/components/product/ProductPrivacyPage";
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
    ? `https://${matched.host}/privacy-policy`
    : `${MAIN_SITE_ORIGIN}/fulook/privacy-policy`;

  return {
    title: `Chính sách Quyền riêng tư — ${project.title} (Google Play / CH Play)`,
    description: `Chính sách Quyền riêng tư chính thức của ứng dụng ${project.title} phát triển bởi ${DEFAULT_SITE_CONFIG.brand.name}. Minh bạch quyền truy cập thiết bị, quảng cáo, thanh toán, Data Safety và quy trình xóa dữ liệu đạt chuẩn Google Play.`,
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

export default function FulookPrivacyPolicyPage() {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <ProductPrivacyPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
      contactEmail={DEFAULT_SITE_CONFIG.contact.email}
      location={DEFAULT_SITE_CONFIG.contact.location}
    />
  );
}
