import type { Plate } from "./types";
import { scenes } from "./scenes";
import { selection } from "./selection";

export const limits = {
  thumb: 25000,
  medium: 210000,
  hero: 210000,
  large: 450000,
} as const;
const main = scenes[1];
export const heroIds = [main.desktop, main.mobile];
export function budget(id: string, tier: "thumb" | "medium" | "large") {
  return tier === "large" && heroIds.includes(id) ? limits.hero : limits[tier];
}

// Keep gallery reserves and transition studies out of the initial selection.
export const placement = scenes.map((scene) => {
  const ids =
    scene.order === 8 ? selection.product : [scene.desktop, scene.mobile];
  const extra: Record<number, string[]> = {
    9: ["campaign-12", "campaign-13"],
    10: ["campaign-10"],
    11: ["campaign-14"],
  };
  return {
    scene: scene.id,
    priority: scene.order === 2 ? 0 : [1, 3, 4].includes(scene.order) ? 1 : 2,
    ids: [...new Set([...ids, ...(extra[scene.order] ?? [])])],
  };
});
export const environments = [
  "campaign-04",
  "campaign-05",
  "campaign-06",
  "campaign-07",
];

export function responsiveSource(
  plate: Plate,
  base: string,
  sizes: string,
  firstVisible = false,
) {
  const [, medium, large] = plate.sizes;
  return {
    src: base + medium.file,
    width: large.width,
    height: large.height,
    alt: plate.alt,
    srcSet: plate.sizes
      .map((r) => base + r.file + " " + r.width + "w")
      .join(", "),
    sizes,
    loading: firstVisible ? ("eager" as const) : ("lazy" as const),
    fetchPriority: firstVisible ? ("high" as const) : ("auto" as const),
    decoding: "async" as const,
  };
}
