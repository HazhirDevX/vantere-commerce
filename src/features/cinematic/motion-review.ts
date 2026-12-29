import { responsiveSource } from "./delivery";
import { byId } from "./registry";
import { transitions } from "./transitions";
import { homepageMotions, type HomepageMotion } from "./homepage-motion";

export type MotionReviewFrame = {
  id: string;
  src: string;
  srcSet: string;
  sizes: string;
  width: number;
  height: number;
  alt: string;
};

export type MotionReviewStudy = HomepageMotion & {
  title: string;
  duration: number;
  frames: readonly MotionReviewFrame[];
};

export function getMotionReviewStudies(base: string): MotionReviewStudy[] {
  return homepageMotions.map((decision) => {
    const study = transitions.find((item) => item.id === decision.id);
    if (!study) throw new Error("Missing motion study " + decision.id);
    return {
      ...decision,
      title: study.title,
      duration: study.duration,
      frames: study.frames.map((id) => {
        const plate = byId.get(id);
        if (!plate) throw new Error("Missing transition frame " + id);
        const source = responsiveSource(
          plate,
          base,
          "(min-width: 64rem) 18vw, 28vw",
        );
        return {
          id,
          src: source.src,
          srcSet: source.srcSet,
          sizes: source.sizes,
          width: source.width,
          height: source.height,
          alt: source.alt,
        };
      }),
    };
  });
}
