import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { catalog } from "@/features/products/catalog";
import { photography } from "@/features/products/data/photography";
it("orders 30 product and five group studies under the correct references", () => {
  expect(photography).toHaveLength(35);
  expect(new Set(photography.map((p) => p.id)).size).toBe(35);
  const members = catalog.fragrances.filter((p) => p.collectionId === "col-01");
  for (const group of [...members.map((p) => p.slug), "collection"]) {
    const rows = photography.filter((p) => p.group === group);
    const all = group === "collection";
    expect(rows.map((p) => p.order)).toEqual(
      Array.from({ length: all ? 5 : 10 }, (_, i) => i + 1),
    );
    const expected = members.filter((p) => all || p.slug === group);
    for (const p of rows) {
      expect(p.productIds).toEqual(expected.map((f) => f.id));
      expect(p.reference).toEqual(expected.map((f) => f.slug + "-01-front"));
      expect(p.productId).toBe(expected[0].id);
      expect(p.collectionId).toBe("col-01");
      expect(p.alt).toContain(all ? "Les Ombres" : group.toUpperCase());
      expect(p.alt.length).toBeGreaterThan(40);
      expect(catalog.assets).toContain(p);
    }
  }
});
it("checks every rendition header, size, aspect and unique file digest", () => {
  const hashes = new Set<string>();
  for (const p of photography) {
    const [x, y] = p.ratio.split(":").map(Number);
    expect(Math.abs(p.nativeWidth / p.nativeHeight - x / y)).toBeLessThan(
      0.002,
    );
    expect(p.renditions).toHaveLength(3);
    expect(p.renditions[2].file).toBe(p.file);
    expect(p.path).toBe("docs/products/photography/" + p.group + "/" + p.file);
    for (const r of p.renditions) {
      const file = readFileSync(
        "docs/products/photography/" + p.group + "/" + r.file,
      );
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
  expect(hashes.size).toBe(105);
});
