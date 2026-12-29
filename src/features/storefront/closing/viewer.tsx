"use client";
import { useState } from "react";
import { DeferredCampaign } from "@/components/storefront/deferred";
import type { CSSProperties } from "react";
import type { CasePlate } from "./gift";

type Props = {
  plates: CasePlate[];
  captions: readonly string[];
  review: boolean;
};
export function CaseViewer(props: Props) {
  return (
    <div className="gift-live">
      <DeferredCampaign
        margin="0px"
        alt={props.plates[0].alt}
        style={
          { "--ratio-wide": "3 / 2", "--ratio-tall": "3 / 2" } as CSSProperties
        }
      >
        <CaseStudy {...props} />
      </DeferredCampaign>
    </div>
  );
}

const labels = ["Closed case", "Open case"];
function CaseStudy({ plates, captions, review }: Props) {
  const [selected, select] = useState(0);
  const [loaded, setLoaded] = useState([false, false]);
  const [failed, setFailed] = useState([false, false]);
  const [still, setStill] = useState(false);
  const [guides, setGuides] = useState(false);
  const [sources, setSources] = useState<string[]>([]);
  const other = 1 - selected;
  const visible = loaded[selected] ? selected : loaded[other] ? other : null;
  const missing = failed[selected];
  const requested = missing ? other : selected;
  function mark(set: typeof setLoaded, index: number, value: boolean) {
    set((old) => old.map((previous, i) => (i === index ? value : previous)));
  }
  function choose(i: number) {
    if (i === selected) return;
    mark(setFailed, i, false);
    select(i);
  }
  const inset = ([left, top, right, bottom]: readonly number[]) =>
    [top, 100 - right, 100 - bottom, left].map((n) => n + "%").join(" ");
  return (
    <div className="case-study" data-still={still} data-guides={guides}>
      <figure>
        <div className="case-stage">
          {plates.map(
            ({ bounds, safe, ...plate }, i) =>
              !failed[i] &&
              (i === requested || loaded[i]) && (
                <picture
                  key={plate.src}
                  data-visible={i === visible}
                  aria-hidden={i !== visible}
                >
                  <img
                    {...plate}
                    loading="eager"
                    onLoad={(event) => {
                      mark(setLoaded, i, true);
                      if (review) {
                        const el = event.currentTarget;
                        const value =
                          el.currentSrc.split("/").at(-1) +
                          " · " +
                          el.naturalWidth +
                          " × " +
                          el.naturalHeight;
                        setSources((old) =>
                          Object.assign([...old], { [i]: value }),
                        );
                      }
                    }}
                    onError={() => {
                      mark(setLoaded, i, false);
                      mark(setFailed, i, true);
                    }}
                  />
                  {review && (
                    <>
                      <span
                        className="case-bounds"
                        style={{ inset: inset(bounds) }}
                      />
                      <span
                        className="case-safe"
                        style={{ inset: inset(safe) }}
                      />
                    </>
                  )}
                </picture>
              ),
          )}
          {visible === null && (
            <span className="case-alternative">{plates[selected].alt}</span>
          )}
        </div>
        <figcaption aria-live="polite">
          {visible !== null ? labels[visible] : ""}
        </figcaption>
      </figure>
      <fieldset className="case-controls">
        <legend className="sf-label">Presentation case</legend>
        {labels.map((name, i) => (
          <label key={name}>
            <input
              type="radio"
              name="gift-case"
              checked={selected === i}
              onChange={() => choose(i)}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <p className="case-status" role="status">
        {missing
          ? "Photograph unavailable. " +
            (visible !== null
              ? "The available view is shown."
              : "The case description remains available.")
          : selected !== visible
            ? "Loading case photograph…"
            : ""}
      </p>
      {missing && (
        <button type="button" onClick={() => mark(setFailed, selected, false)}>
          Retry photograph
        </button>
      )}
      <details className="gift-material">
        <summary>Presentation details</summary>
        <p>{captions[selected]}</p>
      </details>
      {review && (
        <div id="gift-review" className="closing-review" tabIndex={-1}>
          <output>
            {visible !== null ? sources[visible] : "Waiting for photograph"}
          </output>
          <button
            type="button"
            aria-pressed={still}
            onClick={() => setStill(!still)}
          >
            Still case
          </button>
          <button
            type="button"
            aria-pressed={guides}
            onClick={() => setGuides(!guides)}
          >
            Case framing
          </button>
          <button
            type="button"
            onClick={() => {
              mark(setLoaded, selected, false);
              mark(setFailed, selected, true);
            }}
          >
            Simulate case failure
          </button>
          <button
            type="button"
            onClick={() => {
              setFailed([false, false]);
              select(0);
              setGuides(false);
              setStill(false);
            }}
          >
            Reset case
          </button>
        </div>
      )}
    </div>
  );
}
