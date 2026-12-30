import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { chooseProfile, cameraFor, components } from "@/features/three/config";

const require = createRequire(import.meta.url);
const validator = require("gltf-validator") as {
  validateBytes(
    bytes: Uint8Array,
  ): Promise<{ issues: { numErrors: number; numWarnings: number } }>;
};
const raw = readFileSync("docs/3d/assets/noctis-monolith.glb");
type Triple = [number, number, number];
type Model = {
  nodes: {
    name: string;
    mesh?: number;
    translation?: Triple;
    children?: number[];
  }[];
  meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  accessors: { min?: Triple; max?: Triple }[];
  images: { mimeType: string; bufferView: number }[];
};
const doc = JSON.parse(
  raw.subarray(20, 20 + raw.readUInt32LE(12)).toString(),
) as Model;
const world = new Map<string, { min: Triple; max: Triple }>();
function visit(i: number, parent: Triple) {
  const node = doc.nodes[i];
  const delta = parent.map(
    (x, k) => x + (node.translation?.[k] ?? 0),
  ) as Triple;
  if (node.mesh !== undefined) {
    const range =
      doc.accessors[doc.meshes[node.mesh].primitives[0].attributes.POSITION];
    world.set(node.name, {
      min: range.min!.map((x, k) => (x + delta[k]) * 1000) as Triple,
      max: range.max!.map((x, k) => (x + delta[k]) * 1000) as Triple,
    });
  }
  node.children?.forEach((child) => visit(child, delta));
}
visit(0, [0, 0, 0]);

describe("NOCTIS model", () => {
  it("passes Khronos validation and embeds the approved transfer", async () => {
    expect(raw.readUInt32LE(0)).toBe(0x46546c67);
    expect(raw.readUInt32LE(4)).toBe(2);
    expect(raw.length).toBeLessThan(200_000);
    const { issues } = await validator.validateBytes(new Uint8Array(raw));
    expect([issues.numErrors, issues.numWarnings]).toEqual([0, 0]);
    expect(doc.images).toEqual([
      {
        name: "Original NOCTIS transfer",
        mimeType: "image/png",
        bufferView: expect.any(Number),
      },
      {
        name: "Satin brass directional normal",
        mimeType: "image/png",
        bufferView: expect.any(Number),
      },
    ]);
  });
  it("keeps the approved envelope, optical heel, cap and transfer placement", () => {
    const surface = [...world.values()];
    const min = ([0, 1, 2] as const).map((i) =>
      Math.min(...surface.map((x) => x.min[i])),
    );
    const max = ([0, 1, 2] as const).map((i) =>
      Math.max(...surface.map((x) => x.max[i])),
    );
    [80, 116, 42].forEach((n, i) => expect(max[i] - min[i]).toBeCloseTo(n, 1));
    expect(min[1]).toBe(0);
    expect(world.get("OpticalHeel")!.max[1]).toBeCloseTo(14, 3);
    expect(world.get("SignatureCap")!.max[1]).toBeCloseTo(116, 3);
    expect(world.get("CapUnderside")!.min[1]).toBeCloseTo(89, 3);
    const decal = world.get("FrontBranding")!;
    expect(decal.max[0] - decal.min[0]).toBeCloseTo(42, 3);
    expect(decal.max[1] - decal.min[1]).toBeCloseTo(30, 3);
    expect((decal.max[1] + decal.min[1]) / 2).toBeCloseTo(49, 3);
    expect(
      world.get("MetallicCollar")!.max[0] - world.get("MetallicCollar")!.min[0],
    ).toBeCloseTo(24, 3);
  });
  it("separates inspection parts and keeps crown and liner attached to the cap", () => {
    for (const name of components) expect(world.has(name)).toBe(true);
    const cap = doc.nodes.find((n) => n.name === "SignatureCap")!;
    expect(cap.translation).toEqual([0, 0.089, 0]);
    const children = cap.children!.map((i) => doc.nodes[i].name);
    expect(children).toEqual(
      expect.arrayContaining(["CapBand", "InnerLiner", "CrownMonogram"]),
    );
  });
});

describe("viewer defaults", () => {
  it("selects conservative quality by actual renderer capabilities", () => {
    expect(chooseProfile("ANGLE (SwiftShader)", 16384, 12)).toBe("Low");
    expect(chooseProfile("AMD Radeon", 4096, 12)).toBe("Low");
    expect(chooseProfile("AMD Radeon", 16384, 2)).toBe("Low");
    expect(chooseProfile("AMD Radeon", 16384, 12)).toBe("Balanced");
  });
  it("uses orthographic principal views and an independent zoom baseline", () => {
    expect(cameraFor("Front")).toMatchObject({
      pitch: 0,
      yaw: 0,
      zoom: 1,
      orthographic: true,
    });
    expect(cameraFor("Three-quarter").orthographic).toBe(false);
    expect(cameraFor("Bottom").pitch).toBeLessThan(-89);
  });
});
