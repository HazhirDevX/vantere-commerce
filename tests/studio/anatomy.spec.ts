import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { parts } from "../../src/features/storefront/anatomy/data";
const lab = "/storefront-lab#anatomy";
test.use({ hasTouch: true });
test("official sequence, manual selection and inspection", async ({ page }) => {
  await page.goto(lab);
  const panel = page.locator("#anatomy");
  await expect(page.locator(".cut + #anatomy + #collections")).toHaveCount(1);
  await expect(panel.locator("#anatomy-intro h2")).toHaveText(
    "Beneath the cap.",
  );
  await expect(panel).toContainText(
    "Follow the collar down to the glass that holds the scent.",
  );
  await expect(panel.locator("[data-scene=S03]")).toHaveAttribute(
    "data-active",
    "Cap_Outer",
  );
  const figure = panel.locator("figure");
  await expect(figure.locator("img")).toHaveAttribute("src", /campaign-08/);
  for (const [i, part] of parts.entries()) {
    const pin = figure.getByRole("button", { name: part.label });
    const key = panel.locator(".component-key button").nth(i);
    if (i % 2) await pin.click();
    else await key.press("Enter");
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    await expect(key).toHaveAttribute("aria-pressed", "true");
    await expect(panel.locator("#material")).toContainText(part.description);
    await expect(panel.locator(".inspection button img")).toHaveAttribute(
      "src",
      new RegExp(part.macro),
    );
  }
  const trigger = panel.getByRole("button", { name: "Inspect the details" });
  await trigger.press("Space");
  const dialog = panel.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("img")).toHaveAttribute("src", /campaign-09/);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(trigger).toBeFocused();
  expect(
    (
      await new AxeBuilder({ page })
        .include("#anatomy")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
});
test("touch, orientation, image coordinates and rapid selection", async ({
  page,
}) => {
  await page.goto(lab);
  const pins = page.locator("#anatomy figure button");
  await expect(pins).toHaveCount(8);
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [820, 1180],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await pins.nth(2).tap();
    await expect(page.locator("#material h3")).toContainText("Atomizer");
    const box = (await page.locator("#anatomy figure img").boundingBox())!;
    expect(Math.abs(box.width / box.height - 1122 / 1402)).toBeLessThan(0.004);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const positions = await pins.evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().toJSON()),
    );
    for (const [i, r] of positions.entries()) {
      expect(r.width).toBeGreaterThanOrEqual(44);
      expect(
        Math.abs(
          r.top +
            r.height / 2 -
            box.y -
            (parts[i].anchor[1] * box.height) / 100,
        ),
      ).toBeLessThan(2);
      for (const other of positions.slice(i + 1))
        expect(
          r.right <= other.left ||
            r.left >= other.right ||
            r.bottom <= other.top,
        ).toBe(true);
    }
  }
  await pins.evaluateAll((list) =>
    list.forEach((item) => (item as HTMLButtonElement).click()),
  );
  await expect(page.locator("#material h3")).toContainText("Optical base");
  await expect(page.locator("#anatomy [aria-pressed=true]")).toHaveCount(2);
  expect(
    await page
      .locator("#anatomy")
      .evaluate((e) => e.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await page.locator("#collections").evaluate((e) => e.scrollIntoView());
  await page.locator("#anatomy").evaluate((e) => e.scrollIntoView());
  await expect(pins.last()).toHaveAttribute("aria-pressed", "true");
});
test("missing assembly and preview retain the component text", async ({
  page,
}) => {
  await page.route("**/campaign-08-*.webp", (r) => r.abort());
  await page.route("**/noctis-06-macro-*.webp", (r) => r.abort());
  await page.goto(lab);
  await expect(page.locator("#anatomy figcaption")).toBeVisible();
  await expect(page.locator(".inspection")).toContainText("unavailable");
  await page.locator(".component-key button").nth(6).click();
  await expect(page.locator("#material")).toContainText(parts[6].description);
});
test("slow plate reserves geometry and has no detached controls", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/campaign-08-*.webp", async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto(lab, { waitUntil: "domcontentloaded" });
  const figure = page.locator("#anatomy figure");
  await expect(figure.locator("picture")).toBeAttached();
  const before = (await figure.boundingBox())!;
  await expect(figure.locator("button")).toHaveCount(0);
  release();
  await expect(figure.locator("button")).toHaveCount(8);
  expect(
    Math.abs((await figure.boundingBox())!.height - before.height),
  ).toBeLessThan(1);
});
test("native photograph and complete reading order without scripting", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await p.goto(lab);
    await expect(p.locator("#anatomy figure img")).toBeVisible();
    const notes = p.locator(".component-key noscript li");
    await expect(notes).toHaveCount(8);
    for (const [i, part] of parts.entries()) {
      await expect(notes.nth(i)).toBeVisible();
      await expect(notes.nth(i)).toContainText(part.description);
    }
    await expect(p.locator(".material-study")).toBeHidden();
    await expect(p.locator(".component-key button").first()).toBeHidden();
  } finally {
    await p.close();
  }
});
