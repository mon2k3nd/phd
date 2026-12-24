"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";

const subscribeNoop = () => () => {};
import { motion } from "motion/react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  User,
} from "lucide-react";
import { ArchitecturalMark } from "@/components/layout/NavChromePrimitives";
import { FulookSeasonalIconPanel } from "@/components/product/FulookSeasonalIconPanel";
import { cn } from "@/components/ui/cn";
import {
  DEFAULT_SEASONAL_ICON_CONFIG,
  type SeasonalIconConfig,
} from "@/lib/fulook-seasonal-icon";
import {
  TYPE_STUDIO_SCENES,
  TYPE_STUDIO_SIZES,
  renderTypeStudioSvg,
} from "@/lib/type-studio-engine";
import { MotionStudioPanel } from "@/components/type-studio/MotionStudioPanel";
import { DesignGuidePanel } from "@/components/type-studio/DesignGuidePanel";

type BrandApp = "phd" | "fulook" | "jotlook";
type StudioTab = "type" | "motion" | "guide";

interface TypeStudioWorkspaceProps {
  initialAuthenticated: boolean;
  initialFulookSeasonalConfig?: SeasonalIconConfig;
  initialFulookStorageBackend?: "kv" | "file" | "memory";
}

const DURATION_PRESETS = [3, 6, 12] as const;

