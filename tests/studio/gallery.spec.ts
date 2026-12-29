import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("galleries support keyboard, zoom, touch targets and modal focus", async ({
  page,
  browserName,
  request,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/product-lab");
  const group = page.locator("#noctis .exhibit");
  await expect(page.locator(".exhibit .film button")).toHaveCount(140);
  await expect(page.locator("#comparison figure")).toHaveCount(15);
  await expect(group.locator(".heroPrint img")).toBeVisible();
  await page.locator("#imperium [data-ready]").waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images, (i) => {
        i.loading = "eager";
        return i.decode();
      }),
    );
  });
  if (browserName === "chromium" && process.env.OMBRES_DIR) {
    const dir = process.env.OMBRES_DIR;
    for (const id of [
      "campaign",
      "comparison",
      "noctis",
      "obscura",
      "imperium",
    ])
      await page
        .locator("#" + id)
        .screenshot({ path: dir + "/" + id + ".png" });
  }
  const open = group.getByRole("button", { name: "Full screen ↗ NOCTIS" });
  await group.getByRole("button", { name: "Show Side profile" }).click();
  await page.keyboard.press("ArrowLeft");
  await expect(group.locator(".heroPrint img")).toHaveAttribute(
    "alt",
    /right bevel/,
  );
  await open.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText(/3 \/ 10/)).toBeVisible();
  await dialog.getByRole("button", { name: "Zoom in" }).click();
  await expect(dialog.locator(".enlarged")).toBeVisible();
  await dialog.getByRole("button", { name: "Fit image" }).click();
  await dialog.getByRole("button", { name: /Previous/ }).click();
  await dialog.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  expect(
    (
      await new AxeBuilder({ page }).include("dialog[open]").analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page.setViewportSize({ width: 375, height: 812 });
  await group.getByRole("button", { name: "Show Mobile portrait" }).click();
  if (browserName === "chromium" && process.env.OMBRES_DIR)
    await group
      .locator(".heroPrint img")
      .evaluate((img: HTMLImageElement) => img.decode());
  if (browserName === "chromium" && process.env.OMBRES_DIR)
    await group.screenshot({ path: process.env.OMBRES_DIR + "/mobile.png" });
  await group.getByRole("button", { name: /Next/ }).click();
  await expect(group.locator(".film button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect((await request.get("/product-lab/media/missing.webp")).status()).toBe(
    404,
  );
});
test("reports an unavailable preview and recovers on selection", async ({
  page,
}) => {
  await page.route("**/media/noctis-01-front-*.webp", (route) => route.abort());
  await page.goto("/product-lab");
  const group = page.locator("#noctis .exhibit");
  await page.locator("#noctis [data-ready]").waitFor();
  await group.scrollIntoViewIfNeeded();
  await expect(group.locator(".heroPrint")).toContainText("Image unavailable");
  await group.getByRole("button", { name: "Next →", exact: true }).click();
  await expect(group.locator(".transport").first()).toContainText(
    "Three-quarter",
  );
  const recovered = group.locator(".heroPrint img");
  await expect
    .poll(() =>
      recovered.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await recovered.evaluate((img: HTMLImageElement) => img.decode());
});
