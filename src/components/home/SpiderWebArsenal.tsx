"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/components/ui";
import { triggerButtonPulse } from "@/components/ui/tactile-press";

interface ProjectRef {
  name: string;
  href: string;
  icon?: string;
}

interface TechNode {
  id: string;
  name: string;
  iconSrc?: string;
  customLogo?: "flutter" | "kotlin";
  projects: readonly ProjectRef[];
  /** Coordinates in the 1200x520 schematic canvas */
  x: number;
  y: number;
}

const TECH_NODES: readonly TechNode[] = [
  {
    id: "flutter",
    name: "Flutter",
    customLogo: "flutter",
    projects: [
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "StayNews", href: "/p/staynews", icon: "/images/staynews/icon.png" },
    ],
    x: 130,
    y: 170,
  },
  {
    id: "kotlin",
    name: "Kotlin",
    customLogo: "kotlin",
    projects: [
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
    ],
    x: 130,
    y: 350,
  },
  {
    id: "nextjs",
    name: "Next.js",
    iconSrc: "/assets/icons/nextjs.svg",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "PHD Pulse", href: "/#work" },
    ],
    x: 440,
    y: 110,
  },
  {
    id: "react",
    name: "React",
    iconSrc: "/assets/icons/react.svg",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "DocuMind AI", href: "/#work" },
    ],
    x: 440,
    y: 260,
  },
  {
    id: "typescript",
    name: "TypeScript",
    iconSrc: "/assets/icons/typescript.svg",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "DocuMind AI", href: "/#work" },
    ],
    x: 440,
    y: 410,
  },
  {
    id: "nodejs",
    name: "Node.js",
    iconSrc: "/assets/icons/nodejs.svg",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "LedgerX", href: "/#work" },
    ],
    x: 760,
    y: 170,
  },
  {
    id: "redis",
    name: "Redis",
    iconSrc: "/assets/icons/redis.svg",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "StayNews", href: "/p/staynews", icon: "/images/staynews/icon.png" },
    ],
    x: 760,
    y: 350,
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    iconSrc: "/assets/icons/postgres.svg",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "OmniERP", href: "/#work" },
    ],
    x: 1070,
    y: 110,
  },
  {
    id: "docker",
    name: "Docker",
    iconSrc: "/assets/icons/docker.svg",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "OmniERP", href: "/#work" },
    ],
    x: 1070,
    y: 260,
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    iconSrc: "/assets/icons/cloudflare.svg",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
    ],
    x: 1070,
    y: 410,
  },
];

const EDGES: readonly [string, string][] = [
  ["flutter", "nodejs"],
  ["flutter", "cloudflare"],
  ["kotlin", "nodejs"],
  ["kotlin", "redis"],
  ["nextjs", "react"],
  ["nextjs", "nodejs"],
  ["nextjs", "cloudflare"],
  ["react", "typescript"],
  ["react", "nodejs"],
  ["typescript", "nodejs"],
  ["typescript", "postgres"],
  ["nodejs", "redis"],
  ["nodejs", "postgres"],
  ["nodejs", "docker"],
  ["redis", "postgres"],
  ["redis", "docker"],
  ["postgres", "docker"],
  ["docker", "cloudflare"],
];

function PlatformLogo({
  node,
  size = 54,
}: {
  node: TechNode;
  size?: number;
}) {
  if (node.customLogo === "flutter") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path d="M14.314 2L4.3 12.014L7.386 15.1L20.486 2H14.314Z" fill="#47C5FB" />
        <path d="M14.314 11.242L8.928 16.628L12.014 19.714L14.314 17.414L20.486 11.242H14.314Z" fill="#47C5FB" />
        <path d="M12.014 19.714L14.314 22H20.486L15.1 16.628L12.014 19.714Z" fill="#00569E" />
        <path d="M8.928 16.628L12.014 13.542L15.1 16.628L12.014 19.714L8.928 16.628Z" fill="#00B5F8" />
      </svg>
    );
  }

  if (node.customLogo === "kotlin") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="kotlin-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E44857" />
            <stop offset="50%" stopColor="#C711E1" />
            <stop offset="100%" stopColor="#7F52FF" />
          </linearGradient>
        </defs>
        <path d="M21 21H3V3H21L12 12L21 21Z" fill="url(#kotlin-grad)" />
      </svg>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={node.iconSrc}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className="object-contain"
      style={{ width: size, height: size }}
    />
  );
}

