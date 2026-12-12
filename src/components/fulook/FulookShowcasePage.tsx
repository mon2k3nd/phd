"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowDownToLine, ArrowRight, Check, Copy, Smartphone } from "lucide-react";
import { FULOOK_META, FULOOK_STAMP_STYLES, FULOOK_THEMES } from "@/data/fulook-data";
import { cn } from "@/components/ui/cn";

const PLAY_STORE_URL = "https://play.google.com/store/apps";

const CORE_PILLARS = [
  {
    num: "01",
    title: "Đóng dấu tự động khi chụp",
    desc: "Thời gian, địa chỉ thực tế và logo riêng được gắn gọn gàng lên ảnh hoặc video ngay khoảnh khắc bấm máy.",
  },
  {
    num: "02",
    title: "Chụp chuẩn kể cả khi mất mạng",
    desc: "Dữ liệu địa danh và bản đồ khu vực lưu sẵn trên thiết bị, giữ tốc độ ghi hình ổn định tại vùng không có sóng.",
  },
  {
    num: "03",
    title: "Quét tài liệu & xuất PDF",
    desc: "Căn thẳng giấy tờ trong một chạm, làm rõ chữ ký và gộp ảnh hiện trường thành tệp PDF để gửi bàn giao ngay.",
  },
] as const;

