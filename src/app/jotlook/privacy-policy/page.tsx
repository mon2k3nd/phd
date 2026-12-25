import type { Metadata } from "next";
import { ProductPrivacyPage } from "@/components/product/ProductPrivacyPage";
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
    title: `Chính sách Quyền riêng tư — ${project.title} (Google Play & App Store)`,
    description: `Chính sách Quyền riêng tư chính thức của ứng dụng ${project.title} phát triển bởi ${DEFAULT_SITE_CONFIG.brand.name}. Cam kết 100% offline-first, không quảng cáo, không theo dõi, bảo mật PIN 6 số PBKDF2 và sao lưu mã hóa AES-GCM-256.`,
    alternates: {
      canonical: "https://phd.ap.vn/jotlook/privacy-policy",
    },
    openGraph: {
      url: "https://phd.ap.vn/jotlook/privacy-policy",
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function JotlookPrivacyPolicyPage() {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "jotlook") ??
    getDefaultJotlookProject();

  return (
    <ProductPrivacyPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
      contactEmail={DEFAULT_SITE_CONFIG.contact.email}
      location={DEFAULT_SITE_CONFIG.contact.location}
    />
  );
}
