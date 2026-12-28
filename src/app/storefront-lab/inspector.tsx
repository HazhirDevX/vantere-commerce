"use client";
import { useState } from "react";
export function Inspector({
  wide,
  tall,
}: {
  wide: readonly number[];
  tall: readonly number[];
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
      <output>{info}</output>
      <p>Tab for focus · Resize for Menu</p>
      <a tabIndex={0} href="?review=0">
        Clean view
      </a>
    </details>
  );
}
