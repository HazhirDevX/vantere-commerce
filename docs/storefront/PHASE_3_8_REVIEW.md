# Phase 3.8 — Cinematic Motion and Interactive Transitions

The Phase 3.8 motion experience is available in the private development studio. Run `pnpm dev --hostname 127.0.0.1 -p 3145`, then open [the storefront](http://127.0.0.1:3145/storefront-lab) or [motion review](http://127.0.0.1:3145/storefront-lab?review=1). Production page extensions exclude the development storefront and its review interface; the public Coming Soon route remains separate.

## Motion architecture

`homepage-motion.ts` maps each approved T01–T15 study to the actual homepage destination, mode, selection pair where relevant, and implementation decision. The private shell mounts one `IntersectionObserver` for the section entrances. It changes visual attributes only; semantic copy, native controls, and navigation are present before the observer runs. Native anchors and scrolling remain in control. Leaving a section cancels its entrance state; returning can replay the short entrance. A `pageshow` and page visibility handler preserve the current state without restarting the hero.

The production direction is **Cinematic Continuity**. Editorial Precision limits the sections to a quiet opacity entrance. Cinematic Continuity combines restrained opacity and vertical settling with photographic handoffs. Architectural Motion uses a small horizontal settle aligned to the page grid. All three directions affect the same mapped section and selection states in the review lab. They do not create a scroll timeline or force an order.

Existing design tokens remain in use for shared interaction timing. The motion layer adds `--motion-section`, `--motion-photo` and `--motion-ease`; each section gets a numeric duration from the transition registry. The reviewer can scale those local visual durations to 0.25×, 0.5×, 1× or 1.5×. Native scrolling speed and immediate product state changes are never scaled.

Photo selections preserve the last loaded image while an incoming image loads. On desktop, only the current and incoming plates participate in a crossfade; the outgoing plate is released at completion or interruption. Selection fades are capped at 650 ms even when a storyboard reference is longer. Failed requests retain the previous photo and existing product text. Ingredients clear an obsolete outgoing layer before showing a new selection. The gift continues to use its two approved images and native radios; scrolling never opens the case.

Mobile widths at or below 45.99 rem and `prefers-reduced-motion: reduce` use direct image cuts and no section entrance animation. A live preference change settles active sections. A static review preview uses the same nonmoving visual state. Without JavaScript, headings, descriptions, product controls and anchor links remain available.

## T01–T15 implementation decisions

Reference timings and approved start, bridge and end frame IDs are defined by [`TRANSITIONS.md`](../cinematic/TRANSITIONS.md) and `src/features/cinematic/transitions.ts`. Actual section durations follow the reference timings, scaled only by the review control. Explicit fragrance changes use a 520 ms default and a 650 ms maximum on desktop.

| Study                   | Actual homepage handoff                               | Decision                               | Applied behavior                                                                                                         |
| ----------------------- | ----------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| T01 · 850 ms            | Signature → NOCTIS (`#noctis`)                        | Existing and preserved                 | Suspended Cut opening, amber light, existing replay and interruption handling.                                           |
| T02 · 1350 ms           | NOCTIS → Anatomy (`#anatomy`)                         | Implemented                            | Bottle axis resolves into the existing construction plate; no bottle distortion.                                         |
| T03 · 1050 ms           | Anatomy → Les Ombres (`#les-ombres`)                  | Implemented                            | Dark architectural room and restrained editorial entrance.                                                               |
| T04 · 1600 ms           | Les Ombres → La Lumière (`#la-lumiere`)               | Implemented                            | Ivory transition and coordinated adaptive header without a flash.                                                        |
| T05 · 1250 ms           | La Lumière → Les Éléments (`#les-elements`)           | Implemented                            | Daylight shifts to the existing water, forest and earth identities.                                                      |
| T06 · 1250 ms reference | AZURE → VÉRDE                                         | Implemented                            | Native selection swaps approved plates in at most 650 ms on desktop; direct cut on mobile/reduced motion.                |
| T07 · 1150 ms reference | VÉRDE → SANTAL VII                                    | Implemented                            | Same bounded selection handoff, including direct reverse selection.                                                      |
| T08 · 1450 ms           | Les Éléments → Les Passions (`#les-passions`)         | Implemented                            | Warm burgundy and copper room entrance; text remains immediately readable.                                               |
| T09 · 1100 ms reference | AURELLE → VELVET ROUGE                                | Implemented                            | Approved photograph crossfade capped at 650 ms; no recolouring.                                                          |
| T10 · 1150 ms reference | VELVET ROUGE → AMBRE N°9                              | Implemented                            | Approved photograph crossfade capped at 650 ms; rapid latest selection wins.                                             |
| T11 · 950 ms            | Les Passions → The Twelve Signatures (`#fragrances`)  | Implemented                            | The complete native gallery resolves immediately with its filters intact.                                                |
| T12 · 850 ms            | The Twelve Signatures → The Ingredients (`#discover`) | Implemented                            | Existing NOCTIS ingredient experience and first layer remain intact.                                                     |
| T13 · 950 ms            | Ingredient craft intent → Anatomy                     | Integrated into an existing experience | Reuses the eight existing Anatomy components. No duplicate craft section; spatial rack focus remains a Phase 4 boundary. |
| T14 · 1250 ms           | Actual Ingredients → Gift (`#gift`)                   | Adapted                                | Warm editorial handoff to the existing closed/open presentation case. No automatic opening or simulated hinge.           |
| T15 · 1300 ms           | Gift → Collection Finale (`#finale`)                  | Implemented                            | Case resolves into the full twelve-fragrance composition and both discovery links.                                       |

T13’s craftsmanship coverage is the Phase 3.3 Anatomy implementation: the crown, liner, atomizer, collar, neck, glass, fragrance and optical base controls. Phase 3.8 adds no replacement or duplicate. Native browser history, direct fragments, reverse scrolling, keyboard input and menu focus behavior continue to work.

## Review and verification

The `?review=1` panel contains the three motion directions, speed controls, all fifteen mapped studies with approved frame thumbnails and durations, direct destination links, mapped replay/selection actions, static preview, active motion inspection and reset. It is present only in the development page extension.

## Verification status

The updated studio suite passed 174/174 checks: 58 each in Chromium, Firefox and WebKit. It covers duplicate IDs and fragment destinations, JavaScript-disabled navigation, concept and speed controls, selection interruption, reduced motion and live preference changes. Asset checks and the 474 responsive-file checksum audit passed. The review archive includes the desktop and mobile captures, all fifteen transition previews, concept comparison, three isolated Lighthouse JSON reports, the Phase 3.7 reports and twelve animation profiles.

The original Phase 3.8 final runs measured 86–87 Performance, LCP 2,520–2,586 ms and TBT 285–316 ms. A controlled replay using Lighthouse 13.9.1, the same Chrome 161 binary, production-optimized private storefront builds, cold browser state, 412 × 823 mobile emulation, 4× CPU and DevTools network throttling did not reproduce the old 98 versus 86 Phase 3.7/3.8 gap. Five valid Phase 3.7 runs centered on 91 Performance, 2,495 ms LCP and 184 ms TBT; five valid pre-optimization Phase 3.8 runs centered on 91, 2,551 ms and 206 ms. Phase 3.8 also had one disclosed `NO_TTI_CPU_IDLE_PERIOD` Lighthouse outcome, which had no performance score. Historical settings differed, so their headline scores are not a like-for-like comparison.

The confirmed actionable cost was initial style/layout and rendering of the long below-the-fold editorial page. The matched Phase 3.8 trace attributed 855 ms to Style & Layout and 340 ms to Rendering. The contained pilot reduced those to 713 ms and 215 ms, respectively, and reduced its largest observed document task from 528 ms to 398 ms. The change applies `content-visibility: auto` with viewport-specific intrinsic block sizes to below-the-fold sections while leaving the complete content in server-rendered HTML and retaining normal anchor targets. A corrected opacity start for the existing signature entrance avoids a temporary contrast failure when an offscreen entrance is resumed.

Five independent cold-cache mobile runs of the optimized storefront measured Performance 95, 95, 95, 96 and 96; LCP 2,161, 2,168, 2,219, 2,196 and 2,156 ms; TBT 136, 112, 136, 90 and 91 ms; CLS 0 in every run; and Accessibility and Best Practices 100 in every run. Medians were Performance 95, LCP 2,168 ms, TBT 112 ms, FCP 2,145 ms and Speed Index 2,551 ms. Transfer was 373,949 bytes, including 167,790 JavaScript bytes and 126,054 image bytes. All five runs satisfy the numeric performance gate. The detailed per-run Lighthouse HTML/JSON, traces and diagnostics are in the performance recovery package. These are lab results, not field performance measurements.

The twelve repeatable animation scenarios ran with Chromium 4× CPU emulation. The workbook records p50/p95 frame intervals, intervals over 33.34 ms and 50 ms, Long Tasks and Long Animation Frames, layout/style counts and durations, script time, heap deltas and resource transfer. These synthetic results do not represent physical-device frame pacing or real-user INP. Phase 3.7 browser footage and screenshots are paired with the new desktop/mobile results for direct review.

The public Vercel deployment remains the Coming Soon page. The private storefront and media routes are excluded from production builds. See the generated Phase 3.8 completion report and workbook for the GitHub Actions, deployment commit and public-route checks after release verification.

## Known limits

- Section entrances are brief viewport-triggered treatments rather than continuous 0–50–100% scroll scrubbing. This preserves native scroll and immediate reading.
- Photography transitions use approved still images. Physical bottle motion, spatial rack focus and seam matching need an approved model and remain Phase 4 work.
- Browser-based tests use emulated viewports. They do not replace physical device, screen-reader or user research sessions.
- Cross-browser frame pacing is reported from the tested local environment and is not a real-user performance claim.
- The numeric Lighthouse performance gate is satisfied by the five-run optimized sample. Overall Phase 3.8 acceptance remains contingent on final repository, CI, deployment and public Coming Soon regression verification.
