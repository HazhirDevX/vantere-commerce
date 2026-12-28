import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  groups,
  chapter,
} from "../../src/features/storefront/collections/data";
const lab = "/storefront-lab";
test.use({ hasTouch: true });
async function audit(page: Page) {
  const results = await new AxeBuilder({ page })
    .include("#collections")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
}
for (const phone of [false, true])
  test(
    "all twelve previews and restored overviews " +
      (phone ? "portrait" : "wide"),
    async ({ page }) => {
      await page.setViewportSize(
        phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      );
      const files: string[] = [];
      page.on("request", (r) => {
        if (r.url().endsWith(".webp")) files.push(r.url());
      });
      await page.goto(lab);
      await expect(page.locator("header")).toHaveAttribute(
        "data-ready",
        "true",
      );
      expect(files.filter((f) => /campaign-0[12]-/.test(f))).toHaveLength(1);
      expect(
        files.filter((f) =>
          /-01-hero|-02-mobile|-09-campaign|-10-mobile/.test(f),
        ),
      ).toEqual([]);
      await expect(
        page.locator("#anatomy + #collections .chapter h2"),
      ).toHaveText(groups.map((g) => g.scene.heading));
      for (const group of groups) {
        const model = chapter(group, "");
        const section = page.locator("#" + model.id);
        await section.evaluate((e) => e.scrollIntoView());
        await expect(section).toContainText(group.scene.copy);
        const current = section.locator("[data-state=current] img");
        const image = async (id: string) =>
          expect
            .poll(() =>
              current.evaluate((e: HTMLImageElement) =>
                e.naturalWidth ? e.currentSrc : "",
              ),
            )
            .toContain(id);
        const overview = phone ? group.scene.mobile : group.scene.desktop;
        await expect(current).toBeVisible();
        await image(overview);
        const radio = section.getByRole("radio");
        await expect(radio.first()).toBeChecked();
        for (const [i, p] of model.choices.entries()) {
          const target = radio.nth(i + 1);
          if (phone) await target.tap();
          else await target.press("Space");
          await expect(target).toBeChecked();
          await expect(target).toBeFocused();
          const info = section.locator(".notes>div:visible");
          for (const part of [
            p.name,
            p.family,
            p.price,
            p.description,
            p.notes,
            p.material,
            p.concentration,
          ])
            await expect(info).toContainText(part);
          await image(
            group.products[i].slug + (phone ? "-10-mobile" : "-09-campaign"),
          );
          expect(await section.locator("picture").count()).toBeLessThanOrEqual(
            2,
          );
        }
        await radio.first().check();
        await image(overview);
        await expect(section.locator(".notes>div:visible")).toHaveText(
          group.collection.description + group.collection.materials,
        );
      }
      expect(
        files.filter((f) => f.includes(phone ? "-09-campaign" : "-10-mobile")),
      ).toEqual([]);
      await expect(page.locator(".chapter .plate")).toHaveCount(4);
      await audit(page);
    },
  );
test("anchors, history, keyboard, adaptive navigation and reverse scrolling", async ({
  page,
}) => {
  await page.goto(lab + "#collections");
  const links = page.locator(".chapters a");
  await links.nth(1).press("Enter");
  await expect(page).toHaveURL(/#la-lumiere$/);
  await expect(links.nth(1)).toHaveAttribute("aria-current", "location");
  await links.last().click();
  await expect(links.last()).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(links.nth(1)).toHaveAttribute("aria-current", "location");
  const history = await page.evaluate(() => window.history.length);
  for (const i of [3, 2, 1, 0]) {
    const section = page.locator("#" + groups[i].collection.slug);
    await section.evaluate((e) => e.scrollIntoView());
    await expect(links.nth(i)).toHaveAttribute("aria-current", "location");
    const nav = (await page.locator(".chapters").boundingBox())!;
    expect((await section.locator("h2").boundingBox())!.y).toBeGreaterThan(
      nav.y + nav.height,
    );
    const radio = section.getByRole("radio").first();
    await radio.press("ArrowRight");
    await expect(section.locator("label:focus-within")).toHaveCSS(
      "outline-style",
      "solid",
    );
    await expect(section.getByRole("radio").nth(1)).toBeChecked();
    expect(
      await section.evaluate((e) => e.getAnimations({ subtree: true }).length),
    ).toBe(0);
  }
  expect(await page.evaluate(() => window.history.length)).toBe(history);
  await expect(page).toHaveURL(/#la-lumiere$/);
  await audit(page);
});
test("late and failed sources preserve the usable image", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/azure-09-campaign-*.webp", async (r) => {
    await gate;
    await r.continue();
  });
  await page.route("**/santal-vii-09-campaign-*.webp", (r) => r.abort());
  await page.goto(lab + "#les-elements");
  const room = page.locator("#les-elements");
  const radio = room.getByRole("radio"),
    image = room.locator("[data-state=current] img");
  await expect(image).toBeVisible();
  const start = (await image.boundingBox())!;
  const network = page.waitForRequest("**/azure-09-campaign-*.webp");
  await radio.nth(1).check();
  await network;
  await expect(image).toHaveAttribute("src", /les-elements/);
  await radio.nth(2).check();
  await expect(image).toHaveAttribute("src", /verde-09/);
  release();
  await radio.nth(3).check();
  await expect(room.getByRole("status")).toContainText("unavailable");
  await expect(image).toHaveAttribute("src", /verde-09/);
  await expect(room.locator(".notes>div:visible")).toContainText("SANTAL VII");
  expect((await image.boundingBox())!.height).toBeCloseTo(start.height, 0);
  await radio.first().check();
  await expect(image).toHaveAttribute("src", /les-elements/);
  await expect(room.locator("figcaption")).toHaveCount(0);
});
test("native chapter links and selectors without scripts", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  try {
    await p.goto(lab + "#collections");
    for (const [i, g] of groups.entries()) {
      await p.locator(".chapters a").nth(i).click();
      const section = p.locator("#" + g.collection.slug);
      await expect(section.locator("h2")).toHaveText(g.scene.heading);
      await expect(section.locator("picture img")).toBeVisible();
      await section.getByRole("radio").last().check();
      await expect(section.locator(".notes>div:visible")).toContainText(
        g.products[2].short,
      );
    }
  } finally {
    await p.close();
  }
});
test("resize, landscape, high density and direct final chapter", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const files: string[] = [];
  page.on("request", (r) => files.push(r.url()));
  try {
    await page.goto(lab + "#les-passions");
    const section = page.locator("#les-passions");
    await expect(section.locator("img")).toBeVisible();
    expect(
      files.some(
        (f) => f.includes("les-ombres-01") || f.includes("la-lumiere-02"),
      ),
    ).toBe(false);
    await section.getByRole("radio").last().check();
    for (const [width, height] of [
      [320, 568],
      [820, 1180],
      [844, 390],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height });
      await section.evaluate((e) => e.scrollIntoView());
      await expect
        .poll(() =>
          section
            .locator("[data-state=current] img")
            .evaluate((e: HTMLImageElement) => e.currentSrc),
        )
        .toContain(
          width < height ? "ambre-no-9-10-mobile" : "ambre-no-9-09-campaign",
        );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        await section
          .locator("label")
          .evaluateAll((items) =>
            items.every(
              (el) =>
                el.getBoundingClientRect().height >= 44 &&
                el.scrollWidth <= el.clientWidth + 1,
            ),
          ),
      ).toBe(true);
    }
  } finally {
    await page.close();
  }
});
