# Application architecture

One Next.js deployment keeps type contracts, releases and operations together while domains evolve. Phase 0 has one public page. Static generation with daily revalidation keeps the UTC copyright current without a per-request database. The first visit after expiration may receive cached markup.

```mermaid
flowchart LR
  Git[GitHub main] --> QA[GitHub Actions]
  Git --> Build[Vercel Next build]
  Build --> Edge[Cached HTML and assets]
  Edge --> Browser
  Browser --> Visibility[Pause CSS when hidden]
```

The layout loads fonts and sharing metadata. The storefront server component reads validated configuration and emits semantic markup with responsive next/image sources. Only visibility tracking and interactive failure recovery need client code. CSS supplies a static baseline.

## Planned layers

```mermaid
flowchart TD
  UI[Storefront, account, admin] --> Entry[Server components, actions and route handlers]
  Entry --> Guard[Validate and authorize]
  Guard --> Domain[Feature services]
  Domain --> Repo[Prisma repositories]
  Repo --> DB[(Neon PostgreSQL)]
  DB --> Outbox[Transactional outbox]
  Outbox --> Worker[Retryable jobs]
  Worker --> Mail[Resend]
  Domain --> Media[Cloudinary]
  Domain --> Pay[Stripe sandbox]
```

- Add authentication route groups, account, admin and api only with working handlers. Auth.js resolves sessions at entry. Services verify permissions and record ownership on every read and mutation. Keep secrets and Prisma server-only. Server components call services directly to avoid internal HTTP round trips.
- Create src/features modules as capabilities arrive. Products and collections own catalog facts. Cart and checkout request availability from inventory. Orders own snapshots and fulfillment. Payments reconcile signed events. Customers, authentication, discounts, reviews, recommendations, gifts, analytics, notifications and content each own their rules. Cross-domain writes go through explicit service methods.
- Keep reusable UI, layout, storefront and dashboard presentation separate from services. Introduce hooks, stores, validators, emails, styles, i18n and provider adapters only with real consumers. Reserve public/models and textures for compressed static assets. Validate managed uploads server-side and persist media IDs and attribution.
- Use Prisma migrations under prisma/migrations from Phase 5. Atomically write order events and outbox entries. Workers claim jobs with leases, deduplicate by event key, retry with backoff and quarantine persistent failures. Scale workers independently when queue latency justifies it. Index measured slow queries before adding Redis.
- Consider Lucide, clsx and tailwind-merge for Phase 1 controls, Motion for transitions, GSAP and ScrollTrigger plus Three.js, React Three Fiber and Drei for Phase 4. Load viewers on demand. Add Zod at external boundaries, Zustand for shared client state and React Hook Form with resolvers for complex forms when needed. Keep pricing authoritative on the server.

## Phase 1 boundaries

The server-rendered launch imports only brand masks, global tokens and the visibility client. Components in brand, forms, layout, ui, feedback, navigation and storefront expose typed presentation APIs. Dropdown, dialog, quantity and demonstration handlers use client boundaries. Native dialog, details and popover avoid extra runtime libraries. The interactive reference and sample data live in src/showcase. Only development recognizes the page.dev.tsx extension. Production omits the route and the showcase import graph.

## Fragrance boundary

src/features/products/catalog.ts exposes typed selectors independent of React. The development-only product-lab page loads a server component after a development guard. It validates the snapshot, reads internal images from docs/products and embeds them for review. Never import the lab graph into the public layout. See [catalog contract](docs/products/PRODUCT_DATA.md).

## Phase 2.8 · Cinematic campaigns

The [scene contract](docs/cinematic/SCENE_MANIFEST.md) connects src/features/cinematic and src/cinematic-lab via development-only page and media entry points. Keep review data out of shared navigation.

## Phase 2.9

The cinematic delivery module defines selection, ceilings and image props. A Vitest audit reads the same registry and decodes the files through Next’s installed Sharp codec. Keep filesystem work out of client modules.

## Storefront foundation

The [shell and frame architecture](docs/storefront/STOREFRONT_ARCHITECTURE.md) keeps scene selection on the server. See [media delivery](docs/storefront/MEDIA_DELIVERY.md) for picture selection and deferred requests.

## Cinematic opening

[CinematicHero](docs/storefront/CINEMATIC_HERO.md) composes the existing server frame. HeroLight enhances a decorative layer on the client. The visitor can use all actions before hydration.

## NOCTIS anatomy

Study inserts the server-rendered [anatomy section](docs/storefront/PRODUCT_ANATOMY.md) between the hero and collections. Only the explorer manages selection and image state. Its eight IDs can later address a viewer. The existing gated image route serves the plates.

## Collection chapters

The [collection sequence](docs/storefront/COLLECTION_EXPERIENCE.md) joins scenes and catalog records on the server. Each chapter has a native selection group. A small client component replaces its image and the existing header hook maintains the active chapter.

## Phase 3.5

[The Twelve Signatures](docs/storefront/PHASE_3_5_REVIEW.md) projects five views per product in a server section. The gallery owns collection and dialog state. A keyed detail resets size and photo selection per product.
