import { defineConfig } from "@playwright/test";

// Pure tests only. No browser, application server, database or service credentials.
export default defineConfig({
  testDir: "./tests/unit",
  forbidOnly: !!process.env.CI,
  workers: 1,
  reporter: "list",
});
