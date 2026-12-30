# Phase 4.2 — The Experience

Open `/3d-lab` for standalone product inspection. Add `?review=1` for camera studies, transforms, component pivots and optics. Open `/storefront-lab?experience=1#noctis` to opt into the private integration. Select **Explore in 3D** to load the graphics. `/storefront-lab?experience=1#anatomy` opens the original photographic anatomy and its optional 3D entry. Add `&review=1` before the fragment to expose technical controls. The ordinary private storefront opens with the original photographic experience.

## Phase 4.1 recovery

The matched Phase 3.9 and Phase 4.1 builds both scored a median of 92 Performance. All 11 startup script bodies matched. Captures attributed measurable time to script evaluation and style/layout in both builds. The recovery shares campaign intersection observers by look-ahead distance and avoids a synchronous hero layout read on initial playback. Explicit replay preserves its reset behavior. Route content, controls, poster size, quality, animation and browser throttling were preserved.

| Optimized private storefront | Performance | LCP ms | TBT ms | CLS | Accessibility | Best Practices |
| ---------------------------- | ----------: | -----: | -----: | --: | ------------: | -------------: |
| Archived Phase 3.9           |          95 | 2178.8 |  107.3 |   0 |           100 |            100 |
| Matched Phase 3.9 control    |          92 | 2255.7 |  228.2 |   0 |           100 |            100 |
| Matched Phase 4.1            |          92 | 2286.6 |  202.2 |   0 |           100 |            100 |
| Phase 4.1 recovery           |          96 | 2145.2 |   63.9 |   0 |           100 |            100 |

The Phase 4.1 recovery passed its five-run median gate. Individual recovery scores were 96, 95, 91, 96 and 98. Browser timing remains variable. The delivery archive includes the earlier failed measurements. The final Phase 4.2 photographic storefront separately passed with Performance 96, LCP 2,183 ms, TBT 100 ms, CLS 0, Accessibility 100 and Best Practices 100. The dedicated owner route keeps 3D styles outside the photographic entry, and the responsive preload selects the same single poster as the picture element. The final five scores were 93, 93, 96, 96 and 96.

## Original model and mechanical sequence

The original 172,528-byte GLB and generator are unchanged. The assembly is authored in millimetres and exported in metres with Y up, the front on positive Z and the floor centered at the origin. The cap rises by up to 71 mm at the normal separation setting. Its liner descends from the cap interior before translating sideways. The metallic collar lifts and then moves laterally for inspection. The atomizer and dip tube remain on the bottle while the cap exposes them. Glass neck, glass body, heel and liquid stay in place.

`assembly.ts` maps the eight existing photographic labels to GLB nodes, their local anchor positions and camera targets. `model-motion.ts` captures local position, quaternion and scale once. Every pose is calculated from the captured values and absolute progress. At progress zero, exact original transforms are restored. The exploded composition and lens positions are editorial visualization studies. Separate hardware components and continuous glass regions are identified in the component list.

## Camera and controls

The viewer supports horizontal and bounded vertical rotation, portrait-safe framing, keyboard alternatives, zoom, full screen and an optional turntable. Presets cover full elevations, the cap and crown, collar, atomizer, neck, shoulder, transfer, liquid and both heel views. Camera tracks use the shortest wrapped yaw, interpolated targets and a bounded field of view. Preset changes, drag, zoom and assembly selection cancel competing camera motion. The renderer reuses one camera per projection type because Three.js keys its glass transmission targets by camera identity. The active part is emphasized in the render and identified through the original editorial copy. Projected markers use current world transforms, hide from rear views and yield to the active marker during collisions. The HTML list always provides all eight choices.

Architectural Precision uses restrained frontal and three-quarter views. Cinematic Orbit circles the full bottle. Material Journey moves between the crown, collar, glass, liquid and base. The default interactive view starts at three-quarter. The alternatives are in animation review. Reduced motion applies target states directly and disables continuous rotation. Pinch retains native browser zoom and dedicated buttons adjust the 3D view.

## Storefront, GSAP and resource ownership

The private `experience=1` link redirects to `/storefront-lab/experience`, which owns the viewer styles. This resolved early stylesheet requests from the normal photographic route. Both pages server-render the original photographic hero. The integration code, Three.js, React Three Fiber, Drei, GLB, and GSAP are deferred behind their relevant intent boundaries. The photograph remains visible until model geometry, required textures and a successful render are present. The same mounted canvas moves between the hero and anatomy slots. GSAP drives explicit assembly and camera studies. ScrollTrigger maps native scroll to an optional camera path and canvas placement. It has no pinning, snapping or automatic disassembly. A manual interaction gains camera ownership until the visitor resumes the scroll-guided camera.

The existing demand renderer suspends repeated frames outside the viewport or on a hidden tab. The component owns its observers, ScrollTrigger, GSAP instances, listeners, textures and WebGL lifecycle. A weak integrated rendering session reduces quality and can return to the original photograph. Technical controls stay within review mode. GSAP 3.15.1 and ScrollTrigger are supplied together under the [GSAP Standard License](https://gsap.com/standard-license/). The app uses [the documented ScrollTrigger lifecycle](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

## Verification and next phase

Run `pnpm test:3d` for the binary dimensions and assembly transform suite. Run `pnpm test:studio:3d` for private activation, route controls, touch and browser fallback. Use `node tools/noctis/export.mjs` to reproduce the model assets. The separate delivery contains the responsive matrix, hardware/software measurements, captures and provider evidence.

On iPhone Safari, open the protected hero, activate 3D, swipe on the product, pinch outside the product, change orientation, open anatomy, expand and collapse, then close to the photograph. On laptop, repeat with Tab, arrow keys, Escape, browser history and full screen. Read the anatomy once with VoiceOver or NVDA. Observe product scale, reflections and layout before creative approval. Phase 4.3 can reuse the validated extractor, phase control, opt-in and cleanup contracts. The remaining eleven models and new collection environments belong to that phase.
