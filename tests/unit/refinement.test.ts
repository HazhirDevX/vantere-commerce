import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { cleanup, renderHook, act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { usePageActive } from "@/features/three/page-activity";
import { runtimeScenes } from "@/features/universe/data";
import { downshift, framePacing } from "@/features/universe/frame-pacing";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("distinguishes navigation, frozen pages and visibility without duplicating subscribers", () => {
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const first = renderHook(usePageActive);
  const second = renderHook(usePageActive);
  const expectActive = (active: boolean) => {
    expect(first.result.current).toBe(active);
    expect(second.result.current).toBe(active);
  };
  const fire = (target: EventTarget, event: string) =>
    act(() => {
      target.dispatchEvent(new Event(event));
    });
  expectActive(true);
  fire(window, "pagehide");
  expectActive(false);
  fire(document, "visibilitychange");
  expectActive(false);
  fire(window, "pageshow");
  expectActive(true);
  fire(document, "freeze");
  fire(document, "visibilitychange");
  expectActive(false);
  fire(document, "resume");
  expectActive(true);
  hidden.mockReturnValue(true);
  fire(document, "visibilitychange");
  expectActive(false);
  first.unmount();
  hidden.mockReturnValue(false);
  fire(document, "visibilitychange");
  expect(second.result.current).toBe(true);
});

it("uses sustained frame windows and preserves a stable display rate", () => {
  const normal = framePacing([...Array<number>(23).fill(16.67), 68])!;
  expect(normal.longFrames).toBe(1);
  expect(normal.median).toBe(16.67);
  expect(normal.p99).toBe(68);
  expect(downshift("balanced", normal, 1)).toEqual({
    quality: "balanced",
    windows: 0,
  });
  const slow = framePacing(Array<number>(24).fill(76))!;
  expect(downshift("balanced", slow, 0)).toEqual({
    quality: "balanced",
    windows: 1,
  });
  expect(downshift("balanced", slow, 1)).toEqual({
    quality: "low",
    windows: 0,
  });
  expect(downshift("low", slow, 1)).toEqual({ quality: "static", windows: 0 });
});

const validator = createRequire(import.meta.url)("gltf-validator") as {
  validateBytes(
    bytes: Uint8Array,
  ): Promise<{ issues: { numErrors: number; numWarnings: number } }>;
};
type View = { byteOffset: number; byteLength: number };
type Primitive = {
  attributes: Record<string, number>;
  indices: number;
  material: number;
};
type Model = {
  nodes: unknown[];
  materials: unknown[];
  accessors: { bufferView: number }[];
  bufferViews: View[];
  images?: { bufferView: number }[];
  meshes: { primitives: Primitive[] }[];
};
function decode(file: Buffer) {
  const end = 20 + file.readUInt32LE(12);
  const doc = JSON.parse(file.subarray(20, end).toString()) as Model;
  const view = (index: number) => {
    const { byteOffset, byteLength } = doc.bufferViews[index];
    return file.subarray(
      end + 8 + byteOffset,
      end + 8 + byteOffset + byteLength,
    );
  };
  return {
    doc,
    view,
    accessor: (index: number) => view(doc.accessors[index].bufferView),
    parts: doc.meshes.flatMap((mesh) => mesh.primitives),
  };
}

it.each(runtimeScenes)(
  "$filename preserves original geometry, material and texture bytes",
  async (row) => {
    const original = decode(
      readFileSync("docs/3d/universe/models/" + row.original),
    );
    const bytes = readFileSync("docs/3d/universe/runtime/" + row.filename);
    const packed = decode(bytes);
    expect((await validator.validateBytes(bytes)).issues).toMatchObject({
      numErrors: 0,
      numWarnings: 0,
    });
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(row.sha256);
    expect(bytes.length).toBeLessThan(row.originalBytes);
    expect(packed.doc.nodes).toEqual(original.doc.nodes);
    expect(packed.doc.materials).toEqual(original.doc.materials);
    expect(packed.parts).toHaveLength(original.parts.length);
    const originalImages = original.doc.images?.map((item) =>
      original.view(item.bufferView),
    );
    const packedImages = packed.doc.images?.map((item) =>
      packed.view(item.bufferView),
    );
    expect(packedImages).toEqual(originalImages);
    packed.parts.forEach((part, index) => {
      const before = original.parts[index];
      expect(
        packed.accessor(part.indices).equals(original.accessor(before.indices)),
      ).toBe(true);
      expect(part.material).toBe(before.material);
      for (const [attribute, accessor] of Object.entries(part.attributes))
        expect(
          packed
            .accessor(accessor)
            .equals(original.accessor(before.attributes[attribute])),
        ).toBe(true);
      expect(
        Object.keys(before.attributes)
          .filter((key) => !(key in part.attributes))
          .every((key) => key === "TEXCOORD_0"),
      ).toBe(true);
    });
  },
);
