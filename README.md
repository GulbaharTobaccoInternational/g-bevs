# G-Bevs website and Content Studio

The continued Next.js Sippy reconstruction now includes a group landing page, Sippy, Chillup and Milano pages, 11 product pages, and a persistent multilingual CMS. The original Sippy composition and independent droplet interactions are retained.

## Open the local review

- Website: <http://127.0.0.1:3000>
- CMS: <http://127.0.0.1:3000/admin>
- Local review credentials: `.data/LOCAL-ACCESS.txt` (private, ignored by Git).

The application is in this `sippy-homepage` directory. The original at `/Users/marketing/Downloads/Gulbahar VR website/sippy-homepage` was copied intact and remains untouched. Git checkpoint `ac2cb63` preserves the starting application; development continues on branch `development`.

## Install and run

Use Node.js 22.9+ (verified with Node 24.19) and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open the URLs above. Content initializes once, then persists in `.data/postgres`; it is never reseeded over existing edits. The default local database is PGlite, an embedded PostgreSQL engine. Only one running application process may open that directory. Stop the server before bootstrap, backup, or maintenance commands.

For a **new checkout with no administrator**, stop the server and run one of:

```sh
npm run cms:local  # generates private local-review credentials
npm run cms:admin  # asks for your administrator email and password
```

The second command also accepts `ADMIN_EMAIL` and `ADMIN_PASSWORD` from a secure environment. Interactive password input is visible in the terminal. Both commands refuse to create a second first administrator; additional accounts are managed in the CMS. `.env.local` is loaded by the setup scripts. Never commit `.data` or credentials.

## Verify and run the production build locally

```sh
npm run typecheck
npm test
npm run build
npm start
```

Stop `npm run dev` before `npm start`; both use port 3000 and the same local database. `npm test` uses a separate temporary database, never the review database. The local HTTP smoke check requires a running application and the generated local review account:

```sh
node scripts/http-smoke.mjs --record
# Stop, rebuild, and restart the application.
node scripts/http-smoke.mjs --compare
```

## Content and language status

English seed content comes from the supplied assets and Framer reference. Placeholder Latin text and the sample telephone number are excluded. Dari (`fa-AF`) and Pashto (`ps-AF`) have independent drafts, RTL previews, font coverage checks and publishing controls. **Approved translations were not supplied and have not been invented.** Unpublished language URLs show a clear English fallback and are excluded from search indexing.

Contact, FAQ, terms, careers, offices, regulations, certifications and permissions are unpublished editable templates awaiting approved business content. Sparse product pages contain only verified product names/artwork where the reference provided no approved description.

## Documentation

- [Editor guide](docs/CONTENT-STUDIO.md): edit, translate, preview, upload, publish and restore.
- [Architecture and deployment](docs/ARCHITECTURE.md): schema, security, storage, backup and production configuration.
- [Current QA](docs/CMS-QA.md): executed checks and practical limits.
- [Reconstruction map](docs/RECONSTRUCTION.md): editable artwork, exact residual limitations and asset provenance.
- [Progress and original audit](docs/IMPLEMENTATION-PROGRESS.md).
- [Original homepage README](docs/ORIGINAL-README.md) and existing `docs/EDGE-DROPLET-QA.md`: historical baseline, not current CMS behavior.

No public deployment has been performed.
