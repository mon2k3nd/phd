import { expect, test } from "@playwright/test";
import { BasePage } from "../pages/BasePage";

test.describe("MOD-06: Footer PHD Studio (Type Studio 20 & Motion Studio 90) & Server Auth Gate", () => {
  test("PHD_STUDIO_TC_001: Footer links to /type-studio and unauthenticated users only see login gate & /api/type-studio/motion-90 returns 401", async ({
    page,
    request,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    const ssrRes = await request.get("/type-studio");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    expect(ssrHtml).toContain("Đăng nhập PHD Studio");
    expect(ssrHtml).not.toContain("Điều chỉnh bản dựng");
    expect(ssrHtml).not.toContain("mon2k3nd");

    const apiUnauth = await request.get("/api/type-studio/motion-90?start=60&count=15");
    expect(apiUnauth.status()).toBe(401);

    const guideUnauth = await request.get("/api/type-studio/design-guide?part=meta");
    expect(guideUnauth.status()).toBe(401);

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const studioLink = page.locator("footer a[href='/type-studio']");
    await studioLink.scrollIntoViewIfNeeded();
    await expect(studioLink).toBeVisible();
    await studioLink.click();

    await expect(page).toHaveURL(/\/type-studio$/);
    await expect(
      page.getByRole("heading", { name: "Đăng nhập PHD Studio" }),
    ).toBeVisible();
    await expect(page.locator("#type-studio-stage")).toHaveCount(0);
    await expect(page.locator("#motion-hero-preview")).toHaveCount(0);

    await base.assertNoHorizontalOverflow();
    await base.assertNoRuntimeErrors();
  });

  test("PHD_STUDIO_TC_002: Rejects empty and invalid credentials with HTTP 401 and keeps studio locked", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/type-studio", { waitUntil: "domcontentloaded" });

    const errorBanner = page.locator("form [role='alert']");

    await page.getByRole("button", { name: "Mở khóa PHD Studio" }).click();
    await expect(errorBanner).toContainText("Vui lòng nhập đầy đủ");

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("wrong-pass");
    const [authRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/type-studio/auth") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Mở khóa PHD Studio" }).click(),
    ]);
    expect(authRes.status()).toBe(401);
    await expect(errorBanner).toContainText(
      "Tài khoản hoặc mật khẩu chưa chính xác",
    );
    await expect(page.locator("#type-studio-stage")).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("PHD_STUDIO_TC_003: Unlocks both Type Studio (20) & Motion Studio (90 GIF), recolors/searches GIFs, persists reload, and locks on logout", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/type-studio", { waitUntil: "domcontentloaded" });

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("admin");
    await page.getByRole("button", { name: "Mở khóa PHD Studio" }).click();

    await expect(page.locator("#type-studio-stage")).toBeVisible();
    await expect(page.locator("#type-studio-stage svg")).toBeVisible();
    await expect(page.getByText("Điều chỉnh bản dựng")).toBeVisible();
    await expect(page.getByText("20 Vector • 90 GIF • 16 Trang")).toHaveCount(0);

    // Unified 3-brand switcher (PHD -> Fulook -> Jotlook -> PHD) directly inside /type-studio
    const brandSwitcher = page.getByRole("tablist", { name: "Chọn dự án Studio" });
    await expect(brandSwitcher.getByRole("tab", { name: "PHD" })).toBeVisible();
    await expect(brandSwitcher.getByRole("tab", { name: "Fulook" })).toBeVisible();
    await expect(brandSwitcher.getByRole("tab", { name: "Jotlook" })).toBeVisible();

    await brandSwitcher.getByRole("tab", { name: "Fulook" }).click();
    await expect(page.getByRole("tab", { name: /Logo theo mùa/i })).toBeVisible();
    await page.getByRole("tab", { name: /Layer Studio/i }).click();
    await expect(
      page.frameLocator('iframe[title="Fulook Studio Workspace"]').locator("#openBook"),
    ).toBeVisible({ timeout: 15000 });

    await brandSwitcher.getByRole("tab", { name: "Jotlook" }).click();
    await expect(
      page.frameLocator('iframe[title="Jotlook Studio Workspace"]').locator("#view"),
    ).toBeVisible({ timeout: 15000 });

    await brandSwitcher.getByRole("tab", { name: "PHD" }).click();
    await expect(page.locator("#type-studio-stage svg")).toBeVisible();

    // Test Type Studio preset switch
    await page.getByRole("button", { name: /05.*Gõ cửa/i }).click();
    await expect(
      page.getByText("P gõ nhẹ hai lần bằng bầu chữ. H đáp lại rồi truyền nhịp cho D."),
    ).toBeVisible();

    // Switch to Motion Studio (90 GIF) tab inside the same place
    await page
      .getByRole("tablist", { name: "Chuyển công cụ Studio" })
      .getByRole("tab", { name: /Motion Studio/i })
      .click();

    await expect(page.locator("#motion-hero-preview img")).toHaveAttribute(
      "src",
      /^blob:/,
    );
    await expect(page.locator("#motion-gif-grid button")).toHaveCount(12);

    // Search for preset 01 "Mã nguồn" with Vietnamese diacritics and check palette switch
    await page.getByPlaceholder("Tìm theo tên hoặc số mẫu…").fill("Mã nguồn");
    await expect(page.locator("#motion-gif-grid button")).toHaveCount(1);
    await page.locator("#motion-gif-grid button").first().click();
    await expect(page.getByRole("heading", { name: "Mã nguồn" })).toBeVisible();

    await page.getByRole("button", { name: "Ngọc" }).click();
    await expect(page.getByLabel("HEX Thân logo")).toHaveValue("#073E39");

    // Switch to Design Guide (Cẩm nang 16 trang) tab inside the same place
    await page
      .getByRole("tablist", { name: "Chuyển công cụ Studio" })
      .getByRole("tab", { name: /Cẩm nang/i })
      .click();

    await expect(page.locator("#design-guide-art svg")).toBeVisible();
    await expect(page.getByText("15,376°")).toBeVisible();
    await page.getByRole("button", { name: "Tọa độ" }).click();
    await expect(page.getByText("Điểm neo P1")).toBeVisible();
    await page.getByRole("button", { name: /Xem trang 05/i }).click();
    await expect(page.locator("#design-guide-canvas img")).toBeVisible();
    await expect(page.getByText("05 / 16")).toBeVisible();

    // Session cookie persists across page reload
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("#type-studio-stage svg")).toBeVisible();
    await base.assertNoHorizontalOverflow();

    // Lock / Logout clears session cookie
    await page.getByRole("button", { name: "Khóa phiên" }).click();
    await expect(
      page.getByRole("heading", { name: "Đăng nhập PHD Studio" }),
    ).toBeVisible();
    await expect(page.locator("#type-studio-stage")).toHaveCount(0);

    await base.assertNoRuntimeErrors();
  });

  test("PHD_STUDIO_TC_004: Mobile 390x844 has zero horizontal overflow across login gate, Type Studio, and Motion Studio", async ({
    page,
  }) => {
    const base = new BasePage(page);
    base.attachErrorListeners();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/type-studio", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "Đăng nhập PHD Studio" }),
    ).toBeVisible();
    await base.assertNoHorizontalOverflow();

    await page.getByLabel("Tài khoản", { exact: true }).fill("mon2k3nd");
    await page.getByLabel("Mật khẩu", { exact: true }).fill("admin");
    await page.getByRole("button", { name: "Mở khóa PHD Studio" }).click();

    await expect(page.locator("#type-studio-stage svg")).toBeVisible();
    await base.assertNoHorizontalOverflow();

    // Switch to Motion Studio and Design Guide on mobile tablist
    await page
      .getByRole("tablist", { name: "Chuyển công cụ Studio trên di động" })
      .getByRole("tab", { name: /Motion/i })
      .click();
    await expect(page.locator("#motion-hero-preview img")).toHaveAttribute(
      "src",
      /^blob:/,
    );
    await base.assertNoHorizontalOverflow();

    await page
      .getByRole("tablist", { name: "Chuyển công cụ Studio trên di động" })
      .getByRole("tab", { name: /Cẩm nang/i })
      .click();
    await expect(page.locator("#design-guide-art svg")).toBeVisible();
    await base.assertNoHorizontalOverflow();
    await base.assertNoRuntimeErrors();
  });
});
