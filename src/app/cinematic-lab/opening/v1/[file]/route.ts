import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { openingPortraits } from "@/features/cinematic/opening-delivery";
import { photographicPreviewEnabled } from "@/server/catalog/photographic-preview";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return photographicPreviewEnabled()
    ? openingPortraits.map(({ file }) => ({ file }))
    : [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (
    !photographicPreviewEnabled() ||
    !openingPortraits.some((portrait) => portrait.file === file)
  ) {
    return new Response(null, { status: 404 });
  }

  const path = join(process.cwd(), "docs/cinematic/delivery/noctis-v1", file);
  return new Response(
    new Uint8Array(await readFile(/* turbopackIgnore: true */ path)),
    {
      headers: {
        "Cache-Control": "private, max-age=300",
        "Content-Type": "image/avif",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
