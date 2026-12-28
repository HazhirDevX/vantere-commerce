# Production runbook

[Public site](https://vantere-commerce.vercel.app) · [Source](https://github.com/HazhirDevX/vantere-commerce) · [Checks](https://github.com/HazhirDevX/vantere-commerce/actions)

1. Run pnpm check and review staged changes. Push to main or open a PR targeting main. GitHub Actions installs from the frozen lockfile with read-only repository permission and uploads browser evidence on failure.
2. Vercel project vantere-commerce tracks main through GitHub. Next.js runs from the repository root on Node 24.x with detected pnpm 10 and pnpm build. Vercel and Quality run independently. A deployment can become ready before CI finishes.
3. No Phase 0 variables are required. Set NEXT_PUBLIC_APP_URL only for a deliberate origin change and rebuild. Check canonical, Open Graph and sitemap URLs. Keep previews isolated from all production secrets.
4. Compare git rev-parse HEAD with git ls-remote origin refs/heads/main, GitHub attribution and the Ready production deployment's commit. Review build logs, confirm the alias and load the site signed out.
5. From PowerShell run the public regression suite.

```powershell
$env:SMOKE_URL = "https://vantere-commerce.vercel.app"
pnpm test:e2e
Remove-Item Env:SMOKE_URL
```

Confirm HTTP 200, assets, headers, mobile and desktop rendering, reduced motion and custom 404. Check console and network failures before announcing a release.

## Recovery

Identify the last healthy production SHA. Use Vercel rollback to that deployment if available, then verify the public alias. Revert the faulty change with git revert on a reviewed branch and merge the fix to reconcile main. Avoid rewriting shared history. Verify automatic deployments resume after rollback.

For install failures compare packageManager and pnpm-lock.yaml with CI. For stale content compare the alias and deployment SHA before clearing caches. For missing media check case-sensitive paths and CSP. For local browser startup check port 3141, the build directory and the installed Chromium revision.

Phase 5 should use separate Neon branches, pooled runtime DATABASE_URL and migration-only DIRECT_URL. Test migrations and restore on nonproduction data before a controlled production migration. Keep old application versions compatible until the rollback window closes.

## Phase 1 release checks

Install the three browser engines as listed in TESTING.md. Verify pnpm test:studio locally before release. Run pnpm check, then confirm production does not register the reference route or bundle the Glass study fixture. Smoke tests must use SMOKE_URL only for the production suite. Check the icon, social.jpg, both vector masks and public 404. Leave production environment variables unchanged.

## Phase 2.9

Check the pushed SHA against Vercel production and its alias. Expect 404 for design-system, product-lab, cinematic-lab and both private media handlers. Compare public screenshots with the Phase 2.8 baseline.

## Storefront foundation

Require 404 for `/storefront-lab`, including `?review=1`. Check that `/` still shows Coming Soon and references no campaigns. Measure the storefront on a separate loopback build. Keep laboratory routes excluded from deployment.
