"use client";

import { useEffect, useState } from "react";
import {
  motionDirections,
  type MotionDirection,
} from "@/features/cinematic/homepage-motion";
import type { MotionReviewStudy } from "@/features/cinematic/motion-review";

const tokenMs = {
  "--instant": 100,
  "--micro": 180,
  "--standard": 300,
  "--entrance": 420,
  "--overlay-in": 320,
  "--overlay-out": 200,
  "--reveal": 720,
  "--cinema": 1200,
  "--motion-section": 650,
  "--motion-photo": 520,
} as const;

function applySpeed(rate: number) {
  const root = document.documentElement;
  for (const [name, fallback] of Object.entries(tokenMs)) {
    root.style.setProperty(name, `${Math.round(fallback / rate)}ms`);
  }
  const store = document.querySelector<HTMLElement>(".store");
  if (store) store.dataset.motionRate = String(rate);
  const hero = document.querySelector<HTMLElement>(".cut");
  if (hero) {
    hero.style.setProperty("--trace", `${Math.round(850 / rate)}ms`);
    hero.style.setProperty("--shine", `${Math.round(760 / rate)}ms`);
  }
  document.dispatchEvent(new Event("vantere:motion-setting"));
}

function setRadio(sectionId: string, index: number) {
  const input = document.querySelector<HTMLInputElement>(
    `#${sectionId} input[type="radio"][value="${index}"]`,
  );
  if (!input) return false;
  if (!input.checked) input.click();
  return true;
}

