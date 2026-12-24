"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  User,
} from "lucide-react";

export interface ProductStudioWorkspaceProps {
  initialAuthenticated: boolean;
  appIcon?: string;
  appName: string;
  backHref: string;
  studioTitle: string;
  badgeLabel: string;
  loginHeading: string;
  loginDescription: string;
  submitLabel: string;
  iframeTitle: string;
  iframeSrc: string;
  surfaceBgClass?: string;
  badgeClass?: string;
}

export function ProductStudioWorkspace({
  initialAuthenticated,
  appIcon,
  appName,
  backHref,
  studioTitle,
  badgeLabel,
  loginHeading,
  loginDescription,
  submitLabel,
  iframeTitle,
  iframeSrc,
  surfaceBgClass = "bg-[#f3f5f9]",
  badgeClass = "bg-[#eeefff] text-[#4851d6]",
}: ProductStudioWorkspaceProps) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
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

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Tài khoản hoặc mật khẩu chưa chính xác.");
        return;
      }

      setAuthenticated(true);
      setPassword("");
      router.refresh();
    } catch {
      setAuthError("Không thể kết nối xác thực. Vui lòng thử lại.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/type-studio/auth", { method: "DELETE" }).catch(() => {});
    setAuthenticated(false);
    setUsername("");
    setPassword("");
    router.refresh();
  }

  const slugId = backHref.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "studio";

  return (
    <div className={`flex min-h-dvh flex-col overflow-x-clip text-[#0B172A] ${surfaceBgClass}`}>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href={backHref}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-[#0B172A] transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Về {appName}</span>
            </Link>

            <div className="flex min-w-0 items-center gap-2">
              {appIcon && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={appIcon}
                  alt={appName}
                  width={26}
                  height={26}
                  className="h-6.5 w-6.5 shrink-0 rounded-lg object-cover"
                />
              )}
              <span className="truncate text-sm font-semibold tracking-tight text-[#0B172A]">
                {studioTitle}
              </span>
              {authenticated && (
                <span className={`hidden rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline-flex ${badgeClass}`}>
                  {badgeLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {authenticated && (
              <>
                <Link
                  href="/type-studio"
                  className="hidden h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-[#0B172A] sm:inline-flex"
                >
                  PHD Studio
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href={iframeSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-[#0B172A] md:inline-flex"
                >
                  Mở toàn trang
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Khóa phiên</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {!authenticated ? (
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-[420px] rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_24px_70px_-32px_rgba(11,23,42,0.18)] sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B172A] text-white">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0284C7] uppercase">
                  Khu vực nội bộ
                </p>
                <h1 className="text-xl font-semibold tracking-tight text-[#0B172A]">
                  {loginHeading}
                </h1>
              </div>
            </div>

            <p className="mb-6 text-sm leading-relaxed text-slate-600">
              {loginDescription}
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor={`${slugId}-studio-username`}
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Tài khoản
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id={`${slugId}-studio-username`}
                    name="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Nhập tài khoản"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3.5 pl-10 text-base text-[#0B172A] transition outline-none focus:border-[#0284C7] focus:bg-white sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${slugId}-studio-password`}
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id={`${slugId}-studio-password`}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-11 pl-10 text-base text-[#0B172A] transition outline-none focus:border-[#0284C7] focus:bg-white sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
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
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0B172A] px-4 text-sm font-semibold text-white transition hover:bg-[#162742] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{authSubmitting ? "Đang xác thực..." : submitLabel}</span>
              </button>
            </form>
          </div>
        </main>
      ) : (
        <main className="flex flex-1 flex-col">
          <iframe
            title={iframeTitle}
            src={iframeSrc}
            className={`h-[calc(100dvh-57px)] w-full flex-1 border-0 ${surfaceBgClass}`}
          />
        </main>
      )}
    </div>
  );
}
