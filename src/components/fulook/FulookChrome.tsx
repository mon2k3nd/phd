"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowDownToLine, Menu, ShieldCheck, X } from "lucide-react";
import { FULOOK_META } from "@/data/fulook-data";
import { cn } from "@/components/ui/cn";

const FULOOK_NAV = [
  { href: "/fulook#tinh-nang", label: "Tính năng" },
  { href: "/fulook#mau-tem", label: "Mẫu tem" },
  { href: "/fulook#tai-app", label: "Tải ứng dụng" },
  { href: "/fulook/privacy-policy", label: "Quyền riêng tư" },
] as const;

export function FulookHeader() {
  const pathname = usePathname();
  const isPrivacy = pathname?.startsWith("/fulook/privacy");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isDock = scrolled || mobileOpen;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-3.5 sm:px-10 sm:pt-4 lg:px-14 xl:px-16 print:hidden">
      <div className="mx-auto flex w-full max-w-[1560px] justify-center">
        <div
          className={cn(
            "pointer-events-auto relative flex items-center rounded-full border transition-[background-color,border-color,box-shadow,padding,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isDock
              ? "h-12 w-full justify-between border-[#0B172A]/[0.10] bg-white/88 px-4 text-[#0B172A] shadow-[0_14px_38px_-6px_rgba(2,6,23,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-[24px] backdrop-saturate-[180%] md:h-[48px] md:w-auto md:gap-6 md:px-5"
              : "h-12 w-full justify-between border-transparent bg-transparent px-0 text-[#0B172A] shadow-none md:h-[58px]",
          )}
        >
          {/* Fulook Brand Logo */}
          <Link
            href="/fulook"
            className="flex shrink-0 items-center gap-2.5 text-[#0B172A] transition-opacity hover:opacity-85"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={FULOOK_META.iconPath}
              alt="Fulook"
              className="h-8 w-8 rounded-[9px] border border-[#0B172A]/10 bg-white object-cover shadow-xs"
            />
            <span className="text-[15.5px] font-bold tracking-[-0.028em] [text-shadow:0_1px_14px_rgba(255,255,255,0.65)]">
              Fulook
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Điều hướng Fulook"
            className="hidden items-center gap-1 md:flex"
          >
            {FULOOK_NAV.map((item) => {
              const active =
                item.href === "/fulook/privacy-policy" && isPrivacy;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors",
                    active
                      ? "bg-[#0B172A] text-white"
                      : "text-[#0B172A]/80 hover:bg-white/60 hover:text-[#0284C7]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <Link
              href="/fulook#tai-app"
              className="hidden h-9 items-center gap-1.5 rounded-full bg-[#0B172A] px-4 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_rgba(11,23,42,0.18)] transition-colors hover:bg-[#0284C7] sm:inline-flex"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              <span>Tải ứng dụng</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Đóng menu Fulook" : "Mở menu Fulook"}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0B172A]/12 bg-white/85 text-[#0B172A] backdrop-blur-md md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1560px] rounded-[24px] border border-[#0B172A]/10 bg-white/95 p-4 shadow-[0_20px_50px_rgba(12,74,110,0.18)] backdrop-blur-2xl md:hidden">
          <div className="flex flex-col gap-1">
            {FULOOK_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-[#0B172A] hover:bg-sky-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/fulook#tai-app"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0B172A] text-[13.5px] font-semibold text-white"
            >
              <ArrowDownToLine className="h-4 w-4" />
              <span>Tải Fulook ngay</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function FulookFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/15 bg-[#0B172A]/82 text-white backdrop-blur-2xl print:hidden">
      <div className="mx-auto w-full max-w-[1560px] px-6 pt-12 pb-8 sm:px-10 lg:px-14 xl:px-16">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          {/* Brand */}
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={FULOOK_META.iconPath}
              alt="Fulook Icon"
              className="h-11 w-11 rounded-[12px] border border-white/15 bg-white object-cover shadow-md"
            />
            <div>
              <div className="text-[17px] font-bold tracking-[-0.025em]">
                Fulook
              </div>
              <div className="text-[12.5px] text-slate-300">
                Camera GPS gắn thời gian, địa điểm &amp; quét tài liệu
              </div>
            </div>
          </div>

          {/* Center Nav Links */}
          <nav
            aria-label="Liên kết chân trang Fulook"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] font-medium text-slate-200"
          >
            <Link href="/fulook#tinh-nang" className="hover:text-sky-300">
              Tính năng
            </Link>
            <Link href="/fulook#mau-tem" className="hover:text-sky-300">
              Mẫu tem
            </Link>
            <Link href="/fulook#tai-app" className="hover:text-sky-300">
              Tải ứng dụng
            </Link>
            <Link
              href="/fulook/privacy-policy"
              className="inline-flex items-center gap-1.5 font-semibold text-sky-300 hover:text-sky-200"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Chính sách quyền riêng tư</span>
            </Link>
          </nav>

          {/* Back to studio */}
          <Link
            href="/"
            className="text-[13px] font-medium text-slate-300 transition-colors hover:text-white"
          >
            Phát triển bởi PHD Developer ↗
          </Link>
        </div>

        {/* Signature large watermark matching homepage footer */}
        <div
          aria-hidden="true"
          className="mt-8 select-none text-center font-extrabold tracking-[-0.04em] text-white/[0.06] text-[clamp(3rem,12vw,9.5rem)] leading-[0.88]"
        >
          FULOOK
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[12px] text-slate-400">
          <span>© 2026 Fulook. Bảo lưu mọi quyền.</span>
          <span className="font-mono">Android &amp; iOS · v{FULOOK_META.version}</span>
        </div>
      </div>
    </footer>
  );
}
