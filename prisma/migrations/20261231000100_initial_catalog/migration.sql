-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "NoteLayer" AS ENUM ('TOP', 'HEART', 'BASE', 'PRIMARY');

-- CreateEnum
CREATE TYPE "Edition" AS ENUM ('Bottle', 'Travel');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('USD');

-- CreateEnum
CREATE TYPE "ModelKind" AS ENUM ('BOTTLE', 'INGREDIENT', 'GIFT', 'COLLECTION');

-- CreateTable
CREATE TABLE "Collection" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "editorial" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fragrance" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "short" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "family" TEXT NOT NULL,
    "secondary" TEXT NOT NULL,
    "concentration" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "characteristics" JSONB NOT NULL,
    "editorial" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Fragrance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Variant" (
    "sku" TEXT NOT NULL,
    "fragranceId" TEXT NOT NULL,
    "sizeMl" INTEGER NOT NULL,
    "edition" "Edition" NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" "Currency" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Variant_pkey" PRIMARY KEY ("sku")
);

-- CreateTable
CREATE TABLE "Note" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "character" TEXT NOT NULL,
    "emotion" TEXT NOT NULL,
    "visual" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FragranceNote" (
    "fragranceId" TEXT NOT NULL,
    "noteId" TEXT NOT NULL,
    "layer" "NoteLayer" NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "FragranceNote_pkey" PRIMARY KEY ("fragranceId","layer","position")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "ratio" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "visibility" TEXT NOT NULL,
    "metadata" JSONB NOT NULL,
    "sha256" CHAR(64),

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rendition" (
    "assetId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "file" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "bytes" INTEGER NOT NULL,
    "sha256" CHAR(64) NOT NULL,

    CONSTRAINT "Rendition_pkey" PRIMARY KEY ("assetId","category")
);

-- CreateTable
CREATE TABLE "FragranceAsset" (
    "fragranceId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "variantSku" TEXT,

    CONSTRAINT "FragranceAsset_pkey" PRIMARY KEY ("fragranceId","assetId","role")
);

-- CreateTable
CREATE TABLE "CollectionAsset" (
    "collectionId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "CollectionAsset_pkey" PRIMARY KEY ("collectionId","assetId","role")
);

