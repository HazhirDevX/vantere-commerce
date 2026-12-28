"use client";
import { useState } from "react";
import type { Signature } from "./section";
export const media = "/product-lab/media/";

export function Photography({
  product,
  review,
}: {
  product: Signature;
  review: boolean;
}) {
  const photos = product.photos;
  const [shown, setShown] = useState<number | null>(null);
  const [loaded, remember] = useState<number[]>([]);
  const [choice, choose] = useState(0);
  const [failed, fail] = useState(false);
  const [sources, inspect] = useState<Record<number, string>>({});
  function request(i: number) {
    fail(false);
    const index = (i + photos.length) % photos.length;
    if (loaded.includes(index)) setShown(index);
    choose(index);
  }
  const loading = shown !== choice && !failed;
  return (
    <div className="views">
      <div className="scent-stage">
        {photos.map((photo, i) =>
          loaded.includes(i) || i === shown || (loading && choice === i) ? (
            <picture key={photo.id}>
              <img
                alt={photo.alt}
                aria-hidden={shown !== i}
                data-current={shown === i}
                src={media + photo.medium}
                srcSet={
                  media +
                  photo.medium +
                  " " +
                  photo.mid +
                  "w, " +
                  media +
                  photo.large +
                  " " +
                  photo.width +
                  "w"
                }
                sizes="(max-width:49rem) 90vw, min(48vw, 35rem)"
                onLoad={(e) => {
                  remember((old) => (old.includes(i) ? old : [...old, i]));
                  if (i === choice) setShown(i);
                  if (review) {
                    const image = e.currentTarget;
                    const value = [
                      image.currentSrc.split("/").pop(),
                      image.clientWidth + " × " + image.clientHeight,
                    ].join(" · ");
                    inspect((previous) => ({ ...previous, [i]: value }));
                  }
                }}
                onError={() => {
                  if (i === choice) {
                    remember((old) => old.filter((id) => id !== i));
                    if (i === shown) setShown(null);
                    fail(true);
                  }
                }}
              />
            </picture>
          ) : null,
        )}
      </div>
      <div className="view-row">
        <button
          aria-label="Previous photograph"
          onClick={() => request(choice - 1)}
        >
          ←
        </button>
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            aria-label={"Show " + photo.view}
            aria-pressed={choice === i}
            onClick={() => request(i)}
          >
            <picture>
              <img src={media + photo.thumb} width="44" height="55" alt="" />
            </picture>
          </button>
        ))}
        <button
          aria-label="Next photograph"
          onClick={() => request(choice + 1)}
        >
          →
        </button>
      </div>
      <p role="status">
        {failed
          ? "Photograph unavailable"
          : loading
            ? "Loading photograph…"
            : photos[choice].view + " · 100 ml pictured"}
      </p>
      {failed && (
        <button onClick={() => request(choice)}>Retry photograph</button>
      )}
      {review && (
        <div className="bench">
          {shown !== null && sources[shown]}
          <button onClick={() => fail(true)}>Simulate failure</button>
        </div>
      )}
    </div>
  );
}
