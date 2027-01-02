import {
  CampaignImage,
  StorefrontSection,
} from "@/components/storefront/section";
import { scenes } from "@/features/cinematic/scenes";
import { catalog } from "@/features/products/catalog";
import { lineupSizes } from "@/config/storefront-navigation";
import type { ReactNode } from "react";
import { discoveryProducts, type Signature } from "./data";
import { Gallery } from "./gallery";
import "./discovery.css";

const scene = scenes.find((s) => s.id === "S08")!;

export function Discovery({
  base,
  review,
  experience,
  products = discoveryProducts,
  catalogSource,
  databaseGallery,
}: {
  base: string;
  review: boolean;
  products?: Signature[];
  catalogSource?: "static" | "database";
  experience?: Record<string, ReactNode>;
  databaseGallery?: ReactNode;
}) {
  return (
    <StorefrontSection id="fragrances" label={scene.title} surface="dark">
      <div className="lineup">
        <CampaignImage
          margin="0px"
          base={base}
          scene={scene}
          sizes={lineupSizes}
        />
        <div>
          <p className="sf-label">{scene.title}</p>
          <h2>{scene.heading}</h2>
          <p>{scene.copy}</p>
          <a className="sf-action" href="#signatures">
            {scene.action} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      {catalogSource && (
        <p className="sf-label" data-catalog-source={catalogSource}>
          Catalog source � {catalogSource}
        </p>
      )}
      {databaseGallery ?? (
        <DiscoveryGallery
          products={products}
          experience={experience}
          review={review}
        />
      )}
    </StorefrontSection>
  );
}

export function DiscoveryGallery({
  products,
  experience,
  review,
  ownAnchor = true,
}: {
  products: Signature[];
  experience?: Record<string, ReactNode>;
  review: boolean;
  ownAnchor?: boolean;
}) {
  return (
    <Gallery
      products={products}
      experience={experience}
      review={review}
      ownAnchor={ownAnchor}
      groups={catalog.collections.map((c) => ({
        slug: c.slug,
        title: scenes.find((s) => s.collectionId === c.id && s.order >= 4)!
          .title,
      }))}
    />
  );
}
