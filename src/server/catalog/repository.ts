import type { PrismaClient, Prisma } from "@/generated/prisma/client";

const listing = {
  id: true,
  slug: true,
  name: true,
  collectionId: true,
  short: true,
  family: true,
  concentration: true,
} satisfies Prisma.FragranceSelect;
const collectionFields = {
  id: true,
  slug: true,
  name: true,
  description: true,
} as const;
const variantFields = {
  sku: true,
  fragranceId: true,
  sizeMl: true,
  edition: true,
  amount: true,
  currency: true,
} as const;
const noteFields = {
  id: true,
  slug: true,
  name: true,
  category: true,
  character: true,
  emotion: true,
  visual: true,
  role: true,
  description: true,
} as const;
export type Page = { offset: number; limit: number };
export type FragranceSelector = { slug: string } | { id: string };

export function catalogRepository(db: PrismaClient) {
  return {
    collections: ({ offset, limit }: Page) =>
      db.collection.findMany({
        select: collectionFields,
        orderBy: { sortOrder: "asc" },
        skip: offset,
        take: limit + 1,
      }),
    collection: (slug: string) =>
      db.collection.findUnique({ where: { slug }, select: collectionFields }),
    fragrances: ({ offset, limit }: Page, collectionId?: string) =>
      db.fragrance.findMany({
        where: { collectionId },
        orderBy: { sortOrder: "asc" },
        skip: offset,
        take: limit + 1,
        select: listing,
      }),
    fragrance: (where: FragranceSelector) =>
      db.fragrance.findUnique({
        relationLoadStrategy: "query",
        where,
        select: {
          ...listing,
          prefix: true,
          tagline: true,
          description: true,
          story: true,
          secondary: true,
          characteristics: true,
          collection: { select: collectionFields },
          variants: {
            where: { active: true },
            orderBy: { sortOrder: "asc" },
            select: variantFields,
          },
          notes: {
            orderBy: [{ layer: "asc" }, { position: "asc" }],
            select: {
              layer: true,
              position: true,
              note: { select: noteFields },
            },
          },
          assets: {
            where: { role: "campaign" },
            orderBy: [{ sortOrder: "asc" }, { assetId: "asc" }],
            select: {
              asset: {
                select: {
                  id: true,
                  alt: true,
                  description: true,
                  renditions: {
                    select: {
                      category: true,
                      width: true,
                      height: true,
                      file: true,
                    },
                    orderBy: { width: "asc" },
                  },
                },
              },
            },
          },
          models: {
            where: { kind: "BOTTLE", sourceId: null },
            orderBy: { id: "asc" },
            select: { id: true, version: true, capacityMl: true, file: true },
          },
        },
      }),
    variants: (slug: string) =>
      db.fragrance.findUnique({
        relationLoadStrategy: "query",
        where: { slug },
        select: {
          variants: {
            where: { active: true },
            select: variantFields,
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
    pyramid: (slug: string) =>
      db.fragrance.findUnique({
        relationLoadStrategy: "query",
        where: { slug },
        select: {
          notes: {
            select: {
              layer: true,
              position: true,
              note: { select: noteFields },
            },
            orderBy: [{ layer: "asc" }, { position: "asc" }],
          },
        },
      }),
    variant: (sku: string) =>
      db.variant.findUnique({
        where: { sku, active: true },
        select: variantFields,
      }),
    notes: ({ offset, limit }: Page) =>
      db.note.findMany({
        select: noteFields,
        orderBy: { sortOrder: "asc" },
        skip: offset,
        take: limit + 1,
      }),
    gallery: () =>
      db.fragrance.findMany({
        relationLoadStrategy: "join",
        orderBy: { sortOrder: "asc" },
        select: {
          ...listing,
          collection: { select: collectionFields },
          variants: {
            where: { active: true },
            orderBy: { sortOrder: "asc" },
            select: variantFields,
          },
          notes: {
            where: { layer: "PRIMARY" },
            orderBy: { position: "asc" },
            select: { note: { select: { name: true } } },
          },
          assets: {
            where: { role: "campaign" },
            select: {
              asset: {
                select: {
                  id: true,
                  alt: true,
                  renditions: {
                    select: { file: true, width: true, category: true },
                  },
                },
              },
            },
          },
        },
      }),
    diagnostics: () =>
      db.$transaction([
        db.collection.count(),
        db.fragrance.count(),
        db.variant.count(),
        db.note.count(),
        db.asset.count(),
        db.model.count({ where: { kind: "BOTTLE" } }),
        db.catalogImport.findFirst({
          orderBy: { importedAt: "desc" },
          select: { verified: true, importedAt: true, revision: true },
        }),
      ]),
  };
}
export type CatalogRepository = ReturnType<typeof catalogRepository>;
