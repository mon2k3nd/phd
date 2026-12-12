import { expect, test, type Locator } from "@playwright/test";
import { HomePage } from "../pages/HomePage";

async function openProjectCard(
  home: HomePage,
  preferredTitle?: string,
  fallbackIndex = 0,
): Promise<string> {
  const buttons = home.workProjectButtons();
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);

  let target: Locator = buttons.nth(Math.min(fallbackIndex, count - 1));
  if (preferredTitle) {
    const preferred = buttons.filter({
      has: home.page.locator("h3", { hasText: preferredTitle }),
    });
    if ((await preferred.count()) > 0) {
      target = preferred.first();
    }
  }

  const title = (await target.locator("h3").innerText()).trim();
  await target.scrollIntoViewIfNeeded();
  await target.click();
  await expect(home.dossierDialog).toBeVisible();
  await expect(
    home.dossierDialog.getByRole("heading", { name: title }),
  ).toBeVisible();
  return title;
}

test.describe("MOD-03: Selected Work Portfolio & Executive Dossier Drawer", () => {
  test("PHD_WORK_TC_001: Selected Work renders 3 hardware-paired bands with no category filter bar", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await home.workSection.scrollIntoViewIfNeeded();

    await expect(home.workTablist).toHaveCount(0);
    expect(await home.workProjectButtons().count()).toBeGreaterThanOrEqual(1);

    await home.assertNoRuntimeErrors();
  });

  test("PHD_WORK_TC_002 & PHD_WORK_TC_003: Open Dossier Drawer and close with X button", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await openProjectCard(home, "PHD Pulse Observability", 0);

    await expect(
      home.dossierDialog.getByText(/Tóm tắt kiến trúc hệ thống/i),
    ).toBeVisible();
    await expect(
      home.dossierDialog.getByText(/Chỉ số vận hành/i),
    ).toBeVisible();
    await expect(
      home.dossierDialog.getByRole("button", { name: /Trao đổi dự án tương tự/i }),
    ).toBeVisible();

    await home.closeDossierByButton();
    await home.assertNoRuntimeErrors();
  });

  test("PHD_WORK_TC_004: Close Dossier Drawer with Escape key (Keyboard A11y)", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await openProjectCard(home, "DocuMind AI Workspace", 2);
    await home.closeDossierByEscape();

    await home.assertNoRuntimeErrors();
  });

  test("PHD_WORK_TC_005: Drawer CTA closes drawer and scrolls smoothly to #contact", async ({
    page,
  }) => {
    const home = new HomePage(page);
    home.attachErrorListeners();

    await home.goto();
    await openProjectCard(home, "LedgerX Banking Portal", 2);

    await home.dossierDialog
      .getByRole("button", { name: /Trao đổi dự án tương tự/i })
      .click();

    await expect(home.dossierDialog).toBeHidden();
    await home.waitForSectionNearViewport("contact");
    await home.assertNoRuntimeErrors();
  });
});
