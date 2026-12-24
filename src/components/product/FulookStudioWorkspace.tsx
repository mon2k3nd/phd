"use client";

import { ProductStudioWorkspace } from "@/components/product/ProductStudioWorkspace";

interface FulookStudioWorkspaceProps {
  initialAuthenticated: boolean;
  appIcon?: string;
}

export function FulookStudioWorkspace({
  initialAuthenticated,
  appIcon,
}: FulookStudioWorkspaceProps) {
  return (
    <ProductStudioWorkspace
      initialAuthenticated={initialAuthenticated}
      appIcon={appIcon}
      appName="Fulook"
      backHref="/fulook"
      studioTitle="Fulook Studio"
      badgeLabel="Layer Studio · 20 trang"
      loginHeading="Đăng nhập Fulook Studio"
      loginDescription="Bộ công cụ tách lớp nhận diện Fulook Layer Studio, tải Master Kit và Cẩm nang thương hiệu 20 trang. Vui lòng nhập tài khoản quản trị để mở khóa."
      submitLabel="Mở khóa Fulook Studio"
      iframeTitle="Fulook Layer Studio & Cẩm nang"
      iframeSrc="/api/fulook-studio/app"
    />
  );
}
