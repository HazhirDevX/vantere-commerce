import type { Catalog, Fragrance, ProductPricing } from "./types";
import { collections } from "./data/collections";
import { fragrances } from "./data/fragrances";
import { notes } from "./data/notes";
import { variants } from "./data/variants";
import { assets } from "./data/assets";
import { sizes } from "./data/sizes";
import { evaluation } from "./data/evaluation";
export const catalog: Catalog = {
  collections,
  fragrances,
  notes,
  variants,
  assets,
  sizes,
  evaluation,
};
export const getAllFragrances = () => catalog.fragrances;
export const getFragranceById = (id: string) =>
  catalog.fragrances.find((p) => p.id === id);
export const getFragranceBySlug = (slug: string) =>
  catalog.fragrances.find((p) => p.slug === slug);
export const getProductsByCollection = (id: string) =>
  catalog.fragrances.filter((p) => p.collectionId === id);
export const getVariants = (id: string) =>
  catalog.variants
    .filter((v) => v.productId === id)
    .sort((a, b) => a.sizeMl - b.sizeMl);
export const getVariantBySku = (sku: string) =>
  catalog.variants.find((v) => v.sku === sku);
export const getNote = (id: string) => catalog.notes.find((n) => n.id === id);
export const getFragranceNotes = (p: Fragrance) =>
  Object.values(p.pyramid)
    .flat()
    .map((id) => getNote(id)!);
export const getProductsByNote = (id: string) =>
  catalog.fragrances.filter((p) =>
    Object.values(p.pyramid).flat().includes(id),
  );
export const getLowestPrice = (id: string) => getVariants(id).at(0)?.price;
export const formatPrice = (
  { amount, currency }: ProductPricing,
  locale = "en-US",
) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(amount / 100);
export function filterFragrances({
  collectionId,
  noteId,
  season,
  minIntensity = 1,
}: {
  collectionId?: string;
  noteId?: string;
  season?: string;
  minIntensity?: number;
}) {
  return catalog.fragrances.filter(
    (p) =>
      (!collectionId || p.collectionId === collectionId) &&
      (!noteId || Object.values(p.pyramid).flat().includes(noteId)) &&
      (!season || p.seasons.includes(season)) &&
      p.characteristics.intensity >= minIntensity,
  );
}
export function weightedScore(scores: readonly number[]) {
  return (
    scores.reduce((sum, score, i) => sum + score * evaluation.weights[i], 0) /
    10
  );
}
