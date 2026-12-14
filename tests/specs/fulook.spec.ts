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
    await expect(page.getByRole("link", { name: /App Store \(iOS\)/i }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Sao chép link tải/i })).toHaveCount(0);

    // FAQ accordion & Developer Support (#ho-tro)
    const faqSection = page.locator("#faq");
    await faqSection.scrollIntoViewIfNeeded();
    await expect(
      faqSection.getByRole("heading", { name: /Câu hỏi thường gặp/i }),
    ).toBeVisible();
    const secondFaqButton = faqSection.locator("button[aria-expanded]").nth(1);
    await expect(secondFaqButton).toHaveAttribute("aria-expanded", "false");
    await secondFaqButton.click();
    await expect(secondFaqButton).toHaveAttribute("aria-expanded", "true");

    const supportSection = page.locator("#ho-tro");
    await supportSection.scrollIntoViewIfNeeded();
    await expect(
      supportSection.getByRole("link", { name: /mon2k3nd@gmail\.com/i }),
    ).toBeVisible();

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

    await page.goto("/fulook/terms", { waitUntil: "domcontentloaded" });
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
    const dynTerms = await request.get("/p/fulook/terms");
    expect(dynTerms.status()).toBe(200);

    // Pure static site: /admin & CMS APIs must be removed (404)
    expect((await request.get("/admin")).status()).toBe(404);
    expect((await request.get("/api/site-config")).status()).toBe(404);

    await page.goto("/p/fulook", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { level: 1, name: /Ảnh chụp thực địa/i }),
    ).toBeVisible();

    await page.goto("/p/fulook/terms", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Điều khoản Sử dụng — Fulook/i,
      }),
    ).toBeVisible();
    await expect(page.getByText(/Terms of Use — Fulook/i).first()).toBeVisible();
    await base.assertNoRuntimeErrors();

    // Custom Stormy 404 page renders with canvas & back-home CTA
    await page.goto("/khong-ton-tai-404", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Về trang chủ/i })).toBeVisible();
    await base.assertNoHorizontalOverflow();
    expect(base.pageErrors).toEqual([]);
  });

  test("PHD_FULOOK_TC_005: /app-ads.txt serves AdMob IAB plain text and /fulook/terms renders bilingual Terms of Use", async ({
    page,
    request,
  }) => {
    const adsRes = await request.get("/app-ads.txt");
    expect(adsRes.status()).toBe(200);
    expect(adsRes.headers()["content-type"] ?? "").toContain("text/plain");
    const adsText = await adsRes.text();
    expect(adsText).toContain("google.com");
    expect(adsText).toContain("DIRECT");
    expect(adsText).toContain("f08c47fec0942fa0");

    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.goto("/fulook", { waitUntil: "domcontentloaded" });
    await page
      .getByRole("link", { name: /Điều khoản sử dụng/i })
      .first()
      .click();

    await expect(page).toHaveURL(/\/fulook\/terms$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Điều khoản Sử dụng — Fulook/i,
      }),
    ).toBeVisible();
    await expect(page.getByText(/Terms of Use — Fulook/i).first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: /mon2k3nd@gmail\.com/i }).first(),
    ).toBeVisible();
    await base.assertNoRuntimeErrors();

    const ssrTerms = await request.get("/fulook/terms");
    expect(ssrTerms.status()).toBe(200);
    const termsHtml = await ssrTerms.text();
    expect(termsHtml).not.toContain("ca-app-pub-");
    expect(termsHtml).toMatch(/Điều khoản Sử dụng — (<!-- -->)?Fulook/);
    expect(termsHtml).toMatch(/Terms of Use — (<!-- -->)?Fulook/);
  });

  test("PHD_FULOOK_TC_006: Security/privacy purge — zero phone numbers, wa.me, tel:, or secret keys across SSR HTML and rendered pages", async ({
    page,
    request,
  }) => {
    const forbidden = ["0326", "84326", "wa.me", "tel:", "fulook_evidence_hmac_v1", "ca-app-pub-"];

    for (const route of ["/", "/fulook", "/fulook/privacy-policy", "/fulook/terms", "/app-ads.txt"]) {
      const res = await request.get(route);
      expect(res.status(), `Expected 200 on ${route}`).toBe(200);
      const raw = await res.text();
      for (const token of forbidden) {
        expect(raw, `SSR ${route} must not contain ${token}`).not.toContain(token);
      }
    }

    const base = new BasePage(page);
    base.attachErrorListeners();
    for (const route of ["/", "/fulook", "/fulook/privacy-policy", "/fulook/terms"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const snapshot = await page.evaluate(() => ({
        text: document.body.innerText,
        hrefs: Array.from(document.querySelectorAll("a[href]")).map((a) =>
          a.getAttribute("href") || "",
        ),
      }));
      for (const token of forbidden) {
        expect(snapshot.text, `Rendered ${route} text must not contain ${token}`).not.toContain(token);
        expect(
          snapshot.hrefs.some((href) => href.includes(token)),
          `Rendered ${route} links must not contain ${token}`,
        ).toBe(false);
      }
    }
    await base.assertNoRuntimeErrors();
  });

  test("PHD_FULOOK_TC_007: Browser tab favicons use transparent P mark on / and Fulook logo on /fulook* and /p/fulook", async ({
    page,
    request,
  }) => {
    const faviconRes = await request.get("/favicon.svg");
    expect(faviconRes.status()).toBe(200);
    const faviconSvg = await faviconRes.text();
    expect(faviconSvg).toContain('viewBox="0 0 20 20"');
    expect(faviconSvg).not.toContain("#161c1a");
    expect(faviconSvg).not.toContain("<rect");

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const homeIcons = await page
      .locator('head link[rel="icon"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute("href") || ""));
    expect(homeIcons).toContain("/favicon.svg");

    for (const route of ["/fulook", "/fulook/privacy-policy", "/fulook/terms", "/p/fulook"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const routeIcons = await page
        .locator('head link[rel="icon"]')
        .evaluateAll((els) => els.map((el) => el.getAttribute("href") || ""));
      expect(routeIcons, `Expected Fulook icon on ${route}`).toContain(
        "/images/fulook/icon.png",
      );
      expect(routeIcons, `Expected no root favicon.svg on ${route}`).not.toContain(
        "/favicon.svg",
      );
    }
  });

  test("PHD_FULOOK_TC_008: /fulook#ho-tro interactive Support Request Form validates empty fields, submits cleanly, and fits 390x844 mobile", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.goto("/fulook#ho-tro", { waitUntil: "domcontentloaded" });
    const supportSection = page.locator("#ho-tro");
    await supportSection.scrollIntoViewIfNeeded();

    const submitBtn = supportSection.getByRole("button", {
      name: /Gửi yêu cầu hỗ trợ/i,
    });
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();

    await expect(
      supportSection.getByText("Vui lòng nhập họ tên của bạn."),
    ).toBeVisible();
    await expect(
      supportSection.getByText("Vui lòng nhập email hợp lệ để nhận phản hồi."),
    ).toBeVisible();

    await supportSection
      .getByRole("button", { name: "Khôi phục gói Pro" })
      .click();
    await supportSection.getByLabel("Họ tên").fill("Nguyễn Minh Anh");
    await supportSection
      .getByLabel("Email nhận phản hồi")
      .fill("minhanh@example.com");
    await supportSection
      .getByLabel("Nội dung cần hỗ trợ")
      .fill("Tôi đã đổi điện thoại mới và cần hướng dẫn khôi phục gói Pro.");

    await submitBtn.click();
    await expect(
      supportSection.getByText("Đã chuẩn bị yêu cầu hỗ trợ"),
    ).toBeVisible();
    await expect(
      supportSection.getByRole("link", { name: /Mở ứng dụng Email/i }),
    ).toHaveAttribute("href", /^mailto:mon2k3nd@gmail\.com\?/);

    await supportSection.getByRole("button", { name: "Gửi yêu cầu mới" }).click();
    await expect(submitBtn).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await supportSection.scrollIntoViewIfNeeded();
    await base.assertNoHorizontalOverflow();
    await base.assertNoRuntimeErrors();
  });

  test("PHD_RESPONSIVE_TC_009: Adaptive Responsive Design across 375x812, 768x1024, and 1440x900 on /, /fulook, /fulook/privacy-policy, and /fulook/terms", async ({
    page,
  }) => {
    const routes = ["/", "/fulook", "/fulook/privacy-policy", "/fulook/terms"] as const;
    const viewports = [
      { name: "mobile", width: 375, height: 812 },
      { name: "tablet", width: 768, height: 1024 },
      { name: "desktop", width: 1440, height: 900 },
    ] as const;

    const base = new BasePage(page);
    base.attachErrorListeners();

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of routes) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Overflow on ${route} at ${vp.width}x${vp.height}: ${overflow.scrollWidth} > ${overflow.clientWidth}`,
        ).toBeLessThanOrEqual(overflow.clientWidth);

        if (vp.name === "mobile") {
          if (route === "/") {
            const bottomNav = page.locator('nav[aria-label="Điều hướng nhanh di động"]');
            await expect(bottomNav).toBeVisible();
            const firstTabBox = await bottomNav.locator("a, button").first().boundingBox();
            expect(firstTabBox?.height ?? 0).toBeGreaterThanOrEqual(44);
            await expect(page.locator('nav[aria-label="Điều hướng chính"]')).toBeHidden();
            await expect(page.locator('[aria-label="Liên hệ hợp tác"]')).toBeHidden();
          }
          if (route === "/fulook") {
            const fulookBottomNav = page.locator(
              'nav[aria-label="Thanh điều hướng nhanh Fulook"]',
            );
            await expect(fulookBottomNav).toBeVisible();
            const firstTabBox = await fulookBottomNav
              .locator("a, button")
              .first()
              .boundingBox();
            expect(firstTabBox?.height ?? 0).toBeGreaterThanOrEqual(44);
            await expect(page.locator('nav[aria-label="Điều hướng Fulook"]')).toBeHidden();
            await expect(
              page.getByRole("button", { name: /Sao chép link tải/i }),
            ).toHaveCount(0);
          }
        }

        if (vp.name === "tablet") {
          if (route === "/") {
            await expect(page.locator('nav[aria-label="Điều hướng chính"]')).toBeVisible();
            await expect(
              page.locator('nav[aria-label="Điều hướng nhanh di động"]'),
            ).toBeHidden();
            const servicesCols = await page
              .locator("#services .md\\:grid-cols-2")
              .first()
              .evaluate((el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
            expect(servicesCols).toBe(2);
          }
          if (route === "/fulook") {
            await expect(page.locator('nav[aria-label="Điều hướng Fulook"]')).toBeVisible();
            await expect(
              page.locator('nav[aria-label="Thanh điều hướng nhanh Fulook"]'),
            ).toBeHidden();
            const highlightCols = await page
              .locator("#tinh-nang")
              .evaluate((el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
            expect(highlightCols).toBe(2);
          }
        }

        if (vp.name === "desktop") {
          if (route === "/") {
            await expect(page.locator('nav[aria-label="Điều hướng chính"]')).toBeVisible();
            await expect(
              page.locator('nav[aria-label="Điều hướng nhanh di động"]'),
            ).toBeHidden();
            const servicesCols = await page
              .locator("#services .md\\:grid-cols-2")
              .first()
              .evaluate((el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
            expect(servicesCols).toBe(4);
            const containerWidth = await page
              .locator("#services > div")
              .first()
              .evaluate((el) => el.getBoundingClientRect().width);
            expect(containerWidth).toBeLessThanOrEqual(1440);
          }
          if (route === "/fulook") {
            await expect(page.locator('nav[aria-label="Điều hướng Fulook"]')).toBeVisible();
            const highlightCols = await page
              .locator("#tinh-nang")
              .evaluate((el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
            expect(highlightCols).toBe(3);
            const containerWidth = await page
              .locator("main > div")
              .first()
              .evaluate((el) => el.getBoundingClientRect().width);
            expect(containerWidth).toBeLessThanOrEqual(1440);
          }
        }
      }
    }

    await base.assertNoRuntimeErrors();
  });
});
