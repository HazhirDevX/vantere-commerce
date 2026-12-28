import { byId } from "@/features/cinematic/registry";
import { scenes } from "@/features/cinematic/scenes";
import { responsiveSource } from "@/features/cinematic/delivery";
import {
  catalog,
  formatPrice,
  getNote,
  getProductsByCollection,
  getVariants,
} from "@/features/products/catalog";

export const groups = catalog.collections.map((collection) => {
  const scene = scenes.find(
    (s) => s.collectionId === collection.id && s.order >= 4,
  )!;
  return {
    collection,
    scene,
    products: getProductsByCollection(collection.id),
  };
});

const themes: Record<string, string[]> = {
  "les-elements": ["Water", "Forest", "Earth"],
  "les-passions": ["Golden Hour", "Evening", "After Dark"],
};
export function chapter(group: (typeof groups)[number], base: string) {
  const { collection, scene, products } = group;
  const sizes =
    "(max-aspect-ratio:4/5) min(100vw, 29svh), (max-width:59.99rem) 100vw, 68vw";
  const source = (id: string) => responsiveSource(byId.get(id)!, base, sizes);
  const choices = products.map((p, i) => ({
    id: p.id,
    name: p.name,
    theme: themes[collection.slug]?.[i],
    family: p.family,
    description: p.short,
    concentration: p.concentration,
    notes: p.primaryNotes.map((note) => getNote(note)!.name).join(" · "),
    material: [
      p.bottle.glass + " glass",
      p.bottle.capMaterial,
      p.bottle.collar,
    ].join(" · "),
    price: formatPrice(getVariants(p.id).find((v) => v.sizeMl === 100)!.price),
    wide: source(p.slug + "-09-campaign"),
    tall: source(p.slug + "-10-mobile"),
  }));
  return {
    id: collection.slug,
    choices,
    sizes,
    materials: collection.materials,
    title: scene.title,
  };
}
export type Chapter = ReturnType<typeof chapter>;