-- CreateTable
CREATE TABLE "Model" (
    "id" TEXT NOT NULL,
    "fragranceId" TEXT,
    "collectionId" TEXT,
    "kind" "ModelKind" NOT NULL,
    "version" INTEGER NOT NULL,
    "capacityMl" INTEGER,
    "units" TEXT NOT NULL,
    "file" TEXT,
    "sha256" CHAR(64),
    "sourceId" TEXT,
    "metadata" JSONB NOT NULL,

    CONSTRAINT "Model_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Material" (
    "modelId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "metadata" JSONB NOT NULL,

    CONSTRAINT "Material_pkey" PRIMARY KEY ("modelId","id")
);

-- CreateTable
CREATE TABLE "ModelNote" (
    "modelId" TEXT NOT NULL,
    "noteId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "ModelNote_pkey" PRIMARY KEY ("modelId","noteId")
);

-- CreateTable
CREATE TABLE "CatalogImport" (
    "checksum" CHAR(64) NOT NULL,
    "revision" TEXT NOT NULL,
    "importedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "counts" JSONB NOT NULL,
    "verified" BOOLEAN NOT NULL,

    CONSTRAINT "CatalogImport_pkey" PRIMARY KEY ("checksum")
);

-- CreateIndex
CREATE UNIQUE INDEX "Collection_slug_key" ON "Collection"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Collection_sortOrder_key" ON "Collection"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Fragrance_slug_key" ON "Fragrance"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Fragrance_collectionId_sortOrder_key" ON "Fragrance"("collectionId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Fragrance_id_collectionId_key" ON "Fragrance"("id", "collectionId");

-- CreateIndex
CREATE UNIQUE INDEX "Variant_fragranceId_sizeMl_key" ON "Variant"("fragranceId", "sizeMl");

-- CreateIndex
CREATE UNIQUE INDEX "Variant_fragranceId_sortOrder_key" ON "Variant"("fragranceId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Variant_sku_fragranceId_key" ON "Variant"("sku", "fragranceId");

-- CreateIndex
CREATE UNIQUE INDEX "Note_slug_key" ON "Note"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Note_sortOrder_key" ON "Note"("sortOrder");

-- CreateIndex
CREATE INDEX "FragranceNote_noteId_idx" ON "FragranceNote"("noteId");

-- CreateIndex
CREATE UNIQUE INDEX "FragranceNote_fragranceId_layer_noteId_key" ON "FragranceNote"("fragranceId", "layer", "noteId");

-- CreateIndex
CREATE UNIQUE INDEX "Rendition_file_key" ON "Rendition"("file");

-- CreateIndex
CREATE INDEX "FragranceAsset_assetId_idx" ON "FragranceAsset"("assetId");

-- CreateIndex
CREATE INDEX "FragranceAsset_variantSku_fragranceId_idx" ON "FragranceAsset"("variantSku", "fragranceId");

-- CreateIndex
CREATE INDEX "CollectionAsset_assetId_idx" ON "CollectionAsset"("assetId");

-- CreateIndex
CREATE INDEX "Model_fragranceId_kind_idx" ON "Model"("fragranceId", "kind");

-- CreateIndex
CREATE INDEX "Model_collectionId_idx" ON "Model"("collectionId");

-- CreateIndex
CREATE INDEX "Model_sourceId_idx" ON "Model"("sourceId");

-- CreateIndex
CREATE INDEX "ModelNote_noteId_idx" ON "ModelNote"("noteId");

-- CreateIndex
CREATE UNIQUE INDEX "ModelNote_modelId_position_key" ON "ModelNote"("modelId", "position");

-- AddForeignKey
ALTER TABLE "Fragrance" ADD CONSTRAINT "Fragrance_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Variant" ADD CONSTRAINT "Variant_fragranceId_fkey" FOREIGN KEY ("fragranceId") REFERENCES "Fragrance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FragranceNote" ADD CONSTRAINT "FragranceNote_fragranceId_fkey" FOREIGN KEY ("fragranceId") REFERENCES "Fragrance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FragranceNote" ADD CONSTRAINT "FragranceNote_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rendition" ADD CONSTRAINT "Rendition_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FragranceAsset" ADD CONSTRAINT "FragranceAsset_fragranceId_fkey" FOREIGN KEY ("fragranceId") REFERENCES "Fragrance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FragranceAsset" ADD CONSTRAINT "FragranceAsset_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FragranceAsset" ADD CONSTRAINT "FragranceAsset_variantSku_fragranceId_fkey" FOREIGN KEY ("variantSku", "fragranceId") REFERENCES "Variant"("sku", "fragranceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionAsset" ADD CONSTRAINT "CollectionAsset_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionAsset" ADD CONSTRAINT "CollectionAsset_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_fragranceId_fkey" FOREIGN KEY ("fragranceId") REFERENCES "Fragrance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Model" ADD CONSTRAINT "Model_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Model"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Material" ADD CONSTRAINT "Material_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "Model"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelNote" ADD CONSTRAINT "ModelNote_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "Model"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelNote" ADD CONSTRAINT "ModelNote_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- PostgreSQL checks complement Prisma field types.
ALTER TABLE "Variant" ADD CONSTRAINT "variant_approved_size" CHECK ("sizeMl" IN (10, 30, 50, 100, 200)),
  ADD CONSTRAINT "variant_price_nonnegative" CHECK ("amount" >= 0),
  ADD CONSTRAINT "variant_edition_matches_size" CHECK (("sizeMl" = 10) = ("edition" = 'Travel')),
  ADD CONSTRAINT "variant_sku_format" CHECK ("sku" ~ '^VNT-[A-Z0-9]+-[0-9]{3}$');
ALTER TABLE "FragranceNote" ADD CONSTRAINT "fragrance_note_position" CHECK ("position" BETWEEN 0 AND 2);
CREATE UNIQUE INDEX "pyramid_note_once" ON "FragranceNote" ("fragranceId", "noteId") WHERE "layer" <> 'PRIMARY';
ALTER TABLE "Asset" ADD CONSTRAINT "asset_dimensions" CHECK (("width" IS NULL AND "height" IS NULL) OR ("width" IS NOT NULL AND "height" IS NOT NULL AND "width" > 0 AND "height" > 0)),
  ADD CONSTRAINT "asset_visibility" CHECK ("visibility" IN ('REVIEW', 'PLANNED'));
ALTER TABLE "Rendition" ADD CONSTRAINT "rendition_dimensions" CHECK ("width" > 0 AND "height" > 0 AND "bytes" > 0),
  ADD CONSTRAINT "rendition_category" CHECK ("category" IN ('thumb', 'medium', 'large')),
  ADD CONSTRAINT "rendition_reference" CHECK ("file" ~ '^[a-z0-9-]+[.]webp$' AND "format" = 'webp' AND "sha256" ~ '^[0-9a-f]{64}$');
ALTER TABLE "Model" ADD CONSTRAINT "model_owner" CHECK (
  ("kind" = 'COLLECTION' AND "collectionId" IS NOT NULL AND "fragranceId" IS NULL AND "file" IS NULL AND "sha256" IS NULL)
  OR ("kind" <> 'COLLECTION' AND "fragranceId" IS NOT NULL AND "collectionId" IS NULL AND "file" IS NOT NULL AND "sha256" IS NOT NULL AND "sha256" ~ '^[0-9a-f]{64}$')),
  ADD CONSTRAINT "model_bottle_capacity" CHECK (("kind" = 'BOTTLE' AND "capacityMl" IS NOT NULL AND "capacityMl" > 0) OR ("kind" <> 'BOTTLE' AND "capacityMl" IS NULL));
ALTER TABLE "ModelNote" ADD CONSTRAINT "model_note_position" CHECK ("position" BETWEEN 0 AND 2);
ALTER TABLE "Collection" ADD CONSTRAINT "collection_slug_format" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
ALTER TABLE "Fragrance" ADD CONSTRAINT "fragrance_slug_format" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
ALTER TABLE "Note" ADD CONSTRAINT "note_slug_format" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

