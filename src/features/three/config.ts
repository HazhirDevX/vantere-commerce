export const modelUrl = "/3d-lab/media/noctis-monolith.glb";
export const photograph = "/product-lab/media/noctis-01-front-medium.webp";

export const views = {
  "Three-quarter": { yaw: 21, pitch: 8, y: 58, span: 155 },
  Front: { yaw: 0, pitch: 0, y: 58, span: 137 },
  Rear: { yaw: 180, pitch: 0, y: 58, span: 137 },
  Left: { yaw: -90, pitch: 0, y: 58, span: 137 },
  Right: { yaw: 90, pitch: 0, y: 58, span: 137 },
  Top: { yaw: 0, pitch: 89.9, y: 58, span: 105 },
  Bottom: { yaw: 0, pitch: -89.9, y: 58, span: 105 },
  Branding: { yaw: 4, pitch: 0, y: 49, span: 51 },
  Cap: { yaw: 19, pitch: 23, y: 102, span: 61 },
  Collar: { yaw: 22, pitch: 7, y: 86, span: 52 },
  Shoulder: { yaw: 32, pitch: 16, y: 73, span: 62 },
  Heel: { yaw: 16, pitch: -4, y: 13, span: 59 },
  Liquid: { yaw: 22, pitch: 8, y: 59, span: 77 },
  Crown: { yaw: 16, pitch: 68, y: 108, span: 52 },
  Liner: { yaw: 19, pitch: -27, y: 96, span: 53 },
  Atomizer: { yaw: 20, pitch: 16, y: 98, span: 42 },
  Neck: { yaw: 27, pitch: 18, y: 84, span: 53 },
  "Heel signature": { yaw: 0, pitch: -82, y: 7, span: 62 },
} as const;
export type View = keyof typeof views;

export const profiles = {
  Low: { dpr: 0.85, environment: 64, transmission: 0, shadows: 0.64 },
  Balanced: { dpr: 1.2, environment: 128, transmission: 0.6, shadows: 0.85 },
  High: { dpr: 1.65, environment: 192, transmission: 1, shadows: 1 },
} as const;
export type Profile = keyof typeof profiles;

export const lighting = {
  "Obsidian Atelier": {
    background: "#29231f",
    floor: "#3b2f27",
    rim: "#ffd6a5",
    fill: "#d5d7e0",
    key: "#fff0d4",
    energy: 1.1,
  },
  "Editorial Daylight": {
    background: "#b0a499",
    floor: "#a89787",
    rim: "#fff4eb",
    fill: "#d8ebff",
    key: "#fff8ee",
    energy: 1.3,
  },
  "Golden Hour": {
    background: "#4f3329",
    floor: "#634739",
    rim: "#ffa968",
    fill: "#cbcadf",
    key: "#ffdb9e",
    energy: 1.13,
  },
} as const;
export type Lighting = keyof typeof lighting;

export const glassStudies = {
  "Dark obsidian": {
    color: "#ac938b",
    roughness: 0.13,
    transmission: 0.89,
    tint: "#5e423b",
    distance: 0.018,
  },
  "Balanced smoke": {
    color: "#e8cdbf",
    roughness: 0.085,
    transmission: 0.95,
    tint: "#886d5c",
    distance: 0.028,
  },
  "More transmissive": {
    color: "#fff1e7",
    roughness: 0.06,
    transmission: 0.98,
    tint: "#c4a696",
    distance: 0.039,
  },
} as const;
export type Glass = keyof typeof glassStudies;
export type Mode = "Materials" | "Wireframe" | "Clay" | "Normals";
export const components = [
  "BottleBody",
  "InnerCavity",
  "OpticalHeel",
  "GlassNeck",
  "MetallicCollar",
  "Atomizer",
  "PumpAssembly",
  "InnerLiner",
  "SignatureCap",
  "FragranceVolume",
  "LiquidSurface",
  "FrontBranding",
  "CrownMonogram",
  "HeelSignature",
] as const;

export type Camera = {
  yaw: number;
  pitch: number;
  y: number;
  x?: number;
  z?: number;
  span: number;
  zoom: number;
  orthographic: boolean;
};
export function cameraFor(view: View): Camera {
  return {
    ...views[view],
    zoom: 1,
    orthographic: ["Front", "Rear", "Left", "Right", "Top", "Bottom"].includes(
      view,
    ),
  };
}

export type MaterialPart = "Glass" | "Liquid" | "Cap" | "Collar" | "Branding";
export type SurfaceEdits = Partial<
  Record<
    | "roughness"
    | "metalness"
    | "transmission"
    | "ior"
    | "thickness"
    | "attenuationDistance",
    number
  >
>;

export type Settings = {
  profile: Profile;
  light: Lighting;
  glass: Glass;
  mode: Mode;
  cap: boolean;
  bounds: boolean;
  axes: boolean;
  isolation: string;
  exposure: number;
  intensity: number;
  key: number;
  fill: number;
  rim: number;
  shadow: number;
  edits: Partial<Record<MaterialPart, SurfaceEdits>>;
};
export type RenderStats = {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number;
  width: number;
  height: number;
  dpr: number;
  frameMs: number;
  intervalMs: number;
  gpuMs: number | null;
  loadMs: number;
  firstFrameMs: number;
};
export const defaultSettings: Settings = {
  profile: "Balanced",
  light: "Obsidian Atelier",
  glass: "Balanced smoke",
  mode: "Materials",
  cap: true,
  bounds: false,
  axes: false,
  isolation: "",
  exposure: 1.1,
  intensity: 1,
  key: 1,
  fill: 1,
  rim: 1,
  shadow: 1,
  edits: {},
};

export function chooseProfile(
  renderer: string,
  maxTexture: number,
  cores: number,
): Profile {
  return /swiftshader|llvmpipe|software|basic render/i.test(renderer) ||
    maxTexture < 8192 ||
    (cores > 0 && cores < 5)
    ? "Low"
    : "Balanced";
}
