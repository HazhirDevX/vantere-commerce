import { expect, it } from "vitest";
import { fragrance, parts, scene } from "@/features/storefront/anatomy/data";
import { byId } from "@/features/cinematic/registry";
it("binds the NOCTIS assembly to its scene, catalog and approved plates", () => {
  expect(scene.id).toBe("S03");
  expect(fragrance.name).toBe("NOCTIS");
  expect(fragrance.id).toBe("vnt-01");
  expect(parts[6].description).toBe(fragrance.short);
  expect(parts.map((p) => p.id)).toEqual([
    "Cap_Outer",
    "Cap_Inner",
    "Atomizer",
    "Collar_Metal",
    "Bottle_Neck",
    "Bottle_Glass",
    "Bottle_Liquid",
    "Bottle_Base",
  ]);
  expect(new Set(parts.map((p) => p.macro))).toEqual(
    new Set([scene.primary, ...scene.support]),
  );
  for (const [index, p] of parts.entries()) {
    expect(p.number).toBe("0" + (index + 1));
    expect(p.source).toBe("campaign-08");
    expect(byId.get(p.macro)?.alt).toBeTruthy();
    expect(p.label).toContain(p.name);
    expect(p.material).toBeTruthy();
    expect(p.description.length).toBeGreaterThan(20);
    const [left, top, right, bottom] = scene.framing.bounds;
    expect(p.anchor[0]).toBeGreaterThanOrEqual(left);
    expect(p.anchor[0]).toBeLessThanOrEqual(right);
    expect(p.anchor[1]).toBeGreaterThanOrEqual(top);
    expect(p.anchor[1]).toBeLessThanOrEqual(bottom);
  }
});
