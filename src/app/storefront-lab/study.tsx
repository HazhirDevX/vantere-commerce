import { Discovery } from "@/features/storefront/discovery/section";
import { AnatomySection } from "@/features/storefront/anatomy/section";
import { CinematicHero } from "@/components/storefront/cinematic-hero";
import { StorefrontShell } from "@/components/storefront/shell";
import { StorefrontSection } from "@/components/storefront/section";
import { Collections } from "@/features/storefront/collections/collections";
import { groups } from "@/features/storefront/collections/data";
import { Container, Grid } from "@/components/layout";
import { destinations } from "@/config/storefront-navigation";

import { scenes } from "@/features/cinematic/scenes";
import { byId } from "@/features/cinematic/registry";
import { Inspector } from "./inspector";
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
export function Study({ review }: { review: boolean }) {
  return (
    <StorefrontShell
      nav={{ ...destinations, entries }}
      overlay={
        review && (
          <Inspector wide={hero.framing.safe} tall={hero.portrait.safe} />
        )
      }
    >
      <CinematicHero
        base={base}
        collection={destinations.collections.href}
        discovery="#anatomy"
      />
      <AnatomySection base={base} />
      <Collections base={base} />
      <Discovery base={base} review={review} />
      <StorefrontSection id="discover" surface="light">
        <Container>
          <p className="sf-label">Discover</p>
          <h2>Notes from the Maison</h2>
          <Grid products>
            {groups.slice(1).map(({ products }) => {
              const p = products[0];
              return (
                <article
                  key={p.name}

                  tabIndex={-1}
                >
                  <h3>{p.name}</h3>
                  <p>{p.short}</p>
                </article>
              );
            })}
          </Grid>
        </Container>
      </StorefrontSection>
    </StorefrontShell>
  );
}
