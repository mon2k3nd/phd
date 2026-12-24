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
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  CreditCard,
  FileSearch,
  FileText,
  Hand,
  Heart,
  LayoutGrid,
  Lock,
  MessageSquare,
  RefreshCw,
  Repeat,
  Rocket,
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
import { DeviceMediaViewer } from "@/components/home/DeviceMediaViewer";
import {
  SHOWCASE_PROJECTS,
  hasCustomDeviceMedia,
  type ShowcaseProject,
} from "@/data/showcase-projects";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { ContactTabletForm } from "@/components/home/ContactTabletForm";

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

export type DeviceScene = "fulook" | "jotlook" | "stayhub" | "staynews" | "ledgerx" | "pulse" | "mind";

const PROJECT_SCENE: Record<string, DeviceScene> = {
  "fulook-app": "fulook",
  "jotlook-app": "jotlook",
  "stayhub-app": "stayhub",
  "staynews-app": "staynews",
  "pulse-saas": "pulse",
  "ledgerx-web": "ledgerx",
  "documind-ai": "mind",
  "omnierp-portal": "pulse",
};

const CATEGORY_SCENE: Record<string, DeviceScene> = {
  SaaS: "pulse",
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
  mode?: "hero" | "work" | "contact";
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
      i.style.transform = `translate(${Math.round((w - refW * k) / 2)}px, ${Math.round((h - refH * k) / 2)}px) scale(${k.toFixed(5)})`;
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
  const bg = dark ? "rgba(8,14,26,0.92)" : "rgba(255,255,255,0.94)";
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
    val key = ks.getKey("demo_keystore_alias", null)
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
  jotlook: {
    file: "memory_access_policy.dart",
    lang: "ts",
    badge: "Flutter · Offline Vault",
    code: `class ShareRedactionOptions {
  const ShareRedactionOptions({
    this.includeDate = true,
    this.includeCaption = true,
    this.includeLocation = false,
    this.includeHexColor = true,
    this.includeSubjectName = false,
    this.includeAudio = false,
  });

  // Strips GPS, EXIF & names by default
  final bool includeLocation;
  final bool includeSubjectName;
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
  stayhub: {
    file: "room_billing_provider.dart",
    lang: "ts",
    badge: "Flutter · Riverpod",
    code: `@riverpod
class RoomBilling extends _$RoomBilling {
  @override
  Future<BillingSummary> build(String branchId) async {
    return ref.watch(billingRepoProvider).fetch(branchId);
  }

  Future<void> exportPdf(String invoiceId) async {
    await ref.read(pdfServiceProvider).generate(invoiceId);
  }
}`,
  },
  staynews: {
    file: "stayreels_feed.dart",
    lang: "ts",
    badge: "Flutter · Liquid Glass",
    code: `class StayReelsFeed extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reels = ref.watch(communityReelsProvider);
    return PageView.builder(
      scrollDirection: Axis.vertical,
      itemCount: reels.length,
      itemBuilder: (_, i) => ReelPlayerCard(reel: reels[i]),
    );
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
  jotlook: {
    file: "memory_dna_engine.dart",
    lang: "ts",
    badge: "Flutter · Memory DNA",
    code: `class MemoryDnaEngine {
  static String backupCipherSuite() => 'AES-GCM-256 (.jlbak)';

  static bool canOpenCapsule(DateTime unlockAtUtc, DateTime nowUtc) {
    return !nowUtc.isBefore(unlockAtUtc);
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
  stayhub: {
    file: "stayhub_dashboard.dart",
    lang: "ts",
    badge: "Flutter · Riverpod",
    code: `final occupancyProvider = StreamProvider.autoDispose((ref) {
  return ref.watch(branchSocketProvider).occupancyStream();
});`,
  },
  staynews: {
    file: "marketplace_feed.dart",
    lang: "ts",
    badge: "Flutter · Community",
    code: `final nearbyListingsProvider = FutureProvider.family((ref, String ward) {
  return ref.watch(marketRepoProvider).listByWard(ward);
});`,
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
const SCREEN_INSET = 5.8;
const PSCREEN_W = PHONE_W - SCREEN_INSET * 2; // 208.4
const PSCREEN_H = PHONE_H - SCREEN_INSET * 2; // 438.4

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
        background: dark ? "rgba(12,17,28,0.96)" : "rgba(252,250,246,0.97)",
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

/* ── 1. PhoneStayHub (Quản lý nhà trọ Liquid Glass) ── */
function PhoneStayHub({ topOffset }: { topOffset: number }) {
  return (
    <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,#f0f7ff 0%,#ffffff 55%,#e0f2fe 100%)", fontFamily: SF_FONT, color: "#0B172A" }}>
      <PhoneStatusBar light={false} />
      <div style={{ padding: `${topOffset + 6}px 14px 20px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="flex items-center justify-between">
          <div>
            <div style={{ fontSize: 8.5, color: "#0284C7", fontWeight: 700, letterSpacing: 0.6 }}>STAYHUB · LIQUID GLASS</div>
            <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 1 }}>Quản lý nhà trọ</div>
          </div>
          <span style={{ fontSize: 8.5, fontWeight: 700, background: "#0284C7", color: "#fff", padding: "3px 8px", borderRadius: 99 }}>48/50 phòng</span>
        </div>
        <div style={{ borderRadius: 14, padding: "12px", background: "linear-gradient(135deg,#0B172A 0%,#13294B 100%)", color: "#fff", boxShadow: "0 10px 24px rgba(11,23,42,0.18)" }}>
          <div style={{ fontSize: 8, color: "#7DD3FC", fontWeight: 600 }}>DOANH THU THÁNG</div>
          <div style={{ fontSize: 17, fontWeight: 800, marginTop: 3 }}>184.500.000đ</div>
          <div style={{ fontSize: 8, color: "#6EE7B7", marginTop: 4 }}>Đã thu 96% · Xuất hóa đơn PDF</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[{ t: "Chốt điện nước", v: "128 phòng" }, { t: "Quét CCCD OCR", v: "Hợp đồng số" }, { t: "Bản đồ phòng", v: "3 chi nhánh" }, { t: "Phiếu sự cố", v: "2 đang xử lý" }].map((c) => (
            <div key={c.t} style={{ borderRadius: 11, padding: "9px", background: "rgba(255,255,255,0.92)", border: "1px solid rgba(11,23,42,0.08)" }}>
              <div style={{ fontSize: 8.2, color: "#64748B", fontWeight: 600 }}>{c.t}</div>
              <div style={{ fontSize: 9.8, fontWeight: 700, marginTop: 3, color: "#0B172A" }}>{c.v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── 2. PhoneStayNews (Mạng xã hội cư dân & StayReels) ── */
function PhoneStayNews({ topOffset }: { topOffset: number }) {
  return (
    <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,#081226 0%,#0E1D3B 55%,#060C18 100%)", fontFamily: SF_FONT, color: "#F8FAFC" }}>
      <PhoneStatusBar light />
      <div style={{ padding: `${topOffset + 6}px 14px 20px`, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="flex items-center justify-between">
          <div>
            <div style={{ fontSize: 8.5, color: "#38BDF8", fontWeight: 700, letterSpacing: 0.6 }}>STAYNEWS · CƯ DÂN</div>
            <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 1 }}>StayReels &amp; Chợ Pass</div>
          </div>
          <span style={{ fontSize: 8.5, fontWeight: 700, background: "rgba(56,189,248,0.18)", color: "#7DD3FC", padding: "3px 8px", borderRadius: 99 }}>Live</span>
        </div>
        <div style={{ flex: 1, borderRadius: 14, padding: "12px", background: "linear-gradient(155deg,#1E3A5F 0%,#0F172A 100%)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <span style={{ fontSize: 8, color: "#7DD3FC", fontWeight: 700 }}>STAYREELS · KHU VỰC Q.1</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3 }}>Review khu trọ &amp; đời sống cư dân 60fps</div>
            <div style={{ fontSize: 8.5, color: "#94A3B8", marginTop: 4 }}>Chợ Pass đồ nội bộ · Chat trực tiếp</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div style={{ borderRadius: 11, padding: "9px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ fontSize: 8.2, color: "#94A3B8" }}>Bảng tin</div>
            <div style={{ fontSize: 9.8, fontWeight: 700, marginTop: 2 }}>Cộng đồng khu vực</div>
          </div>
          <div style={{ borderRadius: 11, padding: "9px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ fontSize: 8.2, color: "#94A3B8" }}>Pass đồ</div>
            <div style={{ fontSize: 9.8, fontWeight: 700, marginTop: 2 }}>Trao đổi cư dân</div>
          </div>
        </div>
      </div>
    </div>
  );
}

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

function PhoneContactApp({ contactStageTitle }: { contactStageTitle?: string }) {
  const [scope, setScope] = useState<(typeof CONTACT_SCOPES)[number]>("Web / SaaS");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const stageLabel = contactStageTitle || "01 · Tiếp nhận & Phân tích";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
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

      <div
        style={{
          padding: "38px 11px 14px",
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* App Header */}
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
              }}
            >
              PHD
            </span>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.15 }}>PHD Developer</div>
              <div style={{ fontSize: 7.2, color: "#94a3b8" }}>Kết nối trực tiếp</div>
            </div>
          </div>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              background: "#34d399",
              boxShadow: "0 0 8px #34d399",
            }}
          />
        </div>

        {/* Live Synced 7-Step Progress Widget */}
        <div
          style={{
            marginTop: 10,
            padding: "10px 10px 9px",
            borderRadius: 14,
            background: "linear-gradient(145deg, rgba(56,189,248,0.16), rgba(15,23,42,0.55))",
            border: "1px solid rgba(125,211,252,0.28)",
          }}
        >
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 7, color: "#7dd3fc", fontWeight: 700, letterSpacing: 0.4 }}>
              TIẾN TRÌNH DỰ ÁN
            </span>
            <span style={{ fontSize: 7.2, color: "#cbd5e1", fontFamily: "var(--font-mono), monospace" }}>
              {(stageLabel.match(/\d{2}/) || ["01"])[0]}/07
            </span>
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#fff", marginTop: 4 }}>
            {stageLabel}
          </div>
          <div className="flex items-center" style={{ marginTop: 7, gap: 3 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => {
              const cur = Number((stageLabel.match(/\d{2}/) || ["01"])[0]) || 1;
              const filled = n <= cur;
              return (
                <span
                  key={n}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 99,
                    background: filled ? "#38bdf8" : "rgba(255,255,255,0.14)",
                    transition: "background 260ms ease",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Minimalist Quick Brief */}
        <div
          style={{
            marginTop: 9,
            flex: 1,
            padding: "10px",
            borderRadius: 14,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.10)",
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
              <CheckCircle2 size={22} color="#34d399" />
              <div style={{ fontSize: 9.5, fontWeight: 700, color: "#ecfdf5" }}>
                Đã ghi nhận yêu cầu ✓
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setNote("");
                }}
                style={{
                  marginTop: 4,
                  padding: "5px 12px",
                  borderRadius: 99,
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "rgba(255,255,255,0.08)",
                  color: "#e2e8f0",
                  fontSize: 7.8,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Gửi tin khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div className="flex" style={{ gap: 4 }}>
                {CONTACT_SCOPES.map((sc) => {
                  const active = scope === sc;
                  return (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setScope(sc)}
                      style={{
                        flex: 1,
                        padding: "5px 2px",
                        borderRadius: 8,
                        border: active ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.10)",
                        background: active ? "rgba(2,132,199,0.34)" : "transparent",
                        color: active ? "#fff" : "#94a3b8",
                        fontSize: 7,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {sc}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhu cầu & SĐT của bạn…"
                aria-label="Mô tả nhanh yêu cầu dự án"
                style={{
                  marginTop: 8,
                  width: "100%",
                  height: 30,
                  borderRadius: 9,
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "rgba(6,13,26,0.65)",
                  padding: "0 9px",
                  color: "#fff",
                  fontSize: 8,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />

              <button
                type="submit"
                style={{
                  marginTop: "auto",
                  height: 32,
                  width: "100%",
                  borderRadius: 11,
                  border: "none",
                  background: "linear-gradient(135deg,#0284c7,#38bdf8)",
                  color: "#fff",
                  fontSize: 8.8,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <Send size={9.5} />
                <span>Gửi yêu cầu</span>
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
            background: "rgba(9,13,20,0.82)",
            borderRadius: 8,
            padding: "7px 8px",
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

function PhoneJotlook({ topOffset }: { topOffset: number }) {
  const [spaceIdx, setSpaceIdx] = useState(0);
  const [bubbleCount, setBubbleCount] = useState(3);
  const [recordingSound, setRecordingSound] = useState(false);

  const spaces = [
    {
      name: "Góc Lặng",
      tag: "Nhật ký ảnh · 4.5s",
      prompt: "Tiếng mưa hiên nhà buổi chiều...",
      accent: "#FF2D22",
      capsule: "Mở sau 12 tháng",
    },
    {
      name: "Bé Sóc",
      tag: "1 tuổi 2 tháng · Sức khỏe",
      prompt: "Nụ cười đầu tiên bên cửa sổ",
      accent: "#0284C7",
      capsule: "Mốc 5 tuổi · PDF",
    },
    {
      name: "Đà Lạt",
      tag: "#04 · Xê dịch offline",
      prompt: "Hoàng hôn đồi thông 17:45",
      accent: "#D97706",
      capsule: "Route Replay · Bản đồ",
    },
  ];
  const cur = spaces[spaceIdx] ?? spaces[0]!;

  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          "linear-gradient(180deg, #F6F7F9 0%, #FFFFFF 55%, #EEF2F7 100%)",
        fontFamily: SF_FONT,
        color: "#08090D",
      }}
    >
      <PhoneStatusBar light={false} />
      <div
        style={{
          padding: `${topOffset + 6}px 14px 18px`,
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#FF2D22",
                display: "inline-block",
              }}
            />
            <span style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: -0.3 }}>
              Jotlook
            </span>
          </div>
          <span
            style={{
              fontSize: 8,
              fontWeight: 700,
              background: "#08090D",
              color: "#fff",
              padding: "2.5px 7px",
              borderRadius: 99,
            }}
          >
            AES-256 · Offline
          </span>
        </div>

        {/* Space switcher */}
        <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
          {spaces.map((s, idx) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setSpaceIdx(idx)}
              style={{
                flex: 1,
                fontSize: 8.5,
                fontWeight: 700,
                padding: "4px 4px",
                borderRadius: 8,
                border:
                  spaceIdx === idx
                    ? "1px solid #08090D"
                    : "1px solid rgba(8,9,13,0.1)",
                background: spaceIdx === idx ? "#08090D" : "#FFFFFF",
                color: spaceIdx === idx ? "#FFFFFF" : "#475569",
                cursor: "pointer",
              }}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Organic Droplet Camera Viewfinder */}
        <div className="my-auto flex flex-col items-center gap-2 py-2">
          <div className="flex items-center gap-1.5" style={{ fontSize: 8.5, color: "#64748B" }}>
            <span>{bubbleCount} bong bóng ký ức</span>
            <span>·</span>
            <span style={{ color: cur.accent, fontWeight: 700 }}>{cur.tag}</span>
          </div>

          <div
            style={{
              width: 128,
              height: 128,
              borderRadius: "44% 56% 51% 49% / 47% 43% 57% 53%",
              background:
                "linear-gradient(155deg, #38BDF8 0%, #FBBF24 52%, #FB7185 88%, #1E293B 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "0 14px 28px -10px rgba(8,9,13,0.28)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-full w-full">
              <circle cx="82" cy="34" r="14" fill="#FEF08A" fillOpacity="0.92" />
              <path d="M0 84 Q34 58 64 72 T120 68 L120 120 L0 120 Z" fill="#0F172A" fillOpacity="0.56" />
              <path d="M0 96 Q44 82 88 92 T120 88 L120 120 L0 120 Z" fill="#08090D" fillOpacity="0.86" />
            </svg>
            <span
              style={{
                position: "absolute",
                bottom: 9,
                background: "rgba(8,9,13,0.68)",
                color: "#fff",
                fontSize: 8,
                fontWeight: 700,
                padding: "2px 7px",
                borderRadius: 99,
              }}
            >
              {recordingSound ? "● Đang thu 4.5s..." : "LIVE · 4.5s Âm thanh"}
            </span>
          </div>

          <div
            style={{
              width: "100%",
              background: "#FFFFFF",
              border: "1px solid rgba(8,9,13,0.08)",
              borderRadius: 12,
              padding: "7px 10px",
              boxShadow: "0 4px 12px rgba(8,9,13,0.04)",
            }}
          >
            <div style={{ fontSize: 9, fontWeight: 700, color: "#08090D" }}>
              {cur.prompt}
            </div>
            <div style={{ fontSize: 8, color: "#64748B", marginTop: 2 }}>
              Hộp Thời Gian: {cur.capsule}
            </div>
          </div>
        </div>

        {/* Shutter Bar */}
        <div className="flex items-center justify-between gap-2">
          <span style={{ fontSize: 8.5, color: "#64748B", fontWeight: 600 }}>
            5 mẫu Recap
          </span>
          <button
            type="button"
            aria-label="Chụp khoảnh khắc Jotlook"
            onClick={() => {
              setBubbleCount((c) => (c >= 5 ? 1 : c + 1));
              setRecordingSound(true);
              setTimeout(() => setRecordingSound(false), 900);
            }}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              border: "2.5px solid #08090D",
              background: recordingSound ? "#FF2D22" : "#FFFFFF",
              cursor: "pointer",
              transition: "background 150ms",
            }}
          />
          <span style={{ fontSize: 8.5, color: "#08090D", fontWeight: 700 }}>
            Nhật ký ↑
          </span>
        </div>
      </div>
    </div>
  );
}

function PhoneApp({ scene, topOffset }: { scene: DeviceScene; topOffset: number }) {
  switch (scene) {
    case "fulook":
      return <PhoneFulook topOffset={topOffset} />;
    case "jotlook":
      return <PhoneJotlook topOffset={topOffset} />;
    case "stayhub":
      return <PhoneStayHub topOffset={topOffset} />;
    case "staynews":
      return <PhoneStayNews topOffset={topOffset} />;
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

const LANDSCAPE_W = 680;
const LANDSCAPE_H = 334;
const LANDSCAPE_INSET = 8;

const PROCESS_CARDS = [
  { step: "01", short: "Phân tích", title: "Phân tích yêu cầu", output: "Tài liệu đặc tả SRS & danh sách tính năng", Icon: FileSearch },
  { step: "02", short: "Báo giá", title: "Kế hoạch & Báo giá", output: "Timeline triển khai & báo giá minh bạch", Icon: Calculator },
  { step: "03", short: "Thiết kế", title: "Thiết kế UI/UX", output: "Bản vẽ giao diện & kiến trúc hệ thống", Icon: Compass },
  { step: "04", short: "Phát triển", title: "Phát triển sản phẩm", output: "Các bản build hoàn chỉnh theo từng Sprint", Icon: Code2 },
  { step: "05", short: "Kiểm thử", title: "Kiểm thử & UAT", output: "Báo cáo QA & nghiệm thu thực tế", Icon: ShieldCheck },
  { step: "06", short: "Triển khai", title: "Triển khai & Bàn giao", output: "Hệ thống chạy Production & mã nguồn", Icon: Rocket },
  { step: "07", short: "Bảo trì", title: "Bảo trì & Nâng cấp", output: "Vận hành ổn định theo SLA dài hạn", Icon: RefreshCw },
] as const;

function PhoneLandscapeProcessFrame() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PROCESS_CARDS.length);
    }, 4800);
    return () => window.clearInterval(t);
  }, [paused]);

  const current = PROCESS_CARDS[activeIdx] ?? PROCESS_CARDS[0];

  const handleGoContact = () => {
    const el = document.getElementById("contact-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <ScaledStage refW={LANDSCAPE_W} refH={LANDSCAPE_H}>
      {/* Soft ambient shadow */}
      <span
        className="pointer-events-none"
        style={{
          position: "absolute",
          inset: 8,
          borderRadius: 40,
          boxShadow:
            "0 40px 64px -18px rgba(7,18,38,0.42), 0 16px 28px -10px rgba(7,18,38,0.24)",
        }}
      />

      {/* Titanium Landscape Frame */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 40,
          background: TITANIUM,
          boxShadow:
            "inset 0 0 0 1px rgba(255,255,255,0.46), inset 0 2px 1.5px rgba(255,255,255,0.82), inset 0 -2px 2.5px rgba(55,36,12,0.48), 0 0 0 0.7px rgba(55,40,20,0.58)",
        }}
      >
        {/* Dark PVD inner bezel */}
        <div
          className="pointer-events-none"
          style={{
            position: "absolute",
            inset: 3,
            borderRadius: 37.2,
            background: "linear-gradient(160deg,#443a2e 0%,#0b0a08 42%,#211c16 100%)",
          }}
        >
          <div style={{ position: "absolute", inset: 1.6, borderRadius: 35.6, background: "#000" }} />
        </div>

        {/* Landscape OLED Screen */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          style={{
            position: "absolute",
            left: LANDSCAPE_INSET,
            top: LANDSCAPE_INSET,
            width: LANDSCAPE_W - LANDSCAPE_INSET * 2,
            height: LANDSCAPE_H - LANDSCAPE_INSET * 2,
            borderRadius: 32,
            overflow: "hidden",
            background: "linear-gradient(180deg,#F8FBFF 0%,#EAF4FF 100%)",
            fontFamily: SF_FONT,
            color: "#0B172A",
          }}
        >
          {/* Left-side Dynamic Island */}
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              width: 17,
              height: 64,
              borderRadius: 99,
              background: "#050608",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
              zIndex: 20,
            }}
          />

          <div
            style={{
              height: "100%",
              padding: "18px 24px 16px 38px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            {/* Top Bar inside Landscape Phone */}
            <div className="flex items-center justify-between">
              <div className="flex items-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: -0.3 }}>
                  Quy trình hợp tác
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    fontFamily: "var(--font-mono), monospace",
                    color: "#0284C7",
                    background: "rgba(2,132,199,0.1)",
                    padding: "2px 8px",
                    borderRadius: 99,
                  }}
                >
                  {current.step}/07
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoContact}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "5px 12px",
                  borderRadius: 99,
                  border: "none",
                  background: "#0B172A",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <span>Liên hệ ngay</span>
                <ArrowUpRight size={11} />
              </button>
            </div>

            {/* Horizontal Wire + 7 Hanging Cards */}
            <div style={{ position: "relative", paddingTop: 4 }}>
              {/* Horizontal Wire */}
              <div
                aria-hidden="true"
                style={{
                  position: "relative",
                  height: 2,
                  width: "100%",
                  background:
                    "linear-gradient(90deg, rgba(11,23,42,0.12), rgba(11,23,42,0.5), rgba(11,23,42,0.12))",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: -2.5,
                    width: 6,
                    height: 6,
                    borderRadius: 99,
                    background: "#0B172A",
                    opacity: 0.5,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    right: 0,
                    top: -2.5,
                    width: 6,
                    height: 6,
                    borderRadius: 99,
                    background: "#0B172A",
                    opacity: 0.5,
                  }}
                />
              </div>

              {/* 7 Hanging Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  gap: 8,
                }}
              >
                {PROCESS_CARDS.map((card, idx) => {
                  const isActive = idx === activeIdx;
                  const Icon = card.Icon;
                  const restTilt = (idx % 2 === 0 ? -1 : 1) * 1.1;
                  return (
                    <div
                      key={card.step}
                      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
                    >
                      {/* Pin + Vertical String */}
                      <span
                        style={{
                          marginTop: -4,
                          width: 7,
                          height: 7,
                          borderRadius: 99,
                          background: isActive ? "#0284C7" : "#475569",
                          border: "1.5px solid #fff",
                          transition: "background 220ms ease",
                        }}
                      />
                      <span
                        style={{
                          width: 1.5,
                          height: isActive ? 18 : idx % 2 === 0 ? 12 : 15,
                          background: isActive ? "#0284C7" : "rgba(11,23,42,0.28)",
                          transition: "all 260ms ease",
                        }}
                      />

                      {/* Hanging Card */}
                      <button
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        onMouseEnter={() => setActiveIdx(idx)}
                        style={{
                          width: "100%",
                          padding: "10px 4px 11px",
                          borderRadius: 13,
                          border: isActive
                            ? "1px solid #0B172A"
                            : "1px solid rgba(11,23,42,0.1)",
                          background: isActive ? "#0B172A" : "rgba(255,255,255,0.92)",
                          color: isActive ? "#fff" : "#0B172A",
                          boxShadow: isActive
                            ? "0 12px 24px rgba(11,23,42,0.24)"
                            : "0 6px 14px rgba(12,24,48,0.08)",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 6,
                          cursor: "pointer",
                          transformOrigin: "top center",
                          transform: isActive
                            ? "rotate(0deg) translateY(-2px) scale(1.04)"
                            : `rotate(${restTilt}deg)`,
                          transition:
                            "transform 340ms cubic-bezier(0.22,1,0.36,1), background-color 220ms ease, box-shadow 220ms ease",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 8.5,
                            fontWeight: 700,
                            fontFamily: "var(--font-mono), monospace",
                            color: isActive ? "#38BDF8" : "#0284C7",
                          }}
                        >
                          {card.step}
                        </span>
                        <span
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 8,
                            background: isActive ? "rgba(255,255,255,0.12)" : "#EFF6FF",
                            color: isActive ? "#fff" : "#0284C7",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Icon size={13} />
                        </span>
                        <span style={{ fontSize: 9.8, fontWeight: 700, lineHeight: 1.15 }}>
                          {card.short}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom 1-line Deliverable Strip */}
            <div
              style={{
                borderRadius: 11,
                background: "rgba(255,255,255,0.88)",
                border: "1px solid rgba(11,23,42,0.08)",
                padding: "8px 12px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 10.5,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontWeight: 700,
                  color: "#0284C7",
                  flexShrink: 0,
                }}
              >
                {current.step} · {current.title}
              </span>
              <span style={{ color: "#CBD5E1" }}>—</span>
              <span style={{ color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {current.output}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ScaledStage>
  );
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
    ? allProjects.find((p) => p.id === activeProjectId && p.band === "mobile")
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
  const fallbackScene: DeviceScene = "fulook";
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

  const isLightScreen =
    !useCustomPhoneMedia &&
    mode !== "contact" &&
    (scene === "stayhub" || scene === "jotlook");
  const contentTopOffset = 42;

  if (mode === "contact") {
    return (
      <div
        className={className}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          transformStyle: "flat",
        }}
        data-device="iphone-18-pro-max"
        data-device-mode="contact"
      >
        <PhoneLandscapeProcessFrame />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        transformStyle: "flat",
      }}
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

          {/* Real iPhone micro earpiece speaker grille slit along top bezel seam */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: "50%",
              top: 2.3,
              width: 28,
              height: 1.5,
              marginLeft: -14,
              borderRadius: 1,
              background: "#0d0d10",
              boxShadow: "inset 0 0.5px 0 rgba(255,255,255,0.16)",
              zIndex: 5,
            }}
          />

          {/* Chamfered PVD inner titanium gasket + Ceramic Shield micro-bezel */}
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              inset: 2.4,
              borderRadius: 37.6,
              background: "linear-gradient(160deg,#443a2e 0%,#0b0a08 42%,#211c16 100%)",
              boxShadow: "inset 0 0 0 0.7px rgba(255,255,255,0.18), inset 0 0 3px rgba(0,0,0,0.92)",
              pointerEvents: "none",
            }}
          >
            <div className="pointer-events-none" style={{ position: "absolute", inset: 1.4, borderRadius: 36.2, background: "#000", pointerEvents: "none" }} />
          </div>

          {/* Super Retina XDR OLED screen (true concentric radius, crisp zIndex above bezel at any 3D angle) */}
          <div
            style={{
              position: "absolute",
              left: SCREEN_INSET,
              top: SCREEN_INSET,
              width: PSCREEN_W,
              height: PSCREEN_H,
              borderRadius: 34.2,
              overflow: "hidden",
              background: "#000",
              zIndex: 6,
              transform: "translateZ(0.6px)",
              transformStyle: "flat",
              isolation: "isolate",
            }}
          >
            {/* Precision Hardware Dynamic Island (TrueDepth IR + Sapphire Selfie Lens) */}
            <div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex items-center justify-between"
              style={{
                top: 6.5,
                width: 58,
                height: 16.5,
                padding: "0 5.5px",
                borderRadius: 99,
                background: "#050507",
                boxShadow: "inset 0 0 0 0.5px rgba(255,255,255,0.09), 0 1px 3px rgba(0,0,0,0.45)",
                zIndex: 12,
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 3,
                  background: "radial-gradient(circle at 40% 40%, #3a2347 0%, #140b1c 75%)",
                }}
              />
              <span
                style={{
                  width: 6.5,
                  height: 6.5,
                  borderRadius: 4,
                  background: "radial-gradient(circle at 35% 32%, #9eb8ff 0%, #313ea8 36%, #08091b 78%)",
                  boxShadow: "0 0 0 0.6px rgba(130,155,255,0.28)",
                }}
              />
            </div>
            {/* Display screen: pure display in hero/work (contact mode uses PhoneLandscapeProcessFrame) */}
            <div
              ref={fade}
              className="pointer-events-none absolute inset-0"
              style={{ zIndex: 2 }}
            >
              {useCustomPhoneMedia && resolvedPhoneProject ? (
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
              style={{ zIndex: 11, borderRadius: 34.2, boxShadow: "inset 0 0 0 0.6px rgba(255,255,255,0.12), inset 0 0 12px rgba(0,0,0,0.32)" }}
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
    ? allProjects.find((p) => p.id === activeProjectId && p.band === "tablet")
    : undefined;
  const defaultTablet = allProjects.find((p) => p.band === "tablet");

  const scene = resolveDeviceScene(activeCategory, byId?.id ?? null, "pulse");
  const resolvedTabletProject =
    mode === "work" ? byId ?? defaultTablet : byId;
  const useCustomTabletMedia = hasCustomDeviceMedia(resolvedTabletProject);
  const fade = useSceneFade(`${mode}:${resolvedTabletProject?.id ?? scene}`);
  const xrayEnabled = mode === "hero" || (mode === "work" && xrayActive);
  const { codeRef, lensRef, handlers } = useXray(172, xrayEnabled);
  const code = resolvedTabletProject?.xrayCode ?? TABLET_CODE[scene];

  const isLight = !useCustomTabletMedia && scene === "pulse";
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

          {/* M4 iPad Pro Top Magnetic Apple Pencil Pro Inductive Dock */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: "64%",
              top: -0.4,
              width: 82,
              height: 1.8,
              borderRadius: 2,
              background: "linear-gradient(90deg, rgba(64,68,78,0.65), rgba(88,92,104,0.85), rgba(64,68,78,0.65))",
              zIndex: 4,
            }}
          />

          {/* Landscape 4-sensor TrueDepth & Ultra Wide Center Stage Camera Array */}
          <span
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: "50%",
              top: 3.4,
              width: 44,
              height: 5.2,
              marginLeft: -22,
              borderRadius: 3,
              background: "rgba(14,15,19,0.94)",
              boxShadow: "0 0 0 0.6px rgba(255,255,255,0.06)",
              zIndex: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5.5,
            }}
          >
            <span style={{ width: 2.2, height: 2.2, borderRadius: 2, background: "#1b1c22" }} />
            <span style={{ width: 3.2, height: 3.2, borderRadius: 2, background: "#2a1b34" }} />
            <span
              style={{
                width: 4.8,
                height: 4.8,
                borderRadius: 3,
                background: "radial-gradient(circle at 35% 32%, #9eb8ff 0%, #3a3fb3 32%, #0b0b22 72%)",
                boxShadow: "0 0 0 0.6px rgba(140,160,255,0.28)",
              }}
            />
            <span style={{ width: 2.2, height: 2.2, borderRadius: 2, background: "#23192b" }} />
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
              zIndex: 6,
              transform: "translateZ(0.6px)",
              transformStyle: "flat",
              isolation: "isolate",
            }}
          >
            <div
              ref={fade}
              className={mode === "hero" ? "pointer-events-none absolute inset-0" : "pointer-events-auto absolute inset-0"}
              style={{ zIndex: 2 }}
            >
              {mode === "contact" ? (
                <ContactTabletForm inTablet />
              ) : useCustomTabletMedia && resolvedTabletProject ? (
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
    let cachedDocTop = 0;
    let cachedHeight = 0;

    const measure = () => {
      const root = rootRef.current;
      if (!root) return;
      const scrollY = window.__phdScroll?.y ?? window.scrollY;
      const r = root.getBoundingClientRect();
      cachedDocTop = r.top + scrollY;
      cachedHeight = r.height;
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (rootRef.current) ro.observe(rootRef.current);
    window.addEventListener("resize", measure, { passive: true });

    const step = () => {
      const tilt = tiltRef.current;
      if (!tilt || cachedHeight <= 0) return;
      const scrollY = window.__phdScroll?.y ?? window.scrollY;
      const rTop = cachedDocTop - scrollY;
      const rBottom = rTop + cachedHeight;
      const vh = window.innerHeight || 900;
      if (rBottom < -120 || rTop > vh + 120) return;
      const center = rTop + cachedHeight * 0.5;
      const rawNorm = (center - vh * 0.52) / Math.max(1, vh * 0.62);
      const norm = rawNorm < -1 ? -1 : rawNorm > 1 ? 1 : rawNorm;
      // Deadzone around viewport center keeps Studio Display 100% flat & razor-sharp when reading
      const absNorm = Math.abs(norm);
      const shaped = absNorm < 0.36 ? 0 : ((absNorm - 0.36) / 0.64) * Math.sign(norm);
      const targetRY = -shaped * 7.5;
      const targetRX = shaped * 4.2;
      curRY += (targetRY - curRY) * 0.18;
      curRX += (targetRX - curRX) * 0.18;
      const isFlat = Math.abs(curRY) < 0.08 && Math.abs(curRX) < 0.08;
      const key = isFlat ? "flat" : `${curRY.toFixed(2)}|${curRX.toFixed(2)}`;
      if (key === lastKey) return;
      lastKey = key;
      tilt.style.transformStyle = isFlat ? "flat" : "preserve-3d";
      tilt.style.transform = isFlat
        ? "none"
        : `perspective(1800px) rotateX(${curRX.toFixed(2)}deg) rotateY(${curRY.toFixed(2)}deg)`;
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
      ro.disconnect();
      window.removeEventListener("resize", measure);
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

              {/* Authentic Apple Studio Display CNC Tapered Blade Stand + Thin Flat Base Plate */}
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M54 0 H150 L156 84 H48 L54 0 Z M102 36 C95 36 90 41 90 48 C90 55 95 60 102 60 C109 60 114 55 114 48 C114 41 109 36 102 36 Z"
                fill="url(#pc-neck-alu)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M54 0 H150 L156 84 H48 L54 0 Z M102 36 C95 36 90 41 90 48 C90 55 95 60 102 60 C109 60 114 55 114 48 C114 41 109 36 102 36 Z"
                fill="url(#pc-neck-shade)"
              />
              {/* Precision circular cable grommet inner bevel + hinge joint hairline */}
              <circle
                cx="102"
                cy="48"
                r="12"
                stroke="rgba(15,23,42,0.34)"
                strokeWidth="1.2"
              />
              <line x1="51" y1="74" x2="153" y2="74" stroke="rgba(15,23,42,0.2)" strokeWidth="0.9" />

              {/* Ultra-thin precision-milled 4mm aluminum L-Base Plate */}
              <path
                d="M6 84 H198 L202 88.5 C202.5 89.6 201.8 91 200.2 91 H3.8 C2.2 91 1.5 89.6 2 88.5 L6 84 Z"
                fill="url(#pc-foot-alu)"
              />
              <rect x="2" y="89.4" width="200" height="2" rx="1" fill="#5e6775" />
              <line x1="7" y1="84.5" x2="197" y2="84.5" stroke="rgba(255,255,255,0.78)" strokeWidth="0.9" />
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
            {/* Slim edge-to-edge black glass bezel inside razor-thin aluminum outer chamfer */}
            <div
              className="pointer-events-none"
              style={{
                position: "absolute",
                inset: 1.4,
                borderRadius: 12.6,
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
                  background: "rgba(9,15,28,0.88)",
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
                  background: "rgba(15,23,42,0.88)",
                  border: "1px solid rgba(255,255,255,0.18)",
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
