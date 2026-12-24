import type { Metadata } from "next";
import { TypeStudioWorkspace } from "@/components/type-studio/TypeStudioWorkspace";
import { loadSeasonalIconConfig } from "@/lib/fulook-seasonal-icon-store";
import { isTypeStudioAuthenticated } from "@/lib/type-studio-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PHD Studio",
  description:
    "Không gian công cụ thương hiệu PHD Developer gồm Type Studio 20 mẫu vector, Motion Studio 90 GIF, Fulook Studio và Cẩm nang thiết kế 16 trang.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function TypeStudioPage() {
  const [authenticated, seasonal] = await Promise.all([
    isTypeStudioAuthenticated(),
    loadSeasonalIconConfig(),
  ]);
  return (
    <TypeStudioWorkspace
      initialAuthenticated={authenticated}
      initialFulookSeasonalConfig={seasonal.config}
      initialFulookStorageBackend={seasonal.storageBackend}
    />
  );
}
