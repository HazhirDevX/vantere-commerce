import { test, expect } from "@playwright/test";
test("private catalog and concept files stay out of production", async ({
  page,
  request,
}) => {
  for (const path of [
    "/product-lab",
    "/docs/products/concepts/a-front.webp",
    "/products/noctis",
  ])
    expect((await request.get(path)).status()).toBe(404);
  await page.goto("/");
  expect(await page.content()).not.toMatch(
    /VNT-NOC|AURELLE|product-lab|docs\/products/,
  );
});
