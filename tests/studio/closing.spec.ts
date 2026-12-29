import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const lab = "/storefront-lab";
const gift = (page: Page) => page.locator("#gift");
const currentCase = (page: Page) =>
  gift(page).locator('picture[data-visible="true"] img');
async function validateAnchors(page: Page) {
  const invalid = await page.evaluate(() => {
    const ids = Array.from(
      document.querySelectorAll("[id]"),
      (node) => node.id,
    );
    const counts = new Map<string, number>();
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
    const duplicates = [...counts].filter(([, count]) => count !== 1);
    const missing = [
      ...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    ]
      .map((link) => link.getAttribute("href")!)
      .filter((url) => counts.get(decodeURIComponent(url.slice(1))) !== 1);
    return { duplicates, missing };
  });
  expect(invalid).toEqual({ duplicates: [], missing: [] });
}
test.use({ hasTouch: true, reducedMotion: "reduce" });
test("all rendered IDs are unique and every fragment resolves", async ({
  page,
}) => {
  await page.goto(lab + "?review=1#noctis");
  await page.waitForSelector("header[data-ready]");
  await expect(page.locator("#noctis h1")).toContainText(
    "Leave an Invisible Signature.",
  );
  await expect(page.locator("#anatomy-intro h2")).toHaveText(
    "Beneath the cap.",
  );
  await validateAnchors(page);
  await page.goto(lab + "#finale");
  await expect(page.locator("#finale h2")).toBeVisible();
  const containment = await page.locator("#fragrances").evaluate((section) => ({
    supported: CSS.supports("content-visibility", "auto"),
    value: getComputedStyle(section).contentVisibility,
    hasServerContent: Boolean(section.querySelector("h2")),
  }));
  expect(containment.hasServerContent).toBe(true);
  if (containment.supported) expect(containment.value).toBe("auto");
  await validateAnchors(page);
  await page.goto(lab + "?review=1#gift");
  await expect(currentCase(page)).toHaveAttribute("src", /campaign-14/);
  await validateAnchors(page);
  await page.locator("#gift a[href='#gift-case']").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#gift-case$/);
  await expect(page.locator("#gift-case")).toBeFocused();
  await page.locator("#finale a[href='#collections']").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#collections$/);
  await expect(page.locator("#collections")).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#gift-case$/);
  await page.locator("#finale a[href='#signatures']").click();
  await expect(page).toHaveURL(/#signatures$/);
  await page.locator("#maison a[href='#top']").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#top")).toBeFocused();
  await expect(page.locator(".cut")).toHaveAttribute("data-opening", "settled");
});
test("gift case uses complete approved views with touch and keyboard", async ({
  page,
}) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => {
    if (/campaign-1[45]-/.test(r.url())) requests.push(r.url());
  });
  await page.goto(lab);
  await page.waitForSelector("header[data-ready]");
  expect(requests).toEqual([]);
  await page.locator("#gift").evaluate((e) => e.scrollIntoView());
  await expect(currentCase(page)).toHaveAttribute("src", /campaign-14/);
  const open = gift(page).getByRole("radio", { name: "Open case" });
  const closed = gift(page).getByRole("radio", { name: "Closed case" });
  await expect(closed).toBeChecked();
  await closed.focus();
  await page.keyboard.press("ArrowRight");
  await expect(open).toBeChecked();
  await expect(currentCase(page)).toHaveAttribute("src", /campaign-15/);
  await gift(page).getByText("Presentation details").click();
  await expect(gift(page).getByText(/pale cradle/)).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await closed.tap();
    await open.tap();
  }
  await expect(currentCase(page)).toHaveAttribute("src", /campaign-15/);
  await closed.tap();
  await expect(currentCase(page)).toHaveAttribute("src", /campaign-14/);
  await expect(gift(page).getByText(/Gold lettering catches/)).toBeVisible();
  const axe = await new AxeBuilder({ page })
    .include("#gift")
    .include("#finale")
    .include("#maison")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations.map((x) => [x.id, x.nodes[0].target])).toEqual([]);
  expect(errors).toEqual([]);
});
test("slow, failed and late case requests preserve the previous view", async ({
  page,
}) => {
  let release = () => {};
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  let began = () => {};
  const started = new Promise<void>((resolve) => {
    began = resolve;
  });
  await page.route(/campaign-15-/, async (route) => {
    began();
    await hold;
    await route.abort();
  });
  try {
    await page.goto(lab + "#gift");
    await expect(currentCase(page)).toHaveAttribute("src", /campaign-14/);
    const stage = gift(page).locator(".case-stage");
    const height = (await stage.boundingBox())!.height;
    await gift(page).getByRole("radio", { name: "Open case" }).check();
    await started;
    await expect(currentCase(page)).toHaveAttribute("src", /campaign-14/);
    await expect(gift(page).getByRole("status")).toContainText("Loading");
    expect((await stage.boundingBox())!.height).toBeCloseTo(height, 1);
    release();
    await expect(gift(page).getByRole("status")).toContainText(
      "Photograph unavailable",
    );
    await expect(currentCase(page)).toHaveAttribute("src", /campaign-14/);
    await page.unroute(/campaign-15-/);
    await gift(page).getByRole("button", { name: "Retry photograph" }).click();
    await expect(currentCase(page)).toHaveAttribute("src", /campaign-15/);
  } finally {
    release();
  }
});
test("finale selects the right orientation and footer has working native links", async ({
  page,
  browser,
  baseURL,
}) => {
  for (const [width, height, id] of [
    [1440, 900, "16"],
    [390, 844, "17"],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(lab + "#finale");
    await expect(page.locator("#finale h2")).toHaveText("Find your signature.");
    await expect(page.locator("#finale")).toContainText(
      "Four collections. Twelve fragrances.",
    );
    await expect
      .poll(() =>
        page
          .locator("#finale picture img")
          .evaluate((image: HTMLImageElement) => image.currentSrc),
      )
      .toContain("campaign-" + id);
    await expect(page.locator("#finale a")).toHaveCount(2);
  }
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  try {
    const native = await context.newPage();
    await native.goto(lab + "#noctis");
    await expect(native.locator("#noctis h1")).toBeVisible();
    await validateAnchors(native);
    await native.getByRole("link", { name: "Menu" }).focus();
    await native.keyboard.press("Enter");
    await expect(native).toHaveURL(/#explore$/);
    await native.locator("#explore a[href='#gift']").focus();
    await native.keyboard.press("Enter");
    await expect(native).toHaveURL(/#gift$/);
    await native
      .locator("#gift summary")
      .filter({ hasText: "Open case" })
      .click();
    await expect(native.locator("#gift details[open] img")).toHaveCount(2);
    await expect(
      native.locator("#gift details[open] img").last(),
    ).toHaveAttribute("src", /campaign-15/);
    await native.locator("#maison a[href='#top']").focus();
    await native.keyboard.press("Enter");
    await expect(native.locator("#top")).toBeFocused();
  } finally {
    await context.close();
  }
});
