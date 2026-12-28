# Rebuild the audit

Use the pinned toolchain and frozen lockfile. Run commands at repository root.

- `pnpm assets:check` runs the asset and cinematic suites including full decode, recursive file reconciliation, header and SHA-256 checks.
- `pnpm assets:audit` additionally writes test-results/assets.json from live manifests. Copy it out before Playwright cleans its output.
- `pnpm assets:budget` checks associations, byte ceilings and rendition relationships. Use the full check to detect on-disk drift.
- `pnpm cinematic:check` covers frames, ordered scenes, references, cameras and materials.
- `pnpm check` includes the same asset tests in Vitest and verifies build isolation in three browsers. Quality runs them once. Run `pnpm test:studio` separately for private routes and failure handling.

Validation never re-encodes files. On failure compare source identity and previous hashes, repair the source or manifest, rerun and inspect the crop. The owner archive stores private provenance outside the app.
