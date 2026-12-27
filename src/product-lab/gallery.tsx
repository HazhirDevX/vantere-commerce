"use client";
import { useRef, useState } from "react";
import type { Photo } from "@/features/products/types";
import "./gallery.css";
function Print({
  photo,
  preview = false,
  thumb = false,
}: {
  photo: Photo;
  thumb?: boolean;
  preview?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const url = (file: string) => "/product-lab/media/" + file;
  if (failed) return <span role="status">Image unavailable · {photo.alt}</span>;
  const src = thumb
    ? photo.renditions[0].file
    : preview
      ? photo.renditions[1].file
      : photo.file;
  // The development route serves pre-encoded sizes, including a separate thumbnail.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(node) => {
        if (node?.complete && !node.naturalWidth) setFailed(true);
      }}
      src={url(src)}
      srcSet={
        thumb || preview
          ? undefined
          : photo.renditions
              .map((r) => url(r.file) + " " + r.width + "w")
              .join(", ")
      }
      sizes={thumb || preview ? undefined : "(max-width: 800px) 100vw, 88vw"}
      width={photo.width}
      height={photo.height}
      loading="lazy"
      alt={photo.alt}
      onError={() => setFailed(true)}
    />
  );
}
export function Gallery({
  photos,
  title,
}: {
  photos: readonly Photo[];
  title: string;
}) {
  const [at, select] = useState(0);
  const [zoom, toggle] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const current = photos[at];
  const start = useRef<[number, number] | null>(null);
  const swipe = {
    onTouchStart(e: React.TouchEvent) {
      const t = e.touches[0];
      start.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e: React.TouchEvent) {
      const point = start.current;
      start.current = null;
      if (!point || zoom || e.touches.length) return;
      const t = e.changedTouches[0],
        dx = t.clientX - point[0],
        dy = t.clientY - point[1];
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy))
        move(dx < 0 ? 1 : -1);
    },
  };
  const move = (by: number) => {
    toggle(false);
    select((v) => (v + by + photos.length) % photos.length);
  };
  function choose(n: number) {
    select(n);
    toggle(false);
  }
  const controls =
    photos.length === 1 ? (
      <p>Front reference · Further views in progress</p>
    ) : (
      <div className="transport">
        <button type="button" onClick={() => move(-1)}>
          ← Previous
        </button>
        <span aria-live="polite">
          {at + 1} / {photos.length} · {current.category}
        </span>
        <button type="button" onClick={() => move(1)}>
          Next →
        </button>
      </div>
    );
  return (
    <div
      className="exhibit"
      ref={(node) => {
        if (node) node.dataset.ready = "true";
      }}
      role="group"
      aria-label={title + " gallery"}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <button
        type="button"
        className="heroPrint"
        {...swipe}
        aria-label={"Full screen ↗ " + title}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          ref.current?.showModal();
        }}
      >
        <Print key={current.id} photo={current} />
        <span>Full screen ↗</span>
      </button>
      {controls}
      <div className="film">
        {photos.map((p, i) => (
          <button
            type="button"
            key={p.id}
            aria-label={"Show " + p.category}
            aria-pressed={i === at}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              choose(i);
            }}
          >
            <Print photo={p} thumb />
          </button>
        ))}
      </div>
      <p className="type-caption">{current.description}</p>
      <small>
        {current.ratio} · {current.rawWidth ?? current.nativeWidth} ×{" "}
        {current.rawHeight ?? current.nativeHeight} native · {current.width} ×{" "}
        {current.height} WebP · {current.status} · {current.angle} ·{" "}
        {Math.round(current.bytes / 1024)} KiB
      </small>
      <dialog
        ref={ref}
        aria-label={title + " image viewer"}
        onClose={() => toggle(false)}
      >
        <div className="transport">
          <button onClick={() => toggle(!zoom)} aria-pressed={zoom}>
            {zoom ? "Fit image" : "Zoom in"}
          </button>
          <span>{title}</span>
          <button onClick={() => ref.current?.close()}>Close ×</button>
        </div>
        <div
          {...swipe}
          className={zoom ? "loupe enlarged" : "loupe"}
          key={current.id}
        >
          <Print photo={current} />
        </div>
        {controls}
      </dialog>
    </div>
  );
}
export function Comparison({
  photos,
  mode = "dark",
}: {
  photos: readonly Photo[];
  mode?: "dark" | "light" | "lineup" | "elements" | "heroes" | "passions";
}) {
  const views = {
    dark: { id: "comparison", label: "Les Ombres", orders: [1, 3, 4, 6, 9] },
    light: {
      id: "light-comparison",
      label: "La Lumière",
      orders: [1, 2, 3, 4, 6, 7, 8, 9],
    },
    elements: {
      id: "elements-comparison",
      label: "Les Éléments",
      orders: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
    passions: {
      id: "passions-comparison",
      label: "Les Passions",
      orders: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
    lineup: { id: "lineup", label: "Twelve fragrances", orders: [1] },
    heroes: { id: "collection-heroes", label: "Campaigns", orders: [1] },
  };
  const { id, label, orders } = views[mode];
  return (
    <section id={id} data-theme={mode === "light" ? "light" : undefined}>
      <small>{label} / Alignment</small>
      <h2 className="type-h2">
        {mode === "lineup"
          ? "One silhouette, twelve finishes"
          : mode === "heroes"
            ? "Collection campaigns"
            : "Across the collection"}
      </h2>
      {orders.map((no) => {
        const set = photos.filter(
          (p) =>
            (p.group === "collection") === (mode === "heroes") &&
            p.order === no,
        );
        if (!set.length) return null;
        return (
          <div key={no}>
            <h3 className="type-h4">{set[0].category}</h3>
            <div className="proofs">
              {set.map((p) => (
                <figure key={p.id}>
                  <Print photo={p} preview />
                  <figcaption>{p.alt.split(" — ")[0]}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        );
      })}
      <a href="#folio">Return to contents ↑</a>
    </section>
  );
}
type Choice = { id: string; name: string };
const comparisons: Record<string, (p: Photo) => boolean> = {
  Fronts: (p) => p.group !== "collection" && p.order === 1,
  Packaging: (p) => p.group !== "collection" && p.order === 4,
  "Open cases": (p) => p.group !== "collection" && p.order === 5,
  Details: (p) => p.group !== "collection" && p.order === 6,
  Cinematic: (p) => p.group !== "collection" && p.order === 9,
  "Desktop and mobile": (p) =>
    p.group === "collection" ? p.order <= 2 : p.order >= 9,
  "Collection heroes": (p) => p.group === "collection" && p.order === 1,
  "Collection campaigns": (p) => p.group === "collection",
  "All photographs": () => true,
};
const orientation = (p: Photo) =>
  p.width === p.height
    ? "Square"
    : p.width > p.height
      ? "Landscape"
      : "Portrait";
export function Library({
  photos,
  collections,
  products,
}: {
  photos: readonly Photo[];
  collections: readonly Choice[];
  products: readonly Choice[];
}) {
  const [mode, setMode] = useState("Fronts");
  const [collection, setCollection] = useState("");
  const [product, setProduct] = useState("");
  const [category, setCategory] = useState("");
  const [shape, setShape] = useState("");
  const [status, setStatus] = useState("");
  const options = (values: string[]) =>
    [...new Set(values)].map((name) => ({ id: name, name }));
  const field = (
    label: string,
    value: string,
    set: (v: string) => void,
    items: readonly Choice[],
    any = true,
  ) => (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {any && <option value="">All</option>}
        {items.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
  const matches = photos.filter(
    (p) =>
      comparisons[mode](p) &&
      (!collection || p.collectionId === collection) &&
      (!product || p.productIds.includes(product)) &&
      (!shape || shape === orientation(p)) &&
      (!status || p.completion === status) &&
      (!category || p.category === category),
  );
  return (
    <section id="compare-library">
      <small>Archive / Four collections</small>
      <h2 className="type-h2">Compare photographs</h2>
      <div className="filters">
        {field(
          "Comparison",
          mode,
          setMode,
          options(Object.keys(comparisons)),
          false,
        )}
        {field("Collection", collection, setCollection, collections)}
        {field("Fragrance", product, setProduct, products)}
        {field(
          "Category",
          category,
          setCategory,
          options(photos.map((p) => p.category)),
        )}
        {field(
          "Orientation",
          shape,
          setShape,
          options(photos.map(orientation)),
        )}
        {field(
          "Completion",
          status,
          setStatus,
          options(photos.map((p) => p.completion)),
        )}
        <button
          type="button"
          onClick={() => {
            setMode("All photographs");
            setCollection("");
            setProduct("");
            setShape("");
            setCategory("");
            setStatus("");
          }}
        >
          Clear filters
        </button>
      </div>
      <p role="status">
        {matches.length} photographs
        {matches.length === 0
          ? " · Clear filters or choose another comparison."
          : ""}
      </p>
      <div className="proofs archive">
        {matches.map((p) => (
          <figure key={p.id}>
            <a
              href={
                "#" +
                (p.group === "collection"
                  ? [
                      "campaign",
                      "light-campaign",
                      "elements-campaign",
                      "passions-campaign",
                    ][Number(p.collectionId?.slice(-1)) - 1]
                  : p.group)
              }
            >
              <Print photo={p} preview />
            </a>
            <figcaption>
              {p.alt.split(" — ")[0]} · {p.category}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
