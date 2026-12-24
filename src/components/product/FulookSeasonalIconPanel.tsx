"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Unlock,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import {
  DEFAULT_SEASONAL_ICON_CONFIG,
  SEASONAL_ICON_VARIANTS,
  resolveSeasonalIconForDate,
  type SeasonalCalendarType,
  type SeasonalIconConfig,
  type SeasonalIconKey,
  type SeasonalIconRule,
} from "@/lib/fulook-seasonal-icon";

interface FulookSeasonalIconPanelProps {
  initialAuthenticated: boolean;
  initialConfig: SeasonalIconConfig;
  initialStorageBackend: "kv" | "file" | "memory";
  embedded?: boolean;
}

function getTodayVnIso(): string {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const QUICK_SIM_DATES = [
  { label: "Hôm nay", iso: "" },
  { label: "Tết 2027 (06/02)", iso: "2027-02-06" },
  { label: "Giỗ Tổ 2027 (16/04)", iso: "2027-04-16" },
  { label: "30/4", iso: "2027-04-30" },
  { label: "Quốc Khánh 2/9", iso: "2026-09-02" },
  { label: "Trung Thu (25/09)", iso: "2026-09-25" },
  { label: "Giáng Sinh (24/12)", iso: "2026-12-24" },
] as const;

export function FulookSeasonalIconPanel({
  initialAuthenticated,
  initialConfig,
  initialStorageBackend,
  embedded = false,
}: FulookSeasonalIconPanelProps) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  useEffect(() => {
    setAuthenticated(initialAuthenticated);
  }, [initialAuthenticated]);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [config, setConfig] = useState<SeasonalIconConfig>(initialConfig);
  const [storageBackend, setStorageBackend] = useState(initialStorageBackend);
  const [simDateIso, setSimDateIso] = useState<string>(getTodayVnIso);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedApi, setCopiedApi] = useState(false);

  const previewDate = useMemo(() => {
    const safe = /^\d{4}-\d{2}-\d{2}$/.test(simDateIso)
      ? simDateIso
      : getTodayVnIso();
    return new Date(`${safe}T12:00:00+07:00`);
  }, [simDateIso]);

  const resolvedPreview = useMemo(
    () => resolveSeasonalIconForDate(config, previewDate),
    [config, previewDate],
  );

  const activeVariant = useMemo(
    () =>
      SEASONAL_ICON_VARIANTS.find((v) => v.key === resolvedPreview.icon) ??
      SEASONAL_ICON_VARIANTS[0]!,
    [resolvedPreview.icon],
  );

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!username.trim() || !password) {
      setAuthError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch("/api/type-studio/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Tài khoản hoặc mật khẩu chưa chính xác.");
        return;
      }
      setAuthenticated(true);
      setShowLoginForm(false);
      setPassword("");
      router.refresh();
    } catch {
      setAuthError("Không thể kết nối xác thực. Vui lòng thử lại.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/type-studio/auth", { method: "DELETE" }).catch(() => {});
    setAuthenticated(false);
    setSaveMessage(null);
    setSaveWarning(null);
    router.refresh();
  }

  async function handleSave(nextConfig: SeasonalIconConfig = config) {
    setSaving(true);
    setSaveMessage(null);
    setSaveWarning(null);
    setSaveError(null);
    try {
      const res = await fetch("/api/fulook/seasonal-icon", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: nextConfig }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        warning?: string;
        storageBackend?: "kv" | "file" | "memory";
        config?: SeasonalIconConfig;
      };
      if (!res.ok || !data.ok) {
        setSaveError(data.error || "Không thể lưu cấu hình.");
        return;
      }
      if (data.config) setConfig(data.config);
      if (data.storageBackend) setStorageBackend(data.storageBackend);
      if (data.warning) setSaveWarning(data.warning);
      setSaveMessage(
        "Đã lưu cấu hình! App Fulook trên Android & iOS sẽ tự đồng bộ không cần update Store.",
      );
    } catch {
      setSaveError("Lỗi kết nối máy chủ khi lưu cấu hình.");
    } finally {
      setSaving(false);
    }
  }

  function updateRule(idx: number, patch: Partial<SeasonalIconRule>) {
    setConfig((prev) => ({
      ...prev,
      rules: prev.rules.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeRule(idx: number) {
    setConfig((prev) => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== idx),
    }));
  }

  function addCustomRule() {
    const id = `custom_${Date.now().toString(36)}`;
    const nextRule: SeasonalIconRule = {
      id,
      name: "Dịp lễ mới",
      icon: "vietnam",
      calendar: "solar",
      startMonth: 1,
      startDay: 1,
      endMonth: 1,
      endDay: 3,
      priority: 70,
      enabled: true,
    };
    setConfig((prev) => ({
      ...prev,
      rules: [...prev.rules, nextRule],
    }));
  }

  function resetToDefaults() {
    setConfig({
      ...DEFAULT_SEASONAL_ICON_CONFIG,
      updatedAt: new Date().toISOString(),
    });
    setSaveMessage(null);
    setSaveError(null);
  }

  function copyApiUrl() {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://phd-ga8r.vercel.app";
    navigator.clipboard
      ?.writeText(`${origin}/api/fulook/seasonal-icon`)
      .then(() => {
        setCopiedApi(true);
        setTimeout(() => setCopiedApi(false), 1800);
      })
      .catch(() => {});
  }

  return (
    <section
      id="dieu-khien-logo"
      className={
        embedded
          ? "mx-auto w-full max-w-[1360px] px-3 py-4 sm:px-6 sm:py-6"
          : "scroll-mt-24 pt-12 sm:pt-16"
      }
      aria-labelledby="seasonal-icon-heading"
    >
      <div className="overflow-hidden rounded-[26px] border border-sky-950/12 bg-white/95 shadow-[0_24px_70px_-34px_rgba(11,23,42,0.18)] backdrop-blur-sm">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-gradient-to-r from-[#F8FAFC] via-white to-[#F0F9FF] px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/90 shadow-sm"
              style={{ backgroundColor: activeVariant.bgHex }}
            >
              <img
                src={activeVariant.previewUrl}
                alt={activeVariant.name}
                width={48}
                height={48}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100/90 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sky-800 uppercase">
                  <Sparkles className="h-3 w-3" />
                  Logo theo mùa · Remote Config
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {config.enabled
                    ? config.mode === "manual"
                      ? `Đang ép: ${activeVariant.name}`
                      : resolvedPreview.occasionName
                        ? `Đang áp dụng: ${resolvedPreview.occasionName}`
                        : "Đang áp dụng: Nguyên bản"
                    : "Đang tắt đổi mùa"}
                </span>
              </div>
              <h2
                id="seasonal-icon-heading"
                className="mt-1 text-lg font-bold tracking-tight text-[#0B172A] sm:text-xl"
              >
                Bảng điều khiển Biểu tượng Fulook theo mùa & lễ Tết
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyApiUrl}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              {copiedApi ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Đã sao chép API</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy JSON API</span>
                </>
              )}
            </button>

            {!embedded &&
              (authenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Khóa quản trị</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowLoginForm((v) => !v)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#0B172A] px-4 text-xs font-semibold text-white transition hover:bg-[#0284C7]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>
                    {showLoginForm ? "Ẩn đăng nhập" : "Mở khóa bảng điều khiển"}
                  </span>
                </button>
              ))}
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {/* 5 Seasonal Icon Gallery Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {SEASONAL_ICON_VARIANTS.map((variant) => {
              const isResolved = resolvedPreview.icon === variant.key;
              const isManualPicked =
                config.mode === "manual" && config.forcedIcon === variant.key;
              return (
                <button
                  key={variant.key}
                  type="button"
                  disabled={!authenticated}
                  onClick={() => {
                    if (!authenticated) return;
                    setConfig((prev) => ({
                      ...prev,
                      enabled: true,
                      mode: "manual",
                      forcedIcon: variant.key,
                    }));
                  }}
                  className={cn(
                    "group relative flex flex-col items-center rounded-2xl border p-3 text-center transition",
                    isResolved
                      ? "border-[#0284C7] bg-sky-50/50 ring-2 ring-[#0284C7]/20"
                      : "border-slate-200/90 bg-white",
                    authenticated
                      ? "cursor-pointer hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                      : "cursor-default",
                  )}
                >
                  {isResolved && (
                    <span className="absolute top-2 right-2 rounded-full bg-[#0284C7] px-2 py-0.5 text-[10px] font-bold text-white">
                      {isManualPicked ? "Ép chọn" : "Đang bật"}
                    </span>
                  )}
                  <div
                    className="mb-2.5 h-16 w-16 overflow-hidden rounded-[18px] border border-black/8 shadow-sm sm:h-20 sm:w-20"
                    style={{ backgroundColor: variant.bgHex }}
                  >
                    <img
                      src={variant.previewUrl}
                      alt={variant.name}
                      width={80}
                      height={80}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="text-[13px] font-bold text-[#0B172A]">
                    {variant.name}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                    {variant.shortNote}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Date Simulator Strip (available for everyone to verify Lunar/Solar schedule) */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B172A]">
                <Calendar className="h-4 w-4 text-[#0284C7]" />
                <span>Xem trước theo ngày (UTC+7):</span>
                <input
                  type="date"
                  value={simDateIso}
                  onChange={(e) => setSimDateIso(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B172A] focus:border-[#0284C7] focus:outline-none"
                />
                <span className="rounded-md bg-white px-2 py-1 text-[11.5px] font-medium text-slate-600 ring-1 ring-slate-200">
                  Âm lịch: <strong>{resolvedPreview.lunar.label}</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_SIM_DATES.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => setSimDateIso(q.iso || getTodayVnIso())}
                    className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-[#0284C7] hover:text-[#0284C7]"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Inline Admin Login Form (reuses PHD Type Studio auth) */}
          {!authenticated && showLoginForm && (
            <form
              onSubmit={handleLogin}
              className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
            >
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0B172A]">
                <Unlock className="h-4 w-4 text-[#0284C7]" />
                <span>Đăng nhập quản trị PHD Developer</span>
              </div>
              <p className="mb-4 text-xs text-slate-500">
                Dùng chung tài khoản quản trị Fulook Studio / PHD Studio để bật
                tắt, ép đổi logo ngay lập tức hoặc chỉnh sửa lịch lễ Tết.
              </p>
              <div className="space-y-3">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Tài khoản quản trị"
                  autoComplete="username"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0B172A] focus:border-[#0284C7] focus:outline-none"
                />
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu"
                    autoComplete="current-password"
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-10 pl-3 text-sm text-[#0B172A] focus:border-[#0284C7] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                    aria-label="Hiện/ẩn mật khẩu"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {authError && (
                  <p className="text-xs font-medium text-rose-600">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0B172A] text-sm font-semibold text-white transition hover:bg-[#0284C7] disabled:opacity-60"
                >
                  {authLoading ? "Đang xác thực..." : "Đăng nhập quản trị"}
                </button>
              </div>
            </form>
          )}

          {/* Full Admin Control Panel */}
          {authenticated && (
            <div className="space-y-5 border-t border-slate-200/80 pt-5">
              {/* Top Controls: Master Toggle + Mode + In-App Logo */}
              <div className="grid gap-3 md:grid-cols-3">
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div>
                    <p className="text-xs font-bold text-[#0B172A]">
                      Bật đổi logo theo mùa
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Tắt để đưa toàn bộ máy về Nguyên bản
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, enabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div>
                    <p className="text-xs font-bold text-[#0B172A]">
                      Đổi kèm logo bên trong app
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Watermark, Cài đặt, Intro fallback & Scan
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.applyInAppLogo}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        applyInAppLogo: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                </label>

                <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div>
                    <p className="text-xs font-bold text-[#0B172A]">
                      Chế độ phát hành
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Tự động lịch hoặc ép ngay
                    </p>
                  </div>
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, mode: "auto" }))}
                      className={cn(
                        "cursor-pointer rounded-lg px-2.5 py-1 transition",
                        config.mode === "auto"
                          ? "bg-white text-[#0B172A] shadow-xs"
                          : "text-slate-500",
                      )}
                    >
                      Tự động
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({ ...p, mode: "manual" }))
                      }
                      className={cn(
                        "cursor-pointer rounded-lg px-2.5 py-1 transition",
                        config.mode === "manual"
                          ? "bg-[#0284C7] text-white shadow-xs"
                          : "text-slate-500",
                      )}
                    >
                      Ép chọn
                    </button>
                  </div>
                </div>
              </div>

              {/* Holiday Rules Editor Table */}
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B172A]">
                      Lịch tự động theo ngày lễ Việt Nam ({config.rules.length}{" "}
                      quy tắc)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Khi nhiều dịp trùng ngày, hệ thống chọn quy tắc có độ ưu
                      tiên cao hơn. Nhấn vào 1 trong 5 icon phía trên nếu muốn
                      ép đổi thủ công ngay lập tức.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={addCustomRule}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0B172A] hover:border-[#0284C7] hover:text-[#0284C7]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Thêm dịp</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetToDefaults}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Mặc định VN</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      <tr>
                        <th className="px-3 py-2.5">Bật</th>
                        <th className="px-3 py-2.5">Tên dịp lễ</th>
                        <th className="px-3 py-2.5">Bộ Logo</th>
                        <th className="px-3 py-2.5">Loại lịch</th>
                        <th className="px-3 py-2.5">Từ (Ngày/Tháng)</th>
                        <th className="px-3 py-2.5">Đến (Ngày/Tháng)</th>
                        <th className="px-3 py-2.5">Ưu tiên</th>
                        <th className="px-3 py-2.5 text-right">Xóa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {config.rules.map((rule, idx) => (
                        <tr
                          key={rule.id}
                          className={cn(
                            !rule.enabled && "opacity-55",
                            resolvedPreview.matchedRuleId === rule.id &&
                              "bg-sky-50/40",
                          )}
                        >
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              checked={rule.enabled}
                              onChange={(e) =>
                                updateRule(idx, { enabled: e.target.checked })
                              }
                              className="h-4 w-4 accent-[#0284C7]"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={rule.name}
                              onChange={(e) =>
                                updateRule(idx, { name: e.target.value })
                              }
                              className="w-full min-w-[160px] rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-[#0B172A] focus:border-[#0284C7] focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={rule.icon}
                              onChange={(e) =>
                                updateRule(idx, {
                                  icon: e.target.value as SeasonalIconKey,
                                })
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-[#0B172A]"
                            >
                              {SEASONAL_ICON_VARIANTS.map((v) => (
                                <option key={v.key} value={v.key}>
                                  {v.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={rule.calendar}
                              onChange={(e) =>
                                updateRule(idx, {
                                  calendar: e.target
                                    .value as SeasonalCalendarType,
                                })
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-[#0B172A]"
                            >
                              <option value="lunar">Âm lịch</option>
                              <option value="solar">Dương lịch</option>
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={31}
                                value={rule.startDay}
                                onChange={(e) =>
                                  updateRule(idx, {
                                    startDay: Number(e.target.value) || 1,
                                  })
                                }
                                className="w-12 rounded-lg border border-slate-200 px-1.5 py-1 text-center"
                              />
                              <span>/</span>
                              <input
                                type="number"
                                min={1}
                                max={12}
                                value={rule.startMonth}
                                onChange={(e) =>
                                  updateRule(idx, {
                                    startMonth: Number(e.target.value) || 1,
                                  })
                                }
                                className="w-12 rounded-lg border border-slate-200 px-1.5 py-1 text-center"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={31}
                                value={rule.endDay}
                                onChange={(e) =>
                                  updateRule(idx, {
                                    endDay: Number(e.target.value) || 1,
                                  })
                                }
                                className="w-12 rounded-lg border border-slate-200 px-1.5 py-1 text-center"
                              />
                              <span>/</span>
                              <input
                                type="number"
                                min={1}
                                max={12}
                                value={rule.endMonth}
                                onChange={(e) =>
                                  updateRule(idx, {
                                    endMonth: Number(e.target.value) || 1,
                                  })
                                }
                                className="w-12 rounded-lg border border-slate-200 px-1.5 py-1 text-center"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min={1}
                              max={999}
                              value={rule.priority}
                              onChange={(e) =>
                                updateRule(idx, {
                                  priority: Number(e.target.value) || 50,
                                })
                              }
                              className="w-14 rounded-lg border border-slate-200 px-1.5 py-1 text-center"
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeRule(idx)}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Xóa ${rule.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Save Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs text-slate-500">
                  Kho lưu:{" "}
                  <strong className="text-[#0B172A]">
                    {storageBackend === "kv"
                      ? "Vercel KV / Upstash Redis"
                      : storageBackend === "file"
                        ? "JSON cục bộ (src/data/fulook-seasonal-icon.json)"
                        : "RAM tạm thời"}
                  </strong>{" "}
                  · Endpoint:{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                    /api/fulook/seasonal-icon
                  </code>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(config)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#0B172A] px-6 text-xs font-semibold text-white shadow-md transition hover:bg-[#0284C7] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? "Đang lưu..." : "Lưu & Phát hành cấu hình"}</span>
                </button>
              </div>

              {saveMessage && (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {saveMessage}
                </p>
              )}
              {saveWarning && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                  {saveWarning}
                </p>
              )}
              {saveError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {saveError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
