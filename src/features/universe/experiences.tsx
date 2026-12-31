"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Stage } from "./stage";
import {
  approvedModel,
  environments,
  mediaBase,
  modelBySlug,
  modelSource,
  type EnvironmentId,
} from "./data";

export type Plate = {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
  sizes?: string;
};
export type ProductStudy = {
  slug: string;
  name: string;
  collection: EnvironmentId;
  concentration: string;
  photo: Plate;
};
export type IngredientStudy = {
  id: "top" | "heart" | "base";
  name: string;
  photo: Plate;
  notes: { id: string; name: string; description: string }[];
};

function Photograph({ photo }: { photo: Plate }) {
  return (
    <picture className="universe-plate">
      <img {...photo} decoding="async" loading="lazy" />
    </picture>
  );
}

export function BottleStudy({
  product,
  review,
  poster,
}: {
  product: ProductStudy;
  review: boolean;
  poster?: ReactNode;
}) {
  const assets = useMemo(
    () => [{ path: modelSource(product.slug)! }],
    [product.slug],
  );
  const model = modelBySlug.get(product.slug)!;
  return (
    <Stage
      action="View bottle in 3D"
      title={product.name + " Monolith"}
      sceneKey={product.slug}
      mode="bottle"
      environment={product.collection}
      assets={assets}
      poster={poster ?? <Photograph photo={product.photo} />}
      review={review}
      metadata={
        <p>
          {model.id} · {product.concentration} ·{" "}
          {model.bytes.toLocaleString("en-US")} bytes ·{" "}
          {model.triangles.toLocaleString("en-US")} triangles ·{" "}
          {model.dimensionsMm.join(" × ")} mm
          {model.finish && " · " + model.finish}{" "}
          {product.slug === "noctis" ? (
            <a href="/3d-lab/media/orthographic.svg">
              Approved orthographic artwork
            </a>
          ) : (
            <>
              <a href={mediaBase + product.slug + "-foil.svg"}>Foil artwork</a>
              {" · "}
              <a href={mediaBase + product.slug + "-normal.png"}>
                Cap normal map
              </a>
            </>
          )}
        </p>
      }
    />
  );
}

