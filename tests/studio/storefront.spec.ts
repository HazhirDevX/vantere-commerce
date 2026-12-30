import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ hasTouch: true, reducedMotion: "reduce" });
const lab = "/storefront-lab";
async function visit(page: Page, width = 1440, height = 900, path = lab) {
  await page.setViewportSize({ width, height });
  await page.goto(path);
  await expect(page.locator("header")).toHaveAttribute("data-ready", "true");
}
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
    [],
  );
}
test("semantic shell, keyboard entry and collection disclosure", async ({
  page,
}) => {
  await visit(page);
  for (const role of ["banner", "main", "contentinfo"] as const)
    await expect(page.getByRole(role)).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("Leave an Invisible Signature.");
  await expect(
    page.locator(
      "h2:visible:not(dialog h2, #fragrances h2, #gift h2, #finale h2)",
    ),
  ).toHaveCount(8);
  await expect(page.locator("#fragrances h2")).toHaveText(
    "Twelve ways to wear it.",
  );
  await expect(page.locator("h2:visible:not(dialog h2)")).toHaveCount(11);
  await expect(page.getByRole("link", { name: "VANTÈRE home" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to content")).toBeFocused();
  const skipTop = await page
    .getByText("Skip to content")
    .evaluate((link) => link.getBoundingClientRect().top);
  const headerBottom = await page
    .locator("header")
    .evaluate((header) => header.getBoundingClientRect().bottom);
  expect(skipTop).toBeGreaterThan(headerBottom);
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await audit(page);
  const button = page.getByRole("button", { name: "Collections" });
  await button.focus();
  await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.locator("#collection-panel a").first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".sf-index figcaption")).toContainText("ÉCLAT");
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await button.click();
  await page.mouse.click(60, 870);
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.press("Enter");
  await page.locator("#collection-panel a").nth(1).click();
  await expect(page).toHaveURL(/#la-lumiere$/);
  await expect(page.locator("#la-lumiere")).toBeFocused();
  await expect(page.locator("header")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("header")).toHaveAttribute("data-compact", "true");
  await page.goBack();
  await expect(page).toHaveURL(/#content$/);
  await page.goForward();
  await expect(page).toHaveURL(/#la-lumiere$/);
});
test("mobile modal locks, restores, resizes and follows anchors", async ({
  page,
}) => {
  await visit(page, 390, 844, lab + "#les-ombres");
  const menu = page.locator(".sf-mobile button"),
    dialog = page.locator("#store-menu"),
    close = dialog.getByRole("button", { name: "Close" });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  const y = await page.evaluate(() => scrollY);
  for (let i = 0; i < 3; i++) {
    await menu.tap();
    await expect(dialog).toBeVisible();
    await expect(close).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    if (i === 0) {
      await audit(page);
      await page.keyboard.press("Tab");
      await expect(dialog.locator("nav a").first()).toBeFocused();
      await page.keyboard.press("Escape");
    } else await close.tap();
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => scrollY)).toBe(y);
  }
  await menu.tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await dialog.locator('a[href="#les-passions"]').tap();
  await expect(page).toHaveURL(/#les-passions$/);
  await menu.tap();
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(dialog).not.toBeVisible();
  await page.locator(".sf-group button").click();
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.locator("#collection-panel")).toBeHidden();
  await expect(menu).toBeVisible();
});
test("forced colors keeps the masked wordmark distinct from its surface", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active" });
  await visit(page, 390, 844, lab + "#les-ombres");
  test.skip(
    !(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)),
    "This browser build does not expose forced-colors emulation.",
  );
  const mark = page.locator(".sf-mark .brand-mask:visible");
  if (await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))) {
    await expect(mark).toHaveCSS("forced-color-adjust", "none");
  }
  const fill = await mark.evaluate(
    (node) => getComputedStyle(node).backgroundColor,
  );
  const surface = await page
    .locator(".sf-header")
    .evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(fill).not.toBe(surface);
  await page.locator(".sf-mobile button").focus();
  await expect(page.locator(".sf-mobile button")).toBeFocused();
});
test("responsive widths, safe targets and adaptive surfaces", async ({
  page,
}) => {
  await visit(page);
  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [375, 812],
    [390, 844],
    [393, 852],
    [430, 932],
    [768, 1024],
    [820, 1180],
    [1024, 1366],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1536, 864],
    [1920, 1080],
    [2560, 1440],
    [3440, 1440],
    [568, 320],
    [844, 390],
    [720, 450],
  ]) {
    await page.setViewportSize({ width, height });
    const metrics = await page.evaluate(() => {
      const nav = document.querySelector(".sf-bar")!,
        mark = nav.querySelector(".sf-mark")!.getBoundingClientRect(),
        boxes = Array.from(nav.querySelectorAll("a,button"))
          .map((a) => a.getBoundingClientRect())
          .filter((r) => r.width)
          .sort((a, b) => a.left - b.left);
      return {
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
        center: Math.abs(mark.x + mark.width / 2 - nav.clientWidth / 2) < 1,
        clear: boxes.every(
          (b, i) =>
            b.height >= 44 &&
            b.right <= nav.clientWidth + 1 &&
            (!i || boxes[i - 1].right <= b.left),
        ),
      };
    });
    expect(metrics, String(width)).toEqual({
      overflow: false,
      center: true,
      clear: true,
    });
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  const title = await page.locator("h1").boundingBox();
  expect(title!.x + title!.width).toBeLessThanOrEqual(1280 * 0.5);
  await page.evaluate(() => (document.documentElement.dir = "ltr"));
  const header = page.locator("header");
  await expect(header).toHaveAttribute("data-finish", "transparent");
  await expect(page.locator(".sf-desktop > a").first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
  for (const [id, theme] of [
    ["les-ombres", "dark"],
    ["la-lumiere", "light"],
    ["les-elements", "light"],
    ["les-passions", "dark"],
    ["discover", "dark"],
  ]) {
    await page.locator("#" + id).evaluate((e) => e.scrollIntoView());
    await expect(header).toHaveAttribute("data-theme", theme);
    expect(
      (await page.locator("#" + id + " h2:visible").boundingBox())!.y,
    ).toBeGreaterThan((await header.boundingBox())!.height);
  }
});
for (const tall of [true, false])
  test(
    "art direction and priority " + (tall ? "portrait" : "wide"),
    async ({ page }) => {
      const files: string[] = [];
      page.on("request", (r) => {
        if (r.url().includes("/cinematic-lab/media/")) files.push(r.url());
      });
      await visit(page, tall ? 390 : 1440, tall ? 844 : 900);
      const image = page.locator("main img").first();
      await expect(image).toHaveAttribute("fetchpriority", "high");
      await expect(image).toHaveAttribute("loading", "eager");

      await expect
        .poll(() =>
          image.evaluate((img) => (img as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      expect(files.filter((f) => /campaign-0[12]-/.test(f))).toHaveLength(1);
      expect(files.join()).toContain(tall ? "campaign-02" : "campaign-01");
      expect(files.some((f) => f.includes("les-passions"))).toBe(false);
      expect(files.every((f) => /campaign-0[128]-/.test(f))).toBe(true);
      for (const id of [
        "anatomy",
        "les-ombres",
        "la-lumiere",
        "les-elements",
        "les-passions",
      ]) {
        await page.locator("#" + id).evaluate((e) => e.scrollIntoView());
        await expect(page.locator("#" + id + " figure img")).toHaveAttribute(
          "loading",
          "lazy",
        );
      }
      await expect(page.locator("main .sf-frame img")).toHaveCount(5);
      await expect(
        page.locator("main .sf-frame img[loading=lazy]"),
      ).toHaveCount(4);
      expect(
        await page
          .locator("main img")
          .evaluateAll((imgs) =>
            imgs.every(
              (i) =>
                i.hasAttribute("width") &&
                i.hasAttribute("height") &&
                i.getAttribute("alt") &&
                i.getAttribute("srcset")?.includes("w,"),
            ),
          ),
      ).toBeTruthy();
      await page
        .locator(tall ? ".sf-mobile button" : ".sf-group button")
        .click();
      const anatomy = files.filter((f) =>
        /campaign-08-|noctis-06-macro/.test(f),
      );
      expect(anatomy.length).toBeLessThanOrEqual(2);
      expect(files.length - anatomy.length).toBeLessThanOrEqual(6);
    },
  );
test("real links survive without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await page.goto(lab);
  await page.getByRole("link", { name: "Menu" }).click();
  await expect(page).toHaveURL(/#explore$/);
  await page.locator('footer a[href="#la-lumiere"]').click();
  await expect(page).toHaveURL(/#la-lumiere$/);
  await expect(page.locator("#la-lumiere picture img")).toBeVisible();
  await expect(page.locator("#la-lumiere h2")).toHaveText("La Lumière");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator(".sf-group a").click();
  await expect(page).toHaveURL(/#collections$/);
  await page.close();
});
test("review controls override the hero and restore automatic appearance", async ({
  page,
}) => {
  await visit(page, 1440, 900, lab + "?review=1");
  const header = page.locator("header"),
    controls = page.locator("#inspector");
  await controls.locator(":scope > summary").click();
  const headerMode = controls.locator(":scope > label select").first();
  for (const [state, color] of [
    ["dark solid", "rgb(10, 10, 10)"],
    ["light solid", "rgb(245, 241, 235)"],
    ["light transparent", "rgba(0, 0, 0, 0)"],
    ["dark transparent", "rgba(0, 0, 0, 0)"],
  ]) {
    await headerMode.selectOption(state);
    await expect(header).toHaveCSS("background-color", color);
    await expect(header).toHaveCSS("background-image", "none");
  }
  await headerMode.selectOption("compact");
  expect((await header.boundingBox())!.height).toBeLessThan(70);
  await headerMode.selectOption("auto");
  expect((await header.boundingBox())!.height).toBeGreaterThan(90);
  await controls.getByRole("link", { name: "Clean view" }).click();
  await expect(controls).toHaveCount(0);
});
