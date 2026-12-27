import type { Catalog } from "../types";
export const sizes = [
  {
    sizeMl: 10,
    width: 19,
    depth: 19,
    height: 109,
    capWidth: 19,
    capHeight: 34,
  },
  {
    sizeMl: 30,
    width: 51,
    depth: 32,
    height: 83,
    capWidth: 34,
    capHeight: 22,
  },
  {
    sizeMl: 50,
    width: 64,
    depth: 36,
    height: 97,
    capWidth: 40,
    capHeight: 24,
  },
  {
    sizeMl: 100,
    width: 80,
    depth: 42,
    height: 116,
    capWidth: 47,
    capHeight: 27,
  },
  {
    sizeMl: 200,
    width: 99,
    depth: 53,
    height: 142,
    capWidth: 54,
    capHeight: 31,
  },
] as const satisfies Catalog["sizes"];
