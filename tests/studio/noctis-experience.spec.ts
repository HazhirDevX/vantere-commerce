import { chromium, expect, test } from "@playwright/test";

test("the 3D storefront is opt-in and preserves native anatomy links", async ({
  page,
}) => {
  const models: string[] = [];
  page.on("request", (request) => {
    if (
      /\.glb($|\?)|gsap.*ScrollTrigger|node_modules.*(?:@react-three|three_)/i.test(
        request.url(),
      )
    )
      models.push(request.url());
  });
  await page.goto("/storefront-lab#anatomy");
  expect(
    await page.evaluate(() =>
      Array.from(document.styleSheets).some((sheet) =>
        Array.from(sheet.cssRules).some((rule) =>
          /\.atelier-stage|#noctis-hero-viewport/.test(rule.cssText),
        ),
      ),
    ),
  ).toBe(false);
  await expect(
    page.getByRole("button", { name: "Explore in 3D", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator("#anatomy")).toBeAttached();
  await page.goto("/storefront-lab?experience=1#noctis");
  await expect(page).toHaveURL(/\/storefront-lab\/experience#noctis$/);
  await expect(
    page.getByRole("button", { name: "Explore in 3D", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#noctis picture img").first()).toBeVisible();
  await expect(page.locator("#anatomy")).toBeAttached();
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(models).toEqual([]);
});

test("opted-in integrated anatomy keeps both photographs when WebGL is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type: string, ...options: unknown[]) {
        if (type.startsWith("webgl")) return null;
        return Reflect.apply(original, this, [type, ...options]);
      },
    });
  });
  await page.goto("/storefront-lab?experience=1");
  await page
    .getByRole("button", { name: "Explore in 3D", exact: true })
    .click();
  await expect(page.getByText(/WebGL 2 is unavailable/)).toHaveCount(1, {
    timeout: 20000,
  });
  await expect(page.locator("#noctis picture img").first()).toBeVisible();
  await expect(page.locator("#anatomy h2").first()).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("one real Chromium canvas follows the scroll journey and reassembles exactly", async ({
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== "chromium",
    "Chromium SwiftShader performs the controlled GLB rendering check.",
  );
  test.setTimeout(160000);
  const browser = await chromium.launch({
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 1060, height: 820 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto("/storefront-lab?experience=1&review=1");
    await page
      .getByRole("button", { name: "Explore in 3D", exact: true })
      .click();
    await expect(
      page.locator("#noctis-hero-viewport .atelier-stage"),
    ).toHaveAttribute("data-render", "webgl", { timeout: 35000 });
    await page
      .locator("canvas")
      .evaluate((canvas) => (canvas.dataset.instance = "original"));
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [820, 1180],
      [1060, 820],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(page.locator("canvas")).toHaveAttribute(
        "data-instance",
        "original",
      );
    }
    await page
      .locator("#noctis-anatomy-viewport")
      .evaluate((element) => element.scrollIntoView({ block: "center" }));
    await expect(
      page.locator("#noctis-anatomy-viewport canvas"),
    ).toHaveAttribute("data-instance", "original", { timeout: 15000 });
    await page
      .getByRole("button", { name: "Explore 3D anatomy", exact: true })
      .click();
    await page.getByRole("button", { name: "Expand", exact: true }).click();
    const review = page.locator(".atelier-animation-review");
    await review.locator("summary").first().click();
    await expect(page.getByLabel("Assembly progress")).toHaveValue("1");
    await page.locator(".atelier-stage").scrollIntoViewIfNeeded();
    const markers = page.locator(".atelier-hotspots button:visible");
    await expect(markers.first()).toBeVisible();
    // Projected markers can change visibility while camera frames settle.
    // Validate each marker's visible number and accessible label together.
    const visibleMarkers = await markers.evaluateAll((buttons) =>
      buttons.map((button) => ({
        number: button.textContent?.trim(),
        label: button.getAttribute("aria-label"),
      })),
    );
    expect(visibleMarkers.length).toBeGreaterThan(0);
    for (const { number, label } of visibleMarkers) {
      expect(number).toMatch(/^\d{2}$/);
      expect(label).toMatch(new RegExp(`^${number} · Inspect `));
    }
    await page.getByRole("button", { name: "Collapse", exact: true }).click();
    await expect(page.getByLabel("Assembly progress")).toHaveValue("0");
    await review.getByText("Original and current component transforms").click();
    await expect
      .poll(
        async () =>
          await review.locator("dl > div").evaluateAll(
            (rows) =>
              rows.length === 3 &&
              rows.every((row) => {
                const values = row.querySelectorAll("code");
                return values[0]?.textContent === values[1]?.textContent;
              }),
          ),
      )
      .toBe(true);
    await page
      .locator(".atelier-parts")
      .getByRole("button", { name: "Atomizer", exact: true })
      .click();
    await expect(page.locator(".atelier-part-copy h3")).toHaveText("Atomizer");
    await expect(
      page.locator(".atelier-parts button[aria-pressed=true]"),
    ).toHaveText(/Atomizer/);
    await page
      .getByRole("button", { name: "View original photograph", exact: true })
      .click();
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("#noctis picture img").first()).toBeAttached();
  } finally {
    await browser.close();
  }
});
