import { test, expect } from "@playwright/test";
test("storefront review is excluded from production", async ({ request }) => {
  for (const path of [
    "/storefront-lab",
    "/storefront-lab?review=1",
    "/storefront-lab/media/campaign-01-large.webp",
    "/storefront-lab/experience",
    "/backend-lab",
    "/api/v1/collections",
    "/api/v1/fragrances/noctis",
  ]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    if (path.startsWith("/api/")) {
      expect((await request.post(path)).status()).toBe(404);
      expect(response.headers()["cache-control"]).toContain("no-store");
    }
  }
  const home = await request.get("/");
  expect(await home.text()).not.toMatch(
    /storefront-lab|sf-header|cinematic-lab|campaign-01-/,
  );
});
