import { createCatalogCache } from "@/server/catalog/catalog-cache";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { createDatabase, connectionUrl } from "@/server/db/connection";
import { catalogRepository } from "@/server/catalog/repository";
import { catalogServices } from "@/server/catalog/services";
import { catalog } from "@/features/products/catalog";
import { snapshot } from "../../prisma/snapshot";

const connection = connectionUrl(process.env.TEST_DATABASE_URL, true);
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(connection.hostname) ||
  connection.pathname !== "/vantere_phase5_test" ||
  connection.searchParams.has("schema")
)
  throw Error(
    "Integration tests require the isolated loopback vantere_phase5_test database.",
  );

const db = createDatabase(connection.toString(), true);
const repository = catalogRepository(db);
const service = catalogServices(repository);
after(() => db.$disconnect());

test("The verified import contains every catalog relation and exact price", async () => {
  const expected = snapshot();
  const importRecord = await db.catalogImport.findUnique({
    where: { checksum: expected.checksum },
  });
  assert.equal(importRecord?.verified, true);
  assert.equal(await db.catalogImport.count(), 1);
  assert.deepEqual(importRecord.counts, expected.counts);
  const stored = await db.variant.findMany({
    orderBy: [{ fragranceId: "asc" }, { sizeMl: "asc" }],
  });
  assert.deepEqual(
    stored.map((row) => [
      row.sku,
      row.sizeMl,
      row.edition,
      row.amount,
      row.currency,
    ]),
    catalog.variants.map((row) => [
      row.sku,
      row.sizeMl,
      row.edition,
      row.price.amount,
      row.price.currency,
    ]),
  );
  const fragrances = await db.fragrance.findMany({
    orderBy: { sortOrder: "asc" },
  });
  assert.deepEqual(
    fragrances.map((row) => [row.id, row.slug, row.name, row.story]),
    catalog.fragrances.map((row) => [row.id, row.slug, row.name, row.story]),
  );
  assert.equal(await db.rendition.count(), 474);
  assert.equal(
    await db.model.count({ where: { kind: "BOTTLE", sourceId: null } }),
    12,
  );
});

test("Gallery join preserves the ordered catalog and photographic references", async () => {
  const products = await repository.gallery();
  assert.deepEqual(
    products.map(({ id, variants }) => ({
      id,
      prices: variants.map(({ amount }) => amount),
    })),
    catalog.fragrances.map(({ id }) => ({
      id,
      prices: catalog.variants
        .filter((variant) => variant.productId === id)
        .map((variant) => variant.price.amount),
    })),
  );
  for (const entry of products) {
    assert.equal(entry.notes.length, 3);
    for (const view of ["front", "angle", "macro", "packaging", "lifestyle"]) {
      const photo = entry.assets.find(({ asset }) =>
        asset.id.endsWith("-" + view),
      );
      assert(photo, entry.slug + " " + view);
      assert.deepEqual(
        photo.asset.renditions.map(({ category }) => category).sort(),
        ["large", "medium", "thumb"],
      );
    }
  }
});

test("Read services preserve identifiers, detailed relations and ordered notes", async () => {
  assert.equal(
    (await service.collections({ limit: 2, offset: 0 })).pagination.nextOffset,
    2,
  );
  const collection = await service.collectionFragrances("les-ombres", {
    limit: 20,
    offset: 0,
  });
  assert.deepEqual(
    collection.data.map((item) => item.name),
    ["NOCTIS", "OBSCURA", "IMPERIUM"],
  );
  const detail = await service.fragrance("noctis");
  assert.equal(detail.id, (await service.fragranceById("vnt-01")).id);
  assert.deepEqual(detail.sizes, [10, 30, 50, 100, 200]);
  assert.equal((await service.pricing("VNT-NOC-100")).amount, 24500);
  assert.deepEqual(
    detail.notes.top.map((item) => item.id),
    catalog.fragrances[0].pyramid.top,
  );
  assert.deepEqual(
    detail.notes.primary.map((item) => item.id),
    catalog.fragrances[0].primaryNotes,
  );
  assert.equal(detail.models[0].url, "/3d-lab/media/noctis-monolith.glb");
  assert(detail.media.length > 5);
  await assert.rejects(service.variant("VNT-NOC-999"), { status: 404 });
  await assert.rejects(service.fragrance("missing"), { status: 404 });
});

