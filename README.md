# G-Bevs website and visual editor

The internal staging website presents [Sippy](https://g-bevs.vercel.app/en/sippy-home-english), [Milano](https://g-bevs.vercel.app/en/milano) and [Chillup](https://g-bevs.vercel.app/en/chillup) in English, Dari and Pashto. The site PIN also opens the [editor](https://g-bevs.vercel.app/admin). Choose a brand and language. Follow website links to the page, click the pencil beside the text and use **Update** to publish that field. **Cancel** discards the preview. Optional typography controls are inside the dialog.

Use Node 24 and the existing GitHub `main` → Vercel `g-bevs` workflow. See [deployment instructions](docs/DEPLOYMENT.md), [Chillup reconstruction and review notes](docs/CHILLUP.md) and [Milano QA](docs/milano-2026/validation.md).

## Earlier project history


Latest correction pass: [Changes 3 — centered layout and visual corrections](docs/changes-3/validation.md). The original Framer reference uses a 1200px canvas; the entire site now follows that centered maximum width, with responsive layouts below it, corrected RTL feature banners and footers, and 405 production screenshot checks. [Page/PDF checklist](docs/changes-3/checklist.md).

The continued Next.js Sippy reconstruction now includes a group landing page, Sippy, Chillup and Milano pages, 11 product pages, and a persistent multilingual CMS. The original Sippy composition and independent droplet interactions are retained.

## Open the local review

- Website: <http://127.0.0.1:3000>
- CMS: <http://127.0.0.1:3000/admin>
- Current internal access: the shared PIN configured privately in `.env.local`. No second CMS login is required while `STAGING_SHARED_ACCESS=true`.
- Preserved legacy account credentials: `.data/LOCAL-ACCESS.txt` (private, ignored by Git).

The local production server runs as the macOS user service `com.gbevs.website.local`. It starts when you log in and restarts if the server process exits. Terminal can be closed. The localhost address is available on this Mac while it is awake and you are logged in.

In the parent `G-Bevs Website` folder, double-click **Start G-Bevs Website.command** to enable the service and wait for the website to respond. Double-click **Stop G-Bevs Website.command** to stop it and disable automatic startup until Start is run again. Stop the service before development, rebuilding, or database maintenance so only one process opens the local CMS database. These launchers use the existing production build.

The service configuration is in `~/Library/LaunchAgents/com.gbevs.website.local.plist`, with the current project and Node paths. Server logs and the original foreground launcher backup are in `.data/local-server/`, which is excluded from Git and deployment. If **ERR_CONNECTION_REFUSED** appears, run Start and check those logs if it reports a startup error.

The application is in this `sippy-homepage` directory. The original at `/Users/marketing/Downloads/Gulbahar VR website/sippy-homepage` was copied intact and remains untouched. Git checkpoint `ac2cb63` preserves the starting application; development continues on branch `main`; the earlier `development` branch is preserved locally.

## Install and run

Use Node.js 24 (verified with Node 24.19) and npm.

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

The second command also accepts `ADMIN_EMAIL` and `ADMIN_PASSWORD` from a secure environment. Interactive password input is visible in the terminal. Both commands refuse to create a second first administrator; account management is separate from the on-page editor. `.env.local` is loaded by the setup scripts. Never commit `.data` or credentials.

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

English seed content comes from the supplied assets and Framer reference. Placeholder Latin text and the sample telephone number are excluded. Dari (`fa-AF`) and Pashto (`ps-AF`) are populated from the company PDF/PowerPoint and AI translation drafts. All 84 CMS editions have their applicable fields populated; the 60 editions for existing public pages and shared content are published locally. Drafts, RTL previews, font coverage checks and publishing controls remain independent. AI-created/corrected wording is labelled in the CMS for native-language review. See [translation sources and review notes](docs/TRANSLATION-AUDIT.md) and [current visual/functional QA](docs/changes-3/validation.md).

Contact, FAQ, terms, careers, offices, regulations, certifications and permissions are unpublished editable templates awaiting approved business content. Existing products have complete creative copy and artwork; AI-created wording is labelled for editorial review.

## Documentation

- [Editor guide](docs/CONTENT-STUDIO.md): edit website text, preview typography and publish individual changes.
- [Architecture and deployment](docs/ARCHITECTURE.md): schema, security, storage, backup and production configuration.
- [Current QA](docs/CMS-QA.md): executed checks and practical limits.
- [Reconstruction map](docs/RECONSTRUCTION.md): editable artwork, exact residual limitations and asset provenance.
- [Progress and original audit](docs/IMPLEMENTATION-PROGRESS.md).
- [Original homepage README](docs/ORIGINAL-README.md) and existing `docs/EDGE-DROPLET-QA.md`: historical baseline, not current CMS behavior.

No public deployment has been performed.
