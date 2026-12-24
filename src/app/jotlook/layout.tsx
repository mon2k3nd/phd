import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/images/jotlook/icon.png", type: "image/png" }],
    shortcut: "/images/jotlook/icon.png",
    apple: "/images/jotlook/icon.png",
  },
};

export default function JotlookLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
