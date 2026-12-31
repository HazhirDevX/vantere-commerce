# Private catalog HTTP API

All paths are relative to the loopback development server or explicitly protected owner preview. Normal Vercel Production and other previews return 404. The private API reads PostgreSQL independently of the storefront reader switch. Responses use `Cache-Control: private, no-store` and robots exclusion.

| GET path                              | Result                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| /api/v1/collections                   | Ordered page of collections                                                   |
| /api/v1/collections/{slug}            | Collection summary                                                            |
| /api/v1/collections/{slug}/fragrances | Ordered page in the collection                                                |
| /api/v1/fragrances                    | Ordered page of fragrance summaries                                           |
| /api/v1/fragrances/{slug}             | Product details, variants, note layers, image renditions and model references |
| /api/v1/fragrances/{slug}/variants    | Active sizes, SKU, edition and integer prices                                 |
| /api/v1/fragrances/{slug}/notes       | Ordered top, heart, base and primary notes                                    |
| /api/v1/variants/{sku}                | Active variant by exact SKU                                                   |
| /api/v1/notes                         | Ordered page of notes                                                         |

Lists accept optional `offset` from 0 to 1000 and `limit` from 1 to 50. Defaults are 0 and 20. Results return `data` and a `pagination` object with `offset`, `limit` and `nextOffset`. An offset past the end returns an empty list. Slugs use lowercase ASCII letters and numbers separated by hyphens. SKUs use the original uppercase VANTÈRE format. Undeclared or duplicate query parameters return 400.

```json
{
  "data": {
    "sku": "VNT-NOC-100",
    "fragranceId": "vnt-01",
    "sizeMl": 100,
    "edition": "Bottle",
    "price": { "amount": 24500, "currency": "USD" }
  }
}
```

Errors use `{"error":{"code":"NOT_FOUND","message":"Fragrance was not found."}}`. Other statuses are 400 invalid inputs, 405 unsupported methods, 500 unexpected failures, and 503 database unavailable. HEAD returns the status and headers without a body. The API has no mutation methods.
