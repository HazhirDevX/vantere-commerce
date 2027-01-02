import { openingPortraitSrcSet } from "@/features/cinematic/opening-delivery";
import { photographicPreviewEnabled } from "@/server/catalog/photographic-preview";
import { Closing } from "@/features/storefront/closing/section";
import { Discovery } from "@/features/storefront/discovery/section";
import { AnatomySection } from "@/features/storefront/anatomy/section";
import { CinematicHero } from "@/components/storefront/cinematic-hero";
import { StorefrontShell } from "@/components/storefront/shell";
import { Ingredients } from "@/features/storefront/ingredients/section";
import { Collections } from "@/features/storefront/collections/collections";
import { groups } from "@/features/storefront/collections/data";
import { destinations } from "@/config/storefront-navigation";

import { scenes } from "@/features/cinematic/scenes";
import { byId } from "@/features/cinematic/registry";
import { Inspector } from "./inspector";
import { getMotionReviewStudies } from "@/features/cinematic/motion-review";
import type { ReactNode } from "react";
import "./study.css";

const base = "/cinematic-lab/media/";
const motionStudies = getMotionReviewStudies(base);
const hero = scenes[1];
const entries = groups.map(({ collection, scene, products }) => {
  const image = byId.get(scene.desktop)!;
  return {
    name: scene.title,
    href: "#" + collection.slug,
    phrase: collection.slogan,
    scents: products.map((p) => p.name).join(" · "),
    image: base + image.sizes[1].file,
    alt: image.alt,
  };
});
export function Study({
  review,
  stage,
  action,
  anatomy,
  gallery,
  ingredientStudy,
  giftStudy,
  databaseGallery,
  catalogSource,
  inlinePortrait,
}: {
  review: boolean;
  stage?: ReactNode;
  action?: ReactNode;
  anatomy?: ReactNode;
  gallery?: Record<string, ReactNode>;
  ingredientStudy?: ReactNode;
  giftStudy?: ReactNode;
  databaseGallery?: ReactNode;
  catalogSource?: "static" | "database";
  inlinePortrait?: string;
}) {
  return (
    <StorefrontShell
      nav={{ ...destinations, entries }}
      overlay={
        review && (
          <Inspector
            wide={hero.framing.safe}
            tall={hero.portrait.safe}
            studies={motionStudies}
          />
        )
      }
    >
      <CinematicHero
        base={base}
        collection={destinations.collections.href}
        portraitSrcSet={
          inlinePortrait ??
          (photographicPreviewEnabled() ? openingPortraitSrcSet : undefined)
        }
        portraitPreload={!inlinePortrait}
        discovery="#anatomy"
        stage={stage}
        action={action}
      />
      <AnatomySection base={base} experience={anatomy} />
      <Collections base={base} />
      <Discovery
        base={base}
        review={review}
        experience={gallery}
        databaseGallery={databaseGallery}
        catalogSource={catalogSource}
      />
      <Ingredients base={base} review={review} experience={ingredientStudy} />
      <Closing base={base} review={review} giftExperience={giftStudy} />
    </StorefrontShell>
  );
}
