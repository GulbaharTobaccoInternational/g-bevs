# Architecture, operations and production preparation

> Historical architecture notes. For the current approval release use [the deployment guide](DEPLOYMENT.md) and [the editor guide](CONTENT-STUDIO.md).

## Runtime and content

Next.js 16.3.8 App Router / React / TypeScript. `src/components/sippy` retains the existing Sippy design, centered content system, full-width decorative system and per-droplet state. `src/components/site` renders typed content for the landing, brands, products and shared chrome. `src/components/cms` implements the authenticated editor and isolated iframe preview. The preview waits for iframe hydration before mounting its React portal.

`src/lib/cms/model.ts` defines strict Zod schemas for sections, media slots, typography and localized content. Drafts and immutable revisions store structured JSONB. `db/001_initial.sql` defines users, roles/brand scopes, sessions, login attempts, documents, drafts, revisions, publication pointers, media, activity and migration version. Sections/translations/fonts are represented by typed content and media metadata rather than duplicating presentation data into separate tables.

`db.ts` exposes a typed parameterized SQL interface and transactions. Without DATABASE_URL it opens persistent PGlite. With DATABASE_URL it uses a PostgreSQL connection pool. The initial migration is idempotent; add ordered migration files and version checks before future schema changes. Seeding is transaction-locked and only runs on an empty document table. Existing data is never replaced by rebuilding or changing seed code.

Public routes use published revisions only. A page draft cannot leak through shared brand/navigation fallback. Public language fallback uses the English publication; unpublished fallback editions are noindex. Canonical, hreflang and sitemap use publication state. Legacy Framer-style brand/product/language paths redirect locally. Unpublished business templates return 404.

Publishing validates schemas, translated field completion, referenced media and font language coverage, then atomically inserts a revision, changes the publication pointer, advances the draft version and records activity. Optimistic versions reject concurrent stale saves. Restore creates another draft; it does not automatically publish. New English structure is added to translation drafts without overwriting translated text or published editions.

## Authentication and security

Passwords use random-salt scrypt hashes. Sessions use random 256-bit tokens, hashed in the database, eight-hour expiry, HttpOnly/SameSite=Strict cookies and Secure on HTTPS. Login throttling is persistent. Every mutation checks same-origin and server authentication; content operations also check role and brand scope. SQL values are parameterized. React escapes editorial text; arbitrary HTML is not accepted. Link schemes, asset paths, font identifiers and numerical settings are validated.

Uploads are streamed with a body-size limit, decoded by Sharp/fontkit, saved under UUID filenames, and exposed with the correct MIME type and nosniff. New SVG and animated image uploads are rejected. Uploaded media is anonymous-readable only when referenced by published content; authenticated staff can preview drafts. Original public supplied assets are intentionally public. CSP restricts framing/objects/base URI; no third-party embedded code is accepted by the CMS.

This is password authentication without SSO, MFA, email invitations or self-service password recovery. Administrators manage users and passwords. For external production, integrate organization identity/recovery and perimeter rate limiting as required. Security tests are not a penetration audit.

## Local backup and recovery

Stop the local server before copying `.data/postgres`. Back up that directory together with `.data/uploads` to preserve content, users, revision history and media. A PGlite backup is not a PostgreSQL server data directory: do not point a normal PostgreSQL service at it. Restore a matched backup to the same paths while the app is stopped. Keep `.data/LOCAL-ACCESS.txt` private and outside source control.

Uploaded derivatives are persistent filesystem objects. The library's remove operation removes only an unused metadata entry and retains bytes; historical use is protected. Original supplied assets and reconstruction PNG masters remain in their source locations. Re-encoded uploads do not retain a separate lossless master.

## Later deployment (not performed)

1. Provision a maintained PostgreSQL server and a database/user with migration privileges. Set `DATABASE_URL` through the hosting secret manager. The ordinary PostgreSQL adapter is implemented but was not exercised against an external server in this environment.
2. Set `CMS_ORIGIN` and `SITE_URL` to the exact HTTPS production origin. Use a TLS reverse proxy and trusted host routing. Set `CMS_UPLOAD_DIR` to durable shared storage accessible to every application instance. Ephemeral serverless filesystems are unsuitable. Use an object-store adapter if the chosen platform requires it.
3. Back up existing review data before migration. A fresh PostgreSQL database will receive the verified seed, not the locally authored review history. Export/import review tables and uploads in a controlled migration if those edits must be retained.
4. Install with `npm ci`, build, and run `npm start`, using the standard Node.js server. If you later enable Next standalone output, package its server with `public`, `.next/static`, `db` and runtime dependencies, and explicitly configure persistent data paths. Do not copy `.data`, `.env.local` or local credentials into a public artifact. Build tracing explicitly excludes them; this was checked.
5. Bootstrap a new production administrator through `npm run cms:admin` in the target environment. Do not reuse the generated local review account. Set up database/upload backups and test restoration, health checks, access logs and operational monitoring.
6. Obtain approved translations, legal/contact details, claims and missing artwork described in RECONSTRUCTION.md. Run staging browser checks, accessibility review, performance measurements and security review before making the site public.

Local PGlite is single-process only. Multi-instance production must use PostgreSQL and shared media storage. No public hosting, domain, external database, email delivery or object-store credentials were configured here.
