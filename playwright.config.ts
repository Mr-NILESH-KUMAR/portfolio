import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4179";

export default defineConfig({
  testDir: "./tests",
  projects: [
    { name: "dark" },
    {
      name: "light",
      use: {
        storageState: {
          cookies: [],
          origins: [{
            origin: baseURL,
            localStorage: [{ name: "portfolio-theme", value: "light" }],
          }],
        },
      },
    },
  ],
  use: {
    baseURL,
    channel: process.platform === "win32" ? "msedge" : undefined,
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4179 --strictPort",
    url: baseURL,
  },
});
