import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLandingPage } from "@/components/product/ProductLandingPage";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import { findProjectBySlug } from "@/lib/project-landing";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DEFAULT_SITE_CONFIG.showcaseProjects
    .filter((p) => p.landing?.enabled && p.landing.slug.trim().length > 0)
    .map((p) => ({ slug: p.landing!.slug.trim() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, slug);
  if (!project) return { title: "Không tìm thấy dự án" };

  const canonicalUrl =
    slug === "fulook"
      ? "https://fulook.phd.ap.vn/"
      : slug === "jotlook"
        ? "https://phd.ap.vn/jotlook"
        : `https://phd.ap.vn/p/${slug}`;

  return {
    title: `${project.title} — ${project.tagline || project.platform}`,
    description: project.landing?.heroSubtitle || project.summary,
    alternates: {
      canonical: canonicalUrl,
    },
    icons: project.appIcon
      ? {
          icon: [{ url: project.appIcon, type: "image/png" }],
          shortcut: project.appIcon,
          apple: project.appIcon,
        }
      : undefined,
    openGraph: project.appIcon
      ? {
          title: project.title,
          description: project.summary,
          url: canonicalUrl,
          images: [{ url: project.appIcon, width: 512, height: 512 }],
        }
      : { url: canonicalUrl },
  };
}

export default async function DynamicProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, slug);

  if (!project) {
    notFound();
  }

  return (
    <ProductLandingPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
    />
  );
}
