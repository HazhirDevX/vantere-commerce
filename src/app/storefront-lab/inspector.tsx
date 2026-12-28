"use client";
import { useState } from "react";
export function Inspector() {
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
      <button
        onClick={() =>
          inspect(
            [
              innerWidth + " × " + innerHeight,
              matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "Reduced motion"
                : "Standard motion",
              ...Array.from(document.querySelectorAll("main img"), (img) =>
                (img as HTMLImageElement).currentSrc.split("/").pop(),
              ),
            ]
              .filter(Boolean)
              .join(" · "),
          )
        }
      >
        Inspect media
      </button>
      <output>{info}</output>
      <p>Tab for focus · Resize for Menu</p>
      <a tabIndex={0} href="?review=0">
        Clean view
      </a>
    </details>
  );
}
