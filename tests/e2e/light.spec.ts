import { test, expect } from "@playwright/test";
test("La Lumière stays outside the launch application", async ({
  page,
  request,
}) => {
  const media: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("product-lab") || r.url().includes("la-lumiere"))
      media.push(r.url());
  });
  await page.goto("/");
  expect(media).toEqual([]);
  expect(await page.content()).not.toMatch(/ÉCLAT|LUMIÈRE|NEIGE|eclat-01/);
  for (const path of [
    "product-lab/media/eclat-01-front-large.webp",
    "product-lab/media/la-lumiere-01-hero-medium.webp",
    "docs/products/photography/la-lumiere/neige/neige-01-front-thumb.webp",
    "products/eclat",
    "products/lumiere",
    "products/neige",
    "collections/la-lumiere",
  ])
    expect((await request.get("/" + path)).status()).toBe(404);
});
