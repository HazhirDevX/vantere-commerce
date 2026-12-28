import { BrandMonogram } from "@/components/brand";
import { scenes } from "@/features/cinematic/scenes";
import { catalog } from "@/features/products/catalog";
import { CinematicFrame } from "./section";
import { HeroLight } from "./hero-light";
import "./hero.css";

const [signature, hero] = scenes;
export function CinematicHero({
  base,
  collection,
  discovery,
}: {
  base: string;
  collection: string;
  discovery?: string;
}) {
  const product = catalog.fragrances.find((p) => p.id === hero.productId);
  if (!product) throw Error("Missing flagship fragrance");
  const [first, second, ...rest] = hero.heading.split(" ");
  return (
    <CinematicFrame
      id="fragrances"
      className="cut"
      surface="dark"
      header="transparent"
      scene={hero}
      base={base}
      sizes="(max-height: 39rem) and (max-aspect-ratio: 4/5) min(100vw, 44svh), (max-aspect-ratio: 4/5) and (min-width: 40rem) min(100vw, 50svh), (max-aspect-ratio: 4/5) min(100vw, 53svh), min(100vw, 154rem)"
      priority
      stage={
        <HeroLight
          signature={signature.duration}
          illumination={hero.duration}
        />
      }
    >
      <p className="cut-sign sf-label">
        <span className="cut-seal">
          <BrandMonogram decorative />
        </span>
        {product.name}
        <span className="cut-line" />
        {product.concentration}
      </p>
      <h1>
        <span>
          {first} {second}
        </span>{" "}
        <span>{rest.join(" ")}</span>
      </h1>
      <p className="cut-description">{hero.copy}</p>
      <div className="cut-actions">
        <a tabIndex={0} href={collection}>
          {hero.action}
          <span aria-hidden>↓</span>
        </a>
        {discovery && hero.secondary && (
          <a tabIndex={0} href={discovery}>
            {hero.secondary}
          </a>
        )}
      </div>
    </CinematicFrame>
  );
}
