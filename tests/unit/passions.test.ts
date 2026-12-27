import { passionsPhotography } from "@/features/products/data/passions-photography";
import { allPhotography } from "@/features/products/data/all-photography";
import { catalog, getVariants } from "@/features/products/catalog";
import { expect, it } from "vitest";
it("keeps all twelve complete galleries and twenty collection photographs", () => {
  expect(catalog.variants).toHaveLength(60);
  expect(catalog.collections).toHaveLength(4);
  expect(allPhotography).toHaveLength(140);
  expect(allPhotography.filter((p) => p.group === "collection")).toHaveLength(
    20,
  );
  for (const c of catalog.collections) {
    const frames = allPhotography.filter((p) => p.collectionId === c.id);
    expect(frames).toHaveLength(35);
    expect(
      frames.filter((p) => p.group === "collection").map((p) => p.order),
    ).toEqual([1, 2, 3, 4, 5]);
    for (const f of catalog.fragrances.filter((f) => f.collectionId === c.id)) {
      const shots = frames.filter((p) => p.group === f.slug);
      expect(shots.map((p) => p.order)).toEqual([
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
      ]);
      for (const p of shots) expect(p.productId).toBe(f.id);
    }
  }
});
it("retains approved spellings, materials, framing, prices and source records", () => {
  const products = catalog.fragrances.filter(
    (f) => f.collectionId === "col-04",
  );
  expect(products.map((f) => f.name)).toEqual([
    "AURELLE",
    "VELVET ROUGE",
    "AMBRE N°9",
  ]);
  expect(products.map((f) => f.concentration)).toEqual([
    "Eau de Parfum",
    "Eau de Parfum",
    "Extrait de Parfum",
  ]);
  expect(
    products.map(
      (f) => getVariants(f.id).find((v) => v.sizeMl === 100)?.price.amount,
    ),
  ).toEqual([22000, 23500, 25000]);
  expect(passionsPhotography).toHaveLength(35);
  expect(new Set(passionsPhotography.map((p) => p.generationRecord)).size).toBe(
    35,
  );
  for (const p of passionsPhotography) {
    const members = products.filter(
      (f) => p.group === "collection" || p.group === f.slug,
    );
    expect(p.productIds).toEqual(members.map((f) => f.id));
    expect(p.reference).toEqual(members.map((f) => f.slug + "-01-front"));
    expect(p.alt).toContain(
      p.group === "collection" ? "Les Passions" : members[0].name,
    );
    expect(p.alt.length).toBeGreaterThan(40);
    expect(p.material.length).toBeGreaterThan(15);
    expect(p.rawWidth).toBeGreaterThanOrEqual(p.nativeWidth);
    expect(p.rawHeight).toBeGreaterThanOrEqual(p.nativeHeight);
    expect(p.generationRecord).toMatch(/^records\/[avnc]\d+(-r\d+)?\.json$/);
    expect(p.limitations).toBeTruthy();
    expect(p.review).toBeTruthy();
    expect(catalog.assets).toContain(p);
    const {
      bounds: [l, t, r, b],
      focalPoint: [x, y],
      desktopSafe,
      mobileSafe,
    } = p.framing;
    expect(
      0 <= l &&
        l < x &&
        x < r &&
        r <= 100 &&
        0 <= t &&
        t < y &&
        y < b &&
        b <= 100,
    ).toBe(true);
    if (p.view === "hero" || p.view === "campaign") {
      expect(desktopSafe?.[2]).toBeLessThan(l);
      expect(mobileSafe).toHaveLength(4);
    }
  }
});
