"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";

const observers = new Map<
  string,
  {
    observer: IntersectionObserver;
    pending: Map<Element, () => void>;
  }
>();

function observeCampaign(element: Element, margin: string, ready: () => void) {
  let group = observers.get(margin);
  if (!group) {
    const pending = new Map<Element, () => void>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) pending.get(entry.target)?.();
        }
      },
      { rootMargin: margin },
    );
    group = { observer, pending };
    observers.set(margin, group);
  }
  const { observer, pending } = group;
  const release = () => {
    if (!pending.delete(element)) return;
    observer.unobserve(element);
    if (!pending.size) {
      observer.disconnect();
      observers.delete(margin);
    }
  };
  pending.set(element, () => {
    release();
    ready();
  });
  observer.observe(element);
  return release;
}

// Native lazy loading can still fetch several thousand pixels ahead on fast networks.
export function DeferredCampaign({
  children,
  style,
  alt,
  margin = "320px 0px",
}: {
  children: ReactNode;
  style: CSSProperties;
  alt: string;
  margin?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      const timer = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(timer);
    }
    if (!box.current) return;
    return observeCampaign(box.current, margin, () => setNear(true));
  }, [margin]);
  return (
    <div className="sf-deferred" ref={box} style={style}>
      {near ? (
        children
      ) : (
        <>
          <noscript>{children}</noscript>
          <span className="sf-alternative">{alt}</span>
        </>
      )}
    </div>
  );
}
