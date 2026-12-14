"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { scrollToSection } from "@/lib/scroll-to";
import { triggerButtonPulse } from "@/components/ui/tactile-press";

interface ServiceDef {
  id: "mvp" | "saas" | "mobile" | "enterprise";
  title: string;
  timeline: string;
  summary: string;
  output: string;
}

const SERVICES: ServiceDef[] = [
  {
    id: "mvp",
    title: "MVP Startup",
    timeline: "4 – 6 tuần",
    summary:
      "Từ ý tưởng thành sản phẩm chạy thật để thử nghiệm thị trường và gọi vốn.",
    output: "UI/UX · Sản phẩm lõi · Deploy production",
  },
  {
    id: "saas",
    title: "Web App & SaaS",
    timeline: "4 – 10 tuần",
    summary:
      "Nền tảng quản trị, phân quyền đa vai trò, thanh toán và API tốc độ cao.",
    output: "Next.js · Backend API · Database chuẩn hóa",
  },
  {
    id: "mobile",
    title: "Mobile App iOS & Android",
    timeline: "5 – 10 tuần",
    summary:
      "Ứng dụng đa nền tảng mượt mà, đồng bộ real-time, đưa lên Store trọn gói.",
    output: "iOS & Android · Push · App Store & CH Play",
  },
  {
    id: "enterprise",
    title: "Hệ thống Doanh nghiệp",
    timeline: "Linh hoạt",
    summary:
      "Số hóa quy trình nội bộ (ERP/CRM) hoặc tái cấu trúc hệ thống cũ đang chậm.",
    output: "Kiến trúc chịu tải · Tích hợp API · Tài liệu",
  },
];

export function ServicesBand() {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      style={{ contain: "layout style" }}
      className="relative flex min-h-screen flex-col justify-center bg-transparent py-[clamp(48px,6.5vw,120px)]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-[clamp(16px,4vw,64px)]">
        <div className="max-w-3xl">
          <h2
            id="services-heading"
            style={{
              color: "var(--sky-scene-ink)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="text-[clamp(28px,4vw,52px)] leading-[1.03] font-semibold tracking-[-0.035em]"
          >
            Dịch vụ triển khai.
          </h2>

          <p
            style={{
              color: "var(--sky-scene-muted)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="mt-4 text-pretty text-[15.5px] leading-relaxed font-medium"
          >
            Trực tiếp thiết kế, lập trình và bàn giao trọn vẹn sản phẩm — không qua nhiều tầng trung gian.
          </p>
        </div>

        <div
          data-surface="content"
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:pb-0 lg:grid-cols-4 lg:gap-6"
        >
          {SERVICES.map((item) => {
            const expanded = Boolean(expandedIds[item.id]);
            return (
              <article
                key={item.id}
                style={{
                  backgroundColor: "var(--sky-card-bg)",
                  borderColor: "var(--sky-card-border)",
                  color: "var(--sky-card-ink)",
                }}
                className="group flex w-[85vw] max-w-[340px] shrink-0 snap-center flex-col justify-between rounded-[24px] border p-6 shadow-[0_14px_38px_rgba(12,74,110,0.09)] transition-[transform,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(12,74,110,0.14)] md:w-auto md:max-w-none md:shrink md:p-6"
              >
                <div>
                  <div className="flex items-center justify-start">
                    <span
                      style={{
                        backgroundColor: "var(--sky-card-pill)",
                        borderColor: "var(--sky-card-border)",
                        color: "var(--sky-card-muted)",
                      }}
                      className="rounded-full border px-3 py-1 text-[12.5px] font-medium"
                    >
                      {item.timeline}
                    </span>
                  </div>

                  <h3
                    style={{ color: "var(--sky-card-ink)" }}
                    className="mt-4 text-[21px] font-semibold tracking-[-0.025em] sm:text-[22px]"
                  >
                    {item.title}
                  </h3>

                  <p
                    style={{ color: "var(--sky-card-muted)" }}
                    className={`mt-2.5 text-[14.5px] leading-[1.65] ${expanded ? "" : "line-clamp-2 md:line-clamp-none"}`}
                  >
                    {item.summary}
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleExpand(item.id)}
                    className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center text-[13px] font-semibold text-[#0284C7] md:hidden"
                  >
                    {expanded ? "Thu gọn" : "Xem thêm"}
                  </button>
                </div>

                <div
                  style={{ borderColor: "var(--sky-card-divider)" }}
                  className="mt-5 flex flex-col items-start justify-between gap-3 border-t pt-4"
                >
                  <span
                    style={{ color: "var(--sky-card-accent)" }}
                    className={`text-[12.5px] font-medium ${expanded ? "block" : "hidden md:block"}`}
                  >
                    {item.output}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      triggerButtonPulse(e, "dark");
                      scrollToSection("contact");
                    }}
                    style={{
                      backgroundColor: "var(--sky-card-pill)",
                      borderColor: "var(--sky-card-border)",
                      color: "var(--sky-card-ink)",
                    }}
                    className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span>Trao đổi dự án</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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
