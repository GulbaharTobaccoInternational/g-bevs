# CMS expansion — 15 October 2026

## Safe continuation
The original app was found at `/Users/marketing/Downloads/Gulbahar VR website/sippy-homepage`. Its parent Git repository ignores it and has extensive unrelated changes. An exact working copy (excluding generated output/dependencies) was retained in this workspace at `sippy-homepage`, with checkpoint `ac2cb63`. The original and parent repository are unchanged. Existing dependencies were copied, then additions installed normally.

## Audit and gaps
The baseline serves HTTP 200. Browser verified existing hero, all nine products, mobile menu, and real-text Sippy content. Previous QA is historical; current measurements will be recorded separately. Existing positioning and independent droplet implementations are preserved.

Missing at baseline: database, authentication, every CMS module, localized content workflow, local brand/product pages, publishing, revisions, uploads, font controls and SEO localization.

Live reference checked in the browser (web text reader cannot access it). Main page: diagonal Sippy orchard / green Chillup / black-gold Milano panels. Milano: Own the Energy, Classic Energy, Two Sides of Energy, Energy in Motion. Chillup: Live Chill Live Loud, One Flavour Pure Chill, The Chill Up Moment, Burst of Citrus. Most copy in those two pages is image-embedded. Product detail pages use floating packs/fruit, repeated flavour words, next/previous controls and benefit copy. Their Lorem Ipsum is excluded, not treated as company content. Sample phone is unapproved and will not be published.

## Reconstruction approach
Use original isolated packshots with CSS light beams, glow, gradients and animated decorative layers. Marketing headings/body become structured HTML. This preserves brand palette and layout hierarchy but is not a pixel-identical recreation of the photographic backgrounds. Chillup lifestyle card images contain embedded captions: the photo-only region is clipped above the captions; separate HTML renders editable captions. Product packaging and logo lettering remain flattened source artwork and are explicitly not text-editable. Green Milano can visible in the reference has no isolated supplied source; record as missing rather than recoloring the black product.

## Architecture decision
PostgreSQL schema and SQL data layer; PGlite (real PostgreSQL engine) offers persistent local operation without Docker or a separate database service. Standard PostgreSQL via DATABASE_URL supports later multi-process deployment. Single-process PGlite mode is local development only. Shared draft/published content model with immutable revisions, optimistic concurrency, server permission checks, and transactional publishing.

## Validation
Implemented all core CMS modules, local brand/product routes, content-driven Sippy copy/artwork, independent English/Dari/Pashto workflow, auth/roles, uploads/fonts, private device previews, transaction-based publishing, version conflicts and rollback. The full result is documented in CONTENT-STUDIO.md and ARCHITECTURE.md.

Final integration suite: 11 passing tests. TypeScript and production builds pass. Local HTTP checks cover 21 routes and verify all 84 draft records/publication pointers survive restart. Browser measurements cover five page types at all eight required sizes; Sippy menu overflow and preview hydration issues found during QA were fixed. Public English seed is restored after publication/rollback QA. Test-only Pashto wording was not saved.

Remaining external inputs and visual differences are explicitly recorded in CMS-QA.md and RECONSTRUCTION.md. No claim of pixel-perfect parity, approved translations, externally verified PostgreSQL deployment or public production launch.
