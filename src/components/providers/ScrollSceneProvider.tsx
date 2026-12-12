"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";

export type SceneId = "hero" | "work" | "arsenal" | "contact";

export interface ScenePalette {
  id: SceneId;
  index: string;
  label: string;
  bg: string;
  bgAlt: string;
  accent: string;
  accent2: string;
  accent3: string;
  webRgb: string;
  glowRgb: string;
  nebula1Rgb: string;
  nebula2Rgb: string;
}

/**
 * Calm, readable obsidian palettes: near-black neutrals, single crimson accent
 * (#E62429), and restrained steel blue secondary. Transitions between sections
 * stay subtle so typography remains effortless to read.
 */
export const SPIDER_SCENES: ScenePalette[] = [
  {
    id: "hero",
    index: "01",
    label: "Trang chủ",
    bg: "#08090C",
    bgAlt: "#0D0F14",
    accent: "#E62429",
    accent2: "#4B6B9B",
    accent3: "#7A93B8",
    webRgb: "235, 238, 245",
    glowRgb: "230, 36, 41",
    nebula1Rgb: "230, 36, 41",
    nebula2Rgb: "75, 107, 155",
  },
  {
    id: "work",
    index: "02",
    label: "Dự án",
    bg: "#0B0C0F",
    bgAlt: "#111318",
    accent: "#E62429",
    accent2: "#5474A4",
    accent3: "#829BC0",
    webRgb: "228, 232, 240",
    glowRgb: "230, 36, 41",
    nebula1Rgb: "230, 36, 41",
    nebula2Rgb: "84, 116, 164",
  },
  {
    id: "arsenal",
    index: "03",
    label: "Kỹ thuật",
    bg: "#0A0C10",
    bgAlt: "#10131A",
    accent: "#E62429",
    accent2: "#4E6E9E",
    accent3: "#7C96BC",
    webRgb: "228, 232, 240",
    glowRgb: "230, 36, 41",
    nebula1Rgb: "230, 36, 41",
    nebula2Rgb: "78, 110, 158",
  },
  {
    id: "contact",
    index: "04",
    label: "Liên hệ",
    bg: "#0C0A0C",
    bgAlt: "#131014",
    accent: "#E62429",
    accent2: "#4B6B9B",
    accent3: "#889BB8",
    webRgb: "235, 238, 245",
    glowRgb: "230, 36, 41",
    nebula1Rgb: "230, 36, 41",
    nebula2Rgb: "75, 107, 155",
  },
];

export const SPIDER_SCENES_LIGHT: ScenePalette[] = [
  {
    id: "hero",
    index: "01",
    label: "Trang chủ",
    bg: "#F7F5F0",
    bgAlt: "#EFECE6",
    accent: "#C81E2B",
    accent2: "#33558A",
    accent3: "#4A6E9E",
    webRgb: "28, 32, 44",
    glowRgb: "200, 30, 43",
    nebula1Rgb: "200, 30, 43",
    nebula2Rgb: "51, 85, 138",
  },
  {
    id: "work",
    index: "02",
    label: "Dự án",
    bg: "#F4F2ED",
    bgAlt: "#EBE8E1",
    accent: "#C81E2B",
    accent2: "#33558A",
    accent3: "#4A6E9E",
    webRgb: "28, 32, 44",
    glowRgb: "200, 30, 43",
    nebula1Rgb: "200, 30, 43",
    nebula2Rgb: "51, 85, 138",
  },
  {
    id: "arsenal",
    index: "03",
    label: "Kỹ thuật",
    bg: "#F3F4F6",
    bgAlt: "#E9ECF0",
    accent: "#C81E2B",
    accent2: "#33558A",
    accent3: "#4A6E9E",
    webRgb: "28, 32, 44",
    glowRgb: "200, 30, 43",
    nebula1Rgb: "200, 30, 43",
    nebula2Rgb: "51, 85, 138",
  },
  {
    id: "contact",
    index: "04",
    label: "Liên hệ",
    bg: "#F7F4F2",
    bgAlt: "#EFEAE6",
    accent: "#C81E2B",
    accent2: "#33558A",
    accent3: "#4A6E9E",
    webRgb: "28, 32, 44",
    glowRgb: "200, 30, 43",
    nebula1Rgb: "200, 30, 43",
    nebula2Rgb: "51, 85, 138",
  },
];

