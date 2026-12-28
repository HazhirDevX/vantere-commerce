import { expect, it } from "vitest";
import { byId } from "@/features/cinematic/registry";
import { groups, chapter } from "@/features/storefront/collections/data";
it("binds the four chapters and all individual campaign pairs", () => {
  expect(groups.map((g) => g.scene.id)).toEqual(["S04", "S05", "S06", "S07"]);
  const models = groups.map((g) => chapter(g, ""));
  expect(models.map((g) => g.id)).toEqual([
    "les-ombres",
    "la-lumiere",
    "les-elements",
    "les-passions",
  ]);
  expect(groups.map((g) => g.scene.copy)).toEqual([
    "After dark, the edges sharpen.",
    "Morning light, caught in glass.",
    "Follow the grain.",
    "What the room remembers.",
  ]);
  const all = models.flatMap((g) => g.choices);
  expect(all.map((p) => p.name)).toEqual([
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
  expect(all.map((p) => p.price)).toEqual([
    "$245",
    "$285",
    "$295",
    "$185",
    "$210",
    "$205",
    "$195",
    "$190",
    "$260",
    "$220",
    "$235",
    "$250",
  ]);
  expect(all.map((p) => p.theme).filter(Boolean)).toEqual([
    "Water",
    "Forest",
    "Earth",
    "Golden Hour",
    "Evening",
    "After Dark",
  ]);
  for (const { scene, collection, products } of groups) {
    expect(scene.collectionId).toBe(collection.id);
    expect(products).toHaveLength(3);
    for (const [i, id] of [scene.desktop, scene.mobile].entries()) {
      const source = byId.get(id)!;
      expect(source.alt).toBeTruthy();
      expect(source.sizes[2].width > source.sizes[2].height).toBe(i === 0);
    }
    for (const product of products) {
      expect(product.collectionId).toBe(collection.id);
      const p = all.find((entry) => entry.id === product.id)!;
      expect(p.notes.split(" · ")).toHaveLength(3);
      expect(p.wide.src).toContain(product.slug + "-09-campaign");
      expect(p.tall.src).toContain(product.slug + "-10-mobile");
      expect(p.wide.width).toBeGreaterThan(p.wide.height);
      expect(p.tall.width).toBeLessThan(p.tall.height);
    }
  }
});
