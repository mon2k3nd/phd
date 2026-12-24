import type { Metadata } from "next";
import { ProductStudioWorkspace } from "@/components/product/ProductStudioWorkspace";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import {
  findProjectBySlug,
  getDefaultJotlookProject,
} from "@/lib/project-landing";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jotlook Studio — Thiết kế Icon, Loading & Intro (12 Sự kiện)",
  description:
    "Khu vực nội bộ Jotlook Studio tinh chỉnh nét chữ J, xuất AppKit Google Play / App Store và chuyển động thương hiệu.",
  robots: { index: false, follow: false },
};

export default async function JotlookStudioPage() {
  const authenticated = await isTypeStudioAuthenticated();
  const project =
    findProjectBySlug(DEFAULT_SITE_CONFIG.showcaseProjects, "jotlook") ??
    getDefaultJotlookProject();

  return (
    <ProductStudioWorkspace
      initialAuthenticated={authenticated}
      appIcon={project.appIcon}
      appName="Jotlook"
      backHref="/jotlook"
      studioTitle="Jotlook Studio"
      badgeLabel="Icon · Loading · Intro (12 sự kiện)"
      loginHeading="Đăng nhập Jotlook Studio"
      loginDescription="Bộ công cụ thiết kế icon theo sự kiện, tinh chỉnh từng nét chữ J và xuất AppKit cửa hàng Google Play / App Store. Vui lòng nhập tài khoản quản trị để mở khóa."
      submitLabel="Mở khóa Jotlook Studio"
      iframeTitle="Jotlook Studio Interactive"
      iframeSrc="/api/jotlook-studio/app"
      surfaceBgClass="bg-[#f5f5f3]"
      badgeClass="bg-[#fff1ef] text-[#d6453a]"
    />
  );
}
