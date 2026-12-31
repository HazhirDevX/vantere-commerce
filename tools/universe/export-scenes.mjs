import { Buffer } from "node:buffer";
import console from "node:console";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { validateBytes } from "gltf-validator";
import { buildGlb } from "../noctis/glb.mjs";
import {
  giftCase,
  giftMaterials,
  ingredientMaterials,
  ingredientNames,
  ingredientScene,
} from "./objects.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = join(root, "docs/3d/universe");
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const names = ["Top notes", "Heart notes", "Base notes"];
const reports = [];

async function publish(slug, title, parts, materials, images, extras) {
  const filename = slug + ".glb";
  const { file, doc, triangles } = buildGlb({
    parts,
    materials,
    images,
    extras: { units: "m", ...extras },
    title,
    rootName: title,
    generator: "VANTÈRE solid and textile studies",
  });
  const { issues } = await validateBytes(new Uint8Array(file), {
    uri: filename,
  });
  if (issues.numErrors || issues.numWarnings) {
    console.error(
      filename,
      issues.messages.filter(({ severity }) => severity < 2).slice(0, 10),
    );
    throw new Error("Scene validation failed");
  }
  await writeFile(join(output, "models", filename), file);
  reports.push({
    slug,
    title,
    filename,
    bytes: file.length,
    triangles,
    meshes: doc.meshes.length,
    sha256: createHash("sha256").update(file).digest("hex"),
    errors: issues.numErrors,
    warnings: issues.numWarnings,
    ...extras,
  });
  console.log(filename, file.length, triangles, "triangles");
}

await mkdir(join(output, "models"), { recursive: true });
await mkdir(join(output, "textures"), { recursive: true });
for (const [index, layer] of ["top", "heart", "base"].entries()) {
  const parts = ingredientScene(index);
  const active = new Set(parts.map((part) => part.material));
  await publish(
    "noctis-" + layer,
    "NOCTIS · " + names[index],
    parts,
    ingredientMaterials.filter((entry) => active.has(entry.name)),
    [],
    {
      noteIds: ingredientNames[index].map((name) => "note-" + name),
      interpretation: true,
    },
  );
}
const reference = await readFile(
  join(root, "docs/products/references/detail.svg"),
  "utf8",
);
const name = reference.slice(
  reference.indexOf('<g transform="translate(-21 54)'),
  reference.indexOf('<g font-family="Georgia">'),
);
const transfer = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-21 54 42 27" width="630" height="405">
  <g fill="white">${name}
    <text x="0" y="70.5" font-family="Georgia" font-size="5" letter-spacing="1.1" text-anchor="middle">NOCTIS</text>
  </g></svg>`;
const card = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-23 41 46 47" width="460" height="470">
  <g fill="white" text-anchor="middle">${name}
    <text x="0" y="50" font-family="Georgia" font-weight="bold" font-size="8">V</text>
    <text x="0" y="67" font-family="Georgia" font-size="5.1" letter-spacing=".7">NOCTIS</text>
    <text x="0" y="73" font-family="Arial" font-size="2.6">EXTRAIT DE PARFUM</text>
    <text x="0" y="78" font-family="Arial" font-size="2.5">100 ML</text>
    <text x="0" y="85" font-style="italic" font-family="Georgia" font-size="3.6">For you.</text>
  </g></svg>`;
const png = (svg) =>
  sharp(Buffer.from(svg)).png({ palette: true, colours: 20 }).toBuffer();
const grain = await readFile(join(output, "textures", "neige-normal.png"));
await Promise.all(
  [
    ["gift-foil", transfer],
    ["gift-card", card],
  ].map(([name, svg]) =>
    writeFile(join(output, "textures", name + ".svg"), svg),
  ),
);
await publish(
  "noctis-presentation",
  "NOCTIS · Hinged presentation case",
  giftCase(),
  giftMaterials,
  [
    { name: "Maison foil", bytes: await png(transfer) },
    { name: "Letterpress card", bytes: await png(card) },
    { name: "Fine paper grain", bytes: grain },
  ],
  {
    hinge: [-0.058, 0.043, 0],
    pivotAxis: "+Z",
    closedDegrees: 0,
    openDegrees: 180,
    bottleSeat: "BottleSeat",
    caseDimensionsMm: [116, 54, 146],
    reference: "Approved campaign 14 and 15; dimensional interpretation",
  },
);
await writeFile(
  join(output, "scenes.json"),
  JSON.stringify(reports, null, 2) + "\n",
);
