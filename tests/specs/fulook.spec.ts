import { expect, test } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { BasePage } from "../pages/BasePage";

test.describe("MOD-05: Fulook Featured Project Showcase & Google Play Privacy Policy", () => {
  test("PHD_FULOOK_TC_001: Homepage Fulook card uses real screenshot & navigates to Fulook-branded /fulook with QR download", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await home.workSection.scrollIntoViewIfNeeded();

    const fulookCard = home.workSection
      .locator('button[type="button"]')
      .filter({ has: page.locator("h3", { hasText: /^Fulook$/ }) })
      .first();

    await expect(fulookCard).toBeVisible();
    await expect(fulookCard.locator('img[src="/images/fulook/icon.png"]')).toBeVisible();
    await expect(fulookCard.locator('img[src="/images/fulook/screen-camera.jpg"]').first()).toBeVisible();

    await fulookCard.scrollIntoViewIfNeeded();
    await fulookCard.click();

    await expect(page).toHaveURL(/\/fulook$/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Ảnh chụp thực địa/i }),
    ).toBeVisible();

    // Fulook-branded Header & Footer (NOT PHD Developer nav, and no duplicate chrome)
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Điều hướng Fulook" })).toBeVisible();
    await expect(page.locator('header nav[aria-label="Điều hướng chính"]')).toHaveCount(0);

    // Real screenshot & scannable QR download present
    await expect(page.locator('img[src="/images/fulook/screen-camera.jpg"]')).toBeVisible();
    await expect(page.getByLabel(/Mã QR tải ứng dụng/i).first().locator("svg")).toBeVisible();
    await expect(page.getByRole("link", { name: /Google Play \(CH Play\)/i }).first()).toBeVisible();

    await home.assertNoRuntimeErrors();
  });

  test("PHD_FULOOK_TC_002: Privacy Policy link opens CH Play compliant /fulook/privacy-policy, /fulook/privacy redirects, and SSR HTML is crawlable", async ({
    page,
    request,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.goto("/fulook", { waitUntil: "domcontentloaded" });
    await page
      .getByRole("link", { name: /Chính sách quyền riêng tư/i })
      .first()
      .click();

    await expect(page).toHaveURL(/\/fulook\/privacy-policy$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Chính sách Quyền riêng tư — Fulook/i,
      }),
    ).toBeVisible();

    for (const marker of [
      "android.permission.CAMERA",
      "android.permission.RECORD_AUDIO",
      "ACCESS_FINE_LOCATION",
      "Google AdMob",
      "Google Play Billing",
      "OpenStreetMap",
      "Open-Meteo",
      "Google Play Data Safety",
      "Hướng dẫn Xóa dữ liệu",
      "Quyền riêng tư của trẻ em",
      "Privacy Policy — Fulook",
    ]) {
      await expect(page.getByText(marker, { exact: false }).first()).toBeVisible();
    }

    await base.assertNoRuntimeErrors();

    const ssrRes = await request.get("/fulook/privacy-policy");
    expect(ssrRes.status()).toBe(200);
    const html = await ssrRes.text();
    expect(html).not.toContain("ca-app-pub-");
    expect(html).not.toContain("fulook_evidence_hmac_v1");
    expect(html).not.toContain("com.fulook.fulook");
    expect(html).toContain("android.permission.CAMERA");
    expect(html).toContain("Google AdMob");
    expect(html).toContain("Google Play Billing");
    expect(html).toMatch(/Privacy Policy — (<!-- -->)?Fulook/);

    const shortRes = await request.get("/fulook/privacy");
    expect(shortRes.status()).toBe(200);
    expect(shortRes.url()).toContain("/fulook/privacy-policy");
  });

  test("PHD_FULOOK_TC_003: Mobile 390x844 viewport on /fulook and /fulook/privacy-policy has zero horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.goto("/fulook", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await base.assertNoHorizontalOverflow();

    await page.goto("/fulook/privacy-policy", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await base.assertNoHorizontalOverflow();
    await base.assertNoRuntimeErrors();
  });

  test("PHD_FULOOK_TC_004: Static /p/[slug] & /p/[slug]/privacy-policy routes work and /admin + CMS APIs return 404", async ({
    page,
    request,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    const dynLanding = await request.get("/p/fulook");
    expect(dynLanding.status()).toBe(200);
    const dynPrivacy = await request.get("/p/fulook/privacy-policy");
    expect(dynPrivacy.status()).toBe(200);

    // Pure static site: /admin & CMS APIs must be removed (404)
    expect((await request.get("/admin")).status()).toBe(404);
    expect((await request.get("/api/site-config")).status()).toBe(404);

    await page.goto("/p/fulook", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { level: 1, name: /Ảnh chụp thực địa/i }),
    ).toBeVisible();
    await base.assertNoRuntimeErrors();

    // Custom Stormy 404 page renders with canvas & back-home CTA
    await page.goto("/khong-ton-tai-404", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Về trang chủ/i })).toBeVisible();
    await base.assertNoHorizontalOverflow();
    expect(base.pageErrors).toEqual([]);
  });
});
