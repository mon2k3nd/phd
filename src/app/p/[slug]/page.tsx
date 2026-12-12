import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLandingPage } from "@/components/product/ProductLandingPage";
import {
  findProjectBySlug,
  mergeRuntimeConfig,
} from "@/lib/project-landing";
import { readRuntimeSiteConfig } from "@/lib/server-store";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const config = mergeRuntimeConfig(await readRuntimeSiteConfig());
  const project = findProjectBySlug(config.showcaseProjects, slug);
  if (!project) return { title: "Không tìm thấy dự án" };

  return {
    title: `${project.title} — ${project.tagline || project.platform}`,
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

export default async function DynamicProjectPage({ params }: Props) {
  const { slug } = await params;
  const config = mergeRuntimeConfig(await readRuntimeSiteConfig());
  const project = findProjectBySlug(config.showcaseProjects, slug);

  if (!project) {
    notFound();
  }

  return (
    <ProductLandingPage
      project={project}
      developerName={config.brand.name}
    />
  );
}
