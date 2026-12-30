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
export async function Study({
  review,
  experience = false,
}: {
  review: boolean;
  experience?: boolean;
}) {
  const entry = experience ? await import("./noctis-experience") : null;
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
        discovery="#anatomy"
        stage={entry && <entry.HeroStage />}
        action={entry && <entry.HeroEntry />}
      />
      <AnatomySection
        base={base}
        experience={entry && <entry.AnatomyExperience review={review} />}
      />
      <Collections base={base} />
      <Discovery base={base} review={review} />
      <Ingredients base={base} review={review} />
      <Closing base={base} review={review} />
    </StorefrontShell>
  );
}
