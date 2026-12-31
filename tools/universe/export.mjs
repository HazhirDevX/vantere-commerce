import { Buffer } from "node:buffer";
import console from "node:console";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Box3, Color, Vector3 } from "three";
import { validateBytes } from "gltf-validator";
import { fragrances } from "../../src/features/products/data/fragrances.ts";
import { buildGlb } from "../noctis/glb.mjs";
import { materials } from "../noctis/materials.mjs";
import { buildBottle } from "./geometry.mjs";
import { profiles } from "./profiles.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = join(root, "docs/3d/universe");
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const color = (hex) => new Color(hex).toArray();
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const xml = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const reference = await readFile(
  join(root, "docs/products/references/detail.svg"),
  "utf8",
);
const wordmark = reference.slice(
  reference.indexOf('<g transform="translate(-21 54)'),
  reference.indexOf('<g font-family="Georgia">'),
);
if (!wordmark.includes("<path"))
  throw new Error("Approved transfer artwork unavailable.");

function transfer(product, foil) {
  const font =
    product.name.length > 10 ? 3.9 : product.name.length > 7 ? 4.6 : 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="672" height="480" viewBox="-21 54 42 30">
    <g fill="${foil}">
      ${wordmark}
      <text x="0" y="71" text-anchor="middle" font-family="Georgia" font-size="${font}" letter-spacing=".42">${xml(product.name)}</text>
      <g font-family="Arial" font-size="2.65" text-anchor="middle">
        <text x="0" y="78.3">${xml(product.concentration.toUpperCase())}</text>
        <text x="0" y="83">100 ML</text>
      </g>
    </g>
  </svg>`;
}

function normalMap(finish) {
  const size = 96;
  const rgb = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const brush = Math.sin(y * 1.9) * 0.29 + Math.cos(y * 2.8) * 0.1;
      const cells = Math.sin(x * 1.71 + y * 1.25) * Math.cos(y * 2.8 - x * 1.3);
      const grain = Math.sin(y * 1.12 + Math.cos(x * 0.15 + y * 0.02) * 1.7);
      const slopes = {
        brush: [cells * 0.055, brush],
        wood: [cells * 0.09, (grain + brush) * 0.4],
        polish: [cells * 0.025, brush * 0.14],
        satin: [cells * 0.08, brush * 0.3],
        stone: [cells * 0.35, grain * 0.23 + brush * 0.17],
        patina: [cells * 0.21 + grain * 0.06, brush * 0.29],
      };
      const [u, v] = slopes[finish];
      const offset = (y * size + x) * 3;
      rgb[offset] = Math.round(127.5 * (1 + u));
      rgb[offset + 1] = Math.round(127.5 * (1 + v));
      rgb[offset + 2] = Math.round(127.5 * (1 + Math.sqrt(1 - u * u - v * v)));
    }
  }
  return sharp(rgb, { raw: { width: size, height: size, channels: 3 } })
    .png()
    .toBuffer();
}

function modelMaterials(profile) {
  const result = globalThis.structuredClone(materials);
  const get = (name) => result.find((material) => material.name === name);
  const set = (name, hex, roughness, metalness) => {
    const model = get(name).pbrMetallicRoughness;
    model.baseColorFactor = [...color(hex), 1];
    if (roughness !== undefined) model.roughnessFactor = roughness;
    if (metalness !== undefined) model.metallicFactor = metalness;
  };
  set("SmokeGlass", profile.glass, profile.frost ?? 0.1);
  const glass = get("SmokeGlass").extensions;
  glass.KHR_materials_volume.attenuationColor = color(profile.glass);
  glass.KHR_materials_transmission.transmissionFactor = profile.frost
    ? 0.73
    : 0.95;
  set(
    "OpticalGlass",
    new Color(profile.glass).lerp(new Color("#ffffff"), 0.52),
  );
  set("GoldBrass", profile.collar);
  set("BlackBrass", profile.cap, profile.roughness, profile.metal);
  get("BlackBrass").normalTexture = { index: 1, scale: 0.44 };
  get("BlackBrass").extras = { finish: profile.finish, grain: profile.grain };
  if (profile.grain !== "brush")
    delete get("BlackBrass").extensions.KHR_materials_anisotropy;
  set("AmberLiquid", profile.liquid, 0.19);
  set(
    "Engraving",
    new Color(profile.cap).lerp(new Color(profile.foil), 0.72),
    0.49,
    profile.metal,
  );
  set("HeelGold", profile.collar);
  set("FoilTransfer", "#ffffff", 0.46, 0.22);
  return result;
}

function envelope(parts) {
  const whole = new Box3();
  const positions = new Map();
  for (const part of parts) {
    part.mesh.computeBoundingBox();
    const center = new Vector3(...(part.pivot ?? [0, 0, 0]));
    if (part.parent) center.add(positions.get(part.parent));
    positions.set(part.name, center);
    whole.union(part.mesh.boundingBox.clone().translate(center));
  }
  const clean = (point) =>
    point.toArray().map((value) => Number((value * 1000).toFixed(3)));
  return {
    minMm: clean(whole.min),
    maxMm: clean(whole.max),
    dimensionsMm: clean(whole.getSize(new Vector3())),
  };
}

await Promise.all(
  ["models", "textures"].map((name) =>
    mkdir(join(output, name), { recursive: true }),
  ),
);
const original = await readFile(
  join(root, "docs/3d/assets/noctis-monolith.glb"),
);
const digest = sha256(original);
if (
  digest !== "024b1fecd5cce75b9252a57785c7f5ef949479e6d1564aace04c778c897c40e3"
)
  throw new Error("The NOCTIS foundation has changed.");
const manifest = [
  {
    slug: "noctis",
    id: "vnt-01",
    name: "NOCTIS",
    file: "noctis-monolith.glb",
    capacityMl: 100,
    bytes: original.length,
    sha256: digest,
    triangles: 5325,
    dimensionsMm: [80, 116, 42],
    errors: 0,
    warnings: 0,
    reference: "Approved Phase 4.1 original",
  },
];
for (const product of fragrances.slice(1)) {
  const profile = profiles[product.slug];
  if (!profile) throw new Error(`Missing profile for ${product.name}`);
  const fileName = `${product.slug}-monolith.glb`;
  const svg = transfer(product, profile.foil);
  const png = await sharp(Buffer.from(svg))
    .png({ palette: true, colours: 24 })
    .toBuffer();
  const brush = await normalMap(profile.grain);
  const parts = buildBottle(profile);
  const bounds = envelope(parts);
  const extras = {
    productId: product.id,
    capacityMl: 100,
    units: "m",
    floorPivot: true,
    front: "+Z",
    finish: profile.finish,
  };
  const { file, triangles, doc } = buildGlb({
    parts,
    materials: modelMaterials(profile),
    title: `${product.name} · 100 ml`,
    rootName: product.name,
    extras,
    generator: "VANTÈRE parametric Monolith studio",
    images: [
      { name: `${product.name} original foil transfer`, bytes: png },
      { name: profile.finish, bytes: brush },
    ],
  });
  const { issues } = await validateBytes(new Uint8Array(file), {
    uri: fileName,
  });
  if (issues.numErrors || issues.numWarnings) {
    console.error(
      fileName,
      issues.messages.filter(({ severity }) => severity < 2).slice(0, 10),
    );
    throw new Error("Model validation failed");
  }
  if (
    bounds.maxMm[1] > 116.025 ||
    bounds.minMm[1] < -0.005 ||
    bounds.dimensionsMm[0] !== 80 ||
    Math.abs(bounds.dimensionsMm[2] - 42) > 0.025
  )
    throw new Error(
      `Unexpected bottle envelope ${fileName} ${JSON.stringify(bounds)}`,
    );
  await Promise.all([
    writeFile(join(output, "models", fileName), file),
    writeFile(join(output, "textures", product.slug + "-foil.svg"), svg),
    writeFile(join(output, "textures", product.slug + "-normal.png"), brush),
  ]);
  manifest.push({
    slug: product.slug,
    id: product.id,
    name: product.name,
    file: fileName,
    capacityMl: 100,
    bytes: file.length,
    sha256: sha256(file),
    triangles,
    meshes: doc.meshes.length,
    textureBytes: png.length + brush.length,
    ...bounds,
    finish: profile.finish,
    errors: issues.numErrors,
    warnings: issues.numWarnings,
  });
  console.log(fileName, file.length, triangles, "triangles", profile.finish);
}
await writeFile(
  join(output, "models.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
