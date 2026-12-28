"use client";

import {
  useState,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Dialog } from "@/components/ui/disclosure";
import type { responsiveSource } from "@/features/cinematic/delivery";
import type { ComponentReference as Part } from "./data";

type Source = ReturnType<typeof responsiveSource>;
type Selection = { parts: Part[]; active: Part; choose: (part: Part) => void };

function Markers({ parts, active, choose }: Selection) {
  return parts.map((part) => {
    const [x, y] = part.anchor;
    const side = x < 50 ? 16 : 84;
    const selected = part.id === active.id;
    return (
      <div key={part.id}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            x1={side}
            y1={y}
            x2={x}
            y2={y}
            pathLength="1"
            vectorEffect="non-scaling-stroke"
            data-active={selected}
          />
        </svg>
        <button
          type="button"
          aria-label={part.label}
          aria-pressed={selected}
          aria-controls="material"
          style={{ left: side + "%", top: y + "%" }}
          onClick={() => choose(part)}
        >
          <span>{part.number}</span>
        </button>
      </div>
    );
  });
}

function Inspection({
  image,
  action,
  part,
}: {
  image: Source;
  action: string;
  part: Part;
}) {
  const [failed, setFailed] = useState(false);
  const [opened, setOpened] = useState(false);
  return (
    <div className="inspection">
      {failed ? (
        <p role="status">Detail unavailable. {image.alt}</p>
      ) : (
        <Dialog
          trigger={action}
          title={part.name}
          onOpen={() => setOpened(true)}
          icon={
            <>
              <picture>
                <source
                  media="(max-width:45.99rem)"
                  sizes="42vw"
                  srcSet={image.srcSet}
                />
                <img
                  {...image}
                  alt={image.alt}
                  fetchPriority="low"
                  onError={() => setFailed(true)}
                />
              </picture>
              <span>
                {action} <span aria-hidden="true">↗</span>
              </span>
            </>
          }
        >
          {opened && (
            <picture>
              <source
                media="(orientation:landscape)"
                sizes="56vh"
                srcSet={image.srcSet}
              />
              <img
                {...image}
                sizes="min(88vw, 56vh)"
                alt={image.alt}
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            </picture>
          )}
          <p>{image.alt}</p>
        </Dialog>
      )}
    </div>
  );
}

type Props = {
  parts: Part[];
  sources: Record<string, Source>;
  action: string;
  scene: string;
  ground: string;
  intro: ReactNode;
  children: ReactNode;
};
export function Explorer({
  parts,
  sources,
  action,
  scene,
  ground,
  intro,
  children,
}: Props) {
  const [active, select] = useState(parts[0]);
  const [visible, reveal] = useState(false);
  const [photo, loaded] = useState<"waiting" | "ready" | "failed">("waiting");
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const figure = ref.current!;
    if (!("IntersectionObserver" in window)) {
      const timer = setTimeout(() => reveal(true), 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          reveal(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(figure);
    return () => observer.disconnect();
  }, []);
  function choose(part: Part) {
    select(part);
    reveal(true);
  }
  return (
    <div
      className="assembly"
      data-scene={scene}
      data-active={active.id}
      data-visible={visible}
      style={{ "--ground": ground } as CSSProperties}
    >
      {intro}
      <figure
        ref={ref}
        aria-label="Exploded view of NOCTIS"
        data-photo={photo}
        onLoadCapture={() => loaded("ready")}
        onErrorCapture={() => loaded("failed")}
      >
        {children}
        {photo === "ready" && (
          <Markers parts={parts} active={active} choose={choose} />
        )}
        {photo === "failed" && (
          <figcaption>
            Assembly photograph unavailable. Explore NOCTIS from cap to base in
            the component index.
          </figcaption>
        )}
      </figure>
      <div className="component-key">
        <p className="sf-label">Choose a component</p>
        <ol>
          {parts.map((part) => (
            <li key={part.id}>
              <button
                type="button"
                aria-pressed={part.id === active.id}
                aria-controls="material"
                onClick={() => choose(part)}
              >
                <span>{part.number}</span>
                {part.name}
              </button>
            </li>
          ))}
        </ol>
        <noscript>
          <ol>
            {parts.map((part) => (
              <li key={part.id}>
                <h3>{part.label}</h3>
                <p>
                  {part.material} · {part.description}
                </p>
              </li>
            ))}
          </ol>
        </noscript>
      </div>
      <div className="material-study">
        <div id="material" aria-live="polite" aria-atomic="true">
          <div key={active.id}>
            <h3>{active.label}</h3>
            <p className="sf-label">{active.material}</p>
            <p>{active.description}</p>
          </div>
        </div>
        {visible && (
          <Inspection
            key={active.id}
            image={sources[active.macro]}
            action={action}
            part={active}
          />
        )}
      </div>
    </div>
  );
}
