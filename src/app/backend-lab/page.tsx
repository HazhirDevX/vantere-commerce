import Link from "next/link";
import { notFound } from "next/navigation";
import {
  catalogSource,
  privateCatalogEnabled,
} from "@/server/catalog/configuration";
import { catalogRepository } from "@/server/catalog/repository";
import { catalogServices } from "@/server/catalog/services";
import { database } from "@/server/db/client";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "VANTÈRE · Backend laboratory",
  robots: { index: false, follow: false },
};

async function inspect() {
  try {
    const source = catalogSource();
    const started = performance.now();
    const repository = catalogRepository(database());
    const services = catalogServices(repository);
    const [counts, product] = await Promise.all([
      repository.diagnostics(),
      services.fragrance("noctis"),
    ]);
    const [
      collections,
      fragrances,
      variants,
      notes,
      media,
      originals,
      imported,
    ] = counts;
    return {
      source,
      elapsed: Math.round(performance.now() - started),
      imported,
      product,
      rows: {
        Collections: collections,
        Fragrances: fragrances,
        Variants: variants,
        Notes: notes,
        "Media references": media,
        "Bottle models": originals,
      },
    };
  } catch {
    return null;
  }
}

export default async function BackendLab() {
  if (!privateCatalogEnabled()) notFound();
  const report = await inspect();
  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-10 sm:py-20">
      <p className="mb-4 text-sm tracking-widest uppercase">VANTÈRE</p>
      <h1 className="mb-8 text-4xl sm:text-6xl">Backend laboratory</h1>
      {report ? (
        <>
          <p>Storefront reader · {report.source}</p>
          <p>PostgreSQL connection · available</p>
          <p>
            Catalog migration and verified import ·{" "}
            {report.imported?.verified ? "recorded" : "unverified"}
          </p>
          {report.imported && (
            <p>Last import · {report.imported.importedAt.toISOString()}</p>
          )}
          <p>Page diagnostic reads · {report.elapsed} ms</p>
          <dl className="my-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {Object.entries(report.rows).map(([label, count]) => (
              <div key={label} className="border border-current/20 p-4">
                <dt>{label}</dt>
                <dd className="mt-2 text-3xl">{count}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mb-3 text-3xl">{report.product.name}</h2>
          <p>
            {report.product.collection.name} · {report.product.family}
          </p>
          <p className="mt-3">
            {report.product.variants.map((item) => item.sku).join(" · ")}
          </p>
          <p>{report.product.notes.top.map((item) => item.name).join(" · ")}</p>
          <p>
            {report.product.media.length} media mappings ·{" "}
            {report.product.models.length} bottle model
          </p>
        </>
      ) : (
        <p role="status">
          Database diagnostics are unavailable. Check the private database
          configuration and migration status.
        </p>
      )}
      <nav aria-label="Backend review" className="mt-10 flex flex-wrap gap-5">
        <Link
          prefetch={false}
          className="underline"
          href="/storefront-lab/experience?review=1"
        >
          Storefront review
        </Link>
        <Link
          prefetch={false}
          className="underline"
          href="/api/v1/fragrances/noctis"
        >
          NOCTIS API response
        </Link>
      </nav>
    </main>
  );
}
