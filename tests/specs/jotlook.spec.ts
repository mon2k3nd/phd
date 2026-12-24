import { expect, test } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { BasePage } from "../pages/BasePage";

test.describe("MOD-08: Jotlook Project Showcase, Landing, Privacy Policy & Terms", () => {
  test("PHD_JOTLOOK_TC_001: Homepage Jotlook card uses official icon & navigates to /jotlook with QR, highlights, FAQ & Support", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await home.workSection.scrollIntoViewIfNeeded();

    const jotlookCard = home.workSection
      .locator('button[type="button"]')
      .filter({ has: page.locator("h3", { hasText: /^Jotlook$/ }) })
      .first();

    await expect(jotlookCard).toBeVisible();
    await expect(jotlookCard.locator('img[src="/images/jotlook/icon.png"]')).toBeVisible();

    await jotlookCard.scrollIntoViewIfNeeded();
    await jotlookCard.click();

    await expect(page).toHaveURL(/\/jotlook$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mỗi ký ức đều có một hình dáng riêng/i,
      }),
    ).toBeVisible();

    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Điều hướng Jotlook" })).toBeVisible();
    await expect(page.locator('header nav[aria-label="Điều hướng chính"]')).toHaveCount(0);

    await expect(page.getByLabel(/Mã QR tải ứng dụng/i).first().locator("svg")).toBeVisible();
    await expect(page.getByRole("link", { name: /Google Play \(CH Play\)/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /App Store \(iOS\)/i }).first()).toBeVisible();

    const faqSection = page.locator("#faq");
    await faqSection.scrollIntoViewIfNeeded();
    const secondFaqButton = faqSection.locator("button[aria-expanded]").nth(1);
    await expect(secondFaqButton).toHaveAttribute("aria-expanded", "false");
    await secondFaqButton.click();
    await expect(secondFaqButton).toHaveAttribute("aria-expanded", "true");

    const supportSection = page.locator("#ho-tro");
    await supportSection.scrollIntoViewIfNeeded();
    await expect(
      supportSection.getByRole("button", { name: /Gửi yêu cầu hỗ trợ/i }),
    ).toBeVisible();

    await home.assertNoRuntimeErrors();
  });

  test("PHD_JOTLOOK_TC_002: /jotlook/privacy-policy & /jotlook/terms render accurate offline-first policy, /jotlook/privacy redirects, and favicon matches", async ({
    page,
    request,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    const ssrRes = await request.get("/jotlook/privacy-policy");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    expect(ssrHtml).toContain("android.permission.CAMERA");
    expect(ssrHtml).toContain("android.permission.RECORD_AUDIO");
    expect(ssrHtml).toContain("AES-GCM-256");

    await page.goto("/jotlook/privacy", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/jotlook\/privacy-policy$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Chính sách Quyền riêng tư — Jotlook/i,
      }),
    ).toBeVisible();
    await expect(
      page.locator('link[rel="icon"]').first(),
    ).toHaveAttribute("href", "/images/jotlook/icon.png");

    for (const marker of [
      "android.permission.CAMERA",
      "android.permission.RECORD_AUDIO",
      "USE_BIOMETRIC",
      "AES-GCM-256",
      "OpenStreetMap",
    ]) {
      await expect(page.getByText(marker, { exact: false }).first()).toBeVisible();
    }

    await page.goto("/jotlook/terms", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Điều khoản Sử dụng — Jotlook/i,
      }),
    ).toBeVisible();

    const pRoute = await request.get("/p/jotlook");
    expect(pRoute.status()).toBe(200);

    await base.assertNoRuntimeErrors();
  });

  test("PHD_JOTLOOK_TC_003: Mobile 390x844 and Tablet 768x1024 on /jotlook, /jotlook/privacy-policy, and /jotlook/terms have zero horizontal overflow", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    for (const vp of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
    ]) {
      await page.setViewportSize(vp);
      for (const route of ["/jotlook", "/jotlook/privacy-policy", "/jotlook/terms"]) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await base.assertNoHorizontalOverflow();
      }
    }

    await base.assertNoRuntimeErrors();
  });
});
