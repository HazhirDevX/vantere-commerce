# Release verification

Use Node 24 and the pinned pnpm. Install with `pnpm install --frozen-lockfile` then `pnpm exec playwright install chromium --only-shell`. On Linux CI add --with-deps. Run `pnpm check` on a free port 3141.

| Gate                           | Command                                      | Phase 0 baseline                                                 |
| ------------------------------ | -------------------------------------------- | ---------------------------------------------------------------- |
| Formatting, ESLint, TypeScript | pnpm format:check, pnpm lint, pnpm typecheck | Passed                                                           |
| Vitest and Testing Library     | pnpm test                                    | 8 passed                                                         |
| Scoped V8 instrumentation      | pnpm test:coverage                           | 19/19 statements in page, visibility and site configuration only |
| Production compilation         | pnpm build                                   | Passed                                                           |
| Chromium including axe         | pnpm test:e2e                                | 21 passed locally and on production                              |

The first release baseline is e1e9c46. [CI evidence](https://github.com/HazhirDevX/vantere-commerce/actions/runs/52041794459). Coverage excludes layout, boundary components and build configuration. Run pnpm test:watch while iterating.

## What to inspect

- Unit checks exercise the accessible wordmark, product description, announcement, listener cleanup and invalid URL handling. Add service integration tests against isolated migrated fixtures in Phase 5. Test failure paths and data rollback.
- Playwright uses a built server by default. SMOKE_URL selects a deployment. CAPTURE_DIR saves five representative screenshots. Tests inspect responses, errors, semantic content, motion, image decoding, font state, keyboard return from 404, metadata, headers and two axe scans.
- Width × height matrix in CSS pixels covers 320×568, 360×800, 375×812, 390×844, 393×852, 430×932, 768×1024, 820×1180, 1024×1366, 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440, 844×390 and 568×320.
- Review screenshot balance and cropping manually. Check focus visibility, screen reader output, high zoom and physical devices before broader releases. Automated scans cannot certify accessibility. Firefox and Safari remain outside the automated matrix.
- Run Lighthouse against the public origin in a clean mobile profile. The initial Lighthouse 13.9.1 lab run measured performance 98, accessibility 100, best practices 100, SEO 100, LCP 1.6 s and CLS 0. Target at least 95 in each category. Collect field LCP, CLS and INP separately when sufficient traffic and privacy controls exist.

## Phase 1 regression matrix

Install with pnpm exec playwright install chromium firefox webkit --only-shell. On Linux include --with-deps. Run pnpm check for the public gates and pnpm test:studio for the separate loopback development build on port 3142. Run these commands sequentially. CAPTURE_DIR stores optional screenshots. The public suite groups images by engine.

The original eight unit cases and 21 public scenarios remain. Thirteen new unit cases cover branding, controls, accessible fields, announcements, pricing, bounds and token configuration. Two more public scenarios check the direct showcase 404, sitemap, axe, local SVG safety and stable reduced-motion identity. Each of the three engines runs 23 public scenarios. The showcase suite checks all chapters, keyboard selection, focus, dialogs, drawers, quantity bounds, tooltip dismissal and static replay. These engines emulate viewport sizes. WebKit is not a physical iPhone or desktop Safari.

A fresh pre-change mobile production Lighthouse baseline recorded 100 in all four categories, 1.6 s LCP, zero CLS and 153,089 transferred script bytes. Compare repeated lab observations separately from field data.

### Phase 1 release evidence

The ee1b3a1 release passed 21 unit cases, 69 production-build browser cases, 18 development showcase cases and 69 public browser cases. Each engine ran the same 23 public and six showcase scenarios. The 404 return link uses an explicit zero tab index for consistent WebKit keyboard navigation. The gallery waits for hydration before triggering Escape. Chrome at 200% zoom reflowed the public page into 709 CSS pixels with no horizontal overflow.

The post-change mobile Lighthouse run returned 100 for performance, accessibility, best practices and SEO, 1.6 s LCP and zero CLS. Script transfer rose from 153,089 to 153,891 bytes and stylesheet transfer from 3,327 to 5,782 bytes. The font payload stayed at 28,373 bytes. The hero file remained unchanged. The production route manifest excluded the showcase and direct access returned 404. These lab observations do not measure field INP.

## Phase 2A coverage

The unchanged baseline passed 21 unit, 69 public and 18 development cases. Five new catalog cases exercise all records, invalid inputs, cents and image headers. Run pnpm check for formatting, lint, types, 26 unit cases, build and 72 production browser cases. Run pnpm test:studio for 24 development cases, including the lab at 17 widths from 320 through 2560, keyboard expansion, axe and image decoding. Check the production route manifest and client chunks for accidental inclusion. Repeat public tests against SMOKE_URL after deployment. Record CI, Lighthouse and deployment evidence with the owner deliverables.

## Phase 2.4 photography checks

The pre-change baseline passed 26 unit, 72 public and 24 studio cases. Check 28 unit, 75 production and 30 development cases with the same two commands. OMBRES_DIR optionally saves six Chromium inspection captures. Verify all 105 WebP files by headers and unique digests. The browser suite exercises thumbnail choice, arrows, focus return, touch controls, zoom, keyboard dismissal, axe, unavailable files and production 404s. Force off-screen lazy images to load only in the decode and capture tests. See docs/products/photography/OPTIMIZATION_REPORT.md for aspect tolerances. Repeat against production with SMOKE_URL.

## Phase 2.5 photography checks

Run pnpm check for formatting, ESLint, type checking, 30 unit and component checks, the production build and 78 public browser cases. The new cases test both manifests, per-format dimensions, 210 distinct WebP digests and development route isolation. A missing file fails the read. Duplicate encodings fail the digest count. Visual review separately checks composition.

Run pnpm test:studio for 33 cases in Chromium, Firefox and WebKit. LIGHT_DIR optionally captures the campaign, three articles, comparisons and mobile controls. Test 17 widths and use the touch, keyboard, axe and image decode checks. Use SMOKE_URL to repeat the public suite on the production alias. Verify release SHA and status separately from public behavior.

## Phase 2.6

Run pnpm check for formatting, lint, type checks, 32 Vitest cases, production build and 81 public browser cases. The photography tests require 105 distinct IDs, 315 unique digests, exact relationships and dimensions including the AZURE mobile source exception. Check the build manifest and static chunks for lab markers.

Run pnpm test:studio for 39 cases. Set ELEMENTS_DIR to capture the collection, products, comparisons and touch viewer in Chromium. Check the first load, ten comparison rows, three campaign images, nine fronts, missing-image recovery, modal keyboard controls and contrast. Repeat pnpm test:e2e with SMOKE_URL and CAPTURE_DIR against the live alias. Compare all 15 captures to the Phase 2.5 set.

## Phase 2.7

Run pnpm check for formatting, lint, strict TypeScript, 34 unit cases, the build and 84 production browser cases. Run pnpm test:studio for 48 studio cases. Set PASSIONS_DIR to capture Chromium views. The tests cover all twelve galleries and twenty group frames, 420 unique file digests, dimensions, archive filtering and recovery, keyboard and touch events. On the public host check gallery isolation, console, first-party requests and fifteen screenshots against the preceding release. Mobile Lighthouse is a lab measurement.

## Phase 2.8 · Cinematic campaigns

Run `pnpm check` and `pnpm test:studio` separately. The cinematic tests cover metadata, image integrity, keyboard use, framing, reduced motion, axe and production exclusion. Inspect private review boards independently.

## Phase 2.9

Run `pnpm assets:check` for full decoding and `pnpm assets:audit` to export the ledger. See [validation](docs/assets/ASSET_VALIDATION.md). Studio tests cover image failures before React hydration.

## Storefront foundation

Run `pnpm check` and `pnpm test:studio` sequentially with the dev server stopped. Check three engines, axe rules, keyboard, touch, no scripts, source choice, fragments, orientation and overflow. Follow the [manual review](docs/storefront/PHASE_3_1_REVIEW.md) and check 200% browser zoom. Report simulations separately from hardware.

## Cinematic opening

The hero studio suite checks campaign identity, native source selection without scripts, interruption, blocked storage, deep links, image failure and both anchors in three engines. See [performance notes](docs/storefront/HERO_PERFORMANCE.md) for the separate optimized study.

## Anatomy

Run `pnpm check` and `pnpm test:studio`. The anatomy unit test joins scene, object keys and image references. The browser suite checks selection, geometry, motion, scripted and native fallbacks, focus and image errors. Repeat the [review steps](docs/storefront/PHASE_3_3_REVIEW.md) for actual zoom and photographic alignment.

## Collection chapters

Run `pnpm check` and `pnpm test:studio`. The collection unit test pins the twelve names, 100 ml prices and image pairs. Browser tests check both orientations, keyboard and touch, navigation, failed and delayed images, native reading and high-density resize. Use the [review guide](docs/storefront/PHASE_3_4_REVIEW.md) for direct links and framing.

## Phase 3.5

Run `pnpm test:studio discovery` for the price matrix, filters, keyboard, touch, native fallback, media recovery and accessibility. Follow the [review steps](docs/storefront/PHASE_3_5_REVIEW.md) at 200% and 400% zoom.

## Phase 4.2 verification

Run `pnpm test:3d` and `pnpm test:studio:3d` for model, mechanical and browser isolation checks. The [Phase 4.2 review](docs/3d/PHASE_4_2_REVIEW.md) documents the separate Phase 4.1 performance decision, GPU testing and physical-device coverage. Retain all Lighthouse runs and distinguish the photographic storefront from interactive 3D measurements.

## Phase 5 catalog verification

Use Node 24 and PostgreSQL 18. Set DIRECT_URL to a direct migration connection and TEST_DATABASE_URL to the isolated loopback vantere_phase5_test database. Run pnpm db:generate, pnpm db:validate, pnpm db:dry-run, pnpm db:migrate:deploy, pnpm db:seed twice, pnpm db:parity, pnpm test:db and pnpm test:api. Use pnpm db:migrate:dev only in an isolated development environment with a disposable shadow database. Production build and public smoke tests do not require database access.

For database-backed preview use the [backend architecture guide](docs/backend/PHASE_5_ARCHITECTURE.md). Public Coming Soon, protected database browsing, migration recovery and measured database timings are separate acceptance checks.
