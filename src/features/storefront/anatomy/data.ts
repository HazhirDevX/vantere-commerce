import { scenes } from "@/features/cinematic/scenes";
import { catalog } from "@/features/products/catalog";

export const scene = scenes[2];
export const fragrance = catalog.fragrances.find(
  (item) => item.id === scene.productId,
)!;

type Part = {
  id:
    | "Cap_Outer"
    | "Cap_Inner"
    | "Atomizer"
    | "Collar_Metal"
    | "Bottle_Neck"
    | "Bottle_Glass"
    | "Bottle_Liquid"
    | "Bottle_Base";
  name: string;
  material: string;
  description: string;
  macro: string;
  anchor: readonly [number, number];
  status: "design" | "concept" | "appearance" | "region" | "catalog";
};

const references: Part[] = [
  {
    id: "Cap_Outer",
    name: "Signature cap",
    material: "Blackened brass",
    description:
      "The cap echoes the square shoulders below. A fine Suspended Cut catches the light across its dark face.",
    macro: "noctis-06-macro",
    anchor: [38, 15],
    status: "design",
  },
  {
    id: "Cap_Inner",
    name: "Inner liner",
    material: "Dark inner sleeve",
    description:
      "The smaller form sits inside the cap, between its outer shell and the spray head. Its fit is shown in concept.",
    macro: "campaign-08",
    anchor: [55, 27],
    status: "concept",
  },
  {
    id: "Atomizer",
    name: "Atomizer",
    material: "Gold finish",
    description:
      "A press on the small head releases a fine mist through the opening at its front.",
    macro: "campaign-10",
    anchor: [47, 34],
    status: "appearance",
  },
  {
    id: "Collar_Metal",
    name: "Metallic collar",
    material: "Champagne gold",
    description:
      "A band of light frames the spray assembly where the dark cap meets the glass.",
    macro: "campaign-10",
    anchor: [57, 47],
    status: "appearance",
  },
  {
    id: "Bottle_Neck",
    name: "Glass neck",
    material: "Glass",
    description:
      "The vessel narrows to a short neck. Its opening leads from the chamber below to the atomizer above.",
    macro: "campaign-08",
    anchor: [45, 54],
    status: "region",
  },
  {
    id: "Bottle_Glass",
    name: "Architectural glass",
    material: "Smoked obsidian glass",
    description:
      "Broad shoulders frame the chamber. Light passes through the smoke and glances off the precision bevels.",
    macro: "noctis-02-angle",
    anchor: [66, 60],
    status: "design",
  },
  {
    id: "Bottle_Liquid",
    name: "Fragrance",
    material: "NOCTIS · Dark whisky hue",
    description: fragrance.short,
    macro: "noctis-03-side",
    anchor: [37, 80],
    status: "catalog",
  },
  {
    id: "Bottle_Base",
    name: "Optical base",
    material: "Thick glass",
    description:
      "The clear heel gives the bottle its weight in silhouette. Look for the fine V at the foot of the assembly.",
    macro: "campaign-09",
    anchor: [68, 88],
    status: "region",
  },
];

export const parts = references.map((part, index) => {
  const number = String(index + 1).padStart(2, "0");
  return {
    ...part,
    number,
    label: number + " · " + part.name,
    source: scene.primary,
  };
});
export type ComponentReference = (typeof parts)[number];
