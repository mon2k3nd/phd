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

  /* 00b — Jotlook: Living Organic Droplet Camera, 4.5s Ambient Audio & Time Capsule */
  if (projectId === "jotlook-app") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F6F7F9] via-[#FFFFFF] to-[#EEF3F9] p-4 text-[#08090D] sm:p-5",
          hoverScale,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#FF2D22]/10 blur-2xl"
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[9.5px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FF2D22]" />
            <span className="font-semibold tracking-wide text-[#08090D]">
              Góc Lặng
            </span>
            <span className="text-slate-400">· Space 01</span>
          </div>
          <span className="rounded-full border border-slate-900/10 bg-[#08090D] px-2 py-0.5 text-[9px] font-semibold text-white">
            AES-256 · Offline
          </span>
        </div>

        {/* Center Organic Blob Live Memory Preview */}
        <div className="relative z-10 my-auto flex items-center gap-3 pt-2">
          <div
            style={{
              borderRadius: "44% 56% 52% 48% / 48% 42% 58% 52%",
              background:
                "linear-gradient(155deg, #38BDF8 0%, #FBBF24 52%, #FB7185 88%, #1E293B 100%)",
              boxShadow: "0 12px 24px -8px rgba(8,9,13,0.22)",
            }}
            className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border-2 border-white"
          >
            <svg
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
              className="h-full w-full"
            >
              <circle cx="44" cy="20" r="8" fill="#FEF08A" fillOpacity="0.9" />
              <path
                d="M0 46 Q18 32 34 40 T64 38 L64 64 L0 64 Z"
                fill="#0F172A"
                fillOpacity="0.58"
              />
              <path
                d="M0 52 Q24 44 46 50 T64 48 L64 64 L0 64 Z"
                fill="#08090D"
                fillOpacity="0.82"
              />
            </svg>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/8 bg-white/90 px-2.5 py-1.5 shadow-xs">
              <span className="truncate text-[10.5px] font-semibold text-[#08090D]">
                Âm thanh 4.5s
              </span>
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {[6, 12, 9, 14, 8, 11].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px` }}
                    className="w-[2px] rounded-full bg-[#FF2D22]"
                  />
                ))}
              </span>
            </div>
            <div className="truncate rounded-xl border border-slate-900/8 bg-white/80 px-2.5 py-1 text-[9.5px] text-slate-600">
              Hộp Thời Gian · Recap 365 ngày
            </div>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="relative z-10 flex items-center justify-between border-t border-slate-900/10 pt-2 font-mono text-[10px] text-slate-600">
          <span className="font-semibold text-[#08090D]">{metric}</span>
          <span className="text-slate-400">{domain}</span>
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

  /* 02 — StayHub: Liquid Glass Rental & Room Management UI */
  if (projectId === "stayhub-app") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-[#FFFFFF] to-[#E0F2FE] p-4 text-[#0B172A] sm:p-5",
          hoverScale,
        )}
      >
        <div className="flex items-center justify-between border-b border-sky-950/10 pb-2 text-[10px]">
          <span className="font-semibold tracking-tight text-[#0B172A]">
            StayHub
          </span>
          <span className="rounded-full bg-[#0284C7] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-white">
            48/50 phòng
          </span>
        </div>

        <div className="my-auto grid grid-cols-12 gap-3 pt-2.5">
          <div className="col-span-7 flex flex-col justify-between rounded-xl border border-sky-950/[0.08] bg-white/90 p-3 shadow-xs">
            <span className="font-mono text-[8.5px] tracking-[0.12em] text-[#0284C7] uppercase">
              Doanh thu tháng
            </span>
            <div className="mt-4">
              <div className="text-[15px] font-bold text-[#0B172A]">
                184.500.000đ
              </div>
              <div className="font-mono text-[9.5px] text-emerald-700">
                Đã thu 96% · 2 chờ duyệt
              </div>
            </div>
          </div>

          <div className="col-span-5 flex flex-col justify-between rounded-xl border border-sky-950/[0.08] bg-[#0B172A] p-3 text-white">
            <div className="text-[9.5px] font-medium text-sky-200">
              Hợp đồng &amp; QR
            </div>
            <div className="mt-2 font-mono text-[11px] font-semibold text-white">
              CCCD OCR
            </div>
            <div className="mt-3 rounded-lg bg-[#0284C7] py-1.5 text-center text-[9.5px] font-semibold text-white">
              Xuất PDF
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-sky-950/10 pt-2.5 font-mono text-[10.5px] text-slate-600">
          <span className="font-semibold text-[#0284C7]">{metric}</span>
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

  /* 05 — StayNews: Community Social, StayReels & Resident Marketplace */
  if (projectId === "staynews-app") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0B172A] via-[#13294B] to-[#0F172A] p-4 text-white sm:p-5",
          hoverScale,
        )}
      >
        <div className="flex items-center justify-between font-mono text-[10px] text-sky-200/80">
          <span className="font-semibold text-white">{domain}</span>
          <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-sky-300">
            StayReels
          </span>
        </div>

        <div className="my-auto grid grid-cols-2 gap-2.5 pt-2">
          <div className="rounded-xl border border-white/12 bg-white/[0.06] p-3">
            <div className="font-mono text-[9px] text-sky-300 uppercase">
              Bảng tin
            </div>
            <div className="mt-1.5 text-[12px] font-semibold leading-snug text-white">
              Cộng đồng cư dân theo khu vực
            </div>
          </div>
          <div className="rounded-xl border border-white/12 bg-white/[0.06] p-3">
            <div className="font-mono text-[9px] text-emerald-300 uppercase">
              Chợ Pass đồ
            </div>
            <div className="mt-1.5 text-[12px] font-semibold leading-snug text-white">
              Trao đổi nhanh &amp; chat trực tiếp
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10.5px] text-slate-300">
          <span>{metric}</span>
          <span className="text-sky-300">Flutter · Liquid Glass</span>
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
