import { expect, test } from "@playwright/test";
const lab = "/storefront-lab";
const title = "Leave an Invisible Signature.";
const action = "Explore the Collection";

test("signature is optional and both calls to action work immediately", async ({
  page,
  request,
}) => {
  const html = await (await request.get(lab)).text();
  for (const text of [
    "campaign-01",
    "campaign-02",
    "A fragrance remembered long after you leave.",
    action,
    "vantere-monogram.svg",
  ])
    expect(html).toContain(text);
  await page.goto(lab);
  const hero = page.locator(".cut");
  await expect(page.locator("h1")).toHaveText(title);
  await expect(hero.locator("img")).toHaveAttribute("alt", /NOCTIS/);
  await expect(hero.locator("[data-scene]")).toHaveAttribute(
    "data-scene",
    "S02",
  );
  await expect(hero).toHaveAttribute("data-opening", "settled");
  await expect(hero.locator(".cut-light")).toBeHidden();
  await page.getByRole("link", { name: action }).click();
  await expect(page).toHaveURL(/#collections$/);
  await page.goBack();
  await page.getByRole("link", { name: "Discover NOCTIS" }).click();
  await expect(page.locator("#anatomy")).toBeFocused();
  await expect(page.locator("#anatomy-intro h2")).toHaveText(
    "Beneath the cap.",
  );
  await page.goBack();
  await page.goForward();
  await expect(page).toHaveURL(/#anatomy$/);
});
test("native art direction on portrait tablets, narrow windows and landscape", async ({
  browser,
  baseURL,
}) => {
  for (const [width, height, orientation] of [
    [820, 1180, 2],
    [844, 390, 1],
    [1024, 768, 1],
    [620, 700, 1],
    [320, 568, 2],
  ]) {
    const p = await browser.newPage({
      baseURL,
      viewport: { width, height },
      javaScriptEnabled: false,
    });
    try {
      const posters: string[] = [];
      p.on("request", (r) => {
        if (r.resourceType() === "image" && /campaign-0[12]-/.test(r.url()))
          posters.push(r.url());
      });
      await p.goto(lab);
      await expect(p.locator("h1")).toHaveText(title);
      await expect(p.getByRole("link", { name: action })).toBeVisible();
      expect(posters).toHaveLength(1);
      expect(posters[0]).toContain("campaign-0" + orientation + "-");
      expect(
        await p
          .locator(".cut-sign")
          .evaluate((el) => el.getBoundingClientRect().top),
      ).toBeGreaterThanOrEqual(
        (await p.locator("header").boundingBox())!.height,
      );
      await p.getByRole("link", { name: action }).click();
      await expect(p).toHaveURL(/#collections$/);
    } finally {
      await p.close();
    }
  }
});
test("missing poster preserves live content, label and frame", async ({
  page,
}) => {
  await page.route("**/campaign-0*-*.webp", (route) => route.abort());
  await page.goto(lab);
  await expect(page.locator(".cut")).toHaveAttribute("data-unavailable", "");
  await expect(page.locator("h1")).toHaveText(title);
  await expect(page.locator(".cut-sign")).toContainText("NOCTIS");
  expect(
    (await page.locator(".cut figure").boundingBox())!.height,
  ).toBeGreaterThan(200);
  await page.getByRole("link", { name: action }).click();
  await expect(page).toHaveURL(/#collections$/);
});
test.describe("enhanced opening", () => {
  test.use({ reducedMotion: "no-preference" });
  test("opening, interruption, return and explicit replay", async ({
    page,
  }) => {
    const hero = page.locator(".cut");
    await page.addInitScript(() => {
      const changes: string[] = [];
      new MutationObserver((records) => {
        for (const r of records)
          if (r.attributeName === "data-opening")
            changes.push((r.target as HTMLElement).dataset.opening ?? "");
      }).observe(document, {
        attributes: true,
        subtree: true,
        attributeFilter: ["data-opening"],
      });
      Object.assign(window, { changes });
    });
    await page.goto(lab + "?review=1", { waitUntil: "domcontentloaded" });
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, "changes")))
      .toContain("playing");
    const primary = page.getByRole("link", { name: action });
    await primary.focus();
    await expect(primary).toBeFocused();
    await page.reload();
    await expect(hero).toHaveAttribute("data-opening", "settled");
    expect(
      await page.evaluate(() => Reflect.get(window, "changes")),
    ).not.toContain("playing");
    await page.locator("#inspector > summary").click();
    await page.getByRole("button", { name: "Replay", exact: true }).click();
    await expect(hero).toHaveAttribute("data-opening", "playing");
    await primary.press("Enter");
    await expect(page).toHaveURL(/#collections$/);
    await expect(hero).toHaveAttribute("data-opening", "settled");
  });
  test("denied session storage and deep links remain static", async ({
    page,
  }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, "sessionStorage", {
        get() {
          throw Error("denied");
        },
      }),
    );
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(lab);
    await expect(page.locator(".cut")).toHaveAttribute(
      "data-opening",
      "settled",
    );
    await page.goto(lab + "?review=0#la-lumiere");
    await expect(page.locator("#la-lumiere")).toBeInViewport();
    await expect(page.locator("header")).toHaveAttribute("data-theme", "light");
    expect(errors).toEqual([]);
  });
});
