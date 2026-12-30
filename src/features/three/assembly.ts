import type { ComponentReference } from "@/features/storefront/anatomy/data";
import { cameraFor, type Camera, type View } from "./config";

export type Part = ComponentReference["id"];
export const anatomy: Record<
  Part,
  { node: string; point: [number, number, number]; view: View; moving?: true }
> = {
  Cap_Outer: {
    node: "SignatureCap",
    point: [0, 0.021, 0.012],
    view: "Cap",
    moving: true,
  },
  Cap_Inner: {
    node: "InnerLiner",
    point: [0, 0.005, 0.011],
    view: "Liner",
    moving: true,
  },
  Atomizer: { node: "Atomizer", point: [0, 0.098, 0.008], view: "Atomizer" },
  Collar_Metal: {
    node: "MetallicCollar",
    point: [0, 0.086, 0.012],
    view: "Collar",
    moving: true,
  },
  Bottle_Neck: { node: "GlassNeck", point: [0, 0.086, 0.008], view: "Neck" },
  Bottle_Glass: {
    node: "BottleBody",
    point: [0.026, 0.075, 0.017],
    view: "Shoulder",
  },
  Bottle_Liquid: {
    node: "FragranceVolume",
    point: [-0.026, 0.061, 0.018],
    view: "Liquid",
  },
  Bottle_Base: { node: "OpticalHeel", point: [0, 0.01, 0.02], view: "Heel" },
};

export const assemblyStages = [
  ["Assembled", 0],
  ["Cap lifted", 0.27],
  ["Inner liner", 0.44],
  ["Atomizer", 0.57],
  ["Metallic collar", 0.73],
  ["Glass and fragrance", 0.87],
  ["Fully separated", 1],
] as const;

function phase(progress: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function separation(progress: number, spread: number) {
  const cap = 0.071 * phase(progress, 0, 0.63) * spread;
  const liner = cap - 0.028 * phase(progress, 0.27, 0.62) * spread;
  const collar = 0.031 * phase(progress, 0.54, 0.79) * spread;
  return {
    SignatureCap: [0, cap, 0],
    InnerLiner: [
      -0.021 * phase(progress, 0.49, 0.72) * spread,
      liner - cap,
      0.009 * phase(progress, 0.49, 0.72) * spread,
    ],
    MetallicCollar: [0.035 * phase(progress, 0.75, 0.97) * spread, collar, 0],
  } as const;
}

export function inspectionCamera(
  part: Part,
  progress: number,
  spread: number,
): Camera {
  const detail = anatomy[part];
  const camera = cameraFor(detail.view);
  const offsets = separation(progress, spread);
  if (part === "Cap_Outer")
    return { ...camera, y: camera.y + offsets.SignatureCap[1] * 1000 };
  if (part === "Cap_Inner")
    return {
      ...camera,
      x: offsets.InnerLiner[0] * 1000,
      y: camera.y + (offsets.InnerLiner[1] + offsets.SignatureCap[1]) * 1000,
      z: offsets.InnerLiner[2] * 1000,
    };
  if (part === "Collar_Metal")
    return {
      ...camera,
      x: offsets.MetallicCollar[0] * 1000,
      y: camera.y + offsets.MetallicCollar[1] * 1000,
    };
  return camera;
}

export function assembledOverview(progress: number, spread: number): Camera {
  const lift = separation(progress, spread).SignatureCap[1] * 1000;
  return {
    ...cameraFor("Three-quarter"),
    y: 58 + lift * 0.48,
    span: 155 + lift * 1.24,
  };
}

export function mixCamera(from: Camera, to: Camera, progress: number): Camera {
  const lerp = (a: number, b: number) => a + (b - a) * progress;
  const yaw = ((((to.yaw - from.yaw) % 360) + 540) % 360) - 180;
  return {
    yaw: from.yaw + yaw * progress,
    pitch: lerp(from.pitch, to.pitch),
    x: lerp(from.x ?? 0, to.x ?? 0),
    y: lerp(from.y, to.y),
    z: lerp(from.z ?? 0, to.z ?? 0),
    span: lerp(from.span, to.span),
    zoom: lerp(from.zoom, to.zoom),
    orthographic:
      progress >= 1 ? to.orthographic : from.orthographic && to.orthographic,
  };
}

export const cameraStudies = {
  "Architectural Precision": ["Front", "Three-quarter", "Front"],
  "Cinematic Orbit": [
    "Three-quarter",
    "Right",
    "Rear",
    "Left",
    "Three-quarter",
  ],
  "Material Journey": [
    "Crown",
    "Cap",
    "Collar",
    "Shoulder",
    "Liquid",
    "Heel",
    "Three-quarter",
  ],
} as const satisfies Record<string, readonly View[]>;
