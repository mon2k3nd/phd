import { expect, test } from "@playwright/test";
import { BasePage } from "../pages/BasePage";

test.describe("MOD-07: Fulook Studio (Layer Studio, Kit & 20-page Guide) & Server Auth Gate", () => {
  test("PHD_FULOOK_STUDIO_TC_001: Footer links to /fulook/studio and unauthenticated users only see login gate & all Fulook Studio APIs return 401", async ({
    page,
    request,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    const ssrRes = await request.get("/fulook/studio");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    expect(ssrHtml).toContain("Đăng nhập Fulook Studio");
    expect(ssrHtml).not.toContain("Cấu tạo logo");
    expect(ssrHtml).not.toContain("bookImage");
    expect(ssrHtml).not.toContain("Fulook-Brand-Guide.pdf");
    expect(ssrHtml).not.toContain("mon2k3nd");

    for (const endpoint of [
      "/api/fulook-studio/app",
      "/api/fulook-studio/assets?part=presets",
      "/api/fulook-studio/assets?part=svg&index=0",
      "/api/fulook-studio/assets?part=page&index=0",
      "/api/fulook-studio/assets?part=pages&start=0&count=5",
      "/api/fulook-studio/assets?part=kit",
      "/api/fulook-studio/assets?part=pdf",
    ]) {
      const res = await request.get(endpoint);
      expect(res.status(), `Expected 401 for unauthenticated ${endpoint}`).toBe(401);
    }

    await page.goto("/fulook", { waitUntil: "domcontentloaded" });
    const studioLink = page.locator("footer a[href='/fulook/studio']");
    await studioLink.scrollIntoViewIfNeeded();
    await expect(studioLink).toBeVisible();
    await studioLink.click();

    await expect(page).toHaveURL(/\/fulook\/studio$/);
    await expect(
      page.getByRole("heading", { name: "Đăng nhập Fulook Studio" }),
    ).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);

    await base.assertNoHorizontalOverflow();
    await base.assertNoRuntimeErrors();
  });

  test("PHD_FULOOK_STUDIO_TC_002: Rejects empty and invalid credentials with HTTP 401 and keeps Fulook Studio locked", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fulook/studio", { waitUntil: "domcontentloaded" });

    const errorBanner = page.locator("form [role='alert']");

    await page.getByRole("button", { name: "Mở khóa Fulook Studio" }).click();
    await expect(errorBanner).toContainText("Vui lòng nhập đầy đủ");

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("wrong-pass");
    const [authRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/type-studio/auth") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Mở khóa Fulook Studio" }).click(),
    ]);
    expect(authRes.status()).toBe(401);
    await expect(errorBanner).toContainText(
      "Tài khoản hoặc mật khẩu chưa chính xác",
    );
    await expect(page.locator("iframe")).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("PHD_FULOOK_STUDIO_TC_003: Unlocks Layer Studio, 20-page Cẩm nang, ZIP/PDF assets, persists reload, and locks on logout", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fulook/studio", { waitUntil: "domcontentloaded" });

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("admin");
    await page.getByRole("button", { name: "Mở khóa Fulook Studio" }).click();

    await expect(page.getByRole("tab", { name: /Logo theo mùa/i })).toBeVisible();
    await page.getByRole("tab", { name: /Layer/i }).click();

    const frame = page.frameLocator('iframe[title="Fulook Layer Studio & Cẩm nang"]');
    await expect(frame.locator("#openBook")).toBeVisible({ timeout: 15000 });
    await expect(frame.locator("canvas").first()).toBeVisible({ timeout: 15000 });

    // Open 20-page Cẩm nang modal & verify dynamic page image load + pagination
    await frame.locator("#openBook").click();
    await expect(frame.locator("dialog#manual")).toHaveAttribute("open", "");
    await expect(frame.locator("#bookPos")).toHaveText("1 / 20");
    await expect(frame.locator("#bookImage")).toHaveAttribute(
      "src",
      /^data:image\/jpeg;base64,/,
      { timeout: 15000 },
    );

    await frame.locator("#bookNext").click();
    await expect(frame.locator("#bookPos")).toHaveText("2 / 20");
    await expect(frame.locator("#bookImage")).toHaveAttribute(
      "src",
      /^data:image\/jpeg;base64,/,
      { timeout: 15000 },
    );
    await frame.locator("#bookExit").click();

    // Verify authenticated asset endpoints (SVG 0, Master ZIP, Brand PDF)
    const svgRes = await page.request.get("/api/fulook-studio/assets?part=svg&index=0");
    expect(svgRes.status()).toBe(200);
    const svgJson = (await svgRes.json()) as { svg: string };
    expect(svgJson.svg.startsWith("data:image/svg+xml")).toBe(true);

    const kitRes = await page.request.get("/api/fulook-studio/assets?part=kit");
    expect(kitRes.status()).toBe(200);
    const kitBuf = await kitRes.body();
    expect(kitBuf.slice(0, 2).toString("utf8")).toBe("PK");

    const pdfRes = await page.request.get("/api/fulook-studio/assets?part=pdf");
    expect(pdfRes.status()).toBe(200);
    const pdfBuf = await pdfRes.body();
    expect(pdfBuf.slice(0, 5).toString("utf8")).toBe("%PDF-");

    // Reload persistence
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("tab", { name: /Logo theo mùa/i })).toBeVisible({ timeout: 15000 });
    await page.getByRole("tab", { name: /Layer/i }).click();
    await expect(frame.getByText("Fulook Layer Studio")).toBeVisible({ timeout: 15000 });
    await base.assertNoHorizontalOverflow();

    // Logout locks session & revokes API access
    await page.getByRole("button", { name: "Khóa phiên" }).click();
    await expect(
      page.getByRole("heading", { name: "Đăng nhập Fulook Studio" }),
    ).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);

    const postLogoutApp = await page.request.get("/api/fulook-studio/app");
    expect(postLogoutApp.status()).toBe(401);

    await base.assertNoRuntimeErrors();
  });

  test("PHD_FULOOK_STUDIO_TC_004: Mobile 390x844 has zero horizontal overflow across login gate, Layer Studio iframe, and Cẩm nang", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fulook/studio", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "Đăng nhập Fulook Studio" }),
    ).toBeVisible();
    await base.assertNoHorizontalOverflow();

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("admin");
    await page.getByRole("button", { name: "Mở khóa Fulook Studio" }).click();

    await expect(page.getByRole("tab", { name: /Logo theo mùa/i })).toBeVisible();
    await page.getByRole("tab", { name: /Layer/i }).click();

    const frame = page.frameLocator('iframe[title="Fulook Layer Studio & Cẩm nang"]');
    await expect(frame.locator("#openBook")).toBeVisible({ timeout: 15000 });
    await expect(frame.locator("canvas").first()).toBeVisible({ timeout: 15000 });
    await base.assertNoHorizontalOverflow();

    // Verify iframe inner layout also has zero horizontal overflow on 390px mobile
    const iframeEl = page.locator('iframe[title="Fulook Layer Studio & Cẩm nang"]');
    const frameHandle = await iframeEl.elementHandle();
    const contentFrame = await frameHandle?.contentFrame();
    expect(contentFrame).toBeTruthy();
    const innerOverflow = await contentFrame!.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(innerOverflow.scrollWidth).toBeLessThanOrEqual(innerOverflow.innerWidth + 1);

    await frame.locator("#openBook").click();
    await expect(frame.locator("dialog#manual")).toHaveAttribute("open", "");
    await expect(frame.locator("#bookImage")).toHaveAttribute(
      "src",
      /^data:image\/jpeg;base64,/,
      { timeout: 15000 },
    );
    await frame.locator("#bookExit").click();

    await base.assertNoRuntimeErrors();
  });
});
