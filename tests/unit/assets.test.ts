// @vitest-environment node
import { it, expect } from "vitest";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { allPhotography } from "@/features/products/data/all-photography";
import { catalog } from "@/features/products/catalog";
import {
  media,
  plates,
  byId,
  validateScenes,
  validateFrame,
} from "@/features/cinematic/registry";
import { scenes } from "@/features/cinematic/scenes";
import { frames } from "@/features/cinematic/framing";
import { campaigns } from "@/features/cinematic/campaigns";
import { transitions } from "@/features/cinematic/transitions";
import {
  budget,
  placement,
  environments,
  responsiveSource,
  heroIds,
} from "@/features/cinematic/delivery";
const req = createRequire(import.meta.url);
// Use Next's pinned image codec without adding a second native dependency.
const sharp = createRequire(req.resolve("next/package.json"))("sharp") as (
  b: Buffer,
  opts: { failOn: string },
) => {
  metadata(): Promise<{
    format: string;
    width: number;
    height: number;
    space: string;
    hasAlpha: boolean;
    hasProfile: boolean;
  }>;
  raw(): { toBuffer(): Promise<Buffer> };
};
const tier = ["thumb", "medium", "large"] as const;
const photoRoot = "docs/products/photography",
  campaignRoot = "docs/cinematic/media";
it("binds the intended product and collection to each photo and checks every delivery budget", () => {
  expect(catalog.variants).toHaveLength(60);
  expect(catalog.fragrances).toHaveLength(12);
  expect(catalog.collections).toHaveLength(4);
  for (const c of catalog.collections) {
    const set = allPhotography.filter((p) => p.collectionId === c.id);
    expect(set).toHaveLength(35);
    for (const p of set) {
      const owners = catalog.fragrances.filter(
        (f) => f.collectionId === c.id && p.productIds.includes(f.id),
      );
      expect(owners).toHaveLength(p.group === "collection" ? 3 : 1);
      expect(p.productIds).toHaveLength(owners.length);
      expect(p.productIds).toContain(p.productId);
      if (p.group !== "collection") {
        expect(owners[0].slug).toBe(p.group);
        expect(p.alt).toContain(owners[0].name);
      }
      expect(p.path).toBe(media.get(p.file));
      expect(p.renditions[2]).toEqual({
        file: p.file,
        width: p.width,
        height: p.height,
        bytes: p.bytes,
      });
    }
  }
  expect(plates).toHaveLength(158);
  expect(media.size).toBe(474);
  for (const p of plates) {
    expect(p.alt.trim().length, p.id).toBeGreaterThan(15);
    const large = p.sizes[2];
    p.sizes.forEach((r, i) => {
      expect(r.file).toBe(p.id + "-" + tier[i] + ".webp");
      expect(r.bytes, r.file).toBeLessThanOrEqual(budget(p.id, tier[i]));
      expect(r.width).toBeGreaterThan(i ? p.sizes[i - 1].width : 0);
      expect(
        Math.abs(r.height - (r.width * large.height) / large.width),
        r.file,
      ).toBeLessThan(1.5);
    });
  }
});
it("checks every scene, cut, camera, material and planned source", () => {
  validateScenes();
  for (const f of Object.values(frames)) validateFrame(f);
  for (const s of scenes) {
    for (const field of [
      s.title,
      s.heading,
      s.copy,
      s.action,
      s.entrance,
      s.exit,
      s.reduced,
      s.tablet,
      s.phase,
    ])
      expect(field.trim()).toBeTruthy();
    expect(s.route.startsWith("/")).toBe(true);
  }
  transitions.forEach((t, i) => {
    expect(t.id).toBe("T" + String(i + 1).padStart(2, "0"));
    expect(t.duration).toBeGreaterThan(0);
    expect(t.frames).toHaveLength(3);
    for (const id of t.frames) expect(byId.has(id)).toBe(true);
  });
  for (const [file, first, count] of [
    ["CAMERA_REFERENCES", "Rig", 10],
    ["3D_PRODUCTION_PLAN", "Surface", 15],
  ] as const) {
    const rows = readFileSync("docs/cinematic/" + file + ".md", "utf8")
      .split("| " + first)[1]
      .split("\n\n")[0]
      .trim()
      .split("\n")
      .slice(2);
    expect(rows).toHaveLength(count);
    expect(new Set(rows.map((x) => x.split("|")[1].trim())).size).toBe(count);
  }
  expect(heroIds).toEqual(["campaign-01", "campaign-02"]);
  for (const id of [...placement.flatMap((x) => x.ids), ...environments]) {
    const p = byId.get(id)!;
    const source = responsiveSource(
      p,
      "/media/",
      "100vw",
      heroIds.includes(id),
    );
    expect(source.loading).toBe(heroIds.includes(id) ? "eager" : "lazy");
    expect(source.srcSet.split(", ")).toHaveLength(3);
    expect(source.srcSet).not.toContain("signature.webp");
  }
});
it("decodes and reconciles all 474 files, rejects duplicate content and orphans", async () => {
  const paths = [photoRoot, campaignRoot].flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.webp$/i.test(f))
      .map((f) => root + "/" + f.replaceAll("\\", "/")),
  );
  expect(paths.sort()).toEqual([...media.values()].sort());
  const inventory = [];
  const hashes = new Set<string>();
  for (const p of plates) {
    const photo = allPhotography.find((x) => x.id === p.id);
    const study = campaigns.find((x) => x.id === p.id);
    for (const [i, r] of p.sizes.entries()) {
      const file = media.get(r.file)!;
      const buf = readFileSync(file);
      const codec = sharp(buf, { failOn: "warning" });
      const meta = await codec.metadata();
      expect([meta.format, meta.width, meta.height, buf.length], file).toEqual([
        "webp",
        r.width,
        r.height,
        r.bytes,
      ]);
      await codec.raw().toBuffer();
      const sha256 = createHash("sha256").update(buf).digest("hex");
      expect(hashes.has(sha256), file).toBe(false);
      hashes.add(sha256);
      inventory.push({
        id: p.id,
        category: photo?.category ?? study?.usage,
        product: photo?.productIds,
        collection: photo?.collectionId,
        source: study?.record ?? photo?.reference,
        alt: p.alt,
        path: file,
        tier: tier[i],
        ...r,
        sha256,
        profile: meta.hasProfile ? "embedded" : meta.space + " (untagged)",
        alpha: meta.hasAlpha,
        budget: budget(p.id, tier[i]),
        scenes: scenes
          .filter((s) =>
            [s.desktop, s.mobile, s.fallback, ...s.support].includes(p.id),
          )
          .map((s) => s.id),
      });
    }
  }
  if (process.env.npm_lifecycle_event === "assets:audit") {
    mkdirSync("test-results", { recursive: true });
    writeFileSync(
      "test-results/assets.json",
      JSON.stringify(
        { inventory, placement, environments, scenes, transitions, frames },
        null,
        2,
      ),
    );
  }
}, 120000);
