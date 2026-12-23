import { expect, test } from "@playwright/test";
import { HomePage } from "../pages/HomePage";

test.describe("MOD-01 & MOD-02: One-Page Navigation & Sunlit Sky Hero", () => {
  test("PHD_HERO_TC_001: Hero renders full-color portrait, WebGL sky canvas and zero runtime errors", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();

    await expect(home.heroHeading).toContainText("Kiến tạo sản phẩm số");
    await expect(home.heroPortrait).toBeVisible();

    const imgReady = await home.heroPortrait.evaluate((img: HTMLImageElement) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));
    expect(imgReady.complete, "Hero cyber portrait must finish loading").toBe(true);
    expect(imgReady.naturalWidth, "Hero cyber portrait must have naturalWidth > 0").toBeGreaterThan(0);

    const suitReady = await home.heroSuitPortrait.evaluate((img: HTMLImageElement) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));
    expect(suitReady.complete, "Hero suit under-layer portrait must finish loading").toBe(true);
    expect(suitReady.naturalWidth, "Hero suit under-layer must have naturalWidth > 0").toBeGreaterThan(0);

    const canvasBox = await home.skyCanvas.boundingBox();
    expect(canvasBox, "WebGL sky canvas must be mounted").not.toBeNull();
    expect(canvasBox!.width).toBeGreaterThan(300);
    expect(canvasBox!.height).toBeGreaterThan(300);

    await home.assertNoHorizontalOverflow();
    await home.assertNoRuntimeErrors();
  });

  test("PHD_NAV_TC_001: Header one-page links smooth-scroll to #work and #contact without route change", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();

    await home.clickHeaderNav("Dự án");
    await home.waitForSectionNearViewport("work");
    expect(new URL(page.url()).pathname, "Pathname must stay / on one-page nav").toBe("/");
    expect(new URL(page.url()).hash).toBe("#work");

    await page.mouse.wheel(0, -160);
    await home.clickHeaderNav("Liên hệ");
    await home.waitForSectionNearViewport("contact");
    expect(new URL(page.url()).pathname).toBe("/");
    expect(new URL(page.url()).hash).toBe("#contact");

    await home.assertNoRuntimeErrors();
  });

  test("PHD_NAV_TC_002 & PHD_HERO_TC_002: Hero Explore CTA and Header Contact CTA scroll smoothly on same page", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();

    await home.heroExploreBtn.click();
    await home.waitForSectionNearViewport("work");
    expect(new URL(page.url()).pathname).toBe("/");

    await page.mouse.wheel(0, -200);
    await home.headerCta.click();
    await home.waitForSectionNearViewport("contact");
    expect(new URL(page.url()).pathname).toBe("/");
    expect(new URL(page.url()).hash).toBe("#contact");

    await home.assertNoRuntimeErrors();
  });

  test("PHD_NAV_TC_003: Mobile viewport 390x844 has zero horizontal overflow and mobile menu scrolls to #work", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await home.assertNoHorizontalOverflow();

    await expect(home.mobileMenuButton).toBeVisible();
    await home.mobileMenuButton.click();

    const mobileWorkLink = page
      .locator('nav[aria-label="Menu di động"]')
      .getByRole("link", { name: "Dự án" });
    await expect(mobileWorkLink).toBeVisible();
    await mobileWorkLink.click();

    await expect(mobileWorkLink).toBeHidden();
    await home.waitForSectionNearViewport("work");
    await home.assertNoHorizontalOverflow();
    await home.assertNoRuntimeErrors();
  });

  test("PHD_NAV_TC_004: Centered Contact Tablet validates empty fields cleanly", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await home.clickHeaderNav("Liên hệ");
    await home.waitForSectionNearViewport("contact");
    await page.waitForTimeout(500);

    const submitBtn = page.getByRole("button", { name: "Gửi yêu cầu" });
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();

    await expect(page.getByText("Vui lòng nhập họ tên hoặc đơn vị.")).toBeVisible();
    await expect(page.getByText("Vui lòng nhập Email hoặc SĐT.")).toBeVisible();
    await home.assertNoRuntimeErrors();
  });

  test("PHD_NAV_TC_005: Service CTA pre-selects scope and submits contact form smoothly via /api/contact", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    const saasCta = page.getByRole("button", { name: /Trao đổi Web & SaaS/i });
    await saasCta.scrollIntoViewIfNeeded();
    await saasCta.click();
    await home.waitForSectionNearViewport("contact");

    const form = page.locator("form:visible").first();
    const saasTab = form.getByRole("button", { name: "Web & SaaS", exact: true });
    await expect(saasTab).toHaveClass(/bg-\[#0B172A\]/);

    await form.getByLabel(/Họ tên \/ Doanh nghiệp/i).fill("Công ty Minh Phát");
    await form.getByLabel(/Email hoặc Số điện thoại/i).fill("lienhe@minhphat.example");
    await form
      .getByLabel(/Nội dung yêu cầu/i)
      .fill("Cần thiết kế lại hệ thống SaaS quản lý kho đa chi nhánh trong 6 tuần.");

    await form.getByRole("button", { name: "Gửi yêu cầu" }).click();
    await expect(form.getByText("Đã tiếp nhận yêu cầu.")).toBeVisible();
    await expect(form.getByRole("link", { name: "Gửi qua Email" })).toHaveAttribute(
      "href",
      /^mailto:contact@phddeveloper\.vn\?/,
    );
    await home.assertNoRuntimeErrors();
  });
});
