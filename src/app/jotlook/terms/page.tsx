import type { Metadata } from "next";
import { ProductTermsPage } from "@/components/product/ProductTermsPage";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import {
  findProjectBySlug,
  getDefaultJotlookProject,
} from "@/lib/project-landing";

export function generateMetadata(): Metadata {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "jotlook") ??
    getDefaultJotlookProject();

  return {
    title: `Điều khoản Sử dụng — ${project.title} (Google Play & App Store)`,
    description: `Điều khoản Sử dụng chính thức của ứng dụng ${project.title} phát triển bởi ${DEFAULT_SITE_CONFIG.brand.name}. Quy định về quyền sở hữu kỷ niệm cục bộ, sao lưu mã hóa AES-GCM-256, Hộp Thời Gian và hỗ trợ trên Google Play & App Store.`,
    alternates: {
      canonical: "https://phd.ap.vn/jotlook/terms",
    },
    openGraph: {
      url: "https://phd.ap.vn/jotlook/terms",
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function JotlookTermsPage() {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "jotlook") ??
    getDefaultJotlookProject();

  return (
    <ProductTermsPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
      contactEmail={DEFAULT_SITE_CONFIG.contact.email}
      location={DEFAULT_SITE_CONFIG.contact.location}
    />
  );
}
