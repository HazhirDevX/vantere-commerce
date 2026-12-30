import {
  CampaignImage,
  StorefrontSection,
} from "@/components/storefront/section";
import { byId } from "@/features/cinematic/registry";
import { responsiveSource } from "@/features/cinematic/delivery";
import { parts, scene } from "./data";
import { Explorer } from "./explorer";
import type { ReactNode } from "react";
import "./anatomy.css";

export function AnatomySection({
  base,
  experience,
}: {
  base: string;
  experience?: ReactNode;
}) {
  const sources = Object.fromEntries(
    [...new Set(parts.map((p) => p.macro))].map((id) => [
      id,
      responsiveSource(byId.get(id)!, base, "(min-width:64rem) 15vw, 42vw"),
    ]),
  );
  return (
    <StorefrontSection id="anatomy" surface="dark">
      <Explorer
        parts={parts}
        sources={sources}
        action={scene.action}
        scene={scene.id}
        ground={scene.background}
        intro={
          <div id="anatomy-intro" tabIndex={-1}>
            <p className="sf-label">
              NOCTIS &nbsp; / &nbsp; The art of construction
            </p>
            <h2>{scene.heading}</h2>
            <p>{scene.copy}</p>
          </div>
        }
      >
        <CampaignImage
          scene={scene}
          base={base}
          sizes="(min-width:64rem) min(44vw, 69svh), (min-width:46rem) 54vw, min(100vw, 420px)"
        />
      </Explorer>
      {experience}
    </StorefrontSection>
  );
}
