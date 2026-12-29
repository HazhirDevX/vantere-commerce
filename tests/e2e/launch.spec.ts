import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const sizes = [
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
  [844, 390],
  [568, 320],
];
const captures: Record<number, string> = {
  320: "reduced",
  390: "mobile",
  768: "tablet",
  1280: "laptop",
  1920: "desktop",
};
for (const [width, height] of sizes) {
  test(`presentation ${width} × ${height}`, async ({ page, browserName }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.setViewportSize({ width, height });
    const reduced = width === 320;
    await page.emulateMedia({
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    await page.addInitScript(() => {
      document.addEventListener(
        "animationstart",
        (event) => {
          if (event.target instanceof Element && event.target.closest(".scene"))
            document.documentElement.dataset.launchAnimationStarted = "true";
        },
        true,
      );
    });
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("VANTÈRE — Leave an Invisible Signature.");
    await expect(
      page.getByRole("heading", { level: 1, name: "VANTÈRE" }),
    ).toBeVisible();
    await expect(page.getByText("Leave an Invisible Signature.")).toBeVisible();
    await expect(page.getByText("Coming Soon")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.images[0].decode();
    });
    expect(
      await page.evaluate(
        () =>
          document.fonts.size >= 2 &&
          [...document.fonts].every((f) => f.status !== "error"),
      ),
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    // An entrance may finish before a slow image or font completes.
    if (reduced) {
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(
        0,
      );
      expect(
        await page
          .locator("html")
          .getAttribute("data-launch-animation-started"),
      ).toBeNull();
    } else {
      await expect(page.locator("html")).toHaveAttribute(
        "data-launch-animation-started",
        "true",
      );
    }
    if (captures[width]) {
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .every((a) => a.effect?.getTiming().iterations === Infinity),
      );
      if (process.env.CAPTURE_DIR)
        await page.screenshot({
          path:
            process.env.CAPTURE_DIR +
            "/" +
            browserName +
            "/" +
            captures[width] +
            ".png",
          fullPage: true,
        });
    }
    expect(errors).toEqual([]);
  });
}
for (const width of [375, 1440])
  test("axe " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
test("missing page and keyboard return", async ({ page }) => {
  expect((await page.goto("/missing-page"))?.status()).toBe(404);
  await expect(page.getByRole("heading")).toHaveText("Page not found");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");
});
test("public metadata and headers", async ({ page, request }) => {
  const response = await page.goto("/");
  const headers = response!.headers();
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(
    new URL((await page.locator("link[rel=canonical]").getAttribute("href"))!)
      .origin,
  ).toBe(
    process.env.NEXT_PUBLIC_APP_URL || "https://vantere-commerce.vercel.app",
  );
  for (const selector of [
    "link[rel=icon]",
    "link[rel=apple-touch-icon]",
    'meta[property="og:image"]',
  ]) {
    const asset = await page
      .locator(selector)
      .first()
      .getAttribute(selector.startsWith("meta") ? "content" : "href");
    expect((await request.get(new URL(asset!, page.url()).pathname)).ok()).toBe(
      true,
    );
  }
  for (const path of ["/robots.txt", "/sitemap.xml"])
    expect((await request.get(path)).ok()).toBe(true);
});
