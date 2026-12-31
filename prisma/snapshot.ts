import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { catalog } from "@/features/products/catalog";
import { validateCatalog } from "@/features/products/validate";
import { allPhotography } from "@/features/products/data/all-photography";
import { campaigns } from "@/features/cinematic/campaigns";
import { media, validateScenes } from "@/features/cinematic/registry";
import { scenes } from "@/features/cinematic/scenes";
import { transitions } from "@/features/cinematic/transitions";
import {
  environments,
  modelManifest,
  sceneManifest,
  runtimeScenes,
} from "@/features/universe/data";
import type { Prisma, NoteLayer, ModelKind } from "@/generated/prisma/client";

const sha = (bytes: Uint8Array | string) =>
  createHash("sha256").update(bytes).digest("hex");
const json = (data: object): Prisma.InputJsonObject =>
  JSON.parse(JSON.stringify(data)) as Prisma.InputJsonObject;
const categories = ["thumb", "medium", "large"] as const;
const layers = { top: "TOP", heart: "HEART", base: "BASE" } as const;

function hashFile(path: string, expectedBytes?: number, expectedHash?: string) {
  if (
    !/^docs\/(?:[a-z0-9._-]+\/)*[a-z0-9._-]+$/i.test(path) ||
    path.split("/").some((segment) => segment === "." || segment === "..")
  )
    throw Error("Invalid catalog file reference");
  const file = readFileSync(path);
  const hash = sha(file);
  if (
    (expectedBytes !== undefined && file.length !== expectedBytes) ||
    (expectedHash !== undefined && hash !== expectedHash)
  )
    throw Error("Catalog checksum or byte count differs: " + path);
  return hash;
}

