import { photographicPreviewEnabled } from "@/server/catalog/photographic-preview";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (!photographicPreviewEnabled()) return new Response(null, { status: 404 });
  const { media } = await import("@/features/cinematic/registry");
  const path = media.get((await params).file);
  if (!path) return new Response(null, { status: 404 });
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
