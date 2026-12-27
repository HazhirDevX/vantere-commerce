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
        <div className={zoom ? "loupe enlarged" : "loupe"} key={current.id}>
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
  mode?: "dark" | "light" | "lineup" | "elements" | "heroes";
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
    lineup: { id: "lineup", label: "Nine fragrances", orders: [1] },
    heroes: { id: "collection-heroes", label: "Campaigns", orders: [1] },
  };
  const { id, label, orders } = views[mode];
  return (
    <section id={id} data-theme={mode === "light" ? "light" : undefined}>
      <small>{label} / Alignment</small>
      <h2 className="type-h2">
        {mode === "lineup"
          ? "One silhouette, nine finishes"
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
