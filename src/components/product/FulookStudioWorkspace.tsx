"use client";

import { FulookSeasonalIconPanel } from "@/components/product/FulookSeasonalIconPanel";
import { ProductStudioWorkspace } from "@/components/product/ProductStudioWorkspace";
import type { SeasonalIconConfig } from "@/lib/fulook-seasonal-icon";

interface FulookStudioWorkspaceProps {
  initialAuthenticated: boolean;
  appIcon?: string;
  initialSeasonalConfig: SeasonalIconConfig;
  initialStorageBackend: "kv" | "file" | "memory";
}

export function FulookStudioWorkspace({
  initialAuthenticated,
  appIcon,
  initialSeasonalConfig,
  initialStorageBackend,
}: FulookStudioWorkspaceProps) {
  return (
    <ProductStudioWorkspace
      initialAuthenticated={initialAuthenticated}
      appIcon={appIcon}
      appName="Fulook"
      backHref="/fulook"
      studioTitle="Fulook Studio"
      badgeLabel="Logo theo mùa · Layer Studio"
      loginHeading="Đăng nhập Fulook Studio"
      loginDescription="Bảng điều khiển Logo theo mùa & lễ Tết, bộ công cụ Fulook Layer Studio và Cẩm nang thương hiệu 20 trang. Vui lòng nhập tài khoản quản trị để mở khóa."
      submitLabel="Mở khóa Fulook Studio"
      iframeTitle="Fulook Layer Studio & Cẩm nang"
      iframeSrc="/api/fulook-studio/app"
      secondaryTab={{
        id: "seasonal",
        label: "Logo theo mùa",
        primaryLabel: "Layer Studio",
        defaultActive: true,
        content: (
          <FulookSeasonalIconPanel
            embedded
            initialAuthenticated
            initialConfig={initialSeasonalConfig}
            initialStorageBackend={initialStorageBackend}
          />
        ),
      }}
    />
  );
}
