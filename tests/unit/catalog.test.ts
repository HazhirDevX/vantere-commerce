import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as api from "@/features/products/catalog";
import { validateCatalog } from "@/features/products/validate";
import type { Catalog } from "@/features/products/types";
const { catalog: c } = api;
describe("Fragrance catalog", () => {
  it("validates identities, relationships, copy, pyramids, sizes and serialized data", () => {
    const roundTrip = JSON.parse(JSON.stringify(c));
    expect(roundTrip).toEqual(c);
    validateCatalog(roundTrip);
    expect(api.getAllFragrances().map((p) => p.name)).toEqual([
      "NOCTIS",
      "OBSCURA",
      "IMPERIUM",
      "ÉCLAT",
      "LUMIÈRE",
      "NEIGE",
      "AZURE",
      "VÉRDE",
      "SANTAL VII",
      "AURELLE",
      "VELVET ROUGE",
      "AMBRE N°9",
    ]);
    expect(c.collections.map((p) => p.name)).toEqual([
      "LES OMBRES",
      "LA LUMIÈRE",
      "LES ÉLÉMENTS",
      "LES PASSIONS",
    ]);
    for (const col of c.collections)
      expect(api.getProductsByCollection(col.id)).toHaveLength(3);
  });
  it("preserves approved USD anchors, individual sizes and pricing ladder", () => {
    expect(new Set(c.variants.map((v) => v.sku)).size).toBe(60);
    const anchors = [
      245, 285, 295, 185, 210, 205, 195, 190, 260, 220, 235, 250,
    ];
    c.fragrances.forEach((p, i) => {
      const vs = api.getVariants(p.id);
      expect(vs.map((v) => v.sizeMl)).toEqual([10, 30, 50, 100, 200]);
      expect(vs.map((v) => v.price.amount)).toEqual(
        [45, 105, 155, 245, 395].map(
          (x) => 500 * Math.round((anchors[i] * x) / 245 / 5),
        ),
      );
      expect(api.getLowestPrice(p.id)).toEqual(vs[0].price);
      expect(vs[0].edition).toBe("Travel");
      for (const v of vs) expect(api.getVariantBySku(v.sku)).toEqual(v);
    });
    expect(api.formatPrice({ amount: 24500, currency: "USD" })).toBe("$245");
    expect(api.formatPrice({ amount: 4555, currency: "USD" })).toBe("$45.55");
  });
  it("combines filters and resolves notes in order", () => {
    const p = api.getFragranceBySlug("noctis")!;
    expect(api.getFragranceById(p.id)).toBe(p);
    expect(api.getFragranceNotes(p).map((n) => n.id)).toEqual(
      Object.values(p.pyramid).flat(),
    );
    expect(api.getProductsByNote("note-oud")).toContain(p);
    expect(
      api.filterFragrances({
        collectionId: p.collectionId,
        noteId: "note-oud",
        season: "Winter",
        minIntensity: 5,
      }),
    ).toContain(p);
    expect(api.filterFragrances({ season: "Spring" })).not.toContain(p);
    expect(api.getLowestPrice("unknown")).toBeUndefined();
    expect(c.notes.every((n) => api.getProductsByNote(n.id).length)).toBe(true);
  });
  it("distinguishes real artwork from planned campaigns", () => {
    expect(c.assets.filter((a) => a.status === "Planned")).toHaveLength(12);
    for (const a of c.assets) {
      if (a.status === "Planned") {
        expect(a.path).toBeNull();
        continue;
      }
      const file = readFileSync(a.path);
      expect(file.byteLength).toBe(a.bytes);
      if (a.format === "svg") {
        expect(file.toString()).toContain(
          'viewBox="0 0 ' + a.width + " " + a.height + '"',
        );
      } else {
        expect(file.toString("ascii", 8, 16)).toBe("WEBPVP8 ");
        expect(file.readUInt16LE(26)).toBe(a.width);
        expect(file.readUInt16LE(28)).toBe(a.height);
      }
    }
    expect(
      c.evaluation.concepts.map((v) => api.weightedScore(v.scores)),
    ).toEqual([94.5, 82.5, 83.5]);
  });
  it("rejects broken records", () => {
    const p = c.fragrances[0],
      v = c.variants[0];
    for (const change of [
      { ...p, id: c.fragrances[1].id },
      { ...p, slug: "ÉCLAT" },
      { ...p, collectionId: "?" },
      { ...p, story: "" },
      { ...p, characteristics: { ...p.characteristics, warmth: 6 } },
      { ...p, primaryNotes: ["?", "?", "?"] },
    ]) {
      expect(() =>
        validateCatalog({
          ...c,
          fragrances: [change, ...c.fragrances.slice(1)],
        } as Catalog),
      ).toThrow();
    }
    for (const change of [
      { sku: c.variants[1].sku },
      { price: { amount: 1.2, currency: "USD" } },
      { sizeMl: 50 },
    ]) {
      expect(() =>
        validateCatalog({
          ...c,
          variants: [{ ...v, ...change }, ...c.variants.slice(1)],
        } as Catalog),
      ).toThrow();
    }
    expect(() =>
      validateCatalog({
        ...c,
        assets: [{ ...c.assets[0], path: null }, ...c.assets.slice(1)],
      } as Catalog),
    ).toThrow();
  });
});
