import { test, expect, chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const lab = "/3d-lab";

test("static laboratory exposes the original photograph and never requests a model on entry", async ({
  page,
  request,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(lab);
  await expect(
    page.getByRole("heading", { name: "NOCTIS", exact: true }),
  ).toBeVisible();
  await expect(page.getByAltText(/NOCTIS 100 ml bottle/)).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Technical inspection" }),
  ).toHaveCount(0);
  // Turbopack may fetch a small async-loader manifest on this route in dev.
  // The renderer dependencies and model themselves must wait for activation.
  expect(
    requests.filter((r) =>
      /\.glb|three_build|three_examples|react-three_fiber|react-three_drei/.test(
        r,
      ),
    ),
  ).toEqual([]);
  expect((await request.get(lab + "/media/does-not-exist.glb")).status()).toBe(
    404,
  );
  expect(
    (await request.get(lab + "/media/noctis-monolith.glb")).headers()[
      "content-type"
    ],
  ).toBe("model/gltf-binary");
  const result = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      selectors: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
});

test("no WebGL keeps fallback usable in desktop, portrait and short landscape", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith("webgl")) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto(lab + "?review=1");
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
    [320, 568],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.getByRole("status")).toContainText(
    "WebGL 2 is unavailable",
  );
  await expect(page.getByAltText(/NOCTIS 100 ml bottle/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry 3D" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Technical inspection" }),
  ).toBeVisible();
});

test("normal private storefront neither downloads 3D assets nor initializes WebGL", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith("webgl"))
        document.documentElement.dataset.webglRequested = "true";
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/storefront-lab");
  await expect(page.locator("#noctis h1")).toBeVisible();
  await expect(page.locator("header")).toHaveAttribute("data-ready", "true");
  expect(
    requests.filter((r) =>
      /\/3d-lab|\.glb|three\.module|react-three|features_three_viewer/i.test(r),
    ),
  ).toEqual([]);
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-webgl-requested",
    "true",
  );
});

test("Chromium renders the GLB and recovers from asset failure and context loss", async ({
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== "chromium",
    "The real 3D CI probe explicitly uses Chromium software WebGL; these engines run fallback checks separately.",
  );
  test.setTimeout(120000);
  const browser = await chromium.launch({
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({
      baseURL,
      reducedMotion: "reduce",
      viewport: { width: 980, height: 760 },
      hasTouch: true,
    });
    const asset = "**/3d-lab/media/noctis-monolith.glb";
    await page.route(asset, (r) => r.abort());
    await page.goto(lab + "?review=1");
    await page.getByRole("button", { name: "Explore in 3D" }).click();
    await expect(page.getByRole("status")).toContainText("could not load", {
      timeout: 30000,
    });
    await page.unroute(asset);
    await page.getByRole("button", { name: "Retry 3D" }).click();
    await expect(page.locator(".atelier-stage")).toHaveAttribute(
      "data-render",
      "webgl",
      { timeout: 45000 },
    );
    await expect(page.locator(".atelier-stats dt").first()).toHaveText(
      "Render submission",
    );
    await expect(
      page.getByRole("button", { name: "Start turntable" }),
    ).toBeDisabled();
    await page.getByLabel("Inspection angle").selectOption("Rear");
    await expect(page.getByText(/Azimuth 180°/)).toBeVisible();
    await page.locator(".atelier-stage").press("ArrowLeft");
    await expect(page.getByText(/Azimuth 168°/)).toBeVisible();
    for (let i = 0; i < 8; i++) {
      const button = page.getByRole("button", { name: "Zoom in" });
      if (await button.isEnabled()) await button.click();
    }
    await expect(page.getByRole("button", { name: "Zoom in" })).toBeDisabled();
    await page.getByRole("button", { name: "Reset camera" }).click();
    await expect(page.getByText(/Zoom 1.00×/)).toBeVisible();
    await page.getByLabel("Studio lighting").selectOption("Golden Hour");
    await page.getByLabel("Surface view").selectOption("Clay");
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.locator("canvas").evaluate((node) => {
      const extension = (node as HTMLCanvasElement)
        .getContext("webgl2")
        ?.getExtension("WEBGL_lose_context");
      if (!extension)
        throw new Error("Controlled context loss is unavailable.");
      extension.loseContext();
    });
    await expect(page.getByRole("status")).toContainText(
      "graphics context lost",
    );
    await expect(page.getByAltText(/NOCTIS 100 ml bottle/)).toBeVisible();
    await page.getByRole("button", { name: "Retry 3D" }).click();
    await expect(page.locator(".atelier-stage")).toHaveAttribute(
      "data-render",
      "webgl",
      { timeout: 35000 },
    );
    await page
      .getByRole("button", { name: "View original photograph" })
      .click();
    await expect(page.locator("canvas")).toHaveCount(0);
  } finally {
    await browser.close();
  }
});
