import { createServer } from "node:net";
import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogResponse } from "@/server/catalog/http";
import { privateCatalogEnabled } from "@/server/catalog/configuration";
import { catalogServices } from "@/server/catalog/services";
import { catalogRepository } from "@/server/catalog/repository";
import { connectionUrl, createDatabase } from "@/server/db/connection";

const unreachable = "postgresql://isolated@127.0.0.1:1/vantere_phase5_test";

test("Private feature gate excludes Vercel production and unrelated preview branches", () => {
  assert(!privateCatalogEnabled({ NODE_ENV: "production" }));
  assert(
    !privateCatalogEnabled({
      NODE_ENV: "development",
      VERCEL_ENV: "production",
    }),
  );
  assert(
    !privateCatalogEnabled({
      VERCEL_ENV: "preview",
      VANTERE_PROTECTED_PREVIEW: "1",
    }),
  );
  assert(
    privateCatalogEnabled({
      VERCEL_ENV: "preview",
      VANTERE_PROTECTED_PREVIEW: "1",
      VERCEL_GIT_COMMIT_REF: "phase-5-backend-owner-preview",
    }),
  );
});

test("Disabled, unknown, malformed and write requests never start a database operation", async () => {
  for (const [path, query, method, enabled, status] of [
    [["collections"], "", "GET", false, 404],
    [["private"], "", "GET", true, 404],
    [["fragrances", "NOCTIS"], "", "GET", true, 400],
    [["variants", "invalid"], "", "GET", true, 400],
    [["collections"], "?limit=51", "GET", true, 400],
    [["collections"], "?limit=1&limit=2", "GET", true, 400],
    [["notes"], "?unknown=value", "GET", true, 400],
    [["fragrances", "noctis"], "?offset=1", "GET", true, 400],
    [["fragrances"], "", "POST", true, 405],
  ] as const) {
    const result = await catalogResponse(
      new Request("http://localhost/" + query, { method }),
      [...path],
      {
        enabled,
        getServices: async () => assert.fail("Database must not be accessed"),
      },
    );
    assert.equal(result.status, status);
    assert.equal(result.headers.get("cache-control"), "private, no-store");
    assert.equal(typeof (await result.json()).error.message, "string");
  }
});

test("Invalid configuration and unreachable PostgreSQL yield sanitized service errors", async () => {
  assert.throws(() =>
    connectionUrl("postgresql://test@example.invalid/vantere?sslmode=disable"),
  );
  for (const value of [undefined, unreachable]) {
    const clients: ReturnType<typeof createDatabase>[] = [];
    try {
      const result = await catalogResponse(
        new Request("http://localhost/api/v1/collections"),
        ["collections"],
        {
          enabled: true,
          getServices: async () => {
            const db = createDatabase(value);
            clients.push(db);
            return catalogServices(catalogRepository(db));
          },
        },
      );
      assert.equal(result.status, 503);
      assert.deepEqual(await result.json(), {
        error: {
          code: "CATALOG_UNAVAILABLE",
          message: "Catalog service is temporarily unavailable.",
        },
      });
    } finally {
      await Promise.all(clients.map((client) => client.$disconnect()));
    }
  }
});

test("A stalled PostgreSQL connection returns a safe 503", async () => {
  const endpoint = createServer((socket) => {
    socket.setTimeout(10000, () => socket.destroy());
  });
  await new Promise<void>((resolve) =>
    endpoint.listen(0, "127.0.0.1", resolve),
  );
  const address = endpoint.address();
  assert(address && typeof address !== "string");
  const db = createDatabase(
    "postgresql://isolated@127.0.0.1:" + address.port + "/vantere_phase5_test",
  );
  try {
    const response = await catalogResponse(
      new Request("http://localhost/api/v1/collections"),
      ["collections"],
      {
        enabled: true,
        getServices: async () => catalogServices(catalogRepository(db)),
      },
    );
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      error: {
        code: "CATALOG_UNAVAILABLE",
        message: "Catalog service is temporarily unavailable.",
      },
    });
  } finally {
    await db.$disconnect();
    endpoint.close();
  }
});
