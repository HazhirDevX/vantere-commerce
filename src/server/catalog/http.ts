import { z } from "zod";
import { CatalogError, catalogServices } from "./services";

const slug = z
  .string()
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const sku = z
  .string()
  .max(32)
  .regex(/^VNT-[A-Z0-9]+-[0-9]{3}$/);
const paging = z
  .object({
    offset: z
      .string()
      .regex(/^\d{1,4}$/)
      .transform(Number)
      .pipe(z.number().max(1000))
      .default(0),
    limit: z
      .string()
      .regex(/^\d{1,2}$/)
      .transform(Number)
      .pipe(z.number().min(1).max(50))
      .default(20),
  })
  .strict();
type Services = ReturnType<typeof catalogServices>;
const queryKeys = new Set(["limit", "offset"]);

function invalid() {
  return new CatalogError(
    400,
    "INVALID_REQUEST",
    "Check the catalog request parameters.",
  );
}
function unavailable() {
  return new CatalogError(404, "NOT_FOUND", "Catalog resource was not found.");
}
function validate<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
): z.output<Schema> {
  const result = schema.safeParse(input);
  if (!result.success) throw invalid();
  return result.data;
}

const endpoints = [
  {
    path: ["collections"],
    list: true,
    run: (service: Services, _: string, page: z.output<typeof paging>) =>
      service.collections(page),
  },
  {
    path: ["collections", ":slug"],
    run: (service: Services, value: string) => service.collection(value),
  },
  {
    path: ["collections", ":slug", "fragrances"],
    list: true,
    run: (service: Services, value: string, page: z.output<typeof paging>) =>
      service.collectionFragrances(value, page),
  },
  {
    path: ["fragrances"],
    list: true,
    run: (service: Services, _: string, page: z.output<typeof paging>) =>
      service.fragrances(page),
  },
  {
    path: ["fragrances", ":slug"],
    run: (service: Services, value: string) => service.fragrance(value),
  },
  {
    path: ["fragrances", ":slug", "variants"],
    run: (service: Services, value: string) => service.variants(value),
  },
  {
    path: ["fragrances", ":slug", "notes"],
    run: (service: Services, value: string) => service.pyramid(value),
  },
  {
    path: ["variants", ":sku"],
    run: (service: Services, value: string) => service.variant(value),
  },
  {
    path: ["notes"],
    list: true,
    run: (service: Services, _: string, page: z.output<typeof paging>) =>
      service.notes(page),
  },
];
const noStore = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function catalogResponse(
  request: Request,
  path: string[],
  options: {
    enabled: boolean;
    getServices: () => Promise<Services>;
  },
) {
  try {
    if (!options.enabled) throw unavailable();
    const match = endpoints.find(
      (endpoint) =>
        endpoint.path.length === path.length &&
        endpoint.path.every(
          (segment, index) =>
            segment.startsWith(":") || segment === path[index],
        ),
    );
    if (!match) throw unavailable();
    if (!["GET", "HEAD"].includes(request.method))
      return Response.json(
        {
          error: {
            code: "METHOD_NOT_ALLOWED",
            message: "This catalog is read-only.",
          },
        },
        { status: 405, headers: { ...noStore, Allow: "GET, HEAD" } },
      );
    const query = new URL(request.url).searchParams;
    if (
      [...query.keys()].some(
        (key) =>
          !match.list || !queryKeys.has(key) || query.getAll(key).length !== 1,
      )
    )
      throw invalid();
    const page = validate(paging, Object.fromEntries(query));
    const key =
      match.path[1] === ":sku"
        ? validate(sku, path[1])
        : match.path[1] === ":slug"
          ? validate(slug, path[1])
          : "";
    const data = await match.run(await options.getServices(), key, page);
    return Response.json(match.list ? data : { data }, { headers: noStore });
  } catch (error) {
    const safe = databaseFailure(error);
    return Response.json(
      { error: { code: safe.code, message: safe.message } },
      { status: safe.status, headers: noStore },
    );
  }
}

function databaseFailure(error: unknown): CatalogError {
  if (error instanceof CatalogError) return error;
  const code =
    error && typeof error === "object" ? Reflect.get(error, "code") : undefined;
  if (
    [
      "P1000",
      "P1001",
      "P1002",
      "P1008",
      "P1017",
      "P2024",
      "P2028",
      "ECONNREFUSED",
      "ETIMEDOUT",
      "57P01",
    ].includes(code) ||
    (error instanceof Error &&
      [
        "Database connection configuration is missing or invalid.",
        "Connection terminated due to connection timeout",
        "timeout exceeded when trying to connect",
      ].includes(error.message))
  )
    return new CatalogError(
      503,
      "CATALOG_UNAVAILABLE",
      "Catalog service is temporarily unavailable.",
    );
  return new CatalogError(
    500,
    "SERVER_ERROR",
    "The catalog request could not be completed.",
  );
}
