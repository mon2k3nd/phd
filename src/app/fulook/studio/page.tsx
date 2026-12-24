import type { Metadata } from "next";
import { FulookStudioWorkspace } from "@/components/product/FulookStudioWorkspace";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import {
  findProjectBySlug,
  getDefaultFulookProject,
} from "@/lib/project-landing";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fulook Studio — Layer Studio & Cẩm nang thương hiệu",
  description:
    "Khu vực nội bộ Fulook Layer Studio và Cẩm nang thương hiệu Fulook.",
  robots: { index: false, follow: false },
};

export default async function FulookStudioPage() {
  const authenticated = await isTypeStudioAuthenticated();
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <FulookStudioWorkspace
      initialAuthenticated={authenticated}
      appIcon={project.appIcon}
    />
  );
}
