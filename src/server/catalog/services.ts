import type { CatalogRepository, FragranceSelector, Page } from "./repository";

export class CatalogError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function requireResource<T>(resource: T | null, name: string): T {
  if (resource === null)
    throw new CatalogError(404, "NOT_FOUND", name + " was not found.");
  return resource;
}

function page<T>(data: T[], { offset, limit }: Page) {
  return {
    data: data.slice(0, limit),
    pagination: {
      offset,
      limit,
      nextOffset: data.length > limit ? offset + limit : null,
    },
  };
}

function price(
  variant: NonNullable<Awaited<ReturnType<CatalogRepository["variant"]>>>,
) {
  const { amount, currency, ...fields } = variant;
  return { ...fields, price: { amount, currency } };
}

function orderedNotes(
  notes: NonNullable<
    Awaited<ReturnType<CatalogRepository["pyramid"]>>
  >["notes"],
) {
  return {
    top: notes.filter((item) => item.layer === "TOP").map((item) => item.note),
    heart: notes
      .filter((item) => item.layer === "HEART")
      .map((item) => item.note),
    base: notes
      .filter((item) => item.layer === "BASE")
      .map((item) => item.note),
    primary: notes
      .filter((item) => item.layer === "PRIMARY")
      .map((item) => item.note),
  };
}

export function catalogServices(repository: CatalogRepository) {
  async function detail(selector: FragranceSelector) {
    const record = requireResource(
      await repository.fragrance(selector),
      "Fragrance",
    );
    const { notes, variants, assets, models, ...fields } = record;
    return {
      ...fields,
      variants: variants.map(price),
      sizes: variants.map((entry) => entry.sizeMl),
      notes: orderedNotes(notes),
      media: assets.map(({ asset }) => ({
        ...asset,
        renditions: asset.renditions.map(({ file, ...item }) => ({
          ...item,
          url: "/product-lab/media/" + file,
        })),
      })),
      models: models.map(({ file, ...item }) => ({
        ...item,
        url: file
          ? (record.slug === "noctis"
              ? "/3d-lab/media/"
              : "/3d-lab/universe/media/") + file
          : null,
      })),
    };
  }
  return {
    collections: async (paging: Page) =>
      page(await repository.collections(paging), paging),
    collection: async (slug: string) =>
      requireResource(await repository.collection(slug), "Collection"),
    collectionFragrances: async (slug: string, paging: Page) => {
      const collection = requireResource(
        await repository.collection(slug),
        "Collection",
      );
      return page(await repository.fragrances(paging, collection.id), paging);
    },
    fragrances: async (paging: Page) =>
      page(await repository.fragrances(paging), paging),
    fragrance: (slug: string) => detail({ slug }),
    fragranceById: (id: string) => detail({ id }),
    variants: async (slug: string) =>
      requireResource(
        await repository.variants(slug),
        "Fragrance",
      ).variants.map(price),
    variant: async (sku: string) =>
      price(requireResource(await repository.variant(sku), "Variant")),
    pricing: async (sku: string) =>
      price(requireResource(await repository.variant(sku), "Variant")).price,
    notes: async (paging: Page) => page(await repository.notes(paging), paging),
    pyramid: async (slug: string) =>
      orderedNotes(
        requireResource(await repository.pyramid(slug), "Fragrance").notes,
      ),
  };
}
