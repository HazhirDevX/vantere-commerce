import { readFile } from "node:fs/promises";
import {
  modelManifest,
  sceneManifest,
  runtimeScenes,
} from "@/features/universe/data";

const files = new Map([
  ...runtimeScenes.map(
    ({ filename }) => [filename, "runtime/" + filename] as const,
  ),
  ...modelManifest
    .slice(1)
    .map(({ file }) => [file, "models/" + file] as const),
  ...sceneManifest.map(
    ({ filename }) => [filename, "models/" + filename] as const,
  ),
  ...modelManifest.slice(1).flatMap(
    ({ slug }) =>
      [
        [slug + "-normal.png", "textures/" + slug + "-normal.png"],
        [slug + "-foil.svg", "textures/" + slug + "-foil.svg"],
      ] as const,
  ),
]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.4-refinement-owner-preview"
  )
    return new Response(null, { status: 404 });
  const file = (await params).file;
  const path = files.get(file);
  if (!path) return new Response(null, { status: 404 });
  const type = file.endsWith(".glb")
    ? "model/gltf-binary"
    : file.endsWith(".png")
      ? "image/png"
      : "image/svg+xml";
  try {
    const bytes = await readFile("docs/3d/universe/" + path);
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
