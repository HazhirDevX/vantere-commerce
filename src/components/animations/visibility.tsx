"use client";
import { useEffect } from "react";
export function Visibility() {
  useEffect(() => {
    const sync = () =>
      document.documentElement.toggleAttribute("data-paused", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      document.documentElement.removeAttribute("data-paused");
    };
  }, []);
  return null;
}
