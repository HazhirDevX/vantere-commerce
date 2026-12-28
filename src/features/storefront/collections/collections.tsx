import { BrandMonogram } from "@/components/brand";
import {
  CampaignImage,
  StorefrontSection,
} from "@/components/storefront/section";
import type { CSSProperties } from "react";
import { chapter, groups } from "./data";
import { Selection } from "./selection";
import "./collections.css";

function inset([x, y, right, bottom]: readonly number[]) {
  return [y, 100 - right, 100 - bottom, x].map((n) => n + "%").join(" ");
}
export function Collections({ base }: { base: string }) {
  return (
    <div id="collections" tabIndex={-1}>
      <StorefrontSection id="worlds" className="worlds" surface="dark">
        <span>
          <BrandMonogram decorative />
        </span>
        <p className="sf-label">The collections</p>
        <h2>Four worlds. One signature.</h2>
        <p>
          Twelve fragrances, composed across shadow, light, nature and emotion.
        </p>
      </StorefrontSection>
      <nav aria-label="Collection chapters" className="chapters">
        {groups.map(({ collection, scene }, i) => (
          <a key={collection.id} href={"#" + collection.slug}>
            <span>0{i + 1}</span>
            {scene.title}
          </a>
        ))}
      </nav>
      {groups.map((group, i) => {
        const { scene, collection } = group;
        const model = chapter(group, base);
        const next = groups[i + 1];
        return (
          <StorefrontSection
            key={collection.id}
            id={model.id}
            className="chapter"
            surface={i === 1 || i === 2 ? "light" : "dark"}
            label={scene.title}
          >
            <div
              className="sf-frame room"
              data-scene={scene.id}
              data-collection={collection.id}
              style={
                {
                  "--wide-safe": inset(scene.framing.safe),
                  "--tall-safe": inset(scene.portrait.safe),
                  "--wide-bounds": inset(scene.framing.bounds),
                  "--tall-bounds": inset(scene.portrait.bounds),
                } as CSSProperties
              }
            >
              <div className="chapter-title">
                <p className="sf-label">
                  0{i + 1} / 04 &nbsp; · &nbsp; {collection.meaning}
                </p>
                <h2>{scene.heading}</h2>
                <p>{scene.copy}</p>
              </div>
              <Selection model={model} description={collection.description}>
                <CampaignImage scene={scene} base={base} sizes={model.sizes} />
              </Selection>
              <a
                className="continue sf-action"
                href={next ? "#" + next.collection.slug : "#fragrances"}
              >
                {next?.scene.title ?? "The Twelve Signatures"}
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </StorefrontSection>
        );
      })}
    </div>
  );
}
