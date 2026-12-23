# G-Bevs approval release

Repository [GulbaharTobaccoInternational/g-bevs](https://github.com/GulbaharTobaccoInternational/g-bevs), Vercel project `g-bevs`, production branch `main`, Neon database `g-bevs-cms`. The previous deployment uses shared access. This branch retires that route and rejects legacy cookies.

**Production gate** — Keep the public release in place until GTI has verified its access and explicitly approved the staging results. Do not promote the staging project to production. Do not send credentials or invitations automatically.

## Protected staging

The branch `feature/gti-approvals` disables automatic Vercel Git deployment via `vercel.json` because the original project's Preview environment inherits production variables. Push only the feature ref and deploy its reviewed commit explicitly to the separate protected `g-bevs-approvals-staging` project as Preview. Keep Vercel Authentication enabled. Never attach a live domain.

Preview requires its own `GBEVS_STAGING_DATABASE_URL` using the dedicated `gbevs_preview` role, `gbevs_stage` database and verified TLS, plus a unique `CMS_MFA_KEY`. Both are Preview-only secrets. Email is disabled there. Apply migration 008 on the isolated target before using the editor. The temporary editor has an access deadline independent of invitation and session expiry. Use separate browser profiles for the two roles. Each browser must first pass Vercel Authentication.

## Prepare safely

1. Use Node 24 and a clean checkout. Run `npm ci`, `npm run typecheck`, `npm test` and `npm run build`. Keep the current release and its commit available. Keep any embedded PGlite server stopped while backing up, migrating or enrolling accounts on that same data directory.
2. Separate Preview from Production using an independent database and keys. Disable external mail in test environments. For production, coordinate a content freeze and take a fresh full backup with the direct PostgreSQL connection. Use a private directory and restrictive permissions. Store encrypted off-host copies and test a restore on an isolated database. Preserve uploads and local data separately. Never place backups in the repository or in public assets.
3. Configure server-only secrets in a trusted terminal and the matching environment. `DATABASE_URL` selects the persistent PostgreSQL database. Without it, local commands use embedded storage under `.data/postgres`. Verify the target database before each command. `CMS_ORIGIN` and `SITE_URL` must equal the canonical HTTPS origin including the correct www choice and no trailing slash. Redirect aliases to it. Use a trusted edge that overwrites forwarded client IPs. Use HTTPS. Never use a `NEXT_PUBLIC_` prefix.
4. Generate a unique `CMS_MFA_KEY` of 32 cryptographically random bytes encoded as 64 hexadecimal characters with a secret manager. Save it separately from the database with restricted recovery access. The same key is needed to verify GTI logins after restarts. Changing it without re-enrollment locks reviewers out. Omit old PIN variables from the new release.
5. Test the following on a restore first. Use a protected, operator-only instance of the candidate build for the real GTI check. Keep the public version in place. Apply the additive migration only after the backup and restore check. It adds private account workspaces, immutable submissions and decision records to the existing schema. It does not convert PIN identities into authorized users. The legacy one-time PGlite import is not part of this upgrade.

```sh
npm run cms:migrate
npm run cms:gti
```

## Verify access before promotion

The second command runs in a private interactive terminal with the intended GTI owner present. The owner supplies their real name and unique work email, stores the displayed private setup key in a time-based authenticator app (six digits every 30 seconds), enters a unique passphrase of at least 18 characters twice and verifies a code. Clear terminal scrollback. Never record these values in tickets, chat, Git or deployment logs. Repeat for an independent GTI recovery operator where authorized. Existing addresses cannot be silently taken over.

Wait for a fresh code. On the restricted candidate with the intended database and key, GTI must personally sign in at `/superadmin`, open History, Accounts and the editor, sign out and sign in again. Do not publish test changes on the real database. Stop if any verification fails. For lost GTI access, a trusted database operator should verify identity, disable the affected user and expire their sessions, then enroll a verified replacement through the terminal. Ordinary account invitations cannot grant GTI rights.

Before promotion, block legacy administrative writes, retire old deployments with database write access, rotate their database credentials and close obsolete connections. Verify the new build with the final secrets. After GTI verification and release authorization, promote the tested commit through the existing GitHub and Vercel project. Recheck the public routes and private login on the canonical domain. Only GTI should then invite actual Mahal staff via [the account guide](CONTENT-STUDIO.md).

## Checks and recovery

On a disposable staging database only, set `QA_EMAIL` and `QA_PASSWORD` to an activated Mahal test account in the private process environment. Set `SMOKE_ORIGIN` and `QA_ORIGIN` to the isolated site's origin. Run `node scripts/staging-http-smoke.mjs` and `node scripts/qa-milano-browser.mjs` (requires Chrome and Playwright, optionally supplied via `PLAYWRIGHT_MODULE`). The automated approval tests in `npm test` create independent temporary storage and include failure injection. Review iPhone Safari and another iOS browser on a real device before handover.

Optional email requires a Resend key in `RESEND_API_KEY`, a verified `APPROVAL_FROM`, an authorized comma-separated `APPROVAL_RECIPIENTS` list and the canonical `SITE_URL`. Messages link to the GTI review area. Test delivery in isolation with a separately approved recipient list. The request is already committed when delivery runs. In-app counts and reviewer feedback work independently.

For content errors use History to restore approved text. If the release itself fails, freeze administrative writes, retain the latest database and audit records, and return public traffic to the known-good release with its legacy editing endpoints blocked. Do not reopen PIN-based writes or overwrite newer publications with an old dump. If database recovery is necessary, restore into a new isolated database, verify content and reconcile later activity before switching connections.
