# Phase 5 backend architecture

The typed storefront catalog remains the verified import and recovery reference. Prisma 7.10.1 uses the PostgreSQL driver adapter with a small per-process connection pool on the Next.js Node runtime. The Coming Soon route renders without configuration or database calls.

```text
Checked-in TypeScript, images and GLB manifests
        │ validate records, sizes and hashes
        ▼
Versioned Prisma migration → PostgreSQL ← explicit atomic catalog seed
        │
        ▼
Repository selects → service contracts → private HTTP and review lab
        │
        └────────→ server-rendered fragrance discovery view
```

## Data dictionary

| Model           | Key and purpose                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Collection      | Stable ID, unique slug and order, public name and description, structured editorial fields                                 |
| Fragrance       | Stable ID, unique slug, collection FK, ordered copy, concentrations and seven characteristic scores                        |
| Variant         | Historical SKU as stable key, fragrance FK, exact nonnegative minor-unit USD amount, edition, supported size, active state |
| Note            | Stable note ID and slug, descriptions and sensory metadata                                                                 |
| FragranceNote   | Fragrance, layer and position key, note FK, unique note per layer, three positions, separate primary rank                  |
| Asset           | Stable registry ID, editorial or campaign role, alt, dimensions, showcase classification and version                       |
| Rendition       | Asset and responsive category key, unique file, dimensions, bytes and SHA-256                                              |
| FragranceAsset  | Fragrance, asset and role key, optional same-fragrance SKU, order                                                          |
| CollectionAsset | Collection, asset and role key, campaign order                                                                             |
| Model           | Original bottle or scene, collection environment or classified runtime derivative with source FK                           |
| Material        | Model and material reference key, role, version, texture references and checksums                                          |
| ModelNote       | Ingredient scene and note mapping with ranked position                                                                     |
| CatalogImport   | Snapshot checksum as key, catalog source revision, import time, counts and verification receipt                            |

Prices and relationships live in typed columns. JSONB covers flexible editorial specifications, scene framing and render metadata. Media files remain in the existing registries. Migration SQL enforces check constraints and restrictive deletion. Unique and compound indexes match lookups and ordered joins. The variant association has a composite FK so an asset cannot be linked to a variant owned by another fragrance.

## Import and parity

Use `pnpm db:dry-run` before writes. It validates the canonical catalog, checks the asset registry and hashes every referenced rendition and original model. The initial seed acquires a transaction-level import lock, inserts only into an empty catalog, verifies the full snapshot and then records success. A repeat seed only checks parity and reports discrepancies. Application requests never run migration or seed commands.

Set `DIRECT_URL` only on the operator machine or controlled migration runner. For hosted connections use verified TLS and a direct endpoint. Set only the read role's pooled `DATABASE_URL` for the runtime. At runtime `CATALOG_SOURCE=static` is the safe default. The database mode reads gallery presentation, primary notes, prices and photography server-side and visibly reports errors if the reader cannot serve its records. Existing cinematic, gift and 3D rendering assets keep their checked-in delivery logic.

## Gallery read performance

The database-backed gallery uses Prisma's PostgreSQL relation join for its ordered catalog projection. The join returns the existing nested shape in one PostgreSQL statement, which reduces round trips on a remote connection. Prisma 7.10.1 exposes this as the `relationJoins` preview feature. Detailed product, variants and note APIs retain their existing query strategy. A database integration test checks that all prices and responsive photographic mappings survive the join.

## Gallery streaming and freshness

The original gallery query blocked the photographic shell because the route awaited the catalog before rendering. The database reader now resolves under a Suspense boundary inside discovery. Navigation, responsive hero preload, and the independent editorial content can flush while PostgreSQL is pending. The gallery keeps its fragment target in the shell. Browsers with JavaScript disabled can follow the complete server-rendered gallery link. A failed read leaves the photography and navigation available and offers a retry.

A successful catalog projection lives for sixty seconds in a process-local cache tied to that deployment's fixed database configuration. Static rendering and API reads bypass it. Concurrent misses share one pending query. A failed refresh cannot serve expired data. Authorised review can bypass the cache with `?review=1&catalog=fresh`. A new instance starts empty. After an approved import, wait for expiry or redeploy the protected preview to clear all process-local snapshots. Any future checkout must validate prices directly against the authoritative database.

## Protected storefront delivery

The matched hosted control uses the `phase-5-hosted-static-control` branch in the existing Vercel project. It explicitly selects the static catalog, has no database runtime credential and uses the same application revision and Vercel Authentication as the owner preview. The owner preview still selects PostgreSQL. Both storefront documents render on demand so the comparison isolates the catalog reader. The canonical public deployment still serves Coming Soon.

The protected previews prerender four AVIF renditions of the approved NOCTIS portrait under `/cinematic-lab/opening/v1/`. The portrait source and preload share the same candidate list and sizes. The browser uses the existing WebP if it cannot decode AVIF. Landscape retains the approved WebP. The route is limited to the two protected preview branches and responds with a private cache policy. The rendering path serves the portrait from Vercel's delivery edge and keeps the historic image library intact.

The delivery study traced the document, protected media and gallery independently. Vercel functions run in `iad1` and Neon runs in AWS US East. Serving the portrait at the edge removes its separate regional function request. Embedding the image in the document increased HTML transfer and worsened hosted LCP in the pilot, so that experiment was reverted. Review the final matched traces before advancing the hosted mobile gate.

## Environments and recovery

The dedicated Neon project is `vantere-commerce` with PostgreSQL 18 and database `vantere` in AWS US East. Production, development and preview have distinct branch endpoints. The isolated GitHub Actions job creates its own loopback PostgreSQL 18 service with disposable credentials. Local destructive constraint or rollback checks are restricted to the named loopback test database.

Deploy with `pnpm db:migrate:deploy`, dry-run the import, apply the explicit seed, and run `pnpm db:parity`. Enable database reads only for the protected preview branch after parity and sign-out checks. Protect the runtime account with SELECT-only grants. Preserve the prior production revision `ff68e382dd2ac56143903e8ddfd26469db59f9a2` as the Phase 4.4 rollback. For an app-only incident switch the protected preview reader to static and redeploy. Restore database state from a verified snapshot or branch copy in isolation before changing a production pointer. Record elapsed time and parity evidence before completing recovery.

References [Prisma 7 configuration](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference), [Neon connection pooling](https://neon.com/docs/connect/connection-pooling), [Neon TLS](https://neon.com/docs/connect/connect-securely), [Vercel environment scopes](https://vercel.com/docs/environment-variables/manage-across-environments).

## Phase 6 readiness

Stable collection slugs, fragrance slugs and SKUs support future catalog routes. Services expose approved integer prices and size availability. Product-facing routes must layer publishing, pagination, access policy and caching on these boundaries. Cart, checkout, payment, customer records and write APIs remain later work.
