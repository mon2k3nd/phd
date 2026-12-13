"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowUpRight,
  Cpu,
  Layers,
  Radio,
  Smartphone,
} from "lucide-react";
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
  role: string;
  accentHex: string;
  iconSrc?: string;
  fallbackIcon?: "mobile" | "kotlin" | "realtime";
  summary: string;
  projects: readonly ProjectRef[];
  col: number;
}

const LAYERS = ["Mobile", "Frontend", "Backend", "Data & Cloud"] as const;

const TECH_NODES: readonly TechNode[] = [
  {
    id: "flutter",
    name: "Flutter",
    layer: "Mobile",
    role: "iOS & Android đa nền tảng",
    accentHex: "#38BDF8",
    fallbackIcon: "mobile",
    summary:
      "Xây dựng ứng dụng di động mượt mà với Riverpod, GoRouter, Liquid Glass UI và xử lý media trực tiếp trên thiết bị.",
    projects: [
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "StayNews", href: "/p/staynews", icon: "/images/staynews/icon.png" },
    ],
    col: 0,
  },
  {
    id: "kotlin",
    name: "Kotlin",
    layer: "Mobile",
    role: "Camera2, Media3 & Native Android",
    accentHex: "#A78BFA",
    fallbackIcon: "kotlin",
    summary:
      "Tối ưu phần cứng camera, ghi hình thực địa, đóng dấu GPS/thời gian theo khung hình và xác thực tệp ngoại tuyến.",
    projects: [
      { name: "Fulook", href: "/fulook", icon: "/images/fulook/icon.png" },
    ],
    col: 0,
  },
  {
    id: "nextjs",
    name: "Next.js",
    layer: "Frontend",
    role: "App Router & Static SSG",
    accentHex: "#F8FAFC",
    iconSrc: "/assets/icons/nextjs.svg",
    summary:
      "Kiến trúc web tĩnh & App Router tối ưu SEO, tải trang tức thì và hiệu ứng chuyển động mượt.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "PHD Pulse", href: "/#work" },
    ],
    col: 1,
  },
  {
    id: "typescript",
    name: "TypeScript",
    layer: "Frontend",
    role: "Strict Type System",
    accentHex: "#60A5FA",
    iconSrc: "/assets/icons/typescript.svg",
    summary:
      "Kiểm soát kiểu dữ liệu chặt chẽ xuyên suốt giao diện, cấu trúc dự án và các thành phần tương tác.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "DocuMind AI", href: "/#work" },
    ],
    col: 1,
  },
  {
    id: "nodejs",
    name: "Node.js",
    layer: "Backend",
    role: "API & Services",
    accentHex: "#34D399",
    iconSrc: "/assets/icons/nodejs.svg",
    summary:
      "Xử lý nghiệp vụ API, quản lý hợp đồng, hóa đơn tự động và tích hợp thông báo đẩy cho ứng dụng di động.",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "LedgerX", href: "/#work" },
    ],
    col: 2,
  },
  {
    id: "realtime",
    name: "WebSocket & SSE",
    layer: "Backend",
    role: "Đồng bộ thời gian thực",
    accentHex: "#2DD4BF",
    fallbackIcon: "realtime",
    summary:
      "Truyền tải cập nhật trạng thái phòng, tin nhắn cư dân và bảng tin tức thì với độ trễ thấp.",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "StayNews", href: "/p/staynews", icon: "/images/staynews/icon.png" },
    ],
    col: 2,
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    layer: "Data & Cloud",
    role: "Cơ sở dữ liệu quan hệ",
    accentHex: "#38BDF8",
    iconSrc: "/assets/icons/postgres.svg",
    summary:
      "Lưu trữ dữ liệu nghiệp vụ chuẩn hóa, truy vấn nhanh và đảm bảo tính toàn vẹn giao dịch.",
    projects: [
      { name: "StayHub", href: "/p/stayhub", icon: "/images/stayhub/icon.png" },
      { name: "OmniERP", href: "/#work" },
    ],
    col: 3,
  },
  {
    id: "docker",
    name: "Docker & Edge",
    layer: "Data & Cloud",
    role: "Đóng gói & Triển khai",
    accentHex: "#38BDF8",
    iconSrc: "/assets/icons/docker.svg",
    summary:
      "Đóng gói môi trường đồng nhất và phân phối ứng dụng web tĩnh qua CDN toàn cầu.",
    projects: [
      { name: "PHD Developer", href: "/#work" },
      { name: "OmniERP", href: "/#work" },
    ],
    col: 3,
  },
];

