# VANTÈRE development roadmap

Numbers under dependencies refer to phases. Releases require acceptance of every preceding phase.

## MILESTONE 1 — FOUNDATION AND VISUAL IDENTITY

### Phase 0 — Project Initialization and Architecture

- **Status** Completed
- **Scope and features** Repository, development environment, architecture, documentation, testing infrastructure, Coming Soon page and production deployment.
- **Objective** Publish a verifiable starting point
- **Dependencies** GitHub and Vercel Hobby
- **Technical requirements** Strict Next.js and a frozen lockfile
- **Deliverables** Launch page and engineering guides
- **Acceptance** Public main SHA matches deployment
- **Tests** Unit, browser, axe and live HTTP

### Phase 1 — Brand Identity and Design System

- **Status** Completed
- **Scope and features** Original logo, typography, design tokens, reusable UI components, responsive conventions, navigation and brand guidelines.
- **Objective** Establish a recognizable identity
- **Dependencies** 0
- **Technical requirements** Accessible tokens and typed component props
- **Deliverables** Brand guide and component library
- **Acceptance** All control states work at mobile widths
- **Tests** Contrast, keyboard, visual regression

### Phase 2 — Product Identity and Asset Creation

- **Status** Completed
- Phase 2.1 — Fragrance Collection Architecture · Complete
- Phase 2.2 — Product Information and Structured Catalog · Complete
- Phase 2.3 — Master Bottle Design and Packaging Architecture · Complete
- Phase 2.4 — Les Ombres Product Photography · Complete
- Phase 2.5 — La Lumière Product Photography · Complete
- Phase 2.6 — Les Éléments Product Photography · Complete
- Phase 2.7 — Les Passions Product Photography · Complete
- Phase 2.8 — Cinematic Campaigns and Homepage Assets · Complete
- Phase 2.9 — Asset Optimization and Final Verification · Complete
- **Scope and features** Twelve original fragrances, product descriptions, fragrance notes, bottle concepts, original packaging, product photography and visual assets.
- **Objective** Define the first collection
- **Dependencies** 1
- **Technical requirements** Stable product identifiers and licensed optimized media
- **Deliverables** 12 complete product dossiers
- **Acceptance** Each note pyramid matches copy and assets
- **Tests** Asset dimensions, spelling and rights review

### Phase 3 — Cinematic Homepage

- **Status** In progress
- **3.1** Storefront foundation · Completed in the development studio
- **3.2** Cinematic opening and NOCTIS hero · Completed in the development studio, owner selection pending
- **3.3** Interactive anatomy and craftsmanship · Completed in the development studio
- **3.4** Immersive collection environments · Completed in the development studio
- **3.5** The Twelve Signatures · Completed in the development studio
- **3.6** The Ingredients · Available in the development studio
- **3.7** The Gift, Collection Finale and Maison · Available in the development studio
- **3.8** Cinematic motion and interactive transitions · Implemented privately; five-run Lighthouse gate met (median Performance 95, LCP 2,168 ms, TBT 112 ms, CLS 0); GitHub Quality passed on the recovery commit
- **3.9** Final cinematic homepage verification · Engineering evidence in the [Phase 3.9 review](docs/storefront/PHASE_3_9_REVIEW.md); physical devices, assistive technology and creative approval remain owner review items
- **Scope and features** Premium editorial homepage, interactive storytelling, responsive navigation, featured collections and brand presentation.
- **Objective** Introduce the collection through storytelling
- **Dependencies** 1–2
- **Technical requirements** Server-rendered sections and responsive images
- **Deliverables** Homepage and navigation
- **Acceptance** Featured items remain readable without animation
- **Tests** Focus order, breakpoints and LCP

### Phase 4 — Advanced 3D and Motion Experience

| Phase | Name             | Status and scope                                                                                                                                                                                                             |
| ----- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1   | The Architecture | Implemented in the private lab. Original NOCTIS model, three glass studies, three light sets, keyboard and touch inspection, opt-in renderer and photographic fallback. See [Phase 4.1 review](docs/3d/PHASE_4_1_REVIEW.md). |
| 4.2   | The Experience   | Implemented for private review. Advanced inspection, reversible anatomy, camera studies and opt-in GSAP ScrollTrigger integration. See [Phase 4.2 review](docs/3d/PHASE_4_2_REVIEW.md).                                      |
| 4.3   | The Universe     | Implemented for private review. Twelve fragrance models, four collection environments, three NOCTIS ingredient layers and mechanical gift presentation. See the [Phase 4.3 review](docs/3d/PHASE_4_3_REVIEW.md).             |
| 4.4   | The Refinement   | Implemented for engineering and owner review. Adaptive rendering, page lifecycle, optimized scenes and production isolation. See the [Phase 4.4 review](docs/3d/PHASE_4_4_REVIEW.md).                                        |

