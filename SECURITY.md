# Security posture

## Current surface

The launch page uses local media and fonts with no public forms, sessions, analytics or business APIs. Configuration validates the public metadata origin. Keep .env.local ignored. Only intentionally public values may have NEXT_PUBLIC_ names. The example lists empty placeholders by integration phase.

next.config.ts disables framework advertising and sets nosniff, strict-origin-when-cross-origin, DENY, camera/microphone/geolocation/payment restrictions and CSP. The policy limits network sources to self in production and denies frames embedding the site, objects and base URL changes. Local development additionally permits WebSockets and script evaluation for tooling.

Static Next.js bootstrap and styles currently use inline exceptions. This limits script injection protection. Before accepting rich content, evaluate nonce-based dynamic rendering or verified build hashes, test with reporting and restrict origins per provider. Never render unsanitized HTML. Recovery views avoid exception details.

## Before introducing data

- Validate requests server-side, check role and ownership on every privileged action, use secure HttpOnly session cookies, guard against CSRF and rate-limit abuse.
- Isolate preview, test, demo and production credentials and data. Scope access narrowly. Use sandbox payments only. Verify raw webhook signatures and deduplicate events.
- Redact personal data, tokens and exception details from logs. Collect minimal analytics with consent where required. Document retention, deletion and restore tests.
- Review dependency alerts, commit lockfile changes and rerun regression checks. Treat test traces as sensitive when account flows arrive.

Report suspected vulnerabilities privately to the maintainer through an available private channel. Avoid public exploit details or secrets. On exposure, revoke affected credentials immediately, inspect access, patch the cause and verify recovery.
