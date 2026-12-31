import type { ReactNode } from "react";
import { StorefrontSection } from "@/components/storefront/section";
import { frames } from "@/features/cinematic/framing";
import { byId } from "@/features/cinematic/registry";
import { responsiveSource } from "@/features/cinematic/delivery";
import { scenes } from "@/features/cinematic/scenes";
import {
  catalog,
  getFragranceById,
  getNote,
} from "@/features/products/catalog";
import { LayerStudy } from "./study";
import "./ingredients.css";

const scene = scenes.find((item) => item.id === "S09")!;
const noctis = getFragranceById(scene.productId!)!;
const collection = catalog.collections.find(
  (item) => item.id === noctis.collectionId,
)!;
const layers = [
  ["top", "Top Notes", scene.heading, "opening", scene.desktop],
  ["heart", "Heart Notes", "At its heart.", "heart", "campaign-12"],
  ["base", "Base Notes", "What remains.", "dryDown", "campaign-13"],
] as const;

export function Ingredients({
  base,
  review,
  experience,
}: {
  base: string;
  review: boolean;
  experience?: ReactNode;
}) {
  const plates = layers.map(([, , , , id]) => {
    const plate = byId.get(id)!;
    return {
      ...responsiveSource(
        plate,
        base,
        "(min-width: 64rem) min(47vw, 46rem), min(88vw, 38rem)",
      ),
      id,
      frame: frames[id],
    };
  });
  return (
    <StorefrontSection
      id="discover"
      className="ingredients"
      label={scene.title}
      surface="dark"
    >
      <LayerStudy
        plates={plates}
        labels={layers.map(([, label]) => label)}
        review={review}
      >
        {layers.map(([id, label, heading, impression], index) => (
          <article key={id} className="ingredient-text" id={"ingredient-" + id}>
            <p className="sf-label">
              {noctis.name} · {label}
            </p>
            <h2>{heading}</h2>
            {index === 0 && <p className="ingredient-opening">{scene.copy}</p>}
            <dl className="ingredient-impression">
              <dt className="sf-label">{label} impression</dt>
              <dd>{noctis.impressions[impression]}</dd>
            </dl>
            <ul className="ingredient-notes" aria-label={label}>
              {noctis.pyramid[id].map((key, i) => {
                const note = getNote(key)!;
                return (
                  <li key={key}>
                    <details
                      name={"ingredient-" + id}
                      data-note={review ? key : undefined}
                    >
                      <summary>
                        <span className="ingredient-index" aria-hidden="true">
                          0{index * 3 + i + 1}
                        </span>
                        {note.name}
                      </summary>
                      <p className="sf-label">
                        {note.category} · {note.character}
                      </p>
                      <p>{note.description}</p>
                      {review && (
                        <p className="ingredient-meta">
                          {note.id} · {note.emotion} · {note.visual} ·{" "}
                          {note.role}
                        </p>
                      )}
                    </details>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </LayerStudy>
      {experience}
      <footer className="ingredient-end">
        <p className="sf-label">
          {collection.name} · {noctis.concentration}
        </p>
        <p>
          {noctis.family} · {noctis.secondary}
        </p>
        <p>{noctis.tagline}</p>
        <small>Fragrance notes describe how NOCTIS smells.</small>
      </footer>
    </StorefrontSection>
  );
}
