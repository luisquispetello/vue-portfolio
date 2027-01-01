import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:4321";

export default defineConfig({
  testDir: "tests",
  forbidOnly: true,
  use: { baseURL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && npm run preview",
    url: baseURL,
    // Con un agente de IA, Astro manda el servidor a segundo plano y Playwright lo da por terminado.
    env: { ASTRO_PREVIEW_BACKGROUND: "0" },
    reuseExistingServer: false,
  },
});
