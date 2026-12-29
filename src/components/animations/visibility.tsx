"use client";
import { useEffect } from "react";
export function Visibility() {
  useEffect(() => {
    const sync = () =>
      document.documentElement.toggleAttribute("data-paused", document.hidden);
    const pause = () =>
      document.documentElement.setAttribute("data-paused", "");
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", sync);
      document.documentElement.removeAttribute("data-paused");
    };
  }, []);
  return null;
}
