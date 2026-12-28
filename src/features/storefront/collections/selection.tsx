"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Chapter } from "./data";

type Props = { model: Chapter; description: string; children: ReactNode };
function Portrait({ item }: { item: Chapter["choices"][number] }) {
  // This view mounts only after a selection. WebKit can fetch the img fallback
  // before the dynamic picture is attached. Match it to the initial orientation.
  const [initial] = useState(() =>
    window.matchMedia("(max-aspect-ratio: 4/5)").matches
      ? item.tall
      : item.wide,
  );
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 4/5)"
        srcSet={item.tall.srcSet}
        width={item.tall.width}
        height={item.tall.height}
        sizes={item.tall.sizes}
      />
      <source
        srcSet={item.wide.srcSet}
        sizes={item.wide.sizes}
        width={item.wide.width}
        height={item.wide.height}
      />
      <img {...initial} alt={initial.alt} />
    </picture>
  );
}

export function Selection({ model, description, children }: Props) {
  const { choices, id, title } = model;
  const [selected, select] = useState(0);
  const [shown, show] = useState(0);
  const [previous, retain] = useState<number | null>(null);
  const [failed, fail] = useState(false);
  const figure = useRef<HTMLElement>(null);
  useEffect(() => {
    const room = figure.current!.closest<HTMLElement>(".room")!;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          room.dataset.entered = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(room);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (previous === null) return;
    const timer = setTimeout(() => retain(null), 550);
    return () => clearTimeout(timer);
  }, [previous, shown]);
  function choose(index: number) {
    retain(null);
    select(index);
    fail(false);
  }
  // Keyed pictures preserve the last loaded source while replacing only the pending request.
  const layers =
    selected !== shown && !failed
      ? [shown, selected]
      : previous === null
        ? [shown]
        : [previous, shown];
  return (
    <>
      <figure
        ref={figure}
        className="chapter-art"
        aria-label={title + " campaign"}
        data-selected={choices[selected - 1]?.id ?? "overview"}
        aria-busy={selected !== shown && !failed}
      >
        {layers.map((index) => (
          <div
            className="plate"
            key={index}
            data-state={
              index === shown
                ? "current"
                : index === selected
                  ? "loading"
                  : "out"
            }
            aria-hidden={index !== shown}
            onLoadCapture={() => {
              if (index === selected && index !== shown) {
                retain(shown);
                show(index);
              }
            }}
            onErrorCapture={() => {
              if (index === selected) {
                fail(true);
                retain(null);
              }
            }}
          >
            {index === 0 ? children : <Portrait item={choices[index - 1]} />}
          </div>
        ))}
        {failed && (
          <figcaption role="status">
            Photograph unavailable for {choices[selected - 1]?.name ?? title}.{" "}
            {shown !== selected && "Previous view retained."}
          </figcaption>
        )}
      </figure>
      <div className="chapter-choice">
        <fieldset>
          <legend className="sf-label">Explore {title}</legend>
          <div className="options">
            {["Overview", ...choices.map((p) => p.name)].map((name, index) => (
              <label key={name}>
                <input
                  name={id}
                  type="radio"
                  value={index}
                  defaultChecked={!index}
                  onChange={(event) => {
                    // WebKit touch activation can leave the checked radio unfocused.
                    event.currentTarget.focus({ preventScroll: true });
                    choose(index);
                  }}
                />
                <span>
                  {choices[index - 1]?.theme && (
                    <small>{choices[index - 1].theme}</small>
                  )}
                  {name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="notes" aria-live="polite" aria-atomic="true">
          <div>
            <p>{description}</p>
            <p className="finish">{model.materials}</p>
          </div>
          {choices.map((p) => (
            <div key={p.id}>
              <h3>
                {p.name} <span>{p.price} · 100 ml</span>
              </h3>
              <p className="family">
                {p.family} · {p.concentration}
              </p>
              <p>{p.description}</p>
              <p className="accord">{p.notes}</p>
              <p className="finish">{p.material}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
