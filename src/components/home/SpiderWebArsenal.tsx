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
  layer: string;
  accentHex: string;
  iconSrc?: string;
  customLogo?: "flutter" | "kotlin";
  summary: string;
  projects: readonly ProjectRef[];
  /** Coordinates in the 1200x520 architectural SVG canvas */
  x: number;
  y: number;
}

const LAYERS = [
  { label: "01 · Mobile", xPct: 11.67 },
  { label: "02 · Frontend", xPct: 37.08 },
  { label: "03 · Backend", xPct: 62.92 },
  { label: "04 · Data & Edge", xPct: 88.33 },
] as const;

const TECH_NODES: readonly TechNode[] = [
  {
    id: "flutter",
    name: "Flutter",
    layer: "Mobile",
    accentHex: "#38BDF8",
    customLogo: "flutter",
    summary:
      "Ứng dụng di động đa nền tảng iOS & Android với Riverpod, GoRouter và xử lý media mượt mà.",
    projects: [
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "StayNews", href: "/p/staynews", icon: "/images/staynews/icon.png" },
    ],
    x: 140,
    y: 175,
  },
  {
    id: "kotlin",
    name: "Kotlin",
    layer: "Mobile",
    accentHex: "#A78BFA",
    customLogo: "kotlin",
    summary:
      "Native Android, Camera2, Media3 và đóng dấu GPS/thời gian thực địa độ chính xác cao.",
    projects: [
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
    ],
    x: 140,
    y: 345,
  },
  {
    id: "nextjs",
    name: "Next.js",
    layer: "Frontend",
    accentHex: "#F8FAFC",
    iconSrc: "/assets/icons/nextjs.svg",
    summary:
      "App Router, Static SSG tối ưu SEO, tải trang tức thì và chuyển cảnh mượt chuẩn 120Hz.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "PHD Pulse", href: "/#work" },
    ],
    x: 445,
    y: 115,
  },
  {
    id: "react",
    name: "React",
    layer: "Frontend",
    accentHex: "#38BDF8",
    iconSrc: "/assets/icons/react.svg",
    summary:
      "Kiến trúc component mô-đun, tối ưu render và tương tác trực tiếp trên mọi kích thước màn hình.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "DocuMind AI", href: "/#work" },
    ],
    x: 445,
    y: 260,
  },
  {
    id: "typescript",
    name: "TypeScript",
    layer: "Frontend",
    accentHex: "#60A5FA",
    iconSrc: "/assets/icons/typescript.svg",
    summary:
      "Kiểm soát kiểu dữ liệu chặt chẽ từ giao diện đến API và toàn bộ cấu trúc mã nguồn.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "DocuMind AI", href: "/#work" },
    ],
    x: 445,
    y: 405,
  },
  {
    id: "nodejs",
    name: "Node.js",
    layer: "Backend",
    accentHex: "#34D399",
    iconSrc: "/assets/icons/nodejs.svg",
    summary:
      "Dịch vụ API hiệu năng cao, WebSocket/SSE thời gian thực, hóa đơn và thông báo đẩy.",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "LedgerX", href: "/#work" },
    ],
    x: 755,
    y: 175,
  },
  {
    id: "redis",
    name: "Redis",
    layer: "Backend",
    accentHex: "#F87171",
    iconSrc: "/assets/icons/redis.svg",
    summary:
      "Bộ nhớ đệm độ trễ dưới mili-giây, hàng đợi tác vụ và đồng bộ phiên theo thời gian thực.",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "StayNews", href: "/p/staynews", icon: "/images/staynews/icon.png" },
    ],
    x: 755,
    y: 345,
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    layer: "Data & Edge",
    accentHex: "#38BDF8",
    iconSrc: "/assets/icons/postgres.svg",
    summary:
      "Cơ sở dữ liệu quan hệ chuẩn ACID, tối ưu chỉ mục và toàn vẹn dữ liệu nghiệp vụ.",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "OmniERP", href: "/#work" },
    ],
    x: 1060,
    y: 115,
  },
  {
    id: "docker",
    name: "Docker",
    layer: "Data & Edge",
    accentHex: "#38BDF8",
    iconSrc: "/assets/icons/docker.svg",
    summary:
      "Đóng gói hạ tầng đồng nhất, triển khai tự động và cô lập dịch vụ an toàn.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "OmniERP", href: "/#work" },
    ],
    x: 1060,
    y: 260,
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    layer: "Data & Edge",
    accentHex: "#FB923C",
    iconSrc: "/assets/icons/cloudflare.svg",
    summary:
      "Phân phối CDN toàn cầu, bảo mật lớp biên và tối ưu tốc độ truy cập tại Việt Nam & quốc tế.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
    ],
    x: 1060,
    y: 405,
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
  size = 38,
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

