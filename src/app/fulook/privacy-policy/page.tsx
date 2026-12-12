import type { Metadata } from "next";
import { ProductPrivacyPage } from "@/components/product/ProductPrivacyPage";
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
    title: `Chính sách Quyền riêng tư — ${project.title} (Google Play / CH Play)`,
    description: `Chính sách Quyền riêng tư chính thức của ứng dụng ${project.title} phát triển bởi ${DEFAULT_SITE_CONFIG.brand.name}. Minh bạch quyền truy cập thiết bị, quảng cáo, thanh toán, Data Safety và quy trình xóa dữ liệu đạt chuẩn Google Play.`,
    robots: {
      index: true,
      follow: true,
    },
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
