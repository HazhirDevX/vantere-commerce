import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("private reference and fixtures stay out of production", async ({
  page,
  request,
}) => {
  expect((await page.goto("/design-system"))?.status()).toBe(404);
  await expect(page.getByRole("heading")).toHaveText("Page not found");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    "design-system",
  );
});
test("vector marks load locally and remain static under reduced motion", async ({
  page,
  request,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const name of ["monogram", "wordmark"]) {
    const svg = await request.get("/brand/logos/vantere-" + name + ".svg");
    expect(svg.ok()).toBe(true);
    expect(await svg.text()).not.toMatch(/<script|href=|<image/);
  }
  const mark = page.locator(".identity");
  await page.evaluate(() => document.fonts.ready);
  expect(await mark.screenshot()).toEqual(await mark.screenshot());
});
