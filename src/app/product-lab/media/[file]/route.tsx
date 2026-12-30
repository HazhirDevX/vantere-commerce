import { isOwnerPreview } from "@/config/owner-preview";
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
  if (!isOwnerPreview() || !path) return new Response(null, { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(path)), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, max-age=300",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
