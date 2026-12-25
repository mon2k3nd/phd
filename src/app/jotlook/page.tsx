import type { Metadata } from "next";
import { ProductLandingPage } from "@/components/product/ProductLandingPage";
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
    title: `${project.title} — ${project.tagline || "Nhật Ký Ảnh Giọt Nước Sống & Hộp Thời Gian"}`,
    description: project.landing?.heroSubtitle || project.summary,
    alternates: {
      canonical: "https://phd.ap.vn/jotlook",
    },
    openGraph: project.appIcon
      ? {
          title: project.title,
          description: project.summary,
          url: "https://phd.ap.vn/jotlook",
          images: [{ url: project.appIcon, width: 512, height: 512 }],
        }
      : { url: "https://phd.ap.vn/jotlook" },
  };
}

export default function JotlookPage() {
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "jotlook") ??
    getDefaultJotlookProject();

  return (
    <ProductLandingPage
      project={project}
      developerName={DEFAULT_SITE_CONFIG.brand.name}
    />
  );
}
