import { defineConfig, devices } from "@playwright/experimental-ct-react";

// Visual tests: Playwright component tests that mount <Excalidraw /> with
// fixture scenes and take screenshots (see playwright/). The packages are
// compiled from source, as in excalidraw-app, so nothing needs building first.
export default defineConfig({
  testDir: "./playwright",
  timeout: 60 * 1000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? "list" : "html",
  use: {
    trace: "retain-on-failure",
    ctPort: 3100,
    ctViteConfig: {
      resolve: {
        // resolve workspace packages to their sources (see vitest.config.mts)
        conditions: ["excalidraw-source"],
      },
      css: {
        preprocessorOptions: { scss: { api: "modern-compiler" } },
      },
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
