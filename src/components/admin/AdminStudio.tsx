"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Cpu,
  Download,
  GitBranch,
  Inbox,
  Laptop,
  RotateCcw,
  Save,
  Sparkles,
  Undo2,
} from "lucide-react";
import { DEFAULT_SITE_CONFIG } from "@/data/site-config";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { validateSiteConfig } from "@/lib/admin-validation";
import { cn } from "@/components/ui/cn";
import type { SiteConfig } from "@/types/site";
import type { ClientLead } from "@/lib/server-store";
import {
  ArchitecturalMark,
  GLASS_PANEL,
  PILL_PRIMARY,
  PILL_SECONDARY,
  ToastStack,
  type AdminToast,
  type ToastVariant,
} from "./AdminUi";
import { RestoreModal } from "./AdminModals";
import { ProjectsModule } from "./modules/ProjectsModule";
import { HeroPortraitModule } from "./modules/HeroPortraitModule";
import { SdlcStagesModule } from "./modules/SdlcStagesModule";
import { ArsenalTechModule } from "./modules/ArsenalTechModule";
import { ContactLeadsModule } from "./modules/ContactLeadsModule";

type ModuleId = "projects" | "hero" | "sdlc" | "arsenal" | "contact";

interface ModuleDef {
  id: ModuleId;
  label: string;
  shortLabel: string;
  subtitle: string;
  Icon: ComponentType<{ className?: string }>;
}

const ADMIN_MODULES: readonly ModuleDef[] = [
  {
    id: "projects",
    label: "Dự án & Thiết bị",
    shortLabel: "Dự án",
    subtitle: "iPhone · iPad · PC",
    Icon: Laptop,
  },
  {
    id: "hero",
    label: "Hero & Chân dung",
    shortLabel: "Hero",
    subtitle: "Tiêu đề & ảnh kép",
    Icon: Sparkles,
  },
  {
    id: "sdlc",
    label: "Quy trình 7 bước",
    shortLabel: "Quy trình",
    subtitle: "SDLC mục Liên hệ",
    Icon: GitBranch,
  },
  {
    id: "arsenal",
    label: "Kiến trúc & Kỹ thuật",
    shortLabel: "Kỹ thuật",
    subtitle: "3 chỉ số & 8 công nghệ",
    Icon: Cpu,
  },
  {
    id: "contact",
    label: "Liên hệ & Hộp thư",
    shortLabel: "Liên hệ",
    subtitle: "Thương hiệu & Leads",
    Icon: Inbox,
  },
] as const;

