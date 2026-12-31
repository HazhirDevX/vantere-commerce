import { Buffer } from "node:buffer";
import console from "node:console";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { validateBytes } from "gltf-validator";
import { buildGlb } from "./glb.mjs";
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
const { file, triangles, doc } = buildGlb({
  parts: buildNoctis(),
  materials,
  images: [
    { name: "Original NOCTIS transfer", bytes: png },
    { name: "Satin brass directional normal", bytes: brush },
  ],
  title: "NOCTIS · 100 ml",
  rootName: "NOCTIS",
  extras: {
    productId: "vnt-01",
    capacityMl: 100,
    units: "m",
    floorPivot: true,
  },
  generator: "VANTÈRE NOCTIS procedural model",
});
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
