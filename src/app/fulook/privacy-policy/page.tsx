import type { Metadata } from "next";
import { FulookPrivacyPolicy } from "@/components/fulook/FulookPrivacyPolicy";
import { FULOOK_META } from "@/data/fulook-data";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import { readRuntimeSiteConfig } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chính sách Quyền riêng tư — Fulook (Google Play / CH Play)",
  description:
    "Chính sách Quyền riêng tư chính thức của ứng dụng Fulook phát triển bởi PHD Developer. Minh bạch quyền truy cập thiết bị, quảng cáo, thanh toán, Data Safety và quy trình xóa dữ liệu đạt chuẩn Google Play.",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Chính sách Quyền riêng tư — Fulook",
    description:
      "Official Privacy Policy & Google Play Data Safety Disclosure for Fulook.",
    images: [
      {
        url: FULOOK_META.iconPath,
        width: 512,
        height: 512,
        alt: "Fulook Privacy Policy",
      },
    ],
  },
};

export default async function FulookPrivacyPolicyPage() {
  const runtime = await readRuntimeSiteConfig();
  const runtimeBrand =
    runtime && typeof runtime.brand === "object" && runtime.brand !== null
      ? (runtime.brand as Record<string, unknown>)
      : null;
  const runtimeContact =
    runtime && typeof runtime.contact === "object" && runtime.contact !== null
      ? (runtime.contact as Record<string, unknown>)
      : null;

  const developerName =
    (typeof runtimeBrand?.name === "string" && runtimeBrand.name.trim()) ||
    DEFAULT_SITE_CONFIG.brand.name;
  const contactEmail =
    (typeof runtimeContact?.email === "string" && runtimeContact.email.trim()) ||
    DEFAULT_SITE_CONFIG.contact.email;
  const location =
    (typeof runtimeContact?.location === "string" &&
      runtimeContact.location.trim()) ||
    DEFAULT_SITE_CONFIG.contact.location;

  return (
    <FulookPrivacyPolicy
      initialContact={{
        developerName,
        contactEmail,
        location,
        website: FULOOK_META.developerWebsite,
      }}
    />
  );
}
