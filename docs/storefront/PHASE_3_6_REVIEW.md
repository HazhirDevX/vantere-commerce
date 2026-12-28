# The Ingredients

Start the development server with `pnpm dev --hostname 127.0.0.1 -p 3145`. Open [Discover](http://127.0.0.1:3145/storefront-lab#discover) or [technical review](http://127.0.0.1:3145/storefront-lab?review=1#discover).

## Composition

The editorial split holds the complete square photograph alongside a radio group whose rows widen from top to base. An architectural three-column concept reduced image and reading width. A full-bleed exhibition treatment cropped the ingredient photograph and put the text over it. The split preserves all three compositions. On smaller screens the layer control, uncropped image and vertical disclosure list stack in that order. At its heart and What remains are working headings for owner review.

| Layer | Canonical impression | Catalog notes                    | Photograph                            |
| ----- | -------------------- | -------------------------------- | ------------------------------------- |
| Top   | Opening              | Bergamot, Black pepper, Cardamom | campaign-11, slate and citrus         |
| Heart | Heart                | Saffron, Rose, Cedarwood         | campaign-12, saffron, cedar and rose  |
| Base  | Dry down             | Oud, Amber, Musk                 | campaign-13, agarwood, glass and silk |

The glass and silk in the base image evoke amber and musk accords. The photographs show materials and sensory references. The note list describes smell. The actual Phase 2 plates were inspected before selection. Photographs of other fragrances stay in their own contexts.

## Architecture

The server resolves S09 and vnt-01, builds the layer headings and definition lists from the three impressions, and resolves all nine records through getNote. Radio state and optional review guides stay inside the ingredient component. Use Tab to reach the radio group, arrows to switch layers and Enter or Space on a note to reveal its description. Opening a note closes its neighbor. Switching layers closes the previous note. The same HTML controls and descriptions work without JavaScript. The zero-script visual reference keeps the opening photograph.

The image viewport reserves a square. An observer gates the first request until the section approaches. Switching layers mounts the selected responsive plate and holds the previous one until load. A failed image leaves the previous view or attempts campaign-11 while the copy and selectors remain available. Reduced motion disables opacity transitions. The inspector links to local controls for focus guides, still imagery, reset and simulated failure. The association between layer IDs and plates is the future integration point for a spatial scene. Static photos and HTML remain usable independently of the renderer.

## Verification

Use `pnpm test:studio ingredients` with the original studio server configuration. The cases check each description, impression and photograph, touch, radio keys, slow and failed requests, and native operation with JavaScript disabled. The review package contains viewport, accessibility, asset, performance and live evidence. Manual screen-reader sessions and physical-device tests require access to those devices.

The earlier Chromium decode error at 1366 × 768 occurred in public Coming Soon testing. Five isolated Chromium repetitions on the previous production revision passed. The existing decode assertion is unchanged. The available evidence cannot identify an underlying application defect. The lab and private media continue to be excluded from the public build.
