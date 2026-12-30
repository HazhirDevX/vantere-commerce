import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ hasTouch: true, reducedMotion: "reduce" });
test("direct the journey, inspect sources and return from presentation", async ({
  page,
}) => {
  test.setTimeout(100000);
  const errors: string[] = [],
    requests = new Set<string>();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().includes("/cinematic-lab/media/")) requests.add(r.url());
  });
  await page.goto("/cinematic-lab");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Reduced motion")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("aside button")).toHaveCount(12);
  await expect(page.locator(".cine-photo img")).toBeVisible();
  expect(requests.size).toBeLessThan(4);
  await button("Next →").click();
  await expect(
    page.getByRole("heading", { name: "Leave an Invisible Signature." }),
  ).toBeVisible();
  await expect(page.locator(".cine-photo img")).toHaveAttribute(
    "src",
    /campaign-01/,
  );
  await button("Guides").click();
  await expect(page.locator(".bounds")).toBeVisible();
  await expect(page.locator(".safe")).toBeVisible();
  await button("Guides").click();
  const scan = await new AxeBuilder({ page }).include(".cinema").analyze();
  expect(scan.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
  await button("Mobile").tap();
  await expect(page.locator(".cine-photo img")).toHaveAttribute(
    "src",
    /campaign-02/,
  );
  await button("Tablet").click();
  await expect(page.locator(".Tablet.split")).toBeVisible();
  await button("Desktop").click();
  await button("Present").click();
  await expect(page.locator("aside")).toBeHidden();
  await expect(button("← Previous")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".cine-stage")).toHaveAttribute(
    "data-scene",
    "S03",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("aside")).toBeVisible();
  await button("Hero concepts").click();
  await button("C · The threshold").click();
  await expect(page.locator(".cine-photo img")).toHaveAttribute(
    "src",
    /campaign-03/,
  );
  await button("Transitions").click();
  await page.getByRole("combobox").selectOption("3");
  await expect(page.locator(".cine-board img")).toHaveCount(3);
  await button("Collections").click();
  await expect(page.locator(".cine-board img")).toHaveCount(4);
  await button("Sources").click();
  await expect(page.locator(".cine-board")).toContainText("New");
  await expect(page.locator(".cine-board")).toContainText("Library");
  await page.locator("aside button").nth(7).click();
  await expect(page.locator(".cine-index button")).toHaveCount(12);
  await page.locator(".cine-index button").last().click();
  await expect(page.locator(".cine-photo img")).toHaveAttribute(
    "src",
    /ambre-no-9/,
  );
  await button("All twelve").click();
  for (const width of [
    320, 390, 430, 768, 1024, 1280, 1440, 1920, 2560, 3440,
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await button(
      width < 600 ? "Mobile" : width < 1100 ? "Tablet" : "Desktop",
    ).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  for (let i = 0; i < 12; i++) {
    await page.locator("aside button").nth(i).click();
    await expect(page.locator(".cine-stage")).toHaveAttribute(
      "data-scene",
      `S${String(i + 1).padStart(2, "0")}`,
    );
    const image = page.locator(".cine-stage img").first();
    await expect
      .poll(() =>
        image.evaluate((node: HTMLImageElement) =>
          Boolean(node.currentSrc && node.complete && node.naturalWidth > 0),
        ),
      )
      .toBe(true);
    await image.evaluate((node: HTMLImageElement) => node.decode());
  }
  expect(errors).toEqual([]);
});
test("cinematic media stays allowlisted", async ({ request }) => {
  expect(
    (await request.get("/cinematic-lab/media/missing.webp")).status(),
  ).toBe(404);
  const r = await request.get("/cinematic-lab/media/campaign-01-medium.webp");
  expect(r.headers()["content-type"]).toBe("image/webp");
  expect(r.headers()["cache-control"]).toContain("private");
});
test("a failed image keeps the description and navigation available", async ({
  page,
}) => {
  await page.route("**/cinematic-lab/media/campaign-18-*.webp", (route) =>
    route.abort(),
  );
  await page.goto("/cinematic-lab");
  await expect(page.getByText(/Image unavailable .*doorway/)).toBeVisible();
  await page.getByRole("button", { name: "Next →" }).click();
  await expect(page.locator(".cine-photo img")).toHaveAttribute(
    "alt",
    /NOCTIS/,
  );
});
