import type { Metadata } from "next";
import { ProductPrivacyPage } from "@/components/product/ProductPrivacyPage";
import {
  findProjectBySlug,
  getDefaultFulookProject,
  mergeRuntimeConfig,
} from "@/lib/project-landing";
import { readRuntimeSiteConfig } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = mergeRuntimeConfig(await readRuntimeSiteConfig());
  const project =
    findProjectBySlug(config.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return {
    title: `Chính sách Quyền riêng tư — ${project.title} (Google Play / CH Play)`,
    description: `Chính sách Quyền riêng tư chính thức của ứng dụng ${project.title} phát triển bởi ${config.brand.name}. Minh bạch quyền truy cập thiết bị, quảng cáo, thanh toán, Data Safety và quy trình xóa dữ liệu đạt chuẩn Google Play.`,
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function FulookPrivacyPolicyPage() {
  const config = mergeRuntimeConfig(await readRuntimeSiteConfig());
  const project =
    findProjectBySlug(config.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <ProductPrivacyPage
      project={project}
      developerName={config.brand.name}
      contactEmail={config.contact.email}
      location={config.contact.location}
    />
  );
}
