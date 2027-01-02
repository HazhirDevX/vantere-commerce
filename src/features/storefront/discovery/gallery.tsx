"use client";
import { flushSync } from "react-dom";
import { useRef, useState, type ReactNode } from "react";
import type { Signature } from "./data";
import { Photography, media } from "./photography";

export function Gallery({
  products,
  groups,
  review,
  experience,
  ownAnchor = true,
}: {
  products: Signature[];
  groups: { slug: string; title: string }[];
  review: boolean;
  experience?: Record<string, ReactNode>;
  ownAnchor?: boolean;
}) {
  const [filter, setFilter] = useState("");
  const [selected, select] = useState<Signature>();
  const [still, setStill] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const visible = products.filter((p) => !filter || p.group === filter);
  function open(p: Signature, element: HTMLElement) {
    trigger.current = element;
    flushSync(() => select(p));
    dialog.current!.showModal();
  }
  function move(step: number) {
    const at = visible.findIndex((p) => p.id === selected?.id);
    select(visible[(at + step + visible.length) % visible.length]);
    dialog.current!.scrollTop = 0;
  }
  return (
    <div
      id={ownAnchor ? "signatures" : undefined}
      tabIndex={ownAnchor ? -1 : undefined}
      data-still={still}
    >
      {review && (
        <div className="bench" id="signature-review">
          <label>
            Inspect fragrance{" "}
            <select
              value=""
              onChange={(e) => {
                const p = products.find((v) => v.id === e.target.value);
                if (p) {
                  setFilter("");
                  open(p, e.currentTarget);
                }
              }}
            >
              <option value="">Choose</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name}
                </option>
              ))}
            </select>
          </label>
          <button aria-pressed={still} onClick={() => setStill(!still)}>
            Still gallery
          </button>
          <button
            onClick={() => {
              setFilter("");
              setStill(false);
            }}
          >
            Reset discovery
          </button>
        </div>
      )}
      <noscript>
        <style>{".scent-filters,.bench{display:none!important}"}</style>
      </noscript>
      <div
        className="scent-filters"
        role="group"
        aria-label="Filter by collection"
      >
        {[{ slug: "", title: "All fragrances" }, ...groups].map((g) => (
          <button
            key={g.slug}
            aria-pressed={filter === g.slug}
            onClick={() => setFilter(g.slug)}
          >
            {g.title}
          </button>
        ))}
        <span role="status">{visible.length} fragrances</span>
      </div>
      <ul className="shelf">
        {visible.map((p) => {
          const photo = p.photos[0],
            reference = p.variants.find((v) => v.size === 100)!;
          return (
            <li key={p.id}>
              <details>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    open(p, e.currentTarget);
                  }}
                  aria-haspopup="dialog"
                >
                  <picture>
                    <img
                      loading="lazy"
                      decoding="async"
                      width="240"
                      height="300"
                      alt={photo.alt}
                      src={media + photo.thumb}
                      srcSet={
                        media +
                        photo.thumb +
                        " 240w, " +
                        media +
                        photo.medium +
                        " " +
                        photo.mid +
                        "w"
                      }
                      sizes="(min-width:75rem) 22vw,(min-width:47rem) 30vw, 46vw"
                    />
                  </picture>
                  <span className="sf-label">{p.collection}</span>
                  <strong>{p.name}</strong>
                  <span>{p.family}</span>
                  <span className="shelf-price">
                    {reference.price} · {reference.label}{" "}
                    <span aria-hidden="true">↗</span>
                  </span>
                </summary>
                <p>{p.description}</p>
                {p.variants.map((v) => (
                  <p key={v.sku}>
                    {v.label} · {v.price}
                  </p>
                ))}
              </details>
            </li>
          );
        })}
      </ul>
      <dialog
        ref={dialog}
        aria-labelledby="scent-name"
        className="scent-dialog"
        onClose={() => {
          select(undefined);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <div className="scent-bar">
          <button onClick={() => move(-1)} aria-label="Previous fragrance">
            <span aria-hidden="true">←</span> Previous
          </button>
          <span aria-live="polite">
            {selected && visible.findIndex((p) => p.id === selected.id) + 1} /{" "}
            {visible.length}
          </span>
          <button onClick={() => move(1)} aria-label="Next fragrance">
            Next <span aria-hidden="true">→</span>
          </button>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Close fragrance"
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        {selected && (
          <Detail
            key={selected.id}
            product={selected}
            review={review}
            experience={experience?.[selected.id]}
          />
        )}
      </dialog>
    </div>
  );
}

function Detail({
  product: p,
  review,
  experience,
}: {
  product: Signature;
  review: boolean;
  experience?: ReactNode;
}) {
  const [size, setSize] = useState(100);
  const current = p.variants.find((v) => v.size === size)!;
  return (
    <div className="scent-detail">
      {experience ?? <Photography product={p} review={review} />}
      <div className="scent-copy">
        <p className="sf-label">{p.collection}</p>
        <h3 id="scent-name" aria-live="polite">
          {p.name}
        </h3>
        <p>
          {p.concentration} · {p.family}
        </p>
        <p>{p.description}</p>
        <p>
          <span className="sf-label">Key notes</span>
          {p.notes}
        </p>
        <fieldset>
          <legend className="sf-label">Bottle size</legend>
          {p.variants.map((v) => (
            <label key={v.sku}>
              <input
                type="radio"
                name="scent-size"
                checked={size === v.size}
                value={v.sku}
                onChange={() => setSize(v.size)}
              />
              {v.label}
            </label>
          ))}
        </fieldset>
        <output aria-live="polite" aria-atomic="true">
          {current.price} <small>USD · {current.label}</small>
        </output>
        {review && (
          <p className="bench">
            {p.id} · {current.sku} · {current.price}
          </p>
        )}
      </div>
    </div>
  );
}
