# G-Bevs website and visual editor

The public website presents [Sippy](https://www.g-bevs.com/en/sippy-home-english), [Milano](https://www.g-bevs.com/en/milano) and [Chillup](https://www.g-bevs.com/en/chillup) in English, Dari and Pashto. Two password-protected team roles use the [pencil editor and GTI review workflow](docs/CONTENT-STUDIO.md). Follow the [release gate](docs/DEPLOYMENT.md) before any push or promotion.

Use Node 24 and the existing GitHub `main` → Vercel `g-bevs` workflow. See [deployment instructions](docs/DEPLOYMENT.md), [Chillup reconstruction and review notes](docs/CHILLUP.md) and [Milano QA](docs/milano-2026/validation.md).

## Earlier project history


Latest correction pass: [Changes 3 — centered layout and visual corrections](docs/changes-3/validation.md). The original Framer reference uses a 1200px canvas; the entire site now follows that centered maximum width, with responsive layouts below it, corrected RTL feature banners and footers, and 405 production screenshot checks. [Page/PDF checklist](docs/changes-3/checklist.md).

The continued Next.js Sippy reconstruction now includes a group landing page, Sippy, Chillup and Milano pages, 11 product pages, and a persistent multilingual CMS. The original Sippy composition and independent droplet interactions are retained.

## Open the local review

- Website: <http://127.0.0.1:3000>
- CMS: <http://127.0.0.1:3000/admin>
- GTI review at <http://127.0.0.1:3000/superadmin> after setup and rebuilding this branch.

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

For a new local checkout, follow [migration and GTI setup](docs/DEPLOYMENT.md). Keep the server stopped for embedded database commands.

## Verify and run the production build locally

```sh
npm run typecheck
npm test
npm run build
npm start
```

Stop `npm run dev` before `npm start`; both use port 3000 and the same local database. `npm test` uses a separate temporary database, never the review database. See the deployment guide for isolated browser checks.

## Content and language status

English seed content comes from the supplied assets and Framer reference. Placeholder Latin text and the sample telephone number are excluded. Dari (`fa-AF`) and Pashto (`ps-AF`) are populated from the company PDF/PowerPoint and AI translation drafts. All 84 CMS editions have their applicable fields populated; the 60 editions for existing public pages and shared content are published locally. Drafts, RTL previews, font coverage checks and publishing controls remain independent. AI-created/corrected wording is labelled in the CMS for native-language review. See [translation sources and review notes](docs/TRANSLATION-AUDIT.md) and [current visual/functional QA](docs/changes-3/validation.md).

Contact, FAQ, terms, careers, offices, regulations, certifications and permissions are unpublished editable templates awaiting approved business content. Existing products have complete creative copy and artwork; AI-created wording is labelled for editorial review.

## Documentation

- [Editor guide](docs/CONTENT-STUDIO.md): edit website text, preview typography and submit batches for approval.
- [Deployment and GTI setup](docs/DEPLOYMENT.md) covers release safeguards and password preparation.
- [Approval release QA](docs/APPROVAL-QA.md) covers the password-only staging checks and the earlier release. [Earlier CMS QA](docs/CMS-QA.md) is historical.
- [Reconstruction map](docs/RECONSTRUCTION.md): editable artwork, exact residual limitations and asset provenance.
- [Progress and original audit](docs/IMPLEMENTATION-PROGRESS.md).
- [Original homepage README](docs/ORIGINAL-README.md) and existing `docs/EDGE-DROPLET-QA.md`: historical baseline, not current CMS behavior.