function buildCurvePath(a: TechNode, b: TechNode) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  // Vertical column link vs horizontal cross-layer link
  if (Math.abs(dx) < 20) {
    const curveOffset = dy > 0 ? 44 : -44;
    return `M ${a.x} ${a.y} C ${a.x + curveOffset} ${a.y + dy * 0.35}, ${b.x + curveOffset} ${b.y - dy * 0.35}, ${b.x} ${b.y}`;
  }
  const c1x = a.x + dx * 0.48;
  const c2x = b.x - dx * 0.48;
  return `M ${a.x} ${a.y} C ${c1x} ${a.y}, ${c2x} ${b.y}, ${b.x} ${b.y}`;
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
        className="relative flex min-h-screen w-full flex-col justify-between bg-transparent py-20 sm:py-24 lg:py-24"
      >
        <span id="ky-thuat" aria-hidden="true" className="sr-only" />

        <style>{`
          @keyframes arsenalSignalFlow {
            from { stroke-dashoffset: 64; }
            to { stroke-dashoffset: 0; }
          }
          .arsenal-signal-active {
            animation: arsenalSignalFlow 1.8s linear infinite;
          }
        `}</style>

        <div className="mx-auto flex w-full max-w-[1720px] flex-1 flex-col justify-between px-6 sm:px-10 lg:px-14 xl:px-20">
          {/* Top Heading */}
          <div className="border-t border-white/14 pt-8 sm:pt-10">
            <div data-surface="content" className="flex flex-wrap items-end justify-between gap-4">
              <h2
                id="arsenal-heading"
                className="text-4xl leading-[1.03] font-semibold tracking-[-0.035em] text-white [text-shadow:0_4px_24px_rgba(2,6,23,0.55)] sm:text-5xl xl:text-[56px]"
              >
                Kiến trúc &amp; Kỹ thuật.
              </h2>
              <span className="font-mono text-[11.5px] uppercase tracking-[0.2em] text-sky-300/75">
                System Topology · 10 Core Platforms
              </span>
            </div>
          </div>

          {/* Centerpiece: Full-Screen World-Class Logo Architecture Diagram (Desktop / Tablet) */}
          <div className="relative my-auto hidden w-full py-6 md:block">
            {/* Layer Labels */}
            <div className="relative mb-3 h-5 w-full">
              {LAYERS.map((layer) => (
                <span
                  key={layer.label}
                  style={{ left: `${layer.xPct}%` }}
                  className="absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-slate-400/80"
                >
                  {layer.label}
                </span>
              ))}
            </div>

            {/* Interactive SVG + Pure Logo Nodes Stage */}
            <div className="relative mx-auto aspect-[1200/520] w-full max-h-[58vh]">
              <svg
                viewBox="0 0 1200 520"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="arsenal-edge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#E0F2FE" stopOpacity="1" />
                    <stop offset="100%" stopColor="#818CF8" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Subtle architectural guide columns */}
                {LAYERS.map((layer) => {
                  const cx = (layer.xPct / 100) * 1200;
                  return (
                    <line
                      key={layer.label}
                      x1={cx}
                      y1={36}
                      x2={cx}
                      y2={484}
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="1"
                      strokeDasharray="4 6"
                    />
                  );
                })}

                {/* Base inactive connections */}
                {EDGES.map(([fromId, toId]) => {
                  const a = nodeMap.get(fromId);
                  const b = nodeMap.get(toId);
                  if (!a || !b) return null;
                  const isActiveEdge =
                    fromId === activeTech.id || toId === activeTech.id;
                  const pathD = buildCurvePath(a, b);
                  return (
                    <g key={`${fromId}-${toId}`}>
                      <path
                        d={pathD}
                        stroke={
                          isActiveEdge
                            ? "rgba(56, 189, 248, 0.34)"
                            : "rgba(148, 163, 184, 0.16)"
                        }
                        strokeWidth={isActiveEdge ? 2.2 : 1.15}
                        className="transition-all duration-300"
                      />
                      {isActiveEdge && (
                        <path
                          d={pathD}
                          stroke="url(#arsenal-edge-grad)"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeDasharray="10 54"
                          className="arsenal-signal-active"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Pure Platform Logo Nodes (Zero text inside nodes) */}
              {TECH_NODES.map((node) => {
                const isSelected = node.id === activeTech.id;
                const isConnected = connectedIds.has(node.id);
                const leftPct = (node.x / 1200) * 100;
                const topPct = (node.y / 520) * 100;

                return (
                  <motion.button
                    key={node.id}
                    type="button"
                    aria-label={`${node.name} (${node.layer})`}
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
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 400, damping: 26 }}
                    className={cn(
                      "group absolute flex h-18 w-18 cursor-pointer items-center justify-center rounded-2xl border transition-all duration-300 lg:h-22 lg:w-22 xl:h-24 xl:w-24",
                      isSelected
                        ? "z-20 border-sky-300/80 bg-[#0A1D3D]/95 shadow-[0_0_42px_rgba(56,189,248,0.38),inset_0_1px_0_rgba(255,255,255,0.28)]"
                        : isConnected
                          ? "z-10 border-white/30 bg-[#081733]/90 opacity-100 shadow-[0_12px_32px_rgba(2,6,23,0.45)]"
                          : "z-10 border-white/12 bg-[#07132B]/75 opacity-45 hover:border-white/35 hover:opacity-100",
                    )}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-2 rounded-[22px] border border-sky-300/35"
                      />
                    )}
                    <PlatformLogo node={node} size={40} />
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Mobile (< md) Clean Pure-Logo Grid (Zero horizontal overflow) */}
          <div className="my-8 grid grid-cols-2 gap-3.5 sm:grid-cols-5 md:hidden">
            {TECH_NODES.map((node) => {
              const isSelected = node.id === activeTech.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-label={`${node.name} (${node.layer})`}
                  title={node.name}
                  onClick={(e) => {
                    triggerButtonPulse(e, "accent");
                    setSelectedId(node.id);
                  }}
                  className={cn(
                    "flex h-20 cursor-pointer items-center justify-center rounded-2xl border transition-all duration-200",
                    isSelected
                      ? "border-sky-300/80 bg-[#0A1D3D]/95 shadow-[0_0_28px_rgba(56,189,248,0.3)]"
                      : "border-white/14 bg-[#07132B]/80 opacity-75 hover:opacity-100",
                  )}
                >
                  <PlatformLogo node={node} size={34} />
                </button>
              );
            })}
          </div>

          {/* Bottom Minimal Architectural Readout Bar */}
          <div
            data-surface="content"
            className="flex flex-col gap-4 border-t border-white/12 pt-5 sm:flex-row sm:items-center sm:justify-between sm:pr-36"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#081733]/90">
                <PlatformLogo node={activeTech} size={24} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-[17px] font-semibold tracking-[-0.02em] text-white">
                    {activeTech.name}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-sky-300/85">
                    {activeTech.layer}
                  </span>
                </div>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-slate-300">
                  {activeTech.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              {activeTech.projects.map((proj) => (
                <Link
                  key={`${activeTech.id}-${proj.name}`}
                  href={proj.href}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/16 bg-white/[0.06] px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-all hover:border-sky-300/60 hover:bg-white hover:text-[#07132B]"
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
