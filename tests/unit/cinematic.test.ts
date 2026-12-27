import { expect, it } from "vitest";
import {
  validateScenes,
  media,
  byId,
  validateFrame,
} from "@/features/cinematic/registry";
import { scenes } from "@/features/cinematic/scenes";
import { campaigns } from "@/features/cinematic/campaigns";
import { transitions } from "@/features/cinematic/transitions";
import { selection } from "@/features/cinematic/selection";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
it("resolves every scene, poster, alternate and transition in order", () => {
  validateScenes();
  expect(byId.size).toBe(158);
  expect(media.size).toBe(474);
  expect(transitions).toHaveLength(15);
  expect(
    Object.values(selection)
      .slice(0, 8)
      .map((list) => list.length),
  ).toEqual([3, 4, 4, 12, 6, 6, 4, 4]);
  expect(scenes[1].desktop).toBe("campaign-01");
  expect(scenes[1].mobile).toBe("campaign-02");
  for (const s of scenes.slice(3, 7)) {
    expect(s.desktop).toMatch(/01-hero$/);
    expect(s.mobile).toMatch(/02-mobile$/);
  }
});
it("rejects missing files, invalid coordinates, duplicate slots and foreign keys", () => {
  for (const change of [
    { desktop: "missing" },
    { id: "S01" },
    { order: 0 },
    { collectionId: "col-07" },
    { productId: "vnt-99" },
    { collectionId: "col-02" },
  ])
    expect(() =>
      validateScenes(scenes.map((s, i) => (i === 1 ? { ...s, ...change } : s))),
    ).toThrow();
  const f = scenes[1].framing;
  expect(() => validateFrame({ ...f, focus: [-1, 20] })).toThrow();
  expect(() => validateFrame({ ...f, safe: [80, 5, 10, 60] })).toThrow();
  expect(() => validateFrame({ ...f, bounds: [10, 20, 90, 101] })).toThrow();
});
it("validates 54 distinct responsive WebP headers and file lengths", () => {
  expect(campaigns).toHaveLength(18);
  const hashes = new Set<string>();
  for (const a of campaigns) {
    expect(a.alt.length).toBeGreaterThan(30);
    const [w, h] = a.native;
    expect(a.sizes.map((r) => r.width)).toEqual([240, 760, w]);
    for (const r of a.sizes) {
      const b = readFileSync(media.get(r.file)!);
      expect(b.length).toBe(r.bytes);
      expect(b.toString("ascii", 8, 16)).toBe("WEBPVP8 ");
      expect([b.readUInt16LE(26), b.readUInt16LE(28)]).toEqual([
        r.width,
        r.height,
      ]);
      expect(Math.abs(r.height - (r.width * h) / w)).toBeLessThan(1);
      hashes.add(createHash("sha256").update(b).digest("hex"));
    }
  }
  expect(hashes.size).toBe(54);
});
