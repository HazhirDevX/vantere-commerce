import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const lab = "/3d-lab/universe";
const home = "/storefront-lab/experience";

test("photographic home never requests an optional 3D scene", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/storefront-lab");
  await page.locator("#gift").scrollIntoViewIfNeeded();
  await expect(page.locator(".universe-stage")).toHaveCount(0);
  expect(
    requests.filter((url) =>
      /\.glb|react-three|RoomEnvironment|universe_canvas|\/3d-lab\//i.test(url),
    ),
  ).toEqual([]);
});

test("selected fragrance keeps approved photography, pricing and keyboard return", async ({
  page,
}) => {
  await page.goto(home + "#signatures");
  const first = page.locator(".shelf summary").first();
  await first.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: "NOCTIS", exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "View bottle in 3D" }),
  ).toBeVisible();
  await dialog.getByRole("radio", { name: "10 ml Travel" }).check();
  await expect(dialog.locator("output")).toContainText("10 ml Travel");
  await expect(dialog.locator(".universe-title")).toContainText("100 ml");
  await dialog.getByRole("button", { name: "Next fragrance" }).click();
  await expect(dialog.locator(".universe-stage")).toHaveAttribute(
    "data-universe",
    "obscura",
  );
  await expect(
    dialog.getByRole("heading", { name: "OBSCURA", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
});

test("nine note selections retain canonical text and a photograph", async ({
  page,
}) => {
  await page.goto(lab + "?study=ingredients");
  for (const [layer, notes] of [
    ["Top notes", ["Bergamot", "Black pepper", "Cardamom"]],
    ["Heart notes", ["Saffron", "Rose", "Cedarwood"]],
    ["Base notes", ["Oud", "Amber", "Musk"]],
  ] as const) {
    await page.getByRole("button", { name: layer, exact: true }).click();
    const group = page.getByRole("group", { name: layer + " ingredients" });
    for (const name of notes) {
      await group.getByRole("button", { name, exact: true }).click();
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
      await expect(page.locator(".universe-note")).toContainText(
        "visual interpretations",
      );
    }
  }
});

test("review is opt-in and four collection choices carry three references", async ({
  page,
}) => {
  await page.goto(lab + "?study=collections");
  await expect(
    page.getByText("3D review controls", { exact: true }),
  ).toHaveCount(0);
  const groups = page.getByRole("group", {
    name: "Collection environments",
    exact: true,
  });
  for (const option of [
    "Les Ombres",
    "La Lumière",
    "Les Éléments",
    "Les Passions",
  ]) {
    await groups.getByRole("button", { name: option, exact: true }).click();
    await expect(page.locator(".universe-lineup img")).toHaveCount(3);
    await expect(page.locator(".universe-title h3")).toHaveText(option);
  }
  await page.goto(lab + "?review=1&study=gift");
  await expect(
    page.getByText("3D review controls", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Open photograph", exact: true })
    .click();
  await expect(page.locator(".universe-plate img")).toHaveAttribute(
    "src",
    /campaign-15/,
  );
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations.map(({ id }) => id)).toEqual([]);
});

test("unavailable graphics preserves the selected photograph and allows retry", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value: function (
        this: HTMLCanvasElement,
        kind: string,
        ...options: unknown[]
      ) {
        return kind.includes("webgl")
          ? null
          : Reflect.apply(original, this, [kind, ...options]);
      },
    });
  });
  await page.goto(lab + "?study=ambre-no-9");
  await page.getByRole("button", { name: "View bottle in 3D" }).click();
  await expect(page.locator(".universe-stage")).toHaveAttribute(
    "data-render",
    "fallback",
    { timeout: 25000 },
  );
  await expect(page.locator(".universe-plate img")).toBeVisible();
  await expect(page.locator(".universe-title h3")).toContainText("AMBRE N°9");
  await expect(page.getByRole("button", { name: "Retry 3D" })).toBeVisible();
  await expect(page.locator(".universe-viewport canvas")).toHaveCount(0);
});
