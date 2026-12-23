"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  User,
} from "lucide-react";
import { ArchitecturalMark } from "@/components/layout/NavChromePrimitives";
import { cn } from "@/components/ui/cn";
import {
  TYPE_STUDIO_SCENES,
  TYPE_STUDIO_SIZES,
  renderTypeStudioSvg,
} from "@/lib/type-studio-engine";
import { MotionStudioPanel } from "@/components/type-studio/MotionStudioPanel";
import { DesignGuidePanel } from "@/components/type-studio/DesignGuidePanel";

type StudioTab = "type" | "motion" | "guide";

interface TypeStudioWorkspaceProps {
  initialAuthenticated: boolean;
}

const DURATION_PRESETS = [3, 6, 12] as const;

export function TypeStudioWorkspace({
  initialAuthenticated,
}: TypeStudioWorkspaceProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [studioTab, setStudioTab] = useState<StudioTab>("type");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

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
  const [statusText, setStatusText] = useState<string>(
    "Video tùy chỉnh dùng nền đặc và không có âm thanh. Nên mở bằng Chrome hoặc Edge và giữ tab hiển thị khi xuất.",
  );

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

  // 60fps rAF loop when authenticated on Type Studio tab
  useEffect(() => {
    if (!authenticated || studioTab !== "type") return;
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
  }, [authenticated, studioTab, getDurationSeconds, paintStageFrame]);

  // Immediately repaint frame whenever parameters change (even while paused)
  useEffect(() => {
    if (!authenticated || studioTab !== "type" || exporting) return;
    paintStageFrame();
  }, [
    authenticated,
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
    if (!authenticated || studioTab !== "type") return;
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
    <div className="relative min-h-[100svh] bg-transparent">
      {/* Studio Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-sky-950/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3.5 sm:h-16 sm:gap-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              prefetch={false}
              aria-label="PHD Developer — Trang chủ"
              className="group inline-flex min-w-0 items-center gap-2 text-[#0B172A] transition-opacity hover:opacity-85 sm:gap-2.5"
            >
              <ArchitecturalMark accentColor="#0284C7" size={24} />
              <span className="truncate text-[15px] font-semibold tracking-[-0.025em] sm:text-[16px]">
                PHD Studio
              </span>
            </Link>
            <span className="hidden shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-sky-500/25 bg-sky-50/90 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0369A1] xl:inline-flex">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              20 Vector • 90 GIF • 16 Trang
            </span>
          </div>

          {authenticated && (
            <div
              role="tablist"
              aria-label="Chuyển công cụ Studio"
              className="hidden items-center gap-1 rounded-full border border-sky-950/12 bg-slate-100/90 p-1 md:inline-flex"
            >
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === "type"}
                onClick={() => setStudioTab("type")}
                className={cn(
                  "h-8 cursor-pointer whitespace-nowrap rounded-full px-3 text-[12px] font-semibold transition-colors lg:px-3.5 lg:text-[12.5px]",
                  studioTab === "type"
                    ? "bg-[#0B172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                Type Studio · 20
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === "motion"}
                onClick={() => setStudioTab("motion")}
                className={cn(
                  "h-8 cursor-pointer whitespace-nowrap rounded-full px-3 text-[12px] font-semibold transition-colors lg:px-3.5 lg:text-[12.5px]",
                  studioTab === "motion"
                    ? "bg-[#0B172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                Motion Studio · 90
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === "guide"}
                onClick={() => setStudioTab("guide")}
                className={cn(
                  "h-8 cursor-pointer whitespace-nowrap rounded-full px-3 text-[12px] font-semibold transition-colors lg:px-3.5 lg:text-[12.5px]",
                  studioTab === "guide"
                    ? "bg-[#0B172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0B172A]",
                )}
              >
                Cẩm nang · 16
              </button>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-950/12 bg-white/95 px-3 text-[12.5px] font-medium text-[#0B172A] transition-colors hover:border-sky-500/40 hover:bg-white sm:px-3.5 sm:text-[13px]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Trang chủ</span>
            </Link>

            {authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0B172A] px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-[#0284C7] sm:px-3.5 sm:text-[13px]"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Khóa phiên</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {!authenticated ? (
        /* GATE STATE: Centered Glass Login Card over Live Sky */
        <div className="mx-auto flex min-h-[calc(100svh-65px)] w-full max-w-[1440px] items-center justify-center px-4 py-8 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            data-surface="content"
            className="w-full max-w-[420px] rounded-[26px] border border-white/90 bg-white/92 p-6 text-[#0B172A] shadow-[0_24px_64px_rgba(12,74,110,0.16)] backdrop-blur-xl sm:p-8"
          >
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-500/20 bg-sky-50 text-[#0284C7] shadow-xs">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="text-[22px] font-semibold tracking-[-0.03em] text-[#0B172A] sm:text-[24px]">
                Đăng nhập PHD Studio
              </h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                Khu vực công cụ thương hiệu nội bộ (Type Studio · Motion Studio 90 GIF · Cẩm nang thiết kế).
              </p>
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
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Nhập tài khoản"
                    className="h-11 w-full rounded-xl border border-sky-950/14 bg-white pr-3.5 pl-10 text-[16px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 sm:text-[14px]"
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
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Nhập mật khẩu"
                    className="h-11 w-full rounded-xl border border-sky-950/14 bg-white pr-11 pl-10 text-[16px] text-[#0B172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 sm:text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B172A]"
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
                disabled={authSubmitting}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-4 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(11,23,42,0.18)] transition-[background-color,transform] duration-200 hover:bg-[#0284C7] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {authSubmitting ? "Đang xác thực..." : "Mở khóa PHD Studio"}
              </button>
            </form>
          </motion.div>
        </div>
      ) : (
        /* STUDIO WORKSPACE STATE */
        <div className="mx-auto w-full max-w-[1440px] px-3.5 py-4 sm:px-8 sm:py-6">
          {/* Mobile & small tablet mode switcher (< md) */}
          <div
            role="tablist"
            aria-label="Chuyển công cụ Studio trên di động"
            className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-white/80 bg-white/88 p-1 shadow-xs backdrop-blur-md md:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === "type"}
              onClick={() => setStudioTab("type")}
              className={cn(
                "h-10 cursor-pointer whitespace-nowrap rounded-xl px-1 text-[11.5px] font-semibold transition-colors sm:text-[12.5px]",
                studioTab === "type"
                  ? "bg-[#0B172A] text-white"
                  : "text-slate-600 hover:bg-slate-100/70",
              )}
            >
              Type · 20
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === "motion"}
              onClick={() => setStudioTab("motion")}
              className={cn(
                "h-10 cursor-pointer whitespace-nowrap rounded-xl px-1 text-[11.5px] font-semibold transition-colors sm:text-[12.5px]",
                studioTab === "motion"
                  ? "bg-[#0B172A] text-white"
                  : "text-slate-600 hover:bg-slate-100/70",
              )}
            >
              Motion · 90
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === "guide"}
              onClick={() => setStudioTab("guide")}
              className={cn(
                "h-10 cursor-pointer whitespace-nowrap rounded-xl px-1 text-[11.5px] font-semibold transition-colors sm:text-[12.5px]",
                studioTab === "guide"
                  ? "bg-[#0B172A] text-white"
                  : "text-slate-600 hover:bg-slate-100/70",
              )}
            >
              Cẩm nang · 16
            </button>
          </div>

          {studioTab === "guide" ? (
            <DesignGuidePanel />
          ) : studioTab === "motion" ? (
            <MotionStudioPanel />
          ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">
            {/* LEFT COLUMN: Stage + Playback Controls + Story + 20 Presets */}
            <div className="min-w-0 space-y-3.5">
              {/* Stage Container */}
              <div className="overflow-hidden rounded-[22px] border border-slate-900/10 bg-[#0D1623]/95 p-3 text-white shadow-[0_22px_56px_rgba(7,18,38,0.28)] sm:p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 items-center rounded-full bg-sky-400/15 px-2.5 font-mono text-[11.5px] font-semibold text-sky-300">
                      {String(activeScene.id).padStart(2, "0")} / 20
                    </span>
                    <span className="text-[13.5px] font-semibold text-white sm:text-[14.5px]">
                      {activeScene.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11.5px] text-slate-300">
                    <span className="rounded-md bg-white/[0.08] px-2 py-0.5 font-mono">
                      {selectedSizeInfo.label} · {selectedSizeInfo.ratio}
                    </span>
                    {alpha && (
                      <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-medium text-emerald-300">
                        Alpha PNG/SVG
                      </span>
                    )}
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
                            "linear-gradient(45deg, #1b2433 25%, transparent 25%), linear-gradient(-45deg, #1b2433 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b2433 75%), linear-gradient(-45deg, transparent 75%, #1b2433 75%)",
                          backgroundSize: "20px 20px",
                          backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                          backgroundColor: "#131b27",
                        }
                      : undefined
                  }
                  className="relative grid h-[clamp(230px,42vh,540px)] w-full place-items-center overflow-hidden rounded-2xl border border-white/10 bg-[#172130] [&>svg]:absolute [&>svg]:inset-0 [&>svg]:h-full [&>svg]:w-full"
                />

                {/* Playback Transport & Scrubber */}
                <div className="mt-3 flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={exporting}
                      onClick={() => setPlaying((prev) => !prev)}
                      className="inline-flex h-10 min-w-[80px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#38BDF8] px-3 text-[13px] font-semibold text-[#061527] transition-colors hover:bg-[#7DD3FC] disabled:cursor-not-allowed disabled:opacity-50"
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
                      title="Quay về 0 giây"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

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
                    className="h-2 min-w-[90px] flex-1 cursor-pointer accent-[#38BDF8]"
                  />

                  <span
                    ref={countRef}
                    className="shrink-0 text-right font-mono text-[12px] font-medium text-slate-300 tabular-nums sm:min-w-[82px] sm:text-[12.5px]"
                  >
                    0.0 / {durInput || 6} s
                  </span>
                </div>

                {/* Story Description */}
                <p className="mt-2.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2 text-[13px] leading-relaxed text-slate-300">
                  {activeScene.story}
                </p>
              </div>

              {/* 20 Choreography Presets Grid */}
              <div
                data-surface="content"
                className="rounded-[22px] border border-white/85 bg-white/90 p-3.5 shadow-[0_14px_38px_rgba(12,74,110,0.10)] backdrop-blur-xl sm:p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#0B172A]">
                    20 kịch bản chuyển động
                  </h2>
                  <span className="hidden text-[12px] text-slate-500 md:inline">
                    Space: phát/dừng · ← →: chuyển mẫu
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-5 sm:gap-2">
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
                          "group flex min-h-[46px] cursor-pointer flex-col items-start justify-center rounded-xl border px-2.5 py-2 text-left transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50",
                          isActive
                            ? "border-[#0284C7] bg-[#0B172A] text-white shadow-[0_8px_20px_rgba(11,23,42,0.18)]"
                            : "border-sky-950/10 bg-white/80 text-[#0B172A] hover:border-sky-500/40 hover:bg-sky-50/70",
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-[10.5px] font-semibold",
                            isActive ? "text-sky-300" : "text-[#0284C7]",
                          )}
                        >
                          {String(scene.id).padStart(2, "0")}
                        </span>
                        <span className="mt-0.5 line-clamp-1 w-full text-[12.5px] font-medium">
                          {scene.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Inspector Panel */}
            <aside
              data-surface="content"
              className="rounded-[22px] border border-white/85 bg-white/92 p-4 text-[#0B172A] shadow-[0_18px_46px_rgba(12,74,110,0.12)] backdrop-blur-xl sm:p-5"
            >
              <fieldset disabled={exporting} className="space-y-4 disabled:opacity-60">
                <div className="flex items-center justify-between border-b border-sky-950/10 pb-3">
                  <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-[#0B172A]">
                    Điều chỉnh bản dựng
                  </h2>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0284C7]">
                    PHD-{(String(activeId)).padStart(2, "0")}
                  </span>
                </div>

                {/* Khung hình */}
                <div>
                  <label
                    htmlFor="studio-size"
                    className="mb-1.5 block text-[12.5px] font-semibold text-slate-700"
                  >
                    Khung hình xuất
                  </label>
                  <select
                    id="studio-size"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="h-10 w-full cursor-pointer rounded-xl border border-sky-950/14 bg-white px-3 text-[13.5px] font-medium text-[#0B172A] outline-none focus:border-[#0284C7]"
                  >
                    {TYPE_STUDIO_SIZES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} ({opt.ratio})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Thời lượng */}
                <div>
                  <label
                    htmlFor="studio-dur"
                    className="mb-1.5 block text-[12.5px] font-semibold text-slate-700"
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
                            "h-10 cursor-pointer rounded-xl border text-[13px] font-semibold transition-colors",
                            activeDur
                              ? "border-[#0284C7] bg-[#0B172A] text-white"
                              : "border-sky-950/12 bg-white text-[#0B172A] hover:border-sky-500/40",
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
                      className="h-10 w-full rounded-xl border border-sky-950/14 bg-white px-2 text-center font-mono text-[16px] font-semibold text-[#0B172A] outline-none focus:border-[#0284C7] sm:text-[13px]"
                    />
                  </div>
                </div>

                {/* Màu sắc */}
                <div className="space-y-2.5 border-t border-sky-950/10 pt-3.5">
                  <span className="block text-[12.5px] font-semibold text-slate-700">
                    Bảng màu thương hiệu
                  </span>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-950/10 bg-slate-50/75 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-[#0B172A]">Chữ H</span>
                      <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                        {hue.toUpperCase()}
                      </code>
                    </div>
                    <input
                      aria-label="Màu chữ H"
                      type="color"
                      value={hue}
                      onChange={(e) => setHue(e.target.value)}
                      className="h-8 w-12 cursor-pointer rounded-lg border border-sky-950/15 bg-transparent p-0"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-950/10 bg-slate-50/75 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-[#0B172A]">Logo P &amp; D</span>
                      <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                        {ink.toUpperCase()}
                      </code>
                    </div>
                    <input
                      aria-label="Màu logo"
                      type="color"
                      value={ink}
                      onChange={(e) => setInk(e.target.value)}
                      className="h-8 w-12 cursor-pointer rounded-lg border border-sky-950/15 bg-transparent p-0"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-950/10 bg-slate-50/75 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-[#0B172A]">Nền</span>
                      <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                        {bg.toUpperCase()}
                      </code>
                    </div>
                    <input
                      aria-label="Màu nền"
                      type="color"
                      value={bg}
                      onChange={(e) => setBg(e.target.value)}
                      className="h-8 w-12 cursor-pointer rounded-lg border border-sky-950/15 bg-transparent p-0"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => applyThemePreset("#fcf8ef", "#000000", "#76c9ff")}
                      className="h-9 cursor-pointer rounded-xl border border-sky-950/12 bg-white px-2 text-[12px] font-medium text-[#0B172A] transition-colors hover:border-sky-500/40"
                    >
                      Nền sáng
                    </button>
                    <button
                      type="button"
                      onClick={() => applyThemePreset("#00ff00", "#000000", "#76c9ff")}
                      className="h-9 cursor-pointer rounded-xl border border-emerald-500/25 bg-emerald-50/70 px-2 text-[12px] font-medium text-emerald-900 transition-colors hover:bg-emerald-100/80"
                    >
                      Phông xanh
                    </button>
                    <button
                      type="button"
                      onClick={() => applyThemePreset("#061124", "#ffffff", "#38bdf8")}
                      className="h-9 cursor-pointer rounded-xl border border-slate-800/15 bg-slate-900 px-2 text-[12px] font-medium text-white transition-colors hover:bg-slate-800"
                    >
                      Đêm sâu
                    </button>
                  </div>
                </div>

                {/* Xuất file */}
                <div className="space-y-3 border-t border-sky-950/10 pt-3.5">
                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={alpha}
                      onChange={(e) => setAlpha(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0284C7]"
                    />
                    <span>Nền trong suốt cho SVG và PNG</span>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleExportSvg}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-950/14 bg-white text-[13px] font-semibold text-[#0B172A] transition-colors hover:border-sky-500/40 hover:bg-sky-50/60"
                    >
                      <Download className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>Lưu SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportPng}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-950/14 bg-white text-[13px] font-semibold text-[#0B172A] transition-colors hover:border-sky-500/40 hover:bg-sky-50/60"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>Lưu PNG</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportVideo}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-4 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_rgba(11,23,42,0.16)] transition-colors hover:bg-[#0284C7]"
                  >
                    <Film className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {exporting ? `Đang xuất ${exportProgress}%` : "Xuất video thử"}
                    </span>
                  </button>
                </div>
              </fieldset>

              {exporting && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    style={{ width: `${exportProgress}%` }}
                    className="h-full rounded-full bg-[#0284C7] transition-[width] duration-100"
                  />
                </div>
              )}

              <p className="mt-3 text-[12.5px] leading-relaxed text-slate-600">
                {statusText}
              </p>
              <p className="mt-2 border-t border-sky-950/10 pt-2.5 text-[11.5px] leading-relaxed text-slate-500">
                Kéo thanh thời gian đến khung cần lưu. Cuối mỗi mẫu, chữ H trở thành khoảng trống trong logo PHD.
              </p>
            </aside>
          </div>
          )}
        </div>
      )}
    </div>
  );
}
