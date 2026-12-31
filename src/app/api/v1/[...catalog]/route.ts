import { catalogResponse } from "@/server/catalog/http";
import { privateCatalogEnabled } from "@/server/catalog/configuration";
import { catalogRepository } from "@/server/catalog/repository";
import { catalogServices } from "@/server/catalog/services";

export const runtime = "nodejs";
async function route(
  request: Request,
  context: { params: Promise<{ catalog: string[] }> },
) {
  const response = await catalogResponse(
    request,
    (await context.params).catalog,
    {
      enabled: privateCatalogEnabled(),
      getServices: async () => {
        const { database } = await import("@/server/db/client");
        return catalogServices(catalogRepository(database()));
      },
    },
  );
  return request.method === "HEAD" ? new Response(null, response) : response;
}

export const GET = route;
export const HEAD = route;
export const POST = route;
export const PUT = route;
export const PATCH = route;
export const DELETE = route;
export const OPTIONS = route;
