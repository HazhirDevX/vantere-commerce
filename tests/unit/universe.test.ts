import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { catalog, getVariants } from "@/features/products/catalog";
import {
  environments,
  modelManifest,
  modelSource,
  sceneManifest,
} from "@/features/universe/data";

const validator = createRequire(import.meta.url)("gltf-validator") as {
  validateBytes(
    bytes: Uint8Array,
  ): Promise<{ issues: { numErrors: number; numWarnings: number } }>;
};
type Triple = [number, number, number];
type Gltf = {
  nodes: {
    name: string;
    children?: number[];
    mesh?: number;
    translation?: Triple;
    extras?: { capacityMl: number; productId: string };
  }[];
  meshes: {
    primitives: {
      attributes: { POSITION: number };
      indices: number;
      material: number;
    }[];
  }[];
  accessors: { min: Triple; max: Triple; count: number; bufferView: number }[];
  materials: {
    pbrMetallicRoughness: {
      baseColorFactor: number[];
      baseColorTexture?: { index: number };
    };
    normalTexture?: { index: number };
    extras?: { finish: string };
    name: string;
  }[];
  images?: { bufferView: number }[];
  bufferViews: { byteOffset: number; byteLength: number }[];
};

function decode(path: string) {
  const raw = readFileSync(path);
  const end = 20 + raw.readUInt32LE(12);
  const doc = JSON.parse(raw.subarray(20, end).toString()) as Gltf;
  function attribute(nodeName: string) {
    return doc.accessors[
      doc.meshes[doc.nodes.find((node) => node.name === nodeName)!.mesh!]
        .primitives[0].attributes.POSITION
    ];
  }
  function vertices(nodeName: string): Triple[] {
    const position = attribute(nodeName);
    const start = end + 8 + doc.bufferViews[position.bufferView].byteOffset;
    return Array.from({ length: position.count }, (_, i) => {
      return [0, 1, 2].map(
        (axis) =>
          Math.round(raw.readFloatLE(start + (i * 3 + axis) * 4) * 1e5) / 100,
      ) as Triple;
    });
  }
  return { raw, doc, vertices, attribute };
}

it.each(modelManifest)(
  "$name validates with its catalogue identity and authored dimensions",
  async (model) => {
    const path =
      model.slug === "noctis" ? "docs/3d/assets/" : "docs/3d/universe/models/";
    const { raw, doc, attribute } = decode(path + model.file);
    const product = catalog.fragrances.find(
      (entry) => entry.slug === model.slug,
    )!;
    expect(modelSource(product.slug)).toMatch(new RegExp(model.file + "$"));
    expect(doc.nodes[0].extras).toMatchObject({
      capacityMl: 100,
      productId: product.id,
    });
    expect(raw.length).toBe(model.bytes);
    expect(createHash("sha256").update(raw).digest("hex")).toBe(model.sha256);
    expect((await validator.validateBytes(raw)).issues).toMatchObject({
      numErrors: 0,
      numWarnings: 0,
    });
    expect(getVariants(product.id)).toHaveLength(5);
    const body = attribute(
      model.slug === "noctis" ? "BottleBody" : "GlassBody",
    );
    expect((body.max[0] - body.min[0]) * 1000).toBeCloseTo(80, 1);
    expect((body.max[2] - body.min[2]) * 1000).toBeCloseTo(42, 1);
    const heel = attribute("OpticalHeel");
    expect(heel.min[1]).toBe(0);
    expect(heel.max[1] * 1000).toBeCloseTo(14, 1);
    expect(attribute("SignatureCap").max[1] * 1000).toBeLessThanOrEqual(27.001);
    expect(
      doc.nodes.find((node) => node.name === "SignatureCap")?.translation,
    ).toEqual([0, 0.089, 0]);
    expect(doc.images).toHaveLength(2);
    expect(
      doc.materials.find((item) => item.name === "BlackBrass")?.normalTexture
        ?.index,
    ).toBe(1);
    expect(
      doc.materials.find((item) => item.name === "FoilTransfer")
        ?.pbrMetallicRoughness?.baseColorTexture?.index,
    ).toBe(0);
    if (model.slug !== "noctis") {
      expect(
        doc.materials.find((item) => item.name === "BlackBrass")?.extras
          ?.finish,
      ).toBe(model.finish);
      const art = readFileSync(
        "docs/3d/universe/textures/" + product.slug + "-foil.svg",
        "utf-8",
      );
      expect(art).toContain(product.name);
      expect(art).toContain(product.concentration.toUpperCase());
      expect(art).toContain("100 ML");
    }
  },
);

it("contains seven recessed glass flutes and nine separated solid copper ribs", () => {
  const santal = decode("docs/3d/universe/models/santal-vii-monolith.glb");
  const edge = santal
    .vertices("GlassBody")
    .filter(([x, y, z]) => x > 37 && y === 22 && Math.abs(z) < 17.1)
    .sort((a, b) => a[2] - b[2]);
  const recesses = edge.filter(
    ([x], i) =>
      i > 0 && i < edge.length - 1 && x < edge[i - 1][0] && x < edge[i + 1][0],
  );
  expect(recesses).toHaveLength(7);
  expect(santal.doc.nodes.some((node) => node.name === "RomanVII")).toBe(true);
  const ambre = decode("docs/3d/universe/models/ambre-no-9-monolith.glb");
  const ribs = ambre
    .vertices("NineCopperRibs")
    .filter(([, y, z]) => y > 7 && z > 13.8)
    .map(([x]) => Math.round(x / 4.6));
  expect([...new Set(ribs)].sort((a, b) => a - b)).toEqual([
    -4, -3, -2, -1, 0, 1, 2, 3, 4,
  ]);
});

it("maps all twelve signatures to four distinct collection environments", () => {
  expect(modelManifest.map(({ slug }) => slug)).toEqual(
    catalog.fragrances.map(({ slug }) => slug),
  );
  expect(environments.map(({ id }) => id)).toEqual(
    catalog.collections.map(({ slug }) => slug),
  );
  expect(new Set(environments.map(({ texture }) => texture)).size).toBe(4);
});

it.each(sceneManifest)(
  "$title contains the assigned authored geometry",
  async (entry) => {
    const { raw, doc } = decode("docs/3d/universe/models/" + entry.filename);
    expect((await validator.validateBytes(raw)).issues).toMatchObject({
      numErrors: 0,
      numWarnings: 0,
    });
    const names = doc.nodes.map((item) => item.name);
    if (entry.noteIds) {
      for (const note of entry.noteIds)
        expect(names).toContain(note.replace(/^note-/, ""));
    } else {
      const hinge = doc.nodes.find(({ name }) => name === "PresentationHinge")!;
      expect(hinge.translation?.[0]).toBeCloseTo(-0.058, 6);
      expect(hinge.translation?.[1]).toBeCloseTo(0.043, 6);
      expect(hinge.children?.map((index) => names[index])).toEqual(
        expect.arrayContaining([
          "FoilMaisonTransfer",
          "CardLetterpress",
          "Moving hinge leaf 1",
        ]),
      );
      const base = doc.nodes.find(({ name }) => name === "Base")!;
      expect(base.children?.map((index) => names[index])).toContain(
        "BottleSeat",
      );
      expect(0.022 + 0.042 / 2).toBeCloseTo(0.043, 6);
    }
  },
);
