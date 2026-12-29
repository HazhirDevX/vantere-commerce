import {
  CampaignImage,
  StorefrontSection,
} from "@/components/storefront/section";
import { scenes } from "@/features/cinematic/scenes";
import {
  catalog,
  getNote,
  getVariants,
  formatPrice,
} from "@/features/products/catalog";
import { allPhotography } from "@/features/products/data/all-photography";
import { lineupSizes } from "@/config/storefront-navigation";
import { Gallery } from "./gallery";
import "./discovery.css";

const scene = scenes.find((s) => s.id === "S08")!;
const views = ["front", "angle", "macro", "packaging", "lifestyle"];
const products = catalog.fragrances.map((p) => {
  const collection = catalog.collections.find((c) => c.id === p.collectionId)!;
  return {
    id: p.id,
    name: p.name,
    collection: collection.name,
    group: collection.slug,
    family: p.family,
    description: p.short,
    notes: p.primaryNotes.map((id) => getNote(id)!.name).join(" · "),
    concentration: p.concentration,
    variants: getVariants(p.id).map((v) => ({
      sku: v.sku,
      size: v.sizeMl,
      label: v.sizeMl + " ml" + (v.edition === "Travel" ? " Travel" : ""),
      price: formatPrice(v.price),
    })),
    photos: views.map((view) => {
      const photo = allPhotography.find(
        (f) => f.productId === p.id && f.id.endsWith("-" + view),
      );
      if (!photo) throw Error("Missing " + view + " for " + p.name);
      const [small, medium, large] = photo.renditions;
      return {
        id: photo.id,
        alt: photo.alt,
        view,
        thumb: small.file,
        medium: medium.file,
        large: large.file,
        width: large.width,
        mid: medium.width,
      };
    }),
  };
});
export type Signature = (typeof products)[number];

export function Discovery({ base, review }: { base: string; review: boolean }) {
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
      <Gallery
        products={products}
        review={review}
        groups={catalog.collections.map((c) => ({
          slug: c.slug,
          title: scenes.find((s) => s.collectionId === c.id && s.order >= 4)!
            .title,
        }))}
      />
    </StorefrontSection>
  );
}
