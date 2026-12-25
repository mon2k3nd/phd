import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductTermsPage } from "@/components/product/ProductTermsPage";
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
        p.landing.termsEnabled !== false &&
        p.landing.slug.trim().length > 0,
    )
    .map((p) => ({ slug: p.landing!.slug.trim() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, slug);
  if (!project) return { title: "Điều khoản Sử dụng" };

  const canonicalUrl =
    slug === "fulook"
      ? "https://fulook.phd.ap.vn/terms"
      : slug === "jotlook"
        ? "https://phd.ap.vn/jotlook/terms"
        : `https://phd.ap.vn/p/${slug}/terms`;

  return {
    title: `Điều khoản Sử dụng — ${project.title}`,
    description: `Điều khoản Sử dụng chính thức cho ứng dụng ${project.title} trên Google Play & App Store.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      url: canonicalUrl,
    },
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

export default async function DynamicProjectTermsPage({ params }: Props) {
  const { slug } = await params;
  const project = findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, slug);

  if (!project || project.landing?.termsEnabled === false) {
    notFound();
  }

  return (
    <ProductTermsPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
      contactEmail={
        project.landing?.supportEmail || DEFAULT_SITE_CONFIG.contact.email
      }
      location={DEFAULT_SITE_CONFIG.contact.location}
    />
  );
}
