import type { Metadata } from "next";
import { ProductTermsPage } from "@/components/product/ProductTermsPage";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import {
  findProjectBySlug,
  getDefaultFulookProject,
} from "@/lib/project-landing";

export function generateMetadata(): Metadata {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return {
    title: `Điều khoản Sử dụng — ${project.title} (Google Play & App Store)`,
    description: `Điều khoản Sử dụng chính thức của ứng dụng ${project.title} phát triển bởi ${DEFAULT_SITE_CONFIG.brand.name}. Quy định về quyền sở hữu dữ liệu cục bộ, giới hạn GPS/cảm biến, quảng cáo, gói Fulook Pro và hỗ trợ trên Google Play & App Store.`,
    robots: {
      index: true,
      follow: true,
    },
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
