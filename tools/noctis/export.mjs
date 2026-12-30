import { Buffer } from "node:buffer";
import console from "node:console";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { validateBytes } from "gltf-validator";
import { buildNoctis } from "./geometry.mjs";
import { materials } from "./materials.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = join(root, "docs/3d/assets");
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");

async function makeTransfer() {
  const reference = await readFile(
    join(root, "docs/products/references/detail.svg"),
    "utf8",
  );
  const start = reference.indexOf('<g transform="translate(-21 54)');
  const end = reference.indexOf('<g font-family="Georgia">', start);
  if (start < 0 || end < 0)
    throw new Error("Original transfer paths unavailable");
  // The legacy illustration shows 100 ML in small caps. The display metadata uses 100 ml.
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="600" viewBox="-21 54 42 30">' +
    '<g fill="#fff">' +
    reference.slice(start, end) +
    '<text x="0" y="71" text-anchor="middle" font-family="Georgia" font-size="6">N O C T I S</text>' +
    '<g font-family="Arial" font-size="2.7" text-anchor="middle"><text x="0" y="79">EXTRAIT DE PARFUM</text><text x="0" y="84">100 ML</text></g></g></svg>';
  await writeFile(join(output, "noctis-transfer.svg"), svg);
  return sharp(Buffer.from(svg))
    .png({ palette: true, colours: 32, effort: 8 })
    .toBuffer();
}

function encodeGlb(json, buffers) {
  const data = Buffer.from(JSON.stringify(json), "utf8");
  const aligned = (data.length + 3) & ~3;
  const body = Buffer.concat(buffers);
  const out = Buffer.alloc(28 + aligned + body.length, 0);
  out.writeUInt32LE(0x46546c67);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(aligned, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  out.fill(0x20, 20, 20 + aligned);
  data.copy(out, 20);
  out.writeUInt32LE(body.length, 20 + aligned);
  out.writeUInt32LE(0x004e4942, 24 + aligned);
  body.copy(out, 28 + aligned);
  return out;
}

await mkdir(output, { recursive: true });
const png = await makeTransfer();
// Fine horizontal brush marks are generated, not sampled from photography.
const strokes = Buffer.alloc(8 * 256 * 3);
for (let y = 0; y < 256; y++) {
  const slope =
    0.24 * Math.sin(y * 1.78) +
    0.17 * Math.sin(y * 3.37) +
    0.045 * Math.sin(y * 0.29);
  for (let x = 0; x < 8; x++) {
    const at = (y * 8 + x) * 3;
    strokes[at] = 128;
    strokes[at + 1] = Math.round(127.5 * (1 + slope));
    strokes[at + 2] = Math.round(127.5 * (1 + Math.sqrt(1 - slope * slope)));
  }
}
const brush = await sharp(strokes, {
  raw: { width: 8, height: 256, channels: 3 },
})
  .png()
  .toBuffer();
await writeFile(join(output, "cap-directional-normal.png"), brush);
materials.find((material) => material.name === "BlackBrass").normalTexture = {
  index: 1,
  scale: 0.32,
};
const parts = buildNoctis();
const buffers = [];
let offset = 0;
const doc = {
  asset: {
    version: "2.0",
    generator: "VANTÈRE NOCTIS procedural model",
    copyright: "VANTÈRE · Hazhir Aso",
  },
  scene: 0,
  scenes: [{ name: "NOCTIS · 100 ml", nodes: [0] }],
  nodes: [
    {
      name: "NOCTIS",
      children: [],
      extras: {
        productId: "vnt-01",
        capacityMl: 100,
        units: "m",
        floorPivot: true,
      },
    },
  ],
  accessors: [],
  bufferViews: [],
  meshes: [],
  materials,
  textures: [{ source: 0 }, { source: 1 }],
  images: [],
  extensionsUsed: [
    ...new Set(materials.flatMap((m) => Object.keys(m.extensions ?? {}))),
  ],
};

function view(bytes, target) {
  const i = doc.bufferViews.length;
  doc.bufferViews.push({
    buffer: 0,
    byteOffset: offset,
    byteLength: bytes.length,
    ...(target ? { target } : {}),
  });
  const padded = Buffer.alloc((bytes.length + 3) & ~3);
  bytes.copy(padded);
  buffers.push(padded);
  offset += padded.length;
  return i;
}

function accessor(array, itemSize, target, min, max) {
  const index = doc.accessors.length;
  doc.accessors.push({
    bufferView: view(
      Buffer.from(array.buffer, array.byteOffset, array.byteLength),
      target,
    ),
    componentType: array instanceof Float32Array ? 5126 : 5123,
    count: array.length / itemSize,
    type: ["", "SCALAR", "VEC2", "VEC3", "VEC4"][itemSize],
    ...(min && max ? { min, max } : {}),
  });
  return index;
}
let triangles = 0;
for (const part of parts) {
  const mesh = part.mesh;
  const attrs = {
    POSITION: accessor(
      mesh.attributes.position.array,
      3,
      34962,
      mesh.boundingBox.min.toArray(),
      mesh.boundingBox.max.toArray(),
    ),
    NORMAL: accessor(mesh.attributes.normal.array, 3, 34962),
  };
  if (mesh.attributes.uv)
    attrs.TEXCOORD_0 = accessor(mesh.attributes.uv.array, 2, 34962);
  if (mesh.attributes.tangent)
    attrs.TANGENT = accessor(mesh.attributes.tangent.array, 4, 34962);
  const indices = accessor(Uint16Array.from(mesh.index.array), 1, 34963);
  const material = materials.findIndex((x) => x.name === part.material);
  if (material < 0) throw new Error("Unknown material: " + part.material);
  const gltfMesh = doc.meshes.length;
  doc.meshes.push({
    name: part.name,
    primitives: [{ attributes: attrs, indices, material }],
  });
  const node = doc.nodes.length;
  doc.nodes.push({
    name: part.name,
    mesh: gltfMesh,
    translation: part.pivot,
    children: [],
  });
  const parent = part.parent
    ? doc.nodes.findIndex((n) => n.name === part.parent)
    : 0;
  if (parent < 0) throw new Error("Parent node missing for " + part.name);
  doc.nodes[parent].children.push(node);
  triangles += mesh.index.count / 3;
  mesh.dispose();
}
for (const node of doc.nodes) if (!node.children.length) delete node.children;
doc.images.push({
  name: "Original NOCTIS transfer",
  mimeType: "image/png",
  bufferView: view(png),
});
doc.images.push({
  name: "Satin brass directional normal",
  mimeType: "image/png",
  bufferView: view(brush),
});
doc.buffers = [{ byteLength: offset }];
const file = encodeGlb(doc, buffers);
const validation = await validateBytes(new Uint8Array(file), {
  uri: "noctis-monolith.glb",
});
const results = {
  bytes: file.length,
  triangles,
  meshes: doc.meshes.length,
  textureBytes: png.length + brush.length,
  issues: validation.issues,
};
for (const issue of validation.issues.messages)
  if (issue.severity < 2)
    console.warn(issue.code, issue.pointer, issue.message);
if (validation.issues.numErrors) throw new Error("glTF validation failed");
await writeFile(join(output, "noctis-monolith.glb"), file);
await writeFile(
  join(output, "noctis-validation.json"),
  JSON.stringify(results, null, 2) + "\n",
);
console.log({
  model: dirname(join(output, "noctis-monolith.glb")),
  bytes: file.length,
  triangles,
  errors: validation.issues.numErrors,
  warnings: validation.issues.numWarnings,
});
