import type { Quality } from "./data";

export const sampleSize = 24;

export function framePacing(samples: readonly number[]) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const percentile = (ratio: number) =>
    sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)];
  return {
    samples: samples.length,
    median: percentile(0.5),
    p95: percentile(0.95),
    p99: percentile(0.99),
    longFrames: samples.filter((ms) => ms > 50).length,
    fps: (1000 * samples.length) / samples.reduce((sum, ms) => sum + ms, 0),
  };
}

type Sample = NonNullable<ReturnType<typeof framePacing>>;

// Evaluate separate warmed windows. Isolated slow frames or moderately slow
// displays do not lower quality, and automatic quality never oscillates upward.
export function downshift(
  quality: Quality,
  sample: Sample,
  slowWindows: number,
) {
  const slow =
    sample.samples >= sampleSize &&
    sample.median > (quality === "low" ? 50 : 35) &&
    sample.p95 > (quality === "low" ? 64 : 42);
  const windows = slow ? slowWindows + 1 : 0;
  const next: Quality =
    windows < 2
      ? quality
      : quality === "balanced" || quality === "high"
        ? "low"
        : "static";
  return { quality: next, windows: next === quality ? windows : 0 };
}
