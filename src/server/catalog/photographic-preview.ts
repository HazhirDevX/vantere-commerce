export function photographicPreviewEnabled(
  env: Record<string, string | undefined> = process.env,
) {
  return (
    env.VERCEL_ENV === "preview" &&
    (env.VERCEL_GIT_COMMIT_REF === "phase-5-backend-owner-preview" ||
      (env.VERCEL_GIT_COMMIT_REF === "phase-5-hosted-static-control" &&
        env.CATALOG_SOURCE === "static"))
  );
}
