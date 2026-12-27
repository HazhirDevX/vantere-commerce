import { test, expect } from "@playwright/test";
test("Les Éléments stays outside the launch application", async ({
  page,
  request,
}) => {
  const media: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("product-lab") || r.url().includes("les-elements"))
      media.push(r.url());
  });
  await page.goto("/");
  expect(media).toEqual([]);
  expect(await page.content()).not.toMatch(/AZURE|VÉRDE|SANTAL VII|azure-01/);
  for (const path of [
    "product-lab/media/azure-01-front-large.webp",
    "product-lab/media/les-elements-01-hero-medium.webp",
    "docs/products/photography/les-elements/santal-vii/santal-vii-01-front-thumb.webp",
    "products/azure",
    "products/verde",
    "products/santal-vii",
    "collections/les-elements",
  ])
    expect((await request.get("/" + path)).status()).toBe(404);
});
