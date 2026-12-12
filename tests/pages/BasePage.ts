import { expect, type Page } from "@playwright/test";

export class BasePage {
  readonly page: Page;
  readonly consoleErrors: string[] = [];
  readonly pageErrors: string[] = [];

  constructor(page: Page) {
    this.page = page;
  }

  attachErrorListeners(): void {
    this.page.on("console", (msg) => {
      if (msg.type() === "error") {
        this.consoleErrors.push(msg.text());
      }
    });
    this.page.on("pageerror", (err) => {
      this.pageErrors.push(err.message);
    });
  }

  async assertNoRuntimeErrors(): Promise<void> {
    expect(
      this.consoleErrors,
      `Expected 0 console errors, got: ${this.consoleErrors.join(" | ")}`,
    ).toEqual([]);
    expect(
      this.pageErrors,
      `Expected 0 uncaught page errors, got: ${this.pageErrors.join(" | ")}`,
    ).toEqual([]);
  }

  async assertNoHorizontalOverflow(): Promise<void> {
    const metrics = await this.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      metrics.scrollWidth,
      `Expected no horizontal overflow (${metrics.scrollWidth} <= ${metrics.innerWidth})`,
    ).toBeLessThanOrEqual(metrics.innerWidth);
  }
}
