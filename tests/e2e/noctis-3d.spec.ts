import { test, expect } from "@playwright/test";

test("public 3D lab and its asset route are excluded from the release", async ({
  request,
  page,
}) => {
  for (const route of [
    "/3d-lab",
    "/3d-lab?review=1",
    "/3d-lab/universe?review=1",
    "/3d-lab/universe/media/obscura-monolith.glb",
    "/3d-lab/universe/media/ambre-no-9-foil.svg",
    "/3d-lab/universe/media/neige-normal.png",
    "/3d-lab/universe/media/noctis-top.glb",
    "/3d-lab/universe/media/optimized-noctis-top.glb",
    "/3d-lab/universe/media/optimized-noctis-presentation.glb",
    "/3d-lab/universe/media/noctis-presentation.glb",
    "/3d-lab/media/noctis-monolith.glb",
    "/3d-lab/media/orthographic.svg",
    "/storefront-lab/experience?review=1",
  ])
    expect((await request.get(route)).status(), route).toBe(404);
  const inappropriate: string[] = [];
  page.on("request", (item) => {
    if (
      /\/3d-lab(?:\/|\?|$)|\.glb(?:\?|$)|react-three|three\.module/i.test(
        item.url(),
      )
    )
      inappropriate.push(item.url());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "VANTÈRE" }),
  ).toBeVisible();
  expect(inappropriate).toEqual([]);
});
