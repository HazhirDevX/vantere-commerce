import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { validateBytes } from "gltf-validator";
import { format } from "prettier";
import { encodeGlb } from "../noctis/glb.mjs";

const root = fileURLToPath(new URL("../../docs/3d/universe/", import.meta.url));
const source = JSON.parse(await readFile(join(root, "scenes.json"), "utf8"));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function usesTexture(material) {
  return Object.entries(material).some(
    ([key, value]) =>
      value &&
      typeof value === "object" &&
      (key.endsWith("Texture") || usesTexture(value)),
  );
}

function removeUnusedTexcoords(bytes) {
  const end = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, end).toString());
  // The local exporter writes static indexed meshes and embedded PNGs, with
  // each accessor in its own buffer view. Reject inputs requiring more remapping.
  if (
    doc.animations ||
    doc.skins ||
    doc.buffers.length !== 1 ||
    doc.accessors.some((item) => item.sparse) ||
    doc.meshes.some((mesh) =>
      mesh.primitives.some((part) => part.targets || part.extensions),
    )
  )
    throw new Error("Unexpected scene layout");

  const primitives = doc.meshes.flatMap((mesh) => mesh.primitives);
  const unused = new Set();
  for (const part of primitives) {
    if (usesTexture(doc.materials[part.material])) continue;
    const coordinate = part.attributes.TEXCOORD_0;
    if (coordinate === undefined) continue;
    unused.add(coordinate);
    delete part.attributes.TEXCOORD_0;
  }
  for (const part of primitives) {
    for (const reference of [...Object.values(part.attributes), part.indices])
      unused.delete(reference);
  }

  const oldAccessors = doc.accessors;
  const remapAccessor = new Map();
  doc.accessors = oldAccessors.filter((item, index) => {
    if (unused.has(index)) return false;
    remapAccessor.set(index, remapAccessor.size);
    return true;
  });
  for (const part of primitives) {
    for (const key of Object.keys(part.attributes))
      part.attributes[key] = remapAccessor.get(part.attributes[key]);
    part.indices = remapAccessor.get(part.indices);
  }

  const references = [...doc.accessors, ...(doc.images ?? [])];
  const retained = new Set(references.map((item) => item.bufferView));
  const remapView = new Map();
  const buffers = [];
  let offset = 0;
  doc.bufferViews = doc.bufferViews.flatMap((view, index) => {
    if (!retained.has(index)) return [];
    remapView.set(index, remapView.size);
    const source = end + 8 + view.byteOffset;
    const packed = Buffer.alloc(Math.ceil(view.byteLength / 4) * 4);
    bytes.copy(packed, 0, source, source + view.byteLength);
    buffers.push(packed);
    const byteOffset = offset;
    offset += packed.length;
    return [{ ...view, byteOffset }];
  });
  for (const item of references)
    item.bufferView = remapView.get(item.bufferView);
  doc.buffers[0].byteLength = offset;
  return { file: encodeGlb(doc, buffers), removedAccessors: unused.size };
}

await mkdir(join(root, "runtime"), { recursive: true });
const report = [];
for (const entry of source) {
  const original = await readFile(join(root, "models", entry.filename));
  if (sha256(original) !== entry.sha256)
    throw new Error("Scene hash mismatch: " + entry.filename);
  const { file, removedAccessors } = removeUnusedTexcoords(original);
  const filename = "optimized-" + entry.filename;
  const { issues } = await validateBytes(file, { uri: filename });
  if (issues.numErrors || issues.numWarnings || file.length >= original.length)
    throw new Error("Invalid or ineffective optimization: " + filename);
  await writeFile(join(root, "runtime", filename), file);
  report.push({
    slug: entry.slug,
    filename,
    original: entry.filename,
    originalBytes: original.length,
    bytes: file.length,
    removedAccessors,
    sha256: sha256(file),
  });
}
await writeFile(
  join(root, "runtime.json"),
  await format(JSON.stringify(report), { parser: "json" }),
);
