# G-Bevs staging deployment

The application root is this repository root. Use Node 24 and `npm ci`, then `npm run typecheck`, `npm test`, and `npm run build`.

Approved Git repository: https://github.com/GulbaharTobaccoInternational/g-bevs

Vercel team: `gulbahar-tobacco-internationals-projects`; project: `g-bevs`.
The production branch is `main`. Keep future pushes connected to this same project.

Website: https://g-bevs.vercel.app/

CMS: https://g-bevs.vercel.app/admin

The first production deployment was built from `7d9740c28e27ea93552bcce4031426b4b3485928`. Its online access/API checks passed for all three languages and all 147 bundled media/font files. The actual browser edit, private preview, Save Draft and Publish flow was verified against the persistent database.

## Shared internal preview access

Set the following server environment variables in both Production and Preview:

- `STAGING_SHARED_ACCESS=true`
- `SITE_ACCESS_PIN` containing the privately supplied presentation code
- `SITE_ACCESS_SECRET` containing a random secret of at least 32 characters
- `DATABASE_URL` pointing to the persistent managed PostgreSQL database

Never prefix these variables with `NEXT_PUBLIC_` or commit their values. The PIN is verified on the server. The signed, HTTP-only access cookie lasts seven days, covers the website and CMS, and is invalidated by rotating the PIN or signing secret. Incorrect attempts are limited per connecting IP using PostgreSQL. Protected responses are private and not cached publicly.

The PIN session uses a restricted publisher account. The visual editor publishes one displayed text field and its typography for the selected language, including shared navigation and footer text. It records a revision and audit entry. Unrelated drafts stay private, and a conflicting draft on the selected field blocks the update. User management, media, links and layout are outside the visual editor. The original account login implementation remains available. Setting `STAGING_SHARED_ACCESS=false` and redeploying restores it. Do this only when intentionally ending internal presentation mode, because it also removes the public website PIN gate.

## Persistent content and uploads

The Neon resource `g-bevs-cms` uses the Free plan and is connected to this Vercel project. Production and Preview currently share the staging database. CMS edits made on either environment therefore affect the same staging content.

Existing English, Dari and Pashto drafts, publications, revisions, field provenance and users are migrated privately from local PGlite. The migration refuses to overwrite a destination containing CMS documents or users. It takes a local filesystem backup and snapshot, copies records in a transaction, and verifies checksums before committing. Run it only once against an empty destination, with the local server stopped:

```sh
node --import tsx scripts/migrate-to-postgres.ts /absolute/path/to/private-neon.env
```

The private file must contain `DATABASE_URL_UNPOOLED`. Backups, credentials and the migration report remain under ignored `.data/deployment/`; they are never included in Git or deployment files. Original local content remains available in `.data/postgres`.

New CMS image and font upload bytes are stored atomically in PostgreSQL (`media_files`) with their media metadata. Legacy local upload files are preserved and included by the migration. Published `/media/` references stay unchanged. Approved bundled artwork and fonts stay in `public/` without recompression. Vercel fails closed if a persistent database connection is missing.

## Verification and continuation

`scripts/staging-http-smoke.mjs` tests the PIN gate, wrong code rejection, secure session attributes, CMS access without a second login, scoped permissions, origin validation, all locales and byte-for-byte public assets. Run with the PIN supplied privately:

```sh
node --env-file=.env.local scripts/staging-http-smoke.mjs
# For the deployed site, also set SMOKE_ORIGIN to its HTTPS origin.
```

Browser verification must additionally cover actual edit/preview/save/publish, restoration of test copy, refreshed content, desktop/mobile layouts and language switching. Local screenshots are in `docs/deployment-qa/` and are excluded from Git. Complete live verification before reporting deployment success. Preserve the PDF-matched Milano artwork and layout; the header language selector is gold and segmented.

The local LaunchAgent `com.gbevs.website.local` keeps port 3000 available. Do not open the same PGlite database from two processes. Production hosting uses managed PostgreSQL instead of the filesystem database.

For the December two-brand release and its one-time content update, see [Chillup release notes](CHILLUP.md).
