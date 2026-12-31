import "dotenv/config";
import { execFileSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";
import { createDatabase } from "@/server/db/connection";
import type { Prisma } from "@/generated/prisma/client";
import { snapshot } from "./snapshot";

type Snapshot = ReturnType<typeof snapshot>;
export async function verify(db: Prisma.TransactionClient, expected: Snapshot) {
  const actual = {
    collection: await db.collection.findMany(),
    note: await db.note.findMany(),
    fragrance: await db.fragrance.findMany(),
    variant: await db.variant.findMany(),
    fragranceNote: await db.fragranceNote.findMany(),
    asset: await db.asset.findMany(),
    rendition: await db.rendition.findMany(),
    fragranceAsset: await db.fragranceAsset.findMany(),
    collectionAsset: await db.collectionAsset.findMany(),
    model: await db.model.findMany(),
    material: await db.material.findMany(),
    modelNote: await db.modelNote.findMany(),
  };
  const mismatches: string[] = [];
  for (const key of Object.keys(expected.rows) as (keyof typeof actual)[]) {
    const found = actual[key];
    const wanted = expected.rows[key];
    if (wanted.length !== found.length)
      mismatches.push(
        key + ": expected " + wanted.length + ", found " + found.length,
      );
    wanted.forEach((row, index) => {
      if (
        !found.some((value) =>
          Object.entries(row).every(([field, wantedValue]) =>
            isDeepStrictEqual(Reflect.get(value, field), wantedValue),
          ),
        )
      )
        mismatches.push(key + " row " + index + ": missing or different");
    });
  }
  return {
    status: mismatches.length ? "FAIL" : "PASS",
    checksum: expected.checksum,
    counts: expected.counts,
    mismatches,
  };
}

async function main() {
  const operation = process.argv[2];
  const expected = snapshot();
  if (operation === "dry-run") {
    console.log(
      JSON.stringify(
        { checksum: expected.checksum, counts: expected.counts },
        null,
        2,
      ),
    );
    return;
  }
  if (operation !== "seed" && operation !== "verify")
    throw Error("Use seed, dry-run or verify.");
  const db = createDatabase(process.env.DIRECT_URL, true);
  try {
    const report = await db.$transaction(
      async (tx) => {
        if (operation === "seed") {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(587439025)`;
          const previous = await tx.catalogImport.findFirst();
          if (!previous) {
            if (await tx.collection.count())
              throw Error("Initial import requires an empty catalog.");
            const { rows } = expected;
            await tx.collection.createMany({ data: rows.collection });
            await tx.note.createMany({ data: rows.note });
            await tx.fragrance.createMany({ data: rows.fragrance });
            await tx.variant.createMany({ data: rows.variant });
            await tx.fragranceNote.createMany({ data: rows.fragranceNote });
            await tx.asset.createMany({ data: rows.asset });
            await tx.rendition.createMany({ data: rows.rendition });
            await tx.fragranceAsset.createMany({ data: rows.fragranceAsset });
            await tx.collectionAsset.createMany({ data: rows.collectionAsset });
            await tx.model.createMany({
              data: rows.model.filter((model) => !model.sourceId),
            });
            await tx.model.createMany({
              data: rows.model.filter((model) => model.sourceId),
            });
            await tx.material.createMany({ data: rows.material });
            await tx.modelNote.createMany({ data: rows.modelNote });
            const verified = await verify(tx, expected);
            if (verified.status !== "PASS")
              throw Error(JSON.stringify(verified));
            await tx.catalogImport.create({
              data: {
                checksum: expected.checksum,
                revision: execFileSync("git", ["rev-parse", "HEAD"], {
                  encoding: "utf8",
                }).trim(),
                counts: expected.counts,
                verified: true,
              },
            });
            return verified;
          }
        }
        const checked = await verify(tx, expected);
        const active = await tx.catalogImport.findUnique({
          where: { checksum: expected.checksum },
        });
        if (!active?.verified) {
          checked.status = "FAIL";
          checked.mismatches.push(
            "Missing verified import record for this snapshot.",
          );
        }
        return checked;
      },
      {
        timeout: 45000,
        isolationLevel:
          operation === "verify" ? "RepeatableRead" : "ReadCommitted",
      },
    );
    console.log(JSON.stringify(report, null, 2));
    if (report.status !== "PASS") process.exitCode = 1;
  } finally {
    await db.$disconnect();
  }
}
void main().catch((error: unknown) => {
  if (
    error instanceof Error &&
    /^(?:Invalid catalog|Catalog checksum|Missing rendition|Missing collection|Unknown collection|Incomplete note|Initial import|Database connection configuration|\{"status":"FAIL"|Use seed)/.test(
      error.message,
    )
  )
    console.error(error.message);
  else
    console.error(
      "Catalog operation failed. Check database connectivity, privileges and migration status.",
    );
  process.exitCode = 1;
});
