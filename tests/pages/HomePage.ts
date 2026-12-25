import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class HomePage extends BasePage {
  readonly header: Locator;
  readonly headerNav: Locator;
  readonly headerCta: Locator;
  readonly mobileMenuButton: Locator;
  readonly heroSection: Locator;
  readonly heroHeading: Locator;
  readonly heroPortrait: Locator;
  readonly heroSuitPortrait: Locator;
  readonly skyCanvas: Locator;
  readonly heroExploreBtn: Locator;
  readonly workSection: Locator;
  readonly workTablist: Locator;
  readonly dossierDialog: Locator;
  readonly closeDossierBtn: Locator;
  readonly contactSection: Locator;

  constructor(page: Page) {
    super(page);
    this.header = page.locator("header");
    this.headerNav = page.locator('header nav[aria-label="Điều hướng chính"]');
    this.headerCta = page.locator("header").getByRole("link", { name: "Liên hệ" }).last();
    this.mobileMenuButton = page.locator("header").getByRole("button", { name: /Mở menu|Đóng menu/i });
    this.heroSection = page.locator("#hero");
    this.heroHeading = page.locator("#hero").getByRole("heading", { level: 1 });
    this.heroPortrait = page.locator('#hero img[src="/images/hero-cyber.webp"]').first();
    this.heroSuitPortrait = page.locator('#hero img[src="/images/hero-suit.webp"]').first();
    this.skyCanvas = page.locator("canvas").first();
    this.heroExploreBtn = page.locator("#hero").getByRole("button", { name: /Xem dự án/i });
    this.workSection = page.locator("#work");
    this.workTablist = page.getByRole("tablist", { name: "Lọc dự án Web" });
    this.dossierDialog = page.getByRole("dialog");
    this.closeDossierBtn = page.getByRole("button", { name: "Đóng hồ sơ dự án" });
    this.contactSection = page.locator("#contact");
  }

  async goto(): Promise<void> {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(this.heroHeading).toBeVisible();
    // Wait for client hydration (SkyAtmosphereCanvas effect stamps data-sky-phase once mounted)
    await this.page.waitForFunction(
      () => Boolean(document.documentElement.dataset.skyPhase),
      undefined,
      { timeout: 8000 },
    );
  }

  async clickHeaderNav(label: "Trang chủ" | "Dự án" | "Kỹ thuật" | "Liên hệ"): Promise<void> {
    const link = this.headerNav.getByRole("link", { name: label, exact: true });
    await expect(link).toBeVisible();
    await link.click();
  }

  async waitForSectionNearViewport(sectionId: "hero" | "work" | "arsenal" | "contact"): Promise<void> {
    await expect
      .poll(
        async () => {
          return this.page.evaluate((id) => {
            const el = document.getElementById(id);
            if (!el) return false;
            const rect = el.getBoundingClientRect();
            return rect.top < window.innerHeight * 0.85 && rect.bottom > 60;
          }, sectionId);
        },
        {
          message: `Expected section #${sectionId} to scroll into viewport`,
          timeout: 8000,
        },
      )
      .toBe(true);
  }

  async selectWorkCategory(
    category: "Tất cả" | "SaaS" | "E-Commerce" | "FinTech" | "AI",
  ): Promise<void> {
    const tab = this.workTablist.getByRole("tab", { name: category, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
  }

  workProjectButtons(): Locator {
    return this.workSection.locator('button[type="button"]:has(h3)');
  }

  async openProjectDossier(projectTitle: string): Promise<void> {
    const cardBtn = this.workSection
      .locator('button[type="button"]')
      .filter({ has: this.page.locator("h3", { hasText: projectTitle }) })
      .first();
    await cardBtn.scrollIntoViewIfNeeded();
    await cardBtn.click();
    await expect(this.dossierDialog).toBeVisible();
    await expect(
      this.dossierDialog.getByRole("heading", { name: projectTitle }),
    ).toBeVisible();
  }

  async closeDossierByButton(): Promise<void> {
    await this.closeDossierBtn.click();
    await expect(this.dossierDialog).toBeHidden();
  }

  async closeDossierByEscape(): Promise<void> {
    await this.page.keyboard.press("Escape");
    await expect(this.dossierDialog).toBeHidden();
  }
}
