import { test, expect } from "@playwright/test";
test("storefront review is excluded from production", async ({ request }) => {
  for (const path of [
    "/storefront-lab",
    "/storefront-lab?review=1",
    "/storefront-lab/media/campaign-01-large.webp",
  ]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
  const home = await request.get("/");
  expect(await home.text()).not.toMatch(
    /storefront-lab|sf-header|cinematic-lab|campaign-01-/,
  );
});
