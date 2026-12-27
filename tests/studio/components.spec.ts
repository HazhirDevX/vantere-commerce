import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function scan(page: Page, selector = "main") {
  const { violations } = await new AxeBuilder({ page })
    .include(selector)
    .analyze();
  expect(
    violations.map((v) => [
      v.id,
      ...v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/design-system");
  await page.waitForSelector("main[data-ready] #s12");
  await page.evaluate(() => document.fonts.ready);
});
test("reference chapters and accessible specimens", async ({
  page,
  browserName,
}) => {
  await expect(page.locator("section")).toHaveCount(12);
  if (browserName === "chromium" && process.env.CAPTURE_DIR) {
    for (let n = 1; n <= 12; n++) {
      await page
        .locator("#s" + n)
        .screenshot({ path: process.env.CAPTURE_DIR + "/" + n + ".png" });
    }
  }
  await scan(page);
});
test("dialog traps focus and restores its trigger", async ({
  page,
  browserName,
}) => {
  const trigger = page.getByRole("button", { name: "Open dialog" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  if (browserName === "chromium" && process.env.CAPTURE_DIR)
    await page.screenshot({ path: process.env.CAPTURE_DIR + "/dialog.png" });
  await scan(page, "dialog[open]");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.getByText("Reset sample").click();
  await page.getByText("Confirm", { exact: true }).click();
  await expect(page.locator("#s9 [role=status]")).toHaveText(
    "Selection cleared",
  );
});
test("keyboard menu, accordion and quantity", async ({ page }) => {
  await page
    .locator("#s9")
    .getByText("Material", { exact: false })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page.getByRole("menuitem", { name: "Glass" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("#s9 [role=status]")).toHaveText("Brass");
  await page.getByText("Printing notes").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details")).toHaveAttribute("open", "");
  const plus = page.getByLabel("Increase quantity");
  await plus.click();
  await plus.click();
  await expect(plus).toBeDisabled();
  await page.getByLabel("50 ml").check();
  await expect(page.getByLabel("50 ml")).toBeChecked();
});
test("responsive drawer and reflow", async ({ page, browserName }) => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [430, 932],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1024, 1366],
    [1280, 720],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    expect
      .soft(
        await page.evaluate(() => [
          document.documentElement.scrollWidth,
          ...Array.from(document.querySelectorAll("section"))
            .filter((x) => x.scrollWidth > innerWidth)
            .map((x) => x.id),
        ]),
      )
      .toEqual([width]);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const btn = page.getByRole("button", { name: "Open navigation" }).first();
  await btn.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  if (browserName === "chromium" && process.env.CAPTURE_DIR)
    await page.screenshot({ path: process.env.CAPTURE_DIR + "/mobile.png" });
  await scan(page, "dialog[open]");
  await page.keyboard.press("Escape");
  await expect(btn).toBeFocused();
});
test("tooltip dismisses and the drawer closes on outside click", async ({
  page,
}) => {
  const about = page.getByRole("button", { name: "About foil" });
  await about.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
  await page.getByRole("button", { name: "Open drawer" }).click();
  await page.mouse.click(10, 60);
  await expect(page.getByRole("dialog")).toBeHidden();
});
test("motion replay preserves the selected size and stays static in reduce mode", async ({
  page,
}) => {
  await page.getByLabel("30 ml").check();
  await page.getByText("Replay motion", { exact: true }).click();
  await expect(page.getByLabel("30 ml")).toBeChecked();
  expect(
    await page
      .locator("#s11")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});
