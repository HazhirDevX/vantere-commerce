import type { Catalog } from "../types";
export const evaluation = {
  criteria: [
    "Identity",
    "Luxury",
    "Originality",
    "Recognition",
    "Photography",
    "Modeling",
    "Packaging",
    "Adaptability",
  ],
  weights: [20, 15, 15, 10, 10, 10, 10, 10],
  concepts: [
    {
      code: "A",
      name: "Architectural Monolith",
      scores: [10, 9, 8, 9, 10, 10, 10, 10],
    },
    {
      code: "B",
      name: "Suspended Sculpture",
      scores: [9, 9, 10, 10, 8, 6, 6, 6],
    },
    {
      code: "C",
      name: "Timeless Maison",
      scores: [8, 10, 7, 8, 9, 8, 9, 8],
    },
  ],
} as const satisfies Catalog["evaluation"];
