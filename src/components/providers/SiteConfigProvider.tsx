"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import type { SiteConfig } from "@/types/site";

interface SiteConfigContextValue {
  config: SiteConfig;
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const value = useMemo<SiteConfigContextValue>(
    () => ({ config: DEFAULT_SITE_CONFIG }),
    [],
  );

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    return { config: DEFAULT_SITE_CONFIG };
  }
  return ctx;
}
