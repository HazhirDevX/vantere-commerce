import type { ReactNode } from "react";
import { StorefrontSection } from "@/components/storefront/section";
import { frames } from "@/features/cinematic/framing";
import { byId } from "@/features/cinematic/registry";
import { scenes } from "@/features/cinematic/scenes";
import { responsiveSource } from "@/features/cinematic/delivery";
import { getFragranceById } from "@/features/products/catalog";
import { CaseViewer } from "./viewer";

const scene = scenes.find((item) => item.id === "S11")!;
const product = getFragranceById(scene.productId!)!;
const captions = [
  "Gold lettering catches the light on the case. An ivory envelope lies beside it.",
  "NOCTIS sits in a pale cradle opposite the card, with ribbon framing the open case.",
] as const;
export type CasePlate = ReturnType<typeof responsiveSource> & {
  bounds: readonly number[];
  safe: readonly number[];
};

export function Gift({
  base,
  review,
  experience,
}: {
  base: string;
  review: boolean;
  experience?: ReactNode;
}) {
  const plates = ["campaign-14", scene.primary].map((id) => {
    const plate = byId.get(id)!;
    return {
      ...responsiveSource(
        plate,
        base,
        "(min-width: 57rem) min(55vw, 54rem), 90vw",
      ),
      bounds: frames[id].bounds,
      safe: frames[id].safe,
    };
  });
  return (
    <StorefrontSection id="gift" label={scene.title} surface="dark">
      <div className="gift-story">
        <div className="gift-intro">
          <p className="sf-label">
            {scene.title} · {product.name}
          </p>
          <h2>{scene.heading}</h2>
          <p>{scene.copy}</p>
          <a className="sf-action" href="#gift-case">
            {scene.action}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div id="gift-case" tabIndex={-1}>
          <CaseViewer plates={plates} captions={captions} review={review} />
          <noscript>
            <style>{".gift-live{display:none!important}"}</style>
            {plates.map((plate, index) => (
              <details
                className="gift-material"
                key={plate.src}
                open={index === 0}
              >
                <summary>{index === 0 ? "Closed case" : "Open case"}</summary>
                <picture>
                  <img
                    src={plate.src}
                    srcSet={plate.srcSet}
                    sizes={plate.sizes}
                    width={plate.width}
                    height={plate.height}
                    alt={plate.alt}
                    loading="lazy"
                  />
                </picture>
                <p>{captions[index]}</p>
              </details>
            ))}
          </noscript>
        </div>
      </div>
      {experience}
    </StorefrontSection>
  );
}
