import { useEffect, type RefObject } from "react";
export function useEnvironment(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = ref.current!;
    const sections = Array.from(
      header.parentElement!.querySelectorAll<HTMLElement>("[data-surface]"),
    );
    let raf = 0,
      compact = false,
      active = 0;
    function sync() {
      raf = 0;
      compact = window.scrollY > (compact ? 32 : 64);
      const line = header.offsetHeight + 10;
      // A small dead band prevents toggling on fractional scroll positions.
      const next = sections.findLastIndex(
        (s, i) =>
          s.getBoundingClientRect().top <= line + (i <= active ? 4 : -4),
      );
      active = Math.max(next, 0);
      const section = sections[active];
      const theme = section?.dataset.surface ?? "dark";
      const finish = section?.dataset.header ?? "solid";
      const top = section?.getBoundingClientRect().top ?? 1;
      const clear = String(
        finish === "transparent" &&
          top <= 0 &&
          top >= -32 &&
          window.innerWidth >= 960,
      );
      if (header.dataset.clear !== clear) header.dataset.clear = clear;
      if (header.dataset.theme !== theme) header.dataset.theme = theme;
      if (header.dataset.finish !== finish) header.dataset.finish = finish;
      if (header.dataset.compact !== String(compact))
        header.dataset.compact = String(compact);
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(sync);
    }
    sync();
    header.dataset.ready = "true";
    const observer = new ResizeObserver(schedule);
    sections.forEach((s) => observer.observe(s));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref]);
}
