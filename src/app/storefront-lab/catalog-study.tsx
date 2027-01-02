import { Suspense, type ReactNode } from "react";
import { catalogSource } from "@/server/catalog/configuration";
import { peekDiscovery, readDiscovery } from "@/server/catalog/discovery";
import { DiscoveryGallery } from "@/features/storefront/discovery/section";
import { Study } from "./study";

type StudyProps = Parameters<typeof Study>[0];
type Snapshot = Awaited<ReturnType<typeof readDiscovery>>;

function Results({
  snapshot,
  review,
  gallery,
}: Pick<StudyProps, "review" | "gallery"> & { snapshot: Snapshot }) {
  return (
    <>
      {review && (
        <p
          className="sf-label"
          data-catalog-source="database"
          data-catalog-cache={snapshot.state}
          data-catalog-query-ms={snapshot.value.queryMs}
          data-catalog-mapping-ms={snapshot.value.mappingMs}
          data-catalog-refreshed-at={snapshot.refreshedAt}
        >
          Catalog source · database
        </p>
      )}
      <DiscoveryGallery
        products={snapshot.value.products}
        experience={gallery}
        review={review}
        ownAnchor={false}
      />
    </>
  );
}

function CatalogNotice({ href, error }: { href: string; error?: boolean }) {
  return (
    <div className="scent-catalog-notice" role="status">
      <p>
        {error
          ? "Fragrance discovery is temporarily unavailable."
          : "Preparing the fragrance collection…"}
      </p>
      <a className="sf-action" href={href}>
        {error ? "Retry fragrance discovery" : "Open the complete gallery"}
      </a>
    </div>
  );
}

async function DatabaseGallery({
  review,
  gallery,
  fresh,
  href,
}: Pick<StudyProps, "review" | "gallery"> & {
  fresh: boolean;
  href: string;
}) {
  const snapshot = await readDiscovery(fresh).catch(() => null);
  return snapshot ? (
    <Results snapshot={snapshot} review={review} gallery={gallery} />
  ) : (
    <CatalogNotice href={href} error />
  );
}

export function CatalogStudy({
  catalogMode,
  experience,
  ...props
}: StudyProps & {
  catalogMode?: string;
  experience?: boolean;
}): ReactNode {
  if (catalogSource() === "static")
    return (
      <Study {...props} catalogSource={props.review ? "static" : undefined} />
    );

  const fresh = props.review && catalogMode === "fresh";
  const href = `/storefront-lab${experience ? "/experience" : ""}?catalog=complete${props.review ? "&review=1" : ""}#signatures`;
  const hit = fresh ? undefined : peekDiscovery();
  const results = hit ? (
    <Results
      snapshot={{ ...hit, state: "hit" }}
      review={props.review}
      gallery={props.gallery}
    />
  ) : (
    <DatabaseGallery
      fresh={fresh}
      review={props.review}
      gallery={props.gallery}
      href={href}
    />
  );

  return (
    <Study
      {...props}
      databaseGallery={
        <div id="signatures" tabIndex={-1}>
          {catalogMode === "complete" ? (
            results
          ) : (
            <Suspense fallback={<CatalogNotice href={href} />}>
              {results}
            </Suspense>
          )}
        </div>
      }
    />
  );
}