## MILESTONE 2 — E-COMMERCE AND BACKEND

### Phase 5 — Database and Backend Architecture

- **Status** Implemented. See the [backend architecture and environment gates](docs/backend/PHASE_5_ARCHITECTURE.md).
- **Scope and features** Neon PostgreSQL, Prisma, database models, relationships, migrations, seed data, APIs, validation and business services.
- **Objective** Create durable domain storage
- **Dependencies** 0, 2
- **Technical requirements** Isolated Neon branches and Prisma migrations
- **Deliverables** Schema, seed and service contracts
- **Acceptance** Clean environment migrates and seeds reproducibly
- **Tests** Foreign keys, rollback rehearsal and service integration
- **Performance verification** [Gallery streaming and freshness](docs/backend/PHASE_5_ARCHITECTURE.md#gallery-streaming-and-freshness). The [protected hosted mobile gate](docs/backend/PHASE_5_ARCHITECTURE.md#protected-storefront-delivery) is evaluated separately.

### Phase 6 — Product Catalog and Discovery

- **Status** Planned
- **Scope and features** Shop, collections, product pages, advanced filtering, product search, sorting, fragrance information and comparison.
- **Objective** Make scents discoverable
- **Dependencies** 2, 5
- **Technical requirements** Indexed queries and URL state
- **Deliverables** Catalog, comparison and detail views
- **Acceptance** Shared filters reproduce results
- **Tests** Empty queries, pagination and invalid filters

### Phase 7 — Shopping Cart and Wishlist

- **Status** Planned
- **Scope and features** Persistent carts, product variants, quantity management, wishlist, discount validation and inventory availability.
- **Objective** Preserve shopping intent
- **Dependencies** 5–6
- **Technical requirements** Server totals and guest persistence
- **Deliverables** Basket and saved products
- **Acceptance** Refresh preserves quantities and invalid stock is rejected
- **Tests** Concurrency, tampering and discount limits

### Phase 8 — Authentication and Customer Accounts

- **Status** Planned
- **Scope and features** Google authentication, email authentication, verification, password recovery, customer profiles, address management and permissions.
- **Objective** Protect personal information
- **Dependencies** 5, 7
- **Technical requirements** Auth.js, session checks and verified email
- **Deliverables** Account center and sign-in flows
- **Acceptance** Customers can access only their records
- **Tests** Expired tokens, recovery, guest merge and cross-account denial

### Phase 9 — Checkout, Payments and Orders

- **Status** Planned
- **Scope and features** Stripe sandbox, checkout, stock reservations, payment confirmation, order processing, shipping simulation, invoices and order tracking.
- **Objective** Complete simulated purchases
- **Dependencies** 7–8
- **Technical requirements** Transactional reservations and signed test events
- **Deliverables** Sandbox checkout, receipts and tracking
- **Acceptance** One paid event produces one order
- **Tests** Retries, declines, reservation expiry and invoice totals

## RELEASE V1.0 — COMMERCIAL STOREFRONT

## MILESTONE 3 — BUSINESS MANAGEMENT SYSTEM

### Phase 10 — Admin Dashboard and Access Control

- **Status** Planned
- **Scope and features** Administration interface, staff roles, permissions, dashboard overview, protected routes and audit logging.
- **Objective** Control staff operations
- **Dependencies** 8–9
- **Technical requirements** Server permission matrix and immutable audit entries
- **Deliverables** Staff console
- **Acceptance** Each privileged action checks a grant
- **Tests** Direct URL and API denial for every role

### Phase 11 — Product and Inventory Management

- **Status** Planned
- **Scope and features** Product CRUD, product variants, image uploads, stock management, inventory history, low-stock alerts and CSV operations.
- **Objective** Keep listings and stock accurate
- **Dependencies** 10
- **Technical requirements** Validated Cloudinary uploads and stock ledger
- **Deliverables** Catalog editor and inventory tools
- **Acceptance** Stock balances reconcile with adjustments
- **Tests** CSV injection, bad uploads and simultaneous writes

### Phase 12 — Order and Customer Management

- **Status** Planned
- **Scope and features** Order fulfillment, customer CRM, customer segmentation, refunds, review moderation, discounts and promotional campaigns.
- **Objective** Support customers after purchase
- **Dependencies** 9–11
- **Technical requirements** Auditable state transitions and sandbox refunds
- **Deliverables** Operations workspace
- **Acceptance** Refunds never exceed payment
- **Tests** Partial refunds, role boundaries and promotion dates

### Phase 13 — Business Intelligence and Reporting

- **Status** Planned
- **Scope and features** Revenue analytics, interactive charts, business KPIs, sales reports, customer analytics and PDF, Excel and CSV exports.
- **Objective** Explain commercial performance
- **Dependencies** 12
- **Technical requirements** Indexed aggregates with explicit currency and timezone
- **Deliverables** Reporting dashboard and downloads
- **Acceptance** Export totals reconcile with seeded orders
- **Tests** Date boundaries, file safety and reconciliation

### Phase 14 — Content Management System

- **Status** Planned
- **Scope and features** Editable homepage, promotional content, journal articles, featured collections, SEO metadata and store configuration.
- **Objective** Enable editorial publishing
- **Dependencies** 10–11
- **Technical requirements** Versioned drafts, sanitized content and cache invalidation
- **Deliverables** Editor and publish workflow
- **Acceptance** Unpublished content stays private
- **Tests** Preview access, restore and SEO validation

## RELEASE V2.0 — BUSINESS MANAGEMENT PLATFORM

## MILESTONE 4 — ADVANCED FEATURES AND INTELLIGENCE

### Phase 15 — Intelligent Fragrance Discovery

- **Status** Planned
- **Scope and features** Interactive fragrance quiz, weighted recommendation algorithm, personalized preferences, fragrance profiles and optional AI concierge.
- **Objective** Match tastes to scents
- **Dependencies** 6, 8
- **Technical requirements** Explainable scoring and consent for optional AI
- **Deliverables** Quiz and ranked results
- **Acceptance** Recommendations include reasons and work offline from AI
- **Tests** Ties, missing answers, privacy and provider outage

### Phase 16 — Interactive Gift Customization

- **Status** Planned
- **Scope and features** Personalized gift boxes, product selection, packaging customization, engraving previews, live visual configuration and dynamic pricing.
- **Objective** Personalize gifts safely
- **Dependencies** 7, 9, 11
- **Technical requirements** Validated engraving and server price calculation
- **Deliverables** Gift configurator
- **Acceptance** Preview matches line item and total
- **Tests** Unicode, price manipulation and stock changes

### Phase 17 — Business Automation and Internationalization

- **Status** Planned
- **Scope and features** Automated notifications, transactional emails, scheduled tasks, abandoned cart reminders, English, Kurdish Sorani, Arabic, French, RTL support and localized content.
- **Objective** Reach customers across languages
- **Dependencies** 8–9, 14
- **Technical requirements** Durable job keys, Resend and locale routing
- **Deliverables** Localized journeys and job handlers
- **Acceptance** Retries avoid duplicate mail and RTL ordering is correct
- **Tests** Opt-outs, retry simulation and all four locales

## RELEASE V3.0 — ADVANCED COMMERCE EXPERIENCE

## MILESTONE 5 — PRODUCTION QUALITY AND PORTFOLIO RELEASE

### Phase 18 — Security, Testing and Optimization

- **Status** Planned
- **Scope and features** Comprehensive automated tests, security review, performance, accessibility, SEO, database optimization, browser compatibility and final regression testing.
- **Objective** Validate the complete platform
- **Dependencies** 0–17
- **Technical requirements** Staging parity and documented budgets
- **Deliverables** Audit and regression evidence
- **Acceptance** Critical defects resolved and thresholds reviewed
- **Tests** Load, accessibility, authorization and browser matrix

### Phase 19 — Public Demo and Portfolio Integration

- **Status** Planned
- **Scope and features** Isolated demonstration environments, sample business data, safe administrator demonstrations, automatic demo resets, professional screenshots, promotional video, case study, documentation and portfolio integration.
- **Objective** Demonstrate safely to visitors
- **Dependencies** 18
- **Technical requirements** Separate data store, restricted accounts and reset schedule
- **Deliverables** Live demo, video and portfolio case study
- **Acceptance** Demo cannot affect production data or payments
- **Tests** Tenant isolation, reset and public walkthrough

## RELEASE V4.0 — FINAL PORTFOLIO EDITION
