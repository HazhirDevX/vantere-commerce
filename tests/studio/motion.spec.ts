import { expect, test } from "@playwright/test";
import { homepageMotions } from "../../src/features/cinematic/homepage-motion";

const lab = "/storefront-lab";

test("homepage motion map resolves to unique IDs and valid internal anchors", async ({
  page,
}) => {
  await page.goto(lab + "?review=1");
  const integrity = await page.evaluate(() => {
    const ids = [...document.querySelectorAll<HTMLElement>("[id]")].map(
      (element) => element.id,
    );
    const anchors = [
      ...document.querySelectorAll<HTMLAnchorElement>("a[href^='#']"),
    ]
      .map((anchor) => anchor.getAttribute("href"))
      .filter((href): href is string => Boolean(href && href.length > 1));
    return {
      duplicates: ids.filter((id, index) => ids.indexOf(id) !== index),
      broken: anchors.filter(
        (href) =>
          document.querySelectorAll(
            `#${CSS.escape(decodeURIComponent(href.slice(1)))}`,
          ).length !== 1,
      ),
    };
  });
  expect(integrity.duplicates).toEqual([]);
  expect(integrity.broken).toEqual([]);
  expect(homepageMotions).toHaveLength(15);
  for (const motion of homepageMotions) {
    await expect(page.locator(`#${motion.target}`)).toHaveCount(1);
  }
  const inventory = page.locator(".motion-inventory li");
  await expect(inventory).toHaveCount(15);
  await expect(page.locator("#noctis")).toHaveCount(1);
});

test("direct fragments and native keyboard navigation work without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.goto(lab + "#gift");
    await expect(page).toHaveURL(/#gift$/);
    await expect(page.locator("#gift h2")).toBeVisible();
    await page.keyboard.press("Tab");
    const link = page
      .getByRole("link", { name: /Collection Finale|The Gift/i })
      .first();
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#finale$/);
    await expect(page.locator("#finale h2")).toBeVisible();
  } finally {
    await page.close();
  }
});

test.describe("motion review with full motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("direction, playback speed, selection mapping and interruption remain usable", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(lab + "?review=1#les-elements");
    await page.locator("#inspector > summary").click();
    const review = page.locator(".motion-review");
    await expect(page.locator(".store")).toHaveAttribute(
      "data-motion-concept",
      "cinematic",
    );
    await review.getByRole("radio", { name: "Architectural Motion" }).check();
    await expect(page.locator(".store")).toHaveAttribute(
      "data-motion-concept",
      "architectural",
    );
    await review.getByLabel("Review playback speed").selectOption("0.5");
    await expect(page.locator(".store")).toHaveAttribute(
      "data-motion-rate",
      "0.5",
    );

    await review.getByLabel("Transition study").selectOption("T06");
    const chapter = page.locator("#les-elements");
    await chapter.getByRole("radio").nth(1).check();
    await expect(chapter.getByRole("radio").nth(1)).toBeChecked();
    await chapter.getByRole("radio").nth(2).check();
    await expect(chapter.getByRole("radio").nth(2)).toBeChecked();
    expect(
      await chapter.locator(".chapter-art .plate").count(),
    ).toBeLessThanOrEqual(2);

    await review.getByLabel("Transition study").selectOption("T09");
    const passions = page.locator("#les-passions");
    await passions.getByRole("radio").nth(1).check();
    await passions.getByRole("radio").nth(2).check();
    await expect(passions.getByRole("radio").nth(2)).toBeChecked();
    expect(
      await passions.locator(".chapter-art .plate").count(),
    ).toBeLessThanOrEqual(2);

    await review
      .getByRole("button", { name: "Preview reduced motion" })
      .click();
    await expect(
      review.getByRole("button", { name: "Restore standard preview" }),
    ).toBeVisible();
    await expect(
      page.locator(".store main section[data-motion-state] > *"),
    ).toHaveCount(0);
    await review
      .getByRole("button", { name: "Restore standard preview" })
      .click();
    await review.getByRole("button", { name: "Reset motion review" }).click();
    await expect(page.locator(".store")).toHaveAttribute(
      "data-motion-concept",
      "cinematic",
    );
    await expect(page.locator(".store")).toHaveAttribute(
      "data-motion-rate",
      "1",
    );

    await page.evaluate(() => {
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("pagehide"));
      window.dispatchEvent(new Event("pageshow"));
    });
    await expect(page.locator("#les-passions h2")).toBeVisible();
  });
});

test("reduced motion keeps every mapped destination and immediate controls available", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(lab + "?review=1#les-passions");
  for (const motion of homepageMotions) {
    await expect(page.locator(`#${motion.target}`)).toHaveCount(1);
  }
  await expect(page.locator("#les-passions h2")).toBeVisible();
  await page.locator("#les-passions").getByRole("radio").nth(3).check();
  await expect(
    page.locator("#les-passions").getByRole("radio").nth(3),
  ).toBeChecked();
  await expect(page.locator("#les-passions .chapter-art img")).toHaveCount(1);
  expect(
    await page
      .locator("#les-passions")
      .evaluate(
        (section) =>
          getComputedStyle(section.querySelector(".room")!).animationDuration,
      ),
  ).toBe("0s");
});

test("a live reduced-motion change settles an in-flight section", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${lab}#finale`);
  await expect(page.locator(".store")).toHaveAttribute(
    "data-motion-ready",
    "true",
  );
  const section = page.locator("#finale");
  await section.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const node = document.querySelector("#finale");
    if (!node) return false;
    const rect = node.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < innerHeight;
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await page.addStyleTag({
    content:
      "#finale[data-motion-state] > * { animation-duration: 60s !important; }",
  });
  await section.evaluate((element) => {
    delete element.dataset.motionState;
    delete element.dataset.motionReplay;
    element.getBoundingClientRect();
    element.dataset.motionState = "replaying";
    element.dataset.motionReplay = "T15";
  });
  await expect(section).toHaveAttribute("data-motion-state", "replaying");
  await expect(section).toHaveAttribute("data-motion-replay", "T15");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(section).not.toHaveAttribute("data-motion-state", "replaying");
  await expect(section).not.toHaveAttribute("data-motion-replay", "T15");
  await expect(section.getByRole("heading").first()).toBeVisible();
  expect(
    await section.evaluate(
      (node) => node.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0);
});
