import { defineConfig } from "@playwright/test";
const external = process.env.SMOKE_URL;
const baseURL = external || "http://127.0.0.1:3141";
export default defineConfig({
  workers: 2,
  projects: (["chromium", "firefox", "webkit"] as const).map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  testDir: "./tests/e2e",
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: external
    ? undefined
    : { command: "pnpm start -p 3141", url: baseURL },
});
