import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPrivacyPage } from "@/components/product/ProductPrivacyPage";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import { findProjectBySlug } from "@/lib/project-landing";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DEFAULT_SITE_CONFIG.showcaseProjects
    .filter(
      (p) =>
        p.landing?.enabled &&
        p.landing.privacyEnabled !== false &&
        p.landing.slug.trim().length > 0,
    )
    .map((p) => ({ slug: p.landing!.slug.trim() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, slug);
  if (!project) return { title: "Chính sách Quyền riêng tư" };

  return {
    title: `Chính sách Quyền riêng tư — ${project.title}`,
    description: `Chính sách Quyền riêng tư & Khai báo An toàn Dữ liệu Google Play (CH Play) cho ứng dụng ${project.title}.`,
    icons: project.appIcon
      ? {
          icon: [{ url: project.appIcon, type: "image/png" }],
          shortcut: project.appIcon,
          apple: project.appIcon,
        }
      : undefined,
    robots: { index: true, follow: true },
  };
}

export default async function DynamicProjectPrivacyPage({ params }: Props) {
  const { slug } = await params;
  const project = findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, slug);

  if (!project || project.landing?.privacyEnabled === false) {
    notFound();
  }

  return (
    <ProductPrivacyPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
      contactEmail={DEFAULT_SITE_CONFIG.contact.email}
      location={DEFAULT_SITE_CONFIG.contact.location}
    />
  );
}
