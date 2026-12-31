"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Placement = "hero" | "anatomy";
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function ExperienceEntry({ place }: { place: Placement }) {
  const hydrated = useSyncExternalStore(subscribe, client, server);
  return (
    <button
      type="button"
      disabled={!hydrated}
      className="noctis-3d-entry"
      aria-controls="noctis-3d"
      onClick={() => {
        const mount = document.getElementById("noctis-3d");
        if (mount) mount.dataset.activation = place;
        document.dispatchEvent(
          new CustomEvent("vantere:graphics-owner", {
            detail: "noctis-anatomy",
          }),
        );
        document.dispatchEvent(
          new CustomEvent("noctis:explore", { detail: place }),
        );
      }}
    >
      {place === "hero" ? "Explore in 3D" : "Inspect anatomy in 3D"}
    </button>
  );
}

export function ExperienceGate({ review }: { review: boolean }) {
  const [view, setView] = useState<{
    View: typeof import("./lab").Lab;
    embedded: { host: HTMLDivElement; startAt: Placement };
  } | null>(null);
  const [status, setStatus] = useState("");
  const mount = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let opening = false;
    let operation = 0;
    let host: HTMLDivElement | undefined;
    let placement: Placement = "hero";
    const activate = (event: Event) => {
      const place = (event as CustomEvent<Placement>).detail;
      placement = place;
      if (mount.current) delete mount.current.dataset.activation;
      const slot = document.getElementById(`noctis-${place}-viewport`);
      if (!slot) return;
      if (host) {
        slot.append(host);
        return;
      }
      if (opening) return;
      opening = true;
      const request = ++operation;
      setStatus("Loading the NOCTIS 3D viewer.");
      void import("./lab").then(
        ({ Lab }) => {
          if (disposed || request !== operation) return;
          const destination = document.getElementById(
            `noctis-${placement}-viewport`,
          );
          if (!destination) return;
          host = document.createElement("div");
          host.className = "noctis-moving-viewport";
          destination.append(host);
          setView({ View: Lab, embedded: { host, startAt: placement } });
          setStatus("");
        },
        () => {
          if (disposed || request !== operation) return;
          opening = false;
          setStatus(
            "The 3D viewer could not load. The photograph is available. Select Explore in 3D to retry.",
          );
        },
      );
    };
    const release = (event: Event) => {
      if ((event as CustomEvent<string>).detail === "noctis-anatomy") return;
      opening = false;
      operation++;
      host?.remove();
      host = undefined;
      setView(null);
    };
    document.addEventListener("vantere:graphics-owner", release);
    document.addEventListener("noctis:explore", activate);
    const pending = mount.current?.dataset.activation;
    if (pending === "hero" || pending === "anatomy")
      activate(new CustomEvent("noctis:explore", { detail: pending }));
    return () => {
      disposed = true;
      host?.remove();
      document.removeEventListener("vantere:graphics-owner", release);
      document.removeEventListener("noctis:explore", activate);
    };
  }, []);
  return (
    <div id="noctis-3d" className="noctis-embedded noctis-lab" ref={mount}>
      <p className="noctis-experience-status" role="status">
        {status}
      </p>
      {view && <view.View review={review} embedded={view.embedded} />}
    </div>
  );
}
