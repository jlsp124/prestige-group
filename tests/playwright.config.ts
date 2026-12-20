import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const baseURL = "http://127.0.0.1:4395";
const engine = process.env.PRESTIGE_TEST_ENGINE;
const browserName = engine === "webkit" || engine === "firefox" ? engine : "chromium";
const executablePath = browserName === "chromium" ? process.env.PRESTIGE_TEST_BROWSER :
  browserName === "webkit" ? process.env.PRESTIGE_TEST_WEBKIT : undefined;
const channel = browserName === "chromium" && process.platform === "win32" && !executablePath && !process.env.CI
  ? "chrome"
  : undefined;

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  outputDir: fileURLToPath(new URL("../test-results/", import.meta.url)),
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  timeout: 35_000,
  use: {
    baseURL,
    browserName,
    channel,
    launchOptions: executablePath ? { executablePath } : undefined,
    viewport: { width: 1440, height: 900 },
    serviceWorkers: "block",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node tests/serve-dist.mjs",
    cwd: root,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