function ScannableQr({ value, size = 136 }: { value: string; size?: number }) {
  const [svgMarkup, setSvgMarkup] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, {
      type: "svg",
      margin: 1,
      width: size,
      color: { dark: "#0B172A", light: "#FFFFFF" },
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (!svgMarkup) {
    return <div style={{ width: size, height: size }} className="rounded-xl bg-white/90" />;
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="overflow-hidden rounded-xl bg-white p-1.5 shadow-sm [&>svg]:h-full [&>svg]:w-full"
      aria-label={`Mã QR tải ứng dụng Fulook (${value})`}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

export function FulookShowcasePage() {
  const [activeStamp, setActiveStamp] = useState(0);
  const [activeTheme, setActiveTheme] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const downloadTargetUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/fulook#tai-app`
      : PLAY_STORE_URL;

  const handleCopyDownloadLink = async () => {
    try {
      await navigator.clipboard.writeText(PLAY_STORE_URL);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const selectedStamp = FULOOK_STAMP_STYLES[activeStamp] ?? FULOOK_STAMP_STYLES[0];
  const selectedTheme = FULOOK_THEMES[activeTheme] ?? FULOOK_THEMES[0];

  return (
    <div className="relative pt-28 pb-24 sm:pt-36 lg:pb-32">
      <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* HERO: Open-Sky Editorial Typography (Left) + Real Fulook Phone Screenshot (Right) */}
        <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={FULOOK_META.iconPath}
                alt="Fulook"
                className="h-12 w-12 rounded-[13px] border border-white/60 bg-white object-cover shadow-[0_10px_26px_rgba(12,74,110,0.16)]"
              />
              <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0369A1] [text-shadow:0_1px_12px_rgba(255,255,255,0.9)]">
                Fulook · Camera GPS
              </span>
            </div>

            <h1 className="mt-6 text-[38px] leading-[1.04] font-bold tracking-[-0.038em] text-[#0B172A] [text-shadow:0_2px_24px_rgba(255,255,255,0.75)] sm:text-[52px] xl:text-[60px]">
              Ảnh chụp thực địa,
              <br />
              đúng giờ &amp; đúng nơi.
            </h1>

            <p className="mt-5 max-w-[540px] text-[16.5px] leading-[1.68] text-[#1E3A5F]/90 [text-shadow:0_1px_16px_rgba(255,255,255,0.85)] sm:text-[18px]">
              Chụp ảnh, quay video đóng dấu thời gian và địa chỉ GPS tự động —
              vận hành ổn định ngay cả khi không có sóng mạng.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#tai-app"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0B172A] px-6 text-[14px] font-semibold text-white shadow-[0_14px_30px_rgba(11,23,42,0.22)] transition-colors hover:bg-[#0284C7]"
              >
                <ArrowDownToLine className="h-4 w-4" />
                <span>Tải trên Google Play (CH Play)</span>
              </a>

              <a
                href="#tai-app"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-sky-950/12 bg-white/82 px-5 text-[14px] font-semibold text-[#0B172A] backdrop-blur-xl transition-colors hover:bg-white"
              >
                <Smartphone className="h-4 w-4 text-[#0284C7]" />
                <span>App Store (iOS)</span>
              </a>

              <Link
                href="/fulook/privacy-policy"
                className="inline-flex h-12 items-center gap-1.5 px-2 text-[13.5px] font-semibold text-[#0B172A]/80 transition-colors hover:text-[#0284C7]"
              >
                <span>Chính sách quyền riêng tư</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Bare Floating Phone with Real Fulook Screenshot */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[300px] rounded-[44px] border-[8px] border-[#1F242C] bg-[#1F242C] p-1 shadow-[0_38px_80px_-14px_rgba(7,18,38,0.44),0_12px_28px_rgba(7,18,38,0.20)]">
              <div className="relative overflow-hidden rounded-[36px] bg-[#0B172A]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/fulook/screen-camera.jpg"
                  alt="Màn hình chụp ảnh thực tế trên ứng dụng Fulook"
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: 3 Restrained Glass Pillars (No icon-box spam) */}
        <section
          id="tinh-nang"
          className="mt-24 scroll-mt-24 grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          {CORE_PILLARS.map((item) => (
            <div
              key={item.num}
              className="rounded-[26px] border border-sky-950/[0.09] bg-white/84 p-7 shadow-[0_14px_38px_rgba(12,74,110,0.08)] ring-1 ring-inset ring-white/95 backdrop-blur-2xl"
            >
              <span className="font-mono text-[12px] font-semibold text-[#0284C7]">
                {item.num}
              </span>
              <h2 className="mt-3 text-[19px] font-bold tracking-[-0.02em] text-[#0B172A]">
                {item.title}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.68] text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        {/* SECTION 3: Compact Interactive Stamp & Eye-Comfort Switcher */}
        <section
          id="mau-tem"
          className="mt-12 scroll-mt-24 rounded-[28px] border border-sky-950/[0.09] bg-white/84 p-6 shadow-[0_16px_44px_rgba(12,74,110,0.09)] ring-1 ring-inset ring-white/95 backdrop-blur-2xl sm:p-9"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[22px] font-bold tracking-[-0.025em] text-[#0B172A] sm:text-[26px]">
                5 mẫu tem tùy biến &amp; 3 chế độ dịu mắt
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.65] text-slate-600">
                {selectedStamp.desc} Giao diện{" "}
                <strong className="font-semibold text-[#0B172A]">
                  {selectedTheme.name}
                </strong>
                : {selectedTheme.note.toLowerCase()}.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {FULOOK_STAMP_STYLES.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStamp(idx)}
                    className={cn(
                      "cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-colors",
                      activeStamp === idx
                        ? "bg-[#0B172A] text-white"
                        : "border border-sky-950/10 bg-white/90 text-[#0B172A] hover:bg-sky-50",
                    )}
                  >
                    {st.short}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-sky-950/[0.08] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Nền hiển thị trong ứng dụng
              </span>
              <div className="flex flex-wrap gap-2.5">
                {FULOOK_THEMES.map((theme, idx) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setActiveTheme(idx)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-all",
                      activeTheme === idx
                        ? "border-[#0284C7] bg-sky-50 text-[#0B172A]"
                        : "border-sky-950/10 bg-white/90 text-slate-700 hover:bg-sky-50/50",
                    )}
                  >
                    <span
                      style={{ backgroundColor: theme.bgHex }}
                      className="h-4 w-4 rounded-full border border-slate-900/20"
                    />
                    <span>{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Single Clean Download + QR Block */}
        <section
          id="tai-app"
          className="mt-12 scroll-mt-24 rounded-[30px] border border-white/15 bg-[#0B172A]/90 p-7 text-white shadow-[0_24px_64px_rgba(11,23,42,0.26)] backdrop-blur-2xl sm:p-10"
        >
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-[580px]">
              <h2 className="text-[28px] leading-[1.15] font-bold tracking-[-0.03em] sm:text-[34px]">
                Quét mã QR để tải Fulook trên điện thoại
              </h2>
              <p className="mt-3 text-[15px] leading-[1.68] text-slate-300">
                Dùng miễn phí ngay không cần tài khoản. Hướng camera điện thoại
                vào mã QR bên cạnh hoặc mở trực tiếp từ Google Play.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-bold text-[#0B172A] transition-colors hover:bg-sky-100"
                >
                  <Smartphone className="h-4 w-4 text-[#0284C7]" />
                  <span>Google Play (CH Play)</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyDownloadLink}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/15"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-300" />
                      <span>Đã sao chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Sao chép link tải</span>
                    </>
                  )}
                </button>

                <Link
                  href="/fulook/privacy-policy"
                  className="px-2 text-[13.5px] font-semibold text-sky-300 hover:underline"
                >
                  Chính sách quyền riêng tư →
                </Link>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-center gap-2 self-center rounded-2xl bg-white p-3 text-[#0B172A] shadow-xl lg:self-auto">
              <ScannableQr value={downloadTargetUrl} size={136} />
              <span className="font-mono text-[10.5px] font-semibold text-slate-600">
                Android &amp; iOS
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
