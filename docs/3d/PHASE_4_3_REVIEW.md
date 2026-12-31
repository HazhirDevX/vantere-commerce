# Phase 4.3 · The Universe

The private atelier adds eleven editable Monolith bottles, four collection environments, three NOCTIS note scenes, and an articulated presentation case to the Phase 4.2 flagship. The main production build continues to serve Coming Soon. The new assets live in `docs/3d/universe` outside `public`.

## Review entry points

- `/3d-lab?review=1` links to The Universe and retains the original NOCTIS anatomy inspector.
- `/3d-lab/universe?review=1` opens the twelve-signature inspection lab.
- `/3d-lab/universe?review=1&study=collections` opens the four environment studies.
- `/3d-lab/universe?review=1&study=ingredients` opens the NOCTIS fragrance pyramid.
- `/3d-lab/universe?review=1&study=gift` opens the presentation case.
- `/storefront-lab/experience#signatures` embeds 3D alongside the existing five-view photography and 60 price variants. Photographic choices, selected price and 100 ml model scale are independent.
- `/storefront-lab/experience#universe-ingredients` and `/storefront-lab/experience#universe-gift` integrate the respective scenes. The cinematic registry calls craftsmanship S10 and The Gift S11. Both retain their existing anchors.

## Source and scale

`tools/universe/profiles.mjs` specifies authored profiles in millimetres. The writer exports metres, Y up, front +Z, pivot on the floor. The common glass width is 80 mm and the depth is 42 mm before the front transfer offset of 0.012 mm. The heel is 14 mm, the nominal wall allowance is 4.6 mm, and the cap seat is 89 mm. Sculpted caps vary in height and stay within the flagship's 116 mm envelope. Bottle models represent the approved 100 ml presentation. The file `docs/3d/assets/noctis-monolith.glb` retains SHA-256 `024b1fecd5cce75b9252a57785c7f5ef949479e6d1564aace04c778c897c40e3`.

The side contours of AZURE, VÉRDE and SANTAL VII use sampled glass geometry. SANTAL VII's seven depressions per side and AMBRE N°9's nine solid copper ribs can be checked in the wireframe and with the binary-position tests. Normal maps give the other cap materials their directional finish. The label uses the approved VANTÈRE vector wordmark and the catalogue's exact accented names and concentrations.

The note scenes follow the catalogue's three groups of three. Amber and musk are abstract accords represented by a faceted translucent sculpture and folded ivory silk. These studies make no claims about ingredient sourcing or formula composition.

The case is a campaign-based dimensional interpretation. It uses a fixed +Z hinge at `[-.058, .043, 0]` metres. A normalized value from zero to one sets the angle from 0° to 180°. The bottle uses the unchanged NOCTIS mesh rotated into its own right-hand cradle. The case viewer uses a glossy alpha-blended finish for the fitted bottle glass to avoid refraction artifacts near the pale lining. This adjustment applies only in the presentation scene. Closing restores the exact zero-angle transform. The physical hinge clearances and dimensions are for visualization.

## Playback and ownership

Photographs load first. One active study owns the graphics view. Switching assets aborts previous requests, and the next photo stays visible until its model renders. Resource disposal covers mesh geometries, PBR materials, embedded textures, helpers and the reflection render target. The viewer uses demand-driven rendering, conservative mobile resolution and configurable transmission. Reduced motion disables orbit and makes case opening and closing immediate. Low, Balanced and High stay interactive. Static, unavailable graphics and rejected software rendering retain the approved photography.

## Photographic startup

The five isolated mobile runs on the optimized photographic route produced medians of Performance 95, Accessibility 100, Best Practices 100, largest contentful paint 2,224 ms, total blocking time 124 ms, and cumulative layout shift 0. The photographic bundle uses two initial stylesheets. The hero keeps responsive preloading and uses synchronous image decoding at the priority render. No optional Three.js, GLB, or 3D texture requests were observed before activation. The first series and recovery evidence are included in the review package.

## Reproduce and check

Run these commands from the project root using Node 24 and the repository's pinned pnpm.

```sh
pnpm install --frozen-lockfile
node tools/noctis/export.mjs
pnpm models:universe
pnpm exec prettier --write docs/3d/universe/models.json docs/3d/universe/scenes.json
pnpm exec vitest run tests/unit/universe.test.ts
pnpm test:studio
pnpm check
```

See [Phase 4.4 readiness](PHASE_4_4_READINESS.md) and the external illustrated evidence package for visual comparisons, device profiles, performance and release verification.
