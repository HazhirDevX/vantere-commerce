# Phase 4.4 · The Refinement

Phase 4.4 refines the technical review storefront. The known-good Phase 4.3 rollback reference is `e415d425d3097bb5f38d01b4c7935549580118c1` with production deployment `dpl_GYb1Te2g9uR4kVE1SkrqPQPyEVb5`. Preserve that revision and its separate owner preview.

## Rendering and page activity

The photographic study has no dependency on the viewer code. Both viewers share a page-activity subscriber for visibility changes, page navigation and freeze/resume. The Universe retains a rendered scene through temporary suspension and turns off demand rendering until it is needed again. Its camera, selected product and note, and case position stay in memory. Obsolete loads abort on unmount and initial loads stop when suspended. Renderer ownership, explicit exit and scene failure still dispose the canvas. The standalone NOCTIS lab also pauses pending camera and assembly animation on suspension. Resume skips the hidden elapsed time.

Auto starts with Balanced on larger, fine-pointer layouts and Low on constrained layouts. Slowdown requires two warmed windows of 24 frames and ignores isolated spikes. Auto steps down without oscillating upward. Manual settings remain available. Low uses alpha-blended bottle glass for the Universe, with refraction and more expensive optics available in Balanced and High. This is a real-time optical approximation for inspection. The Universe uses a tinted, coated outer shell for the original NOCTIS to avoid screen-space refraction seams along the bevels. The model binary and the original anatomy viewer retain their original geometry and optics. The approved photographs remain available at every profile. Touch can rotate horizontally while vertical scrolling and native pinch zoom remain available.

The technical viewer reports load duration, first scene draw, drawing buffer, DPR, shader programs, geometries, textures, draw calls, triangles, CPU submit duration and browser frame pacing. It reports median, p95 and p99 frame intervals separately. Browser frame interval and CPU submission are distinct from GPU execution time. The NOCTIS atelier reports GPU timer queries where supported.

## Models and delivery

All twelve approved bottle binaries and the four original scene sources retain their Phase 4.3 hashes. The runtime derivatives remove only texture coordinates from primitives whose materials sample no texture. Position, normals, index streams, hierarchy, material definitions and image bytes are preserved. This removes 166,008 bytes across the three ingredient scenes and gift geometry, or 18.4% of their combined original payload. The installed NOCTIS bottle is fetched separately and uses the original binary. The authoritative source remains the parametric export, in millimetres before conversion to glTF metres. Texture-atlas and codec changes would add complexity to lettering and compatibility for these small assets and were kept out of this release.

## Verification

The external engineering delivery contains the complete evidence and release record. It distinguishes automated tests, browser emulation, hardware observations, manual assistive technology and owner approval. The private deployment is authenticated at Vercel. GitHub repository visibility is public and controls independent access to tracked files including models and derived photographs.

Run the model builder with `pnpm models:universe`. The scope and planned data ownership for the next phase are documented in [Phase 5 readiness](PHASE_5_READINESS.md).
