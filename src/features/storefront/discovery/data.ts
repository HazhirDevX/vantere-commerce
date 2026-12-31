import {
  catalog,
  getNote,
  getVariants,
  formatPrice,
} from "@/features/products/catalog";
import { allPhotography } from "@/features/products/data/all-photography";

const views = ["front", "angle", "macro", "packaging", "lifestyle"];
export const discoveryProducts = catalog.fragrances.map((p) => {
  const collection = catalog.collections.find((c) => c.id === p.collectionId)!;
  return {
    id: p.id,
    name: p.name,
    collection: collection.name,
    group: collection.slug,
    family: p.family,
    description: p.short,
    notes: p.primaryNotes.map((id) => getNote(id)!.name).join(" · "),
    concentration: p.concentration,
    variants: getVariants(p.id).map((v) => ({
      sku: v.sku,
      size: v.sizeMl,
      label: v.sizeMl + " ml" + (v.edition === "Travel" ? " Travel" : ""),
      price: formatPrice(v.price),
    })),
    photos: views.map((view) => {
      const photo = allPhotography.find(
        (f) => f.productId === p.id && f.id.endsWith("-" + view),
      );
      if (!photo) throw Error("Missing " + view + " for " + p.name);
      const [small, medium, large] = photo.renditions;
      return {
        id: photo.id,
        alt: photo.alt,
        view,
        thumb: small.file,
        medium: medium.file,
        large: large.file,
        width: large.width,
        mid: medium.width,
      };
    }),
  };
});
export type Signature = (typeof discoveryProducts)[number];
