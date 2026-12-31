# VANTÈRE

_Leave an Invisible Signature._

[Production](https://vantere-commerce.vercel.app) · [Quality runs](https://github.com/HazhirDevX/vantere-commerce/actions/workflows/quality.yml) · [Roadmap](ROADMAP.md) · [Progress](PROGRESS.md)

A fictional fine-fragrance concept by **Hazhir Aso**. Phase 0 publishes a responsive Coming Soon experience with an original bottle study, local fonts, accessible motion, share metadata and custom recovery states. No products are for sale.

The long-term goal is to connect interactive product discovery and sandbox commerce with inventory, business reporting and a safe portfolio demo.

## Run locally

Use Node 24 and pnpm 10.34.10. From a fresh checkout run

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. No credentials are required. Copy .env.example to .env.local only for overrides. NEXT_PUBLIC_APP_URL changes the absolute metadata origin. Leave future service fields empty.

The private Phase 4.1 NOCTIS lab is available at `/3d-lab` under the development server. Add `?review=1` for the material, lighting, geometry and performance controls. The lab starts with the approved photograph and activates WebGL only on request. See the [model and lab review](docs/3d/PHASE_4_1_REVIEW.md) for regeneration and testing.

The private [Phase 4.2 experience](docs/3d/PHASE_4_2_REVIEW.md) is available at `/storefront-lab?experience=1`. Select Explore in 3D to load the viewer. Add `&review=1` for assembly, camera and rendering diagnostics.

## Commands

| pnpm script                       | Purpose                                            |
| --------------------------------- | -------------------------------------------------- |
| dev                               | Development server                                 |
| build / start                     | Compile then serve the production app              |
| lint / lint:fix                   | Check rules or apply safe fixes                    |
| typecheck                         | Generate route types and check TypeScript          |
| format / format:check             | Write or verify Prettier formatting                |
| test / test:watch / test:coverage | Run Vitest once, interactively or with V8 coverage |
| test:e2e                          | Exercise an existing production build or SMOKE_URL |
| check                             | Run every local release gate                       |

Install Chromium with `pnpm exec playwright install chromium firefox webkit --only-shell`, then run `pnpm check`. Push verified changes to main for automatic Vercel production deployment. Check the deployed SHA and run the public tests in [Deployment](DEPLOYMENT.md).

## Repository map

This Next.js 16 modular monolith uses React 19, TypeScript 6 and Tailwind 4. The App Router composes server-rendered HTML with a small client visibility listener.

- src/app contains the storefront route group, root layout, metadata, global styles and recovery states.
- src/config owns typed public settings. src/components holds reusable behavior.
- src/fonts contains local WOFF2 files and licenses. public/brand holds the original generated artwork.
- tests/unit and tests/e2e cover rendering, configuration, accessibility and public responses. .github holds automation and the review template.

## Engineering guides

[Agent workflow](AGENTS.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN_SYSTEM.md) · [Database](DATABASE.md) · [API](API.md) · [Security](SECURITY.md) · [Testing](TESTING.md) · [Change history](CHANGELOG.md)

## Phase 1 · Brand and interface library

The [design system](DESIGN_SYSTEM.md) is the reference for all future UI work. See [component APIs](docs/design/COMPONENT_LIBRARY.md) and [brand masters](public/brand/logos). Run pnpm dev and visit /design-system locally for the twelve interactive chapters. Run pnpm test:studio for the isolated development browser suite. The public site remains a Coming Soon experience.

## Phase 2 · Fragrance studies

Run pnpm dev and open /product-lab for the [four collections](docs/products/COLLECTIONS.md), 60 sizes and [NOCTIS review](docs/products/BOTTLE_DESIGN.md). The catalog and both review routes are excluded from production. Open [Les Ombres](docs/products/photography/LES_OMBRES.md), [La Lumière](docs/products/photography/LA_LUMIERE.md), [Les Éléments](docs/products/photography/LES_ELEMENTS.md) and [Les Passions](docs/products/photography/LES_PASSIONS.md) for 140 digital photographs. Compare twelve fronts, four heroes and sixteen desktop and mobile pairs. Filter by collection, fragrance, category, orientation and completion. Swipe horizontally on an unzoomed image to browse. In development, select a thumbnail, use the arrow keys and open Full screen. Escape restores focus. The public site remains Coming Soon.

## Phase 2.8 · Cinematic campaigns

See [The Journey of a Scent](docs/cinematic/CREATIVE_DIRECTION.md). Run `pnpm dev` and open `/cinematic-lab` for twelve scenes and fifteen cuts. Public visitors continue to see Coming Soon.

## Phase 2.9

[Phase 2 library](docs/assets/COMPLETE_ASSET_INVENTORY.md) · [Validation](docs/assets/ASSET_VALIDATION.md) · [Phase 3 plan](docs/cinematic/HOMEPAGE_IMPLEMENTATION_PLAN.md).

## Storefront foundation

Run `pnpm dev` and open [the storefront study](http://127.0.0.1:3000/storefront-lab). See [review instructions](docs/storefront/PHASE_3_1_REVIEW.md) for the optional inspector. Production remains Coming Soon.

## Cinematic opening

Open [the Phase 3.7 closing review](docs/storefront/PHASE_3_7_REVIEW.md) for the gift case, finale and Maison footer.

Open [The Ingredients](docs/storefront/PHASE_3_6_REVIEW.md) to explore the three layers of NOCTIS.

Open [The Twelve Signatures](docs/storefront/PHASE_3_5_REVIEW.md) to compare all twelve fragrances, test size pricing and inspect supporting photographs.

Open the [Phase 3.4 collection review](docs/storefront/PHASE_3_4_REVIEW.md) for the four chapters, twelve previews and technical controls.

Open the [Phase 3.3 anatomy review](docs/storefront/PHASE_3_3_REVIEW.md) for the eight NOCTIS components, material photographs and keyboard walkthrough.

Open the [Phase 3.2 review](docs/storefront/PHASE_3_2_REVIEW.md) to see the NOCTIS opening, replay it and inspect the responsive poster.

## Private database catalog

See the [Phase 5 backend guide](docs/backend/PHASE_5_ARCHITECTURE.md) and [read-only API](docs/backend/API.md). The development default uses the checked-in catalog. An isolated PostgreSQL database can back the discovery gallery and [/backend-lab](http://127.0.0.1:3155/backend-lab).
