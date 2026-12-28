# The Twelve Signatures

Run `pnpm dev --hostname 127.0.0.1 -p 3145` from the installed checkout.
Open the [homepage](http://127.0.0.1:3145/storefront-lab), [lineup](http://127.0.0.1:3145/storefront-lab#fragrances), [gallery](http://127.0.0.1:3145/storefront-lab#signatures) or [technical review](http://127.0.0.1:3145/storefront-lab?review=1#fragrances).

## Design

The dark stone of campaign 16 follows the last burgundy chapter. Wide screens use the clear space above the bottles for the heading. Campaign 17 stacks the four collections in portrait. The copy sits below it. Browse fragrances uses a native fragment. The flagship retains its own target, #noctis.

Three browser studies used the same twelve images and reading order. A, the editorial grid, gives every product the same scale, keeps prices aligned and allows a direct comparison with the neighboring bottle. B, the architectural gallery, offers larger bottles, but the recessed middle column pushes prices down. C, the boutique exhibition, makes a strong first impression but emphasizes one fragrance and leaves smaller captions around it. All three use the same controls and sources. Larger slots can cost more bytes. A preserves the symmetry of S08 and needs no special reading order or featured state when reflowing to two or one column. The choice is an engineering and design recommendation awaiting owner review.

## Walkthrough

- Try all four filters. Each contains three names. All fragrances restores twelve. Families are visible on the shelf. Each is unique, so another row of twelve filters would repeat the product choices.
- Activate a bottle. Previous and Next cycle within the visible collection. Every new fragrance starts on the front view at 100 ml. Arrow keys change the selected size. Travel applies only to 10 ml. The price is announced and the photograph remains a 100 ml reference.
- Switch between front, angle, macro, packaging and lifestyle. The arrows wrap. The last decoded view stays visible while a replacement loads. Failure offers retry or another photograph. Escape or Close returns focus to the original item and preserves the filter. Reload resets the gallery.
- In Review, choose Signature review and collapse the inspector. Select any product by ID. Use the same filters, size and photo controls to see the price, SKU, source and frame dimensions at load time. Still gallery disables local motion. Simulate failure exercises the retry state. Close and reset discovery to start over.

## Implementation and verification

The server section joins the catalog and the approved photography manifests. It passes five compact descriptors per product, primary notes and SKU labels with prices from formatPrice. The gallery renders disclosures on the server. Without scripting each opens inline with a description and all five prices. With scripting it opens a native modal that isolates the background. The page locks its scroll while the dialog scrolls independently. The title exists before showModal. Keyed detail state discards prior product requests. Only requested large views mount, with at most five retained per open product. The CSS crossfade is optional.

The narrow layout keeps filters visible, wraps thumbnails above the arrows at the smallest widths and uses a full-height detail view with sticky navigation. Test reduced motion, forced colors and browser zoom. The discovery studio suite exercises native content, keyboard and touch, sixty prices, recovery, and tagged axe checks across three engines. Emulation cannot verify physical devices or screen reader announcements.

The public build excludes the laboratory and media routes. The public root remains Coming Soon. See [performance notes](DISCOVERY_PERFORMANCE.md). Future product data can replace the server projection. A future model viewer could use the current product ID and keep the photograph as its fallback. No cart, dedicated route, spatial renderer or ingredient sequence is included.
