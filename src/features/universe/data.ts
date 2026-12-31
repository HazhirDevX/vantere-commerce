import models from "../../../docs/3d/universe/models.json";
import optimizedScenes from "../../../docs/3d/universe/runtime.json";
import scenes from "../../../docs/3d/universe/scenes.json";

export const modelManifest = models;
export const sceneManifest = scenes;
export const runtimeScenes = optimizedScenes;
export const modelBySlug = new Map(models.map((entry) => [entry.slug, entry]));
export const mediaBase = "/3d-lab/universe/media/";
export function sceneSource(slug: string) {
  return (
    mediaBase + runtimeScenes.find((scene) => scene.slug === slug)!.filename
  );
}
export const approvedModel = "/3d-lab/media/noctis-monolith.glb";
export const modelSource = (slug: string) => {
  const model = modelBySlug.get(slug);
  return model && (slug === "noctis" ? approvedModel : mediaBase + model.file);
};

export const environments = [
  {
    id: "les-ombres",
    name: "Les Ombres",
    ground: "#241e20",
    backdrop: "#1c1619",
    key: "#ffd4a2",
    fill: "#a8aac1",
    edge: "#d5a67a",
    texture: "stone",
  },
  {
    id: "la-lumiere",
    name: "La Lumière",
    ground: "#c3bcad",
    backdrop: "#89857e",
    key: "#fff6e5",
    fill: "#d3e9ff",
    edge: "#fff6db",
    texture: "porcelain",
  },
  {
    id: "les-elements",
    name: "Les Éléments",
    ground: "#44574e",
    backdrop: "#223836",
    key: "#dce6c1",
    fill: "#bbc4d4",
    edge: "#78aa9f",
    texture: "water",
  },
  {
    id: "les-passions",
    name: "Les Passions",
    ground: "#391221",
    backdrop: "#31131d",
    key: "#ffc48a",
    fill: "#a593d7",
    edge: "#da8662",
    texture: "velvet",
  },
] as const;

export type EnvironmentId = (typeof environments)[number]["id"];
export type ExperienceMode = "bottle" | "ingredients" | "gift" | "collection";
export type Perspective =
  | "front"
  | "three-quarter"
  | "rear"
  | "cap"
  | "branding"
  | "detail"
  | "left"
  | "collar"
  | "shoulder"
  | "side"
  | "overhead";
export const perspectives: { id: Perspective; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "three-quarter", label: "Three quarter" },
  { id: "rear", label: "Rear" },
  { id: "cap", label: "Cap macro" },
  { id: "branding", label: "Branding macro" },
  { id: "detail", label: "Product detail" },
  { id: "left", label: "Left side" },
  { id: "side", label: "Right side" },
  { id: "collar", label: "Collar macro" },
  { id: "shoulder", label: "Shoulder macro" },
  { id: "overhead", label: "Overhead" },
];
export type Quality = "static" | "low" | "balanced" | "high";
export type SceneSettings = {
  quality: Quality;
  angle: number;
  zoom: number;
  view: Perspective;
  finish: "material" | "wireframe" | "clay" | "normals";
  bounds: boolean;
  axes: boolean;
  orbit: boolean;
  stationary: boolean;
};
export type SceneAsset = { path: string; x?: number };
export type Diagnostics = {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  ms: number;
  renderMs: number;
  fps: number | null;
  pacing?: {
    samples: number;
    median: number;
    p95: number;
    p99: number;
    longFrames: number;
  };
  firstFrameMs: number;
  programs: number;
  dpr: number;
  renderer: string;
  resolution: string;
  nodes: string[];
  hinge?: number;
};
