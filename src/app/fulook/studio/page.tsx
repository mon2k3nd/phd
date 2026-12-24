import type { Metadata } from "next";
import { FulookStudioWorkspace } from "@/components/product/FulookStudioWorkspace";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import { loadSeasonalIconConfig } from "@/lib/fulook-seasonal-icon-store";
import {
  findProjectBySlug,
  getDefaultFulookProject,
} from "@/lib/project-landing";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fulook Studio — Logo theo mùa & Layer Studio",
  description:
    "Khu vực nội bộ Fulook Studio: điều khiển logo theo mùa/lễ Tết, Layer Studio và Cẩm nang thương hiệu Fulook.",
  robots: { index: false, follow: false },
};

export default async function FulookStudioPage() {
  const [authenticated, seasonal] = await Promise.all([
    isTypeStudioAuthenticated(),
    loadSeasonalIconConfig(),
  ]);
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "fulook") ??
    getDefaultFulookProject();

  return (
    <FulookStudioWorkspace
      initialAuthenticated={authenticated}
      appIcon={project.appIcon}
      initialSeasonalConfig={seasonal.config}
      initialStorageBackend={seasonal.storageBackend}
    />
  );
}
