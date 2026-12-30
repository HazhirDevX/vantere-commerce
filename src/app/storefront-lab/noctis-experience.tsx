import {
  ExperienceEntry,
  ExperienceGate,
} from "@/features/three/storefront-entry";
import "../3d-lab/lab.css";
import "./noctis-experience.css";

export function HeroStage() {
  return <div id="noctis-hero-viewport" />;
}
export function HeroEntry() {
  return <ExperienceEntry place="hero" />;
}
export function AnatomyExperience({ review }: { review: boolean }) {
  return (
    <div className="noctis-integration">
      <ExperienceEntry place="anatomy" />
      <div id="noctis-anatomy-viewport" />
      <ExperienceGate review={review} />
    </div>
  );
}
