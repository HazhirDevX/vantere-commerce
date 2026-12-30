export function isOwnerPreview() {
  return (
    process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "phase-3.9-owner-preview"
  );
}
