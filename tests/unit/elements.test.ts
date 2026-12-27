import { elementsPhotography } from "@/features/products/data/elements-photography";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { catalog } from "@/features/products/catalog";
import { allPhotography } from "@/features/products/data/all-photography";
it("orders 35 nature studies under the correct references", () => {
  expect(elementsPhotography).toHaveLength(35);
  expect(new Set(elementsPhotography.map((p) => p.id)).size).toBe(35);
  const members = catalog.fragrances.filter((p) => p.collectionId === "col-03");
  expect(members.map((p) => p.name)).toEqual(["AZURE", "VÉRDE", "SANTAL VII"]);
  expect(
    new Set(
      allPhotography
        .filter((p) => p.group !== "collection")
        .map((p) => p.group),
    ).size,
  ).toBe(12);
  for (const group of [...members.map((p) => p.slug), "collection"]) {
    const rows = elementsPhotography.filter((p) => p.group === group);
    const all = group === "collection";
    expect(rows.map((p) => p.order)).toEqual(
      Array.from({ length: all ? 5 : 10 }, (_, i) => i + 1),
    );
    const expected = members.filter((p) => all || p.slug === group);
    for (const p of rows) {
      expect(p.productIds).toEqual(expected.map((f) => f.id));
      expect(p.reference).toEqual(expected.map((f) => f.slug + "-01-front"));
      expect(p.productId).toBe(expected[0].id);
      expect(p.collectionId).toBe("col-03");
      expect(p.alt).toContain(all ? "Les Éléments" : expected[0].name);
      const sizes: Record<string, number[]> = {
        "4:5": [1122, 1402],
        "3:2": [1536, 1024],
        "1:1": [1254, 1254],
        "16:9": [1672, 941],
        "9:16": [941, 1672],
      };
      expect([p.nativeWidth, p.nativeHeight]).toEqual(sizes[p.ratio]);
      const source = p.id === "azure-10-mobile" ? [992, 1586] : sizes[p.ratio];
      expect([p.rawWidth, p.rawHeight]).toEqual(source);
      expect(p.nativeHeight).toBeGreaterThanOrEqual(900);
      expect(p.material.length).toBeGreaterThan(15);
      expect(p.environment).toBe(p.description);
      if (p.view === "campaign" || p.view === "hero") {
        expect(p.framing).toBeDefined();
        const { bounds, focalPoint, desktopSafe } = p.framing!;
        expect(bounds[0]).toBeGreaterThan(desktopSafe[2]);
        expect(focalPoint[0]).toBeGreaterThan(bounds[0]);
        expect(focalPoint[0]).toBeLessThan(bounds[2]);
      }
      expect(p.colorProfile).toBeTruthy();
      expect(p.review).toBeTruthy();
      expect(p.limitations).toBeTruthy();
      expect(p.alt.length).toBeGreaterThan(40);
      expect(catalog.assets).toContain(p);
    }
  }
});
it("checks every rendition header, size, aspect and unique file digest", () => {
  const hashes = new Set<string>();
  const all = allPhotography;
  expect(new Set(all.map((p) => p.id)).size).toBe(140);
  expect(
    catalog.assets.filter(
      (a) => a.role === "campaign" && a.status === "Optimized",
    ),
  ).toHaveLength(140);
  for (const p of all) {
    const base =
      "docs/products/photography/" +
      (p.collectionId === "col-04"
        ? "les-passions/"
        : p.collectionId === "col-03"
          ? "les-elements/"
          : p.collectionId === "col-02"
            ? "la-lumiere/"
            : "");
    const [x, y] = p.ratio.split(":").map(Number);
    expect(Math.abs(p.nativeWidth / p.nativeHeight - x / y)).toBeLessThan(
      0.002,
    );
    expect(p.renditions).toHaveLength(3);
    expect(p.renditions[2].file).toBe(p.file);
    expect(p.path).toBe(base + p.group + "/" + p.file);
    for (const r of p.renditions) {
      const file = readFileSync(base + p.group + "/" + r.file);
      expect(r.width).toBeLessThanOrEqual(p.nativeWidth);
      expect(Math.abs(r.height - (r.width * y) / x)).toBeLessThan(1.5);
      expect(file.length).toBe(r.bytes);
      expect(file.toString("ascii", 8, 16)).toBe("WEBPVP8 ");
      expect([file.readUInt16LE(26), file.readUInt16LE(28)]).toEqual([
        r.width,
        r.height,
      ]);
      hashes.add(createHash("sha256").update(file).digest("hex"));
    }
  }
  expect(hashes.size).toBe(420);
});