function TechNodeGlyph({
  node,
  size = 24,
}: {
  node: TechNode;
  size?: number;
}) {
  if (node.iconSrc) {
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
  if (node.fallbackIcon === "mobile") {
    return <Smartphone style={{ width: size, height: size, color: node.accentHex }} />;
  }
  if (node.fallbackIcon === "kotlin") {
    return <Cpu style={{ width: size, height: size, color: node.accentHex }} />;
  }
  return <Radio style={{ width: size, height: size, color: node.accentHex }} />;
}

export function SpiderWebArsenal() {
  const [selectedId, setSelectedId] = useState<string>("flutter");
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const activeTech =
    TECH_NODES.find((item) => item.id === selectedId) ?? TECH_NODES[0]!;

  const handleInspectorMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (window.__phdScrolling || !inspectorRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const rotY = (nx - 0.5) * 6;
      const rotX = (0.5 - ny) * 5;
      inspectorRef.current.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0,0,0)`;
    },
    [],
  );

  const handleInspectorLeave = useCallback(() => {
    if (inspectorRef.current) {
      inspectorRef.current.style.transform =
        "perspective(950px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)";
    }
  }, []);

  return (
    <MotionConfig reducedMotion="never">
      <section
        id="arsenal"
        data-scene="arsenal"
        aria-labelledby="arsenal-heading"
        style={{ contain: "layout style" }}
        className="relative flex min-h-screen flex-col justify-center bg-transparent py-28 sm:py-36 lg:py-40"
      >
        <span id="ky-thuat" aria-hidden="true" className="sr-only" />

        <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14 xl:px-16">
          <div className="border-t border-white/14 pt-12 sm:pt-16">
            <div data-surface="content">
              <h2
                id="arsenal-heading"
                className="text-4xl leading-[1.03] font-semibold tracking-[-0.035em] text-white [text-shadow:0_4px_24px_rgba(2,6,23,0.55)] sm:text-5xl xl:text-[56px]"
              >
                Kiến trúc &amp; Kỹ thuật.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch xl:gap-8">
              {/* LEFT: 4-Layer Architecture Constellation */}
              <div
                data-surface="content"
                className="relative overflow-hidden rounded-[28px] border border-white/14 bg-[#07142D]/84 p-5 shadow-[0_24px_64px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.10)] sm:p-7 lg:col-span-7"
              >
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-4">
                  {LAYERS.map((layerName, colIdx) => {
                    const colNodes = TECH_NODES.filter((n) => n.col === colIdx);
                    const isLayerActive = activeTech.col === colIdx;
                    return (
                      <div key={layerName} className="flex flex-col gap-3">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span
                            className={cn(
                              "font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors",
                              isLayerActive ? "text-sky-300" : "text-slate-400",
                            )}
                          >
                            {layerName}
                          </span>
                          <Layers
                            className={cn(
                              "h-3 w-3 transition-colors",
                              isLayerActive ? "text-sky-300" : "text-slate-600",
                            )}
                          />
                        </div>

                        <div className="flex flex-col gap-3">
                          {colNodes.map((node) => {
                            const active = node.id === activeTech.id;
                            return (
                              <motion.button
                                key={node.id}
                                type="button"
                                onMouseEnter={() => setSelectedId(node.id)}
                                onClick={(e) => {
                                  triggerButtonPulse(e, "accent");
                                  setSelectedId(node.id);
                                }}
                                whileHover={{ y: -3, scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                transition={{
                                  type: "spring",
                                  stiffness: 380,
                                  damping: 24,
                                }}
                                className={cn(
                                  "relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border px-3 py-5 text-center transition-colors duration-200",
                                  active
                                    ? "border-sky-400/60 bg-white/[0.10] text-white shadow-[0_14px_30px_rgba(2,132,199,0.22)]"
                                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white",
                                )}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="arsenal-active-ring"
                                    transition={{
                                      type: "spring",
                                      stiffness: 420,
                                      damping: 32,
                                    }}
                                    className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-sky-300/60"
                                  />
                                )}
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.08]">
                                  <TechNodeGlyph node={node} size={24} />
                                </div>
                                <span className="mt-3 text-[13.5px] font-semibold tracking-[-0.01em]">
                                  {node.name}
                                </span>
                                <span className="mt-0.5 text-[11px] text-slate-400">
                                  {node.role}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: Clean Real-Project Spotlight Card (Zero fake code/metrics) */}
              <div
                data-surface="content"
                onMouseMove={handleInspectorMove}
                onMouseLeave={handleInspectorLeave}
                className="flex lg:col-span-5"
              >
                <div
                  ref={inspectorRef}
                  className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-[#07142D]/90 p-6 text-white shadow-[0_26px_64px_rgba(2,6,23,0.52),inset_0_1px_0_rgba(255,255,255,0.10)] transition-transform duration-300 ease-out will-change-transform sm:p-8"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTech.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="flex h-full flex-col justify-between gap-6"
                    >
                      <div>
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                            <TechNodeGlyph node={activeTech} size={30} />
                          </div>
                          <div>
                            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
                              {activeTech.layer} · {activeTech.role}
                            </div>
                            <h3 className="mt-1 text-[26px] font-bold tracking-[-0.02em] text-white">
                              {activeTech.name}
                            </h3>
                          </div>
                        </div>

                        <p className="mt-5 text-[15px] leading-[1.7] text-slate-300">
                          {activeTech.summary}
                        </p>
                      </div>

                      <div className="border-t border-white/12 pt-5">
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          Ứng dụng trong sản phẩm thực tế
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          {activeTech.projects.map((proj) => (
                            <Link
                              key={proj.name}
                              href={proj.href}
                              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[13px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300/50 hover:bg-white/[0.14]"
                            >
                              {proj.icon && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={proj.icon}
                                  alt=""
                                  width={18}
                                  height={18}
                                  className="h-4.5 w-4.5 rounded-md object-cover"
                                />
                              )}
                              <span>{proj.name}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-sky-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
