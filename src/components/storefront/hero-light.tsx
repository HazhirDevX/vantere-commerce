"use client";
import { useEffect, useRef } from "react";
const seen = "vantere:signature";

export function HeroLight({
  signature,
  illumination,
}: {
  signature: number;
  illumination: number;
}) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const light = layer.current!,
      root = light.closest<HTMLElement>(".cut")!,
      photo = root.querySelector("img")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
      fine = matchMedia("(hover: hover) and (pointer: fine)");
    let visible = true,
      frame = 0,
      timer = 0,
      x = 0,
      y = 0;
    root.style.setProperty("--trace", signature + "ms");
    root.style.setProperty("--shine", illumination + "ms");
    function settle() {
      clearTimeout(timer);
      root.dataset.opening = "settled";
    }
    function active() {
      return (
        visible &&
        !document.hidden &&
        !reduced.matches &&
        !root.hasAttribute("data-static")
      );
    }
    function update() {
      frame = 0;
      if (!active()) return;
      const rect = root.getBoundingClientRect();
      const exit = Math.min(1, Math.max(0, -rect.top / rect.height));
      light.style.setProperty("--shade", String(exit * 0.54));
      light.style.setProperty("--dx", x + "px");
      light.style.setProperty("--dy", y + "px");
    }
    function schedule() {
      if (!frame && active()) frame = requestAnimationFrame(update);
    }
    function move(event: PointerEvent) {
      if (!active() || !fine.matches || event.pointerType !== "mouse") return;
      x = (event.clientX / innerWidth - 0.5) * Math.min(innerWidth * 0.22, 360);
      y = (event.clientY / innerHeight - 0.5) * 120;
      schedule();
    }
    function reset() {
      x = y = 0;
      schedule();
    }
    function sync() {
      const enabled = active();
      root.toggleAttribute("data-lit", enabled);
      if (!enabled) {
        cancelAnimationFrame(frame);
        frame = 0;
        settle();
      }
      reset();
    }
    function play(restart = true) {
      settle();
      if (!active()) return;
      // Button replays can restart an active animation. First entry has no previous animation.
      if (restart) void root.offsetWidth;
      root.dataset.opening = "playing";
      timer = window.setTimeout(settle, illumination + 420);
    }
    function checkImage() {
      root.toggleAttribute(
        "data-unavailable",
        photo.complete && !photo.naturalWidth,
      );
    }
    checkImage();
    if (!("IntersectionObserver" in window)) return;
    photo.addEventListener("error", checkImage);
    photo.addEventListener("load", checkImage);
    sync();
    settle();
    const entrance = requestAnimationFrame(() => {
      if (location.hash || scrollY >= 2 || !active()) return;
      try {
        if (!sessionStorage.getItem(seen)) {
          sessionStorage.setItem(seen, "1");
          play(false);
        }
      } catch {
        /* Restricted storage gets the complete still. */
      }
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", reset);
    const replay = () => play();
    root.addEventListener("replay", replay);
    root.addEventListener("settle", settle);
    root.addEventListener("motionchange", sync);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    fine.addEventListener("change", reset);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("hashchange", settle);
    return () => {
      cancelAnimationFrame(entrance);
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      root.removeEventListener("replay", replay);
      root.removeEventListener("settle", settle);
      root.removeEventListener("motionchange", sync);
      photo.removeEventListener("error", checkImage);
      photo.removeEventListener("load", checkImage);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      fine.removeEventListener("change", reset);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", settle);
    };
  }, [signature, illumination]);
  return (
    <div aria-hidden className="cut-light" ref={layer}>
      <span />
      <i />
    </div>
  );
}
