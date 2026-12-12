"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  CreditCard,
  FileText,
  Hand,
  Heart,
  LayoutGrid,
  Lock,
  MessageSquare,
  RefreshCw,
  Repeat,
  Search,
  Send,
  Share,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Wallet,
  Wifi,
} from "lucide-react";
import {
  WhatsAppIcon,
  ZaloIcon,
} from "@/components/ui/contact-channel-icons";
import { DeviceMediaViewer } from "@/components/home/DeviceMediaViewer";
import {
  SHOWCASE_PROJECTS,
  hasCustomDeviceMedia,
  type ShowcaseProject,
} from "@/data/showcase-projects";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

/**
 * RealisticDevices — hyper-realistic, bare-sky physical hardware with direct in-screen interactivity.
 *
 * - `IPhone18ProMax`: CNC Grade-5 Desert Titanium chassis, stacked 3D Z-thickness slabs, tactile
 *   metallic side buttons, Dynamic Island with dual sapphire lens reflections + IR dot.
 *   Supports `mode="hero"` (X-ray optical loupe + click-through), `mode="work"` (directly
 *   interactive mobile apps + `[ Trực tiếp | Soi Code ]` toggle), and `mode="contact"` (live
 *   interactive PHD Direct Contact iPhone app synced to the active SDLC stage).
 * - `IPadProLandscape`: Space Black anodized CNC aluminum, Tandem OLED bezel, landscape FaceID.
 *   Supports `mode="hero"` and `mode="work"` (directly interactive SaaS/AI/Commerce/FinTech web
 *   apps + `[ Trực tiếp | Soi Code ]` toggle).
 * - `StudioDisplayPC`: CNC machined silver/titanium aluminum Apple Studio Display with oval-cutout
 *   stand floating bare over the open sky, subtle 120Hz scroll-linked 3D arrival tilt, and a live
 *   macOS Enterprise Desktop switching between LedgerX Banking Portal and OmniERP Retail Web.
 */

export type DeviceScene = "fulook" | "ledgerx" | "aura" | "pulse" | "mind" | "veloce";

const PROJECT_SCENE: Record<string, DeviceScene> = {
  "fulook-app": "fulook",
  "pulse-saas": "pulse",
  "aura-commerce": "aura",
  "ledgerx-web": "ledgerx",
  "documind-ai": "mind",
  "veloce-studio": "veloce",
  "omnierp-portal": "pulse",
};

const CATEGORY_SCENE: Record<string, DeviceScene> = {
  SaaS: "pulse",
  "E-Commerce": "aura",
  FinTech: "ledgerx",
  AI: "mind",
};

export function resolveDeviceScene(
  category: string | undefined,
  projectId: string | null | undefined,
  fallback: DeviceScene,
): DeviceScene {
  if (projectId && PROJECT_SCENE[projectId]) return PROJECT_SCENE[projectId];
  if (category && CATEGORY_SCENE[category]) return CATEGORY_SCENE[category];
  return fallback;
}

export interface DeviceProps {
  activeCategory?: string;
  activeProjectId?: string | null;
  onActivate?: () => void;
  className?: string;
}

export interface IPhoneProps extends DeviceProps {
  mode?: "hero" | "work" | "contact";
  contactStageTitle?: string;
}

export interface IPadProps extends DeviceProps {
  mode?: "hero" | "work";
}

/* ───────────────────────────── shared primitives ───────────────────────────── */

const SPOT_LERP = 0.22;

function useXray(radius: number, enabled: boolean) {
  const codeRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const s = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    r: 0,
    tr: 0,
    on: false,
    last: 0,
    step: null as null | ((now: number) => void),
  });

  useEffect(() => {
    const st = s.current;
    const step = (now: number) => {
      const el = codeRef.current;
      const lens = lensRef.current;
      if (!el) return;
      const dt = st.last ? Math.min(48, now - st.last) : 16.667;
      st.last = now;
      const k = 1 - Math.pow(1 - SPOT_LERP, dt / 16.667);
      st.x += (st.tx - st.x) * k;
      st.y += (st.ty - st.y) * k;
      st.r += (st.tr - st.r) * k;
      if (st.tr === 0 && st.r < 0.8) {
        st.r = 0;
        st.on = false;
        st.last = 0;
        el.style.visibility = "hidden";
        el.style.maskImage = "none";
        el.style.setProperty("-webkit-mask-image", "none");
        if (lens) lens.style.visibility = "hidden";
        window.__phdFrameSubs?.delete(step);
        return;
      }
      el.style.visibility = "visible";
      const m = `radial-gradient(circle ${st.r.toFixed(1)}px at ${st.x.toFixed(1)}px ${st.y.toFixed(1)}px, #000 0%, #000 84%, rgba(0,0,0,0.48) 93%, rgba(0,0,0,0) 100%)`;
      el.style.maskImage = m;
      el.style.setProperty("-webkit-mask-image", m);
      if (lens) {
        if (st.r < 2) {
          lens.style.visibility = "hidden";
        } else {
          lens.style.visibility = "visible";
          lens.style.width = `${(st.r * 2).toFixed(1)}px`;
          lens.style.height = `${(st.r * 2).toFixed(1)}px`;
          lens.style.transform = `translate3d(${(st.x - st.r).toFixed(1)}px, ${(st.y - st.r).toFixed(1)}px, 0)`;
        }
      }
    };
    st.step = step;
    return () => {
      window.__phdFrameSubs?.delete(step);
      st.on = false;
    };
  }, []);

  // Immediately clear mask & optical ring whenever X-ray mode is turned off
  useEffect(() => {
    if (enabled) return;
    const st = s.current;
    st.tr = 0;
    st.r = 0;
    st.on = false;
    st.last = 0;
    if (st.step) window.__phdFrameSubs?.delete(st.step);
    const el = codeRef.current;
    if (el) {
      el.style.visibility = "hidden";
      el.style.maskImage = "none";
      el.style.setProperty("-webkit-mask-image", "none");
    }
    if (lensRef.current) {
      lensRef.current.style.visibility = "hidden";
    }
  }, [enabled]);

  const start = useCallback(() => {
    const st = s.current;
    if (st.on || !st.step) return;
    st.on = true;
    st.last = 0;
    if (!window.__phdFrameSubs) window.__phdFrameSubs = new Set();
    window.__phdFrameSubs.add(st.step);
  }, []);

  const trackPointer = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!enabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * e.currentTarget.offsetWidth;
      const y = ((e.clientY - rect.top) / rect.height) * e.currentTarget.offsetHeight;
      const st = s.current;
      st.tx = x;
      st.ty = y;
      if (st.r < 1) {
        st.x = x;
        st.y = y;
      }
      st.tr = radius;
      start();
    },
    [enabled, radius, start],
  );

  const onPointerLeave = useCallback(() => {
    s.current.tr = 0;
    start();
  }, [start]);

  return {
    codeRef,
    lensRef,
    handlers: {
      onPointerEnter: trackPointer,
      onPointerMove: trackPointer,
      onPointerLeave,
    },
  };
}

/** Soft cross-fade of the live app UI whenever the scene/mode key changes. */
function useSceneFade(sceneKey: string) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ref.current?.animate(
      [
        { opacity: 0, transform: "scale(1.01)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [sceneKey]);
  return ref;
}

/** Authors the device at a fixed reference size and scales it to its container (no re-renders). */
function ScaledStage({
  refW,
  refH,
  children,
}: {
  refW: number;
  refH: number;
  children: ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const apply = () => {
      const w = o.clientWidth;
      const h = o.clientHeight;
      if (w <= 0 || h <= 0) return;
      const k = Math.min(w / refW, h / refH);
      i.style.transform = `translate(${((w - refW * k) / 2).toFixed(2)}px, ${((h - refH * k) / 2).toFixed(2)}px) scale(${k.toFixed(5)})`;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(o);
    return () => ro.disconnect();
  }, [refW, refH]);
  return (
    <div
      ref={outer}
      className="absolute inset-0"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div
        ref={inner}
        className="absolute left-0 top-0"
        style={{
          width: refW,
          height: refH,
          transformOrigin: "0 0",
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Compact floating mode toggle pill: `[ Trực tiếp | Soi Code ]`. */
function ModeTogglePill({
  xrayActive,
  onToggle,
  dark = true,
  compact = false,
}: {
  xrayActive: boolean;
  onToggle: (next: boolean) => void;
  dark?: boolean;
  compact?: boolean;
}) {
  const bg = dark ? "rgba(8,14,26,0.84)" : "rgba(255,255,255,0.88)";
  const border = dark ? "rgba(148,163,184,0.24)" : "rgba(15,23,42,0.14)";
  const idleText = dark ? "#94a3b8" : "#475569";
  const fontSize = compact ? 7.2 : 8.2;
  const padY = compact ? 2 : 2.5;
  const padX = compact ? 6 : 7.5;

  return (
    <div
      role="group"
      aria-label="Chế độ xem màn hình"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: 1.5,
        borderRadius: 999,
        background: bg,
        border: `1px solid ${border}`,
        backdropFilter: "blur(10px)",
        boxShadow: dark
          ? "0 4px 12px rgba(0,0,0,0.42)"
          : "0 4px 12px rgba(15,23,42,0.12)",
        fontFamily: SF_FONT,
        gap: 1.5,
      }}
    >
      <button
        type="button"
        onClick={() => onToggle(false)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 3,
          padding: `${padY}px ${padX}px`,
          borderRadius: 999,
          border: "none",
          cursor: "pointer",
          fontSize,
          fontWeight: 600,
          lineHeight: 1.1,
          transition: "background 160ms, color 160ms",
          background: !xrayActive ? "#0284c7" : "transparent",
          color: !xrayActive ? "#ffffff" : idleText,
        }}
      >
        <Hand size={compact ? 7.5 : 8.5} />
        <span>Trực tiếp</span>
      </button>
      <button
        type="button"
        onClick={() => onToggle(true)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 3,
          padding: `${padY}px ${padX}px`,
          borderRadius: 999,
          border: "none",
          cursor: "pointer",
          fontSize,
          fontWeight: 600,
          lineHeight: 1.1,
          transition: "background 160ms, color 160ms",
          background: xrayActive ? "#0284c7" : "transparent",
          color: xrayActive ? "#ffffff" : idleText,
        }}
      >
        <Code2 size={compact ? 7.5 : 8.5} />
        <span>Soi Code</span>
      </button>
    </div>
  );
}

/* ───────────────────────────── code highlighting ───────────────────────────── */

type Lang = "swift" | "ts" | "go";

const KEYWORDS: Record<Lang, Set<string>> = {
  swift: new Set(
    "import struct class var let func some View body await async try return if else in for ForEach self static private final enum case init".split(
      " ",
    ),
  ),
  ts: new Set(
    "import from export const let var function async await return if else new type interface default for of in useEffect typeof".split(
      " ",
    ),
  ),
  go: new Set(
    "package import func type struct return if else for range defer var const go nil error interface".split(
      " ",
    ),
  ),
};

const TOKEN_RE =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_@$][A-Za-z0-9_]*)|(\s+|.)/g;

const C = {
  kw: "#ff7ab2",
  str: "#fc9a7c",
  num: "#e6d27a",
  type: "#6fe3d4",
  fn: "#7cb7ff",
  com: "#6c7b93",
  base: "#d6dcea",
};

function highlightLine(line: string, lang: Lang): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(TOKEN_RE.source, "g");
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line)) !== null) {
    const [tok, com, str, num, id] = m;
    let color = C.base;
    if (com) color = C.com;
    else if (str) color = C.str;
    else if (num) color = C.num;
    else if (id) {
      const next = line.charAt(m.index + tok.length);
      if (KEYWORDS[lang].has(id)) color = C.kw;
      else if (/^[A-Z]/.test(id)) color = C.type;
      else if (next === "(") color = C.fn;
    }
    out.push(
      color === C.base ? (
        tok
      ) : (
        <span key={i++} style={{ color }}>
          {tok}
        </span>
      ),
    );
    if (m.index === re.lastIndex) re.lastIndex++;
  }
  return out;
}

interface Snippet {
  file: string;
  lang: Lang;
  badge: string;
  code: string;
}

const PHONE_CODE: Record<DeviceScene, Snippet> = {
  fulook: {
    file: "IntegrityBridge.kt",
    lang: "go",
    badge: "Kotlin · Keystore",
    code: `class IntegrityBridge(ctx: Context) {
  fun signEvidence(msg: String): String? {
    val ks = KeyStore.getInstance("AndroidKeyStore")
    ks.load(null)
    val key = ks.getKey("fulook_evidence_hmac_v1", null)
    val mac = Mac.getInstance("HmacSHA256")
    mac.init(key as SecretKey)
    return mac.doFinal(msg.toByteArray()).toHex()
  }

  fun verifyGpsIntegrity(loc: Location): Boolean {
    val mocked = loc.isMock
    val driftSec = abs(nowMs() - loc.time) / 1000L
    return !mocked && driftSec <= 120L
  }
}`,
  },
  ledgerx: {
    file: "LedgerView.swift",
    lang: "swift",
    badge: "SwiftUI",
    code: `import SwiftUI
import LedgerKit

struct LedgerView: View {
  @StateObject var vm = LedgerVM()

  var body: some View {
    ScrollView {
      BalanceCard(
        total: vm.balance,
        delta: vm.delta24h
      )
      .padding(.horizontal, 20)

      ForEach(vm.entries) { tx in
        TxRow(tx: tx)
          .transition(.slide)
      }
    }
    .task { await vm.sync() }
    .refreshable {
      try? await vm.reconcile()
    }
  }
}`,
  },
  aura: {
    file: "AuraShelf.tsx",
    lang: "ts",
    badge: "React Native",
    code: `import { FlashList } from "@shopify/flash-list";
import { useCart } from "@/store/cart";

export function AuraShelf() {
  const { add, count } = useCart();
  const { data } = useCatalog({
    stale: 30_000,
  });

  return (
    <FlashList
      data={data?.items}
      numColumns={2}
      estimatedItemSize={220}
      renderItem={({ item }) => (
        <ProductCard
          sku={item.sku}
          onPress={() => add(item)}
        />
      )}
    />
  );
}`,
  },
  veloce: {
    file: "VeloceStage.swift",
    lang: "swift",
    badge: "SwiftUI · 120Hz",
    code: `import SwiftUI
import MetalKit

struct VeloceConfigurator: View {
  @State var finish = Finish.titanium
  @State var reserved = false

  var body: some View {
    VStack(spacing: 14) {
      KineticViewport(finish: finish)
        .drawingGroup()

      FinishPicker(selection: $finish)

      Button("Reserve") {
        reserved.toggle()
      }
      .sensoryFeedback(.impact, trigger: reserved)
    }
  }
}`,
  },
  pulse: {
    file: "PulseBoard.tsx",
    lang: "ts",
    badge: "React Native",
    code: `import { useSharedValue } from "reanimated";
import { usePulse } from "@/lib/pulse";

export function LatencyBoard() {
  const p99 = useSharedValue(0);
  const { stream } = usePulse("api-edge");

  useEffect(() => {
    return stream.subscribe((m) => {
      p99.value = withSpring(m.p99);
    });
  }, [stream]);

  return (
    <Sparkline
      value={p99}
      alert={p99.value > 250}
    />
  );
}`,
  },
  mind: {
    file: "AskDoc.tsx",
    lang: "ts",
    badge: "React Native",
    code: `import { vec, llm } from "@/lib/rag";

export function AskDoc() {
  const [msgs, push] = useChat();

  const ask = async (q: string) => {
    const hits = await vec.search(q, 6);
    const ans = await llm.stream({
      q,
      ctx: hits.map((h) => h.text),
    });
    push(ans);
  };

  return (
    <Composer
      onSend={ask}
      history={msgs}
    />
  );
}`,
  },
};

const TABLET_CODE: Record<DeviceScene, Snippet> = {
  fulook: {
    file: "offline_pdf_service.dart",
    lang: "ts",
    badge: "Flutter · Dart",
    code: `class OfflinePdfService {
  static String manifestSha256(List<Evidence> items) {
    final payload = jsonEncode({
      'schema': 'fulook.report.manifest.v1',
      'entries': [for (final e in items) e.sha256],
    });
    return sha256Hex(payload);
  }
}`,
  },
  ledgerx: {
    file: "ledger/service.go",
    lang: "go",
    badge: "Go",
    code: `package ledger

import (
  "context"
  "fmt"
  "github.com/shopspring/decimal"
)

type Entry struct {
  ID     string
  Amount decimal.Decimal
  Debit  string
  Credit string
}

func (s *Service) Post(ctx context.Context, e Entry) error {
  tx, err := s.db.BeginTx(ctx, serializable)
  if err != nil { return err }
  defer tx.Rollback()

  if err := s.invariants.Balanced(e); err != nil {
    return fmt.Errorf("unbalanced entry: %w", err)
  }
  if err := tx.Insert(ctx, e); err != nil { return err }
  return tx.Commit()
}`,
  },
  pulse: {
    file: "app/api/metrics/route.ts",
    lang: "ts",
    badge: "Next.js · Edge",
    code: `import { NextRequest } from "next/server";
import { clickhouse } from "@/lib/clickhouse";

export const runtime = "edge";

const SQL = "SELECT toStartOfMinute(ts) AS t, quantile(0.99)(ms) AS p99";

export async function GET(req: NextRequest) {
  const svc = req.nextUrl.searchParams.get("svc");

  const rows = await clickhouse.query({
    query: SQL + " FROM spans WHERE svc = {svc:String} GROUP BY t",
    params: { svc },
  });

  return Response.json(await rows.json(), {
    headers: { "cache-control": "s-maxage=5" },
  });
}`,
  },
  aura: {
    file: "app/product/[slug]/page.tsx",
    lang: "ts",
    badge: "Next.js · RSC",
    code: `import { notFound } from "next/navigation";
import { getProduct } from "@/lib/catalog";

export const revalidate = 60;

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <Suspense fallback={<Skeleton />}>
      <Gallery images={product.images} />
      <BuyBox
        sku={product.sku}
        price={product.price}
      />
    </Suspense>
  );
}`,
  },
  veloce: {
    file: "app/flagship/page.tsx",
    lang: "ts",
    badge: "Next.js · Motion",
    code: `import { KineticStage } from "@/components/stage";

export const revalidate = 3600;

export default function VeloceLaunch() {
  return (
    <KineticStage
      budgetKb={420}
      fpsTarget={120}
      finishes={["titanium", "obsidian", "arctic"]}
    />
  );
}`,
  },
  mind: {
    file: "rag/pipeline.ts",
    lang: "ts",
    badge: "TypeScript",
    code: `import { embed, rerank } from "@/lib/ai";

export async function answer(q: string, ws: string) {
  const qv = await embed(q);

  const hits = await vectors.query({
    vector: qv,
    topK: 24,
    filter: { workspace: ws },
  });

  const ctx = await rerank(q, hits, 6);

  return llm.stream({
    system: GROUNDED_PROMPT,
    context: ctx.map((c) => c.text),
    question: q,
  });
}`,
  },
};

