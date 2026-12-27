import { allPhotography } from "@/features/products/data/all-photography";
import { lightPhotography } from "@/features/products/data/light-photography";
import { readFileSync } from "node:fs";
import Image from "next/image";
import { BrandLogo, BrandMonogram } from "@/components/brand";
import {
  catalog,
  getProductsByCollection,
  getNote,
  getVariants,
  formatPrice,
  weightedScore,
} from "@/features/products/catalog";
import { validateCatalog } from "@/features/products/validate";
import { Gallery, Comparison, Library } from "./gallery";
import { photography } from "@/features/products/data/photography";
import { elementsPhotography } from "@/features/products/data/elements-photography";
import "./lab.css";

function Study({ name }: { name: string }) {
  const asset = catalog.assets.find((a) =>
    a.path?.endsWith("/" + name + "." + a.format),
  );
  if (!asset?.path) throw Error("Missing study " + name);
  const mime = asset.format === "svg" ? "svg+xml" : "webp";
  return (
    <Image
      unoptimized
      src={
        "data:image/" + mime + ";base64," + readFileSync(asset.path, "base64")
      }
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
    />
  );
}
function Palette({ colors }: { colors: readonly string[] }) {
  return (
    <div className="pigments type-caption">
      {colors.map((color, i) => (
        <span key={i}>
          <i style={{ background: color }} />
          {color}
        </span>
      ))}
    </div>
  );
}
export function ProductLab() {
  validateCatalog(catalog);
  const { collections, notes, assets, evaluation } = catalog;
  return (
    <main className="lab type-body" id="folio">
      <header>
        <BrandLogo size={190} />
        <nav aria-label="Studies">
          {[
            ...collections.map((c) => [c.slug, c.name]),
            ["campaign", "Dark campaign"],
            ["light-campaign", "Light campaign"],
            ["elements-campaign", "Nature campaign"],
            ["passions-campaign", "Warm campaign"],
            ["passions-comparison", "Warm studies"],
            ["compare-library", "Filter library"],
            ["lineup", "Twelve fronts"],
            ["collection-heroes", "Compare campaigns"],
            ["elements-comparison", "Nature studies"],
            ["light-comparison", "Light studies"],
            ["comparison", "Compare"],
            ["library", "Notes"],
            ["studies", "Bottle"],
            ["pack", "Packaging"],
            ["index", "Assets"],
          ].map(([id, name]) => (
            <a key={id} href={"#" + id}>
              {name}
            </a>
          ))}
        </nav>
      </header>
      <section className="spread">
        <div>
          <small>PRIVATE EDITION / 02.7</small>
          <h1 className="type-display-lg">
            Twelve
            <br />
            fragrances
          </h1>
          <p className="type-intro">
            Four collections, from the last streetlight to the warmth of amber.
          </p>
          <a href="#studies">Review the master bottle ↓</a>
        </div>
        <figure>
          <Study name="a-angle" />
          <figcaption>NOCTIS / Study A · Approved</figcaption>
        </figure>
      </section>
      <section id="campaign">
        <small>01 / The Shadows</small>
        <h2 className="type-h1">Les Ombres</h2>
        <p className="type-intro">After dark, the edges sharpen.</p>
        <Gallery
          photos={photography.filter((p) => p.group === "collection")}
          title="Les Ombres"
        />
      </section>
      {collections.map((c, i) => {
        const frames = allPhotography.filter((a) => a.collectionId === c.id);
        const campaigns = frames.filter((p) => p.group === "collection");
        const light = c.id === "col-02";
        const section = light
          ? "light"
          : c.id === "col-03"
            ? "elements"
            : "passions";
        return (
          <section
            id={c.slug}
            key={c.id}
            data-theme={c.id === "col-02" ? "light" : undefined}
          >
            <div className="spread">
              <div>
                <small>
                  0{i + 1} / {c.meaning}
                </small>
                <h2 className="type-h2">{c.name}</h2>
                <p className="type-quote">{c.slogan}</p>
              </div>
              <div>
                <p>{c.description}</p>
                <Palette colors={c.palette} />
              </div>
            </div>
            {c.id !== "col-01" && (
              <div id={section + "-campaign"}>
                <nav aria-label={c.name + " studies"}>
                  {getProductsByCollection(c.id).map((p) => (
                    <a key={p.id} href={"#" + p.slug}>
                      {p.name}
                    </a>
                  ))}
                  <a href={"#" + section + "-comparison"}>
                    Compare photographs
                  </a>
                  <a href="#campaign">Les Ombres</a>
                  <a href="#lineup">Twelve fronts</a>
                </nav>
                {campaigns.length ? (
                  <Gallery photos={campaigns} title={c.name} />
                ) : (
                  <p>
                    Collection campaign in progress · Browse the individual
                    studies below.
                  </p>
                )}
              </div>
            )}
            {getProductsByCollection(c.id).map((p) => {
              const shots = frames.filter((a) => a.group === p.slug);
              return (
                <article key={p.id} id={p.slug} className="spread">
                  <div>
                    {shots.length > 0 ? (
                      <>
                        <Gallery title={p.name} photos={shots} />
                        <p>
                          {p.bottle.glass} glass · {p.bottle.capMaterial} cap ·{" "}
                          {p.bottle.collar} collar · {p.bottle.geometry} ·{" "}
                          {p.bottle.liquid}
                          <br />
                          {p.packaging.texture} · {p.packaging.structure}
                        </p>
                      </>
                    ) : (
                      <div
                        className="tone"
                        style={{
                          background:
                            "linear-gradient(118deg," +
                            p.palette.primary +
                            " 15%," +
                            p.palette.accent +
                            " 75%," +
                            p.palette.lettering +
                            ")",
                        }}
                      >
                        <BrandMonogram decorative size="28%" tone="ivory" />
                      </div>
                    )}
                    <small>
                      {shots.length > 0
                        ? `${shots.length} / 10 reviewed`
                        : "Colour study / Photography planned"}
                    </small>
                    <Palette colors={Object.values(p.palette)} />
                    <p>
                      {p.visual} {p.lighting}
                    </p>
                  </div>
                  <div>
                    <small>
                      {p.family} / {p.concentration}
                    </small>
                    <h3 className="type-h2">{p.name}</h3>
                    <p className="type-h4">{p.tagline}</p>
                    <p>{p.short}</p>
                    <dl>
                      {Object.entries(p.pyramid).map(([layer, ids]) => (
                        <div key={layer}>
                          <dt>{layer}</dt>
                          <dd>
                            {ids.map((id) => getNote(id)?.name).join(" · ")}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <details>
                      <summary>Composition &amp; story</summary>
                      <p>{p.description}</p>
                      <p>{p.story}</p>
                    </details>
                    <details>
                      <summary>Character &amp; setting</summary>
                      <p>
                        {p.personality.join(", ")}. {p.seasons.join(" and ")} ·{" "}
                        {p.occasions.join(", ")}
                      </p>
                      {Object.entries(p.characteristics).map(([key, n]) => (
                        <div className="rating" key={key}>
                          {key}
                          <span>{n} / 5</span>
                        </div>
                      ))}
                    </details>
                    <table>
                      <caption>Sizes and prices in USD</caption>
                      <thead>
                        <tr>
                          <th>Size</th>
                          <th>SKU</th>
                          <th>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getVariants(p.id).map((v) => (
                          <tr key={v.sku}>
                            <td>{v.sizeMl} ml</td>
                            <td>{v.sku}</td>
                            <td>{formatPrice(v.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              );
            })}
            <a href="#folio">Return to contents ↑</a>
          </section>
        );
      })}
      <Comparison photos={photography} />
      <Comparison photos={lightPhotography} mode="light" />
      <Comparison photos={elementsPhotography} mode="elements" />
      <Comparison
        photos={allPhotography.filter((p) => p.collectionId === "col-04")}
        mode="passions"
      />
      <Library
        photos={allPhotography}
        collections={collections}
        products={catalog.fragrances}
      />
      <Comparison photos={allPhotography} mode="lineup" />
      <Comparison photos={allPhotography} mode="heroes" />
      <section id="library">
        <small>Olfactory index / Fictional accords</small>
        <h2 className="type-h1">Notes</h2>
        <div className="plates">
          {notes.map((n) => (
            <div key={n.id}>
              <small>{n.category}</small>
              <h3 className="type-h4">{n.name}</h3>
              <p>{n.description}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="studies">
        <small>NOCTIS / 100 ml</small>
        <h2 className="type-h1">The bottle studies</h2>
        <p>
          Approved master A preserves a broad face for lettering and a clear
          glass heel. All images are digital concepts.
        </p>
        <div className="plates">
          {evaluation.concepts.map((c) => (
            <div key={c.code}>
              <h3 className="type-h5">
                {c.code} · {c.name}
              </h3>
              <small>{weightedScore(c.scores)} / 100</small>
              {["front", "angle", "pair"].map((view) => (
                <Study key={view} name={c.code.toLowerCase() + "-" + view} />
              ))}
            </div>
          ))}
        </div>
        {["views", "detail", "sizes"].map((v) => (
          <Study name={v} key={v} />
        ))}
      </section>
      <section id="pack">
        <small>Concept A / Presentation</small>
        <h2 className="type-h1">Packaging</h2>
        <div className="plates">
          {["closed", "open", "a-pair", "bag", "foil"].map((name) => (
            <Study name={name} key={name} />
          ))}
        </div>
      </section>
      <section id="index">
        <h2 className="type-h1">Asset register</h2>
        <p>
          16 studies · {allPhotography.length} photographs reviewed · 3 future
          fragrances
        </p>
        {assets.map((a) => (
          <div className="rating" key={a.id}>
            <span>{a.id}</span>
            <span>
              {a.status} · {a.approval}
            </span>
          </div>
        ))}
        <a href="#folio">Return to contents ↑</a>
      </section>
    </main>
  );
}
