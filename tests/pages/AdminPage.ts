import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export type AdminTabLabel =
  | "Dự án & Thiết bị"
  | "Hero & Chân dung"
  | "Quy trình 7 bước"
  | "Kiến trúc & Kỹ thuật"
  | "Liên hệ & Hộp thư";

export class AdminPage extends BasePage {
  readonly heading: Locator;
  readonly tablist: Locator;
  readonly saveButton: Locator;
  readonly viewHomeLink: Locator;
  readonly skyCanvas: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: "Quản trị Website",
    });
    this.tablist = page.getByRole("tablist", {
      name: "Danh mục quản trị PHD Studio",
    });
    this.saveButton = page
      .locator("header")
      .getByRole("button", { name: /Lưu & Xuất bản/i });
    this.viewHomeLink = page
      .locator("header")
      .getByRole("link", { name: /Xem trang chủ/i });
    this.skyCanvas = page.locator("canvas").first();
  }

  async goto(): Promise<void> {
    await this.page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(this.heading).toBeVisible();
    await expect(this.tablist).toBeVisible();
    // Wait for SkyAtmosphereCanvas hydration
    await this.page.waitForFunction(
      () => Boolean(document.documentElement.dataset.skyPhase),
      undefined,
      { timeout: 8000 },
    );
  }

  async selectTab(label: AdminTabLabel | string): Promise<void> {
    const tab = this.tablist.getByRole("tab", {
      name: new RegExp(label, "i"),
    });
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
  }
}