const PC_CODE: Record<"ledgerx" | "omnierp", Snippet> = {
  ledgerx: {
    file: "core/ledger/reconcile.go",
    lang: "go",
    badge: "Go · Redis Streams",
    code: `package ledger

import (
  "context"
  "crypto/sha256"
  "encoding/hex"
)

func (e *Engine) ReconcileBatch(ctx context.Context, entries []Entry) (Receipt, error) {
  tx, err := e.pg.BeginTx(ctx, serializable)
  if err != nil { return Receipt{}, err }
  defer tx.Rollback()

  sum := decimal.Zero
  for _, row := range entries {
    sum = sum.Add(row.Debit).Sub(row.Credit)
    if err := e.redis.XAdd(ctx, "ledger.live", row); err != nil {
      return Receipt{}, err
    }
  }
  if !sum.IsZero() { return Receipt{}, ErrImbalanced }

  digest := sha256.Sum256(encodeEntries(entries))
  if err := tx.Commit(); err != nil { return Receipt{}, err }
  return Receipt{Hash: hex.EncodeToString(digest[:8]), LatencyMs: 0.8}, nil
}`,
  },
  omnierp: {
    file: "services/inventory/sync.go",
    lang: "go",
    badge: "Go · K8s Event Bus",
    code: `package inventory

import (
  "context"
  "time"
)

func (s *HubSync) BroadcastRegion(ctx context.Context, hub string) (SyncReport, error) {
  started := time.Now()
  deltas, err := s.store.FetchPendingDeltas(ctx, hub)
  if err != nil { return SyncReport{}, err }

  for _, branch := range s.regions[hub] {
    go s.nats.Publish("erp.stock."+branch.ID, deltas)
  }

  return SyncReport{
    Hub:       hub,
    Branches:  len(s.regions[hub]),
    ElapsedMs: time.Since(started).Milliseconds(), // < 500ms SLA
  }, nil
}`,
  },
};

