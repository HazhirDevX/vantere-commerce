export const privateCatalogEnabled = (
  env: Record<string, string | undefined> = process.env,
) =>
  env.VERCEL_ENV === "preview"
    ? env.VANTERE_PROTECTED_PREVIEW === "1" &&
      env.VERCEL_GIT_COMMIT_REF === "phase-5-backend-owner-preview"
    : env.NODE_ENV === "development" && !env.VERCEL_ENV;

export function catalogSource(
  env: Record<string, string | undefined> = process.env,
) {
  if (!env.CATALOG_SOURCE || env.CATALOG_SOURCE === "static") return "static";
  if (env.CATALOG_SOURCE === "database") return "database";
  throw Error("Unsupported catalog source.");
}