export function MotionReview({
  studies,
}: {
  studies: readonly MotionReviewStudy[];
}) {
  const [selectedId, selectId] = useState(studies[0]?.id ?? "T01");
  const [direction, setDirection] = useState<MotionDirection>("cinematic");
  const [rate, setRate] = useState("1");
  const [staticPreview, setStaticPreview] = useState(false);
  const [status, setStatus] = useState("");
  const selected =
    studies.find((study) => study.id === selectedId) ?? studies[0];

  useEffect(() => {
    const root = document.documentElement;
    const original = new Map<string, string>();
    for (const name of Object.keys(tokenMs)) {
      original.set(name, getComputedStyle(root).getPropertyValue(name));
    }
    const store = document.querySelector<HTMLElement>(".store");
    const oldDirection = store?.dataset.motionConcept;
    const oldRate = store?.dataset.motionRate;
    const hero = document.querySelector<HTMLElement>(".cut");
    const oldTrace = hero?.style.getPropertyValue("--trace");
    const oldShine = hero?.style.getPropertyValue("--shine");
    store?.setAttribute("data-motion-concept", "cinematic");
    applySpeed(1);
    return () => {
      for (const [name, value] of original) {
        if (value) root.style.setProperty(name, value.trim());
        else root.style.removeProperty(name);
      }
      if (store) {
        if (oldDirection) store.dataset.motionConcept = oldDirection;
        else delete store.dataset.motionConcept;
        if (oldRate) store.dataset.motionRate = oldRate;
        else delete store.dataset.motionRate;
        delete store.dataset.motionPreviewStatic;
      }
      if (hero) {
        if (oldTrace) hero.style.setProperty("--trace", oldTrace);
        else hero.style.removeProperty("--trace");
        if (oldShine) hero.style.setProperty("--shine", oldShine);
        else hero.style.removeProperty("--shine");
      }
    };
  }, []);

  useEffect(() => {
    const store = document.querySelector<HTMLElement>(".store");
    if (store) store.dataset.motionConcept = direction;
  }, [direction]);

  useEffect(() => {
    applySpeed(Number(rate));
  }, [rate]);

  function previewReducedMotion() {
    const store = document.querySelector<HTMLElement>(".store");
    const hero = document.querySelector<HTMLElement>(".cut");
    const next = !staticPreview;
    setStaticPreview(next);
    store?.toggleAttribute("data-motion-preview-static", next);
    store?.dispatchEvent(new Event("vantere:motion-setting"));
    hero?.toggleAttribute("data-static", next);
    hero?.dispatchEvent(new Event("motionchange"));
    hero?.dispatchEvent(new Event("settle"));
    setStatus(
      next
        ? "Static motion preview on. Content and controls remain available."
        : "Standard motion preview restored.",
    );
  }

  function prepareSelection(index: number | undefined, label: string) {
    if (index === undefined || !setRadio(selected.target, index)) {
      setStatus("The mapped native selection was not found.");
      return;
    }
    setStatus(
      `${label} selected. The section keeps the last decoded photograph until the next one is ready.`,
    );
  }

  function play() {
    if (selected.mode === "selection") {
      const source = selected.fromSelection;
      const destination = selected.toSelection;
      if (source === undefined || destination === undefined) {
        setStatus("This selection study has no mapped radio pair.");
        return;
      }
      const active = document.querySelector<HTMLInputElement>(
        `#${selected.target} input[type="radio"]:checked`,
      );
      if (active?.value !== String(source)) {
        prepareSelection(source, `${selected.source} source`);
        return;
      }
      prepareSelection(destination, `${selected.destination} destination`);
      return;
    }
    document.dispatchEvent(
      new CustomEvent("vantere:motion-replay", {
        detail: { id: selected.id },
      }),
    );
    setStatus(
      selected.mode === "opening"
        ? "The existing hero opening was replayed. Scrolling and both actions remain available."
        : `${selected.id} replayed at #${selected.target}. Native scrolling was preserved.`,
    );
  }

  function inspect() {
    const active = document
      .getAnimations()
      .filter((animation) =>
        ["running", "pending"].includes(animation.playState),
      );
    const image = document.querySelector<HTMLImageElement>(
      ".chapter-art [data-state='current'] img, .ingredient-square [data-visible='true'] img, .case-stage [data-visible='true'] img, .cut img",
    );
    setStatus(
      `${active.length} active animations · ${image?.currentSrc.split("/").pop() ?? "No selected photograph"} · ${matchMedia("(prefers-reduced-motion: reduce)").matches || staticPreview ? "reduced preview" : direction + " direction"} · ${rate}× review speed`,
    );
  }

  function reset() {
    setDirection("cinematic");
    selectId("T01");
    setRate("1");
    setStaticPreview(false);
    document
      .querySelectorAll<HTMLElement>("section[data-motion-state]")
      .forEach((section) => {
        delete section.dataset.motionState;
        delete section.dataset.motionReplay;
      });
    const store = document.querySelector<HTMLElement>(".store");
    store?.removeAttribute("data-motion-preview-static");
    const hero = document.querySelector<HTMLElement>(".cut");
    hero?.removeAttribute("data-static");
    hero?.dispatchEvent(new Event("motionchange"));
    hero?.dispatchEvent(new Event("settle"));
    setStatus(
      "Motion review reset. The selected photographs and page position are unchanged.",
    );
  }

  if (!selected) return null;

  return (
    <section className="motion-review" aria-labelledby="motion-review-title">
      <h3 id="motion-review-title">Cinematic motion</h3>
      <fieldset className="motion-directions">
        <legend>Motion direction</legend>
        {motionDirections.map((item) => (
          <label key={item.id}>
            <input
              type="radio"
              name="motion-direction"
              value={item.id}
              checked={direction === item.id}
              onChange={() => setDirection(item.id)}
            />
            <span>{item.title}</span>
          </label>
        ))}
      </fieldset>
      <p>
        {motionDirections.find((item) => item.id === direction)?.description}
      </p>

      <label className="motion-speed">
        Review playback speed
        <select value={rate} onChange={(event) => setRate(event.target.value)}>
          <option value="0.25">0.25×</option>
          <option value="0.5">0.5×</option>
          <option value="1">1×</option>
          <option value="1.5">1.5×</option>
        </select>
      </label>

      <label className="motion-study-select">
        Transition study
        <select
          value={selected.id}
          onChange={(event) => selectId(event.target.value)}
        >
          {studies.map((study) => (
            <option key={study.id} value={study.id}>
              {study.id} · {study.title}
            </option>
          ))}
        </select>
      </label>

      <dl className="motion-study-facts">
        <div>
          <dt>Reference time</dt>
          <dd>{selected.duration} ms</dd>
        </div>
        <div>
          <dt>Current mapping</dt>
          <dd>{selected.status}</dd>
        </div>
        <div>
          <dt>From / to</dt>
          <dd>
            {selected.source} → {selected.destination}
          </dd>
        </div>
      </dl>
      <p>{selected.treatment}</p>

      <div
        className="motion-frames"
        aria-label={`${selected.id} approved start, bridge and end frames`}
      >
        {selected.frames.map((frame, index) => (
          <figure key={frame.id}>
            {/* The selected study mounts only three frame thumbnails. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frame.src}
              srcSet={frame.srcSet}
              sizes={frame.sizes}
              width={frame.width}
              height={frame.height}
              alt={frame.alt}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              {["Start", "Bridge", "End"][index]} · {frame.id}
            </figcaption>
          </figure>
        ))}
      </div>

      <nav
        className="motion-study-links"
        aria-label={`${selected.id} destination links`}
      >
        {selected.mode === "selection" &&
          selected.fromSelection !== undefined && (
            <button
              type="button"
              onClick={() =>
                prepareSelection(selected.fromSelection, selected.source)
              }
            >
              Prepare source
            </button>
          )}
        {selected.mode === "selection" &&
          selected.toSelection !== undefined && (
            <button
              type="button"
              onClick={() =>
                prepareSelection(selected.toSelection, selected.destination)
              }
            >
              Select destination
            </button>
          )}
        {selected.mode !== "selection" && (
          <button type="button" onClick={play}>
            Replay mapped transition
          </button>
        )}
        <a href={`#${selected.target}`}>Jump to destination</a>
      </nav>

      <div className="motion-review-actions">
        <button
          type="button"
          aria-pressed={staticPreview}
          onClick={previewReducedMotion}
        >
          {staticPreview
            ? "Restore standard preview"
            : "Preview reduced motion"}
        </button>
        <button type="button" onClick={inspect}>
          Inspect active motion
        </button>
        <button type="button" onClick={reset}>
          Reset motion review
        </button>
      </div>
      <output className="motion-review-status" aria-live="polite">
        {status}
      </output>

      <details className="motion-inventory">
        <summary>All fifteen transition decisions</summary>
        <ol>
          {studies.map((study) => (
            <li key={study.id}>
              <button type="button" onClick={() => selectId(study.id)}>
                <b>{study.id}</b> {study.source} → {study.destination}
              </button>
              <span>
                {study.duration} ms · {study.status}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
