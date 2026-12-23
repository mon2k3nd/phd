"use client";

import { ArrowUpRight } from "lucide-react";
import { scrollToSection } from "@/lib/scroll-to";
import { dispatchContactPreset } from "@/lib/contact-preset";
import { triggerButtonPulse } from "@/components/ui/tactile-press";

interface ServiceDef {
  id: "mvp" | "saas" | "mobile" | "enterprise";
  title: string;
  timeline: string;
  summary: string;
  output: string;
  scope: string;
  ctaLabel: string;
}

const SERVICES: ServiceDef[] = [
  {
    id: "mvp",
    title: "MVP Startup",
    timeline: "4 – 6 tuần",
    summary:
      "Từ ý tưởng thành sản phẩm chạy thật để thử nghiệm thị trường và gọi vốn.",
    output: "UI/UX · Sản phẩm lõi · Deploy production",
    scope: "MVP / Tư vấn",
    ctaLabel: "Ước tính MVP",
  },
  {
    id: "saas",
    title: "Web App & SaaS",
    timeline: "4 – 10 tuần",
    summary:
      "Nền tảng quản trị, phân quyền đa vai trò, thanh toán và API tốc độ cao.",
    output: "Next.js · Backend API · Database chuẩn hóa",
    scope: "Web & SaaS",
    ctaLabel: "Trao đổi Web & SaaS",
  },
  {
    id: "mobile",
    title: "Mobile App iOS & Android",
    timeline: "5 – 10 tuần",
    summary:
      "Ứng dụng đa nền tảng mượt mà, đồng bộ real-time, đưa lên Store trọn gói.",
    output: "iOS & Android · Push · App Store & CH Play",
    scope: "Mobile App",
    ctaLabel: "Trao đổi Mobile App",
  },
  {
    id: "enterprise",
    title: "Hệ thống Doanh nghiệp",
    timeline: "Linh hoạt",
    summary:
      "Số hóa quy trình nội bộ (ERP/CRM) hoặc tái cấu trúc hệ thống cũ đang chậm.",
    output: "Kiến trúc chịu tải · Tích hợp API · Tài liệu",
    scope: "Hệ thống DN",
    ctaLabel: "Tư vấn hệ thống",
  },
];

export function ServicesBand() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      style={{ contain: "layout style" }}
      className="relative flex flex-col justify-center bg-transparent py-10 sm:min-h-screen sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1560px] px-4 sm:px-10 lg:px-14 xl:px-16">
        <div className="max-w-3xl">
          <h2
            id="services-heading"
            style={{
              color: "var(--sky-scene-ink)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="text-[24px] leading-[1.06] font-semibold tracking-[-0.035em] sm:text-[38px] lg:text-[36px] xl:text-[46px]"
          >
            Dịch vụ triển khai.
          </h2>

          <p
            style={{
              color: "var(--sky-scene-muted)",
              textShadow: "0 1px 14px rgba(7,18,38,0.28), var(--sky-scene-shadow)",
            }}
            className="mt-2 text-pretty text-[13px] leading-[1.5] font-medium sm:mt-4 sm:text-[15.5px] sm:leading-relaxed"
          >
            Trực tiếp thiết kế, lập trình và bàn giao trọn vẹn sản phẩm — không qua nhiều tầng trung gian.
          </p>
        </div>

        <div
          data-surface="content"
          className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-5 lg:gap-6"
        >
          {SERVICES.map((item) => {
            return (
              <article
                key={item.id}
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                  color: "var(--sky-card-ink)",
                }}
                className="group flex flex-col justify-between rounded-[16px] border p-3 shadow-[0_14px_38px_rgba(12,74,110,0.09)] transition-[transform,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(12,74,110,0.14)] sm:rounded-[24px] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-start">
                    <span
                      style={{
                        backgroundColor: "var(--sky-card-pill)",
                        borderColor: "var(--sky-card-border)",
                        color: "var(--sky-card-muted)",
                      }}
                      className="rounded-full border px-2 py-0.5 text-[10.5px] font-medium sm:px-3 sm:py-1 sm:text-[12.5px]"
                    >
                      {item.timeline}
                    </span>
                  </div>

                  <h3
                    style={{ color: "var(--sky-card-ink)" }}
                    className="mt-2 text-[14px] leading-snug font-semibold tracking-[-0.02em] sm:mt-4 sm:text-[24px]"
                  >
                    {item.title}
                  </h3>

                  <p
                    style={{ color: "var(--sky-card-muted)" }}
                    className="mt-1 text-[11.5px] leading-[1.45] sm:mt-2.5 sm:text-[14.5px] sm:leading-[1.65]"
                  >
                    {item.summary}
                  </p>
                </div>

                <div
                  style={{ borderColor: "var(--sky-card-divider)" }}
                  className="mt-2.5 flex flex-col items-start justify-between gap-2 border-t pt-2.5 sm:mt-6 sm:flex-row sm:items-center sm:gap-3 sm:pt-4"
                >
                  <span
                    style={{ color: "var(--sky-card-accent)" }}
                    className="hidden text-[12.5px] font-medium sm:inline"
                  >
                    {item.output}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      triggerButtonPulse(e, "dark");
                      dispatchContactPreset({
                        scope: item.scope,
                        noteHint: `Mô tả ngắn về nhu cầu ${item.title} (${item.timeline})...`,
                      });
                      scrollToSection("contact-form");
                    }}
                    style={{
                      color: "var(--sky-card-ink)",
                    }}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-[12px] font-semibold transition-opacity hover:opacity-75 sm:text-[13.5px]"
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
