"use client";

import { cn } from "@/components/ui";

interface ProjectMiniPreviewProps {
  projectId: string;
  domain: string;
  metric: string;
  inDrawer?: boolean;
}

/**
 * 6 bespoke mini-product UI previews (each reacts smoothly on card group-hover with pure GPU transforms).
 * Zero duplicate project title text inside the artwork frame — pure live UI craft.
 */
export function ProjectMiniPreview({
  projectId,
  domain,
  metric,
  inDrawer = false,
}: ProjectMiniPreviewProps) {
  const hoverScale = !inDrawer
    ? "transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.03]"
    : "";

  /* 00 — Fulook: Field Survey GPS Camera & Hardware SHA-256 Evidence Seal */
  if (projectId === "fulook-app") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#141D26] via-[#1C2733] to-[#261B17] p-4 text-white sm:p-5",
          hoverScale,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#8A2811]/35 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
            backgroundSize: "33.33% 33.33%",
          }}
        />

        {/* Top viewfinder telemetry bar */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] text-stone-300">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-semibold tracking-wide text-[#F6F1E7]">
              GNSS 18/24
            </span>
            <span className="text-stone-400">· ±3.2m</span>
          </div>
          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-300">
            SHA-256 SEAL
          </span>
        </div>

        {/* Center optical reticle + live watermark preview strip */}
        <div className="relative z-10 my-auto flex flex-col gap-2.5 pt-2">
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/[0.04]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
          </div>

          <div className="rounded-xl border-l-[3px] border-[#D95338] bg-black/50 px-3 py-2 backdrop-blur-md">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[13px] font-bold tracking-tight text-white">
                09:42 · 12/12/2026
              </span>
              <span className="font-mono text-[9px] text-amber-300">
                18m MSL · 135° SE
              </span>
            </div>
            <div className="mt-0.5 truncate text-[10px] text-stone-200">
              Quận 1, TP. Hồ Chí Minh · 10.7769°N, 106.7009°E
            </div>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-stone-300">
          <span className="font-semibold text-[#F6F1E7]">{metric}</span>
          <span className="text-stone-400">{domain}</span>
        </div>
      </div>
    );
  }

  /* 01 — PHD Pulse Observability: Dark Real-Time Telemetry Dashboard */
  if (projectId === "pulse-saas") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#081021] p-4 text-white sm:p-5",
          hoverScale,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full bg-sky-400/20 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Mini browser bar */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-slate-300">{domain}</span>
          </div>
          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-300">
            p99 · 11.4ms
          </span>
        </div>

        {/* Live Telemetry Wave + Edge Region Bars */}
        <div className="relative z-10 my-auto grid grid-cols-12 items-end gap-3 pt-3">
          <div className="col-span-8 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="mb-2 flex items-center justify-between font-mono text-[9.5px] text-slate-400">
              <span>API LATENCY</span>
              <span className="text-sky-300">60 FPS</span>
            </div>
            <svg
              viewBox="0 0 180 54"
              fill="none"
              aria-hidden="true"
              className="h-12 w-full overflow-visible"
            >
              <path
                d="M2 44 C24 38, 36 16, 58 24 C80 32, 98 10, 122 18 C144 26, 160 8, 178 12"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
                className="transition-all duration-300 group-hover:stroke-[#7DD3FC]"
              />
              <path
                d="M2 44 C24 38, 36 16, 58 24 C80 32, 98 10, 122 18 C144 26, 160 8, 178 12 L178 52 L2 52 Z"
                fill="url(#pulseFill)"
              />
              <circle
                cx="178"
                cy="12"
                r="3.2"
                fill="#FFFFFF"
                className="transition-transform duration-300 group-hover:scale-125"
                style={{ transformOrigin: "178px 12px" }}
              />
              <defs>
                <linearGradient id="pulseFill" x1="0" y1="8" x2="0" y2="52" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38BDF8" stopOpacity="0.32" />
                  <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="col-span-4 flex flex-col gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
            {[
              { r: "SG", w: "86%" },
              { r: "JP", w: "72%" },
              { r: "EU", w: "94%" },
            ].map((node) => (
              <div key={node.r} className="space-y-1">
                <div className="flex justify-between font-mono text-[9px] text-slate-400">
                  <span>{node.r}</span>
                  <span className="text-emerald-300">OK</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: node.w }}
                    className="h-full origin-left rounded-full bg-sky-400 transition-transform duration-350 group-hover:scale-x-105"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10.5px] text-slate-300">
          <span>{metric}</span>
          <span className="text-slate-500">ClickHouse · Go</span>
        </div>
      </div>
    );
  }

  /* 02 — Aura Maison Storefront: Luxury Editorial Fashion Commerce UI */
  if (projectId === "aura-commerce") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F4EFE6] p-4 text-[#1C1917] sm:p-5",
          hoverScale,
        )}
      >
        <div className="flex items-center justify-between border-b border-stone-900/10 pb-2 text-[10px]">
          <span className="font-serif text-[13px] italic tracking-tight text-stone-900">
            Aura Maison
          </span>
          <div className="flex items-center gap-2 font-mono text-[9.5px] text-stone-500">
            <span>SS26</span>
            <span className="rounded-full bg-stone-900 px-2 py-0.5 text-white">
              Bag (2)
            </span>
          </div>
        </div>

        <div className="my-auto grid grid-cols-12 gap-3 pt-2.5">
          {/* Editorial Product Frame */}
          <div className="col-span-7 flex flex-col justify-between rounded-xl bg-gradient-to-br from-[#E6DCCB] to-[#D4C5AE] p-3 transition-transform duration-350 group-hover:-translate-y-0.5">
            <span className="font-mono text-[8.5px] tracking-[0.14em] text-stone-700 uppercase">
              Atelier Edition
            </span>
            <div className="mt-6">
              <div className="text-[12.5px] font-semibold text-stone-900">
                Linen Trench Coat
              </div>
              <div className="font-mono text-[10.5px] text-stone-700">
                4.850.000đ
              </div>
            </div>
          </div>

          {/* Swatch & Quick Checkout Column */}
          <div className="col-span-5 flex flex-col justify-between rounded-xl border border-stone-900/10 bg-white/85 p-3">
            <div>
              <div className="text-[9.5px] font-medium text-stone-500">
                Chất liệu
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-full bg-[#D8CDBB] ring-1 ring-stone-900/40 ring-offset-1" />
                <span className="h-3.5 w-3.5 rounded-full bg-[#3F3A34]" />
                <span className="h-3.5 w-3.5 rounded-full bg-[#0F172A]" />
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-stone-900 py-1.5 text-center text-[9.5px] font-medium text-white transition-colors duration-250 group-hover:bg-amber-900">
              Đặt ngay · 0.6s
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-stone-900/10 pt-2.5 font-mono text-[10.5px] text-stone-700">
          <span className="font-semibold text-amber-900">{metric}</span>
          <span className="text-stone-400">{domain}</span>
        </div>
      </div>
    );
  }

  /* 03 — LedgerX Banking Portal: Institutional Settlement UI */
  if (projectId === "ledgerx-web") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#EAF0F7] p-4 text-[#0F172A] sm:p-5",
          hoverScale,
        )}
      >
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
          <span className="font-semibold text-slate-800">{domain}</span>
          <span className="rounded-full bg-sky-600/12 px-2 py-0.5 text-[9.5px] font-semibold text-sky-700">
            SETTLEMENT LIVE
          </span>
        </div>

        <div className="my-auto space-y-2.5 pt-2.5">
          <div className="flex items-baseline justify-between rounded-xl border border-slate-900/8 bg-white/90 px-3.5 py-2.5 shadow-xs">
            <div>
              <div className="font-mono text-[9px] text-slate-500 uppercase">
                Thanh khoản đối soát
              </div>
              <div className="mt-0.5 font-mono text-[18px] font-semibold tracking-tight text-slate-900">
                ₫128.4B
              </div>
            </div>
            <span className="font-mono text-[10.5px] font-semibold text-emerald-600">
              +99.98%
            </span>
          </div>

          <div className="space-y-1.5">
            {[
              { id: "TX-9042", amt: "+420.0M", s: "Khớp lệnh" },
              { id: "TX-9043", amt: "+185.5M", s: "Đã đối soát" },
            ].map((tx, idx) => (
              <div
                key={tx.id}
                className={cn(
                  "flex items-center justify-between rounded-lg border border-slate-900/6 bg-white/75 px-3 py-1.5 font-mono text-[10px] transition-transform duration-300",
                  idx === 0
                    ? "group-hover:translate-x-1"
                    : "group-hover:translate-x-1.5",
                )}
              >
                <span className="text-slate-500">{tx.id}</span>
                <span className="font-semibold text-slate-900">{tx.amt}</span>
                <span className="text-sky-700">{tx.s}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-900/10 pt-2.5 font-mono text-[10.5px] text-slate-700">
          <span className="font-semibold">{metric}</span>
          <span className="text-slate-400">WS Binary</span>
        </div>
      </div>
    );
  }

  /* 04 — DocuMind AI Workspace: Enterprise Knowledge Retrieval Split UI */
  if (projectId === "documind-ai") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#ECF2EE] p-4 text-[#14231A] sm:p-5",
          hoverScale,
        )}
      >
        <div className="flex items-center justify-between font-mono text-[10px] text-emerald-950/60">
          <span className="font-semibold text-emerald-950">{domain}</span>
          <span>pgvector · Hybrid</span>
        </div>

        <div className="my-auto grid grid-cols-12 gap-2.5 pt-2.5">
          {/* Doc sidebar */}
          <div className="col-span-4 space-y-1.5 rounded-xl border border-emerald-950/10 bg-white/80 p-2.5 font-mono text-[9.5px]">
            <div className="rounded-md bg-teal-600/12 px-2 py-1 font-semibold text-teal-800">
              SLA_2026.pdf
            </div>
            <div className="px-2 py-0.5 text-slate-500">Audit_Q4.xlsx</div>
            <div className="px-2 py-0.5 text-slate-500">API_Spec.md</div>
          </div>

          {/* Cited AI response pane */}
          <div className="col-span-8 flex flex-col justify-between rounded-xl border border-emerald-950/10 bg-white/92 p-3">
            <div className="text-[10px] font-semibold text-slate-800">
              Cam kết khôi phục RPO?
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-600">
              Mục tiêu RPO dưới{" "}
              <span className="rounded bg-teal-500/18 px-1 font-mono font-semibold text-teal-900 transition-colors duration-250 group-hover:bg-teal-500/30">
                60 giây [1]
              </span>{" "}
              trên cụm đa vùng.
            </p>
            <div className="mt-2 font-mono text-[9px] text-teal-700">
              Nguồn: Điều 4.2 · Trang 14
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-emerald-950/10 pt-2.5 font-mono text-[10.5px] text-emerald-950/80">
          <span className="font-semibold">{metric}</span>
          <span className="text-emerald-950/45">Next.js · Python</span>
        </div>
      </div>
    );
  }

  /* 05 — Veloce Interactive Launch: Dark Kinetic Hardware Launch Stage */
  if (projectId === "veloce-studio") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#101114] p-4 text-zinc-50 sm:p-5",
          hoverScale,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(56,189,248,0.16),transparent_62%)]"
        />

        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-zinc-400">
          <span className="text-zinc-200">{domain}</span>
          <span className="text-sky-300">60–120 FPS</span>
        </div>

        {/* Sculptural Titanium Hardware Dial */}
        <div className="relative z-10 my-auto flex items-center justify-center py-2">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-zinc-800/90 to-zinc-950 shadow-[0_14px_34px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-108">
            <div className="absolute -inset-2 rounded-full border border-dashed border-sky-400/35 transition-transform duration-700 ease-out group-hover:rotate-45" />
            <div className="text-center">
              <div className="font-mono text-[17px] leading-none font-semibold text-white">
                100
              </div>
              <div className="mt-1 font-mono text-[8.5px] tracking-widest text-sky-300 uppercase">
                VITALS
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10.5px] text-zinc-300">
          <span>{metric}</span>
          <span className="text-zinc-500">Motion · Lenis</span>
        </div>
      </div>
    );
  }

  /* 06 — OmniERP Retail Web: Multi-Branch Sync Operations Matrix */
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F1F5F9] p-4 text-[#0F172A] sm:p-5",
        hoverScale,
      )}
    >
      <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
        <span className="font-semibold text-slate-800">{domain}</span>
        <span className="text-sky-700">SYNC &lt; 500ms</span>
      </div>

      <div className="my-auto grid grid-cols-3 gap-2 pt-2.5">
        {[
          { city: "TP.HCM", branches: "184", fill: "92%" },
          { city: "Hà Nội", branches: "142", fill: "84%" },
          { city: "Đà Nẵng", branches: "94", fill: "76%" },
        ].map((hub) => (
          <div
            key={hub.city}
            className="rounded-xl border border-slate-900/8 bg-white/90 p-2.5 transition-transform duration-300 group-hover:-translate-y-0.5"
          >
            <div className="text-[9.5px] font-medium text-slate-500">
              {hub.city}
            </div>
            <div className="mt-1 font-mono text-[15px] font-semibold text-slate-900">
              {hub.branches}
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{ width: hub.fill }}
                className="h-full rounded-full bg-[#0284C7]"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-slate-900/10 pt-2.5 font-mono text-[10.5px] text-slate-700">
        <span className="font-semibold">{metric}</span>
        <span className="text-slate-400">PostgreSQL · K8s</span>
      </div>
    </div>
  );
}
