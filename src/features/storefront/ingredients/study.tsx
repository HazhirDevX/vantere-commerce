"use client";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { DeferredCampaign } from "@/components/storefront/deferred";
import type { responsiveSource } from "@/features/cinematic/delivery";
import type { Frame } from "@/features/cinematic/types";

type Plate = ReturnType<typeof responsiveSource> & { id: string; frame: Frame };
export function LayerStudy({
  plates,
  labels,
  review,
  children,
}: {
  plates: Plate[];
  labels: string[];
  review: boolean;
  children: ReactNode;
}) {
  const [layer, select] = useState(0);
  const [still, setStill] = useState(false);
  const [guides, setGuides] = useState(false);
  const radios = useRef<HTMLFieldSetElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  function change(index: number) {
    panels.current
      ?.querySelectorAll("details[open]")
      .forEach((note) => note.removeAttribute("open"));
    select(index);
  }
  return (
    <div className="ingredient-layout" data-still={still} data-guides={guides}>
      <p className="ingredient-kicker sf-label">
        The Ingredients{" "}
        <a href="#ingredient-layers">
          Explore the notes <span aria-hidden="true">↓</span>
        </a>
      </p>
      <fieldset
        id="ingredient-layers"
        className="ingredient-layers"
        ref={radios}
      >
        <legend className="sf-label">Fragrance pyramid</legend>
        {labels.map((label, i) => (
          <label key={label}>
            <input
              type="radio"
              name="noctis-layer"
              value={i}
              checked={layer === i}
              onChange={() => change(i)}
            />
            <span aria-hidden="true">0{i + 1}</span>
            {label}
          </label>
        ))}
      </fieldset>
      <noscript>
        <style>
          {
            ".ingredient-square picture{opacity:1!important}.ingredient-image-caption,.sf-deferred .ingredient-photo-status{display:none!important}"
          }
        </style>
      </noscript>
      <div className="ingredient-image">
        <DeferredCampaign
          style={{ "--ratio-wide": "1", "--ratio-tall": "1" } as CSSProperties}
          alt={plates[0].alt}
        >
          <LayerPhotos plates={plates} layer={layer} review={review} />
        </DeferredCampaign>
        <noscript>
          <p className="ingredient-photo-status">Top Notes photograph</p>
        </noscript>
      </div>
      <div className="ingredient-panels" ref={panels}>
        {children}
      </div>
      {review && (
        <div id="ingredient-review" className="ingredient-meta">
          <button aria-pressed={still} onClick={() => setStill(!still)}>
            Still ingredients
          </button>
          <button aria-pressed={guides} onClick={() => setGuides(!guides)}>
            Ingredient framing
          </button>
          <button
            onClick={() => {
              change(0);
              setStill(false);
              setGuides(false);
              radios.current?.querySelector("input")?.focus();
            }}
          >
            Reset ingredients
          </button>
        </div>
      )}
    </div>
  );
}

function LayerPhotos({
  plates,
  layer,
  review,
}: {
  plates: Plate[];
  layer: number;
  review: boolean;
}) {
  const [shown, setShown] = useState<number | null>(null);
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const [failure, fail] = useState<number | null>(null);
  const [sources, inspect] = useState<Record<number, string>>({});
  const previousLayer = useRef(layer);
  useLayoutEffect(() => {
    if (previousLayer.current !== layer) {
      previousLayer.current = layer;
      setOutgoing(null);
    }
  }, [layer]);
  const unavailable = failure === layer;
  const target = unavailable ? (shown ?? (layer === 0 ? null : 0)) : layer;
  const loading = shown !== layer && !unavailable;
  return (
    <>
      <div className="ingredient-square">
        {plates.map(
          ({ id, frame, ...props }, index) =>
            (index === target || index === shown || index === outgoing) && (
              <picture
                key={id}
                data-visible={index === shown}
                aria-hidden={shown !== null && index !== shown}
              >
                <img
                  {...props}
                  loading="eager"
                  onLoad={(event) => {
                    if (index === target && index !== shown) {
                      setOutgoing(shown);
                      setShown(index);
                    }
                    if (review) {
                      const img = event.currentTarget;
                      inspect((old) => ({
                        ...old,
                        [index]:
                          img.currentSrc.split("/").at(-1) +
                          " · " +
                          img.naturalWidth +
                          " × " +
                          img.naturalHeight,
                      }));
                    }
                  }}
                  onError={() => {
                    if (index === target) {
                      fail(layer);
                      if (shown === index) setShown(null);
                    }
                  }}
                />
                {review && (
                  <span
                    className="ingredient-bounds"
                    style={{
                      inset: [
                        frame.bounds[1],
                        100 - frame.bounds[2],
                        100 - frame.bounds[3],
                        frame.bounds[0],
                      ]
                        .map((v) => v + "%")
                        .join(" "),
                    }}
                  />
                )}
              </picture>
            ),
        )}
        {shown === null && (
          <span className="ingredient-image-caption">
            {unavailable ? "Photograph unavailable" : plates[layer].alt}
          </span>
        )}
      </div>

      <p className="ingredient-photo-status" role="status">
        {unavailable
          ? shown !== null
            ? "Photograph unavailable · previous view retained"
            : "Photograph unavailable · opening view used if available"
          : loading
            ? "Loading the selected photograph…"
            : ""}
      </p>
      {review && (
        <div className="ingredient-meta">
          <span>{shown !== null ? sources[shown] : null}</span>
          <button onClick={() => fail(layer)}>
            Simulate ingredient image failure
          </button>
          {unavailable && (
            <button
              onClick={() => {
                fail(null);
              }}
            >
              Retry ingredient photograph
            </button>
          )}
        </div>
      )}
    </>
  );
}
