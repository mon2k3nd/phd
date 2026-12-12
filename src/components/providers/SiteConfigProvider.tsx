"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import type { SiteConfig } from "@/types/site";

export const SITE_CONFIG_STORAGE_KEY = "phd_site_config";

export type ConfigSyncStatus = "idle" | "saving" | "saved-server" | "saved-local";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMergeConfig<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override !== undefined ? override : base) as T;
  }

  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = result[key];
    const overrideVal = override[key];

    if (overrideVal === undefined) continue;

    if (Array.isArray(overrideVal)) {
      result[key] = overrideVal;
    } else if (isPlainObject(baseVal) && isPlainObject(overrideVal)) {
      result[key] = deepMergeConfig(baseVal, overrideVal);
    } else {
      result[key] = overrideVal;
    }
  }
  return result as T;
}

interface SiteConfigContextValue {
  config: SiteConfig;
  hasCustomOverrides: boolean;
  hydrated: boolean;
  syncStatus: ConfigSyncStatus;
  updateConfig: (
    updater: Partial<SiteConfig> | ((prev: SiteConfig) => SiteConfig),
  ) => void;
  resetConfig: () => void;
  exportJson: () => string;
  importJson: (jsonString: string) => { ok: boolean; error?: string };
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [hasCustomOverrides, setHasCustomOverrides] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<ConfigSyncStatus>("idle");

  // Load saved server config first (applies to ALL visitors), falling back cleanly to localStorage
  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetch("/api/site-config", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            ok?: boolean;
            hasServerOverride?: boolean;
            config?: unknown;
          };
          if (active && data.ok && data.hasServerOverride && isPlainObject(data.config)) {
            const merged = deepMergeConfig(DEFAULT_SITE_CONFIG, data.config);
            setConfig(merged);
            setHasCustomOverrides(true);
            setSyncStatus("saved-server");
            setHydrated(true);
            return;
          }
        }
      } catch {
        // Fallback to localStorage if API is unavailable
      }

      if (!active) return;

      try {
        const raw = localStorage.getItem(SITE_CONFIG_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (isPlainObject(parsed)) {
            setConfig(deepMergeConfig(DEFAULT_SITE_CONFIG, parsed));
            setHasCustomOverrides(true);
            setSyncStatus("saved-local");
          }
        }
      } catch {
        // Ignore malformed local JSON
      } finally {
        if (active) setHydrated(true);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: SiteConfig) => {
    setHasCustomOverrides(true);
    setSyncStatus("saving");
    try {
      localStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }

    void fetch("/api/site-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    })
      .then((res) => res.json())
      .then((data: { ok?: boolean; persistedToDisk?: boolean }) => {
        if (data.ok && data.persistedToDisk) {
          setSyncStatus("saved-server");
        } else {
          setSyncStatus("saved-local");
        }
      })
      .catch(() => {
        setSyncStatus("saved-local");
      });
  }, []);

  const updateConfig = useCallback(
    (updater: Partial<SiteConfig> | ((prev: SiteConfig) => SiteConfig)) => {
      setConfig((prev) => {
        const next =
          typeof updater === "function"
            ? updater(prev)
            : deepMergeConfig(prev, updater);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_SITE_CONFIG);
    setHasCustomOverrides(false);
    setSyncStatus("idle");
    try {
      localStorage.removeItem(SITE_CONFIG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    void fetch("/api/site-config", { method: "DELETE" }).catch(() => {});
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(config, null, 2);
  }, [config]);

  const importJson = useCallback(
    (jsonString: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonString) as unknown;
        if (!isPlainObject(parsed)) {
          return {
            ok: false,
            error: "Dữ liệu JSON phải là một đối tượng cấu hình hợp lệ.",
          };
        }
        const merged = deepMergeConfig(DEFAULT_SITE_CONFIG, parsed);
        setConfig(merged);
        persist(merged);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error
              ? `Lỗi cú pháp JSON: ${err.message}`
              : "Không thể phân tích cú pháp JSON.",
        };
      }
    },
    [persist],
  );

  const value = useMemo<SiteConfigContextValue>(
    () => ({
      config,
      hasCustomOverrides,
      hydrated,
      syncStatus,
      updateConfig,
      resetConfig,
      exportJson,
      importJson,
    }),
    [
      config,
      hasCustomOverrides,
      hydrated,
      syncStatus,
      updateConfig,
      resetConfig,
      exportJson,
      importJson,
    ],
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
    throw new Error("useSiteConfig must be used inside SiteConfigProvider");
  }
  return ctx;
}