function CodePane({
  snippet,
  fontSize,
  lineHeight,
  pad,
  topInset,
}: {
  snippet: Snippet;
  fontSize: number;
  lineHeight: number;
  pad: number;
  topInset: number;
}) {
  const lines = useMemo(
    () => snippet.code.split("\n").map((l) => highlightLine(l, snippet.lang)),
    [snippet],
  );
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #0b0e15 0%, #0d1119 60%, #090b11 100%)",
        fontFamily:
          'var(--font-mono), "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
      }}
    >
      <div
        className="flex items-center justify-between"
        style={{
          marginTop: topInset,
          padding: `0 ${pad}px`,
          height: 18,
          borderBottom: "1px solid rgba(255,255,255,0.07)",
          fontSize: fontSize + 0.5,
          color: "#8fa0bb",
        }}
      >
        <span style={{ color: "#dfe6f5" }}>{snippet.file}</span>
        <span style={{ color: "#5fe0a8" }}>● {snippet.badge}</span>
      </div>
      <pre
        className="m-0"
        style={{
          padding: `6px ${pad}px 0`,
          fontSize,
          lineHeight: `${lineHeight}px`,
          color: C.base,
          whiteSpace: "pre",
          fontFamily: "inherit",
        }}
      >
        {lines.map((nodes, idx) => (
          <div key={idx} style={{ display: "flex" }}>
            <span
              style={{
                width: 14,
                marginRight: 6,
                textAlign: "right",
                color: "#3d4a60",
                flex: "none",
                userSelect: "none",
              }}
            >
              {idx + 1}
            </span>
            <span>{nodes.length ? nodes : " "}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}

/* ───────────────────────────── chart helpers ───────────────────────────── */

function linePath(v: number[], w: number, h: number, pad = 2): string {
  const mn = Math.min(...v);
  const mx = Math.max(...v);
  return v
    .map((y, i) => {
      const px = (i / (v.length - 1)) * w;
      const py = h - pad - ((y - mn) / (mx - mn || 1)) * (h - pad * 2);
      return `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(" ");
}

function Spark({
  vals,
  w,
  h,
  color,
  id,
  sw = 1.6,
}: {
  vals: number[];
  w: number;
  h: number;
  color: string;
  id: string;
  sw?: number;
}) {
  const d = linePath(vals, w, h);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.38" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path d={d} stroke={color} strokeWidth={sw} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const SF_FONT =
  '-apple-system, "SF Pro Display", "SF Pro Text", var(--font-sans), "Be Vietnam Pro", system-ui, sans-serif';

/* ───────────────────────────── iPhone screens ───────────────────────────── */

const PHONE_W = 220;
const PHONE_H = 450;
const SCREEN_INSET = 7.5;
const PSCREEN_W = PHONE_W - SCREEN_INSET * 2; // 205
const PSCREEN_H = PHONE_H - SCREEN_INSET * 2; // 435

function PhoneStatusBar({ light }: { light: boolean }) {
  const c = light ? "#fff" : "#0b0b0f";
  return (
    <div
      className="pointer-events-none absolute left-0 right-0 top-0 flex items-center justify-between"
      style={{ height: 34, padding: "5px 16px 0 18px", color: c, fontFamily: SF_FONT }}
    >
      <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: -0.2 }}>9:41</span>
      <span className="flex items-center" style={{ gap: 3.5 }}>
        <svg width="12" height="7.5" viewBox="0 0 13 8" fill={c}>
          <rect x="0" y="5.5" width="2.2" height="2.5" rx="0.6" />
          <rect x="3.6" y="3.8" width="2.2" height="4.2" rx="0.6" />
          <rect x="7.2" y="2" width="2.2" height="6" rx="0.6" />
          <rect x="10.8" y="0" width="2.2" height="8" rx="0.6" />
        </svg>
        <span style={{ fontSize: 8, fontWeight: 700 }}>5G</span>
        <svg width="18" height="8.5" viewBox="0 0 20 9" fill="none">
          <rect x="0.5" y="0.5" width="16" height="8" rx="2.4" stroke={c} strokeOpacity="0.45" />
          <rect x="2" y="2" width="13" height="5" rx="1.4" fill={c} />
          <rect x="17.4" y="3" width="1.6" height="3" rx="0.8" fill={c} fillOpacity="0.5" />
        </svg>
      </span>
    </div>
  );
}

function PhoneTabBar({
  items,
  active,
  onSelect,
  dark,
  accent,
}: {
  items: { icon: ReactNode; label: string; badge?: number }[];
  active: number;
  onSelect?: (idx: number) => void;
  dark: boolean;
  accent: string;
}) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0"
      style={{
        height: 44,
        background: dark ? "rgba(12,17,28,0.92)" : "rgba(252,250,246,0.94)",
        backdropFilter: "blur(14px)",
        borderTop: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
        zIndex: 4,
      }}
    >
      <div className="flex items-start justify-around" style={{ paddingTop: 4 }}>
        {items.map((item, i) => {
          const isAct = i === active;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect?.(i)}
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 1.5,
                padding: "1px 6px",
                background: "transparent",
                border: "none",
                cursor: onSelect ? "pointer" : "default",
                color: isAct ? accent : dark ? "#6b778c" : "#9c9487",
              }}
            >
              <span style={{ position: "relative", display: "grid", placeItems: "center" }}>
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -3,
                      right: -6,
                      minWidth: 10,
                      height: 10,
                      padding: "0 2px",
                      borderRadius: 5,
                      background: accent,
                      color: "#fff",
                      fontSize: 6.5,
                      fontWeight: 700,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
              <span style={{ fontSize: 6.8, fontWeight: isAct ? 700 : 500, letterSpacing: -0.1 }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
      <span
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: 4,
          width: 68,
          height: 3,
          borderRadius: 3,
          background: dark ? "rgba(255,255,255,0.82)" : "rgba(15,15,18,0.78)",
        }}
      />
    </div>
  );
}

const IC = 13;

/* ── 1. PhoneAura (Interactive Luxury E-Commerce App — Band 1 Default) ── */
const AURA_PRODUCTS = [
  {
    id: "cashmere",
    name: "Áo khoác Cashmere",
    short: "Cashmere",
    price: 2490000,
    priceLabel: "2.490.000₫",
    tag: "MỚI · MAISON",
    heroBg: "linear-gradient(155deg,#e8d3ad 0%,#c9a46b 52%,#8c6a3d 100%)",
    swatchBg: "linear-gradient(150deg,#ecd9b8,#b88f55)",
    shapeBg: "linear-gradient(160deg,#fff7e6,#e9d3a8 60%,#b5894f)",
    accent: "#b4532a",
  },
  {
    id: "silk",
    name: "Khăn lụa Maison",
    short: "Khăn lụa",
    price: 890000,
    priceLabel: "890.000₫",
    tag: "SILK · 100%",
    heroBg: "linear-gradient(155deg,#f5dfd7 0%,#d79b8b 54%,#9e5b4b 100%)",
    swatchBg: "linear-gradient(150deg,#f1d9d0,#d79b8b)",
    shapeBg: "linear-gradient(160deg,#fff4f0,#ecc1b4 60%,#b26c5a)",
    accent: "#9f3a2c",
  },
  {
    id: "bag",
    name: "Túi da Atelier",
    short: "Túi Maison",
    price: 3200000,
    priceLabel: "3.200.000₫",
    tag: "LIMITED · 08",
    heroBg: "linear-gradient(155deg,#dfd9c9 0%,#9e9474 52%,#5c543e 100%)",
    swatchBg: "linear-gradient(150deg,#d9d3c2,#8e8566)",
    shapeBg: "linear-gradient(160deg,#f7f4eb,#cbc2a6 60%,#7a7054)",
    accent: "#5e5334",
  },
] as const;

function formatVnd(v: number) {
  return `${v.toLocaleString("vi-VN")}₫`;
}

function PhoneAura({ topOffset }: { topOffset: number }) {
  const [tab, setTab] = useState(0); // 0: Cửa hàng, 1: Yêu thích, 2: Giỏ hàng
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [liked, setLiked] = useState<Record<string, boolean>>({ cashmere: true });
  const [cart, setCart] = useState<Record<string, number>>({ cashmere: 1, silk: 1 });
  const [toast, setToast] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);

  const featured = AURA_PRODUCTS[selectedIdx] ?? AURA_PRODUCTS[0];
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = AURA_PRODUCTS.reduce((sum, p) => sum + (cart[p.id] ?? 0) * p.price, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 1500);
  };

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setPaid(false);
    showToast("Đã thêm vào giỏ ✓");
  };

  const toggleLike = (id: string) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="absolute inset-0" style={{ background: "#f7f2e9", fontFamily: SF_FONT, color: "#2a2118" }}>
      <PhoneStatusBar light={false} />

      {/* Instant mini toast */}
      {toast && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 50,
            transform: "translateX(-50%)",
            zIndex: 10,
            padding: "4px 10px",
            borderRadius: 999,
            background: "rgba(24,18,12,0.92)",
            color: "#fef3c7",
            fontSize: 8.2,
            fontWeight: 600,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 18px rgba(0,0,0,0.28)",
          }}
        >
          {toast}
        </div>
      )}

      <div style={{ padding: `${topOffset}px 12px 48px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <span style={{ fontFamily: "var(--font-serif), Georgia, serif", fontSize: 13.5, letterSpacing: 3, fontWeight: 600 }}>
            AURA
          </span>
          <button
            type="button"
            onClick={() => setTab(2)}
            aria-label="Mở giỏ hàng Aura"
            style={{
              position: "relative",
              background: "transparent",
              border: "none",
              padding: 2,
              cursor: "pointer",
              color: "#2a2118",
            }}
          >
            <ShoppingBag size={14} />
            <span
              style={{
                position: "absolute",
                top: -3,
                right: -4,
                minWidth: 11,
                height: 11,
                padding: "0 2px",
                borderRadius: 6,
                background: "#b4532a",
                color: "#fff",
                fontSize: 6.8,
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
              }}
            >
              {cartCount}
            </span>
          </button>
        </div>

        {tab === 0 && (
          <>
            {/* Featured Hero Banner */}
            <div
              style={{
                marginTop: 7,
                height: 114,
                borderRadius: 14,
                position: "relative",
                overflow: "hidden",
                background: featured.heroBg,
                boxShadow: "0 10px 20px -10px rgba(90,56,22,0.48)",
                transition: "background 260ms ease",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  right: -14,
                  bottom: -10,
                  width: 90,
                  height: 118,
                  borderRadius: "44px 44px 14px 14px",
                  background: featured.shapeBg,
                  boxShadow: "-8px 8px 18px rgba(80,50,15,0.32)",
                  transform: "rotate(8deg)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 9,
                  top: 8,
                  fontSize: 6.8,
                  letterSpacing: 1.2,
                  padding: "2px 6px",
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.68)",
                  fontWeight: 700,
                }}
              >
                {featured.tag}
              </span>
              <div style={{ position: "absolute", left: 10, bottom: 9, maxWidth: 116 }}>
                <div style={{ fontFamily: "var(--font-serif), Georgia, serif", fontSize: 13.5, lineHeight: 1.12, fontWeight: 600, color: "#1f1508" }}>
                  {featured.name}
                </div>
                <div style={{ marginTop: 2.5, fontSize: 9, fontWeight: 700, color: "#2a1c0b" }}>
                  {featured.priceLabel}
                </div>
              </div>
            </div>

            {/* Interactive Product Thumbnails */}
            <div style={{ marginTop: 8, fontSize: 7.5, fontWeight: 600, color: "#786953", letterSpacing: 0.4 }}>
              CHỌN SẢN PHẨM
            </div>
            <div className="flex" style={{ marginTop: 4, gap: 6 }}>
              {AURA_PRODUCTS.map((p, idx) => {
                const active = idx === selectedIdx;
                const isLiked = !!liked[p.id];
                return (
                  <div key={p.id} style={{ flex: 1 }}>
                    <button
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      style={{
                        width: "100%",
                        height: 46,
                        borderRadius: 9,
                        background: p.swatchBg,
                        position: "relative",
                        border: active ? "1.6px solid #2a2118" : "1px solid rgba(42,33,24,0.12)",
                        cursor: "pointer",
                        padding: 0,
                        boxShadow: active ? "0 4px 10px rgba(42,33,24,0.2)" : "none",
                      }}
                    >
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(p.id);
                        }}
                        role="button"
                        aria-label={`Yêu thích ${p.name}`}
                        style={{
                          position: "absolute",
                          right: 4,
                          top: 4,
                          color: isLiked ? "#b4532a" : "#fff",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        <Heart size={9.5} fill={isLiked ? "#b4532a" : "none"} />
                      </span>
                    </button>
                    <div style={{ fontSize: 7.8, fontWeight: active ? 700 : 600, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {p.short}
                    </div>
                    <div style={{ fontSize: 7.2, color: "#8a6a3e" }}>{p.priceLabel}</div>
                  </div>
                );
              })}
            </div>

            {/* Primary Add-To-Cart Button */}
            <button
              type="button"
              onClick={() => addToCart(featured.id)}
              style={{
                marginTop: "auto",
                marginBottom: 4,
                height: 29,
                width: "100%",
                borderRadius: 14,
                border: "none",
                background: "#2a2118",
                color: "#f7f2e9",
                fontSize: 9,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                boxShadow: "0 6px 14px rgba(42,33,24,0.22)",
              }}
            >
              <ShoppingBag size={10} />
              <span>Thêm vào giỏ · {featured.priceLabel}</span>
            </button>
          </>
        )}

        {tab === 1 && (
          <div style={{ marginTop: 10, flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 10, fontWeight: 700 }}>Danh sách yêu thích</div>
            {AURA_PRODUCTS.filter((p) => liked[p.id]).length === 0 ? (
              <div style={{ fontSize: 8.5, color: "#786953", marginTop: 12 }}>
                Chạm biểu tượng tim ở Cửa hàng để lưu sản phẩm.
              </div>
            ) : (
              AURA_PRODUCTS.filter((p) => liked[p.id]).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between"
                  style={{
                    padding: "6px 8px",
                    borderRadius: 10,
                    background: "#efe7d9",
                    border: "1px solid rgba(42,33,24,0.08)",
                  }}
                >
                  <div className="flex items-center" style={{ gap: 7 }}>
                    <span style={{ width: 22, height: 22, borderRadius: 6, background: p.swatchBg, flex: "none" }} />
                    <div>
                      <div style={{ fontSize: 8.5, fontWeight: 700 }}>{p.short}</div>
                      <div style={{ fontSize: 7.5, color: "#8a6a3e" }}>{p.priceLabel}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(p.id)}
                    style={{
                      padding: "3px 7px",
                      borderRadius: 8,
                      border: "none",
                      background: "#2a2118",
                      color: "#fff",
                      fontSize: 7.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    + Giỏ
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 2 && (
          <div style={{ marginTop: 10, flex: 1, display: "flex", flexDirection: "column" }}>
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 10, fontWeight: 700 }}>Giỏ hàng ({cartCount})</span>
              <span style={{ fontSize: 7.5, color: "#8a6a3e" }}>Giao nhanh 24h</span>
            </div>
            <div style={{ marginTop: 7, display: "flex", flexDirection: "column", gap: 5 }}>
              {AURA_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between"
                  style={{
                    padding: "5px 7px",
                    borderRadius: 9,
                    background: "#efe7d9",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 8.5, fontWeight: 700 }}>{p.short}</div>
                    <div style={{ fontSize: 7.2, color: "#8a6a3e" }}>{p.priceLabel}</div>
                  </div>
                  <div className="flex items-center" style={{ gap: 5 }}>
                    <button
                      type="button"
                      onClick={() =>
                        setCart((prev) => ({ ...prev, [p.id]: Math.max(0, (prev[p.id] ?? 0) - 1) }))
                      }
                      style={{ width: 16, height: 16, borderRadius: 8, border: "1px solid #c9bba4", background: "#fff", fontSize: 9, cursor: "pointer", lineHeight: 1 }}
                    >
                      −
                    </button>
                    <span style={{ fontSize: 8.5, fontWeight: 700 }}>{cart[p.id]}</span>
                    <button
                      type="button"
                      onClick={() => setCart((prev) => ({ ...prev, [p.id]: (prev[p.id] ?? 0) + 1 }))}
                      style={{ width: 16, height: 16, borderRadius: 8, border: "1px solid #c9bba4", background: "#fff", fontSize: 9, cursor: "pointer", lineHeight: 1 }}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "auto", marginBottom: 4 }}>
              <div className="flex items-center justify-between" style={{ fontSize: 8.5, marginBottom: 6 }}>
                <span style={{ color: "#786953" }}>Tổng cộng</span>
                <span style={{ fontWeight: 700 }}>{formatVnd(cartTotal)}</span>
              </div>
              <button
                type="button"
                onClick={() => setPaid((v) => !v)}
                style={{
                  width: "100%",
                  height: 28,
                  borderRadius: 14,
                  border: "none",
                  background: paid ? "#15803d" : "#2a2118",
                  color: "#fff",
                  fontSize: 8.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {paid ? "Đã tạo đơn VietQR ✓" : "Thanh toán tức thì"}
              </button>
            </div>
          </div>
        )}
      </div>

      <PhoneTabBar
        dark={false}
        accent="#b4532a"
        active={tab}
        onSelect={setTab}
        items={[
          { icon: <LayoutGrid size={IC} />, label: "Cửa hàng" },
          { icon: <Heart size={IC} />, label: "Yêu thích" },
          { icon: <ShoppingBag size={IC} />, label: "Giỏ hàng", badge: cartCount },
        ]}
      />
    </div>
  );
}

/* ── 2. PhoneVeloce (Interactive Flagship Configurator — veloce-studio) ── */
const VELOCE_FINISHES = [
  {
    id: "titanium",
    label: "Titanium",
    dot: "linear-gradient(135deg,#efe1c8,#8d7758)",
    stage: "linear-gradient(145deg,#352e25 0%,#8d795c 48%,#201b15 100%)",
    glow: "rgba(218,194,158,0.45)",
  },
  {
    id: "obsidian",
    label: "Obsidian",
    dot: "linear-gradient(135deg,#4f5563,#111318)",
    stage: "linear-gradient(145deg,#252832 0%,#495062 48%,#0b0d12 100%)",
    glow: "rgba(148,163,184,0.35)",
  },
  {
    id: "arctic",
    label: "Arctic",
    dot: "linear-gradient(135deg,#e0f2fe,#0284c7)",
    stage: "linear-gradient(145deg,#0f2842 0%,#38bdf8 50%,#0a1829 100%)",
    glow: "rgba(56,189,248,0.42)",
  },
] as const;

function PhoneVeloce({ topOffset }: { topOffset: number }) {
  const [finishIdx, setFinishIdx] = useState(0);
  const [specMode, setSpecMode] = useState<"oled" | "asset">("oled");
  const [reserved, setReserved] = useState(false);
  const [tab, setTab] = useState(0);

  const fin = VELOCE_FINISHES[finishIdx] ?? VELOCE_FINISHES[0];

  return (
    <div className="absolute inset-0" style={{ background: "#0b0d12", fontFamily: SF_FONT, color: "#f8fafc" }}>
      <PhoneStatusBar light />
      <div style={{ padding: `${topOffset}px 12px 48px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.8 }}>VELOCE</span>
          <span style={{ fontSize: 7.2, padding: "2px 6px", borderRadius: 99, background: "rgba(56,189,248,0.16)", color: "#7dd3fc", fontWeight: 600 }}>
            100/100 CWV
          </span>
        </div>

        {/* Kinetic Flagship Visual */}
        <div
          style={{
            marginTop: 7,
            height: 108,
            borderRadius: 14,
            background: fin.stage,
            border: "1px solid rgba(255,255,255,0.12)",
            position: "relative",
            overflow: "hidden",
            display: "grid",
            placeItems: "center",
            boxShadow: `0 12px 24px -12px ${fin.glow}`,
            transition: "background 260ms ease",
          }}
        >
          <div
            style={{
              width: 92,
              height: 54,
              borderRadius: 12,
              background: "linear-gradient(135deg,rgba(255,255,255,0.28),rgba(255,255,255,0.04))",
              border: "1px solid rgba(255,255,255,0.26)",
              transform: "rotate(-10deg)",
              display: "grid",
              placeItems: "center",
              backdropFilter: "blur(6px)",
            }}
          >
            <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 1.4 }}>{fin.label.toUpperCase()}</span>
          </div>
          <span style={{ position: "absolute", left: 8, bottom: 7, fontSize: 7.2, color: "rgba(255,255,255,0.78)" }}>
            Edition 2026 · GPU Native
          </span>
        </div>

        {/* Finish Swatches */}
        <div style={{ marginTop: 8, fontSize: 7.2, color: "#94a3b8", fontWeight: 600, letterSpacing: 0.5 }}>
          CHẤT LIỆU VỎ · {fin.label.toUpperCase()}
        </div>
        <div className="flex" style={{ marginTop: 4, gap: 5 }}>
          {VELOCE_FINISHES.map((item, idx) => {
            const active = idx === finishIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFinishIdx(idx)}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  padding: "4px 5px",
                  borderRadius: 9,
                  border: active ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.1)",
                  background: active ? "rgba(56,189,248,0.14)" : "rgba(255,255,255,0.04)",
                  color: active ? "#fff" : "#94a3b8",
                  fontSize: 7.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 4, background: item.dot }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Spec Toggle */}
        <div
          className="flex"
          style={{
            marginTop: 7,
            padding: 2,
            borderRadius: 9,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            gap: 2,
          }}
        >
          <button
            type="button"
            onClick={() => setSpecMode("oled")}
            style={{
              flex: 1,
              padding: "4px 0",
              borderRadius: 7,
              border: "none",
              cursor: "pointer",
              fontSize: 7.5,
              fontWeight: 600,
              background: specMode === "oled" ? "#1e293b" : "transparent",
              color: specMode === "oled" ? "#7dd3fc" : "#94a3b8",
            }}
          >
            120Hz OLED
          </button>
          <button
            type="button"
            onClick={() => setSpecMode("asset")}
            style={{
              flex: 1,
              padding: "4px 0",
              borderRadius: 7,
              border: "none",
              cursor: "pointer",
              fontSize: 7.5,
              fontWeight: 600,
              background: specMode === "asset" ? "#1e293b" : "transparent",
              color: specMode === "asset" ? "#7dd3fc" : "#94a3b8",
            }}
          >
            420KB Asset
          </button>
        </div>
        <div style={{ marginTop: 5, fontSize: 7.5, color: "#cbd5e1", lineHeight: 1.35 }}>
          {specMode === "oled"
            ? "Pipeline 120Hz thuần GPU transform/opacity · 0ms jank trên mobile."
            : "Tối ưu AVIF + Edge Caching · tải toàn bộ flagship dưới 420KB."}
        </div>

        {/* Pre-order CTA */}
        <button
          type="button"
          onClick={() => setReserved((v) => !v)}
          style={{
            marginTop: "auto",
            marginBottom: 4,
            height: 29,
            width: "100%",
            borderRadius: 14,
            border: "none",
            cursor: "pointer",
            background: reserved ? "#059669" : "linear-gradient(135deg,#0284c7,#38bdf8)",
            color: "#fff",
            fontSize: 8.8,
            fontWeight: 700,
            boxShadow: reserved
              ? "0 6px 16px rgba(5,150,105,0.35)"
              : "0 6px 16px rgba(2,132,199,0.35)",
          }}
        >
          {reserved ? "Đã giữ suất ưu tiên ✓" : "Đặt trước ngay · 18%"}
        </button>
      </div>
      <PhoneTabBar
        dark
        accent="#38bdf8"
        active={tab}
        onSelect={setTab}
        items={[
          { icon: <Sparkles size={IC} />, label: "Cấu hình" },
          { icon: <Activity size={IC} />, label: "Thông số" },
          { icon: <ShoppingBag size={IC} />, label: "Đặt trước" },
        ]}
      />
    </div>
  );
}

/* ── 3. PhoneLedger (Interactive Mobile Banking App) ── */
function PhoneLedger({ topOffset }: { topOffset: number }) {
  const [tab, setTab] = useState(0);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [selectedTx, setSelectedTx] = useState<number | null>(null);
  const spark = [22, 24, 23, 28, 27, 33, 31, 38, 36, 44, 42, 51];
  const tx = [
    { n: "Stripe Payout", s: "Hôm nay · 09:12", a: "+$4,280.00", up: true, hash: "0x8f2c…41a9 · 0.8ms" },
    { n: "AWS Infrastructure", s: "Hôm qua", a: "-$612.40", up: false, hash: "0x3a91…e07b · Verified" },
  ];

  return (
    <div className="absolute inset-0" style={{ background: "#080d1a", fontFamily: SF_FONT, color: "#eaf0ff" }}>
      <PhoneStatusBar light />
      <div style={{ padding: `${topOffset}px 13px 48px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: 7 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                background: "linear-gradient(135deg,#38bdf8,#6366f1)",
                display: "grid",
                placeItems: "center",
                fontSize: 9.5,
                fontWeight: 700,
              }}
            >
              P
            </span>
            <div>
              <div style={{ fontSize: 7.5, color: "#7f8cab" }}>LedgerX Mobile</div>
              <div style={{ fontSize: 10.5, fontWeight: 600 }}>Chào, Phát</div>
            </div>
          </div>
          <span style={{ color: "#9fb0d4" }}>
            <Bell size={13} />
          </span>
        </div>

        <div
          style={{
            marginTop: 9,
            padding: "9px 11px 0",
            borderRadius: 15,
            background: "linear-gradient(140deg,#1e40af 0%,#2563eb 45%,#0ea5e9 100%)",
            boxShadow: "0 10px 20px -10px rgba(37,99,235,0.68), inset 0 1px 0 rgba(255,255,255,0.28)",
            overflow: "hidden",
          }}
        >
          <div style={{ fontSize: 8, opacity: 0.82 }}>Tổng số dư</div>
          <div className="flex items-end justify-between">
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.7 }}>$128,540</span>
            <span
              style={{
                fontSize: 8,
                fontWeight: 600,
                padding: "2px 6px",
                borderRadius: 8,
                background: "rgba(16,185,129,0.25)",
                color: "#a7f3d0",
                marginBottom: 3,
              }}
            >
              ▲ 2.4%
            </span>
          </div>
          <div style={{ margin: "2px -11px 0" }}>
            <Spark vals={spark} w={202} h={32} color="#e0f2fe" id="pl-spark" />
          </div>
        </div>

        <div className="flex justify-between" style={{ marginTop: 10, padding: "0 2px" }}>
          {[
            { l: "Gửi", msg: "Chuyển nhanh WS · 0.8ms", i: <ArrowUpRight size={IC} /> },
            { l: "Nhận", msg: "VietQR / IBAN sẵn sàng", i: <ArrowDownLeft size={IC} /> },
            { l: "Đổi", msg: "FX Realtime · 0% phí ẩn", i: <Repeat size={IC} /> },
            { l: "Thẻ", msg: "Thẻ Visa Platinum · Active", i: <CreditCard size={IC} /> },
          ].map((a) => {
            const act = activeAction === a.msg;
            return (
              <button
                key={a.l}
                type="button"
                onClick={() => setActiveAction(act ? null : a.msg)}
                className="flex flex-col items-center"
                style={{ gap: 3, background: "transparent", border: "none", cursor: "pointer", padding: 0 }}
              >
                <span
                  style={{
                    width: 31,
                    height: 31,
                    borderRadius: 16,
                    background: act ? "#0284c7" : "#131c33",
                    border: `1px solid ${act ? "#38bdf8" : "rgba(255,255,255,0.08)"}`,
                    display: "grid",
                    placeItems: "center",
                    color: act ? "#fff" : "#7dd3fc",
                  }}
                >
                  {a.i}
                </span>
                <span style={{ fontSize: 7.8, color: act ? "#e0f2fe" : "#93a3c4" }}>{a.l}</span>
              </button>
            );
          })}
        </div>

        {activeAction && (
          <div
            style={{
              marginTop: 7,
              padding: "4px 8px",
              borderRadius: 8,
              background: "rgba(56,189,248,0.14)",
              border: "1px solid rgba(56,189,248,0.28)",
              fontSize: 7.5,
              color: "#bae6fd",
            }}
          >
            ● {activeAction}
          </div>
        )}

        <div style={{ marginTop: 9, fontSize: 9, fontWeight: 600, color: "#c9d5f2" }}>Giao dịch gần đây</div>
        <div style={{ marginTop: 4 }}>
          {tx.map((t, idx) => {
            const open = selectedTx === idx;
            return (
              <button
                key={t.n}
                type="button"
                onClick={() => setSelectedTx(open ? null : idx)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: open ? "rgba(56,189,248,0.08)" : "transparent",
                  border: "none",
                  borderBottom: idx < tx.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
                  borderRadius: open ? 8 : 0,
                  padding: "6px 3px",
                  cursor: "pointer",
                  color: "#eaf0ff",
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center" style={{ gap: 6 }}>
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 6,
                        background: t.up ? "rgba(16,185,129,0.16)" : "rgba(244,114,182,0.14)",
                        color: t.up ? "#34d399" : "#f472b6",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      {t.up ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                    </span>
                    <div>
                      <div style={{ fontSize: 9, fontWeight: 600 }}>{t.n}</div>
                      <div style={{ fontSize: 7.2, color: "#6f7d9c" }}>{t.s}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 9, fontWeight: 600, color: t.up ? "#6ee7b7" : "#e2e8f8" }}>{t.a}</span>
                </div>
                {open && (
                  <div style={{ marginTop: 3, fontSize: 7, color: "#7dd3fc", fontFamily: "var(--font-mono), monospace" }}>
                    Hash: {t.hash}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <PhoneTabBar
        dark
        accent="#38bdf8"
        active={tab}
        onSelect={setTab}
        items={[
          { icon: <Wallet size={IC} />, label: "Ví" },
          { icon: <BarChart3 size={IC} />, label: "Biểu đồ" },
          { icon: <CreditCard size={IC} />, label: "Thẻ" },
        ]}
      />
    </div>
  );
}

/* ── 4. PhonePulse (Interactive On-Call Telemetry App) ── */
function PhonePulse({ topOffset }: { topOffset: number }) {
  const [range, setRange] = useState<"1h" | "24h">("24h");
  const [activeSvc, setActiveSvc] = useState("ingest-worker");
  const [acked, setAcked] = useState(false);
  const [tab, setTab] = useState(0);

  const lat = range === "1h" ? [32, 35, 34, 39, 36, 41, 38, 37, 35, 39, 36, 34] : [38, 42, 40, 55, 48, 46, 62, 58, 51, 47, 44, 49];
  const svcs = [
    { n: "api-edge", v: range === "1h" ? "34ms" : "42ms", c: "#34d399" },
    { n: "ingest-worker", v: range === "1h" ? "84ms" : "118ms", c: acked ? "#34d399" : "#fbbf24" },
    { n: "auth-core", v: "27ms", c: "#34d399" },
  ];

  return (
    <div className="absolute inset-0" style={{ background: "#070d12", fontFamily: SF_FONT, color: "#e6f4ee" }}>
      <PhoneStatusBar light />
      <div style={{ padding: `${topOffset}px 12px 48px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: "#34d399", boxShadow: "0 0 8px #34d399" }} />
            <span style={{ fontSize: 12, fontWeight: 700 }}>Pulse</span>
          </div>
          <div className="flex" style={{ gap: 3 }}>
            {(["1h", "24h"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                style={{
                  padding: "2px 6px",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 7.5,
                  fontWeight: 600,
                  background: range === r ? "#10b981" : "rgba(255,255,255,0.08)",
                  color: range === r ? "#042f2e" : "#8fb3a8",
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 8, padding: "8px 10px 0", borderRadius: 13, background: "#0e1a1d", border: "1px solid rgba(52,211,153,0.18)", overflow: "hidden" }}>
          <div className="flex items-end justify-between">
            <div>
              <div style={{ fontSize: 7.5, color: "#7aa398" }}>Uptime · 30d</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#6ee7b7" }}>99.98%</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 7.5, color: "#7aa398" }}>p99</div>
              <div style={{ fontSize: 11.5, fontWeight: 700 }}>{range === "1h" ? "38ms" : "49ms"}</div>
            </div>
          </div>
          <div style={{ margin: "2px -10px 0" }}>
            <Spark vals={lat} w={200} h={34} color="#34d399" id="pp-spark" />
          </div>
        </div>

        <div style={{ marginTop: 8, fontSize: 8.5, fontWeight: 600, color: "#b6d3c9" }}>Dịch vụ</div>
        <div style={{ marginTop: 3 }}>
          {svcs.map((s) => {
            const act = activeSvc === s.n;
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => setActiveSvc(s.n)}
                className="flex w-full items-center justify-between"
                style={{
                  padding: "5px 6px",
                  borderRadius: 7,
                  border: "none",
                  background: act ? "rgba(52,211,153,0.12)" : "transparent",
                  color: "#e6f4ee",
                  cursor: "pointer",
                  marginBottom: 2,
                }}
              >
                <span className="flex items-center" style={{ gap: 6 }}>
                  <span style={{ width: 5.5, height: 5.5, borderRadius: 3, background: s.c }} />
                  <span style={{ fontSize: 9, fontWeight: act ? 700 : 500 }}>{s.n}</span>
                </span>
                <span style={{ fontSize: 8.5, color: "#8fb3a8", fontVariantNumeric: "tabular-nums" }}>{s.v}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAcked((v) => !v)}
          style={{
            marginTop: "auto",
            marginBottom: 4,
            padding: "6px 8px",
            borderRadius: 9,
            background: acked ? "rgba(16,185,129,0.14)" : "rgba(251,191,36,0.12)",
            border: `1px solid ${acked ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.28)"}`,
            fontSize: 7.5,
            lineHeight: 1.3,
            color: acked ? "#a7f3d0" : "#fde68a",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          {acked
            ? `✓ ${activeSvc}: Đã xác nhận & tự cân bằng tải`
            : `⚠ ${activeSvc}: Chạm để xác nhận cảnh báo p99`}
        </button>
      </div>
      <PhoneTabBar
        dark
        accent="#34d399"
        active={tab}
        onSelect={setTab}
        items={[
          { icon: <Activity size={IC} />, label: "Tổng quan" },
          { icon: <Bell size={IC} />, label: "Cảnh báo" },
          { icon: <BarChart3 size={IC} />, label: "SLO" },
        ]}
      />
    </div>
  );
}

/* ── 5. PhoneMind (Interactive Mobile RAG Assistant) ── */
const MIND_QA = [
  {
    chip: "Thanh toán?",
    q: "Điều khoản thanh toán hợp đồng Q3?",
    a: "Thanh toán net-30, phạt trễ hạn 1,5%/tháng và gia hạn 12 tháng nếu không báo trước 60 ngày.",
    src: "HĐ-Q3.pdf · tr.4",
  },
  {
    chip: "Rủi ro?",
    q: "Tóm tắt rủi ro chính cần lưu ý",
    a: "Cần chốt giới hạn trách nhiệm bồi thường ở mức 100% giá trị hợp đồng và quyền sở hữu IP mã nguồn.",
    src: "Phụ lục B · 2.1",
  },
  {
    chip: "SLA?",
    q: "Cam kết SLA uptime vận hành?",
    a: "Uptime 99.98%, thời gian phản hồi sự cố nghiêm trọng P1 dưới 15 phút và bảo hành 90 ngày.",
    src: "SLA-2026.pdf · tr.2",
  },
] as const;

function PhoneMind({ topOffset }: { topOffset: number }) {
  const [qaIdx, setQaIdx] = useState(0);
  const [showSrc, setShowSrc] = useState(false);
  const [tab, setTab] = useState(0);
  const item = MIND_QA[qaIdx] ?? MIND_QA[0];

  return (
    <div className="absolute inset-0" style={{ background: "#0d0b18", fontFamily: SF_FONT, color: "#efeaff" }}>
      <PhoneStatusBar light />
      <div style={{ padding: `${topOffset}px 12px 48px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: 6 }}>
            <span
              style={{
                width: 19,
                height: 19,
                borderRadius: 6,
                background: "linear-gradient(135deg,#8b5cf6,#d946ef)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Sparkles size={10} color="#fff" />
            </span>
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>DocuMind</span>
          </div>
          <span style={{ fontSize: 7.5, color: "#9a8fc4" }}>RAG · 1.4s</span>
        </div>

        <div className="flex flex-col" style={{ marginTop: 10, gap: 7 }}>
          <div
            style={{
              alignSelf: "flex-end",
              maxWidth: 152,
              padding: "6px 9px",
              borderRadius: "13px 13px 4px 13px",
              background: "linear-gradient(135deg,#7c3aed,#a21caf)",
              fontSize: 8.8,
              lineHeight: 1.32,
            }}
          >
            {item.q}
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              maxWidth: 174,
              padding: "7px 9px",
              borderRadius: "13px 13px 13px 4px",
              background: "#1a1630",
              border: "1px solid rgba(167,139,250,0.22)",
              fontSize: 8.6,
              lineHeight: 1.4,
              color: "#ddd6fe",
            }}
          >
            {item.a}
            <div style={{ marginTop: 6 }}>
              <button
                type="button"
                onClick={() => setShowSrc((v) => !v)}
                className="inline-flex items-center"
                style={{
                  gap: 3,
                  fontSize: 7.2,
                  padding: "2px 6px",
                  borderRadius: 6,
                  border: "none",
                  background: showSrc ? "#7c3aed" : "rgba(139,92,246,0.24)",
                  color: "#e9d5ff",
                  cursor: "pointer",
                }}
              >
                <FileText size={8} /> {item.src}
              </button>
              {showSrc && (
                <div style={{ marginTop: 4, fontSize: 7.2, color: "#a78bfa" }}>
                  ✓ Đã xác thực trích dẫn nguyên văn từ kho tài liệu nội bộ.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick prompt chips */}
        <div className="flex flex-wrap" style={{ marginTop: "auto", marginBottom: 4, gap: 4 }}>
          {MIND_QA.map((q, idx) => (
            <button
              key={q.chip}
              type="button"
              onClick={() => {
                setQaIdx(idx);
                setShowSrc(false);
              }}
              style={{
                padding: "4px 7px",
                borderRadius: 99,
                border: idx === qaIdx ? "1px solid #a78bfa" : "1px solid rgba(167,139,250,0.22)",
                background: idx === qaIdx ? "rgba(139,92,246,0.28)" : "#17132b",
                color: idx === qaIdx ? "#fff" : "#c4b5fd",
                fontSize: 7.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {q.chip}
            </button>
          ))}
        </div>
      </div>
      <PhoneTabBar
        dark
        accent="#a78bfa"
        active={tab}
        onSelect={setTab}
        items={[
          { icon: <MessageSquare size={IC} />, label: "Hỏi đáp" },
          { icon: <FileText size={IC} />, label: "Tài liệu" },
          { icon: <Search size={IC} />, label: "Tra cứu" },
        ]}
      />
    </div>
  );
}

/* ── 6. PhoneContactApp (Live Interactive PHD Direct Contact iPhone App — mode="contact") ── */
const CONTACT_SCOPES = ["Mobile App", "Web / SaaS", "Enterprise"] as const;
const CONTACT_EMAIL = "hello@phddeveloper.example";

function PhoneContactApp({ contactStageTitle }: { contactStageTitle?: string }) {
  const { config } = useSiteConfig();
  const [scope, setScope] = useState<(typeof CONTACT_SCOPES)[number]>("Web / SaaS");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  const stageLabel = contactStageTitle || "01 · Tiếp nhận & Phân tích";
  const liveEmail = config.contact.email || CONTACT_EMAIL;
  const liveZalo = config.contact.zaloUrl || "https://zalo.me/phddeveloper";
  const liveWhatsapp = config.contact.whatsappUrl || "https://wa.me/84909000000";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(liveEmail);
    } catch {
      // Clipboard API unavailable in restricted contexts; still confirm action visually
    }
    setCopiedToast(true);
    window.setTimeout(() => setCopiedToast(false), 2000);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    void fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "iphone-contact",
        scope,
        stageTitle: stageLabel,
        message: note.trim() || `Yêu cầu tư vấn nhanh (${scope})`,
      }),
    }).catch(() => {});
  };

  return (
    <div
      className="absolute inset-0"
      style={{
        background: "linear-gradient(180deg, #071327 0%, #0b1c39 50%, #071122 100%)",
        fontFamily: SF_FONT,
        color: "#f1f5f9",
      }}
    >
      <PhoneStatusBar light />

      {/* Native iOS pill toast */}
      {copiedToast && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 34,
            transform: "translateX(-50%)",
            zIndex: 14,
            padding: "4px 10px",
            borderRadius: 999,
            background: "rgba(16,185,129,0.94)",
            color: "#022c22",
            fontSize: 8,
            fontWeight: 700,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 18px rgba(0,0,0,0.4)",
          }}
        >
          Đã sao chép email ✓
        </div>
      )}

      <div
        style={{
          padding: "38px 11px 14px",
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* App Header + Live Online Indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: 6 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 7,
                background: "linear-gradient(135deg,#0284c7,#38bdf8)",
                display: "grid",
                placeItems: "center",
                fontSize: 8.5,
                fontWeight: 800,
                color: "#fff",
                boxShadow: "0 4px 10px rgba(2,132,199,0.45)",
              }}
            >
              PHD
            </span>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.15 }}>PHD Developer</div>
              <div style={{ fontSize: 7.2, color: "#94a3b8" }}>Liên hệ trực tiếp</div>
            </div>
          </div>
          <span
            className="inline-flex items-center"
            style={{
              gap: 3.5,
              padding: "2px 6px",
              borderRadius: 999,
              background: "rgba(16,185,129,0.16)",
              border: "1px solid rgba(52,211,153,0.32)",
              fontSize: 7,
              fontWeight: 600,
              color: "#6ee7b7",
            }}
          >
            <span style={{ width: 4.5, height: 4.5, borderRadius: 3, background: "#34d399", boxShadow: "0 0 6px #34d399" }} />
            Online · &lt; 2h
          </span>
        </div>

        {/* Live Synced SDLC Stage Badge */}
        <div
          style={{
            marginTop: 8,
            padding: "5px 8px",
            borderRadius: 10,
            background: "rgba(56,189,248,0.12)",
            border: "1px solid rgba(56,189,248,0.26)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 4,
          }}
        >
          <span style={{ fontSize: 7, color: "#7dd3fc", fontWeight: 600, letterSpacing: 0.2 }}>
            GĐ đang xem
          </span>
          <span
            style={{
              fontSize: 7.6,
              fontWeight: 700,
              color: "#e0f2fe",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 112,
            }}
          >
            {stageLabel}
          </span>
        </div>

        {/* Direct Interactive Channel Buttons */}
        <div className="grid grid-cols-2" style={{ marginTop: 8, gap: 6 }}>
          <a
            href={liveZalo}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              height: 30,
              borderRadius: 10,
              background: "linear-gradient(135deg, rgba(0,104,255,0.32), rgba(2,132,199,0.24))",
              border: "1px solid rgba(96,165,250,0.42)",
              color: "#fff",
              fontSize: 8.5,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            <ZaloIcon style={{ width: 12, height: 12, color: "#93c5fd" }} />
            <span>Zalo Chat</span>
          </a>
          <a
            href={liveWhatsapp}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              height: 30,
              borderRadius: 10,
              background: "linear-gradient(135deg, rgba(22,163,74,0.32), rgba(16,185,129,0.22))",
              border: "1px solid rgba(74,222,128,0.4)",
              color: "#fff",
              fontSize: 8.5,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            <WhatsAppIcon style={{ width: 12, height: 12, color: "#86efac" }} />
            <span>WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyEmail()}
          className="flex items-center justify-between"
          style={{
            marginTop: 6,
            width: "100%",
            padding: "6px 9px",
            borderRadius: 10,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.14)",
            color: "#e2e8f0",
            fontSize: 7.6,
            fontFamily: "var(--font-mono), monospace",
            cursor: "pointer",
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {liveEmail}
          </span>
          <span className="inline-flex items-center" style={{ gap: 2.5, color: "#7dd3fc", flex: "none" }}>
            {copiedToast ? <Check size={9.5} /> : <Copy size={9.5} />}
          </span>
        </button>

        {/* Interactive Quick-Inquiry Card */}
        <div
          style={{
            marginTop: 9,
            flex: 1,
            padding: "9px 9px 8px",
            borderRadius: 13,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.11)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {submitted ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: 7,
              }}
            >
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  background: "rgba(16,185,129,0.2)",
                  border: "1px solid rgba(52,211,153,0.45)",
                  display: "grid",
                  placeItems: "center",
                  color: "#34d399",
                }}
              >
                <CheckCircle2 size={16} />
              </span>
              <div style={{ fontSize: 9.2, fontWeight: 700, lineHeight: 1.35, color: "#ecfdf5" }}>
                Đã ghi nhận · PHD sẽ phản hồi trong 2h ✓
              </div>
              <div style={{ fontSize: 7.4, color: "#94a3b8", lineHeight: 1.35 }}>
                Hạng mục: <strong style={{ color: "#bae6fd" }}>{scope}</strong>
                <br />
                {stageLabel}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setNote("");
                }}
                style={{
                  marginTop: 4,
                  padding: "5px 11px",
                  borderRadius: 99,
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "rgba(255,255,255,0.08)",
                  color: "#e2e8f0",
                  fontSize: 7.8,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ fontSize: 8.2, fontWeight: 700, color: "#e2e8f0" }}>Gửi yêu cầu nhanh</div>

              {/* Scope Chips */}
              <div className="flex" style={{ marginTop: 6, gap: 3.5 }}>
                {CONTACT_SCOPES.map((sc) => {
                  const active = scope === sc;
                  return (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setScope(sc)}
                      style={{
                        flex: 1,
                        padding: "4px 2px",
                        borderRadius: 7,
                        border: active ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.12)",
                        background: active ? "rgba(2,132,199,0.34)" : "rgba(255,255,255,0.04)",
                        color: active ? "#fff" : "#94a3b8",
                        fontSize: 6.9,
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {sc}
                    </button>
                  );
                })}
              </div>

              {/* Quick Input */}
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mô tả nhanh nhu cầu / SĐT…"
                aria-label="Mô tả nhanh yêu cầu dự án"
                style={{
                  marginTop: 7,
                  width: "100%",
                  height: 27,
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(6,13,26,0.7)",
                  padding: "0 8px",
                  color: "#fff",
                  fontSize: 8,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />

              {/* Quick preset pills */}
              <div className="flex" style={{ marginTop: 5, gap: 4 }}>
                {["Cần báo giá", "Trao đổi NDA"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setNote(preset)}
                    style={{
                      padding: "2.5px 6px",
                      borderRadius: 6,
                      border: "1px solid rgba(148,163,184,0.22)",
                      background: "rgba(255,255,255,0.04)",
                      color: "#cbd5e1",
                      fontSize: 7,
                      cursor: "pointer",
                    }}
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                style={{
                  marginTop: "auto",
                  height: 29,
                  width: "100%",
                  borderRadius: 11,
                  border: "none",
                  background: "linear-gradient(135deg,#0284c7,#38bdf8)",
                  color: "#fff",
                  fontSize: 8.6,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  boxShadow: "0 8px 18px rgba(2,132,199,0.4)",
                }}
              >
                <Send size={9.5} />
                <span>Gửi yêu cầu ngay</span>
              </button>
            </form>
          )}
        </div>

        {/* Home indicator */}
        <span
          className="pointer-events-none mx-auto"
          style={{
            marginTop: 7,
            width: 68,
            height: 3,
            borderRadius: 3,
            background: "rgba(255,255,255,0.78)",
          }}
        />
      </div>
    </div>
  );
}

function PhoneFulook({ topOffset }: { topOffset: number }) {
  const [stampIdx, setStampIdx] = useState(0);
  const [capturedCount, setCapturedCount] = useState(14);
  const [justSealed, setJustSealed] = useState(false);

  const stamps = [
    {
      label: "Hiện đại",
      accent: "#D95338",
      line1: "09:42 · T7, 12/12/2026",
      line2: "Q.1, TP. Hồ Chí Minh · ±3.2m",
      line3: "10.7769°N, 106.7009°E · 18m MSL",
    },
    {
      label: "Kỹ thuật",
      accent: "#38BDF8",
      line1: "48P 686031E 1191842N",
      line2: "ALT 18.2m EGM96 · HDG 135° SE",
      line3: "1012 hPa · 29.4°C · GNSS 18/24",
    },
    {
      label: "Nghiệm thu",
      accent: "#10B981",
      line1: "DA: CẦU THỦ THIÊM · #0" + capturedCount,
      line2: "GS: PHD Field Lead · Offline OK",
      line3: "SHA-256: 8F3A...C92E · VERIFIED",
    },
    {
      label: "Bản đồ",
      accent: "#FBBF24",
      line1: "OSM TILE CACHE · Z16",
      line2: "Đ. Nguyễn Huệ, Q.1, TP.HCM",
      line3: "NEO: 0.0m · 100% OFFLINE",
    },
  ];
  const cur = stamps[stampIdx] ?? stamps[0];

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#121820",
        color: "#F8FAFC",
        paddingTop: topOffset + 2,
        paddingBottom: 14,
        paddingLeft: 12,
        paddingRight: 12,
        userSelect: "none",
      }}
    >
      {/* Top camera HUD */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 9.5,
          fontFamily: "var(--font-mono, monospace)",
          color: "#CBD5E1",
          paddingBottom: 8,
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: 99,
              background: "#34D399",
              boxShadow: "0 0 8px #34D399",
            }}
          />
          <strong style={{ color: "#F6F1E7" }}>FULOOK</strong>
          <span>GNSS 18/24</span>
        </span>
        <span
          style={{
            padding: "2px 6px",
            borderRadius: 99,
            background: "rgba(16,185,129,0.16)",
            border: "1px solid rgba(52,211,153,0.35)",
            color: "#6EE7B7",
            fontSize: 8.5,
            fontWeight: 700,
          }}
        >
          SHA-256
        </span>
      </div>

      {/* Live viewfinder stage */}
      <div
        style={{
          position: "relative",
          flex: 1,
          borderRadius: 16,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.12)",
          background:
            "radial-gradient(circle at 65% 24%, rgba(217,83,56,0.28), transparent 55%), linear-gradient(160deg,#1B2836 0%,#0E141B 58%,#1F1917 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 10,
        }}
      >
        {/* Rule-of-thirds hairline */}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: 0.16,
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "33.33% 33.33%",
          }}
        />

        {/* Horizon spirit level indicator */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 8.5,
            fontFamily: "var(--font-mono, monospace)",
            color: "rgba(241,245,249,0.78)",
          }}
        >
          <span>4:3 · 1080P</span>
          <span style={{ color: "#6EE7B7" }}>0.0° LEVEL</span>
        </div>

        {/* Center reticle */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            margin: "auto",
            width: 36,
            height: 36,
            borderRadius: 99,
            border: "1px solid rgba(255,255,255,0.34)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: 99,
              background: justSealed ? "#34D399" : "#FBBF24",
            }}
          />
        </div>

        {/* Live GPS Watermark overlay */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            borderLeft: `3px solid ${cur.accent}`,
            background: "rgba(9,13,20,0.68)",
            borderRadius: 8,
            padding: "7px 8px",
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              fontFamily: "var(--font-mono, monospace)",
              color: "#FFFFFF",
            }}
          >
            {cur.line1}
          </div>
          <div style={{ fontSize: 9, color: "#E2E8F0", marginTop: 2 }}>
            {cur.line2}
          </div>
          <div
            style={{
              fontSize: 8.5,
              fontFamily: "var(--font-mono, monospace)",
              color: "#94A3B8",
              marginTop: 2,
            }}
          >
            {cur.line3}
          </div>
        </div>
      </div>

      {/* Interactive stamp switcher */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 4,
          marginTop: 8,
        }}
      >
        {stamps.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStampIdx(idx)}
            style={{
              padding: "5px 2px",
              borderRadius: 8,
              border:
                stampIdx === idx
                  ? "1px solid rgba(246,241,231,0.75)"
                  : "1px solid rgba(255,255,255,0.12)",
              background:
                stampIdx === idx ? "#F6F1E7" : "rgba(255,255,255,0.06)",
              color: stampIdx === idx ? "#1C1917" : "#CBD5E1",
              fontSize: 8.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Shutter row */}
      <div
        style={{
          marginTop: 9,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: 4,
          paddingRight: 4,
        }}
      >
        <div
          style={{
            fontSize: 8.5,
            fontFamily: "var(--font-mono, monospace)",
            color: "#94A3B8",
          }}
        >
          #{capturedCount} · OFFLINE
        </div>
        <button
          type="button"
          onClick={() => {
            setCapturedCount((c) => c + 1);
            setJustSealed(true);
            window.setTimeout(() => setJustSealed(false), 700);
          }}
          aria-label="Chụp ảnh đóng dấu Fulook"
          style={{
            width: 38,
            height: 38,
            borderRadius: 99,
            border: "2.5px solid #C8BFB0",
            background: justSealed ? "#10B981" : "#FDFBF7",
            boxShadow: "0 4px 12px rgba(0,0,0,0.38)",
            cursor: "pointer",
          }}
        />
        <div
          style={{
            fontSize: 8.5,
            fontFamily: "var(--font-mono, monospace)",
            color: justSealed ? "#6EE7B7" : "#CBD5E1",
            fontWeight: 700,
          }}
        >
          {justSealed ? "ĐÃ KÝ ✓" : "MEDIA3"}
        </div>
      </div>
    </div>
  );
}

function PhoneApp({ scene, topOffset }: { scene: DeviceScene; topOffset: number }) {
  switch (scene) {
    case "fulook":
      return <PhoneFulook topOffset={topOffset} />;
    case "aura":
      return <PhoneAura topOffset={topOffset} />;
    case "veloce":
      return <PhoneVeloce topOffset={topOffset} />;
    case "pulse":
      return <PhonePulse topOffset={topOffset} />;
    case "mind":
      return <PhoneMind topOffset={topOffset} />;
    default:
      return <PhoneLedger topOffset={topOffset} />;
  }
}

/* ───────────────────────────── iPhone 18 Pro Max ───────────────────────────── */

const TITANIUM =
  "linear-gradient(138deg,#f5ead6 0%,#bfa682 10%,#fbf2e2 22%,#8d7859 36%,#dec9a6 49%,#a48d6a 63%,#f2e3c8 77%,#7c694d 90%,#d8c39f 100%)";

function SideButton({
  side,
  top,
  height,
  width = 2.4,
  z = -2.5,
  cameraControl = false,
}: {
  side: "left" | "right";
  top: number;
  height: number;
  width?: number;
  z?: number;
  cameraControl?: boolean;
}) {
  const style: CSSProperties = {
    position: "absolute",
    top,
    height,
    width,
    [side]: -(width - 0.6),
    borderRadius: 1.5,
    background: cameraControl
      ? "linear-gradient(180deg,#a69274 0%,#524637 50%,#9b876a 100%)"
      : side === "left"
        ? "linear-gradient(90deg,#8b785c 0%,#e6d4b5 52%,#b59f7e 100%)"
        : "linear-gradient(90deg,#b59f7e 0%,#e6d4b5 48%,#8b785c 100%)",
    boxShadow:
      "inset 0 0.5px 0 rgba(255,255,255,0.55), 0 0 1px rgba(0,0,0,0.38)",
    transform: `translateZ(${z}px)`,
    pointerEvents: "none",
  };
  return <span className="pointer-events-none" style={style} />;
}

export function IPhone18ProMax({
  activeCategory,
  activeProjectId,
  mode = "hero",
  contactStageTitle,
  onActivate,
  className,
}: IPhoneProps) {
  const { config } = useSiteConfig();

  const allProjects: ShowcaseProject[] =
    config.showcaseProjects && config.showcaseProjects.length > 0
      ? config.showcaseProjects
      : SHOWCASE_PROJECTS;
  const byId = activeProjectId
    ? allProjects.find((p) => p.id === activeProjectId)
    : undefined;
  const mobileCandidates = useMemo(() => {
    const mobiles = allProjects.filter((p) => p.band === "mobile");
    const withMedia = mobiles.filter((p) => hasCustomDeviceMedia(p));
    return withMedia.length > 0 ? withMedia : mobiles;
  }, [allProjects]);

  const [randomHeroIdx, setRandomHeroIdx] = useState(0);
  useEffect(() => {
    if (mode !== "hero" || mobileCandidates.length <= 1) return;
    setRandomHeroIdx(Math.floor(Math.random() * mobileCandidates.length));
  }, [mode, mobileCandidates.length]);

  const defaultMobile = mobileCandidates[0] ?? allProjects[0];
  const heroMobile =
    mobileCandidates[randomHeroIdx % Math.max(1, mobileCandidates.length)] ??
    defaultMobile;

  const resolvedPhoneProject =
    mode === "work"
      ? byId ?? defaultMobile
      : mode === "hero"
        ? byId ?? heroMobile
        : byId;
  const fallbackScene: DeviceScene = "aura";
  const scene = resolveDeviceScene(
    activeCategory,
    resolvedPhoneProject?.id ?? activeProjectId,
    fallbackScene,
  );
  const useCustomPhoneMedia =
    mode !== "contact" && hasCustomDeviceMedia(resolvedPhoneProject);
  const fade = useSceneFade(`${mode}:${resolvedPhoneProject?.id ?? scene}`);
  const xrayEnabled = mode === "hero";
  const { codeRef, lensRef, handlers } = useXray(116, xrayEnabled);
  const code = resolvedPhoneProject?.xrayCode ?? PHONE_CODE[scene];

  const isLightScreen = !useCustomPhoneMedia && mode !== "contact" && scene === "aura";
  const contentTopOffset = 42;

  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d" }}
      data-device="iphone-18-pro-max"
      data-device-mode={mode}
    >
      <ScaledStage refW={PHONE_W} refH={PHONE_H}>
        {/* Multi-layer soft floating ambient drop shadow (bare over open sky) */}
        <span
          className="pointer-events-none"
          style={{
            position: "absolute",
            inset: 7,
            borderRadius: 40,
            transform: "translateZ(-13px)",
            boxShadow:
              "0 44px 66px -18px rgba(7,18,38,0.46), 0 18px 30px -10px rgba(7,18,38,0.28), 0 4px 12px -2px rgba(7,18,38,0.16)",
            pointerEvents: "none",
          }}
        />
        {/* Smooth CNC Titanium unibody depth (clean continuous bevel, zero stepped striping) */}
        {[1.5, 3, 4.5, 6].map((depth, i) => (
          <span
            key={depth}
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 40,
              background:
                "linear-gradient(145deg,#cbb694 0%,#9e8868 45%,#7e6b4f 100%)",
              transform: `translateZ(${-depth}px)`,
              boxShadow:
                i === 3
                  ? "inset 0 0 0 1px rgba(45,32,16,0.45), 0 2px 6px rgba(15,23,42,0.28)"
                  : undefined,
              pointerEvents: "none",
            }}
          />
        ))}
        {/* Tactile hardware buttons: subtle flush titanium */}
        <SideButton side="left" top={84} height={18} />
        <SideButton side="left" top={116} height={34} />
        <SideButton side="left" top={158} height={34} />
        <SideButton side="right" top={138} height={58} />
        <SideButton side="right" top={262} height={34} width={2.2} z={-2} cameraControl />

        {/* Front face — CNC Grade-5 Titanium machined rim */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 40,
            background: TITANIUM,
            transform: "translateZ(1px)",
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.46), inset 0 2px 1.5px rgba(255,255,255,0.82), inset 0 -2px 2.5px rgba(55,36,12,0.48), 0 0 0 0.7px rgba(55,40,20,0.58)",
          }}
        >
          {/* Specular chamfer corner highlights */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 0.6,
              borderRadius: 39.4,
              background:
                "linear-gradient(132deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0) 24%, rgba(255,255,255,0) 76%, rgba(255,248,232,0.34) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Antenna hairlines */}
          {[62, 388].map((y) => (
            <span key={`l${y}`} className="pointer-events-none" style={{ position: "absolute", left: 0, top: y, width: 3.4, height: 1.6, background: "rgba(40,28,12,0.55)", pointerEvents: "none" }} />
          ))}
          {[62, 388].map((y) => (
            <span key={`r${y}`} className="pointer-events-none" style={{ position: "absolute", right: 0, top: y, width: 3.4, height: 1.6, background: "rgba(40,28,12,0.55)", pointerEvents: "none" }} />
          ))}
          {[44, 176].map((x) => (
            <span key={`t${x}`} className="pointer-events-none" style={{ position: "absolute", left: x, top: 0, width: 1.6, height: 3.4, background: "rgba(40,28,12,0.5)", pointerEvents: "none" }} />
          ))}
          {[44, 176].map((x) => (
            <span key={`b${x}`} className="pointer-events-none" style={{ position: "absolute", left: x, bottom: 0, width: 1.6, height: 3.4, background: "rgba(40,28,12,0.5)", pointerEvents: "none" }} />
          ))}

          {/* Chamfered dark PVD inner bezel + ultra-thin OLED frame */}
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 3,
              borderRadius: 37.2,
              background: "linear-gradient(160deg,#443a2e 0%,#0b0a08 42%,#211c16 100%)",
              boxShadow: "inset 0 0 0 0.8px rgba(255,255,255,0.16), inset 0 0 3px rgba(0,0,0,0.92)",
              pointerEvents: "none",
            }}
          >
            <div className="pointer-events-none" style={{ position: "absolute", inset: 1.6, borderRadius: 35.6, background: "#000", pointerEvents: "none" }} />
          </div>

          {/* OLED screen */}
          <div
            style={{
              position: "absolute",
              left: SCREEN_INSET,
              top: SCREEN_INSET,
              width: PSCREEN_W,
              height: PSCREEN_H,
              borderRadius: 32.5,
              overflow: "hidden",
              background: "#000",
            }}
          >
            {/* Live Interactive App UI */}
            <div
              ref={fade}
              className={mode === "hero" ? "pointer-events-none absolute inset-0" : "pointer-events-auto absolute inset-0"}
              style={{ zIndex: 2 }}
            >
              {mode === "contact" ? (
                <PhoneContactApp contactStageTitle={contactStageTitle} />
              ) : useCustomPhoneMedia && resolvedPhoneProject ? (
                <div className="relative h-full w-full bg-[#070b14]">
                  <DeviceMediaViewer
                    project={resolvedPhoneProject}
                    variant="phone"
                    topOffset={0}
                  />
                </div>
              ) : (
                <PhoneApp scene={scene} topOffset={contentTopOffset} />
              )}
            </div>

            {/* X-ray code layer, revealed by the feathered spotlight mask */}
            <div ref={codeRef} className="pointer-events-none absolute inset-0" style={{ visibility: "hidden", zIndex: 6 }}>
              <CodePane snippet={code} fontSize={7.6} lineHeight={10.4} pad={9} topInset={38} />
            </div>

            {/* Precision optical lens edge */}
            <div
              ref={lensRef}
              className="pointer-events-none absolute left-0 top-0 rounded-full"
              style={{
                visibility: "hidden",
                zIndex: 7,
                border: "1px solid rgba(125,211,252,0.42)",
                boxShadow: "0 0 18px rgba(56,189,248,0.18)",
              }}
            />

            {/* Hyper-real Dynamic Island with dual sapphire lens reflections + FaceID IR dot */}
            <div
              className="pointer-events-none absolute"
              style={{
                left: "50%",
                top: 9,
                width: 64,
                height: 18.5,
                marginLeft: -32,
                borderRadius: 10,
                background: "#000",
                boxShadow: "0 0 0 0.7px rgba(255,255,255,0.08), inset 0 0.6px 0 rgba(255,255,255,0.06)",
                zIndex: 12,
              }}
            >
              {/* FaceID IR sensor dot */}
              <span
                style={{
                  position: "absolute",
                  left: 11,
                  top: 6.2,
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  background:
                    mode === "contact"
                      ? "radial-gradient(circle, #34d399 0%, #059669 65%, #022c22 100%)"
                      : "radial-gradient(circle at 38% 35%, #4a3556 0%, #170e1d 58%, #040308 100%)",
                  boxShadow:
                    mode === "contact"
                      ? "0 0 7px rgba(52,211,153,0.85)"
                      : "inset 0 0 0 0.5px rgba(255,255,255,0.08)",
                }}
              />
              {/* Dual sapphire front camera lens */}
              <span
                style={{
                  position: "absolute",
                  right: 6,
                  top: 4,
                  width: 10.5,
                  height: 10.5,
                  borderRadius: 5.5,
                  background:
                    "radial-gradient(circle at 34% 32%, #b5ceff 0%, #4b57d9 24%, #2a1d82 48%, #090822 76%, #000 100%)",
                  boxShadow: "inset 0 0 0 0.9px rgba(135,150,255,0.42)",
                }}
              >
                <span style={{ position: "absolute", left: 2.2, top: 1.8, width: 2.3, height: 2.3, borderRadius: 2, background: "rgba(255,255,255,0.9)" }} />
                <span style={{ position: "absolute", right: 1.6, bottom: 1.7, width: 1.9, height: 1.9, borderRadius: 2, background: "rgba(182,110,255,0.75)" }} />
              </span>
            </div>

            {/* Subtle glass reflection + inner OLED depth */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                zIndex: 11,
                background:
                  "linear-gradient(116deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 20%, rgba(255,255,255,0) 36%, rgba(255,255,255,0) 68%, rgba(255,255,255,0.05) 100%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ zIndex: 11, borderRadius: 32.5, boxShadow: "inset 0 0 0 0.6px rgba(255,255,255,0.12), inset 0 0 12px rgba(0,0,0,0.32)" }}
            />

            {/* Mode capture overlay: active in hero mode for X-ray code reveal */}
            {xrayEnabled && (
              <div
                className="absolute inset-0"
                style={{ zIndex: 13, cursor: mode === "hero" && onActivate ? "pointer" : "crosshair" }}
                onClick={mode === "hero" ? onActivate : undefined}
                {...handlers}
                aria-label="iPhone 18 Pro Max — di chuột để soi mã nguồn"
                role="img"
              />
            )}
          </div>
        </div>
      </ScaledStage>
    </div>
  );
}

/* ───────────────────────────── iPad Pro screens ───────────────────────────── */

const PAD_W = 568;
const PAD_H = 400;
const PAD_INSET = 11;
const PSCR_W = PAD_W - PAD_INSET * 2; // 546
const PSCR_H = PAD_H - PAD_INSET * 2; // 378

function SafariChrome({
  url,
  dark,
  rightSlot,
}: {
  url: string;
  dark: boolean;
  rightSlot?: ReactNode;
}) {
  const fg = dark ? "#dfe6f5" : "#1b1f27";
  const sub = dark ? "#8590a8" : "#7a808c";
  return (
    <div
      className="absolute left-0 right-0 top-0"
      style={{
        height: 44,
        background: dark ? "#10151f" : "#f1f2f4",
        borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
        fontFamily: SF_FONT,
        color: fg,
        zIndex: 14,
      }}
    >
      <div className="pointer-events-none flex items-center justify-between" style={{ height: 15, padding: "3px 16px 0", fontSize: 8, fontWeight: 600 }}>
        <span>9:41 &nbsp; Thứ Năm 11 Th12</span>
        <span className="flex items-center" style={{ gap: 4 }}>
          <span>5G</span>
          <svg width="18" height="8" viewBox="0 0 20 9" fill="none">
            <rect x="0.5" y="0.5" width="16" height="8" rx="2.4" stroke={fg} strokeOpacity="0.45" />
            <rect x="2" y="2" width="13" height="5" rx="1.4" fill={fg} />
          </svg>
        </span>
      </div>
      <div className="flex items-center justify-between" style={{ height: 28, padding: "0 11px", gap: 8 }}>
        <span className="pointer-events-none flex items-center" style={{ gap: 7, color: sub }}>
          <LayoutGrid size={11} />
          <ChevronLeft size={11} />
          <ChevronRight size={11} />
        </span>
        <div
          className="pointer-events-none flex flex-1 items-center justify-center"
          style={{
            height: 18,
            maxWidth: 220,
            borderRadius: 8,
            background: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)",
            fontSize: 8.4,
            gap: 4,
          }}
        >
          <Lock size={7.5} color={sub} />
          <span style={{ fontWeight: 500 }}>{url}</span>
        </div>
        <div className="flex items-center" style={{ gap: 6 }}>
          {rightSlot ?? (
            <span style={{ color: sub }}>
              <Share size={11} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, delta, color, dark }: { label: string; value: string; delta: string; color: string; dark: boolean }) {
  return (
    <div
      style={{
        flex: 1,
        padding: "7px 9px",
        borderRadius: 9,
        background: dark ? "rgba(255,255,255,0.04)" : "#fff",
        border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"}`,
      }}
    >
      <div style={{ fontSize: 7.5, color: dark ? "#8693ad" : "#7b8190" }}>{label}</div>
      <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: -0.4, marginTop: 1 }}>{value}</div>
      <div style={{ fontSize: 7.4, color, fontWeight: 600 }}>{delta}</div>
    </div>
  );
}

function PadSidebar({
  items,
  activeIdx,
  onSelect,
  accent,
  dark,
  title,
}: {
  items: string[];
  activeIdx: number;
  onSelect: (idx: number) => void;
  accent: string;
  dark: boolean;
  title: string;
}) {
  return (
    <div
      style={{
        width: 102,
        flex: "none",
        padding: "10px 8px",
        background: dark ? "rgba(255,255,255,0.025)" : "#fbfbfc",
        borderRight: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)"}`,
      }}
    >
      <div className="flex items-center" style={{ gap: 5, marginBottom: 10 }}>
        <span style={{ width: 12, height: 12, borderRadius: 4, background: accent }} />
        <span style={{ fontSize: 10, fontWeight: 700 }}>{title}</span>
      </div>
      {items.map((it, i) => {
        const active = i === activeIdx;
        return (
          <button
            key={it}
            type="button"
            onClick={() => onSelect(i)}
            style={{
              width: "100%",
              textAlign: "left",
              border: "none",
              cursor: "pointer",
              fontSize: 8.5,
              padding: "5px 7px",
              marginBottom: 2,
              borderRadius: 6,
              fontWeight: active ? 600 : 500,
              color: active ? (dark ? "#fff" : "#111") : dark ? "#8693ad" : "#6d7482",
              background: active ? (dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)") : "transparent",
            }}
          >
            {it}
          </button>
        );
      })}
    </div>
  );
}

/* ── iPad App 1: PadPulse (Interactive Observability SaaS — Band 2 Default) ── */
const PULSE_DATA = {
  "1h": {
    uptime: "99.99%",
    p99: "38ms",
    p99Delta: "▼ 11ms",
    rps: "14.1k",
    err: "0.01%",
    a: [44, 48, 46, 52, 50, 58, 56, 63, 60, 66, 65, 71, 69, 75, 73, 78],
    b: [16, 17, 16, 19, 18, 21, 20, 22, 21, 23, 22, 24, 22, 24, 23, 25],
    svcs: [
      { id: "api-edge", lat: "31ms", rps: "14.1k/s", color: "#34d399", trace: "tr_82fa1 · ap-southeast-1 · ClickHouse 4.1ms" },
      { id: "ingest-worker", lat: "76ms", rps: "3.9k/s", color: "#34d399", trace: "tr_51cd9 · Go Edge Ingest · batch 256 spans" },
      { id: "auth-core", lat: "22ms", rps: "1.2k/s", color: "#34d399", trace: "tr_19ab3 · JWT EdDSA · cache hit 99.4%" },
    ],
  },
  "24h": {
    uptime: "99.98%",
    p99: "49ms",
    p99Delta: "▼ 8ms",
    rps: "12.4k",
    err: "0.03%",
    a: [32, 36, 33, 41, 38, 47, 44, 52, 49, 58, 55, 63, 60, 68, 64, 72],
    b: [20, 22, 21, 26, 24, 28, 27, 31, 29, 33, 32, 35, 33, 36, 35, 38],
    svcs: [
      { id: "api-edge", lat: "42ms", rps: "12.4k/s", color: "#34d399", trace: "tr_40be8 · ap-southeast-1 · 60fps stream OK" },
      { id: "ingest-worker", lat: "118ms", rps: "3.1k/s", color: "#fbbf24", trace: "tr_98da2 · queue burst +18% · auto-scaled" },
      { id: "auth-core", lat: "27ms", rps: "980/s", color: "#34d399", trace: "tr_04ef7 · MFA + session check · 0 errors" },
    ],
  },
  "7d": {
    uptime: "99.96%",
    p99: "62ms",
    p99Delta: "▼ 4ms",
    rps: "10.8k",
    err: "0.04%",
    a: [28, 34, 39, 35, 44, 49, 46, 54, 51, 57, 62, 58, 64, 61, 66, 70],
    b: [24, 29, 31, 28, 35, 39, 36, 42, 40, 44, 46, 43, 45, 42, 44, 46],
    svcs: [
      { id: "api-edge", lat: "54ms", rps: "10.8k/s", color: "#34d399", trace: "tr_7d102 · Weekly peak 21:00 GMT+7" },
      { id: "ingest-worker", lat: "134ms", rps: "2.8k/s", color: "#fbbf24", trace: "tr_7d449 · Cold partition merge completed" },
      { id: "auth-core", lat: "31ms", rps: "910/s", color: "#34d399", trace: "tr_7d918 · 100% SLO budget remaining" },
    ],
  },
} as const;

function PadPulse({ chromeSlot }: { chromeSlot?: ReactNode }) {
  const [sidebarIdx, setSidebarIdx] = useState(0);
  const [tf, setTf] = useState<"1h" | "24h" | "7d">("24h");
  const [selectedSvc, setSelectedSvc] = useState("api-edge");

  const data = PULSE_DATA[tf];
  const tabs = ["Tổng quan", "Traces", "Cảnh báo", "SLO"];
  const activeTrace = data.svcs.find((s) => s.id === selectedSvc) ?? data.svcs[0];

  return (
    <div className="absolute inset-0" style={{ background: "#080e14", color: "#e6f4ee", fontFamily: SF_FONT }}>
      <SafariChrome url="pulse.phddeveloper.vn" dark rightSlot={chromeSlot} />
      <div className="absolute inset-x-0 bottom-0 flex" style={{ top: 44 }}>
        <PadSidebar
          title="Pulse"
          accent="#34d399"
          dark
          items={tabs}
          activeIdx={sidebarIdx}
          onSelect={setSidebarIdx}
        />
        <div style={{ flex: 1, padding: "9px 12px", display: "flex", flexDirection: "column" }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>
              {tabs[sidebarIdx]} · Production
            </span>
            <div className="flex items-center" style={{ gap: 3 }}>
              {(["1h", "24h", "7d"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTf(t)}
                  style={{
                    padding: "2px 7px",
                    borderRadius: 7,
                    border: tf === t ? "1px solid rgba(52,211,153,0.55)" : "1px solid rgba(255,255,255,0.08)",
                    background: tf === t ? "rgba(52,211,153,0.18)" : "rgba(255,255,255,0.03)",
                    color: tf === t ? "#6ee7b7" : "#8aa59c",
                    fontSize: 7.8,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex" style={{ gap: 6, marginTop: 8 }}>
            <Kpi dark label="Uptime" value={data.uptime} delta="▲ 0.02%" color="#34d399" />
            <Kpi dark label="p99 latency" value={data.p99} delta={data.p99Delta} color="#34d399" />
            <Kpi dark label="Requests / s" value={data.rps} delta="▲ 11%" color="#38bdf8" />
            <Kpi dark label="Error rate" value={data.err} delta="Ổn định" color="#fbbf24" />
          </div>

          <div
            style={{
              marginTop: 7,
              padding: "7px 10px 0",
              borderRadius: 10,
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.07)",
              overflow: "hidden",
            }}
          >
            <div className="flex items-center justify-between" style={{ fontSize: 7.8, color: "#8aa59c" }}>
              <span>Throughput &amp; latency · {tf}</span>
              <span>
                <span style={{ color: "#34d399" }}>━</span> req &nbsp;
                <span style={{ color: "#38bdf8" }}>━</span> p99
              </span>
            </div>
            <div style={{ position: "relative", margin: "2px -10px 0" }}>
              <Spark vals={[...data.a]} w={420} h={82} color="#34d399" id={`tp-a-${tf}`} />
              <div style={{ position: "absolute", inset: 0 }}>
                <svg width="420" height="82" viewBox="0 0 420 82" fill="none">
                  <path d={linePath([...data.b], 420, 82)} stroke="#38bdf8" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Clickable Service Rows */}
          <div style={{ marginTop: 7, fontSize: 8.2 }}>
            {data.svcs.map((r) => {
              const active = selectedSvc === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedSvc(r.id)}
                  className="flex w-full items-center justify-between"
                  style={{
                    padding: "4.5px 6px",
                    borderRadius: 6,
                    border: "none",
                    background: active ? "rgba(56,189,248,0.12)" : "transparent",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    color: "#e6f4ee",
                    cursor: "pointer",
                  }}
                >
                  <span className="flex items-center" style={{ gap: 6, fontWeight: active ? 700 : 500 }}>
                    <span style={{ width: 5.5, height: 5.5, borderRadius: 3, background: r.color }} />
                    {r.id}
                  </span>
                  <span style={{ color: active ? "#7dd3fc" : "#8aa59c", fontVariantNumeric: "tabular-nums" }}>
                    {r.lat} · {r.rps}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Selected Trace Detail */}
          <div
            style={{
              marginTop: "auto",
              padding: "4px 8px",
              borderRadius: 7,
              background: "rgba(52,211,153,0.09)",
              border: "1px solid rgba(52,211,153,0.22)",
              fontSize: 7.4,
              color: "#a7f3d0",
              fontFamily: "var(--font-mono), monospace",
            }}
          >
            Trace · {activeTrace.trace}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── iPad App 2: PadMind (Interactive AI Workspace — documind-ai) ── */
interface MindMessage {
  q: string;
  a: string;
  sources: { label: string; excerpt: string }[];
}

const PAD_MIND_PRESETS: Record<string, MindMessage> = {
  "Điều khoản phạt trễ hạn?": {
    q: "Điều khoản phạt trễ hạn trong hợp đồng Q3 là gì?",
    a: "Hợp đồng áp dụng thanh toán net-30, phạt trễ hạn 1,5%/tháng và tự động gia hạn 12 tháng nếu không thông báo trước 60 ngày.",
    sources: [
      { label: "HĐ-Q3.pdf · tr.4", excerpt: "Mục 4.2: Thanh toán trong 30 ngày; lãi chậm trả 1,5%/tháng." },
      { label: "Phụ lục B · 2.1", excerpt: "Gia hạn tự động 12 tháng trừ khi có thông báo bằng văn bản." },
    ],
  },
  "SLA uptime cam kết?": {
    q: "SLA uptime cam kết của hệ thống là bao nhiêu?",
    a: "Cam kết SLA 99.98% hàng tháng, đội kỹ sư trực xử lý sự cố P1 trong vòng 15 phút kèm báo cáo RCA chi tiết.",
    sources: [
      { label: "SLA-2026.pdf · tr.2", excerpt: "Availability target >= 99.98% measured across edge POPs." },
      { label: "Runbook · P1", excerpt: "Thời gian phản hồi sự cố mức 1 không vượt quá 15 phút." },
    ],
  },
  "Bàn giao mã nguồn?": {
    q: "Quy trình bàn giao mã nguồn và quyền sở hữu trí tuệ?",
    a: "Khách hàng sở hữu 100% mã nguồn trên Git repository riêng ngay khi nghiệm thu, kèm CI/CD pipeline và tài liệu kiến trúc.",
    sources: [
      { label: "IP-Clause.pdf · tr.6", excerpt: "Toàn bộ source code & tài liệu thuộc quyền sở hữu 100% khách hàng." },
      { label: "Handover · Checklist", excerpt: "Bao gồm repo Git, Dockerfiles, tài liệu API & 90 ngày bảo hành." },
    ],
  },
};

function PadMind({ chromeSlot }: { chromeSlot?: ReactNode }) {
  const [sidebarIdx, setSidebarIdx] = useState(0);
  const [messages, setMessages] = useState<MindMessage[]>([
    PAD_MIND_PRESETS["Điều khoản phạt trễ hạn?"],
  ]);
  const [input, setInput] = useState("");
  const [activeSource, setActiveSource] = useState<{ label: string; excerpt: string } | null>(null);

  const askPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const preset = PAD_MIND_PRESETS[trimmed];
    const nextMsg: MindMessage = preset ?? {
      q: trimmed,
      a: `Đã truy xuất 6 đoạn liên quan bằng hybrid-search pgvector cho "${trimmed}" — tất cả mốc nghiệm thu và quyền sở hữu mã nguồn đều tuân thủ hợp đồng chuẩn PHD.`,
      sources: [
        { label: "SRS-Master.pdf · tr.8", excerpt: `Trích đoạn đối chiếu trực tiếp cho truy vấn: ${trimmed}` },
        { label: "HĐ-Q3.pdf · tr.2", excerpt: "Xác nhận phạm vi bàn giao, SLA và điều khoản NDA bảo mật." },
      ],
    };
    setMessages((prev) => [...prev.slice(-1), nextMsg]);
    setActiveSource(null);
    setInput("");
  };

  const latest = messages[messages.length - 1];

  return (
    <div className="absolute inset-0" style={{ background: "#0d0b18", color: "#efeaff", fontFamily: SF_FONT }}>
      <SafariChrome url="ai.documind.vn" dark rightSlot={chromeSlot} />
      <div className="absolute inset-x-0 bottom-0 flex" style={{ top: 44 }}>
        <PadSidebar
          title="DocuMind"
          accent="#8b5cf6"
          dark
          items={["Hỏi đáp", "Tài liệu", "Không gian", "Trích dẫn"]}
          activeIdx={sidebarIdx}
          onSelect={setSidebarIdx}
        />
        <div style={{ flex: 1, padding: "9px 12px", display: "flex", flexDirection: "column" }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>Workspace · Hợp đồng &amp; SLA</span>
            <span style={{ fontSize: 7.8, padding: "2px 7px", borderRadius: 8, background: "rgba(139,92,246,0.18)", color: "#c4b5fd" }}>
              RAG · 24 nguồn
            </span>
          </div>

          {/* Quick prompt chips */}
          <div className="flex flex-wrap" style={{ marginTop: 7, gap: 4 }}>
            {Object.keys(PAD_MIND_PRESETS).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => askPrompt(chip)}
                style={{
                  padding: "3px 8px",
                  borderRadius: 99,
                  border: "1px solid rgba(167,139,250,0.3)",
                  background: "rgba(139,92,246,0.14)",
                  color: "#ddd6fe",
                  fontSize: 7.6,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Latest Q&A Thread */}
          <div className="flex flex-col" style={{ marginTop: 9, gap: 7, flex: 1, overflow: "hidden" }}>
            <div
              style={{
                alignSelf: "flex-end",
                maxWidth: 260,
                padding: "6px 10px",
                borderRadius: "12px 12px 4px 12px",
                background: "linear-gradient(135deg,#7c3aed,#a21caf)",
                fontSize: 9,
                lineHeight: 1.35,
              }}
            >
              {latest.q}
            </div>
            <div
              style={{
                alignSelf: "flex-start",
                maxWidth: 345,
                padding: "8px 11px",
                borderRadius: "12px 12px 12px 4px",
                background: "#1a1630",
                border: "1px solid rgba(167,139,250,0.22)",
                fontSize: 9,
                lineHeight: 1.45,
                color: "#ddd6fe",
              }}
            >
              {latest.a}
              <div className="flex flex-wrap" style={{ marginTop: 6, gap: 5 }}>
                {latest.sources.map((src) => {
                  const sel = activeSource?.label === src.label;
                  return (
                    <button
                      key={src.label}
                      type="button"
                      onClick={() => setActiveSource(sel ? null : src)}
                      className="inline-flex items-center"
                      style={{
                        gap: 3,
                        fontSize: 7.4,
                        padding: "2.5px 6px",
                        borderRadius: 6,
                        border: sel ? "1px solid #c4b5fd" : "1px solid transparent",
                        background: sel ? "#6d28d9" : "rgba(139,92,246,0.22)",
                        color: "#e9d5ff",
                        cursor: "pointer",
                      }}
                    >
                      <FileText size={8} /> {src.label}
                    </button>
                  );
                })}
              </div>
              {activeSource && (
                <div
                  style={{
                    marginTop: 6,
                    padding: "5px 7px",
                    borderRadius: 7,
                    background: "rgba(124,58,237,0.16)",
                    borderLeft: "2px solid #a78bfa",
                    fontSize: 7.6,
                    color: "#f5f3ff",
                  }}
                >
                  “{activeSource.excerpt}”
                </div>
              )}
            </div>
          </div>

          {/* Working Input + Send Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askPrompt(input);
            }}
            className="flex items-center justify-between"
            style={{
              marginTop: 6,
              height: 27,
              borderRadius: 13,
              background: "#17132b",
              border: "1px solid rgba(167,139,250,0.28)",
              padding: "0 4px 0 11px",
              gap: 6,
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về hợp đồng, SLA hoặc mã nguồn…"
              aria-label="Hỏi DocuMind AI"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#f5f3ff",
                fontSize: 8.6,
              }}
            />
            <button
              type="submit"
              aria-label="Gửi câu hỏi"
              style={{
                width: 19,
                height: 19,
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg,#8b5cf6,#d946ef)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Send size={9} color="#fff" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ── iPad App 3: PadAura ── */
function PadAura({ chromeSlot }: { chromeSlot?: ReactNode }) {
  const [selected, setSelected] = useState(0);
  const [bagCount, setBagCount] = useState(2);
  const prods = [
    { n: "Áo khoác Cashmere", p: "2.490.000₫", g: "linear-gradient(150deg,#ecd9b8,#b88f55)" },
    { n: "Khăn lụa Maison", p: "890.000₫", g: "linear-gradient(150deg,#f3dcd3,#d29988)" },
    { n: "Túi da Atelier", p: "3.200.000₫", g: "linear-gradient(150deg,#ddd6c3,#8a8060)" },
    { n: "Giày Loafer", p: "2.150.000₫", g: "linear-gradient(150deg,#d9c6b4,#7e5a3c)" },
  ];
  const cur = prods[selected] ?? prods[0];

  return (
    <div className="absolute inset-0" style={{ background: "#f8f3ea", color: "#2a2118", fontFamily: SF_FONT }}>
      <SafariChrome url="auramaison.vn" dark={false} rightSlot={chromeSlot} />
      <div className="absolute inset-x-0 bottom-0" style={{ top: 44, padding: "0 20px" }}>
        <div className="flex items-center justify-between" style={{ height: 30 }}>
          <span style={{ fontFamily: "var(--font-serif), Georgia, serif", letterSpacing: 4, fontWeight: 600, fontSize: 13 }}>AURA MAISON</span>
          <span className="flex items-center" style={{ gap: 12, fontSize: 8.5, color: "#6b5d49" }}>
            <span>Nữ</span>
            <span>Nam</span>
            <span>Bộ sưu tập</span>
            <span className="inline-flex items-center" style={{ gap: 3, fontWeight: 700, color: "#2a2118" }}>
              <ShoppingBag size={11} /> {bagCount}
            </span>
          </span>
        </div>
        <div className="flex" style={{ gap: 14, marginTop: 4 }}>
          <div style={{ flex: 1.1, paddingTop: 12 }}>
            <div style={{ fontSize: 7.5, letterSpacing: 2.2, color: "#a0733a", fontWeight: 600 }}>THU · ĐÔNG 2026</div>
            <div style={{ fontFamily: "var(--font-serif), Georgia, serif", fontSize: 21, lineHeight: 1.08, marginTop: 5 }}>
              {cur.n}
            </div>
            <div style={{ fontSize: 9.5, fontWeight: 700, color: "#8a6a3e", marginTop: 4 }}>{cur.p}</div>
            <div style={{ fontSize: 8.2, color: "#6b5d49", marginTop: 5, lineHeight: 1.45, maxWidth: 195 }}>
              Thủ công từ cashmere &amp; lụa tơ tằm, Streaming SSR LCP 0.6s.
            </div>
            <div className="flex" style={{ gap: 6, marginTop: 10 }}>
              <button
                type="button"
                onClick={() => setBagCount((c) => c + 1)}
                style={{ padding: "5px 12px", borderRadius: 14, border: "none", background: "#2a2118", color: "#f8f3ea", fontSize: 8.5, fontWeight: 600, cursor: "pointer" }}
              >
                + Thêm vào giỏ
              </button>
            </div>
          </div>
          <div
            style={{
              flex: 1,
              height: 142,
              borderRadius: 14,
              background: cur.g,
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 14px 24px -14px rgba(120,80,30,0.5)",
            }}
          />
        </div>
        <div className="flex" style={{ gap: 10, marginTop: 12 }}>
          {prods.map((p, idx) => (
            <button
              key={p.n}
              type="button"
              onClick={() => setSelected(idx)}
              style={{ flex: 1, textAlign: "left", background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
            >
              <div
                style={{
                  height: 62,
                  borderRadius: 10,
                  background: p.g,
                  border: idx === selected ? "2px solid #2a2118" : "1px solid rgba(42,33,24,0.1)",
                }}
              />
              <div style={{ fontSize: 8.2, fontWeight: 600, marginTop: 4, color: "#2a2118" }}>{p.n}</div>
              <div style={{ fontSize: 7.8, color: "#8a6a3e" }}>{p.p}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── iPad App 4: PadLedger ── */
function PadLedger({ chromeSlot }: { chromeSlot?: ReactNode }) {
  const [sidebarIdx, setSidebarIdx] = useState(0);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const bars = [38, 52, 44, 63, 58, 72, 66, 81, 74, 90, 84, 96];
  const rows = [
    { name: "Stripe Payout", when: "Hôm nay", amt: "+$4,280.00", up: true },
    { name: "AWS Infrastructure", when: "Hôm qua", amt: "-$612.40", up: false },
    { name: "Chuyển khoản · Linh", when: "T3", amt: "+$1,150.00", up: true },
    { name: "Payroll · Tháng 11", when: "T2", amt: "-$18,400.00", up: false },
  ].filter((r) => (filter === "all" ? true : filter === "in" ? r.up : !r.up));

  return (
    <div className="absolute inset-0" style={{ background: "#070c18", color: "#eaf0ff", fontFamily: SF_FONT }}>
      <SafariChrome url="portal.ledgerx.vn" dark rightSlot={chromeSlot} />
      <div className="absolute inset-x-0 bottom-0 flex" style={{ top: 44 }}>
        <PadSidebar
          title="LedgerX"
          accent="#2563eb"
          dark
          items={["Sổ cái", "Thanh toán", "Đối soát", "Thẻ DN"]}
          activeIdx={sidebarIdx}
          onSelect={setSidebarIdx}
        />
        <div style={{ flex: 1, padding: "9px 12px" }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>Banking Portal · Tổng quan</span>
            <div className="flex" style={{ gap: 3 }}>
              {(
                [
                  ["all", "Tất cả"],
                  ["in", "Thu"],
                  ["out", "Chi"],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  style={{
                    padding: "2px 7px",
                    borderRadius: 7,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 7.5,
                    fontWeight: 600,
                    background: filter === k ? "#0284c7" : "rgba(255,255,255,0.08)",
                    color: filter === k ? "#fff" : "#94a3b8",
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="flex" style={{ gap: 8, marginTop: 8 }}>
            <div
              style={{
                flex: 1.3,
                padding: "9px 11px",
                borderRadius: 11,
                background: "linear-gradient(140deg,#1e40af,#2563eb 50%,#0ea5e9)",
              }}
            >
              <div style={{ fontSize: 7.8, opacity: 0.82 }}>Tổng số dư khả dụng</div>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.7 }}>$1,284,540.20</div>
              <div style={{ fontSize: 7.8, color: "#a7f3d0", fontWeight: 600 }}>▲ 2.4% · SOC 2</div>
            </div>
            <div style={{ flex: 1, padding: "8px 10px", borderRadius: 11, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ fontSize: 7.8, color: "#8693ad" }}>Dòng tiền 12 tháng</div>
              <div className="flex items-end" style={{ gap: 3.5, height: 42, marginTop: 5 }}>
                {bars.map((b, i) => (
                  <span
                    key={i}
                    style={{
                      flex: 1,
                      height: `${b}%`,
                      borderRadius: 2,
                      background: i === bars.length - 1 ? "#38bdf8" : "rgba(56,189,248,0.38)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 9, fontSize: 8.8, fontWeight: 600, color: "#c9d5f2" }}>Giao dịch gần đây</div>
          <div style={{ marginTop: 4 }}>
            {rows.map((r) => (
              <div key={r.name} className="flex items-center justify-between" style={{ padding: "5px 2px", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 8.4 }}>
                <span className="flex items-center" style={{ gap: 6 }}>
                  <span style={{ color: r.up ? "#34d399" : "#f472b6" }}>{r.up ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}</span>
                  {r.name}
                </span>
                <span style={{ color: "#7d8aa8" }}>{r.when}</span>
                <span style={{ fontWeight: 600, color: r.up ? "#6ee7b7" : "#dbe3f6" }}>{r.amt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PadApp({ scene, chromeSlot }: { scene: DeviceScene; chromeSlot?: ReactNode }) {
  switch (scene) {
    case "aura":
    case "veloce":
      return <PadAura chromeSlot={chromeSlot} />;
    case "ledgerx":
      return <PadLedger chromeSlot={chromeSlot} />;
    case "mind":
      return <PadMind chromeSlot={chromeSlot} />;
    default:
      return <PadPulse chromeSlot={chromeSlot} />;
  }
}

/* ───────────────────────────── iPad Pro (landscape) ───────────────────────────── */

const ALU =
  "linear-gradient(138deg,#5b5e66 0%,#292a2e 13%,#52555d 27%,#18191c 43%,#3f4148 58%,#202125 73%,#555860 87%,#17181b 100%)";

function PadButton({
  edge,
  pos,
  len,
  z = -3,
}: {
  edge: "top" | "right";
  pos: number;
  len: number;
  z?: number;
}) {
  const style: CSSProperties =
    edge === "top"
      ? {
          position: "absolute",
          top: -2.4,
          left: pos,
          width: len,
          height: 3.4,
          background: "linear-gradient(180deg,#555860,#232429)",
        }
      : {
          position: "absolute",
          right: -2.4,
          top: pos,
          width: 3.4,
          height: len,
          background: "linear-gradient(90deg,#232429,#555860)",
        };
  return (
    <span
      className="pointer-events-none"
      style={{
        ...style,
        borderRadius: 2,
        boxShadow: "inset 0 0.8px 0 rgba(255,255,255,0.32), 0 0 1px rgba(0,0,0,0.65)",
        transform: `translateZ(${z}px)`,
        pointerEvents: "none",
      }}
    />
  );
}

export function IPadProLandscape({
  activeCategory,
  activeProjectId,
  mode = "hero",
  onActivate,
  className,
}: IPadProps) {
  const { config } = useSiteConfig();
  const [xrayActive, setXrayActive] = useState(false);

  useEffect(() => {
    if (mode !== "work") setXrayActive(false);
  }, [mode]);

  const allProjects: ShowcaseProject[] =
    config.showcaseProjects && config.showcaseProjects.length > 0
      ? config.showcaseProjects
      : SHOWCASE_PROJECTS;
  const byId = activeProjectId
    ? allProjects.find((p) => p.id === activeProjectId)
    : undefined;
  const defaultTablet = allProjects.find((p) => p.band === "tablet");

  const scene = resolveDeviceScene(activeCategory, activeProjectId, "pulse");
  const resolvedTabletProject =
    mode === "work" ? byId ?? defaultTablet : byId;
  const useCustomTabletMedia = hasCustomDeviceMedia(resolvedTabletProject);
  const fade = useSceneFade(`${mode}:${resolvedTabletProject?.id ?? scene}`);
  const xrayEnabled = mode === "hero" || (mode === "work" && xrayActive);
  const { codeRef, lensRef, handlers } = useXray(172, xrayEnabled);
  const code = resolvedTabletProject?.xrayCode ?? TABLET_CODE[scene];

  const isLight = !useCustomTabletMedia && (scene === "aura" || scene === "veloce");
  const chromeToggle =
    mode === "work" ? (
      <ModeTogglePill
        xrayActive={xrayActive}
        onToggle={setXrayActive}
        dark={!isLight}
        compact
      />
    ) : undefined;

  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d" }}
      data-device="ipad-pro-landscape"
      data-device-mode={mode}
    >
      <ScaledStage refW={PAD_W} refH={PAD_H}>
        {/* Floating sky drop shadow */}
        <span
          className="pointer-events-none"
          style={{
            position: "absolute",
            inset: 8,
            borderRadius: 28,
            transform: "translateZ(-11px)",
            boxShadow:
              "0 44px 66px -18px rgba(7,18,38,0.46), 0 18px 30px -10px rgba(7,18,38,0.28), 0 4px 12px -2px rgba(7,18,38,0.16)",
            pointerEvents: "none",
          }}
        />
        {/* Stacked anodized Space Black aluminum 3D thickness slabs */}
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 28,
              background: i % 2 ? "#1c1d20" : "#303237",
              transform: `translateZ(${-(i + 1)}px)`,
              boxShadow: i === 7 ? "inset 0 0 0 1px rgba(0,0,0,0.55)" : undefined,
              pointerEvents: "none",
            }}
          />
        ))}
        {/* Top sleep button + right volume rocker */}
        <PadButton edge="top" pos={88} len={30} />
        <PadButton edge="right" pos={64} len={26} />
        <PadButton edge="right" pos={98} len={26} />

        {/* Front Space Black anodized CNC aluminum body */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 28,
            background: ALU,
            transform: "translateZ(1px)",
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.18), inset 0 1.8px 1.2px rgba(255,255,255,0.4), inset 0 -1.8px 2px rgba(0,0,0,0.65), 0 0 0 0.7px rgba(0,0,0,0.75)",
          }}
        >
          {/* Specular CNC corner sheen */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 0.6,
              borderRadius: 27.4,
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0) 78%, rgba(255,255,255,0.12) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Chamfer + ultra-thin Tandem OLED bezel */}
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 2.5,
              borderRadius: 25.5,
              background: "linear-gradient(160deg,#303238,#050506 45%,#17181c)",
              boxShadow: "inset 0 0 0 0.8px rgba(255,255,255,0.12), inset 0 0 3px rgba(0,0,0,0.92)",
              pointerEvents: "none",
            }}
          >
            <div className="pointer-events-none" style={{ position: "absolute", inset: 1.5, borderRadius: 24, background: "#000", pointerEvents: "none" }} />
          </div>

          {/* Landscape FaceID sensor bar + sapphire camera dot */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: "50%",
              top: 3.5,
              width: 34,
              height: 5.5,
              marginLeft: -17,
              borderRadius: 3,
              background: "rgba(18,19,24,0.92)",
              boxShadow: "0 0 0 0.6px rgba(255,255,255,0.06)",
              zIndex: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <span style={{ width: 3.2, height: 3.2, borderRadius: 2, background: "#23192b" }} />
            <span
              style={{
                width: 4.8,
                height: 4.8,
                borderRadius: 3,
                background: "radial-gradient(circle at 35% 32%, #9eb8ff 0%, #3a3fb3 32%, #0b0b22 72%)",
                boxShadow: "0 0 0 0.6px rgba(140,160,255,0.28)",
              }}
            />
          </span>

          {/* Tandem OLED screen */}
          <div
            style={{
              position: "absolute",
              left: PAD_INSET,
              top: PAD_INSET,
              width: PSCR_W,
              height: PSCR_H,
              borderRadius: 14,
              overflow: "hidden",
              background: "#000",
            }}
          >
            <div
              ref={fade}
              className={mode === "hero" ? "pointer-events-none absolute inset-0" : "pointer-events-auto absolute inset-0"}
              style={{ zIndex: 2 }}
            >
              {useCustomTabletMedia && resolvedTabletProject ? (
                <div className="relative h-full w-full bg-[#091121]">
                  <SafariChrome
                    url={resolvedTabletProject.domain}
                    dark
                    rightSlot={chromeToggle}
                  />
                  <div className="absolute inset-x-0 bottom-0" style={{ top: 44 }}>
                    <DeviceMediaViewer
                      project={resolvedTabletProject}
                      variant="tablet"
                    />
                  </div>
                </div>
              ) : (
                <PadApp scene={scene} chromeSlot={chromeToggle} />
              )}
            </div>

            <div
              ref={codeRef}
              className="pointer-events-none absolute inset-x-0 bottom-0"
              style={{ top: mode === "work" ? 44 : 0, visibility: "hidden", zIndex: 6 }}
            >
              <CodePane snippet={code} fontSize={9.2} lineHeight={13.2} pad={16} topInset={mode === "work" ? 10 : 18} />
            </div>

            {/* Precision optical lens edge */}
            <div
              ref={lensRef}
              className="pointer-events-none absolute left-0 top-0 rounded-full"
              style={{
                visibility: "hidden",
                zIndex: 7,
                border: "1px solid rgba(125,211,252,0.42)",
                boxShadow: "0 0 18px rgba(56,189,248,0.18)",
              }}
            />

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                zIndex: 11,
                background:
                  "linear-gradient(118deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 22%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 68%, rgba(255,255,255,0.045) 100%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ zIndex: 11, borderRadius: 14, boxShadow: "inset 0 0 0 0.6px rgba(255,255,255,0.12), inset 0 0 12px rgba(0,0,0,0.28)" }}
            />

            {/* X-ray capture overlay: full screen in hero mode, below Safari toolbar in work+xrayActive so toggle stays clickable! */}
            {xrayEnabled && (
              <div
                className="absolute inset-x-0 bottom-0"
                style={{
                  top: mode === "work" ? 44 : 0,
                  zIndex: 13,
                  cursor: mode === "hero" && onActivate ? "pointer" : "crosshair",
                }}
                onClick={mode === "hero" ? onActivate : undefined}
                {...handlers}
                aria-label="iPad Pro — di chuột để soi mã nguồn"
                role="img"
              />
            )}
          </div>
        </div>
      </ScaledStage>
    </div>
  );
}

/* ───────────────────────────── Studio Display PC (NEW) ───────────────────────────── */

const PC_W = 680;
const PC_H = 490;
const PC_HEAD_H = 396;
const PC_BEZEL = 10;

interface LedgerRow {
  id: string;
  title: string;
  channel: string;
  type: "in" | "out";
  amount: string;
  hash: string;
  latency: string;
}

const LEDGER_PC_ROWS: LedgerRow[] = [
  {
    id: "tx-1",
    title: "Citibank Treasury Settlement",
    channel: "SWIFT · Batch #482",
    type: "in",
    amount: "+$482,900.00",
    hash: "sha256:8f4c2a…e91b · Debit/Credit Balanced",
    latency: "0.7ms",
  },
  {
    id: "tx-2",
    title: "VietQR Merchant Clearing",
    channel: "NAPAS 24/7 · Realtime",
    type: "in",
    amount: "+$126,450.00",
    hash: "sha256:31be7f…0a44 · Redis Stream ACK",
    latency: "0.8ms",
  },
  {
    id: "tx-3",
    title: "AWS ap-southeast-1 Cluster",
    channel: "Auto-Debit · Infra",
    type: "out",
    amount: "-$18,420.00",
    hash: "sha256:7d02c9…91fa · Dual-Signed OK",
    latency: "0.6ms",
  },
  {
    id: "tx-4",
    title: "Institutional Liquidity Sweep",
    channel: "Core Ledger · Go Engine",
    type: "out",
    amount: "-$95,000.00",
    hash: "sha256:c551a0…72de · Zero-Diff Verified",
    latency: "0.8ms",
  },
];

const OMNI_HUBS = {
  "TP.HCM": {
    branches: 186,
    orders: "84,200",
    fillRate: "98.4%",
    bars: [
      { sku: "Kho Quận 7 · Flagship", pct: 92 },
      { sku: "Kho Thủ Đức · Express", pct: 84 },
      { sku: "Kho Bình Tân · Cold", pct: 76 },
      { sku: "Kho Tân Bình · Retail", pct: 89 },
    ],
  },
  "Hà Nội": {
    branches: 142,
    orders: "61,400",
    fillRate: "97.9%",
    bars: [
      { sku: "Kho Cầu Giấy · Hub", pct: 88 },
      { sku: "Kho Long Biên · Bulk", pct: 94 },
      { sku: "Kho Hà Đông · Express", pct: 72 },
      { sku: "Kho Bắc Ninh · Dist", pct: 81 },
    ],
  },
  "Đà Nẵng": {
    branches: 92,
    orders: "34,800",
    fillRate: "99.1%",
    bars: [
      { sku: "Kho Hải Châu · Center", pct: 95 },
      { sku: "Kho Liên Chiểu · Port", pct: 79 },
      { sku: "Kho Sơn Trà · Retail", pct: 86 },
      { sku: "Kho Huế · Satellite", pct: 74 },
    ],
  },
} as const;

type OmniHubKey = keyof typeof OMNI_HUBS;

function PcLedgerApp() {
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const [expandedId, setExpandedId] = useState<string | null>("tx-1");
  const [reconciledCount, setReconciledCount] = useState(1284);
  const [reconciledBanner, setReconciledBanner] = useState(false);

  const visibleRows = LEDGER_PC_ROWS.filter((r) =>
    filter === "all" ? true : r.type === filter,
  );

  const handleReconcile = () => {
    setReconciledCount((c) => c + 1);
    setReconciledBanner(true);
    window.setTimeout(() => setReconciledBanner(false), 2200);
  };

  return (
    <div style={{ flex: 1, background: "#080f1d", color: "#e8f0fe", padding: "10px 14px", display: "flex", flexDirection: "column", fontFamily: SF_FONT }}>
      {/* Top KPI + Reconcile Action */}
      <div className="flex items-center justify-between" style={{ gap: 10 }}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <div>
            <div style={{ fontSize: 7.5, color: "#7f92b3" }}>Thanh khoản khả dụng</div>
            <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: -0.5 }}>$14,820,450</div>
          </div>
          <div style={{ width: 1, height: 24, background: "rgba(255,255,255,0.08)" }} />
          <div>
            <div style={{ fontSize: 7.5, color: "#7f92b3" }}>Hiệu năng lõi</div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#38bdf8" }}>14,500 TPS</div>
          </div>
          <div style={{ width: 1, height: 24, background: "rgba(255,255,255,0.08)" }} />
          <div>
            <div style={{ fontSize: 7.5, color: "#7f92b3" }}>Đã đối soát</div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#34d399", fontVariantNumeric: "tabular-nums" }}>
              {reconciledCount.toLocaleString("en-US")} lô
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReconcile}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "6px 11px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            background: reconciledBanner
              ? "#059669"
              : "linear-gradient(135deg,#0284c7,#2563eb)",
            color: "#fff",
            fontSize: 8.5,
            fontWeight: 700,
            boxShadow: "0 6px 16px rgba(2,132,199,0.34)",
          }}
        >
          <ShieldCheck size={11} />
          <span>{reconciledBanner ? "Đã đối soát · 0.8ms ✓" : "Đối soát sổ cái"}</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center justify-between" style={{ marginTop: 9 }}>
        <div className="flex items-center" style={{ gap: 5 }}>
          {(
            [
              ["all", "Tất cả"],
              ["in", "Thu vào"],
              ["out", "Chi ra"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              style={{
                padding: "3px 9px",
                borderRadius: 99,
                border: filter === key ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.1)",
                background: filter === key ? "rgba(2,132,199,0.28)" : "rgba(255,255,255,0.03)",
                color: filter === key ? "#e0f2fe" : "#94a3b8",
                fontSize: 8,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 7.5, color: "#64748b" }}>Nhấn từng dòng để xem mã băm kiểm toán</span>
      </div>

      {/* Interactive Ledger Table */}
      <div style={{ marginTop: 7, flex: 1, display: "flex", flexDirection: "column", gap: 4, overflow: "hidden" }}>
        {visibleRows.map((row) => {
          const open = expandedId === row.id;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => setExpandedId(open ? null : row.id)}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "6px 9px",
                borderRadius: 8,
                border: open ? "1px solid rgba(56,189,248,0.35)" : "1px solid rgba(255,255,255,0.06)",
                background: open ? "rgba(56,189,248,0.09)" : "rgba(255,255,255,0.025)",
                color: "#e8f0fe",
                cursor: "pointer",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center" style={{ gap: 8 }}>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 5,
                      background: row.type === "in" ? "rgba(16,185,129,0.18)" : "rgba(244,114,182,0.16)",
                      color: row.type === "in" ? "#34d399" : "#f472b6",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {row.type === "in" ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                  </span>
                  <div>
                    <div style={{ fontSize: 9, fontWeight: 600 }}>{row.title}</div>
                    <div style={{ fontSize: 7.3, color: "#7f92b3" }}>{row.channel}</div>
                  </div>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 700, color: row.type === "in" ? "#6ee7b7" : "#e2e8f0", fontVariantNumeric: "tabular-nums" }}>
                  {row.amount}
                </span>
              </div>
              {open && (
                <div
                  className="flex items-center justify-between"
                  style={{
                    marginTop: 5,
                    paddingTop: 4,
                    borderTop: "1px solid rgba(255,255,255,0.08)",
                    fontSize: 7.4,
                    fontFamily: "var(--font-mono), monospace",
                    color: "#7dd3fc",
                  }}
                >
                  <span>Audit: {row.hash}</span>
                  <span style={{ color: "#34d399" }}>Go/Redis · {row.latency}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PcOmniErpApp() {
  const [hub, setHub] = useState<OmniHubKey>("TP.HCM");
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "done">("idle");
  const [lastSyncMs, setLastSyncMs] = useState(312);

  const cur = OMNI_HUBS[hub];

  const triggerSync = () => {
    setSyncState("syncing");
    window.setTimeout(() => {
      setLastSyncMs(280 + Math.floor(Math.random() * 140));
      setSyncState("done");
      window.setTimeout(() => setSyncState("idle"), 2400);
    }, 340);
  };

  return (
    <div style={{ flex: 1, background: "#f4f7fb", color: "#0b172a", padding: "10px 14px", display: "flex", flexDirection: "column", fontFamily: SF_FONT }}>
      {/* Top Hub Tabs + Sync Button */}
      <div className="flex items-center justify-between" style={{ gap: 8 }}>
        <div className="flex items-center" style={{ gap: 4 }}>
          {(Object.keys(OMNI_HUBS) as OmniHubKey[]).map((key) => {
            const active = hub === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setHub(key)}
                style={{
                  padding: "4px 10px",
                  borderRadius: 8,
                  border: active ? "1px solid #0284c7" : "1px solid rgba(11,23,42,0.1)",
                  background: active ? "#0b172a" : "#ffffff",
                  color: active ? "#ffffff" : "#475569",
                  fontSize: 8.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {key}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={triggerSync}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "5.5px 10px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            background: syncState === "done" ? "#15803d" : "#0284c7",
            color: "#fff",
            fontSize: 8.2,
            fontWeight: 700,
            boxShadow: "0 5px 14px rgba(2,132,199,0.25)",
          }}
        >
          <RefreshCw size={10} className={syncState === "syncing" ? "animate-spin" : undefined} />
          <span>
            {syncState === "syncing"
              ? "Đang đồng bộ…"
              : syncState === "done"
                ? `Đã đồng bộ · ${lastSyncMs}ms ✓`
                : "Đồng bộ kho (<500ms)"}
          </span>
        </button>
      </div>

      {/* Regional Metrics */}
      <div className="grid grid-cols-3" style={{ marginTop: 9, gap: 8 }}>
        <div style={{ padding: "7px 10px", borderRadius: 9, background: "#fff", border: "1px solid rgba(11,23,42,0.08)" }}>
          <div style={{ fontSize: 7.4, color: "#64748b" }}>Chi nhánh hoạt động</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 1 }}>{cur.branches}</div>
          <div style={{ fontSize: 7.2, color: "#0284c7", fontWeight: 600 }}>Khu vực {hub}</div>
        </div>
        <div style={{ padding: "7px 10px", borderRadius: 9, background: "#fff", border: "1px solid rgba(11,23,42,0.08)" }}>
          <div style={{ fontSize: 7.4, color: "#64748b" }}>Đơn hàng / ngày</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 1 }}>{cur.orders}</div>
          <div style={{ fontSize: 7.2, color: "#15803d", fontWeight: 600 }}>Event-driven K8s</div>
        </div>
        <div style={{ padding: "7px 10px", borderRadius: 9, background: "#fff", border: "1px solid rgba(11,23,42,0.08)" }}>
          <div style={{ fontSize: 7.4, color: "#64748b" }}>Độ phủ tồn kho</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 1 }}>{cur.fillRate}</div>
          <div style={{ fontSize: 7.2, color: "#0284c7", fontWeight: 600 }}>Trễ {lastSyncMs}ms</div>
        </div>
      </div>

      {/* Live Warehouse Stock Bars */}
      <div
        style={{
          marginTop: 9,
          flex: 1,
          padding: "8px 11px",
          borderRadius: 10,
          background: "#fff",
          border: "1px solid rgba(11,23,42,0.08)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div className="flex items-center justify-between" style={{ fontSize: 8.2, fontWeight: 700 }}>
          <span>Tồn kho thời gian thực · {hub}</span>
          <span style={{ fontSize: 7.4, color: "#0284c7", fontWeight: 600 }}>420+ chi nhánh toàn quốc</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 6 }}>
          {cur.bars.map((bar) => (
            <div key={bar.sku}>
              <div className="flex items-center justify-between" style={{ fontSize: 7.8, marginBottom: 2.5 }}>
                <span style={{ fontWeight: 600, color: "#1e293b" }}>{bar.sku}</span>
                <span style={{ fontWeight: 700, color: "#0284c7", fontVariantNumeric: "tabular-nums" }}>{bar.pct}%</span>
              </div>
              <div style={{ height: 6, borderRadius: 99, background: "#e2e8f0", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${bar.pct}%`,
                    borderRadius: 99,
                    background: "linear-gradient(90deg,#0284c7,#38bdf8)",
                    transition: "width 320ms cubic-bezier(0.22,1,0.36,1)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudioDisplayPC({
  activeCategory,
  activeProjectId,
  className,
}: DeviceProps) {
  const { config } = useSiteConfig();
  const [activeApp, setActiveApp] = useState<"ledgerx" | "omnierp">("ledgerx");
  const [xrayActive, setXrayActive] = useState(false);

  const allProjects: ShowcaseProject[] =
    config.showcaseProjects && config.showcaseProjects.length > 0
      ? config.showcaseProjects
      : SHOWCASE_PROJECTS;
  const desktopProjects = allProjects.filter((p) => p.band === "desktop");

  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  // Sync automatically when hovering Band 3 cards or switching category filter
  useEffect(() => {
    if (activeProjectId === "omnierp-portal") {
      setActiveApp("omnierp");
    } else if (activeProjectId === "ledgerx-web") {
      setActiveApp("ledgerx");
    } else if (!activeProjectId && activeCategory === "SaaS") {
      setActiveApp("omnierp");
    } else if (!activeProjectId && activeCategory === "FinTech") {
      setActiveApp("ledgerx");
    }
  }, [activeCategory, activeProjectId]);

  // Subtle 120Hz __phdFrameSubs scroll-linked 3D arrival tilt, settling cleanly to rotateY(3deg) when centered
  useEffect(() => {
    let curRY = 3;
    let curRX = 0;
    let lastKey = "";

    const step = () => {
      const root = rootRef.current;
      const tilt = tiltRef.current;
      if (!root || !tilt) return;
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (r.bottom < -120 || r.top > vh + 120) return;
      const center = r.top + r.height * 0.5;
      const rawNorm = (center - vh * 0.52) / Math.max(1, vh * 0.62);
      const norm = rawNorm < -1 ? -1 : rawNorm > 1 ? 1 : rawNorm;
      const targetRY = 3 - norm * 8.5;
      const targetRX = norm * 4.8;
      curRY += (targetRY - curRY) * 0.14;
      curRX += (targetRX - curRX) * 0.14;
      const key = `${curRY.toFixed(2)}|${curRX.toFixed(2)}`;
      if (key === lastKey) return;
      lastKey = key;
      tilt.style.transform = `perspective(1800px) rotateX(${curRX.toFixed(2)}deg) rotateY(${curRY.toFixed(2)}deg)`;
    };

    let attached = false;
    let waitRaf = 0;
    const attach = () => {
      if (window.__phdFrameSubs) {
        window.__phdFrameSubs.add(step);
        attached = true;
        return;
      }
      waitRaf = window.requestAnimationFrame(attach);
    };
    attach();
    step();

    return () => {
      window.cancelAnimationFrame(waitRaf);
      if (attached) window.__phdFrameSubs?.delete(step);
    };
  }, []);

  const { codeRef, lensRef, handlers } = useXray(176, xrayActive);
  const resolvedPcProject =
    (activeProjectId
      ? desktopProjects.find((p) => p.id === activeProjectId)
      : undefined) ??
    desktopProjects.find(
      (p) =>
        p.id === (activeApp === "omnierp" ? "omnierp-portal" : "ledgerx-web"),
    ) ??
    desktopProjects[activeApp === "omnierp" ? 1 : 0] ??
    desktopProjects[0];
  const useCustomPcMedia = hasCustomDeviceMedia(resolvedPcProject);
  const snippet = resolvedPcProject?.xrayCode ?? PC_CODE[activeApp];
  const fade = useSceneFade(`pc:${resolvedPcProject?.id ?? activeApp}`);

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d" }}
      data-device="studio-display-pc"
    >
      <div
        ref={tiltRef}
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: "perspective(1800px) rotateX(0deg) rotateY(3deg)",
        }}
      >
        <ScaledStage refW={PC_W} refH={PC_H}>
          {/* Soft ambient floating shadow beneath the stand foot (bare over sky!) */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: "50%",
              bottom: 0,
              width: 248,
              height: 18,
              marginLeft: -124,
              borderRadius: "50%",
              background: "radial-gradient(ellipse at center, rgba(7,18,38,0.34) 0%, rgba(7,18,38,0.14) 55%, rgba(7,18,38,0) 78%)",
              transform: "translateZ(-10px)",
              pointerEvents: "none",
            }}
          />

          {/* ── CNC Machined Aluminum Stand (Neck with oval cable cutout + L-Foot) ── */}
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: "50%",
              top: PC_HEAD_H - 4,
              width: 204,
              height: PC_H - PC_HEAD_H + 2,
              marginLeft: -102,
              transform: "translateZ(-4px)",
            }}
          >
            <svg
              width="204"
              height="96"
              viewBox="0 0 204 96"
              fill="none"
              style={{ display: "block", overflow: "visible" }}
            >
              <defs>
                <linearGradient id="pc-neck-alu" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9aa3b0" />
                  <stop offset="18%" stopColor="#e5eaf0" />
                  <stop offset="50%" stopColor="#cfd6df" />
                  <stop offset="82%" stopColor="#eaedf2" />
                  <stop offset="100%" stopColor="#8d96a4" />
                </linearGradient>
                <linearGradient id="pc-neck-shade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(10,16,28,0.42)" />
                  <stop offset="28%" stopColor="rgba(10,16,28,0.06)" />
                  <stop offset="85%" stopColor="rgba(255,255,255,0.14)" />
                  <stop offset="100%" stopColor="rgba(15,23,42,0.18)" />
                </linearGradient>
                <linearGradient id="pc-foot-alu" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#959eab" />
                  <stop offset="20%" stopColor="#eef2f6" />
                  <stop offset="50%" stopColor="#d7dde6" />
                  <stop offset="80%" stopColor="#f2f5f8" />
                  <stop offset="100%" stopColor="#8e97a5" />
                </linearGradient>
              </defs>

              {/* Tapered brushed aluminum neck with true transparent oval cable cutout */}
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M52 0 H152 L159 80 H45 L52 0 Z M102 25 C95.5 25 91 30 91 37 V49 C91 56 95.5 61 102 61 C108.5 61 113 56 113 49 V37 C113 30 108.5 25 102 25 Z"
                fill="url(#pc-neck-alu)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M52 0 H152 L159 80 H45 L52 0 Z M102 25 C95.5 25 91 30 91 37 V49 C91 56 95.5 61 102 61 C108.5 61 113 56 113 49 V37 C113 30 108.5 25 102 25 Z"
                fill="url(#pc-neck-shade)"
              />
              {/* Inner machined bevel of the oval cable cutout */}
              <rect
                x="91"
                y="25"
                width="22"
                height="36"
                rx="11"
                stroke="rgba(15,23,42,0.34)"
                strokeWidth="1.2"
              />

              {/* Angled machined L-Stand Foot */}
              <path
                d="M14 78 H190 L200 88 C201 89.2 200.2 91 198.5 91 H5.5 C3.8 91 3 89.2 4 88 L14 78 Z"
                fill="url(#pc-foot-alu)"
              />
              {/* Bright specular top lip + bottom contact edge */}
              <rect x="4" y="88.5" width="196" height="2.6" rx="1.3" fill="#6b7482" />
              <line x1="16" y1="79" x2="188" y2="79" stroke="rgba(255,255,255,0.72)" strokeWidth="1" />
            </svg>
          </div>

          {/* ── Monitor Display Head (Bare floating shadow + 3D CNC Silver/Titanium Aluminum Chassis) ── */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: 10,
              top: 10,
              width: PC_W - 20,
              height: PC_HEAD_H - 16,
              borderRadius: 14,
              transform: "translateZ(-9px)",
              boxShadow:
                "0 36px 56px -18px rgba(7,18,38,0.4), 0 14px 24px -10px rgba(7,18,38,0.24)",
              pointerEvents: "none",
            }}
          />

          {/* Subtle extruded machined aluminum back thickness */}
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className="pointer-events-none"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: PC_W,
                height: PC_HEAD_H,
                borderRadius: 14,
                background: i % 2 ? "#aeb6c2" : "#cfd5de",
                transform: `translateZ(${-(i + 1)}px)`,
                pointerEvents: "none",
              }}
            />
          ))}

          {/* Front CNC brushed aluminum 1.8mm outer rim */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: PC_W,
              height: PC_HEAD_H,
              borderRadius: 14,
              background:
                "linear-gradient(142deg,#f5f7fa 0%,#c4cbd4 16%,#edf0f4 35%,#9ca5b2 54%,#dfe4eb 76%,#8d96a3 100%)",
              transform: "translateZ(1px)",
              boxShadow:
                "inset 0 1.2px 0 rgba(255,255,255,0.9), inset 0 -1px 1.5px rgba(15,23,42,0.35), 0 0 0 0.7px rgba(15,23,42,0.28)",
            }}
          >
            {/* Slim matte-black glass bezel */}
            <div
              className="pointer-events-none"
              style={{
                position: "absolute",
                inset: 2,
                borderRadius: 12,
                background: "linear-gradient(160deg,#1a1c21 0%,#050608 48%,#111318 100%)",
                boxShadow: "inset 0 0 0 0.7px rgba(255,255,255,0.1)",
              }}
            />

            {/* Centered 12MP Center Stage webcam lens + micro emerald status LED */}
            <span
              className="pointer-events-none absolute flex items-center"
              style={{ left: "50%", top: 3.5, transform: "translateX(-50%)", gap: 5, zIndex: 12 }}
            >
              <span
                style={{
                  width: 5.5,
                  height: 5.5,
                  borderRadius: 3,
                  background: "radial-gradient(circle at 35% 30%, #9fb8ff 0%, #3d45b8 34%, #0b0c22 76%)",
                  boxShadow: "0 0 0 0.6px rgba(255,255,255,0.12)",
                }}
              />
              <span
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: 2,
                  background: "#34d399",
                  boxShadow: "0 0 6px #34d399",
                }}
              />
            </span>

            {/* 5K Retina Active Display Area */}
            <div
              style={{
                position: "absolute",
                left: PC_BEZEL,
                top: PC_BEZEL,
                width: PC_W - PC_BEZEL * 2,
                height: PC_HEAD_H - PC_BEZEL * 2,
                borderRadius: 6,
                overflow: "hidden",
                background:
                  "radial-gradient(ellipse 85% 70% at 20% 15%, #193866 0%, #0b1933 52%, #071020 100%)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Translucent macOS Menu Bar */}
              <div
                className="pointer-events-none flex items-center justify-between"
                style={{
                  height: 20,
                  padding: "0 10px",
                  background: "rgba(9,15,28,0.72)",
                  backdropFilter: "blur(10px)",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  fontSize: 8.2,
                  color: "#e2e8f0",
                  fontFamily: SF_FONT,
                  zIndex: 14,
                }}
              >
                <div className="flex items-center" style={{ gap: 10 }}>
                  <span style={{ fontWeight: 800, color: "#fff" }}> PHD Studio</span>
                  <span style={{ opacity: 0.78 }}>File</span>
                  <span style={{ opacity: 0.78 }}>Edit</span>
                  <span style={{ opacity: 0.78 }}>View</span>
                  <span style={{ color: "#7dd3fc", fontWeight: 600 }}>Production</span>
                </div>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <span className="inline-flex items-center" style={{ gap: 4, color: "#6ee7b7", fontSize: 7.6, fontWeight: 600 }}>
                    <span style={{ width: 5, height: 5, borderRadius: 3, background: "#34d399" }} />
                    Live 99.98%
                  </span>
                  <Wifi size={9.5} />
                  <span style={{ fontWeight: 600 }}>9:41</span>
                </div>
              </div>

              {/* Floating Enterprise Browser / App Window */}
              <div
                style={{
                  position: "relative",
                  flex: 1,
                  margin: "7px 12px 44px",
                  borderRadius: 9,
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.14)",
                  boxShadow: "0 18px 36px rgba(2,6,23,0.52)",
                  display: "flex",
                  flexDirection: "column",
                  background: activeApp === "ledgerx" ? "#080f1d" : "#f4f7fb",
                }}
              >
                {/* Window Toolbar with Traffic Lights + Address Bar + `[ Trực tiếp | Soi Code ]` */}
                <div
                  className="flex items-center justify-between"
                  style={{
                    height: 26,
                    padding: "0 9px",
                    background: activeApp === "ledgerx" ? "#0f172a" : "#e9eef5",
                    borderBottom: `1px solid ${activeApp === "ledgerx" ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"}`,
                    zIndex: 15,
                  }}
                >
                  <div className="flex items-center" style={{ gap: 5 }}>
                    <span style={{ width: 7.5, height: 7.5, borderRadius: 4, background: "#ff5f57" }} />
                    <span style={{ width: 7.5, height: 7.5, borderRadius: 4, background: "#febc2e" }} />
                    <span style={{ width: 7.5, height: 7.5, borderRadius: 4, background: "#28c840" }} />
                  </div>

                  <div
                    className="pointer-events-none flex items-center"
                    style={{
                      gap: 4,
                      padding: "2px 14px",
                      borderRadius: 6,
                      background: activeApp === "ledgerx" ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.06)",
                      fontSize: 8.2,
                      fontWeight: 500,
                      color: activeApp === "ledgerx" ? "#cbd5e1" : "#334155",
                      fontFamily: SF_FONT,
                    }}
                  >
                    <Lock size={7.5} />
                    <span>
                      {resolvedPcProject?.domain ??
                        (activeApp === "ledgerx"
                          ? "portal.ledgerx.vn"
                          : "erp.omniretail.vn")}
                    </span>
                  </div>

                  <ModeTogglePill
                    xrayActive={xrayActive}
                    onToggle={setXrayActive}
                    dark={activeApp === "ledgerx"}
                    compact
                  />
                </div>

                {/* Window Content Body */}
                <div className="relative flex flex-1" style={{ overflow: "hidden" }}>
                  <div ref={fade} className="flex flex-1">
                    {useCustomPcMedia && resolvedPcProject ? (
                      <DeviceMediaViewer
                        project={resolvedPcProject}
                        variant="pc"
                      />
                    ) : activeApp === "ledgerx" ? (
                      <PcLedgerApp />
                    ) : (
                      <PcOmniErpApp />
                    )}
                  </div>

                  {/* X-ray Code Layer inside Monitor Window */}
                  <div
                    ref={codeRef}
                    className="pointer-events-none absolute inset-0"
                    style={{ visibility: "hidden", zIndex: 8 }}
                  >
                    <CodePane snippet={snippet} fontSize={9.4} lineHeight={13} pad={16} topInset={8} />
                  </div>

                  {/* Optical Lens Ring */}
                  <div
                    ref={lensRef}
                    className="pointer-events-none absolute left-0 top-0 rounded-full"
                    style={{
                      visibility: "hidden",
                      zIndex: 9,
                      border: "1px solid rgba(125,211,252,0.45)",
                      boxShadow: "0 0 20px rgba(56,189,248,0.2)",
                    }}
                  />

                  {/* X-ray Pointer Capture (only active when Soi Code is enabled) */}
                  {xrayActive && (
                    <div
                      className="absolute inset-0"
                      style={{ zIndex: 12, cursor: "crosshair" }}
                      {...handlers}
                      aria-label="Studio Display PC — di chuột để soi mã nguồn"
                      role="img"
                    />
                  )}
                </div>
              </div>

              {/* Bottom Floating macOS Glass Dock (App Switcher) */}
              <div
                className="pointer-events-auto absolute bottom-1.5 left-1/2 -translate-x-1/2"
                style={{
                  zIndex: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "4px 10px",
                  borderRadius: 13,
                  background: "rgba(15,23,42,0.68)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  backdropFilter: "blur(14px)",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
                  fontFamily: SF_FONT,
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveApp("ledgerx")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "3.5px 9px",
                    borderRadius: 9,
                    border: activeApp === "ledgerx" ? "1px solid rgba(56,189,248,0.55)" : "1px solid transparent",
                    background: activeApp === "ledgerx" ? "rgba(37,99,235,0.34)" : "rgba(255,255,255,0.06)",
                    color: "#fff",
                    fontSize: 8.4,
                    fontWeight: 600,
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 5,
                      background: "linear-gradient(135deg,#2563eb,#38bdf8)",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 8,
                      fontWeight: 800,
                    }}
                  >
                    L
                  </span>
                  <span>LedgerX Banking</span>
                  {activeApp === "ledgerx" && (
                    <span
                      style={{
                        position: "absolute",
                        bottom: -3,
                        left: "50%",
                        width: 4,
                        height: 4,
                        marginLeft: -2,
                        borderRadius: 2,
                        background: "#38bdf8",
                      }}
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveApp("omnierp")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "3.5px 9px",
                    borderRadius: 9,
                    border: activeApp === "omnierp" ? "1px solid rgba(56,189,248,0.55)" : "1px solid transparent",
                    background: activeApp === "omnierp" ? "rgba(2,132,199,0.34)" : "rgba(255,255,255,0.06)",
                    color: "#fff",
                    fontSize: 8.4,
                    fontWeight: 600,
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 5,
                      background: "linear-gradient(135deg,#0284c7,#14b8a6)",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 8,
                      fontWeight: 800,
                    }}
                  >
                    O
                  </span>
                  <span>OmniERP Retail</span>
                  {activeApp === "omnierp" && (
                    <span
                      style={{
                        position: "absolute",
                        bottom: -3,
                        left: "50%",
                        width: 4,
                        height: 4,
                        marginLeft: -2,
                        borderRadius: 2,
                        background: "#38bdf8",
                      }}
                    />
                  )}
                </button>
              </div>

              {/* Subtle anti-reflective glass diagonal sheen */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  zIndex: 13,
                  background:
                    "linear-gradient(118deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 22%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.035) 100%)",
                }}
              />
            </div>
          </div>
        </ScaledStage>
      </div>
    </div>
  );
}