const SCENE_INDEX_BY_ID: Record<SceneId, number> = {
  hero: 0,
  work: 1,
  arsenal: 2,
  contact: 3,
};

function isSceneId(value: string | undefined): value is SceneId {
  return (
    value === "hero" ||
    value === "work" ||
    value === "arsenal" ||
    value === "contact"
  );
}

function applyPaletteToRoot(root: HTMLElement, palette: ScenePalette) {
  root.style.setProperty("--scene-bg", palette.bg);
  root.style.setProperty("--scene-bg-alt", palette.bgAlt);
  root.style.setProperty("--scene-accent", palette.accent);
  root.style.setProperty("--scene-accent-2", palette.accent2);
  root.style.setProperty("--scene-accent-3", palette.accent3);
  root.style.setProperty("--scene-web-rgb", palette.webRgb);
  root.style.setProperty("--scene-glow-rgb", palette.glowRgb);
  root.style.setProperty("--scene-nebula-1", palette.nebula1Rgb);
  root.style.setProperty("--scene-nebula-2", palette.nebula2Rgb);
  if (root.dataset.activeScene !== palette.id) {
    root.dataset.activeScene = palette.id;
  }
}

export interface ScrollSceneContextValue {
  activeScene: SceneId;
  activeIndex: number;
  progress: number;
  palette: ScenePalette;
}

const DEFAULT_CONTEXT: ScrollSceneContextValue = {
  activeScene: "hero",
  activeIndex: 0,
  progress: 0,
  palette: SPIDER_SCENES[0],
};

const ScrollSceneContext = createContext<ScrollSceneContextValue>(DEFAULT_CONTEXT);

export function ScrollSceneProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { theme, mounted } = useTheme();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);

  // Sync CSS custom properties ONLY when the active scene or theme actually changes.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    const isLight = mounted ? theme === "light" : root.dataset.theme === "light";
    const list = isLight ? SPIDER_SCENES_LIGHT : SPIDER_SCENES;
    const palette = list[activeIndex] ?? list[0];
    applyPaletteToRoot(root, palette);
  }, [activeIndex, theme, mounted]);

  // Observe [data-scene] sections via IntersectionObserver (zero per-frame work).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-scene]"),
    ).filter((el) => isSceneId(el.dataset.scene));

    if (nodes.length === 0) {
      if (activeIndexRef.current !== 0) {
        activeIndexRef.current = 0;
        setActiveIndex(0);
      }
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.scene;
          if (!isSceneId(id)) continue;
          if (entry.intersectionRatio >= bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestIdx = SCENE_INDEX_BY_ID[id];
          }
        }
        if (bestIdx !== -1 && bestIdx !== activeIndexRef.current) {
          activeIndexRef.current = bestIdx;
          setActiveIndex(bestIdx);
        }
      },
      {
        rootMargin: "-30% 0px -30% 0px",
        threshold: [0, 0.15, 0.4],
      },
    );

    for (const node of nodes) {
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  const value = useMemo<ScrollSceneContextValue>(() => {
    const activeList =
      mounted && theme === "light" ? SPIDER_SCENES_LIGHT : SPIDER_SCENES;
    const palette = activeList[activeIndex] ?? activeList[0];
    return {
      activeScene: palette.id,
      activeIndex,
      progress: activeIndex / Math.max(1, activeList.length - 1),
      palette,
    };
  }, [activeIndex, theme, mounted]);

  return (
    <ScrollSceneContext.Provider value={value}>
      {children}
    </ScrollSceneContext.Provider>
  );
}

export function useScrollScene(): ScrollSceneContextValue {
  return useContext(ScrollSceneContext);
}