test("PostgreSQL rejects duplicate slugs/SKUs, orphan references, invalid size, price, and note ranks", async () => {
  const group = await db.collection.findUniqueOrThrow({
    where: { id: "col-01" },
  });
  const product = await db.fragrance.findUniqueOrThrow({
    where: { id: "vnt-01" },
  });
  const variant = await db.variant.findUniqueOrThrow({
    where: { sku: "VNT-NOC-100" },
  });
  await assert.rejects(
    db.collection.create({
      data: { ...group, id: "col-test", sortOrder: 100, editorial: {} },
    }),
    { code: "P2002" },
  );
  await assert.rejects(
    db.fragrance.create({
      data: {
        ...product,
        id: "vnt-test",
        sortOrder: 100,
        editorial: {},
        characteristics: {},
      },
    }),
    { code: "P2002" },
  );
  await assert.rejects(db.variant.create({ data: variant }), { code: "P2002" });
  await assert.rejects(
    db.variant.create({
      data: { ...variant, sku: "VNT-TST-100", fragranceId: "vnt-missing" },
    }),
    { code: "P2003" },
  );
  await assert.rejects(
    db.variant.update({ where: { sku: variant.sku }, data: { amount: -1 } }),
    /variant_price_nonnegative/,
  );
  await assert.rejects(
    db.variant.update({ where: { sku: variant.sku }, data: { sizeMl: 42 } }),
    /variant_approved_size/,
  );
  await assert.rejects(
    db.fragranceNote.update({
      where: {
        fragranceId_layer_position: {
          fragranceId: product.id,
          layer: "TOP",
          position: 0,
        },
      },
      data: { noteId: "note-missing" },
    }),
    { code: "P2003" },
  );
  await assert.rejects(
    db.fragranceNote.update({
      where: {
        fragranceId_layer_position: {
          fragranceId: product.id,
          layer: "TOP",
          position: 2,
        },
      },
      data: { position: 0 },
    }),
    { code: "P2002" },
  );
});

test("A failed transaction rolls back its earlier update", async () => {
  const sku = "VNT-NOC-100";
  await assert.rejects(
    db.$transaction(async (tx) => {
      await tx.variant.update({ where: { sku }, data: { amount: 1 } });
      await tx.variant.update({ where: { sku }, data: { amount: -1 } });
    }),
  );
  assert.equal((await service.pricing(sku)).amount, 24500);
});

test("Query timing observations for this local PostgreSQL instance", async (context) => {
  for (const [label, load] of Object.entries({
    collections: () => service.collections({ offset: 0, limit: 20 }),
    list: () => service.fragrances({ offset: 0, limit: 20 }),
    variant: () => service.variant("VNT-NOC-100"),
    detail: () => service.fragrance("noctis"),
    gallery: () => repository.gallery(),
  })) {
    const times = [];
    for (let i = 0; i < 7; i++) {
      const start = performance.now();
      await load();
      times.push(performance.now() - start);
    }
    context.diagnostic(
      label + " warm median ms " + times.sort((a, b) => a - b)[3].toFixed(2),
    );
  }
});

test("Catalog cache refreshes changed database values after expiry on a rolled-back fixture", async () => {
  const rollback = new Error("rollback fixture");
  await assert.rejects(
    db.$transaction(async (tx) => {
      let clock = 0;
      const where = { sku: "VNT-NOC-100" };
      const load = () =>
        tx.variant.findUniqueOrThrow({ where, select: { amount: true } });
      const cached = createCatalogCache(load, 60_000, () => clock);
      assert.equal((await cached.read()).value.amount, 24500);
      await tx.variant.update({ where, data: { amount: 25000 } });
      assert.equal((await cached.read()).value.amount, 24500);
      assert.equal((await load()).amount, 25000);
      clock += 60_000;
      assert.equal((await cached.read()).value.amount, 25000);
      throw rollback;
    }),
    (error) => error === rollback,
  );
  assert.equal(
    (await db.variant.findUniqueOrThrow({ where: { sku: "VNT-NOC-100" } }))
      .amount,
    24500,
  );
});
