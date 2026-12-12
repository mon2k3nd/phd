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
import type { BrandTheme, ThemeMode } from "@/types/site";

export const THEME_STORAGE_KEY = "phd_theme";
export const BRAND_STORAGE_KEY = "phd_brand";

interface ThemeContextValue {
  theme: ThemeMode;
  brand: BrandTheme;
  mounted: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  setBrand: (next: BrandTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const initialTheme: ThemeMode = savedTheme === "light" ? "light" : "dark";

    root.dataset.theme = initialTheme;
    root.dataset.tone = initialTheme;
    root.dataset.brand = "black";
    setThemeState(initialTheme);
    setMounted(true);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    if (next !== "dark" && next !== "light") return;
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.dataset.tone = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      document.documentElement.dataset.tone = next;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const setBrand = useCallback((_next: BrandTheme) => {
    document.documentElement.dataset.brand = "black";
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      brand: "black",
      mounted,
      setTheme,
      toggleTheme,
      setBrand,
    }),
    [theme, mounted, setTheme, toggleTheme, setBrand],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