export function AdminStudio() {
  const {
    config,
    hydrated,
    syncStatus,
    updateConfig,
    resetConfig,
    exportJson,
    importJson,
  } = useSiteConfig();
  const reduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<ModuleId>("projects");
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [toasts, setToasts] = useState<AdminToast[]>([]);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0);

  const syncedOnHydrate = useRef(false);
  const syncNextExternal = useRef(false);

  useEffect(() => {
    if (hydrated && !syncedOnHydrate.current) {
      syncedOnHydrate.current = true;
      setDraft(config);
      return;
    }
    if (syncNextExternal.current) {
      syncNextExternal.current = false;
      setDraft(config);
    }
  }, [hydrated, config]);

  // Lightweight unread leads counter for sidebar badge
  useEffect(() => {
    let active = true;
    fetch("/api/leads", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; leads?: ClientLead[] } | null) => {
        if (active && data?.ok && Array.isArray(data.leads)) {
          setNewLeadsCount(data.leads.filter((l) => l.status === "new").length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastVariant = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, title, description, variant },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [],
  );

  const validation = useMemo(() => validateSiteConfig(draft), [draft]);

  const hasUnsavedChanges = useMemo(() => {
    if (!hydrated) return false;
    return JSON.stringify(draft) !== JSON.stringify(config);
  }, [draft, config, hydrated]);

  const handleSave = useCallback(() => {
    if (!validation.valid) {
      const firstBadTab = ADMIN_MODULES.find(
        (m) => validation.byTab[m.id].length > 0,
      )?.id;
      if (firstBadTab) {
        setActiveTab(firstBadTab);
      }
      const previewMsgs = validation.issues
        .slice(0, 2)
        .map((i) => i.message)
        .join("; ");
      const extraCount = validation.issues.length - 2;
      pushToast(
        `Chưa thể lưu: ${previewMsgs}`,
        extraCount > 0
          ? `Còn ${extraCount} mục khác cần hoàn thiện trước khi xuất bản.`
          : "Vui lòng điền đầy đủ các trường bắt buộc được đánh dấu đỏ.",
        "error",
      );
      return;
    }

    syncNextExternal.current = false;
    updateConfig(() => draft);
    pushToast(
      "Đã lưu & xuất bản lên website",
      "Mọi thay đổi đã được đồng bộ thẳng lên máy chủ cho tất cả khách truy cập.",
      "success",
    );
  }, [draft, updateConfig, pushToast, validation]);

  const handleDiscard = useCallback(() => {
    setDraft(config);
    pushToast(
      "Đã hoàn tác thay đổi",
      "Bản nháp đã quay về phiên bản đã xuất bản gần nhất.",
      "info",
    );
  }, [config, pushToast]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (hasUnsavedChanges) {
          handleSave();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave, hasUnsavedChanges]);

  const handleBackupDownload = useCallback(() => {
    const json = exportJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `phd-website-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    pushToast(
      "Đã tải bản sao lưu JSON",
      hasUnsavedChanges
        ? "Lưu ý: Tệp sao lưu lấy từ bản đã lưu gần nhất."
        : "Tệp sao lưu đầy đủ đã được lưu về máy tính.",
      "success",
    );
  }, [exportJson, hasUnsavedChanges, pushToast]);

  const handleImportJson = useCallback(
    (raw: string) => {
      const result = importJson(raw);
      if (result.ok) {
        syncNextExternal.current = true;
        pushToast(
          "Đã khôi phục cấu hình từ JSON",
          "Toàn bộ nội dung website đã được cập nhật và đồng bộ lên máy chủ.",
          "success",
        );
      } else {
        pushToast(
          "Khôi phục JSON thất bại",
          result.error ?? "Định dạng tệp JSON không hợp lệ.",
          "error",
        );
      }
      return result;
    },
    [importJson, pushToast],
  );

  const handleResetDefaults = useCallback(() => {
    syncNextExternal.current = false;
    resetConfig();
    setDraft(DEFAULT_SITE_CONFIG);
    pushToast(
      "Đã khôi phục cấu hình mặc định",
      "Website đã quay về nội dung chuẩn ban đầu.",
      "info",
    );
  }, [resetConfig, pushToast]);

  const statusPill = useMemo(() => {
    if (hasUnsavedChanges) {
      return {
        label: "Chưa lưu thay đổi",
        dotClass: "bg-amber-500",
        wrapClass: "border-amber-300/75 bg-amber-50/90 text-amber-900",
      };
    }
    if (syncStatus === "saving") {
      return {
        label: "Đang đồng bộ...",
        dotClass: "bg-[#0284C7] animate-pulse",
        wrapClass: "border-sky-300/70 bg-sky-50/90 text-[#0369A1]",
      };
    }
    if (syncStatus === "saved-local") {
      return {
        label: "Đã lưu cục bộ",
        dotClass: "bg-sky-500",
        wrapClass: "border-sky-950/[0.10] bg-white/85 text-slate-700",
      };
    }
    return {
      label: "Đã đồng bộ Server",
      dotClass: "bg-emerald-500",
      wrapClass: "border-emerald-200/80 bg-emerald-50/85 text-emerald-800",
    };
  }, [hasUnsavedChanges, syncStatus]);

  const getBadge = (id: ModuleId): string | null => {
    if (id === "projects") return String((draft.showcaseProjects ?? []).length);
    if (id === "sdlc") return String((draft.sdlcStages ?? []).length);
    if (id === "arsenal") return String((draft.arsenalNodes ?? []).length);
    if (id === "contact" && newLeadsCount > 0) return `${newLeadsCount} mới`;
    return null;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-surface="content"
        className="relative min-h-dvh pb-28 text-[#0B172A]"
      >
        {/* STICKY TOP COMMAND BAR */}
        <header className="sticky top-0 z-40 px-4 pt-3.5 sm:px-8 lg:px-10">
          <div
            className={cn(
              GLASS_PANEL,
              "mx-auto flex w-full max-w-[1560px] flex-wrap items-center justify-between gap-3 rounded-[24px] px-4 py-3 sm:px-6",
            )}
          >
            {/* Left: Brand Monogram + h1 + Live Sync Pill */}
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <Link
                href="/"
                prefetch={false}
                className="inline-flex shrink-0 items-center gap-2 text-[#0B172A] transition-opacity hover:opacity-80"
              >
                <ArchitecturalMark accentColor="#0284C7" size={20} />
                <span className="hidden text-[14px] font-semibold tracking-[-0.025em] sm:inline">
                  {draft.brand.name || "PHD Developer"}
                </span>
              </Link>

              <span
                aria-hidden="true"
                className="hidden h-4 w-px bg-sky-950/[0.14] sm:block"
              />

              <h1 className="truncate text-[16px] font-semibold tracking-[-0.025em] text-[#0B172A] sm:text-[18px]">
                Quản trị Website
              </h1>

              <span
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold md:inline-flex",
                  statusPill.wrapClass,
                )}
              >
                <span
                  className={cn("h-1.5 w-1.5 rounded-full", statusPill.dotClass)}
                />
                <span>{statusPill.label}</span>
              </span>

              {!validation.valid && (
                <button
                  type="button"
                  onClick={() => {
                    const firstBadTab = ADMIN_MODULES.find(
                      (m) => validation.byTab[m.id].length > 0,
                    )?.id;
                    if (firstBadTab) setActiveTab(firstBadTab);
                  }}
                  title={validation.issues.map((i) => i.message).join("\n")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50/95 px-2.5 py-1 text-[11.5px] font-semibold text-red-700 transition hover:bg-red-100"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                  <span>{validation.issues.length} mục cần sửa</span>
                </button>
              )}
            </div>

            {/* Right: Save & Publish, Undo, Backup, Restore, View Home */}
            <div className="flex flex-wrap items-center gap-2">
              {hasUnsavedChanges && (
                <button
                  type="button"
                  onClick={handleDiscard}
                  className={cn(PILL_SECONDARY, "px-3.5 py-2")}
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>Hoàn tác</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={!hasUnsavedChanges}
                className={cn(
                  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200",
                  hasUnsavedChanges
                    ? "bg-[#0B172A] text-white shadow-[0_10px_26px_rgba(2,132,199,0.28)] ring-2 ring-[#0284C7]/25 hover:bg-[#0284C7] active:scale-[0.98]"
                    : "cursor-default border border-sky-950/[0.10] bg-white/70 text-slate-400",
                )}
              >
                <Save className="h-3.5 w-3.5" />
                <span>Lưu &amp; Xuất bản</span>
              </button>

              <button
                type="button"
                onClick={handleBackupDownload}
                title="Tải tệp sao lưu JSON"
                className={cn(PILL_SECONDARY, "px-3 py-2")}
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sao lưu</span>
              </button>

              <button
                type="button"
                onClick={() => setRestoreOpen(true)}
                title="Nhập JSON hoặc khôi phục mặc định"
                className={cn(PILL_SECONDARY, "px-3 py-2")}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Khôi phục</span>
              </button>

              <Link
                href="/"
                prefetch={false}
                className={cn(PILL_SECONDARY, "px-3.5 py-2 font-semibold")}
              >
                <span>Xem trang chủ</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        {/* MAIN WORKSPACE: SINGLE RESPONSIVE TABLIST + ACTIVE MODULE */}
        <div className="mx-auto mt-6 w-full max-w-[1560px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Single Responsive Sidebar Rail (Mobile horizontal pill strip -> Desktop sticky vertical rail) */}
            <aside className="w-full shrink-0 lg:sticky lg:top-[92px] lg:w-[276px]">
              <nav
                role="tablist"
                aria-label="Danh mục quản trị PHD Studio"
                className={cn(
                  GLASS_PANEL,
                  "flex gap-1.5 overflow-x-auto p-2 lg:flex-col lg:overflow-visible lg:p-3",
                )}
              >
                {ADMIN_MODULES.map((mod) => {
                  const active = activeTab === mod.id;
                  const Icon = mod.Icon;
                  const badge = getBadge(mod.id);
                  const errorCount = validation.byTab[mod.id].length;
                  const isAlertBadge = mod.id === "contact" && newLeadsCount > 0;

                  return (
                    <button
                      key={mod.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setActiveTab(mod.id)}
                      className={cn(
                        "group relative flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left transition-all duration-200 lg:w-full lg:rounded-[18px] lg:px-3.5 lg:py-3",
                        active
                          ? "bg-[#0B172A] text-white shadow-[0_10px_24px_rgba(11,23,42,0.18)]"
                          : "text-slate-700 hover:bg-sky-50/90 hover:text-[#0B172A]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors",
                          active
                            ? "bg-white/14 text-sky-300"
                            : "bg-sky-100/75 text-[#0284C7] group-hover:bg-sky-100",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13.5px] font-semibold">
                            <span className="lg:hidden">{mod.shortLabel}</span>
                            <span className="hidden lg:inline">{mod.label}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1">
                            {errorCount > 0 && (
                              <span
                                aria-label={`${errorCount} lỗi cần sửa`}
                                className={cn(
                                  "inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10.5px] font-bold",
                                  active
                                    ? "bg-red-500 text-white"
                                    : "bg-red-100 text-red-700",
                                )}
                              >
                                {errorCount}
                              </span>
                            )}
                            {badge && (
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold",
                                  isAlertBadge
                                    ? active
                                      ? "bg-sky-400 text-[#0B172A]"
                                      : "bg-[#0284C7] text-white"
                                    : active
                                      ? "bg-white/15 text-sky-100"
                                      : "bg-sky-100/80 text-slate-600",
                                )}
                              >
                                {badge}
                              </span>
                            )}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 hidden truncate text-[11.5px] lg:block",
                            active ? "text-slate-300" : "text-slate-500",
                          )}
                        >
                          {mod.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Active Module Panel */}
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTab}
                  role="tabpanel"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeTab === "projects" && (
                    <ProjectsModule
                      draft={draft}
                      onChange={setDraft}
                      onNotify={pushToast}
                    />
                  )}

                  {activeTab === "hero" && (
                    <HeroPortraitModule
                      draft={draft}
                      onChange={setDraft}
                      onNotify={pushToast}
                    />
                  )}

                  {activeTab === "sdlc" && (
                    <SdlcStagesModule
                      draft={draft}
                      onChange={setDraft}
                      onNotify={pushToast}
                    />
                  )}

                  {activeTab === "arsenal" && (
                    <ArsenalTechModule draft={draft} onChange={setDraft} />
                  )}

                  {activeTab === "contact" && (
                    <ContactLeadsModule
                      draft={draft}
                      onChange={setDraft}
                      onNotify={pushToast}
                      onNewLeadsCount={setNewLeadsCount}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* FLOATING BOTTOM UNSAVED-CHANGES BAR */}
        <AnimatePresence>
          {hasUnsavedChanges && (
            <motion.div
              initial={
                reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }
              }
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-5 left-1/2 z-50 w-[min(600px,calc(100vw-2rem))] -translate-x-1/2 rounded-full border border-sky-950/[0.12] bg-white/94 px-4 py-2.5 shadow-[0_24px_64px_rgba(12,74,110,0.22)] ring-1 ring-inset ring-white backdrop-blur-xl sm:px-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
                  <p className="truncate text-[13px] font-semibold text-[#0B172A]">
                    Có thay đổi chưa xuất bản{" "}
                    <span className="hidden font-normal text-slate-500 sm:inline">
                      (nhấn Ctrl+S để lưu nhanh)
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDiscard}
                    className={cn(PILL_SECONDARY, "py-1.5 text-[12.5px]")}
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>Hoàn tác</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className={cn(PILL_PRIMARY, "py-1.5 text-[12.5px]")}
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Lưu &amp; Xuất bản</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Restore (Import JSON / Reset Defaults) Modal */}
        <RestoreModal
          open={restoreOpen}
          onClose={() => setRestoreOpen(false)}
          onImportJson={handleImportJson}
          onResetDefaults={handleResetDefaults}
        />

        {/* Toast Notifications */}
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
