# HTTP contracts

Phase 0 serves HTML, framework assets, icons, robots and sitemap. There are **no business endpoints**. The conventions below are proposals starting in Phase 5.

| Proposed resource        | Operations                           | Access                    |
| ------------------------ | ------------------------------------ | ------------------------- |
| /api/v1/products         | GET list or /{id}                    | Published catalog         |
| /api/v1/carts/{id}/items | POST item, PATCH or DELETE /{itemId} | Cart owner                |
| /api/v1/orders           | POST purchase, GET /{id}             | Verified owner            |
| /api/v1/admin/products   | POST or PATCH /{id}                  | Explicit staff permission |
| /api/v1/webhooks/stripe  | POST signed event                    | Verified provider         |

Use plural lowercase nouns and kebab-case segments. GET is safe, PUT replaces, PATCH updates selected fields and DELETE removes. Return 200 for reads, 201 for creation and 204 for empty success. Keep compatible additions in v1. Introduce a versioned path and migration window for breaking changes.

Validate path, headers, query and body on the server. Reject unknown writes. Allowlist sort fields and filter keys such as collection and note. Bound limit to 1–50, default 20. Return data and nextCursor with a stable ID tie-breaker. Recompute prices from storage.

```json
{
  "error": {
    "code": "INVALID_QUANTITY",
    "message": "Choose a positive quantity.",
    "fields": { "quantity": "Minimum 1" },
    "requestId": "example"
  }
}
```

Use 400 for malformed input, 401 for missing authentication, 403 for denied access, 404 for unavailable records, 409 for conflicts, 422 for validation and 429 for throttling. Log sanitized correlation IDs. Return generic 5xx messages.

Verify sessions, mutation origin and resource ownership before access. Require Idempotency-Key on checkout and refunds. Persist the caller, operation, key, body digest and result atomically. Return the original result on replay and reject changed payloads. Verify Stripe signatures against raw bytes and timestamp before parsing. Deduplicate event IDs, tolerate reordering and acknowledge only after durable capture. Never mark an order paid from a browser redirect.
