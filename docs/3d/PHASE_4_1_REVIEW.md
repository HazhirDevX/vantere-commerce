# Phase 4.1 — NOCTIS 3D atelier

Start the development server and open `/3d-lab`. The `?review=1` query opens the technical controls. The approved NOCTIS photograph and product text render on the server. The client imports the viewer after explicit activation and a WebGL 2 capability check. The Coming Soon route has no dependency on the 3D feature. The production build excludes both development routes.

## Asset and editing

Run `node tools/noctis/export.mjs` after installing the frozen dependencies. The script generates the GLB, Khronos validation JSON, foil transfer and directional cap normal asset in `docs/3d/assets`. Geometry is authored in millimetres and exported in metres, Y up, front +Z, with the origin centered at the floor. The generator is the editable original. See `geometry.mjs` for profile rings and hardware and `materials.mjs` for reusable PBR parameters. The GLB embeds the transparent front transfer and cap normal image; its application URL is allowlisted.

The shell has distinct exterior, cavity, optical heel and neck surfaces. The liquid volume is inset with a separate meniscus surface. The cap has its own assembly, liner, cut crown and inlay. The collar, atomizer, lift tube and heel signature are named components. The approved wordmark artwork supplies the transfer paths. The photo overlay is a visual comparison aid. The dimension tests check geometry at the metre-to-millimetre boundary.

## Renderer

The default lighting is Obsidian Atelier and uses the Balanced smoke glass. Editorial Daylight exposes the base and glass wall, Golden Hour shows the warm liquid and brass. `config.ts` defines the profiles, camera presets and light sets. `viewer.tsx` applies native Three.js physical transmission, attenuation, roughness and anisotropy with a procedural shadow. Refraction uses a realtime screen-space approximation. The assembly is a design and visualization asset for review and has no supplier tolerance sign-off.

Static retains the photograph. Low uses a smaller transmission target and a reduced pixel ratio. Balanced is the hardware-capability default and High makes a larger transmission target available. The model uses demand rendering and updates continuously during an explicitly started turntable. Opening, closing, hiding, reduced motion, lost context and aborted loading have explicit state paths. The technical panel exposes renderer identity, timings, draw counts and resource counters. GPU query timings appear when the adapter exposes the timer extension.

Pinned direct dependencies are Three.js 0.183.2, React Three Fiber 9.8.2 and Drei 10.7.9 (MIT). Developer dependencies are @types/three 0.183.1 (MIT) and Khronos gltf-validator 2.0.0-dev.3.10 (Apache-2.0). Run `pnpm licenses list` for resolved packages.

## Verification entries

- `pnpm check` checks formatting, lint, types, units, production build and three-engine public tests.
- `pnpm test:studio` exercises private routes and lab fallback in Chromium, Firefox and WebKit. The controlled SwiftShader render and context-loss test runs in Chromium.
- `pnpm assets:check`, `pnpm assets:budget` and `pnpm cinematic:check` cover the pre-existing inventory and cinematic delivery.
- See the separate Phase 4.1 delivery for measured GPU and software data, recordings, actual frame captures, comparative studies and deployment evidence.

## Phase 4.2 readiness

The model hierarchy, floor pivot, cap assembly, source photographs, asset isolation and explicit camera parameters are ready to reuse. Use the supplied neutral and dark lighting captures during creative review. Before integrating a cinematic homepage hero, review the optical balance against the approved photography, verify touch on physical iOS and Android hardware and establish a homepage budget for the new experience. Advanced exploded animation and scrolling choreography remain part of Phase 4.2.