export function TypeStudioWorkspace({
  initialAuthenticated,
  initialFulookSeasonalConfig = DEFAULT_SEASONAL_ICON_CONFIG,
  initialFulookStorageBackend = "file",
}: TypeStudioWorkspaceProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [brandApp, setBrandApp] = useState<BrandApp>("phd");
  const [studioTab, setStudioTab] = useState<StudioTab>("type");
  const [fulookSubTab, setFulookSubTab] = useState<"seasonal" | "layer">(
    "seasonal",
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  // Keep submit disabled until hydration so a pre-hydration native GET submit
  // can never put credentials into the URL (?username=&password=).
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  // Studio parameters
  const [activeId, setActiveId] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(true);
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [size, setSize] = useState<string>("1920x1080");
  const [durInput, setDurInput] = useState<string>("6");
  const [hue, setHue] = useState<string>("#76c9ff");
  const [ink, setInk] = useState<string>("#000000");
  const [bg, setBg] = useState<string>("#fcf8ef");
  const [alpha, setAlpha] = useState<boolean>(false);
  const [statusText, setStatusText] = useState<string>("");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("app");
    if (param === "fulook" || param === "jotlook" || param === "phd") {
      setBrandApp(param);
    }
  }, []);

  // High-frequency DOM refs (60fps animation without React VDOM re-renders)
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<HTMLInputElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<number>(0);

  // Latest settings ref for zero-stale closures inside rAF loop
  const stateRef = useRef({
    activeId,
    playing,
    exporting,
    size,
    durInput,
    hue,
    ink,
    bg,
    alpha,
  });
  stateRef.current = {
    activeId,
    playing,
    exporting,
    size,
    durInput,
    hue,
    ink,
    bg,
    alpha,
  };

  const activeScene = useMemo(
    () =>
      TYPE_STUDIO_SCENES.find((s) => s.id === activeId) ??
      TYPE_STUDIO_SCENES[0],
    [activeId],
  );

  const selectedSizeInfo = useMemo(
    () =>
      TYPE_STUDIO_SIZES.find((s) => s.value === size) ?? TYPE_STUDIO_SIZES[0],
    [size],
  );

  const getDurationSeconds = useCallback((rawDur?: string) => {
    const num = Number(rawDur ?? stateRef.current.durInput);
    if (!Number.isFinite(num) || num <= 0) return 4;
    return Math.max(1, Math.min(30, num));
  }, []);

  const getDims = useCallback((rawSize?: string): [number, number] => {
    const parts = (rawSize ?? stateRef.current.size).split("x").map(Number);
    const w = Number.isFinite(parts[0]) && parts[0] > 0 ? parts[0] : 1920;
    const h = Number.isFinite(parts[1]) && parts[1] > 0 ? parts[1] : 1080;
    return [w, h];
  }, []);

  const buildSvg = useCallback(
    (progress: number, transparent = false) => {
      const s = stateRef.current;
      const [width, height] = getDims(s.size);
      return renderTypeStudioSvg({
        sceneId: s.activeId,
        progress,
        accent: s.hue,
        ink: s.ink,
        bg: transparent ? "" : s.bg,
        width,
        height,
      });
    },
    [getDims],
  );

  const paintStageFrame = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const u = progressRef.current;
    const secs = getDurationSeconds();
    const s = stateRef.current;

    stageEl.innerHTML = buildSvg(u, s.alpha);

    if (rangeRef.current) {
      rangeRef.current.value = String(Math.round(u * 1000));
    }
    if (countRef.current) {
      countRef.current.textContent = `${(u * secs).toFixed(1)} / ${secs} s`;
    }
  }, [buildSvg, getDurationSeconds]);

  // 60fps rAF loop when authenticated on PHD Type Studio tab
  useEffect(() => {
    if (!authenticated || brandApp !== "phd" || studioTab !== "type") return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.15, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const s = stateRef.current;

      if (s.playing && !s.exporting) {
        const secs = getDurationSeconds(s.durInput);
        progressRef.current = (progressRef.current + dt / secs) % 1;
        paintStageFrame();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    paintStageFrame();
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [authenticated, brandApp, studioTab, getDurationSeconds, paintStageFrame]);

  // Immediately repaint frame whenever parameters change (even while paused)
  useEffect(() => {
    if (!authenticated || brandApp !== "phd" || studioTab !== "type" || exporting) return;
    paintStageFrame();
  }, [
    authenticated,
    brandApp,
    studioTab,
    exporting,
    activeId,
    size,
    durInput,
    hue,
    ink,
    bg,
    alpha,
    paintStageFrame,
  ]);

  // Keyboard shortcuts inside Type Studio tab (Space: play/pause, ArrowLeft/Right: switch preset)
  useEffect(() => {
    if (!authenticated || brandApp !== "phd" || studioTab !== "type") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.exporting) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((prev) => !prev);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        progressRef.current = 0;
        setActiveId((prev) => (prev >= 20 ? 1 : prev + 1));
        setPlaying(true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        progressRef.current = 0;
        setActiveId((prev) => (prev <= 1 ? 20 : prev - 1));
        setPlaying(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authenticated, studioTab]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);

    if (!username.trim() || !password) {
      setAuthError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/type-studio/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "Tài khoản hoặc mật khẩu chưa chính xác.");
        return;
      }
      setPassword("");
      progressRef.current = 0;
      setAuthenticated(true);
      setPlaying(true);
    } catch {
      setAuthError("Không thể kết nối xác thực. Vui lòng thử lại.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/type-studio/auth", { method: "DELETE" });
    } catch {
      // Clear client gate regardless of network hiccup
    }
    setAuthenticated(false);
    setPassword("");
    setAuthError(null);
  };

  const triggerDownload = (blob: Blob, ext: string) => {
    const a = document.createElement("a");
    a.download = `PHD-${String(stateRef.current.activeId).padStart(2, "0")}-${stateRef.current.size}.${ext}`;
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  const svgToBlob = (svgString: string) =>
    new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });

  const createOffscreenCanvas = () => {
    const c = document.createElement("canvas");
    const [w, h] = getDims();
    c.width = w;
    c.height = h;
    return c;
  };

  const drawSvgToCanvas = async (
    canvasEl: HTMLCanvasElement,
    svgString: string,
  ) => {
    const im = new Image();
    const url = URL.createObjectURL(svgToBlob(svgString));
    im.src = url;
    try {
      await im.decode();
      const ctx = canvasEl.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
        ctx.drawImage(im, 0, 0);
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const handleExportSvg = () => {
    const svgString = buildSvg(progressRef.current, alpha);
    triggerDownload(svgToBlob(svgString), "svg");
  };

  const handleExportPng = async () => {
    const c = createOffscreenCanvas();
    await drawSvgToCanvas(c, buildSvg(progressRef.current, alpha));
    c.toBlob((b) => {
      if (b) triggerDownload(b, "png");
    }, "image/png");
  };

  const handleExportVideo = async () => {
    if (exporting) return;
    setExporting(true);
    setPlaying(false);
    setExportProgress(0);

    try {
      const c = createOffscreenCanvas();
      const secs = getDurationSeconds();
      const parts: BlobPart[] = [];
      const mimeType = [
        "video/mp4",
        "video/webm;codecs=vp9",
        "video/webm",
      ].find(
        (candidate) =>
          typeof MediaRecorder !== "undefined" &&
          MediaRecorder.isTypeSupported(candidate),
      );

      if (!mimeType || typeof c.captureStream !== "function") {
        throw new Error("Unsupported MediaRecorder");
      }

      const stream = c.captureStream(60);
      const rec = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 18_000_000,
      });
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) parts.push(ev.data);
      };

      const stoppedPromise = new Promise<void>((resolve, reject) => {
        rec.onstop = () => resolve();
        rec.onerror = () => reject(new Error("Recorder error"));
      });

      await drawSvgToCanvas(c, buildSvg(0, false));
      rec.start();
      const start = performance.now();

      let u = 0;
      do {
        u = Math.min(1, (performance.now() - start) / 1000 / secs);
        progressRef.current = u;
        const svgFrame = buildSvg(u, false);
        await drawSvgToCanvas(c, svgFrame);
        if (stageRef.current) stageRef.current.innerHTML = svgFrame;
        if (rangeRef.current) rangeRef.current.value = String(Math.round(u * 1000));
        if (countRef.current) {
          countRef.current.textContent = `${(u * secs).toFixed(1)} / ${secs} s`;
        }
        const pct = Math.round(u * 100);
        setExportProgress(pct);
        setStatusText(`Đang xuất video thử ${pct}%...`);
        await new Promise<void>((resolve) =>
          window.requestAnimationFrame(() => resolve()),
        );
      } while (u < 1);

      rec.stop();
      await stoppedPromise;
      stream.getTracks().forEach((track) => track.stop());
      const outBlob = new Blob(parts, { type: mimeType });
      if (!outBlob.size) throw new Error("Empty recording");

      triggerDownload(outBlob, mimeType.includes("mp4") ? "mp4" : "webm");
      setStatusText(
        "Đã xuất video thử không âm thanh thành công. Độ mượt khung hình phụ thuộc cấu hình thiết bị.",
      );
    } catch {
      setStatusText(
        "Không thể xuất video ở cài đặt này. Hãy thử giảm độ phân giải hoặc dùng Chrome/Edge trên máy tính.",
      );
    } finally {
      setExporting(false);
      setExportProgress(0);
      paintStageFrame();
    }
  };

  const applyThemePreset = (nextBg: string, nextInk: string, nextHue: string) => {
    setBg(nextBg);
    setInk(nextInk);
    setHue(nextHue);
  };

  return (
    <div
      className={cn(
        "relative flex min-h-dvh flex-col overflow-x-clip",
        authenticated ? "bg-[#f4f5f7] text-[#0B172A]" : "bg-transparent",
      )}
    >
      {/* Flat Clean Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              prefetch={false}
              aria-label="PHD Developer — Trang chủ"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#0B172A] transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>

            {!authenticated ? (
              <div className="flex min-w-0 items-center gap-2">
                <ArchitecturalMark accentColor="#0284C7" size={22} />
                <span className="truncate text-[14.5px] font-semibold tracking-tight text-[#0B172A]">
                  PHD Studio
                </span>
              </div>
            ) : (
              <div
                role="tablist"
                aria-label="Chọn dự án Studio"
                className="flex min-w-0 items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={brandApp === "phd"}
                  onClick={() => setBrandApp("phd")}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-semibold transition sm:px-2.5",
                    brandApp === "phd"
                      ? "bg-white text-[#0B172A] shadow-xs"
                      : "text-slate-600 hover:text-[#0B172A]",
                  )}
                >
                  <ArchitecturalMark accentColor="#0284C7" size={15} />
                  <span>PHD</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={brandApp === "fulook"}
                  onClick={() => setBrandApp("fulook")}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-semibold transition sm:px-2.5",
                    brandApp === "fulook"
                      ? "bg-white text-[#0B172A] shadow-xs"
                      : "text-slate-600 hover:text-[#0B172A]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/fulook/icon.png"
                    alt=""
                    width={16}
                    height={16}
                    className="h-4 w-4 shrink-0 rounded object-cover"
                  />
                  <span>Fulook</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={brandApp === "jotlook"}
                  onClick={() => setBrandApp("jotlook")}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-semibold transition sm:px-2.5",
                    brandApp === "jotlook"
                      ? "bg-white text-[#0B172A] shadow-xs"
                      : "text-slate-600 hover:text-[#0B172A]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/jotlook/icon.png"
                    alt=""
                    width={16}
                    height={16}
                    className="h-4 w-4 shrink-0 rounded object-cover"
                  />
                  <span>Jotlook</span>
                </button>
              </div>
            )}
          </div>

          {authenticated && brandApp === "phd" && (
            <div
              role="tablist"
              aria-label="Chuyển công cụ Studio"
              className="hidden items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5 md:inline-flex"
            >
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === "type"}
                onClick={() => setStudioTab("type")}
                className={cn(
                  "h-8 cursor-pointer whitespace-nowrap rounded-md px-3 text-xs font-semibold transition",
                  studioTab === "type"
                    ? "bg-[#0B172A] text-white"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                Type Studio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === "motion"}
                onClick={() => setStudioTab("motion")}
                className={cn(
                  "h-8 cursor-pointer whitespace-nowrap rounded-md px-3 text-xs font-semibold transition",
                  studioTab === "motion"
                    ? "bg-[#0B172A] text-white"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                Motion Studio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === "guide"}
                onClick={() => setStudioTab("guide")}
                className={cn(
                  "h-8 cursor-pointer whitespace-nowrap rounded-md px-3 text-xs font-semibold transition",
                  studioTab === "guide"
                    ? "bg-[#0B172A] text-white"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                Cẩm nang
              </button>
            </div>
          )}

          {authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:px-3"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Khóa phiên</span>
            </button>
          )}
        </div>
      </header>

      {!authenticated ? (
        /* GATE STATE */
        <div className="mx-auto flex flex-1 w-full max-w-[1440px] items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[400px] rounded-2xl border border-slate-200/90 bg-white p-6 text-[#0B172A] shadow-[0_20px_50px_-24px_rgba(11,23,42,0.2)] sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B172A] text-white">
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[#0B172A]">
                  Đăng nhập PHD Studio
                </h1>
                <p className="text-[12.5px] text-slate-500">
                  PHD Developer · Fulook · Jotlook
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="studio-username"
                  className="mb-1.5 block text-[13px] font-medium text-[#0B172A]"
                >
                  Tài khoản
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="studio-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    readOnly={!hydrated}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Nhập tài khoản"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3.5 pl-10 text-[16px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white sm:text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="studio-password"
                  className="mb-1.5 block text-[13px] font-medium text-[#0B172A]"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="studio-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    readOnly={!hydrated}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Nhập mật khẩu"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-11 pl-10 text-[16px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white sm:text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-[#0B172A]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={!hydrated || authSubmitting}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e293b] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {authSubmitting ? "Đang xác thực..." : "Mở khóa PHD Studio"}
              </button>
            </form>
          </div>
        </div>
      ) : brandApp === "fulook" ? (
        <main className="flex flex-1 flex-col">
          <div className="border-b border-slate-200 bg-white/95 px-4 py-2">
            <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Công cụ Fulook Studio"
                className="inline-flex items-center gap-1 rounded-lg border border-sky-200/80 bg-sky-50/70 p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={fulookSubTab === "seasonal"}
                  onClick={() => setFulookSubTab("seasonal")}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition",
                    fulookSubTab === "seasonal"
                      ? "bg-[#0B172A] text-white shadow-xs"
                      : "text-slate-700 hover:text-[#0B172A]",
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logo theo mùa</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={fulookSubTab === "layer"}
                  onClick={() => setFulookSubTab("layer")}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition",
                    fulookSubTab === "layer"
                      ? "bg-white text-[#0B172A] shadow-xs"
                      : "text-slate-600 hover:text-[#0B172A]",
                  )}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Layer Studio · 20 trang</span>
                </button>
              </div>
              <Link
                href="/fulook/studio"
                className="hidden text-xs font-medium text-slate-500 transition hover:text-[#0284C7] sm:inline"
              >
                Mở riêng /fulook/studio ↗
              </Link>
            </div>
          </div>
          {fulookSubTab === "seasonal" ? (
            <div className="flex-1 overflow-y-auto bg-[#f3f5f9]">
              <FulookSeasonalIconPanel
                embedded
                initialAuthenticated
                initialConfig={initialFulookSeasonalConfig}
                initialStorageBackend={initialFulookStorageBackend}
              />
            </div>
          ) : (
            <iframe
              title="Fulook Studio Workspace"
              src="/api/fulook-studio/app"
              className="h-[calc(100dvh-105px)] w-full flex-1 border-0 bg-[#f3f5f9]"
            />
          )}
        </main>
      ) : brandApp === "jotlook" ? (
        <main className="flex flex-1 flex-col">
          <iframe
            title="Jotlook Studio Workspace"
            src="/api/jotlook-studio/app"
            className="h-[calc(100dvh-57px)] w-full flex-1 border-0 bg-[#f5f5f3]"
          />
        </main>
      ) : (
        /* PHD DEVELOPER WORKSPACE */
        <div className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-3 sm:px-6 sm:py-5">
          {/* Compact mobile sub-tabs (< md) */}
          <div
            role="tablist"
            aria-label="Chuyển công cụ Studio trên di động"
            className="mb-3 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 md:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === "type"}
              onClick={() => setStudioTab("type")}
              className={cn(
                "h-9 cursor-pointer whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors",
                studioTab === "type"
                  ? "bg-[#0B172A] text-white"
                  : "text-slate-600 hover:bg-slate-50",
              )}
            >
              Type Studio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === "motion"}
              onClick={() => setStudioTab("motion")}
              className={cn(
                "h-9 cursor-pointer whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors",
                studioTab === "motion"
                  ? "bg-[#0B172A] text-white"
                  : "text-slate-600 hover:bg-slate-50",
              )}
            >
              Motion
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === "guide"}
              onClick={() => setStudioTab("guide")}
              className={cn(
                "h-9 cursor-pointer whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors",
                studioTab === "guide"
                  ? "bg-[#0B172A] text-white"
                  : "text-slate-600 hover:bg-slate-50",
              )}
            >
              Cẩm nang
            </button>
          </div>

          {studioTab === "guide" ? (
            <DesignGuidePanel />
          ) : studioTab === "motion" ? (
            <MotionStudioPanel />
          ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
            {/* LEFT COLUMN: Stage + Fast Switcher + 20 Presets */}
            <div className="min-w-0 space-y-3">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                      {String(activeScene.id).padStart(2, "0")}
                    </span>
                    <span className="truncate text-[14px] font-semibold text-[#0B172A]">
                      {activeScene.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                      {selectedSizeInfo.label}
                    </span>
                    <button
                      type="button"
                      disabled={exporting}
                      aria-label="Mẫu trước"
                      onClick={() => {
                        progressRef.current = 0;
                        setActiveId((prev) => (prev <= 1 ? 20 : prev - 1));
                        setPlaying(true);
                      }}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={exporting}
                      aria-label="Mẫu tiếp"
                      onClick={() => {
                        progressRef.current = 0;
                        setActiveId((prev) => (prev >= 20 ? 1 : prev + 1));
                        setPlaying(true);
                      }}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Live Animated SVG Canvas Viewport */}
                <div
                  ref={stageRef}
                  id="type-studio-stage"
                  aria-live="off"
                  style={
                    alpha
                      ? {
                          backgroundImage:
                            "linear-gradient(45deg, #d7dce2 25%, transparent 25%), linear-gradient(-45deg, #d7dce2 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d7dce2 75%), linear-gradient(-45deg, transparent 75%, #d7dce2 75%)",
                          backgroundSize: "18px 18px",
                          backgroundPosition: "0 0, 0 9px, 9px -9px, -9px 0px",
                          backgroundColor: "#eef1f5",
                        }
                      : undefined
                  }
                  className="relative grid h-[clamp(220px,38vh,430px)] w-full place-items-center overflow-hidden rounded-xl border border-slate-200 bg-[#0D1623] [&>svg]:absolute [&>svg]:inset-0 [&>svg]:h-full [&>svg]:w-full"
                />

                {/* Playback Transport & Scrubber */}
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => setPlaying((prev) => !prev)}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0B172A] px-3 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dừng</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Xem</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => {
                      progressRef.current = 0;
                      paintStageFrame();
                    }}
                    aria-label="Quay về 0 giây"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <input
                    ref={rangeRef}
                    type="range"
                    min={0}
                    max={1000}
                    defaultValue={0}
                    disabled={exporting}
                    aria-label="Thanh thời gian chuyển động"
                    onInput={(e) => {
                      if (exporting) return;
                      setPlaying(false);
                      const val = Number((e.target as HTMLInputElement).value);
                      progressRef.current = Math.max(0, Math.min(1, val / 1000));
                      paintStageFrame();
                    }}
                    className="h-2 min-w-[70px] flex-1 cursor-pointer accent-[#0284C7]"
                  />

                  <span
                    ref={countRef}
                    className="shrink-0 font-mono text-xs font-medium text-slate-600 tabular-nums"
                  >
                    0.0 / {durInput || 6} s
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {activeScene.story}
                </p>
              </div>

              {/* 20 Choreography Presets */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-5">
                  {TYPE_STUDIO_SCENES.map((scene) => {
                    const isActive = scene.id === activeId;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        disabled={exporting}
                        onClick={() => {
                          if (exporting) return;
                          progressRef.current = 0;
                          setActiveId(scene.id);
                          setPlaying(true);
                        }}
                        className={cn(
                          "flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-left transition disabled:opacity-50",
                          isActive
                            ? "border-[#0B172A] bg-[#0B172A] text-white"
                            : "border-slate-200 bg-white text-[#0B172A] hover:border-slate-300 hover:bg-slate-50",
                        )}
                      >
                        <span
                          className={cn(
                            "shrink-0 font-mono text-[11px] font-semibold",
                            isActive ? "text-sky-300" : "text-slate-400",
                          )}
                        >
                          {String(scene.id).padStart(2, "0")}
                        </span>
                        <span className="truncate text-xs font-medium">
                          {scene.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Compact Sticky Controls */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-4 text-[#0B172A] shadow-xs lg:sticky lg:top-[72px]">
              <fieldset disabled={exporting} className="space-y-3.5 disabled:opacity-60">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h2 className="text-sm font-semibold text-[#0B172A]">
                    Điều chỉnh bản dựng
                  </h2>
                  <button
                    type="button"
                    onClick={() => applyThemePreset("#fcf8ef", "#000000", "#76c9ff")}
                    className="cursor-pointer text-xs font-medium text-[#0284C7] hover:underline"
                  >
                    Đặt lại màu
                  </button>
                </div>

                {/* Khung hình + Thời lượng cùng 1 khối gọn */}
                <div className="space-y-2.5">
                  <div>
                    <label
                      htmlFor="studio-size"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Khung hình
                    </label>
                    <select
                      id="studio-size"
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-base font-medium text-[#0B172A] outline-none focus:border-[#0284C7] sm:text-xs"
                    >
                      {TYPE_STUDIO_SIZES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label} ({opt.ratio})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="studio-dur"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Thời lượng (giây)
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {DURATION_PRESETS.map((preset) => {
                        const activeDur = Number(durInput) === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setDurInput(String(preset));
                              progressRef.current = 0;
                            }}
                            className={cn(
                              "h-9 cursor-pointer rounded-lg border text-xs font-semibold transition",
                              activeDur
                                ? "border-[#0B172A] bg-[#0B172A] text-white"
                                : "border-slate-200 bg-white text-[#0B172A] hover:bg-slate-50",
                            )}
                          >
                            {preset}s
                          </button>
                        );
                      })}
                      <input
                        id="studio-dur"
                        type="number"
                        min={1}
                        max={30}
                        step={0.5}
                        value={durInput}
                        onChange={(e) => setDurInput(e.target.value)}
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-center font-mono text-base font-semibold text-[#0B172A] outline-none focus:border-[#0284C7] sm:text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Màu sắc gọn 3 ô */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-[11px] font-medium text-slate-600">
                      <span>Chữ H</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label="Màu chữ H"
                          type="color"
                          value={hue}
                          onChange={(e) => setHue(e.target.value)}
                          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span className="truncate font-mono text-[10px] text-slate-700">
                          {hue.toUpperCase()}
                        </span>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-[11px] font-medium text-slate-600">
                      <span>P &amp; D</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label="Màu logo"
                          type="color"
                          value={ink}
                          onChange={(e) => setInk(e.target.value)}
                          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span className="truncate font-mono text-[10px] text-slate-700">
                          {ink.toUpperCase()}
                        </span>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-[11px] font-medium text-slate-600">
                      <span>Nền</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label="Màu nền"
                          type="color"
                          value={bg}
                          onChange={(e) => setBg(e.target.value)}
                          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span className="truncate font-mono text-[10px] text-slate-700">
                          {bg.toUpperCase()}
                        </span>
                      </div>
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyThemePreset("#fcf8ef", "#000000", "#76c9ff")}
                      className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0B172A] hover:bg-slate-50"
                    >
                      Sáng
                    </button>
                    <button
                      type="button"
                      onClick={() => applyThemePreset("#00ff00", "#000000", "#76c9ff")}
                      className="h-8 cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                    >
                      Phông xanh
                    </button>
                    <button
                      type="button"
                      onClick={() => applyThemePreset("#061124", "#ffffff", "#38bdf8")}
                      className="h-8 cursor-pointer rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800"
                    >
                      Đêm
                    </button>
                  </div>
                </div>

                {/* Xuất file */}
                <div className="space-y-2.5 border-t border-slate-100 pt-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={alpha}
                      onChange={(e) => setAlpha(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0284C7]"
                    />
                    <span>Nền trong suốt (SVG / PNG)</span>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleExportSvg}
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0B172A] hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>Lưu SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportPng}
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0B172A] hover:bg-slate-50"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>Lưu PNG</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportVideo}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B172A] px-4 text-xs font-semibold text-white transition hover:bg-[#0284C7]"
                  >
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {exporting ? `Đang xuất ${exportProgress}%` : "Xuất video MP4/WebM"}
                    </span>
                  </button>
                </div>
              </fieldset>

              {exporting && (
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    style={{ width: `${exportProgress}%` }}
                    className="h-full rounded-full bg-[#0284C7] transition-[width] duration-100"
                  />
                </div>
              )}

              {statusText && (
                <p className="mt-2.5 text-xs text-slate-600">{statusText}</p>
              )}
            </aside>
          </div>
          )}
        </div>
      )}
    </div>
  );
}
