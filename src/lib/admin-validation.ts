import type { SiteConfig } from "@/types/site";

export type AdminTabKey = "projects" | "hero" | "sdlc" | "arsenal" | "contact";

export interface ValidationIssue {
  tab: AdminTabKey;
  itemId?: string;
  field: string;
  message: string;
}

export interface AdminValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  byTab: Record<AdminTabKey, ValidationIssue[]>;
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

export function validateSiteConfig(config: SiteConfig): AdminValidationResult {
  const byTab: Record<AdminTabKey, ValidationIssue[]> = {
    projects: [],
    hero: [],
    sdlc: [],
    arsenal: [],
    contact: [],
  };

  const pushIssue = (issue: ValidationIssue) => {
    byTab[issue.tab].push(issue);
  };

  // 1. Projects
  if (!config.showcaseProjects || config.showcaseProjects.length === 0) {
    pushIssue({
      tab: "projects",
      field: "showcaseProjects",
      message: "Cần ít nhất 1 dự án trong danh sách hiển thị",
    });
  } else {
    for (const project of config.showcaseProjects) {
      if (!project.title.trim()) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "title",
          message: "Tên dự án không được để trống",
        });
      }
      if (!project.domain.trim()) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "domain",
          message: "Tên miền hiển thị không được để trống",
        });
      }
      if (!project.summary.trim()) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "summary",
          message: "Mô tả ngắn không được để trống",
        });
      }
      if (project.liveUrl && project.liveUrl.trim() && !isValidHttpUrl(project.liveUrl)) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "liveUrl",
          message: "Đường dẫn bản thật phải bắt đầu bằng http:// hoặc https://",
        });
      }
      if (project.landing?.enabled && !project.landing.slug.trim()) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "landing.slug",
          message: "Đường dẫn trang riêng (slug) không được để trống",
        });
      }
      if (project.preview?.type === "slides" && project.preview.slides.length === 0) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "preview.slides",
          message: "Chế độ Ảnh thật cần ít nhất 1 ảnh chụp màn hình",
        });
      }
      if (project.preview?.type === "video" && !project.preview.src.trim()) {
        pushIssue({
          tab: "projects",
          itemId: project.id,
          field: "preview.src",
          message: "Chế độ Video cần tải lên hoặc nhập đường dẫn video MP4/WebM",
        });
      }
    }
  }

  // 2. Hero
  const { homeHero } = config;
  if (!homeHero.headlinePrefix.trim()) {
    pushIssue({
      tab: "hero",
      field: "headlinePrefix",
      message: "Tiền tố tiêu đề Hero không được để trống",
    });
  }
  if (!homeHero.headlineHighlight.trim()) {
    pushIssue({
      tab: "hero",
      field: "headlineHighlight",
      message: "Từ khóa nổi bật tiêu đề Hero không được để trống",
    });
  }
  if (!homeHero.subtitle.trim()) {
    pushIssue({
      tab: "hero",
      field: "subtitle",
      message: "Mô tả phụ Hero không được để trống",
    });
  }
  if (!homeHero.cyberPortrait.trim()) {
    pushIssue({
      tab: "hero",
      field: "cyberPortrait",
      message: "Ảnh chân dung Cyber (lớp nền) không được để trống",
    });
  }
  if (!homeHero.suitPortrait.trim()) {
    pushIssue({
      tab: "hero",
      field: "suitPortrait",
      message: "Ảnh chân dung Suit (lớp phủ) không được để trống",
    });
  }

  // 3. SDLC
  if (!config.sdlcStages || config.sdlcStages.length === 0) {
    pushIssue({
      tab: "sdlc",
      field: "sdlcStages",
      message: "Quy trình SDLC cần ít nhất 1 giai đoạn",
    });
  } else {
    config.sdlcStages.forEach((stage, index) => {
      const itemId = stage.step || `stage-${index}`;
      if (!stage.short.trim()) {
        pushIssue({
          tab: "sdlc",
          itemId,
          field: "short",
          message: `Giai đoạn ${stage.step || index + 1}: Tên rút gọn không được để trống`,
        });
      }
      if (!stage.title.trim()) {
        pushIssue({
          tab: "sdlc",
          itemId,
          field: "title",
          message: `Giai đoạn ${stage.step || index + 1}: Tiêu đề không được để trống`,
        });
      }
      if (!stage.provider.trim()) {
        pushIssue({
          tab: "sdlc",
          itemId,
          field: "provider",
          message: `Giai đoạn ${stage.step || index + 1}: Vai trò đội ngũ không được để trống`,
        });
      }
      if (!stage.client.trim()) {
        pushIssue({
          tab: "sdlc",
          itemId,
          field: "client",
          message: `Giai đoạn ${stage.step || index + 1}: Đầu vào khách hàng không được để trống`,
        });
      }
      if (!stage.output.trim()) {
        pushIssue({
          tab: "sdlc",
          itemId,
          field: "output",
          message: `Giai đoạn ${stage.step || index + 1}: Sản phẩm bàn giao không được để trống`,
        });
      }
    });
  }

  // 4. Arsenal
  config.arsenalMetrics.forEach((metric, index) => {
    const itemId = `metric-${index}`;
    if (!metric.value.trim()) {
      pushIssue({
        tab: "arsenal",
        itemId,
        field: "value",
        message: `Chỉ số #${index + 1}: Giá trị không được để trống`,
      });
    }
    if (!metric.label.trim()) {
      pushIssue({
        tab: "arsenal",
        itemId,
        field: "label",
        message: `Chỉ số #${index + 1}: Nhãn mô tả không được để trống`,
      });
    }
  });

  for (const node of config.arsenalNodes) {
    if (!node.name.trim()) {
      pushIssue({
        tab: "arsenal",
        itemId: node.id,
        field: "name",
        message: `Công nghệ (${node.id}): Tên không được để trống`,
      });
    }
    if (!node.role.trim()) {
      pushIssue({
        tab: "arsenal",
        itemId: node.id,
        field: "role",
        message: `Công nghệ ${node.name || node.id}: Vai trò không được để trống`,
      });
    }
    if (!node.note.trim()) {
      pushIssue({
        tab: "arsenal",
        itemId: node.id,
        field: "note",
        message: `Công nghệ ${node.name || node.id}: Ghi chú kỹ thuật không được để trống`,
      });
    }
  }

  // 5. Contact & Brand
  if (!config.brand.name.trim()) {
    pushIssue({
      tab: "contact",
      field: "brand.name",
      message: "Tên thương hiệu không được để trống",
    });
  }
  if (!config.contact.email.trim()) {
    pushIssue({
      tab: "contact",
      field: "contact.email",
      message: "Email liên hệ không được để trống",
    });
  } else if (!EMAIL_REGEX.test(config.contact.email.trim())) {
    pushIssue({
      tab: "contact",
      field: "contact.email",
      message: "Email liên hệ không đúng định dạng",
    });
  }

  const optionalUrls: Array<{ field: string; value: string; label: string }> = [
    { field: "contact.zaloUrl", value: config.contact.zaloUrl, label: "Đường dẫn Zalo" },
    { field: "contact.whatsappUrl", value: config.contact.whatsappUrl, label: "Đường dẫn WhatsApp" },
    { field: "socials.github", value: config.socials.github, label: "Đường dẫn GitHub" },
    { field: "socials.linkedin", value: config.socials.linkedin, label: "Đường dẫn LinkedIn" },
  ];

  for (const item of optionalUrls) {
    if (item.value.trim() && !isValidHttpUrl(item.value)) {
      pushIssue({
        tab: "contact",
        field: item.field,
        message: `${item.label} phải bắt đầu bằng http:// hoặc https://`,
      });
    }
  }

  const issues: ValidationIssue[] = [
    ...byTab.projects,
    ...byTab.hero,
    ...byTab.sdlc,
    ...byTab.arsenal,
    ...byTab.contact,
  ];

  return {
    valid: issues.length === 0,
    issues,
    byTab,
  };
}
