import { StorefrontShell } from "@/components/storefront/shell";
import {
  CinematicFrame,
  StorefrontSection,
} from "@/components/storefront/section";
import { Container, Grid } from "@/components/layout";
import { destinations } from "@/config/storefront-navigation";
import { catalog } from "@/features/products/catalog";
import { scenes } from "@/features/cinematic/scenes";
import { byId } from "@/features/cinematic/registry";
import { Inspector } from "./inspector";
import "./study.css";

const base = "/cinematic-lab/media/";
const hero = scenes[1];
const groups = catalog.collections.map((collection) => {
  const scene = scenes.find(
    (s) => s.collectionId === collection.id && s.order >= 4,
  )!;
  const products = catalog.fragrances.filter(
    (f) => f.collectionId === collection.id,
  );
  const image = byId.get(scene.desktop)!;
  return {
    collection,
    scene,
    products,
    entry: {
      name: scene.title,
      href: "#" + collection.slug,
      phrase: collection.slogan,
      scents: products.map((p) => p.name).join(" · "),
      image: base + image.sizes[1].file,
      alt: image.alt,
    },
  };
});
export function Study({ review }: { review: boolean }) {
  return (
    <StorefrontShell
      nav={{ ...destinations, entries: groups.map((g) => g.entry) }}
      overlay={review && <Inspector />}
    >
      <CinematicFrame
        className="study-lead"
        id="fragrances"
        surface="dark"
        header="transparent"
        scene={hero}
        base={base}
        priority
      >
        <p className="sf-label">
          Noctis <span /> {catalog.fragrances[0].concentration}
        </p>
        <h1>{hero.heading}</h1>
        <a tabIndex={0} className="sf-action" href="#collections">
          Explore the collections <span aria-hidden>↓</span>
        </a>
      </CinematicFrame>
      <div id="collections" tabIndex={-1}>
        {groups.map(({ collection, scene, products }, i) => (
          <CinematicFrame
            key={collection.id}
            id={collection.slug}
            surface={i === 1 || i === 2 ? "light" : "dark"}
            header={i === 1 ? "transparent" : "solid"}
            scene={scene}
            base={base}
            layout={i === 2 ? "reverse" : "split"}
          >
            <p className="sf-label">Collection &nbsp; 0{i + 1} / 04</p>
            <h2>{scene.title}</h2>
            <p>{collection.description}</p>
            <ul>
              {products.map((product) => (
                <li key={product.name}>{product.name}</li>
              ))}
            </ul>
          </CinematicFrame>
        ))}
      </div>
      <StorefrontSection id="discover" surface="light">
        <Container>
          <p className="sf-label">Discover</p>
          <h2>Notes from the Maison</h2>
          <Grid products>
            {groups.map(({ products }) => {
              const p = products[0];
              return (
                <article key={p.name}>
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
