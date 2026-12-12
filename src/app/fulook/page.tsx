import type { Metadata } from "next";
import { ProductLandingPage } from "@/components/product/ProductLandingPage";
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

export default async function FulookPage() {
  const config = mergeRuntimeConfig(await readRuntimeSiteConfig());
  const project =
    findProjectBySlug(config.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <ProductLandingPage
      project={project}
      developerName={config.brand.name}
    />
  );
}
