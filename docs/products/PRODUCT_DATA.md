# Catalog contract

Import from src/features/products/catalog.ts. The read model joins literal modules checked against types.ts. Run validateCatalog against trusted typed snapshots before presentation. An external import would also need an untrusted-input parser. The local lab and Vitest exercise the same validator.

- Resolve by stable ID or URL slug. A missing single object returns undefined and an empty selection returns an array. Display names retain Unicode accents. Keep slugs ASCII.
- getVariants orders by ml. getLowestPrice uses that order because validation requires strictly increasing prices. formatPrice accepts a locale and a cents record.
- getFragranceNotes flattens top, heart and base, preserving rank. getProductsByNote reverses that relationship. filterFragrances intersects optional collection, note, season and minimum intensity.
- For database migration see [the schema plan](../../DATABASE.md). The current catalog runs without credentials, network access, stock, transactions or a public API.

## Editorial scale

1 means trace, 2 restrained, 3 balanced, 4 pronounced, 5 dominant. Intensity rates overall impression. Freshness measures perceived lift, sweetness the sugary impression, warmth the resinous or sunlit character, woodiness the grain of woods, floral the prominence of petals and spiciness the aromatic bite. Values are fictional judgments for future filtering. They convey no duration or measured performance.

| Product      | intensity | freshness | sweetness | warmth | woodiness | floral | spiciness |
| ------------ | --------- | --------- | --------- | ------ | --------- | ------ | --------- |
| NOCTIS       | 5         | 2         | 2         | 5      | 5         | 2      | 4         |
| OBSCURA      | 5         | 2         | 3         | 5      | 4         | 1      | 4         |
| IMPERIUM     | 5         | 2         | 1         | 5      | 5         | 1      | 5         |
| ÉCLAT        | 2         | 5         | 1         | 1      | 1         | 2      | 2         |
| LUMIÈRE      | 3         | 4         | 4         | 2      | 1         | 5      | 1         |
| NEIGE        | 1         | 4         | 2         | 1      | 2         | 3      | 1         |
| AZURE        | 3         | 5         | 1         | 1      | 2         | 1      | 2         |
| VÉRDE        | 3         | 5         | 1         | 2      | 3         | 2      | 2         |
| SANTAL VII   | 3         | 2         | 2         | 4      | 5         | 2      | 2         |
| AURELLE      | 4         | 2         | 5         | 5      | 3         | 3      | 3         |
| VELVET ROUGE | 4         | 3         | 4         | 3      | 2         | 5      | 2         |
| AMBRE N°9    | 5         | 1         | 4         | 5      | 3         | 1      | 5         |
