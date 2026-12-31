# Phase 5 readiness

Phase 4 delivers a private inspection experience using typed repository data. It keeps commerce out of the user interface. The current source of truth is the checked-in catalogue and asset registries.

| Existing concern             | Phase 5 handoff                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Collection and fragrance IDs | Keep `col-*` and `vnt-*` IDs stable. Preserve slugs as independent routing and editorial fields.                                                                                     |
| Sixty variants               | Keep existing SKU, size, price, edition and currency fields. Use a foreign key from variant to fragrance and uniqueness constraints for SKU and the relevant presentation fields.    |
| Notes and pyramid            | Join the fragrance, note and pyramid layer. Persist position to preserve note order and validate unique entry per layer.                                                             |
| Photography and cinema       | Store a stable asset reference with role, dimensions, alt text, crop metadata and variant files. Preserve existing file checksums during any storage migration.                      |
| Three-dimensional models     | Store asset ID, model version, capacity, units and checksum, with related texture and material references. Treat the approved original and runtime derivatives as separate versions. |
| Prices                       | Persist the existing currency and exact minor-unit amount. Compare all 60 effective prices against the checked-in snapshot before changing retrieval.                                |
| Public access                | Keep portfolio visibility, preview authorization and asset delivery permissions explicit. Preserve fallback references in the same validated view model.                             |

Use a seeded catalogue snapshot to validate data import and rollback before switching a reader. A Prisma schema can represent the stable IDs, unique keys and referential constraints above on Neon PostgreSQL. Preserve response shape across the frontend catalogue adapter. Keep rendering state and camera preferences local to the viewer. A future service can supply catalogue and versioned asset references at the same boundary used by the current registry. Retain automatic checks for twelve fragrances, four collections, 60 variants and exact approved display names before enabling database-backed access.
