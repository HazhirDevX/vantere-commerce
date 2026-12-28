import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getFragranceById, getNote } from "../../src/features/products/catalog";
const path = "/storefront-lab#discover";
const product = getFragranceById("vnt-01")!;
const impressions = [
  product.impressions.opening,
  product.impressions.heart,
  product.impressions.dryDown,
];
const names = ["Top Notes", "Heart Notes", "Base Notes"];
const headings = ["The first spark.", "At its heart.", "What remains."];
const story = (page: Page) => page.locator("#discover");
const photo = (page: Page) =>
  story(page).locator('picture[data-visible="true"] img');
test.use({ hasTouch: true, reducedMotion: "reduce" });
test("Discover reaches all three catalog layers and nine note disclosures", async ({
  page,
}) => {
  const issues: string[] = [];
  const requests: string[] = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });
  page.on("request", (r) => {
    if (/campaign-1[123]-/.test(r.url())) requests.push(r.url());
  });
  await page.goto("/storefront-lab");
  await page.waitForSelector("[data-ready]");
  expect(requests).toEqual([]);
  await page.locator('header a[href="#discover"]:visible').click();
  await expect(page).toHaveURL(/#discover$/);
  await expect(story(page)).toHaveCount(1);
  await expect(
    story(page).getByRole("radio", { name: names[0] }),
  ).toBeChecked();
  for (const [index, ids] of Object.values(product.pyramid).entries()) {
    const radio = story(page).getByRole("radio", { name: names[index] });
    if (index) await radio.tap();
    const panel = story(page).locator("article:visible");
    await expect(panel.locator("h2")).toHaveText(headings[index]);
    await expect(panel.locator("dd")).toHaveText(impressions[index]);
    await expect(panel.locator("summary")).toHaveCount(3);
    await expect(panel.locator("details[open]")).toHaveCount(0);
    for (const key of ids) {
      const note = getNote(key)!;
      const trigger = panel.locator("summary").filter({ hasText: note.name });
      await trigger.tap();
      await expect(panel.locator("details[open]")).toContainText(
        note.description,
      );
      await expect(panel.locator("details[open]")).toContainText(
        note.character,
      );
      await expect(panel.locator("details[open]")).toHaveCount(1);
    }
    await panel.locator("details[open] summary").tap();
    await expect(panel.locator("details[open]")).toHaveCount(0);
    await expect(photo(page)).toHaveAttribute(
      "src",
      new RegExp("campaign-" + (11 + index)),
    );
  }
  const results = await new AxeBuilder({ page })
    .include("#discover")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  expect(issues).toEqual([]);
});
test("mobile keyboard and touch with a slow and failed replacement", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release = () => {};
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/campaign-12-/, async (route) => {
    await hold;
    await route.continue();
  });
  await page.route(/campaign-13-/, (route) => route.abort());
  try {
    await page.goto(path);
    await page.waitForSelector("[data-ready]");
    await expect(photo(page)).toHaveAttribute("src", /campaign-11/);
    const top = story(page).getByRole("radio", { name: names[0] });
    await top.focus();
    await page.keyboard.press("ArrowDown");
    await expect(
      story(page).getByRole("radio", { name: names[1] }),
    ).toBeChecked();
    await expect(story(page).locator("article:visible h2")).toHaveText(
      headings[1],
    );
    await expect(photo(page)).toHaveAttribute("src", /campaign-11/);
    const rose = story(page)
      .locator("article:visible summary")
      .filter({ hasText: "Rose" });
    await rose.focus();
    await page.keyboard.press("Enter");
    await expect(
      story(page).locator("article:visible details[open]"),
    ).toContainText(getNote("note-rose")!.description);
    await story(page).getByRole("radio", { name: names[2] }).tap();
    release();
    await expect(story(page).getByRole("status")).toContainText(
      "Photograph unavailable",
    );
    await expect(photo(page)).toHaveAttribute("src", /campaign-11/);
    await expect(
      story(page).locator("article:visible details[open]"),
    ).toHaveCount(0);
    await expect(story(page).locator("article:visible h2")).toHaveText(
      headings[2],
    );
    await top.tap();
    await expect(photo(page)).toHaveAttribute("src", /campaign-11/);
  } finally {
    release();
  }
});
test("native fragrance layers and all notes work without scripts", async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await ctx.newPage();
    await page.goto(path);
    for (const [index, list] of Object.values(product.pyramid).entries()) {
      await story(page).getByRole("radio", { name: names[index] }).click();
      const panel = story(page).locator("article:visible");
      await expect(panel.locator("dd")).toHaveText(impressions[index]);
      for (const id of list) {
        const note = getNote(id)!;
        await panel.locator("summary").filter({ hasText: note.name }).click();
        await expect(
          panel.getByText(note.description, { exact: true }),
        ).toBeVisible();
      }
    }
  } finally {
    await ctx.close();
  }
});
