import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ hasTouch: true });
test("switch collections, compare ten interior studies and review a mobile campaign", async ({
  page,
  browserName,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 960 });
  const initial = new Set<string>();
  page.on("request", (r) => {
    if (r.url().endsWith("-large.webp")) initial.add(r.url());
  });
  await page.goto("/product-lab");
  await page.locator("#ambre-no-9 [data-ready]").waitFor();
  expect(initial.size).toBeLessThan(10);
  await expect(page.locator("#collection-heroes figure")).toHaveCount(4);
  await expect(
    page.locator('#passions-comparison img[src$="-medium.webp"]'),
  ).toHaveCount(30);
  await page.locator('header a[href="#les-passions"]').tap();
  await expect(page).toHaveURL(/#les-passions$/);
  await expect(page.locator("#les-passions")).toBeInViewport();
  await expect(page.locator("#passions-comparison figure")).toHaveCount(30);
  await expect(page.locator("#lineup figure")).toHaveCount(12);
  await expect(page.locator("#passions-campaign .film button")).toHaveCount(5);
  for (const name of ["AURELLE", "VELVET ROUGE", "AMBRE N°9"]) {
    const group = page.getByRole("group", {
      name: name + " gallery",
      exact: true,
    });
    await expect(group.locator(".film button")).toHaveCount(10);
    await expect(group.locator(".heroPrint img")).toHaveAttribute(
      "alt",
      new RegExp(name),
    );
    await expect(group.locator(".heroPrint img")).toHaveAttribute(
      "srcset",
      /thumb.*medium.*large/,
    );
  }
  const dir = browserName === "chromium" ? process.env.PASSIONS_DIR : undefined;
  if (dir) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, (i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    for (const id of [
      "passions-campaign",
      "lineup",
      "collection-heroes",
      "passions-comparison",
      "aurelle",
      "velvet-rouge",
      "ambre-no-9",
    ])
      await page
        .locator("#" + id)
        .screenshot({ path: dir + "/" + id + ".png" });
  }
  const axe = await new AxeBuilder({ page })
    .include("#les-passions")
    .withRules(["color-contrast"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.setViewportSize({ width: 375, height: 812 });
  const group = page.locator("#ambre-no-9 .exhibit");
  await group.getByRole("button", { name: "Show Mobile portrait" }).tap();
  await group
    .locator(".heroPrint img")
    .evaluate((i: HTMLImageElement) => i.decode());
  if (dir) await group.screenshot({ path: dir + "/mobile.png" });
  await group.locator(".heroPrint").tap();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Zoom in").tap();
  await expect(dialog.locator(".enlarged")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText(/1 \/ 10/)).toBeVisible();
  const loupe = dialog.locator(".loupe");
  await loupe.evaluate((node, engine) => {
    const fire = (type: string, x: number) => {
      // WebKit exposes Touch but rejects its constructor in this desktop context.
      if (engine === "webkit") {
        const point = { clientX: x, clientY: 150 };
        node.dispatchEvent(
          Object.assign(new Event(type, { bubbles: true }), {
            touches: type === "touchend" ? [] : [point],
            changedTouches: [point],
          }),
        );
        return;
      }
      const t = new Touch({
        identifier: 1,
        target: node,
        clientX: x,
        clientY: 150,
      });
      node.dispatchEvent(
        new TouchEvent(type, {
          bubbles: true,
          touches: type === "touchend" ? [] : [t],
          changedTouches: [t],
        }),
      );
    };
    fire("touchstart", 280);
    fire("touchend", 50);
  }, browserName);
  await expect(dialog.getByText(/2 \/ 10/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(group.locator(".heroPrint")).toBeFocused();
  await page.locator('#passions-campaign a[href="#campaign"]').tap();
  await expect(page).toHaveURL(/#campaign$/);
});
test("recover when the AURELLE primary image cannot load", async ({ page }) => {
  await page.route("**/media/aurelle-01-front-*.webp", (route) =>
    route.abort(),
  );
  await page.goto("/product-lab");
  const group = page.locator("#aurelle [data-ready]");
  await group.scrollIntoViewIfNeeded();
  await expect(group.locator(".heroPrint")).toContainText("Image unavailable");
  await group.getByRole("button", { name: "Show Three-quarter" }).click();
  await group
    .locator(".heroPrint img")
    .evaluate((i: HTMLImageElement) => i.decode());
  await expect(group.locator(".heroPrint img")).toHaveAttribute(
    "alt",
    /^AURELLE/,
  );
});
test("combine archive filters and reset empty searches", async ({ page }) => {
  await page.goto("/product-lab");
  await page.locator("#aurelle [data-ready]").waitFor();
  const lib = page.locator("#compare-library"),
    cards = lib.locator("figure");
  const choose = (name: string, value: string) =>
    lib.getByRole("combobox", { name, exact: true }).selectOption(value);
  await expect(cards).toHaveCount(12);
  for (const [name, count] of Object.entries({
    Packaging: 12,
    Details: 12,
    Cinematic: 12,
    "Desktop and mobile": 32,
    "Collection heroes": 4,
    "Collection campaigns": 20,
    "All photographs": 140,
  })) {
    await choose("Comparison", name);
    await expect(cards).toHaveCount(count);
  }
  await choose("Collection", "col-04");
  await expect(cards).toHaveCount(35);
  await choose("Fragrance", "vnt-12");
  await expect(cards).toHaveCount(15);
  await choose("Category", "Front studio");
  await expect(cards).toHaveCount(1);
  await choose("Completion", "Complete");
  await expect(cards).toHaveCount(1);
  await choose("Orientation", "Landscape");
  await expect(cards).toHaveCount(0);
  await lib.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards).toHaveCount(140);
});
