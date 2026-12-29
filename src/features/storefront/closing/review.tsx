"use client";
import { useState } from "react";

export function ClosingReview() {
  const [result, setResult] = useState("");
  const [guides, setGuides] = useState(false);
  function inspect() {
    const image = document.querySelector<HTMLImageElement>(
      "#finale picture img",
    );
    const links = [
      ...document.querySelectorAll<HTMLAnchorElement>(
        'footer#maison a[href^="#"]',
      ),
    ];
    const valid = links.filter(
      (link) => document.querySelectorAll(link.hash).length === 1,
    ).length;
    setResult(
      [
        image?.currentSrc.split("/").at(-1),
        image?.naturalWidth
          ? image.naturalWidth + " × " + image.naturalHeight
          : "Photograph deferred",
        innerWidth + " × " + innerHeight + " viewport",
        valid + "/" + links.length + " valid footer destinations",
      ]
        .filter(Boolean)
        .join(" · "),
    );
  }
  return (
    <div
      className="closing-review finale-review"
      id="finale-review"
      tabIndex={-1}
    >
      <button type="button" onClick={inspect}>
        Inspect finale and footer
      </button>
      <button
        type="button"
        aria-pressed={guides}
        onClick={() => {
          setGuides(!guides);
          document
            .querySelector("#finale")
            ?.toggleAttribute("data-guides", !guides);
        }}
      >
        Finale framing
      </button>
      <a href="#maison">Inspect Maison</a>
      <output>{result}</output>
    </div>
  );
}
