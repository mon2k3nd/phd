import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/images/fulook/icon.png", type: "image/png" }],
    shortcut: "/images/fulook/icon.png",
    apple: "/images/fulook/icon.png",
  },
};

export default function FulookLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
