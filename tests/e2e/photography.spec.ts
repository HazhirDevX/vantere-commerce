import { test, expect } from "@playwright/test";
test("development photography is absent from production", async ({
  page,
  request,
}) => {
  const file = "noctis-01-front-large.webp";
  for (const path of [
    "/product-lab/media/" + file,
    "/docs/products/photography/noctis/" + file,
    "/products/obscura",
    "/products/imperium",
  ])
    expect((await request.get(path)).status()).toBe(404);
  await page.goto("/");
  expect(await page.content()).not.toMatch(
    /les-ombres|noctis-01|photography\//i,
  );
});
