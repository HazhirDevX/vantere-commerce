import { lightPhotography } from "@/features/products/data/light-photography";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { catalog } from "@/features/products/catalog";
import { photography } from "@/features/products/data/photography";
it("orders 30 product and five group studies under the correct references", () => {
  expect(lightPhotography).toHaveLength(35);
  expect(new Set(lightPhotography.map((p) => p.id)).size).toBe(35);
  const members = catalog.fragrances.filter((p) => p.collectionId === "col-02");
  for (const group of [...members.map((p) => p.slug), "collection"]) {
    const rows = lightPhotography.filter((p) => p.group === group);
    const all = group === "collection";
    expect(rows.map((p) => p.order)).toEqual(
      Array.from({ length: all ? 5 : 10 }, (_, i) => i + 1),
    );
    const expected = members.filter((p) => all || p.slug === group);
    for (const p of rows) {
      expect(p.productIds).toEqual(expected.map((f) => f.id));
      expect(p.reference).toEqual(expected.map((f) => f.slug + "-01-front"));
      expect(p.productId).toBe(expected[0].id);
      expect(p.collectionId).toBe("col-02");
      expect(p.alt).toContain(all ? "La Lumière" : expected[0].name);
      const sizes: Record<string, number[]> = {
        "4:5": [1122, 1402],
        "3:2": [1536, 1024],
        "1:1": [1254, 1254],
        "16:9": [1672, 941],
        "9:16": all ? [892, 1586] : [901, 1602],
      };
      expect([p.nativeWidth, p.nativeHeight]).toEqual(sizes[p.ratio]);
      expect(p.rawWidth).toBeGreaterThanOrEqual(p.nativeWidth);
      expect(p.rawHeight).toBeGreaterThanOrEqual(p.nativeHeight);
      expect(p.nativeHeight).toBeGreaterThanOrEqual(900);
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
  const all = [...photography, ...lightPhotography];
  expect(new Set(all.map((p) => p.id)).size).toBe(70);
  expect(
    catalog.assets.filter(
      (a) =>
        a.role === "campaign" &&
        a.status === "Optimized" &&
        ["col-01", "col-02"].includes(a.collectionId),
    ),
  ).toHaveLength(70);
  for (const p of all) {
    const base =
      "docs/products/photography/" +
      (p.collectionId === "col-02" ? "la-lumiere/" : "");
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
  expect(hashes.size).toBe(210);
});
