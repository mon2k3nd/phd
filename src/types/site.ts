import type { ShowcaseProject } from "@/data/showcase-projects";

export type ThemeMode = "dark" | "light";
export type BrandTheme = "black" | "blue" | "amber" | "emerald" | "orange" | "pink";

export interface HomeHeroConfig {
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  cyberPortrait: string;
  suitPortrait: string;
}

export interface SdlcStageConfig {
  step: string;
  short: string;
  title: string;
  en: string;
  provider: string;
  client: string;
  output: string;
}

export interface ArsenalMetricConfig {
  value: string;
  suffix: string;
  label: string;
}

export interface ArsenalTechNodeConfig {
  id: string;
  name: string;
  icon: string;
  layer: string;
  role: string;
  accentHex: string;
  metricValue: string;
  metricLabel: string;
  note: string;
  snippetFile: string;
  snippetLines: string[];
  col: number;
  row: number;
}

export interface ContactInfo {
  email: string;
  zaloUrl: string;
  whatsappUrl: string;
  location: string;
  responseSla: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
}

export interface SiteConfig {
  brand: {
    name: string;
    shortName: string;
    subtitle: string;
    domain: string;
  };
  defaults: {
    theme: ThemeMode;
    brandPreset: BrandTheme;
  };
  homeHero: HomeHeroConfig;
  showcaseProjects: ShowcaseProject[];
  sdlcStages: SdlcStageConfig[];
  arsenalMetrics: ArsenalMetricConfig[];
  arsenalNodes: ArsenalTechNodeConfig[];
  contact: ContactInfo;
  socials: SocialLinks;
}
