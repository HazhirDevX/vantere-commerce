import { byId } from "@/features/cinematic/registry";
import { responsiveSource } from "@/features/cinematic/delivery";
import { catalog, getNote } from "@/features/products/catalog";
import { allPhotography } from "@/features/products/data/all-photography";
import type { EnvironmentId } from "./data";
import type { IngredientStudy, Plate, ProductStudy } from "./experiences";

const base = "/cinematic-lab/media/";
const plate = (id: string) =>
  responsiveSource(byId.get(id)!, base, "(min-width: 60rem) 60vw, 94vw");
const noctis = catalog.fragrances[0];
export const products: ProductStudy[] = catalog.fragrances.map((entry) => {
  const file = allPhotography.find(
    (item) => item.productId === entry.id && item.id.endsWith("-front"),
  )!;
  const [thumb, medium, large] = file.renditions;
  const source = "/product-lab/media/";
  return {
    slug: entry.slug,
    name: entry.name,
    concentration: entry.concentration,
    collection: catalog.collections.find(
      (item) => item.id === entry.collectionId,
    )!.slug as EnvironmentId,
    photo: {
      src: source + medium.file,
      alt: file.alt,
      width: large.width,
      height: large.height,
      srcSet: [thumb, medium, large]
        .map((item) => source + item.file + " " + item.width + "w")
        .join(", "),
      sizes: "(min-width: 62rem) 42vw, 90vw",
    },
  };
});
export const ingredients: IngredientStudy[] = (
  ["top", "heart", "base"] as const
).map((id, index) => ({
  id,
  name: ["Top notes", "Heart notes", "Base notes"][index],
  photo: plate("campaign-" + (index + 11)),
  notes: noctis.pyramid[id].map((key) => {
    const note = getNote(key)!;
    return { id: key, name: note.name, description: note.description };
  }),
}));
export const gift: [Plate, Plate] = [
  plate("campaign-14"),
  plate("campaign-15"),
];
