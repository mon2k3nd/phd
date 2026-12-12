import fs from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { AdminPage, type AdminTabLabel } from "../pages/AdminPage";
import { HomePage } from "../pages/HomePage";

const ALL_ADMIN_TABS: { label: AdminTabLabel; expectedHeading: RegExp }[] = [
  {
    label: "Dự án & Thiết bị",
    expectedHeading: /Dự án & Màn hình Thiết bị/i,
  },
  {
    label: "Hero & Chân dung",
    expectedHeading: /Tiêu đề & Lời mở đầu Trang chủ/i,
  },
  {
    label: "Quy trình 7 bước",
    expectedHeading: /Quy trình 7 bước Triển khai/i,
  },
  {
    label: "Kiến trúc & Kỹ thuật",
    expectedHeading: /Chỉ số Năng lực/i,
  },
  {
    label: "Liên hệ & Hộp thư",
    expectedHeading: /Thương hiệu & Kênh Liên hệ/i,
  },
];

test.describe("MOD-04: Admin Studio CMS, Uploads, Server Sync & Leads Inbox", () => {
  test("PHD_ADM_TC_001: /admin renders cleanly over sky with 0 runtime errors, no global chrome collision, and switches across all 5 tabs", async ({
    page,
  }) => {
    const admin = new AdminPage(page);
    admin.attachErrorListeners();

    await admin.goto();

    // Sky canvas mounted underneath admin workspace
    const canvasBox = await admin.skyCanvas.boundingBox();
    expect(canvasBox, "WebGL sky canvas must be mounted on /admin").not.toBeNull();
    expect(canvasBox!.width).toBeGreaterThan(300);
    expect(canvasBox!.height).toBeGreaterThan(300);

    // No global site header/footer chrome collision
    await expect(page.locator('header nav[aria-label="Điều hướng chính"]')).toHaveCount(0);
    await expect(page.locator("footer")).toHaveCount(0);
    await expect(page.locator("header")).toHaveCount(1);

    // Switch cleanly across all 5 tabs
    for (const tab of ALL_ADMIN_TABS) {
      await admin.selectTab(tab.label);
      const panel = page.getByRole("tabpanel");
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("heading").first()).toContainText(
        tab.expectedHeading,
      );
    }

    await admin.assertNoHorizontalOverflow();
    await admin.assertNoRuntimeErrors();
  });

  test("PHD_ADM_TC_002: Real upload + server save + fresh incognito visitor verification on #work", async ({
    page,
    browser,
    request,
  }) => {
    const admin = new AdminPage(page);
    admin.attachErrorListeners();

    const uploadedFileUrls: string[] = [];
    // Snapshot existing server config so test never wipes user's live CMS data
    const prevConfigRes = await request.get("/api/site-config");
    const prevConfigJson = (await prevConfigRes.json()) as {
      hasServerOverride?: boolean;
      config?: unknown;
    };
    const testImagePath = path.join(
      process.cwd(),
      "public",
      "images",
      "hero-cyber.png",
    );

    // Intercept upload responses so we know the exact server filename to clean up
    page.on("response", async (res) => {
      if (res.url().includes("/api/upload") && res.request().method() === "POST") {
        try {
          const json = (await res.json()) as { ok?: boolean; url?: string };
          if (json?.ok && json.url) {
            uploadedFileUrls.push(json.url);
          }
        } catch {
          // ignore non-json
        }
      }
    });

    try {
      // Start from clean default config so any pre-existing incomplete user draft doesn't block validation;
      // the user's exact config is restored in finally{}.
      if (prevConfigJson?.hasServerOverride) {
        await request.delete("/api/site-config");
      }

      await admin.goto();
      await admin.selectTab("Dự án & Thiết bị");

      // Add a new project
      await page.getByRole("button", { name: /Thêm dự án mới/i }).click();

      // Upload public/images/hero-cyber.png via the real slides file input on the expanded new project card
      const firstProjectCard = page.locator("article").first();
      const fileInput = firstProjectCard.locator('input[type="file"][multiple]');
      await fileInput.setInputFiles(testImagePath);

      // Single-file upload opens ImageCropModal — click "Áp dụng & Tải lên"
      const applyCropBtn = page.getByRole("button", {
        name: /Áp dụng & Tải lên/i,
      });
      await expect(applyCropBtn).toBeVisible({ timeout: 10_000 });
      await expect(applyCropBtn).toBeEnabled({ timeout: 10_000 });
      await applyCropBtn.click();

      // Wait for the upload response & slide thumbnail to appear in the admin card
      await expect
        .poll(() => uploadedFileUrls.length, {
          message: "Expected /api/upload POST to return an uploaded /uploads/... URL",
          timeout: 10_000,
        })
        .toBeGreaterThan(0);

      const uploadedUrl = uploadedFileUrls[0]!;
      expect(uploadedUrl.startsWith("/uploads/")).toBe(true);

      await expect(
        firstProjectCard.locator(`img[src="${uploadedUrl}"]`).first(),
      ).toBeVisible();

      // Click Lưu & Xuất bản and wait for PUT /api/site-config to succeed
      const saveResponsePromise = page.waitForResponse(
        (res) =>
          res.url().includes("/api/site-config") &&
          res.request().method() === "PUT" &&
          res.status() === 200,
      );
      await admin.saveButton.click();
      await saveResponsePromise;

      // Open a fresh incognito browser context with empty localStorage at /
      const incognitoContext = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
      });
      const visitorPage = await incognitoContext.newPage();
      const visitorHome = new HomePage(visitorPage);
      visitorHome.attachErrorListeners();

      try {
        await visitorHome.goto();
        await visitorHome.workSection.scrollIntoViewIfNeeded();

        const uploadedImg = visitorHome.workSection
          .locator(`img[src="${uploadedUrl}"]`)
          .first();
        await expect(uploadedImg).toBeVisible({ timeout: 10_000 });
        await uploadedImg.scrollIntoViewIfNeeded();

        await expect
          .poll(
            async () =>
              uploadedImg.evaluate((img: HTMLImageElement) => ({
                complete: img.complete,
                naturalWidth: img.naturalWidth,
              })),
            { timeout: 10_000 },
          )
          .toEqual(
            expect.objectContaining({
              complete: true,
              naturalWidth: expect.any(Number),
            }),
          );

        const naturalWidth = await uploadedImg.evaluate(
          (img: HTMLImageElement) => img.naturalWidth,
        );
        expect(naturalWidth).toBeGreaterThan(0);

        await visitorHome.assertNoRuntimeErrors();
      } finally {
        await incognitoContext.close();
      }

      await admin.assertNoRuntimeErrors();
    } finally {
      // Restore previous server config (or delete if none existed before test)
      if (prevConfigJson?.hasServerOverride && prevConfigJson.config) {
        await request.put("/api/site-config", { data: prevConfigJson.config });
      } else {
        await request.delete("/api/site-config");
      }

      // Remove any temporary uploaded file(s) from public/uploads/
      for (const url of uploadedFileUrls) {
        const filename = path.basename(url);
        if (filename && url.startsWith("/uploads/")) {
          const fullPath = path.join(process.cwd(), "public", "uploads", filename);
          await fs.unlink(fullPath).catch(() => {});
        }
      }
    }
  });

  test("PHD_ADM_TC_003: Real Leads inbox flow (POST /api/leads -> view -> mark Đã liên hệ -> cleanup)", async ({
    page,
    request,
  }) => {
    const admin = new AdminPage(page);
    admin.attachErrorListeners();

    const uniqueToken = `E2E-LEAD-${Date.now()}`;
    const testMessage = `Yêu cầu kiểm thử tự động ${uniqueToken}`;
    let createdLeadId: string | null = null;

    try {
      const createRes = await request.post("/api/leads", {
        data: {
          scope: "Web / SaaS",
          contactInfo: "qa-e2e@phddeveloper.vn",
          message: testMessage,
          source: "iphone-contact",
        },
      });
      expect(createRes.ok()).toBe(true);
      const createJson = (await createRes.json()) as {
        ok: boolean;
        lead?: { id: string };
      };
      expect(createJson.ok).toBe(true);
      createdLeadId = createJson.lead?.id ?? null;
      expect(createdLeadId).toBeTruthy();

      await admin.goto();
      await admin.selectTab("Liên hệ & Hộp thư");

      const leadCard = page.locator("article").filter({ hasText: uniqueToken }).first();
      await expect(leadCard).toBeVisible({ timeout: 10_000 });
      await expect(leadCard).toContainText("qa-e2e@phddeveloper.vn");

      const patchPromise = page.waitForResponse(
        (res) =>
          res.url().includes("/api/leads") &&
          res.request().method() === "PATCH" &&
          res.status() === 200,
      );
      await leadCard.getByRole("button", { name: "Đã liên hệ", exact: true }).click();
      await patchPromise;

      // Verify badge updated to Đã liên hệ on the lead card
      await expect(leadCard.locator("span").filter({ hasText: /^Đã liên hệ$/ }).first()).toBeVisible();

      await admin.assertNoRuntimeErrors();
    } finally {
      if (createdLeadId) {
        await request.delete(`/api/leads?id=${encodeURIComponent(createdLeadId)}`);
      }
    }
  });

  test("PHD_ADM_TC_004: Xem trang chủ navigates from /admin to /, and deleted routes return HTTP 404", async ({
    page,
    request,
  }) => {
    const admin = new AdminPage(page);
    admin.attachErrorListeners();

    await admin.goto();
    await admin.viewHomeLink.click();

    await expect(page).toHaveURL(/\/$/);
    const home = new HomePage(page);
    await expect(home.heroHeading).toBeVisible();
    await admin.assertNoRuntimeErrors();

    for (const deletedRoute of ["/blog", "/ecosystem", "/hire"]) {
      const res = await request.get(deletedRoute);
      expect(
        res.status(),
        `Expected deleted route ${deletedRoute} to return HTTP 404`,
      ).toBe(404);
    }
  });

  test("PHD_ADM_TC_005: Mobile viewport 390x844 on /admin has zero horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const admin = new AdminPage(page);
    admin.attachErrorListeners();

    await admin.goto();
    await admin.assertNoHorizontalOverflow();
    await admin.assertNoRuntimeErrors();
  });

  test("PHD_ADM_TC_006: Empty-field validation blocks save and shows inline + toast error", async ({
    page,
  }) => {
    const admin = new AdminPage(page);
    admin.attachErrorListeners();

    let putRequests = 0;
    page.on("request", (req) => {
      if (req.url().includes("/api/site-config") && req.method() === "PUT") {
        putRequests += 1;
      }
    });

    await admin.goto();
    await admin.selectTab("Dự án & Thiết bị");

    const firstProjectCard = page.locator("article").first();
    const toggleBtn = firstProjectCard.locator("button").first();
    const expanded = await toggleBtn.getAttribute("aria-expanded");
    if (expanded !== "true") {
      await toggleBtn.click();
    }

    // Locate the "Tên dự án *" field input inside the expanded first project card
    const titleInput = firstProjectCard
      .locator("label")
      .filter({ hasText: /Tên dự án/i })
      .locator("../..")
      .locator("input")
      .first();

    await expect(titleInput).toBeVisible();
    await titleInput.fill("");

    // Inline validation hint appears immediately
    await expect(
      firstProjectCard.getByText(/Không được để trống/i).first(),
    ).toBeVisible();

    // Header validation summary pill appears
    await expect(page.getByText(/mục cần sửa/i).first()).toBeVisible();

    // Attempt to save — must be blocked with error toast and 0 PUT requests
    await admin.saveButton.click();

    await expect(page.getByText(/Chưa thể lưu:/i).first()).toBeVisible({
      timeout: 5_000,
    });
    expect(putRequests).toBe(0);

    await admin.assertNoRuntimeErrors();
  });
});
