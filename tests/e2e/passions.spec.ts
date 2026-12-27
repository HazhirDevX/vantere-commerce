import { test, expect } from "@playwright/test";
test("Les Passions stays outside the launch application", async ({
  page,
  request,
}) => {
  const media: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("product-lab") || r.url().includes("les-passions"))
      media.push(r.url());
  });
  await page.goto("/");
  expect(media).toEqual([]);
  expect(await page.content()).not.toMatch(
    /AURELLE|VELVET ROUGE|AMBRE N°9|aurelle-01/,
  );
  for (const path of [
    "product-lab/media/aurelle-01-front-large.webp",
    "product-lab/media/les-passions-01-hero-medium.webp",
    "docs/products/photography/les-passions/ambre-no-9/ambre-no-9-01-front-thumb.webp",
    "products/aurelle",
    "products/velvet-rouge",
    "products/ambre-no-9",
    "collections/les-passions",
  ])
    expect((await request.get("/" + path)).status()).toBe(404);
});
