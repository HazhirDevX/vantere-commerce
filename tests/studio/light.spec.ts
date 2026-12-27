import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ hasTouch: true });
test("switch collections, compare eight angles and review a mobile campaign", async ({
  page,
  browserName,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/product-lab");
  await page.locator("#neige [data-ready]").waitFor();
  await page.locator('header a[href="#la-lumiere"]').tap();
  await expect(page).toHaveURL(/#la-lumiere$/);
  await expect(page.locator("#la-lumiere")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await expect(page.locator("#light-comparison figure")).toHaveCount(24);
  await expect(page.locator("#lineup figure")).toHaveCount(12);
  await expect(page.locator("#light-campaign .film button")).toHaveCount(5);
  for (const name of ["ÉCLAT", "LUMIÈRE", "NEIGE"]) {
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
  const dir = browserName === "chromium" ? process.env.LIGHT_DIR : undefined;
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
      "light-campaign",
      "lineup",
      "light-comparison",
      "eclat",
      "lumiere",
      "neige",
    ])
      await page
        .locator("#" + id)
        .screenshot({ path: dir + "/" + id + ".png" });
  }
  const axe = await new AxeBuilder({ page })
    .include("#la-lumiere")
    .withRules(["color-contrast"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.setViewportSize({ width: 375, height: 812 });
  const group = page.locator("#neige .exhibit");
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
  await page.keyboard.press("Escape");
  await expect(group.locator(".heroPrint")).toBeFocused();
  await page.locator('#light-campaign a[href="#campaign"]').tap();
  await expect(page).toHaveURL(/#campaign$/);
});
