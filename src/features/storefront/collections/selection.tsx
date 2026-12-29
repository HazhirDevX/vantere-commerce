"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { Chapter } from "./data";
import { homepageMotions } from "@/features/cinematic/homepage-motion";
import { transitions } from "@/features/cinematic/transitions";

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
  const [motionCut, setMotionCut] = useState("");
  const [motionDuration, setMotionDuration] = useState(520);
  const figure = useRef<HTMLElement>(null);
  const release = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (release.current !== null) window.clearTimeout(release.current);
    },
    [],
  );
  function choose(index: number) {
    if (release.current !== null) window.clearTimeout(release.current);
    release.current = null;
    const cut = homepageMotions.find(
      (item) =>
        item.mode === "selection" &&
        item.target === id &&
        item.fromSelection === shown &&
        item.toSelection === index,
    );
    const referenceDuration = cut
      ? (transitions.find((item) => item.id === cut.id)?.duration ?? 520)
      : 520;
    const duration = Math.min(referenceDuration, 650);
    const rate = Number(
      document.querySelector<HTMLElement>(".store")?.dataset.motionRate ?? "1",
    );
    setMotionCut(cut?.id ?? "selection");
    setMotionDuration(
      duration / (Number.isFinite(rate) && rate > 0 ? rate : 1),
    );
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
        data-motion-transition={motionCut || undefined}
        style={
          {
            "--motion-selection-duration": `${motionDuration}ms`,
          } as CSSProperties
        }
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
                show(index);
                const direct =
                  matchMedia("(prefers-reduced-motion: reduce)").matches ||
                  matchMedia("(max-width: 45.99rem)").matches;
                if (direct) {
                  retain(null);
                  figure.current?.removeAttribute("data-motion-transition");
                  return;
                }
                retain(shown);
                release.current = window.setTimeout(() => {
                  release.current = null;
                  retain(null);
                  figure.current?.removeAttribute("data-motion-transition");
                }, motionDuration);
              }
            }}
            onErrorCapture={() => {
              if (index === selected) {
                fail(true);
                retain(null);
                if (release.current !== null)
                  window.clearTimeout(release.current);
                release.current = null;
                figure.current?.removeAttribute("data-motion-transition");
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
