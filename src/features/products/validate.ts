import type { Catalog } from "./types";
function check(valid: boolean, field: string) {
  if (!valid) throw new Error("Invalid catalog field: " + field);
}
function unique(ids: string[], field: string) {
  check(ids.every(Boolean) && new Set(ids).size === ids.length, field);
}
function words(value: string, min: number, max: number) {
  const count = value.trim().split(/\s+/).length;
  return count >= min && count <= max;
}
export function validateCatalog(data: Catalog) {
  const { collections, fragrances, notes, variants, assets, sizes } = data;
  check(
    collections.length === 4 &&
      fragrances.length === 12 &&
      variants.length === 60,
    "counts",
  );
  check(
    sizes.map((s) => s.sizeMl).join() === "10,30,50,100,200",
    "size ladder",
  );
  const identities = [...collections, ...fragrances, ...notes];
  unique(
    [...identities, ...assets].map((x) => x.id),
    "id",
  );
  unique(
    identities.map((x) => x.slug),
    "slug",
  );
  check(
    identities.every(
      (x) =>
        /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.slug) &&
        x.name.trim().length > 0 &&
        x.description.trim().length > 0,
    ),
    "identity",
  );
  unique(
    variants.map((x) => x.sku),
    "sku",
  );
  for (const c of collections)
    check(fragrances.filter((p) => p.collectionId === c.id).length === 3, c.id);
  for (const p of fragrances) {
    check(
      words(p.short, 20, 35) &&
        words(p.description, 100, 160) &&
        words(p.story, 80, 150) &&
        !!p.tagline &&
        !!p.seo.title &&
        !!p.seo.description,
      p.id + " copy",
    );
    const ranks = [p.pyramid.top, p.pyramid.heart, p.pyramid.base];
    const ids = ranks.flat();
    check(
      ranks.every((r) => r.length === 3) &&
        new Set(ids).size === 9 &&
        ids.every((id) => notes.some((n) => n.id === id)) &&
        p.primaryNotes.length === 3 &&
        p.primaryNotes.every((n) => ids.includes(n)),
      p.id + " notes",
    );
    const scores = Object.values(p.characteristics);
    check(
      scores.length === 7 &&
        scores.every((v) => Number.isInteger(v) && v >= 1 && v <= 5),
      p.id + " traits",
    );
    check(
      Object.values(p.palette).every((c) => /^#[0-9A-F]{6}$/.test(c)),
      p.id + " palette",
    );
    const list = variants
      .filter((v) => v.productId === p.id)
      .sort((a, b) => a.sizeMl - b.sizeMl);
    check(
      list.length === 5 &&
        list[0].price.amount === p.priceRange.min &&
        list[4].price.amount === p.priceRange.max,
      p.id + " range",
    );
    for (const [i, v] of list.entries()) {
      const a = v.price.amount,
        prev = list[i - 1];
      check(
        v.sizeMl === sizes[i].sizeMl &&
          v.sku === "VNT-" + p.prefix + "-" + String(v.sizeMl).padStart(3, "0"),
        p.id + " variant",
      );
      check(
        Number.isSafeInteger(a) &&
          a > 0 &&
          v.price.currency === "USD" &&
          (!prev ||
            (a > prev.price.amount &&
              a * prev.sizeMl < prev.price.amount * v.sizeMl)),
        v.sku + " price",
      );
    }
    check(
      assets.some((a) => a.productId === p.id && a.role === "campaign"),
      p.id + " campaign",
    );
  }
  for (const a of assets) {
    check(
      fragrances.some(
        (p) => p.id === a.productId && p.collectionId === a.collectionId,
      ) && !!a.alt,
      a.id + " relationship",
    );
    check(
      a.status === "Planned"
        ? [a.path, a.bytes, a.width, a.height, a.method, a.format].every(
            (x) => x === null,
          ) && a.approval === "Pending"
        : a.bytes > 0 &&
            a.width > 0 &&
            a.height > 0 &&
            a.path.startsWith("docs/products/") &&
            !a.path.includes("..") &&
            a.path.endsWith("." + a.format) &&
            !!a.method &&
            ["Optimized", "Concept", "Generated", "Ready"].includes(a.status) &&
            (a.status !== "Ready" || a.approval === "Approved for digital use"),
      a.id + " availability",
    );
  }
}
