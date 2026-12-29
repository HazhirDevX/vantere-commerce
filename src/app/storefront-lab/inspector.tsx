"use client";
import { useState } from "react";
import { MotionReview } from "./motion-review";
import type { MotionReviewStudy } from "@/features/cinematic/motion-review";
export function Inspector({
  wide,
  tall,
  studies,
}: {
  wide: readonly number[];
  tall: readonly number[];
  studies: readonly MotionReviewStudy[];
}) {
  const target = () => document.querySelector<HTMLElement>(".cut")!;
  function motion(action: string) {
    const hero = target();
    hero.toggleAttribute("data-static", action === "reduce");
    hero.dispatchEvent(new Event("motionchange"));
    hero.dispatchEvent(new Event(action === "replay" ? "replay" : "settle"));
  }
  function media() {
    const image = target().querySelector("img")!,
      url = image.currentSrc;
    const timing = performance.getEntriesByName(url)[0] as
      PerformanceResourceTiming | undefined;
    inspect(
      [
        url.split("/").pop(),
        image.naturalWidth + " × " + image.naturalHeight + " CSS intrinsic",
        timing?.transferSize
          ? timing.transferSize + " bytes"
          : "cached or unmeasured",
        matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "Reduced motion"
          : "Standard motion",
      ].join(" · "),
    );
    const probe = new Image();
    probe.onload = () =>
      inspect(
        (previous) =>
          previous +
          " · " +
          probe.naturalWidth +
          " × " +
          probe.naturalHeight +
          " px",
      );
    probe.src = url;
  }
  function chapter(action: string) {
    const link = document.querySelector<HTMLAnchorElement>(
      ".chapters [aria-current]",
    );
    const room =
      link && document.querySelector<HTMLElement>(link.hash + " .room");
    if (!room) {
      inspect("Scroll to a collection first.");
      return;
    }
    const stage = room.querySelector("figure")!;
    const image = stage.querySelector<HTMLImageElement>(
      "[data-state=current] img",
    );
    const url = image?.currentSrc ?? "";
    const timing = performance.getEntriesByName(url).at(-1) as
      PerformanceResourceTiming | undefined;
    const header = document.querySelector("header")!;
    const root = document.getElementById("collections")!;
    if (action === "guides") room.toggleAttribute("data-guides");
    if (action === "replay") {
      root.removeAttribute("data-static");
      room.removeAttribute("data-entered");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => (room.dataset.entered = "true")),
      );
    }
    if (action === "settle") root.setAttribute("data-static", "");
    inspect(
      [
        room.dataset.collection,
        stage.dataset.selected,
        url.split("/").pop(),
        matchMedia("(max-aspect-ratio:4/5)").matches ? "Portrait" : "Wide",
        header.dataset.theme,
        header.dataset.finish,
        timing?.transferSize
          ? timing.transferSize + " bytes"
          : "Cached or pending",
        root.hasAttribute("data-static") ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "Static"
          : "Motion",
        stage.dataset.selected === "overview"
          ? "Cyan bounds · amber safe area"
          : "Guides refer to overview",
      ].join(" · "),
    );
  }
  const [info, inspect] = useState("");
  return (
    <details id="inspector">
      <summary tabIndex={0}>Review</summary>
      <label>
        Header{" "}
        <select
          onChange={(e) => {
            document.querySelector<HTMLElement>(
              ".sf-header",
            )!.dataset.override = e.target.value;
          }}
        >
          {[
            "auto",
            "dark transparent",
            "light transparent",
            "dark solid",
            "light solid",
            "compact",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <div>
        <button onClick={() => motion("replay")}>Replay</button>
        <button onClick={() => motion("settle")}>Settle</button>
        <button onClick={() => motion("reduce")}>Reduce</button>
      </div>
      <button
        onClick={() => {
          const hero = target();
          hero.toggleAttribute("data-guides");
          for (const [name, values] of [
            ["wide", wide],
            ["tall", tall],
          ] as const) {
            const [x, y, r, b] = values;
            hero.style.setProperty(
              "--" + name + "-safe",
              [y, 100 - r, 100 - b, x].map((n) => n + "%").join(" "),
            );
          }
        }}
      >
        Framing guides
      </button>
      <button onClick={media}>Inspect media</button>
      <a href="#anatomy">Anatomy</a>
      <button
        onClick={() => {
          const panel = document.querySelector<HTMLElement>(".assembly")!;
          panel.toggleAttribute("data-guides");
          inspect(
            [
              panel.dataset.active,
              ...Array.from(panel.querySelectorAll("img"), (img) =>
                img.currentSrc.split("/").pop(),
              ),
            ].join(" · "),
          );
        }}
      >
        Anatomy guides
      </button>
      <div>
        <a href="#collections">Chapters</a>
        <button onClick={() => chapter("guides")}>Chapter guides</button>
        <button onClick={() => chapter("settle")}>Still chapters</button>
        <button onClick={() => chapter("replay")}>Play chapter</button>
      </div>
      <a href="#gift">Gift review</a>
      <a href="#finale-review">Finale review</a>
      <a href="#ingredient-review">Ingredient review</a>
      <a href="#signature-review">Signature review</a>
      <MotionReview studies={studies} />
      <output>{info}</output>
      <p>Tab for focus · Resize for Menu</p>
      <a tabIndex={0} href="?review=0">
        Clean view
      </a>
    </details>
  );
}
