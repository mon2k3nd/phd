import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/specs",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 35_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL: "http://localhost:3000",
    channel: "chrome",
    headless: true,
    viewport: { width: 1920, height: 1080 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
