import type { ReactNode } from "react";
import { FulookFooter, FulookHeader } from "@/components/fulook/FulookChrome";

export default function FulookLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-transparent text-[#0B172A]">
      <FulookHeader />
      <div className="relative z-10">{children}</div>
      <FulookFooter />
    </div>
  );
}
