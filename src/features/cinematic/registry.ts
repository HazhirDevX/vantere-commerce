import { allPhotography } from "@/features/products/data/all-photography";
import { catalog } from "@/features/products/catalog";
import { campaigns } from "./campaigns";
import { scenes } from "./scenes";
import { transitions } from "./transitions";
import { selection } from "./selection";
import type { Frame, Plate, Scene } from "./types";

export const plates: Plate[] = [
  ...campaigns,
  ...allPhotography.map((p) => ({
    id: p.id,
    alt: p.alt,
    source: "Library" as const,
    sizes: p.renditions,
  })),
];
export const byId = new Map(plates.map((p) => [p.id, p]));
export function validateFrame(f: Frame) {
  const {
    focus: [x, y],
    bounds: [l, t, r, b],
  } = f;
  if (
    ![...f.bounds, ...f.safe, ...f.focus].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100,
    ) ||
    [f.bounds, f.safe].some(([x, y, r, b]) => x >= r || y >= b) ||
    x < l ||
    x > r ||
    y < t ||
    y > b
  )
    throw Error("Invalid framing");
}
export function validateScenes(rows: readonly Scene[] = scenes) {
  if (
    rows.length !== 12 ||
    new Set(rows.map((s) => s.id)).size !== 12 ||
    byId.size !== plates.length
  )
    throw Error("Invalid scene or asset count");
  const refs = [
    ...Object.values(selection).flat(),
    ...transitions.flatMap((t) => t.frames),
  ] as string[];
  rows.forEach((s, i) => {
    if (
      s.order !== i + 1 ||
      s.id !== "S" + String(i + 1).padStart(2, "0") ||
      s.duration <= 0
    )
      throw Error(s.id + " sequence");
    validateFrame(s.framing);
    validateFrame(s.portrait);
    refs.push(s.primary, s.desktop, s.mobile, s.fallback, ...s.support);
    const group = catalog.collections.find((c) => c.id === s.collectionId);
    if (s.collectionId && !group) throw Error("Unknown collection");
    if (
      s.productId &&
      !catalog.fragrances.some(
        (f) => f.id === s.productId && (!group || f.collectionId === group.id),
      )
    )
      throw Error("Unknown product");
    for (const id of [s.desktop, s.mobile]) {
      const photo = allPhotography.find((p) => p.id === id);
      if (photo && group && photo.collectionId !== group.id)
        throw Error("Wrong collection");
    }
  });
  for (const id of refs) if (!byId.has(id)) throw Error("Missing plate " + id);
  for (const c of campaigns) validateFrame(c.framing);
}
export const media = new Map([
  ...allPhotography.flatMap((p) =>
    p.renditions.map(
      (r) => [r.file, p.path.slice(0, -p.file.length) + r.file] as const,
    ),
  ),
  ...campaigns.flatMap((p) =>
    p.sizes.map((r) => [r.file, "docs/cinematic/media/" + r.file] as const),
  ),
]);
