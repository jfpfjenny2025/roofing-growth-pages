import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;

// Full E2E tests create accounts and leads. Never point them at a hosted project.
const rawDbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let dbUrl: URL | null = null;
try {
  if (rawDbUrl) dbUrl = new URL(rawDbUrl);
} catch {
  // Invalid URLs fail closed below.
}
if (!dbUrl || dbUrl.protocol !== "http:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(dbUrl.hostname) ||
    dbUrl.username || dbUrl.password ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("E2E requires explicit local Supabase URL, anon key and service role key. Use npm run test:unit for database-free checks.");
}


export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      RESEND_API_KEY: "",
      NEXT_PUBLIC_APP_URL: baseURL,
      NEXT_PUBLIC_ROOT_DOMAIN: "localhost:3000",
    },
    timeout: 120_000,
  },
});
