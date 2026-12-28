"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";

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
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(box.current!);
    return () => observer.disconnect();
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
