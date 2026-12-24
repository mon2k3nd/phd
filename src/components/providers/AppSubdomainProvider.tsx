"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ActiveSubdomainInfo } from "@/lib/app-domains";

const AppSubdomainContext = createContext<ActiveSubdomainInfo | null>(null);

export function AppSubdomainProvider({
  value,
  children,
}: {
  value: ActiveSubdomainInfo | null;
  children: ReactNode;
}) {
  return (
    <AppSubdomainContext.Provider value={value}>
      {children}
    </AppSubdomainContext.Provider>
  );
}

export function useAppSubdomain(): ActiveSubdomainInfo | null {
  return useContext(AppSubdomainContext);
}
