import type { ReactNode } from "react";
import {
  CampaignImage,
  StorefrontSection,
} from "@/components/storefront/section";
import { destinations, lineupSizes } from "@/config/storefront-navigation";
import { scenes } from "@/features/cinematic/scenes";
import { Gift } from "./gift";
import { ClosingReview } from "./review";
import "./closing.css";

const finale = scenes.find((scene) => scene.id === "S12")!;
export function Closing({
  base,
  review,
  giftExperience,
}: {
  base: string;
  review: boolean;
  giftExperience?: ReactNode;
}) {
  return (
    <>
      <Gift base={base} review={review} experience={giftExperience} />
      <StorefrontSection id="finale" label={finale.title} surface="dark">
        <div className="finale-plate">
          <CampaignImage
            scene={finale}
            base={base}
            sizes={lineupSizes}
            margin="0px"
          />
        </div>
        <div className="finale-text">
          <p className="sf-label">{finale.title}</p>
          <h2>{finale.heading}</h2>
          <p>{finale.copy}</p>
          <div className="finale-actions">
            <a className="sf-action" href={destinations.collections.href}>
              {finale.action}
              <span aria-hidden="true">↗</span>
            </a>
            <a href="#signatures">Explore all fragrances</a>
          </div>
        </div>
        {review && <ClosingReview />}
      </StorefrontSection>
    </>
  );
}
