import type { Metadata } from "next";
import { ProductLandingPage } from "@/components/product/ProductLandingPage";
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
    title: `${project.title} — ${project.tagline || "Camera GPS & Quét Tài Liệu"}`,
    description: project.landing?.heroSubtitle || project.summary,
    openGraph: project.appIcon
      ? {
          title: project.title,
          description: project.summary,
          images: [{ url: project.appIcon, width: 512, height: 512 }],
        }
      : undefined,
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
