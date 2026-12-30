import { join } from "node:path";
import { allPhotography } from "@/features/products/data/all-photography";
import { readFile } from "node:fs/promises";
const paths = new Map(
  allPhotography.flatMap((p) =>
    p.renditions.map(
      (r) => [r.file, p.path.slice(0, -p.file.length) + r.file] as const,
    ),
  ),
);
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const path = paths.get((await params).file);
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !==
      "phase-4.2-experience-owner-preview" ||
    !path
  )
    return new Response(null, { status: 404 });
  try {
    return new Response(
      new Uint8Array(
        await readFile(/* turbopackIgnore: true */ join(process.cwd(), path)),
      ),
      {
        headers: {
          "Content-Type": "image/webp",
          "X-Robots-Tag": "noindex, nofollow",
          "Cache-Control": "private, max-age=300",
        },
      },
    );
  } catch {
    return new Response(null, { status: 404 });
  }
}
