import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  catalog,
  getVariants,
  formatPrice,
} from "../../src/features/products/catalog";

const url = "/storefront-lab#signatures";
const matrix = [
  [45, 105, 155, 245, 395],
  [50, 120, 180, 285, 460],
  [55, 125, 185, 295, 475],
  [35, 80, 115, 185, 300],
  [40, 90, 135, 210, 340],
  [40, 90, 130, 205, 330],
  [35, 85, 125, 195, 315],
  [35, 80, 120, 190, 305],
  [50, 110, 165, 260, 420],
  [40, 95, 140, 220, 355],
  [45, 100, 150, 235, 380],
  [45, 105, 160, 250, 405],
];
test.use({ hasTouch: true });
async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .include("#fragrances")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
}
test("twelve identities and sixty catalog prices", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/storefront-lab");
  await page.waitForSelector("[data-ready]");
  await page.locator('header a[href="#fragrances"]:visible').first().click();
  await expect(page).toHaveURL(/#fragrances$/);
  await page.locator(".lineup a").click();
  await audit(page);
  const cards = page.locator(".shelf summary");
  await expect(cards).toHaveCount(12);
  for (const [i, p] of catalog.fragrances.entries()) {
    const item = cards.nth(i);
    await expect(item.locator("strong")).toHaveText(p.name);
    await expect(item.locator("img")).toHaveAttribute(
      "src",
      "/product-lab/media/" + p.slug + "-01-front-thumb.webp",
    );
    await expect(item).toContainText(
      catalog.collections.find((c) => c.id === p.collectionId)!.name,
    );
    await expect(item).toContainText("$" + matrix[i][3] + " · 100 ml");
    await item.click();
    await expect(page.locator("#scent-name")).toHaveText(p.name);
    await expect(page.locator(".scent-copy")).toContainText(p.short);
    await expect(
      page.locator(".scent-stage [data-current=true]"),
    ).toHaveAttribute(
      "src",
      "/product-lab/media/" + p.slug + "-01-front-medium.webp",
    );
    if (!i) await audit(page);
    const radio = page.locator(".scent-copy input");
    await expect(radio.nth(3)).toBeChecked();
    for (const [j, v] of getVariants(p.id).entries()) {
      expect(v.price.amount).toBe(matrix[i][j] * 100);
      await radio.nth(j).check();
      await expect(radio.nth(j)).toHaveValue(v.sku);
      await expect(page.locator(".scent-copy output")).toHaveText(
        formatPrice(v.price) +
          " USD · " +
          v.sizeMl +
          " ml" +
          (j === 0 ? " Travel" : ""),
      );
    }
    await page.keyboard.press("Escape");
    await expect(item).toBeFocused();
  }
  expect(errors).toEqual([]);
});
test("touch filters, scoped cycling, photo controls and reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.waitForSelector("[data-ready]");
  const filters = page.locator(".scent-filters button");
  for (let i = 1; i < 5; i++) {
    await filters.nth(i).tap();
    await expect(page.locator(".shelf strong")).toHaveText(
      catalog.fragrances
        .filter((p) => p.collectionId === catalog.collections[i - 1].id)
        .map((p) => p.name),
    );
  }
  const card = page.locator(".shelf summary").first();
  await card.tap();
  await page.locator(".scent-copy input").first().tap();
  await page.getByLabel("Previous fragrance", { exact: true }).tap();
  await expect(page.locator("#scent-name")).toHaveText("AMBRE N°9");
  await expect(page.locator(".scent-copy output")).toContainText("$250");
  for (let i = 0; i < 7; i++)
    await page.getByLabel("Next fragrance", { exact: true }).tap();
  await expect(page.locator("#scent-name")).toHaveText("AURELLE");
  await page.getByLabel("Next photograph").tap();
  await expect(
    page.locator(".scent-stage [data-current=true]"),
  ).toHaveAttribute("src", /aurelle-02-angle/);
  await page.getByLabel("Close fragrance").tap();
  await expect(card).toBeFocused();
  await expect(filters.nth(4)).toHaveAttribute("aria-pressed", "true");
  await filters.first().tap();
  await expect(page.locator(".shelf summary")).toHaveCount(12);
  await page.reload();
  await expect(filters.first()).toHaveAttribute("aria-pressed", "true");
});
test("keyboard, reduced motion, slow and failed photos", async ({ page }) => {
  await page.route(/noctis-02-angle-(medium|large)/, async (route) => {
    await new Promise((r) => setTimeout(r, 900));
    await route.continue();
  });
  await page.route(/noctis-06-macro-(medium|large)/, (route) => route.abort());
  await page.goto(url);
  await page.waitForSelector("[data-ready]");
  const card = page.locator(".shelf summary").first();
  await card.focus();
  await page.keyboard.press("Enter");
  const current = page.locator(".scent-stage [data-current=true]");
  await expect(current).toHaveAttribute("src", /front/);
  await expect(current).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator(".scent-dialog :focus")).toHaveCount(1);
  await page.locator(".scent-copy input:checked").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".scent-copy output")).toContainText("$395");
  await page.getByLabel("Show angle").focus();
  await page.keyboard.press("Space");
  await expect(current).toHaveAttribute("src", /front/);
  await page.getByLabel("Show macro").click();
  await expect(
    page.getByText("Photograph unavailable", { exact: true }),
  ).toBeVisible();
  await expect(current).toHaveAttribute("src", /front/);
  await page.getByLabel("Show packaging").click();
  await expect(current).toHaveAttribute("src", /packaging/);
  await page.keyboard.press("Escape");
  await expect(card).toBeFocused();
});
test("native disclosures preserve all essential content", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const p = await context.newPage();
    await p.goto(baseURL + url);
    for (const [i, item] of catalog.fragrances.entries()) {
      const entry = p.locator(".shelf details").nth(i);
      await entry.locator("summary").click();
      await expect(entry.locator("p").first()).toHaveText(item.short);
      for (const v of getVariants(item.id))
        await expect(entry).toContainText(formatPrice(v.price));
    }
  } finally {
    await context.close();
  }
});
