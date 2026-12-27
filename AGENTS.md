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
