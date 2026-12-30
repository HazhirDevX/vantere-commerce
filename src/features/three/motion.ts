import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cameraFor, type Camera, type View } from "./config";
import { mixCamera } from "./assembly";

export function animateValue(
  from: number,
  to: number,
  duration: number,
  update: (value: number) => void,
  finish: () => void,
) {
  const value = { progress: from };
  return gsap.to(value, {
    progress: to,
    duration,
    ease: "none",
    onUpdate: () => update(value.progress),
    onComplete: finish,
  });
}

export function playStudy(
  views: readonly View[],
  from: Camera,
  speed: number,
  update: (camera: Camera) => void,
  finish: () => void,
) {
  const timeline = gsap.timeline({ onComplete: finish });
  let initial = from;
  views.forEach((view, index) => {
    const start = initial;
    const end = cameraFor(view);
    const progress = { value: 0 };
    timeline.to(progress, {
      value: 1,
      duration: (index ? 1.15 : 0.7) / speed,
      ease: "sine.inOut",
      onUpdate: () => update(mixCamera(start, end, progress.value)),
    });
    initial = end;
  });
  return timeline;
}

export function linkJourney(
  hero: HTMLElement,
  anatomy: HTMLElement,
  update: (progress: number) => void,
) {
  gsap.registerPlugin(ScrollTrigger);
  return ScrollTrigger.create({
    trigger: hero,
    endTrigger: anatomy,
    start: "center center",
    end: "top 25%",
    onUpdate: ({ progress }) => update(progress),
  });
}