export function snapshot() {
  validateCatalog(catalog);
  validateScenes();
  const collection = catalog.collections.map(
    ({ id, slug, name, description, ...rest }, sortOrder) => ({
      id,
      slug,
      name,
      description,
      sortOrder,
      editorial: json(rest),
    }),
  );
  const fragrance = catalog.fragrances.map(
    (
      {
        primaryNotes,
        pyramid,
        characteristics,
        seasons,
        occasions,
        personality,
        environment,
        priceRange,
        searchKeywords,
        seo,
        altGuidance,
        palette,
        visual,
        lighting,
        photography,
        bottle,
        packaging,
        impressions,
        ...fields
      },
      sortOrder,
    ) => {
      if (
        primaryNotes.length !== 3 ||
        Object.values(pyramid).flat().length !== 9
      )
        throw Error("Incomplete note pyramid: " + fields.id);
      return {
        ...fields,
        sortOrder,
        characteristics: json(characteristics),
        editorial: json({
          seasons,
          occasions,
          personality,
          environment,
          priceRange,
          searchKeywords,
          seo,
          altGuidance,
          palette,
          visual,
          lighting,
          photography,
          bottle,
          packaging,
          impressions,
        }),
      };
    },
  );
  const note = catalog.notes.map((entry, sortOrder) => ({
    ...entry,
    sortOrder,
  }));
  const variant = catalog.variants.map(({ price, productId, ...entry }) => ({
    ...entry,
    fragranceId: productId,
    amount: price.amount,
    currency: price.currency,
    active: true,
    sortOrder: catalog.sizes.findIndex((size) => size.sizeMl === entry.sizeMl),
  }));
  const fragranceNote = catalog.fragrances.flatMap(
    ({ id, pyramid, primaryNotes }) => {
      const ordered: [NoteLayer, readonly string[]][] = [
        ...Object.entries(layers).map(
          ([key, value]): [NoteLayer, readonly string[]] => [
            value,
            pyramid[key as keyof typeof layers],
          ],
        ),
        ["PRIMARY", primaryNotes],
      ];
      return ordered.flatMap(([layer, ids]) =>
        ids.map((noteId, position) => ({
          fragranceId: id,
          noteId,
          layer,
          position,
        })),
      );
    },
  );

  const asset: Prisma.AssetCreateManyInput[] = [];
  const rendition: Prisma.RenditionCreateManyInput[] = [];
  const fragranceAsset: Prisma.FragranceAssetCreateManyInput[] = [];
  const collectionAsset: Prisma.CollectionAssetCreateManyInput[] = [];
  function addRenditions(
    assetId: string,
    renditions: readonly {
      file: string;
      width: number;
      height: number;
      bytes: number;
    }[],
  ) {
    renditions.forEach((r, index) => {
      const path = media.get(r.file);
      if (!path || !categories[index])
        throw Error("Missing rendition: " + r.file);
      rendition.push({
        ...r,
        assetId,
        category: categories[index],
        format: "webp",
        sha256: hashFile(path, r.bytes),
      });
    });
    return rendition.at(-1)!.sha256;
  }
  for (const entry of allPhotography) {
    const {
      id,
      role,
      alt,
      description,
      ratio,
      nativeWidth,
      nativeHeight,
      renditions,
      productIds,
      productId,
      collectionId,
      order,
      path,
      ...rest
    } = entry;
    const sha256 = addRenditions(id, renditions);
    asset.push({
      id,
      role,
      alt,
      description,
      ratio,
      width: nativeWidth,
      height: nativeHeight,
      version: 1,
      visibility: "REVIEW",
      sha256,
      metadata: json({ ...rest, source: path }),
    });
    for (const fragranceId of new Set(
      [...productIds, productId].filter((key) =>
        fragrance.some((product) => product.id === key),
      ),
    ))
      fragranceAsset.push({
        fragranceId,
        assetId: id,
        role,
        sortOrder: order,
        variantSku: null,
      });
    collectionAsset.push({ collectionId, assetId: id, role, sortOrder: order });
  }
  for (const [sortOrder, entry] of campaigns.entries()) {
    const { id, alt, usage, sizes, native, ...rest } = entry;
    const sha256 = addRenditions(id, sizes);
    const appearances = scenes.filter((scene) =>
      [
        scene.primary,
        scene.desktop,
        scene.mobile,
        scene.fallback,
        ...scene.support,
      ].includes(id),
    );
    asset.push({
      id,
      alt,
      description: usage,
      role: "cinematic",
      width: native[0],
      height: native[1],
      ratio: null,
      version: 1,
      visibility: "REVIEW",
      sha256,
      metadata: json({
        ...rest,
        scenes: appearances,
        transitions: transitions.filter((item) => item.frames.includes(id)),
      }),
    });
    for (const collectionId of new Set(
      appearances.flatMap((scene) =>
        scene.collectionId ? [scene.collectionId] : [],
      ),
    ))
      collectionAsset.push({
        collectionId,
        assetId: id,
        role: "cinematic",
        sortOrder,
      });
    for (const fragranceId of new Set(
      appearances.flatMap((scene) =>
        scene.productId ? [scene.productId] : [],
      ),
    ))
      fragranceAsset.push({
        fragranceId,
        assetId: id,
        role: "cinematic",
        sortOrder,
        variantSku: null,
      });
  }
  for (const [sortOrder, entry] of catalog.assets
    .filter((entry) => !allPhotography.some((photo) => photo.id === entry.id))
    .entries()) {
    const {
      id,
      role,
      view,
      alt,
      usage,
      width,
      height,
      path,
      bytes,
      productId,
      collectionId,
      ...rest
    } = entry;
    asset.push({
      id,
      role,
      alt,
      description: usage,
      width,
      height,
      ratio: null,
      version: 1,
      visibility: path ? "REVIEW" : "PLANNED",
      sha256: path ? hashFile(path, bytes) : null,
      metadata: json({ ...rest, view, path, bytes }),
    });
    fragranceAsset.push({
      fragranceId: productId,
      assetId: id,
      role,
      sortOrder,
      variantSku: null,
    });
    collectionAsset.push({ collectionId, assetId: id, role, sortOrder });
  }

  const model: Prisma.ModelCreateManyInput[] = [];
  const material: Prisma.MaterialCreateManyInput[] = [];
  const modelNote: Prisma.ModelNoteCreateManyInput[] = [];
  for (const entry of modelManifest) {
    const {
      slug,
      id: fragranceId,
      capacityMl,
      file,
      sha256,
      bytes,
      ...metadata
    } = entry;
    const id = slug + "-monolith";
    const path =
      slug === "noctis"
        ? "docs/3d/assets/" + file
        : "docs/3d/universe/models/" + file;
    model.push({
      id,
      fragranceId,
      collectionId: null,
      kind: "BOTTLE",
      capacityMl,
      version: 1,
      units: "m",
      file,
      sha256: hashFile(path, bytes, sha256),
      sourceId: null,
      metadata: json({ ...metadata, bytes, path }),
    });
    const paths =
      slug === "noctis"
        ? [
            "docs/3d/assets/noctis-transfer.svg",
            "docs/3d/assets/cap-directional-normal.png",
          ]
        : [
            "docs/3d/universe/textures/" + slug + "-foil.svg",
            "docs/3d/universe/textures/" + slug + "-normal.png",
          ];
    for (const [index, path] of paths.entries()) {
      const role = index === 0 ? "foil" : "normal";
      material.push({
        modelId: id,
        id: role,
        role,
        version: 1,
        metadata: json({ path, sha256: hashFile(path) }),
      });
    }
  }
  for (const entry of sceneManifest) {
    const { slug: id, filename: file, sha256, bytes, ...metadata } = entry;
    const kind: ModelKind =
      id === "noctis-presentation" ? "GIFT" : "INGREDIENT";
    const path = "docs/3d/universe/models/" + file;
    model.push({
      id,
      fragranceId: "vnt-01",
      collectionId: null,
      kind,
      capacityMl: null,
      version: 1,
      units: "m",
      file,
      sha256: hashFile(path, bytes, sha256),
      sourceId: null,
      metadata: json({ ...metadata, bytes, path }),
    });
    metadata.noteIds?.forEach((noteId, position) =>
      modelNote.push({ modelId: id, noteId, position }),
    );
    if (kind === "GIFT")
      for (const role of ["foil", "card"]) {
        const path = "docs/3d/universe/textures/gift-" + role + ".svg";
        material.push({
          modelId: id,
          id: role,
          role,
          version: 1,
          metadata: json({ path, sha256: hashFile(path) }),
        });
      }
  }
  for (const {
    slug: sourceId,
    filename: file,
    sha256,
    bytes,
    ...metadata
  } of runtimeScenes) {
    const path = "docs/3d/universe/runtime/" + file;
    model.push({
      id: "optimized-" + sourceId,
      fragranceId: "vnt-01",
      collectionId: null,
      kind: sourceId === "noctis-presentation" ? "GIFT" : "INGREDIENT",
      capacityMl: null,
      version: 1,
      units: "m",
      file,
      sha256: hashFile(path, bytes, sha256),
      sourceId,
      metadata: json({ ...metadata, bytes, path }),
    });
  }
  for (const entry of environments) {
    const owner = collection.find(({ slug }) => slug === entry.id);
    if (!owner) throw Error("Unknown collection environment: " + entry.id);
    model.push({
      id: entry.id,
      fragranceId: null,
      collectionId: owner.id,
      kind: "COLLECTION",
      capacityMl: null,
      version: 1,
      units: "m",
      file: null,
      sha256: null,
      sourceId: null,
      metadata: json(entry),
    });
  }
  const rows = {
    collection,
    note,
    fragrance,
    variant,
    fragranceNote,
    asset,
    rendition,
    fragranceAsset,
    collectionAsset,
    model,
    material,
    modelNote,
  };
  return {
    rows,
    checksum: sha(JSON.stringify(rows)),
    counts: {
      ...Object.fromEntries(
        Object.entries(rows).map(([table, entries]) => [table, entries.length]),
      ),
      photographs: allPhotography.length + campaigns.length,
      responsiveWebps: rendition.length,
      originalBottles: modelManifest.length,
      cinematicTransitions: transitions.length,
    },
  };
}
