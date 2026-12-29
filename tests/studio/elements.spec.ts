import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ hasTouch: true });
test("switch collections, compare ten nature studies and review a mobile campaign", async ({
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
  await page.locator("#santal-vii [data-ready]").waitFor();
  expect(initial.size).toBeLessThan(10);
  await expect(page.locator("#collection-heroes figure")).toHaveCount(4);
  await expect(
    page.locator('#elements-comparison img[src$="-medium.webp"]'),
  ).toHaveCount(30);
  await page.locator('header a[href="#les-elements"]').tap();
  await expect(page).toHaveURL(/#les-elements$/);
  await expect(page.locator("#les-elements")).toBeInViewport();
  await expect(page.locator("#elements-comparison figure")).toHaveCount(30);
  await expect(page.locator("#lineup figure")).toHaveCount(12);
  await expect(page.locator("#elements-campaign .film button")).toHaveCount(5);
  for (const name of ["AZURE", "VÉRDE", "SANTAL VII"]) {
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
  const dir = browserName === "chromium" ? process.env.ELEMENTS_DIR : undefined;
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
      "elements-campaign",
      "lineup",
      "collection-heroes",
      "elements-comparison",
      "azure",
      "verde",
      "santal-vii",
    ])
      await page
        .locator("#" + id)
        .screenshot({ path: dir + "/" + id + ".png" });
  }
  const axe = await new AxeBuilder({ page })
    .include("#les-elements")
    .withRules(["color-contrast"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.setViewportSize({ width: 375, height: 812 });
  const group = page.locator("#santal-vii .exhibit");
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
  await page.locator('#elements-campaign a[href="#campaign"]').tap();
  await expect(page).toHaveURL(/#campaign$/);
});
test("recover when the AZURE primary image cannot load", async ({ page }) => {
  await page.route("**/media/azure-01-front-*.webp", (route) => route.abort());
  await page.goto("/product-lab");
  const group = page.locator("#azure [data-ready]");
  await group.scrollIntoViewIfNeeded();
  await expect(group.locator(".heroPrint")).toContainText("Image unavailable");
  await group.getByRole("button", { name: "Show Three-quarter" }).click();
  const recovered = group.locator(".heroPrint img");
  await expect
    .poll(() =>
      recovered.evaluate(async (image: HTMLImageElement) => {
        const candidate = image.currentSrc;
        if (!candidate.includes("azure-02-angle")) return "";
        try {
          await image.decode();
        } catch {
          // Responsive source selection may supersede an in-progress decode.
          return "";
        }
        return image.currentSrc === candidate && image.naturalWidth
          ? candidate
          : "";
      }),
    )
    .toContain("azure-02-angle");
  await expect(group.locator(".heroPrint img")).toHaveAttribute(
    "alt",
    /^AZURE/,
  );
});
