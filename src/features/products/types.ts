type Trio = readonly [string, string, string];
export type FragrancePyramid = Record<"top" | "heart" | "base", Trio>;
export type FragranceCharacteristics = Record<
  | "intensity"
  | "freshness"
  | "sweetness"
  | "warmth"
  | "woodiness"
  | "floral"
  | "spiciness",
  1 | 2 | 3 | 4 | 5
>;
export type ProductColorPalette = Record<
  "primary" | "lettering" | "accent",
  string
>;
export type PackagingSpecification = Record<
  "color" | "texture" | "structure" | "foil",
  string
>;
export type BottleSpecification = Record<
  | "family"
  | "geometry"
  | "glass"
  | "liquid"
  | "capGeometry"
  | "capMaterial"
  | "finish"
  | "collar"
  | "label"
  | "lettering"
  | "emblem"
  | "namePlacement"
  | "signature"
  | "engraving",
  string
> & { transparencyPercent: number };
type Identity = { id: string; name: string; slug: string };
export interface Collection extends Identity {
  meaning: string;
  slogan: string;
  philosophy: string;
  emotion: string;
  description: string;
  palette: Trio;
  materials: string;
  lighting: string;
  packaging: string;
  photography: string;
  preferences: string;
  seasons: readonly string[];
  relationship: string;
}
export interface FragranceNote extends Identity {
  category: string;
  character: string;
  emotion: string;
  visual: string;
  color: string;
  role: string;
  description: string;
}
export type ProductPricing = { amount: number; currency: "USD" };
export type Size = 10 | 30 | 50 | 100 | 200;
export interface ProductVariant {
  sku: string;
  productId: string;
  sizeMl: Size;
  edition: "Bottle" | "Travel";
  price: ProductPricing;
}
export interface Fragrance extends Identity {
  collectionId: string;
  prefix: string;
  tagline: string;
  short: string;
  description: string;
  story: string;
  impressions: Record<"opening" | "heart" | "dryDown", string>;
  family: string;
  secondary: string;
  concentration: "Extrait de Parfum" | "Eau de Parfum";
  primaryNotes: Trio;
  pyramid: FragrancePyramid;
  characteristics: FragranceCharacteristics;
  seasons: readonly string[];
  occasions: readonly string[];
  personality: readonly string[];
  environment: string;
  priceRange: { min: number; max: number; currency: "USD" };
  searchKeywords: readonly string[];
  seo: { title: string; description: string };
  altGuidance: string;
  palette: ProductColorPalette;
  visual: string;
  lighting: string;
  photography: string;
  bottle: BottleSpecification;
  packaging: PackagingSpecification;
}
export type ProductAsset = {
  id: string;
  productId: string;
  collectionId: string;
  role: "bottle" | "packaging" | "drawing" | "campaign";
  view: string;
  alt: string;
  usage: string;
} & (
  | {
      status: "Planned";
      approval: "Pending";
      path: null;
      width: null;
      height: null;
      format: null;
      bytes: null;
      method: null;
    }
  | {
      status: "Generated" | "Concept" | "Optimized" | "Ready";
      approval: "Reviewed" | "Approved for digital use";
      path: string;
      width: number;
      height: number;
      format: "svg" | "webp";
      bytes: number;
      method: string;
    }
);
export interface Catalog {
  collections: readonly Collection[];
  fragrances: readonly Fragrance[];
  notes: readonly FragranceNote[];
  variants: readonly ProductVariant[];
  assets: readonly ProductAsset[];
  sizes: readonly {
    sizeMl: Size;
    width: number;
    depth: number;
    height: number;
    capWidth: number;
    capHeight: number;
  }[];
  evaluation: {
    criteria: readonly string[];
    weights: readonly number[];
    concepts: readonly {
      code: string;
      name: string;
      scores: readonly number[];
    }[];
  };
}
type Rendition = { file: string; width: number; height: number; bytes: number };
export type Photo = ProductAsset &
  Rendition & {
    group:
      | "noctis"
      | "obscura"
      | "imperium"
      | "eclat"
      | "lumiere"
      | "neige"
      | "azure"
      | "verde"
      | "santal-vii"
      | "aurelle"
      | "velvet-rouge"
      | "ambre-no-9"
      | "collection";
    productIds: readonly string[];
    role: "campaign";
    category: string;
    order: number;
    angle: string;
    ratio: string;
    nativeWidth: number;
    nativeHeight: number;
    masterBytes: number;
    rawBytes: number;
    description: string;
    reference: readonly string[];
    rawWidth?: number;
    rawHeight?: number;
    whitePercent?: number;
    colorProfile?: string;
    review?: string;
    limitations?: string;
    completion: "Complete";
    status: "Optimized";
    path: string;
    format: "webp";
    renditions: readonly [Rendition, Rendition, Rendition];
  };
export type ElementPhoto = Photo & {
  collectionId: "col-03";
  rawWidth: number;
  rawHeight: number;
  material: string;
  environment: string;
  review: string;
  limitations: string;
  framing?: {
    focalPoint: readonly [number, number];
    bounds: readonly [number, number, number, number];
    desktopSafe: readonly [number, number, number, number];
    mobileSafe: readonly [number, number, number, number];
  };
};
export type PassionPhoto = Omit<ElementPhoto, "collectionId" | "framing"> & {
  collectionId: "col-04";
  generationRecord: string;
  framing: Pick<NonNullable<ElementPhoto["framing"]>, "bounds" | "focalPoint"> &
    Partial<NonNullable<ElementPhoto["framing"]>>;
};
