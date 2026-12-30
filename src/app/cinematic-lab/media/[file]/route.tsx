import { isOwnerPreview } from "@/config/owner-preview";
import { readFile } from "node:fs/promises";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (!isOwnerPreview()) return new Response(null, { status: 404 });
  const { media } = await import("@/features/cinematic/registry");
  const path = media.get((await params).file);
  if (!path) return new Response(null, { status: 404 });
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