export function CollectionStudy({
  products,
  review,
  initial,
}: {
  products: ProductStudy[];
  review: boolean;
  initial?: EnvironmentId;
}) {
  const [selection, setSelection] = useState<EnvironmentId>(
    initial ?? "les-ombres",
  );
  const current = products.filter(
    (product) => product.collection === selection,
  );
  const assets = useMemo(
    () =>
      products
        .filter((product) => product.collection === selection)
        .map((product, index) => ({
          path: modelSource(product.slug)!,
          x: (index - 1) * 0.102,
        })),
    [products, selection],
  );
  return (
    <>
      <div
        className="universe-choices"
        role="group"
        aria-label="Collection environments"
      >
        {environments.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={selection === item.id}
            onClick={() => setSelection(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <Stage
        action="Enter collection in 3D"
        title={environments.find(({ id }) => id === selection)!.name}
        sceneKey={selection}
        mode="collection"
        environment={selection}
        assets={assets}
        review={review}
        poster={
          <div className="universe-lineup">
            {current.map((item) => (
              <Photograph key={item.slug} photo={item.photo} />
            ))}
          </div>
        }
        metadata={<p>{current.map((item) => item.name).join(" · ")}</p>}
      />
    </>
  );
}

export function IngredientsStudy({
  layers,
  review,
}: {
  layers: IngredientStudy[];
  review: boolean;
}) {
  const [id, setId] = useState<IngredientStudy["id"]>("top");
  const [selected, setSelected] = useState("");
  const layer = layers.find((item) => item.id === id)!;
  const note = layer.notes.find((item) => item.id === selected);
  const assets = useMemo(
    () => [{ path: mediaBase + "noctis-" + id + ".glb" }],
    [id],
  );
  return (
    <div id="universe-ingredients" className="universe-experience">
      <div
        className="universe-choices"
        role="group"
        aria-label="NOCTIS ingredient layers"
      >
        {layers.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={id === item.id}
            onClick={() => {
              setId(item.id);
              setSelected("");
            }}
          >
            {item.name}
          </button>
        ))}
      </div>
      <Stage
        title={"NOCTIS · " + layer.name}
        action="Explore ingredients in 3D"
        assets={assets}
        sceneKey={"notes-" + id}
        mode="ingredients"
        environment={
          id === "top"
            ? "les-elements"
            : id === "heart"
              ? "les-passions"
              : "les-ombres"
        }
        poster={<Photograph photo={layer.photo} />}
        review={review}
        note={note?.id.replace(/^note-/, "")}
      >
        <div
          className="universe-choices"
          role="group"
          aria-label={layer.name + " ingredients"}
        >
          <button
            type="button"
            aria-pressed={!selected}
            onClick={() => setSelected("")}
          >
            All notes
          </button>
          {layer.notes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected === item.id}
              onClick={() => setSelected(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <div className="universe-note" aria-live="polite">
          {note && (
            <>
              <h4>{note.name}</h4>
              <p>{note.description}</p>
            </>
          )}
          <p>Amber and musk are visual interpretations of fragrance accords.</p>
        </div>
      </Stage>
    </div>
  );
}

const giftAssets = [
  { path: mediaBase + "noctis-presentation.glb" },
  { path: approvedModel },
];
export function GiftStudy({
  plates,
  review,
}: {
  plates: [Plate, Plate];
  review: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div id="universe-gift" className="universe-experience">
      <Stage
        action="Explore the case in 3D"
        title="NOCTIS presentation case"
        sceneKey="gift"
        mode="gift"
        environment="les-ombres"
        assets={giftAssets}
        review={review}
        poster={<Photograph photo={plates[Number(open)]} />}
        metadata={
          <p>
            Side hinge · 0–180° · Right-hand cradle · 100 ml NOCTIS original
          </p>
        }
      >
        <div
          className="universe-choices"
          role="group"
          aria-label="Gift photography"
        >
          <button
            type="button"
            aria-pressed={!open}
            onClick={() => setOpen(false)}
          >
            Closed photograph
          </button>
          <button
            type="button"
            aria-pressed={open}
            onClick={() => setOpen(true)}
          >
            Open photograph
          </button>
        </div>
      </Stage>
    </div>
  );
}

type LabTab = "bottles" | "collections" | "ingredients" | "gift";
export function UniverseLab({
  products,
  layers,
  plates,
  review,
  initial,
}: {
  products: ProductStudy[];
  layers: IngredientStudy[];
  plates: [Plate, Plate];
  review: boolean;
  initial?: string;
}) {
  const initialCollection = environments.find(({ id }) => id === initial)?.id;
  const [tab, setTab] = useState<LabTab>(
    initialCollection
      ? "collections"
      : initial === "collections" ||
          initial === "ingredients" ||
          initial === "gift"
        ? initial
        : "bottles",
  );
  const [slug, setSlug] = useState(
    initial && modelBySlug.has(initial) ? initial : "noctis",
  );
  const product = products.find((entry) => entry.slug === slug)!;
  const index = products.indexOf(product);
  function move(direction: 1 | -1) {
    setSlug(
      products[(index + direction + products.length) % products.length].slug,
    );
  }
  return (
    <>
      <div
        className="universe-choices universe-tabs"
        role="group"
        aria-label="Universe studies"
      >
        {(["bottles", "collections", "ingredients", "gift"] as const).map(
          (key, index) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
            >
              {
                [
                  "Twelve signatures",
                  "Collection environments",
                  "NOCTIS ingredients",
                  "The gift",
                ][index]
              }
            </button>
          ),
        )}
      </div>
      {tab === "bottles" && (
        <>
          <div className="universe-choices universe-select">
            <button
              type="button"
              aria-label="Previous 3D fragrance"
              onClick={() => move(-1)}
            >
              ←
            </button>
            <label>
              Fragrance{" "}
              <select
                aria-label="Fragrance"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                    return;
                  event.preventDefault();
                  move(event.key === "ArrowLeft" ? -1 : 1);
                }}
              >
                {products.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-label="Next 3D fragrance"
              onClick={() => move(1)}
            >
              →
            </button>
          </div>
          <BottleStudy product={product} review={review} />
        </>
      )}
      {tab === "collections" && (
        <CollectionStudy
          products={products}
          review={review}
          initial={initialCollection}
        />
      )}
      {tab === "ingredients" && (
        <IngredientsStudy layers={layers} review={review} />
      )}
      {tab === "gift" && <GiftStudy plates={plates} review={review} />}
    </>
  );
}
