"use client";

import { useEffect } from "react";
import { homepageMotions } from "@/features/cinematic/homepage-motion";
import { transitions } from "@/features/cinematic/transitions";

type ReplayRequest = CustomEvent<{ id: string }>;

export function StorefrontMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".store");
    if (!root) return;
    const store = root;
    const ownsConcept = !store.hasAttribute("data-motion-concept");
    if (ownsConcept) store.dataset.motionConcept = "cinematic";
    const main = root.querySelector("main");
    if (!main) return;

    const destinations = new Map<string, string[]>();
    for (const motion of homepageMotions) {
      const ids = destinations.get(motion.target) ?? [];
      ids.push(motion.id);
      destinations.set(motion.target, ids);
    }

    const sections = Array.from(
      main.querySelectorAll<HTMLElement>("section[id]"),
    );
    for (const section of sections) {
      const ids = destinations.get(section.id);
      if (ids?.length) section.dataset.motionCut = ids.join(" ");
    }

    const active = new Map<HTMLElement, number>();
    let initialObservation = true;

    function finish(section: HTMLElement, shouldUpdate = true) {
      section.removeAttribute("data-motion-state");
      delete section.dataset.motionReplay;
      active.delete(section);
      if (shouldUpdate) updateCurrent();
    }

    function updateCurrent() {
      const candidates = [...active.entries()]
        .filter(([, ratio]) => ratio > 0)
        .sort((a, b) => b[1] - a[1]);
      const section = candidates[0]?.[0];
      const cut = section?.dataset.motionCut?.split(" ")[0];
      if (cut) store.dataset.motionCurrent = cut;
      else delete store.dataset.motionCurrent;
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function setDuration(section: HTMLElement, id: string) {
      const rate = Number(store.dataset.motionRate ?? "1");
      const duration =
        transitions.find((item) => item.id === id)?.duration ?? 650;
      section.style.setProperty(
        "--motion-cut-duration",
        `${duration / (Number.isFinite(rate) && rate > 0 ? rate : 1)}ms`,
      );
    }
    function settleAll() {
      for (const section of sections) {
        section.removeAttribute("data-motion-state");
        delete section.dataset.motionReplay;
      }
      active.clear();
      updateCurrent();
    }
    function onPreference() {
      if (reduced.matches) settleAll();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const section = entry.target as HTMLElement;
          if (!entry.isIntersecting) {
            finish(section, false);
            continue;
          }
          active.set(section, entry.intersectionRatio);
          section.dataset.motionEntered = "true";
          if (initialObservation) {
            finish(section, false);
            continue;
          }
          if (
            reduced.matches ||
            store.hasAttribute("data-motion-preview-static") ||
            matchMedia("(max-width: 45.99rem)").matches
          ) {
            finish(section, false);
            continue;
          }
          section.dataset.motionState = "entering";
          const id = section.dataset.motionCut?.split(" ")[0] ?? "";
          setDuration(section, id);
          updateCurrent();
        }
        initialObservation = false;
        updateCurrent();
      },
      { threshold: [0, 0.12, 0.35, 0.6], rootMargin: "0px 0px -8% 0px" },
    );
    sections.forEach((section) => observer.observe(section));

    function onAnimationEnd(event: AnimationEvent) {
      if (!(event.target instanceof HTMLElement)) return;
      const section = event.target.closest<HTMLElement>(
        "section[data-motion-state]",
      );
      if (section && event.target.parentElement === section) finish(section);
    }
    function replay(event: Event) {
      const id = (event as ReplayRequest).detail?.id;
      const motion = homepageMotions.find((item) => item.id === id);
      if (!motion || motion.mode === "selection") return;
      if (motion.mode === "opening") {
        document
          .querySelector<HTMLElement>(".cut")
          ?.dispatchEvent(new Event("replay"));
        return;
      }
      const section = document.getElementById(motion.target);
      if (!section) return;
      section.scrollIntoView({ behavior: "auto", block: "center" });
      setDuration(section, motion.id);
      section.dataset.motionState = "replaying";
      section.dataset.motionReplay = id;
    }
    function clearReplay(event: AnimationEvent) {
      if (!(event.target instanceof HTMLElement)) return;
      const section = event.target.closest<HTMLElement>(
        "section[data-motion-replay]",
      );
      if (section) {
        delete section.dataset.motionReplay;
        finish(section);
      }
    }
    function onPreviewChange() {
      if (store.hasAttribute("data-motion-preview-static")) settleAll();
      for (const section of sections) {
        const id = section.dataset.motionCut?.split(" ")[0];
        if (id && section.dataset.motionState) setDuration(section, id);
      }
    }
    function onPageHide() {
      settleAll();
    }
    function onPageShow() {
      if (document.hidden) return;
      const visible = sections.map((section) => {
        const rect = section.getBoundingClientRect();
        return { section, visible: rect.bottom > 0 && rect.top < innerHeight };
      });
      for (const entry of visible)
        if (entry.visible) entry.section.dataset.motionEntered = "true";
      updateCurrent();
    }

    main.addEventListener("animationend", onAnimationEnd);
    main.addEventListener("animationcancel", onAnimationEnd as EventListener);
    main.addEventListener("animationend", clearReplay);
    main.addEventListener("animationcancel", clearReplay as EventListener);
    document.addEventListener("vantere:motion-replay", replay as EventListener);
    store.addEventListener("vantere:motion-setting", onPreviewChange);
    reduced.addEventListener("change", onPreference);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    store.dataset.motionReady = "true";

    return () => {
      observer.disconnect();
      main.removeEventListener("animationend", onAnimationEnd);
      main.removeEventListener(
        "animationcancel",
        onAnimationEnd as EventListener,
      );
      main.removeEventListener("animationend", clearReplay);
      main.removeEventListener("animationcancel", clearReplay as EventListener);
      document.removeEventListener(
        "vantere:motion-replay",
        replay as EventListener,
      );
      store.removeEventListener("vantere:motion-setting", onPreviewChange);
      reduced.removeEventListener("change", onPreference);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      delete store.dataset.motionReady;
      delete store.dataset.motionCurrent;
      if (ownsConcept) delete store.dataset.motionConcept;
      for (const section of sections) {
        delete section.dataset.motionCut;
        delete section.dataset.motionState;
        delete section.dataset.motionEntered;
        delete section.dataset.motionReplay;
        section.style.removeProperty("--motion-cut-duration");
      }
    };
  }, []);

  return null;
}
