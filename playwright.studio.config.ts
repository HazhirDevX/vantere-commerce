import { defineConfig } from "@playwright/test";
const externalUrl = process.env.STUDIO_URL;
const url = externalUrl ?? "http://127.0.0.1:3142";
export default defineConfig({
  outputDir: "test-results/studio",
  testDir: "./tests/studio",
  timeout: 60000,
  workers: 1,
  reporter: "list",
  projects: (["chromium", "firefox", "webkit"] as const).map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  use: { baseURL: url, reducedMotion: "reduce", screenshot: "only-on-failure" },
  webServer: externalUrl
    ? undefined
    : {
        command: "pnpm dev --hostname 127.0.0.1 -p 3142",
        url: url + "/design-system",
        timeout: 120000,
      },
});
