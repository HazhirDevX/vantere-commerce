# Planned database

Phase 5 introduces Neon PostgreSQL and Prisma. No schema, connection or migration exists in Phase 0. This preliminary diagram shows ownership and key relationships. Join tables and operational fields will be detailed before migration.

```mermaid
erDiagram
  User ||--o{ Identity : authenticates
  User ||--o{ RoleGrant : receives
  Role ||--o{ RoleGrant : confers
  Role }o--o{ Permission : includes
  User ||--o{ Address : saves
  Collection }o--o{ Product : groups
  Product ||--o{ Variant : offers
  Product }o--o{ Note : describes
  Note }o--o{ Ingredient : uses
  Variant ||--o{ StockMovement : records
  Variant ||--o{ Reservation : holds
  User o|--o{ Cart : owns
  Cart ||--o{ CartItem : contains
  Variant ||--o{ CartItem : identifies
  User ||--o{ WishlistItem : saves
  Variant ||--o{ WishlistItem : references
  User ||--o{ Order : places
  Order ||--|{ OrderLine : snapshots
  OrderLine ||--o| GiftCustomization : personalizes
  Order ||--o{ Payment : attempts
  Payment ||--o{ Refund : reverses
  Order ||--o{ Shipment : fulfills
  Order }o--o{ Discount : applies
  User ||--o{ Review : writes
  Product ||--o{ Review : receives
  User ||--o{ FragrancePreference : selects
  User ||--o{ Recommendation : receives
  Product ||--o{ Recommendation : suggests
  ContentEntry ||--o{ Revision : versions
  User o|--o{ AnalyticsEvent : generates
  User o|--o{ AuditLog : acts
```

## Integrity rules

- Use opaque keys, UTC timestamps, unique provider identities, SKUs and payment event IDs. Index lookup paths such as customer plus order creation time. Model top, heart and base notes on the product join.
- Store integer minor units and currency with immutable order lines, discount allocations and delivery snapshots. Keep ledger changes append-only. Lock availability when creating expiring reservations and reconcile payment and inventory in one transaction.
- Use separate authentication sessions, revocable grants and hashed recovery tokens. Avoid storing card details. Minimize analytics identifiers, limit retention and restrict audit access.
- Run reviewed migrations on isolated branches first. Seed fictional products only. Test constraints, concurrency, restores and backward compatibility before production rollout.

## Phase 2A migration map

Preserve text IDs as keys. Collection has many Fragrances. Enforce unique ASCII slugs and keep accented names as Unicode. Variant references Fragrance with unique SKU and unique (productId, sizeMl), integer price cents and USD currency. FragranceNote joins through ProductNote keyed by (productId, layer, rank) with noteId foreign key and optional primary rank. Keep each editorial axis in 1–5. Join bottle and packaging one-to-one. ProductAsset has nullable media fields until generated. Resolve collection through product and reject conflicting imports. Load inside one transaction after validation, compare counts and SKU prices on readback. No database connection, migration, inventory or credentials are introduced.