/** Orthogonal + 45-degree precision circuit trace (hardware schematic style) */
function buildSchematicPath(a: TechNode, b: TechNode) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) < 20) {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  if (Math.abs(dy) < 10) {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  const midX = a.x + dx * 0.5;
  const chamfer = Math.min(Math.abs(dx) * 0.22, Math.abs(dy) * 0.5, 56);
  return `M ${a.x} ${a.y} L ${midX - chamfer} ${a.y} L ${midX + chamfer} ${b.y} L ${b.x} ${b.y}`;
}

export function SpiderWebArsenal() {
  const [selectedId, setSelectedId] = useState<string>("flutter");

  const nodeMap = useMemo(() => {
    const map = new Map<string, TechNode>();
    for (const node of TECH_NODES) map.set(node.id, node);
    return map;
  }, []);

  const activeTech = nodeMap.get(selectedId) ?? TECH_NODES[0]!;

  const connectedIds = useMemo(() => {
    const set = new Set<string>([activeTech.id]);
    for (const [from, to] of EDGES) {
      if (from === activeTech.id) set.add(to);
      if (to === activeTech.id) set.add(from);
    }
    return set;
  }, [activeTech.id]);

  return (
    <MotionConfig reducedMotion="never">
      <section
        id="arsenal"
        data-scene="arsenal"
        aria-labelledby="arsenal-heading"
        style={{ contain: "layout style" }}
        className="relative flex min-h-screen w-full flex-col justify-between bg-transparent py-16 sm:py-20 lg:py-24"
      >
        <span id="ky-thuat" aria-hidden="true" className="sr-only" />

        <div className="mx-auto flex w-full max-w-[1720px] flex-1 flex-col justify-between px-6 sm:px-10 lg:px-14 xl:px-20">
          {/* Clean Title Only */}
          <div className="border-t border-white/12 pt-8 sm:pt-10">
            <h2
              id="arsenal-heading"
              className="text-4xl leading-[1.03] font-semibold tracking-[-0.035em] text-white [text-shadow:0_4px_24px_rgba(2,6,23,0.55)] sm:text-5xl xl:text-[56px]"
            >
              Kiến trúc &amp; Kỹ thuật.
            </h2>
          </div>

          {/* Full-Screen Pure-Logo Schematic Diagram (Desktop / Tablet) */}
          <div className="relative my-auto hidden w-full py-6 md:block">
            <div className="relative mx-auto aspect-[1200/520] w-full max-h-[62vh]">
              <svg
                viewBox="0 0 1200 520"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <mask id="arsenal-node-cutout">
                    <rect x="-100" y="-100" width="1400" height="720" fill="white" />
                    {TECH_NODES.map((n) => (
                      <circle key={n.id} cx={n.x} cy={n.y} r="46" fill="black" />
                    ))}
                  </mask>
                </defs>
                <g mask="url(#arsenal-node-cutout)">
                  {EDGES.map(([fromId, toId]) => {
                    const a = nodeMap.get(fromId);
                    const b = nodeMap.get(toId);
                    if (!a || !b) return null;
                    const isActive =
                      fromId === activeTech.id || toId === activeTech.id;
                    const d = buildSchematicPath(a, b);
                    return (
                      <path
                        key={`${fromId}-${toId}`}
                        d={d}
                        stroke={
                          isActive
                            ? "rgba(224, 242, 254, 0.85)"
                            : "rgba(255, 255, 255, 0.14)"
                        }
                        strokeWidth={isActive ? 1.8 : 1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="transition-all duration-300"
                      />
                    );
                  })}
                </g>
              </svg>

              {/* Pure Floating Platform Logos (Zero cards, zero boxes, zero text inside nodes) */}
              {TECH_NODES.map((node) => {
                const isSelected = node.id === activeTech.id;
                const isConnected = connectedIds.has(node.id);
                const leftPct = (node.x / 1200) * 100;
                const topPct = (node.y / 520) * 100;

                return (
                  <motion.button
                    key={node.id}
                    type="button"
                    aria-label={node.name}
                    title={node.name}
                    onMouseEnter={() => setSelectedId(node.id)}
                    onFocus={() => setSelectedId(node.id)}
                    onClick={(e) => {
                      triggerButtonPulse(e, "accent");
                      setSelectedId(node.id);
                    }}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    whileHover={{ scale: 1.18 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    className={cn(
                      "group absolute flex h-20 w-20 cursor-pointer items-center justify-center rounded-full transition-all duration-300 lg:h-24 lg:w-24",
                      isSelected
                        ? "z-20 scale-115 opacity-100 drop-shadow-[0_0_28px_rgba(125,211,252,0.55)]"
                        : isConnected
                          ? "z-10 opacity-100 drop-shadow-[0_6px_18px_rgba(2,6,23,0.45)]"
                          : "z-10 opacity-32 hover:opacity-100",
                    )}
                  >
                    <PlatformLogo node={node} size={54} />
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Mobile (< md) Pure-Logo Grid */}
          <div className="my-10 grid grid-cols-2 gap-6 sm:grid-cols-5 md:hidden">
            {TECH_NODES.map((node) => {
              const isSelected = node.id === activeTech.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-label={node.name}
                  title={node.name}
                  onClick={(e) => {
                    triggerButtonPulse(e, "accent");
                    setSelectedId(node.id);
                  }}
                  className={cn(
                    "flex h-20 cursor-pointer items-center justify-center transition-all duration-200",
                    isSelected
                      ? "scale-115 opacity-100 drop-shadow-[0_0_20px_rgba(125,211,252,0.5)]"
                      : "opacity-60 hover:opacity-100",
                  )}
                >
                  <PlatformLogo node={node} size={46} />
                </button>
              );
            })}
          </div>

          {/* Minimal Bottom Line: Selected Logo + Name + Project Links Only */}
          <div
            data-surface="content"
            className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 sm:pr-36"
          >
            <div className="flex items-center gap-3.5">
              <PlatformLogo node={activeTech} size={26} />
              <span className="text-[18px] font-semibold tracking-[-0.02em] text-white">
                {activeTech.name}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTech.projects.map((proj) => (
                <Link
                  key={`${activeTech.id}-${proj.name}`}
                  href={proj.href}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-all hover:border-white hover:bg-white hover:text-[#07132B]"
                >
                  {proj.icon && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={proj.icon}
                      alt=""
                      width={15}
                      height={15}
                      className="h-3.5 w-3.5 rounded object-cover"
                    />
                  )}
                  <span>{proj.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
