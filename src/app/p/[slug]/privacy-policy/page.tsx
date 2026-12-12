import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPrivacyPage } from "@/components/product/ProductPrivacyPage";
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
  if (!project) return { title: "Chính sách Quyền riêng tư" };

  return {
    title: `Chính sách Quyền riêng tư — ${project.title}`,
    description: `Chính sách Quyền riêng tư & Khai báo An toàn Dữ liệu Google Play (CH Play) cho ứng dụng ${project.title}.`,
    robots: { index: true, follow: true },
  };
}

export default async function DynamicProjectPrivacyPage({ params }: Props) {
  const { slug } = await params;
  const config = mergeRuntimeConfig(await readRuntimeSiteConfig());
  const project = findProjectBySlug(config.showcaseProjects, slug);

  if (!project || project.landing?.privacyEnabled === false) {
    notFound();
  }

  return (
    <ProductPrivacyPage
      project={project}
      developerName={config.brand.name}
      contactEmail={config.contact.email}
      location={config.contact.location}
    />
  );
}
