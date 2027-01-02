import { DeferredCampaign } from "./deferred";
import type { CSSProperties, ReactNode } from "react";
import { Section } from "@/components/layout";
import { responsiveSource } from "@/features/cinematic/delivery";
import { byId } from "@/features/cinematic/registry";
import type { Scene } from "@/features/cinematic/types";

type Surface = {
  id: string;
  label?: string;
  surface: "light" | "dark";
  header?: "transparent" | "solid";
  children: ReactNode;
  className?: string;
};
export function StorefrontSection({
  id,
  surface,
  label,
  header = "solid",
  children,
  className,
}: Surface) {
  return (
    <Section
      id={id}
      aria-label={label}
      tabIndex={-1}
      data-theme={surface}
      data-surface={surface}
      data-header={header}
      className={className}
    >
      {children}
    </Section>
  );
}
type Campaign = {
  scene: Scene;
  base: string;
  priority?: boolean;
  margin?: string;
  decorative?: boolean;
  sizes?: string;
  portraitSrcSet?: string;
  portraitPreload?: boolean;
};
const portrait = "(max-aspect-ratio: 4/5)";
export function CampaignImage({
  scene,
  base,
  priority = false,
  margin,
  decorative = false,
  sizes = "100vw",
  portraitSrcSet,
  portraitPreload,
}: Campaign) {
  const source = (id: string) => {
    const plate = byId.get(id);
    if (!plate) throw Error("Unknown campaign " + id);
    return responsiveSource(plate, base, sizes, priority);
  };
  const wide = source(scene.desktop),
    tall = source(scene.mobile);
  const style = {
    "--ratio-wide": wide.width + "/" + wide.height,
    "--ratio-tall": tall.width + "/" + tall.height,
    "--focus-wide": scene.framing.focus.join("% ") + "%",
    "--focus-tall": scene.portrait.focus.join("% ") + "%",
  } as CSSProperties;
  const picture = (
    <picture style={style}>
      {portraitSrcSet && (
        <source
          media={portrait}
          type="image/avif"
          srcSet={portraitSrcSet}
          sizes={sizes}
          width={tall.width}
          height={tall.height}
        />
      )}
      <source
        media={portrait}
        srcSet={tall.srcSet}
        sizes={sizes}
        width={tall.width}
        height={tall.height}
      />
      <img
        {...wide}
        fetchPriority={priority ? "high" : "low"}
        decoding={priority ? "sync" : "async"}
        alt={decorative ? "" : wide.alt}
      />
    </picture>
  );
  return priority ? (
    <>
      {portraitPreload !== false && (
        <link
          rel="preload"
          as="image"
          media={portrait}
          type={portraitSrcSet ? "image/avif" : undefined}
          imageSrcSet={portraitSrcSet ?? tall.srcSet}
          imageSizes={sizes}
          fetchPriority="high"
        />
      )}
      <link
        rel="preload"
        as="image"
        media={`not all and ${portrait}`}
        imageSrcSet={wide.srcSet}
        imageSizes={sizes}
        fetchPriority="high"
      />
      {picture}
    </>
  ) : (
    <DeferredCampaign
      margin={margin}
      alt={decorative ? "" : wide.alt}
      style={style}
    >
      {picture}
    </DeferredCampaign>
  );
}
export function CinematicFrame({
  scene,
  base,
  priority,
  decorative,
  sizes,
  portraitSrcSet,
  portraitPreload,
  layout = "bleed",
  stage,
  caption,
  children,
  ...section
}: Surface &
  Campaign & {
    layout?: "bleed" | "split" | "reverse" | "viewport";
    stage?: ReactNode;
    caption?: ReactNode;
  }) {
  return (
    <StorefrontSection {...section}>
      <div
        className="sf-frame"
        data-layout={layout}
        data-scene={scene.id}
        data-bounds={scene.framing.bounds.join(" ")}
        data-portrait-bounds={scene.portrait.bounds.join(" ")}
      >
        <figure>
          <CampaignImage
            scene={scene}
            base={base}
            priority={priority}
            decorative={decorative}
            portraitSrcSet={portraitSrcSet}
            portraitPreload={portraitPreload}
            sizes={
              sizes ??
              (layout === "split" || layout === "reverse"
                ? "(min-width: 60rem) 58vw, 100vw"
                : "100vw")
            }
          />
          {stage}
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
        <div className="sf-copy">{children}</div>
      </div>
    </StorefrontSection>
  );
}
