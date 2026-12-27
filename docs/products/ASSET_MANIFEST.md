# Artwork ledger

The authoritative [manifest](../../src/features/products/data/assets.ts) includes IDs, paths, media information, alt text, methods, usage, approval and availability. Planned campaigns have null media fields. Concept denotes drawings, Generated an unoptimized image and Optimized a derivative. Reviewed means inspected internally. Only explicit digital approval can move a usable asset to Ready. No campaign has that approval.

| Asset                 | Product | Role      | Location                            | Bytes  | State     | Review   |
| --------------------- | ------- | --------- | ----------------------------------- | ------ | --------- | -------- |
| study-a-angle         | vnt-01  | bottle    | docs/products/concepts/a-angle.webp | 43178  | Optimized | Reviewed |
| study-a-front         | vnt-01  | bottle    | docs/products/concepts/a-front.webp | 40752  | Optimized | Reviewed |
| study-a-pair          | vnt-01  | packaging | docs/products/concepts/a-pair.webp  | 63262  | Optimized | Reviewed |
| study-b-angle         | vnt-01  | bottle    | docs/products/concepts/b-angle.webp | 50484  | Optimized | Reviewed |
| study-b-front         | vnt-01  | bottle    | docs/products/concepts/b-front.webp | 47752  | Optimized | Reviewed |
| study-b-pair          | vnt-01  | packaging | docs/products/concepts/b-pair.webp  | 65224  | Optimized | Reviewed |
| study-bag             | vnt-01  | packaging | docs/products/concepts/bag.webp     | 72136  | Optimized | Reviewed |
| study-c-angle         | vnt-01  | bottle    | docs/products/concepts/c-angle.webp | 45766  | Optimized | Reviewed |
| study-c-front         | vnt-01  | bottle    | docs/products/concepts/c-front.webp | 43866  | Optimized | Reviewed |
| study-c-pair          | vnt-01  | packaging | docs/products/concepts/c-pair.webp  | 53142  | Optimized | Reviewed |
| study-closed          | vnt-01  | packaging | docs/products/concepts/closed.webp  | 80190  | Optimized | Reviewed |
| study-foil            | vnt-01  | packaging | docs/products/concepts/foil.webp    | 119700 | Optimized | Reviewed |
| study-open            | vnt-01  | packaging | docs/products/concepts/open.webp    | 51140  | Optimized | Reviewed |
| study-detail          | vnt-01  | drawing   | docs/products/references/detail.svg | 2943   | Concept   | Reviewed |
| study-sizes           | vnt-01  | drawing   | docs/products/references/sizes.svg  | 9627   | Concept   | Reviewed |
| study-views           | vnt-01  | drawing   | docs/products/references/views.svg  | 7799   | Concept   | Reviewed |
| campaign-aurelle      | vnt-10  | campaign  | Pending                             | —      | Planned   | Pending  |
| campaign-velvet-rouge | vnt-11  | campaign  | Pending                             | —      | Planned   | Pending  |
| campaign-ambre-no-9   | vnt-12  | campaign  | Pending                             | —      | Planned   | Pending  |

Original generated panels and editable imprints travel in the separate owner archive. Keep masters out of public and Git. Recalculate bytes and dimensions on every replacement.

## Published to the development lab

The [typed photography ledger](../../src/features/products/data/photography.ts) replaces three future campaign slots with 35 reviewed records in the main asset array. The table above retains the original studies and three outstanding products. For group shots productId identifies the lead NOCTIS and productIds contains all three members. Use group for gallery membership. Each record lists source and final byte counts, native dimensions, references, placement and three renditions. See the [optimization ledger](photography/OPTIMIZATION_REPORT.md).

The [La Lumière ledger](../../src/features/products/data/light-photography.ts) adds another 35 records. Group frames reference ÉCLAT first and list all three IDs. Scope group by collectionId. See [light delivery](photography/LIGHT_OPTIMIZATION.md) for raw canvas and final framing differences.

[Les Éléments](../../src/features/products/data/elements-photography.ts) contributes 35 more rows via the [combined ledger](../../src/features/products/data/all-photography.ts). The three product IDs are vnt-07 through vnt-09. Group rows carry all three, with AZURE as the primary ID. The original, branded and delivery dimensions are distinct. The four framing records use image-relative percentages. See [optimization](photography/LES_ELEMENTS_OPTIMIZATION.md).

[Les Passions](../../src/features/products/data/passions-photography.ts) replaces the three planned slots with 30 individual and five collection photographs for vnt-10 through vnt-12. Every row carries focus and bounds. Four heroes also record safe areas. The generationRecord path resolves inside the owner master ZIP. [Delivery details](photography/LES_PASSIONS_OPTIMIZATION.md) include source dimensions. The combined registry contains 140 compositions and 420 responsive files.

## Phase 2.8 · Cinematic campaigns

The [cinematic selection](../cinematic/ASSET_AUDIT.md) references existing IDs. Eighteen additional studies have 54 derivatives under docs/cinematic/media and remain separate from the 140 product compositions.
