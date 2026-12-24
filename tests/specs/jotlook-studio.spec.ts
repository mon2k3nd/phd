import { expect, test } from "@playwright/test";
import { BasePage } from "../pages/BasePage";

test.describe("MOD-09: Jotlook Studio (Icon, Loading, Intro & 12 Occasions) & Server Auth Gate", () => {
  test("PHD_JOTLOOK_STUDIO_TC_001: Footer links to /jotlook/studio, unauthenticated users see login gate only & API returns 401", async ({
    page,
    request,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    const ssrRes = await request.get("/jotlook/studio");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    expect(ssrHtml).toContain("Đăng nhập Jotlook Studio");
    expect(ssrHtml).not.toContain("Bộ icon ứng dụng");
    expect(ssrHtml).not.toContain("Nạp lại Jotlook.json");
    expect(ssrHtml).not.toContain("mon2k3nd");

    const apiUnauth = await request.get("/api/jotlook-studio/app");
    expect(apiUnauth.status()).toBe(401);

    await page.goto("/jotlook", { waitUntil: "domcontentloaded" });
    const studioLink = page.locator("footer a[href='/jotlook/studio']");
    await studioLink.scrollIntoViewIfNeeded();
    await expect(studioLink).toBeVisible();
    await studioLink.click();

    await expect(page).toHaveURL(/\/jotlook\/studio$/);
    await expect(
      page.getByRole("heading", { name: "Đăng nhập Jotlook Studio" }),
    ).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);

    await base.assertNoHorizontalOverflow();
    await base.assertNoRuntimeErrors();
  });

  test("PHD_JOTLOOK_STUDIO_TC_002: Rejects empty and invalid credentials with HTTP 401 and keeps Jotlook Studio locked", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/jotlook/studio", { waitUntil: "domcontentloaded" });

    const errorBanner = page.locator("form [role='alert']");

    await page.getByRole("button", { name: "Mở khóa Jotlook Studio" }).click();
    await expect(errorBanner).toContainText("Vui lòng nhập đầy đủ");

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("wrong-pass");
    const [authRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/type-studio/auth") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Mở khóa Jotlook Studio" }).click(),
    ]);
    expect(authRes.status()).toBe(401);
    await expect(errorBanner).toContainText(
      "Tài khoản hoặc mật khẩu chưa chính xác",
    );
    await expect(page.locator("iframe")).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("PHD_JOTLOOK_STUDIO_TC_003: Unlocks Jotlook Studio, switches modes & occasions, persists reload, and locks on logout", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/jotlook/studio", { waitUntil: "domcontentloaded" });

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("admin");
    await page.getByRole("button", { name: "Mở khóa Jotlook Studio" }).click();

    const frame = page.frameLocator('iframe[title="Jotlook Studio Interactive"]');
    await expect(frame.locator("#view")).toBeVisible({ timeout: 15000 });
    await expect(frame.locator("#bundle")).toBeVisible();

    // Switch event occasion to Tết Nguyên đán (3) and switch mode to Loading
    await frame.locator("#event").selectOption("3");
    await expect(frame.locator("#variants button")).toHaveCount(3);
    await frame.locator("nav button").nth(1).click();
    await expect(frame.locator("#controls")).toBeVisible();

    // Persist across reload
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(frame.locator("#view")).toBeVisible({ timeout: 15000 });
    await base.assertNoHorizontalOverflow();

    // Logout locks session & revokes API access
    await page.getByRole("button", { name: "Khóa phiên" }).click();
    await expect(
      page.getByRole("heading", { name: "Đăng nhập Jotlook Studio" }),
    ).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);

    const postLogoutApp = await page.request.get("/api/jotlook-studio/app");
    expect(postLogoutApp.status()).toBe(401);

    await base.assertNoRuntimeErrors();
  });

  test("PHD_JOTLOOK_STUDIO_TC_004: Mobile 390x844 has zero horizontal overflow across login gate and Jotlook Studio iframe", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/jotlook/studio", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "Đăng nhập Jotlook Studio" }),
    ).toBeVisible();
    await base.assertNoHorizontalOverflow();

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("admin");
    await page.getByRole("button", { name: "Mở khóa Jotlook Studio" }).click();

    const frame = page.frameLocator('iframe[title="Jotlook Studio Interactive"]');
    await expect(frame.locator("#view")).toBeVisible({ timeout: 15000 });
    await base.assertNoHorizontalOverflow();

    const iframeEl = page.locator('iframe[title="Jotlook Studio Interactive"]');
    const frameHandle = await iframeEl.elementHandle();
    const contentFrame = await frameHandle?.contentFrame();
    expect(contentFrame).toBeTruthy();
    const innerOverflow = await contentFrame!.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(innerOverflow.scrollWidth).toBeLessThanOrEqual(innerOverflow.innerWidth + 1);

    await base.assertNoRuntimeErrors();
  });
});
