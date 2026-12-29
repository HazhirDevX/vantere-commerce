# Engineering instructions for VANTÈRE

Hazhir Aso's fictional fragrance commerce portfolio demonstrates design, engineering and business workflows. Keep claims factual. Never invent sales, history, customer quotes or live functionality.

## Start every phase

1. Read this file, README.md, ROADMAP.md, PROGRESS.md and the relevant architecture, design, API, database, security, testing and deployment notes.
2. Inspect git status, remotes, recent history, active routes, lockfile and tests. Compare the deployed revision to main. Record outstanding tasks and baseline behavior.
3. Confirm the explicitly requested phase, dependencies and acceptance criteria. Preserve unrelated edits and existing behavior. Do not advance the roadmap without a separate instruction.

## Implementation contract

- Use Node 24, pinned pnpm, strict TypeScript, Next App Router, React and Tailwind. Keep a single modular application. Place route composition in src/app, shared presentation in src/components, settings in src/config and future business logic in src/features by domain.
- Prefer server components. Keep client islands small, remove listeners on teardown and suspend hidden work. Use @/ imports, named domain types and validated boundaries. Avoid any, duplicated logic, speculative packages and empty route shells.
- Preserve the accented wordmark and understated ivory, obsidian and champagne direction. Use original or licensed assets. Follow DESIGN_SYSTEM.md for responsive type, focus, safe areas, contrast, reduced motion and keyboard testing. Target WCAG 2.2 AA.
- Reserve image dimensions, preload only essential resources and split heavy viewers from initial routes. Aim for Lighthouse 95 per category, LCP below 2.5 s, CLS below 0.1 and INP below 200 ms. Separate lab results from field data.
- Check authorization and validate inputs server-side. Keep secrets out of logs, public variables, fixtures and Git. Only use sandbox payments and isolated demo data. Never purchase services. If credentials are missing, finish independent work and request secure configuration only for the affected operation. Document blockers without inventing results.

## Finish every phase

1. Add regression coverage for changed behavior. Run pnpm check including format, lint, type checking, Vitest, production build and browser tests. Run relevant integration checks. Inspect rendered desktop, tablet, mobile, landscape, keyboard, zoom and reduced-motion states with console and network open.
2. Update PROGRESS.md, CHANGELOG.md and affected reference guides. Keep future capabilities labeled as planned. Document failures and reproducible evidence.
3. Review the staged diff and secret exclusions. Verify authenticated HazhirDevX identity and author association. Use meaningful commits, preserve history and push to HazhirDevX/vantere-commerce. Keep main stable. Never force push.
4. Confirm GitHub Actions outcome and remote SHA. Verify automatic Vercel production deployment of main, logs, public HTTP status, assets, headers, canonical origin, error handling and production smoke tests. Fix regressions and repeat.
5. Report exact revision, test outcomes, measurements, screenshots, limitations and next authorized boundary. Mark only verified work complete.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Established identity

Read DESIGN_SYSTEM.md and docs/design before UI changes. Reuse the cut V, outlined wordmark, semantic tokens, local type and typed controls. Maintain the development-only page extension. Run pnpm test:studio alongside pnpm check and verify the public showcase path returns 404. Preserve the three-engine checks.

## Product boundary

Consult docs/products before modifying the catalog. Preserve approved 100 ml prices and Unicode. Keep all labs development-only, media outside public and original masters outside Git. Concept A is approved. Preserve the 140 compositions across Les Ombres, La Lumière, Les Éléments and Les Passions. Preserve the 18 cinematic studies. Run pnpm assets:check after asset changes. Read [the storefront guide](docs/storefront/STOREFRONT_ARCHITECTURE.md) before extending the shell. Keep /storefront-lab development-only. Preserve [the photographic anatomy](docs/storefront/PRODUCT_ANATOMY.md). Preserve the [four collection chapters](docs/storefront/COLLECTION_EXPERIENCE.md). Preserve [discovery](docs/storefront/PHASE_3_5_REVIEW.md). Preserve [the NOCTIS ingredient study](docs/storefront/PHASE_3_6_REVIEW.md). Preserve [the closing experience](docs/storefront/PHASE_3_7_REVIEW.md). Require separate instructions for Phase 3.8. Preserve the nonblocking [opening](docs/storefront/OPENING_MOTION.md) and the single-poster rule.
