"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  Smartphone,
  Trash2,
} from "lucide-react";
import type { SiteConfig } from "@/types/site";
import type { ClientLead } from "@/lib/server-store";
import { cn } from "@/components/ui/cn";
import {
  FieldGroup,
  GLASS_SUBCARD,
  GlassInput,
  GlassSectionCard,
  PILL_SECONDARY,
  type ToastVariant,
} from "../AdminUi";

type LeadStatusFilter = "all" | ClientLead["status"];

const STATUS_META: Record<
  ClientLead["status"],
  { label: string; pillClass: string; activeClass: string }
> = {
  new: {
    label: "Mới gửi",
    pillClass: "border-sky-200 bg-sky-50 text-[#0369A1]",
    activeClass: "border-[#0284C7] bg-[#0284C7] text-white",
  },
  contacted: {
    label: "Đã liên hệ",
    pillClass: "border-amber-200 bg-amber-50 text-amber-800",
    activeClass: "border-amber-600 bg-amber-600 text-white",
  },
  done: {
    label: "Hoàn tất",
    pillClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    activeClass: "border-emerald-600 bg-emerald-600 text-white",
  },
};

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

function formatVietnameseTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ContactLeadsModule({
  draft,
  onChange,
  onNotify,
  onNewLeadsCount,
}: {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onNotify: (title: string, description?: string, variant?: ToastVariant) => void;
  onNewLeadsCount?: (count: number) => void;
}) {
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [hasFetchedLeads, setHasFetchedLeads] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [statusFilter, setStatusFilter] = useState<LeadStatusFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!hasFetchedLeads) return;
    onNewLeadsCount?.(leads.filter((l) => l.status === "new").length);
  }, [leads, hasFetchedLeads, onNewLeadsCount]);

  const fetchLeads = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingLeads(true);
      try {
        const res = await fetch("/api/leads", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            ok?: boolean;
            leads?: ClientLead[];
          };
          if (data.ok && Array.isArray(data.leads)) {
            setLeads(data.leads);
            setHasFetchedLeads(true);
          }
        }
      } catch {
        if (!silent) {
          onNotify(
            "Không thể tải hộp thư yêu cầu",
            "Kiểm tra kết nối máy chủ rồi bấm Làm mới.",
            "error",
          );
        }
      } finally {
        setLoadingLeads(false);
      }
    },
    [onNotify],
  );

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  const handleUpdateLeadStatus = async (
    id: string,
    status: ClientLead["status"],
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status } : l)),
        );
        onNotify(
          "Đã cập nhật trạng thái yêu cầu",
          STATUS_META[status].label,
          "success",
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteLead = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        onNotify("Đã xóa yêu cầu khỏi hộp thư", undefined, "info");
      }
    } finally {
      setBusyId(null);
    }
  };

  const setBrand = <K extends keyof SiteConfig["brand"]>(
    key: K,
    value: SiteConfig["brand"][K],
  ) => {
    onChange({ ...draft, brand: { ...draft.brand, [key]: value } });
  };

  const setContact = <K extends keyof SiteConfig["contact"]>(
    key: K,
    value: SiteConfig["contact"][K],
  ) => {
    onChange({ ...draft, contact: { ...draft.contact, [key]: value } });
  };

  const setSocials = <K extends keyof SiteConfig["socials"]>(
    key: K,
    value: SiteConfig["socials"][K],
  ) => {
    onChange({ ...draft, socials: { ...draft.socials, [key]: value } });
  };

  const filteredLeads =
    statusFilter === "all"
      ? leads
      : leads.filter((l) => l.status === statusFilter);

  const countByStatus = (st: ClientLead["status"]) =>
    leads.filter((l) => l.status === st).length;

  const brandNameMissing = !draft.brand.name.trim();
  const emailTrimmed = draft.contact.email.trim();
  const emailError = !emailTrimmed
    ? "Không được để trống"
    : !EMAIL_REGEX.test(emailTrimmed)
      ? "Email không đúng định dạng"
      : null;
  const zaloInvalid = Boolean(
    draft.contact.zaloUrl.trim() && !isValidHttpUrl(draft.contact.zaloUrl),
  );
  const whatsappInvalid = Boolean(
    draft.contact.whatsappUrl.trim() && !isValidHttpUrl(draft.contact.whatsappUrl),
  );
  const githubInvalid = Boolean(
    draft.socials.github.trim() && !isValidHttpUrl(draft.socials.github),
  );
  const linkedinInvalid = Boolean(
    draft.socials.linkedin.trim() && !isValidHttpUrl(draft.socials.linkedin),
  );

  return (
    <div className="space-y-5">
      {/* PART A: Brand & Contact Channels */}
      <GlassSectionCard
        title="Thương hiệu & Kênh Liên hệ"
        description="Đồng bộ tự động tới Thanh điều hướng, Chân trang và mục Liên hệ."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <FieldGroup label="Tên thương hiệu *" className="md:col-span-4">
            <GlassInput
              value={draft.brand.name}
              onChange={(e) => setBrand("name", e.target.value)}
              placeholder="PHD Developer"
              className={
                brandNameMissing
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : undefined
              }
            />
            {brandNameMissing && (
              <p className="text-[11.5px] font-medium text-red-600">
                Không được để trống
              </p>
            )}
          </FieldGroup>

          <FieldGroup label="Tên rút gọn" className="md:col-span-2">
            <GlassInput
              value={draft.brand.shortName}
              onChange={(e) => setBrand("shortName", e.target.value)}
              placeholder="PHD"
            />
          </FieldGroup>

          <FieldGroup label="Phụ đề thương hiệu" className="md:col-span-3">
            <GlassInput
              value={draft.brand.subtitle}
              onChange={(e) => setBrand("subtitle", e.target.value)}
              placeholder="SOFTWARE STUDIO"
            />
          </FieldGroup>

          <FieldGroup label="Tên miền chính" className="md:col-span-3">
            <GlassInput
              value={draft.brand.domain}
              onChange={(e) => setBrand("domain", e.target.value)}
              placeholder="phddeveloper.vn"
              className="font-mono text-[13px]"
            />
          </FieldGroup>

          <FieldGroup label="Email liên hệ *" className="md:col-span-4">
            <GlassInput
              type="email"
              value={draft.contact.email}
              onChange={(e) => setContact("email", e.target.value)}
              placeholder="hello@phddeveloper.vn"
              className={
                emailError
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : undefined
              }
            />
            {emailError && (
              <p className="text-[11.5px] font-medium text-red-600">
                {emailError}
              </p>
            )}
          </FieldGroup>

          <FieldGroup label="Liên kết Zalo" className="md:col-span-4">
            <GlassInput
              type="url"
              value={draft.contact.zaloUrl}
              onChange={(e) => setContact("zaloUrl", e.target.value)}
              placeholder="https://zalo.me/..."
              className={
                zaloInvalid
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : undefined
              }
            />
            {zaloInvalid && (
              <p className="text-[11.5px] font-medium text-red-600">
                Phải bắt đầu bằng http:// hoặc https://
              </p>
            )}
          </FieldGroup>

          <FieldGroup label="Liên kết WhatsApp" className="md:col-span-4">
            <GlassInput
              type="url"
              value={draft.contact.whatsappUrl}
              onChange={(e) => setContact("whatsappUrl", e.target.value)}
              placeholder="https://wa.me/..."
              className={
                whatsappInvalid
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : undefined
              }
            />
            {whatsappInvalid && (
              <p className="text-[11.5px] font-medium text-red-600">
                Phải bắt đầu bằng http:// hoặc https://
              </p>
            )}
          </FieldGroup>

          <FieldGroup label="GitHub URL" className="md:col-span-4">
            <GlassInput
              type="url"
              value={draft.socials.github}
              onChange={(e) => setSocials("github", e.target.value)}
              placeholder="https://github.com/..."
              className={
                githubInvalid
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : undefined
              }
            />
            {githubInvalid && (
              <p className="text-[11.5px] font-medium text-red-600">
                Phải bắt đầu bằng http:// hoặc https://
              </p>
            )}
          </FieldGroup>

          <FieldGroup label="LinkedIn URL" className="md:col-span-4">
            <GlassInput
              type="url"
              value={draft.socials.linkedin}
              onChange={(e) => setSocials("linkedin", e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className={
                linkedinInvalid
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : undefined
              }
            />
            {linkedinInvalid && (
              <p className="text-[11.5px] font-medium text-red-600">
                Phải bắt đầu bằng http:// hoặc https://
              </p>
            )}
          </FieldGroup>

          <FieldGroup label="Địa điểm" className="md:col-span-2">
            <GlassInput
              value={draft.contact.location}
              onChange={(e) => setContact("location", e.target.value)}
              placeholder="TP. Hồ Chí Minh"
            />
          </FieldGroup>

          <FieldGroup label="SLA phản hồi" className="md:col-span-2">
            <GlassInput
              value={draft.contact.responseSla}
              onChange={(e) => setContact("responseSla", e.target.value)}
              placeholder="Trong 2 giờ"
            />
          </FieldGroup>
        </div>
      </GlassSectionCard>

      {/* PART B: Live Leads Inbox */}
      <GlassSectionCard
        title="Hộp thư Yêu cầu Khách hàng"
        description="Tin nhắn gửi từ biểu mẫu & điện thoại Liên hệ ở Trang chủ."
        actions={
          <button
            type="button"
            onClick={() => void fetchLeads()}
            disabled={loadingLeads}
            className={PILL_SECONDARY}
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", loadingLeads && "animate-spin")}
            />
            <span>Làm mới</span>
          </button>
        }
      >
        {/* Filter Pills */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "Tất cả", count: leads.length },
              { id: "new", label: "Mới gửi", count: countByStatus("new") },
              {
                id: "contacted",
                label: "Đã liên hệ",
                count: countByStatus("contacted"),
              },
              { id: "done", label: "Hoàn tất", count: countByStatus("done") },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
                  active
                    ? "border-[#0B172A] bg-[#0B172A] text-white"
                    : "border-sky-950/[0.11] bg-white/85 text-slate-700 hover:border-[#0284C7]/45 hover:text-[#0284C7]",
                )}
              >
                <span>{item.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10.5px]",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-sky-100/80 text-slate-600",
                  )}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Leads List */}
        {loadingLeads ? (
          <div className="flex items-center justify-center gap-2.5 py-12 text-[13.5px] text-slate-500">
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#0284C7]" />
            <span>Đang tải hộp thư yêu cầu...</span>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className={cn(GLASS_SUBCARD, "flex flex-col items-center py-10 text-center")}>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100/80 text-[#0284C7]">
              <Inbox className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[14.5px] font-semibold text-[#0B172A]">
              {statusFilter === "all"
                ? "Chưa có yêu cầu nào gửi tới"
                : "Không có yêu cầu nào ở trạng thái này"}
            </p>
            <p className="mt-1 max-w-md text-[12.5px] text-slate-500">
              Khi khách nhắn tin trực tiếp trên màn hình iPhone tại mục Liên hệ ở Trang chủ, yêu cầu sẽ lập tức xuất hiện tại đây.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLeads.map((lead) => {
              const isBusy = busyId === lead.id;
              return (
                <article
                  key={lead.id}
                  className={cn(
                    GLASS_SUBCARD,
                    "p-4 sm:p-5 transition-opacity",
                    isBusy && "opacity-60",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            STATUS_META[lead.status].pillClass,
                          )}
                        >
                          {STATUS_META[lead.status].label}
                        </span>
                        <span className="rounded-full bg-sky-100/75 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0B172A]">
                          {lead.scope}
                        </span>
                        {lead.stageTitle && (
                          <span className="rounded-full border border-sky-950/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                            {lead.stageTitle}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{formatVietnameseTime(lead.createdAt)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Smartphone className="h-3.5 w-3.5" />
                          <span>
                            {lead.source === "iphone-contact"
                              ? "Điện thoại Liên hệ"
                              : "Biểu mẫu Liên hệ"}
                          </span>
                        </span>
                        {lead.contactInfo && (
                          <span className="inline-flex items-center gap-1 font-medium text-[#0B172A]">
                            <Mail className="h-3.5 w-3.5 text-[#0284C7]" />
                            <span>{lead.contactInfo}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Status Switcher + Delete */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(["new", "contacted", "done"] as const).map((st) => {
                        const active = lead.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleUpdateLeadStatus(lead.id, st)
                            }
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-all",
                              active
                                ? STATUS_META[st].activeClass
                                : "border-sky-950/[0.10] bg-white text-slate-600 hover:border-[#0284C7]/40 hover:text-[#0B172A]",
                            )}
                          >
                            {st === "done" && active && (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            <span>{STATUS_META[st].label}</span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteLead(lead.id)}
                        aria-label="Xóa yêu cầu này"
                        className="ml-1 flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-full border border-sky-950/[0.09] bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Message Body */}
                  <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-sky-950/[0.07] bg-white/90 px-3.5 py-3 text-[13.5px] leading-relaxed text-[#0B172A]">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                    <p className="whitespace-pre-wrap">{lead.message}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </GlassSectionCard>
    </div>
  );
}
