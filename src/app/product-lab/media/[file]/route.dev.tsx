import { readFile } from "node:fs/promises";
import { photography } from "@/features/products/data/photography";
const paths = new Map(
  photography.flatMap((p) =>
    p.renditions.map(
      (r) =>
        [
          r.file,
          "docs/products/photography/" + p.group + "/" + r.file,
        ] as const,
    ),
  ),
);
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const path = paths.get((await params).file);
  if (process.env.NODE_ENV !== "development" || !path)
    return new Response(null, { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(path)), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
