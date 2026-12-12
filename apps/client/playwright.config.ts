import { defineConfig, devices } from "@playwright/test";

/**
 * Browser checks of the client (PR 6.2, 6.3), against the real server serving the built client
 * (docs/decisions/0012), with its own database file: captures of every component in /ui-lab, compared with the
 * approved ones, and an accessibility scan. The captures depend on the platform's font rendering, so
 * the reference images are the Linux ones made in CI.
 */
export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}-{platform}{ext}",
  fullyParallel: false,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" } },
  use: {
    baseURL: "http://localhost:2580",
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    colorScheme: "dark",
    locale: "ro-RO",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: "pnpm build && pnpm --filter @arena/server start",
    url: "http://localhost:2580/health",
    env: { PORT: "2580", DATABASE_PATH: "./data/e2e.sqlite" },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
