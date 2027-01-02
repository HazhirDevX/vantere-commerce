import { test, expect } from "@playwright/test";
test("private cinematic routes and assets stay out of production", async ({
  page,
  request,
}) => {
  const cinema: string[] = [];
  page.on("request", (r) => {
    if (/cinematic-lab|campaign-01-/.test(r.url())) cinema.push(r.url());
  });
  await page.goto("/");
  expect(cinema).toEqual([]);
  expect(await page.content()).not.toMatch(
    /The Journey of a Scent|campaign-01-large|cinematic-lab/,
  );
  for (const route of [
    "cinematic-lab",
    "cinematic-lab/media/campaign-01-large.webp",
    "cinematic-lab/media/noctis-01-front-thumb.webp",
    "cinematic-lab/opening/v1/noctis-portrait-760.avif",
    "docs/cinematic/media/campaign-01-medium.webp",
    "product-lab",
    "design-system",
  ])
    expect((await request.get("/" + route)).status()).toBe(404);
});
