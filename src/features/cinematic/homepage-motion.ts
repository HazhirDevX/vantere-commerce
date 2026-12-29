export type MotionMode = "opening" | "section" | "selection" | "integrated";
export type MotionStatus =
  | "existing and preserved"
  | "implemented"
  | "adapted"
  | "direct cut"
  | "integrated into an existing experience"
  | "deferred spatial behavior for Phase 4";

export type HomepageMotion = {
  id: string;
  source: string;
  destination: string;
  target: string;
  mode: MotionMode;
  status: MotionStatus;
  treatment: string;
  fromSelection?: number;
  toSelection?: number;
};

export const homepageMotions: readonly HomepageMotion[] = [
  {
    id: "T01",
    source: "Signature",
    destination: "NOCTIS",
    target: "noctis",
    mode: "opening",
    status: "existing and preserved",
    treatment:
      "Suspended Cut, a single amber glint and immediate editorial text. Existing replay and scroll settling remain in control.",
  },
  {
    id: "T02",
    source: "NOCTIS",
    destination: "The Anatomy",
    target: "anatomy",
    mode: "section",
    status: "implemented",
    treatment:
      "The complete bottle resolves into the measured, indexed construction plate. Photography stays undistorted.",
  },
  {
    id: "T03",
    source: "The Anatomy",
    destination: "Les Ombres",
    target: "les-ombres",
    mode: "section",
    status: "implemented",
    treatment:
      "A restrained dark editorial entrance carries the bottle axis into the marble room.",
  },
  {
    id: "T04",
    source: "Les Ombres",
    destination: "La Lumière",
    target: "la-lumiere",
    mode: "section",
    status: "implemented",
    treatment:
      "Ivory, photography and the adaptive header resolve together without a flash or intermediate low-contrast surface.",
  },
  {
    id: "T05",
    source: "La Lumière",
    destination: "Les Éléments",
    target: "les-elements",
    mode: "section",
    status: "implemented",
    treatment:
      "Luminous architecture gives way to the existing water, forest and earth identities.",
  },
  {
    id: "T06",
    source: "AZURE",
    destination: "VÉRDE",
    target: "les-elements",
    mode: "selection",
    status: "implemented",
    treatment:
      "Explicit radio selection crossfades from coastal blue to the approved botanical plate.",
    fromSelection: 1,
    toSelection: 2,
  },
  {
    id: "T07",
    source: "VÉRDE",
    destination: "SANTAL VII",
    target: "les-elements",
    mode: "selection",
    status: "implemented",
    treatment:
      "Explicit radio selection changes the forest plate to the warm architectural wood study.",
    fromSelection: 2,
    toSelection: 3,
  },
  {
    id: "T08",
    source: "Les Éléments",
    destination: "Les Passions",
    target: "les-passions",
    mode: "section",
    status: "implemented",
    treatment:
      "Natural stone and timber settle into the salon’s burgundy, amber and copper palette.",
  },
  {
    id: "T09",
    source: "AURELLE",
    destination: "VELVET ROUGE",
    target: "les-passions",
    mode: "selection",
    status: "implemented",
    treatment:
      "Explicit radio selection crossfades honey light into the approved rosewood and velvet scene.",
    fromSelection: 1,
    toSelection: 2,
  },
  {
    id: "T10",
    source: "VELVET ROUGE",
    destination: "AMBRE N°9",
    target: "les-passions",
    mode: "selection",
    status: "implemented",
    treatment:
      "The explicit selection warms the garnet reflection to copper and cognac without recolouring the bottle.",
    fromSelection: 2,
    toSelection: 3,
  },
  {
    id: "T11",
    source: "Les Passions",
    destination: "The Twelve Signatures",
    target: "fragrances",
    mode: "section",
    status: "implemented",
    treatment:
      "The salon gives way to the complete, immediately usable twelve-fragrance shelf.",
  },
  {
    id: "T12",
    source: "The Twelve Signatures",
    destination: "The Ingredients",
    target: "discover",
    mode: "section",
    status: "implemented",
    treatment:
      "The lineup resolves into the selected NOCTIS note layer with its nine disclosures intact.",
  },
  {
    id: "T13",
    source: "The Ingredients",
    destination: "The Anatomy craftsmanship study",
    target: "anatomy",
    mode: "integrated",
    status: "integrated into an existing experience",
    treatment:
      "The amber glint and material emphasis are integrated into the existing eight-component Anatomy experience. No duplicate craft section is added.",
  },
  {
    id: "T14",
    source: "The Ingredients and existing Anatomy craft detail",
    destination: "The Gift",
    target: "gift",
    mode: "section",
    status: "adapted",
    treatment:
      "Because Anatomy already precedes the collections, the actual Ingredients-to-Gift handoff uses a warm editorial reveal. The two approved case photographs crossfade without simulating a hinge.",
  },
  {
    id: "T15",
    source: "The Gift",
    destination: "The Collection Finale",
    target: "finale",
    mode: "section",
    status: "implemented",
    treatment:
      "The individual case gives way to the intact twelve-fragrance composition and its two immediate discovery links.",
  },
];

export const motionDirections = [
  {
    id: "editorial",
    title: "Editorial Precision",
    description:
      "Quiet opacity changes, small type movement and immediate controls.",
  },
  {
    id: "cinematic",
    title: "Cinematic Continuity",
    description:
      "Coordinated photographic handoffs, restrained lighting and editorial type.",
  },
  {
    id: "architectural",
    title: "Architectural Motion",
    description:
      "Directional reveals aligned to the existing frame and section grid.",
  },
] as const;

export type MotionDirection = (typeof motionDirections)[number]["id"];
