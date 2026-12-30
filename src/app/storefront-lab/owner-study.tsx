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
import "./study.css";

const base = "/cinematic-lab/media/";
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
export function OwnerStudy() {
  return (
    <StorefrontShell nav={{ ...destinations, entries }}>
      <CinematicHero
        base={base}
        collection={destinations.collections.href}
        discovery="#anatomy"
      />
      <AnatomySection base={base} />
      <Collections base={base} />
      <Discovery base={base} review={false} />
      <Ingredients base={base} review={false} />
      <Closing base={base} review={false} />
    </StorefrontShell>
  );
}
