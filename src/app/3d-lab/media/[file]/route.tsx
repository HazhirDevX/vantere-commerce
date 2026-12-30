import { readFile } from "node:fs/promises";
import { join } from "node:path";

const files: Record<string, { path: string; type: string }> = {
  "noctis-monolith.glb": {
    path: "docs/3d/assets/noctis-monolith.glb",
    type: "model/gltf-binary",
  },
  "noctis-front.webp": {
    path: "docs/products/photography/noctis/noctis-01-front-medium.webp",
    type: "image/webp",
  },
  "orthographic.svg": {
    path: "docs/products/references/views.svg",
    type: "image/svg+xml",
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.1-3d-owner-preview"
  )
    return new Response(null, { status: 404 });
  const key = (await params).file;
  if (!Object.hasOwn(files, key)) return new Response(null, { status: 404 });
  const { path, type } = files[key];
  try {
    const bytes = await readFile(
      /* turbopackIgnore: true */ join(process.cwd(), path),
    );
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=300",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
