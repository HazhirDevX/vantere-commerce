import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ page }) => {
  await page.goto("/product-lab");
  await page.locator("#imperium [data-ready]").waitFor();
  await page.locator("#index").waitFor();
  await page.evaluate(() => document.fonts.ready);
});
test("catalog structure, keyboard and accessible reading", async ({ page }) => {
  await expect(page.locator("article")).toHaveCount(12);
  await expect(page.locator("tbody tr")).toHaveCount(60);
  await expect(page.locator("#library h3")).toHaveCount(41);
  await expect(page.locator("#studies img")).toHaveCount(12);
  await expect(page.locator("#pack img")).toHaveCount(5);
  await expect(page.locator("#noctis tbody")).toContainText("$245");
  await expect(page.locator("#eclat h3")).toHaveText("ÉCLAT");
  await page.locator("nav a").first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#les-ombres$/);
  await page.locator("summary").first().focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#noctis details p").first()).toBeVisible();
  const result = await new AxeBuilder({ page }).include("main").analyze();
  expect(
    result.violations.map((v) => [
      v.id,
      v.nodes[0].target,
      v.nodes[0].failureSummary,
    ]),
  ).toEqual([]);
});
test("all images resolve and the catalog reflows", async ({ page }) => {
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images, (i) => {
        i.loading = "eager";
        return i.decode();
      }),
    ),
  );
  for (const width of [
    320, 360, 375, 390, 412, 430, 568, 768, 800, 844, 960, 1024, 1280, 1366,
    1440, 1920, 2560,
  ]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
