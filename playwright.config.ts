import { defineConfig, devices } from "@playwright/test";

// Own port, so it never collides with a production server left running on 3000.
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Build and serve production code. RAWG_API_KEY is blanked so the tests run on the
    // bundled demo games and do not depend on a third-party API.
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: { RAWG_API_KEY: "" },
    timeout: 240_000,
  },
});
