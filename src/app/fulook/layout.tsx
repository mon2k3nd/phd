import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { AppSubdomainProvider } from "@/components/providers/AppSubdomainProvider";
import {
  findAppSubdomainByHost,
  toActiveSubdomainInfo,
} from "@/lib/app-domains";

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/images/fulook/icon.png", type: "image/png" }],
    shortcut: "/images/fulook/icon.png",
    apple: "/images/fulook/icon.png",
  },
};

export default async function FulookLayout({
  children,
}: {
  children: ReactNode;
}) {
  const headerList = await headers();
  const matched = findAppSubdomainByHost(headerList.get("host"));
  const subdomainInfo =
    matched && matched.id === "fulook" ? toActiveSubdomainInfo(matched) : null;

  return (
    <AppSubdomainProvider value={subdomainInfo}>
      {children}
    </AppSubdomainProvider>
  );
}
