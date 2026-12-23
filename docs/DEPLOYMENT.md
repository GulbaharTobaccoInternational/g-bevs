# G-Bevs release procedure

Keep production and GitHub unchanged until the owner confirms both recipient lists, the passwords via the secure tool, the mail sender and service configuration, and permission to release.

## Protected staging

Use the separate Vercel project `g-bevs-approvals-staging` with Vercel Authentication enabled. Use only a staging target. Keep the feature branch excluded from automatic Git builds in the live project, which previously shared Preview and Production settings. Never attach the custom domain here.

Set `GBEVS_SIMPLE_DATABASE_URL` in the protected Preview scope with the separate `gbevs_simple_preview` role on `gbevs_simple`, verified TLS and a dedicated Neon branch. Copy only published content and required assets. Use a separate sending-only Resend key in `GBEVS_SANDBOX_MAIL_KEY`. All previews route to simulated Resend addresses. Never promote the staging project or copy its credentials or test data to production.

## Password preparation

On a trusted Mac with Node 24, run `npm run cms:passwords` from the checkout in a private terminal. Enter and repeat each new password. Use separate, randomly generated passphrases from a password manager. The editor requires 16 or more characters, GTI 24 or more. The utility saves only salted scrypt hashes in the ignored file `.data/team-passwords.json` with owner-only access. It makes no database changes. Never send passwords or hashes in chat or email.

## Approved production cutover

1. Obtain explicit sign-off. Freeze editorial writes, back up the database, media and configuration and verify restoration on an independent database. Block writes from old deployments and older credentials. Keep the previous public release available. Review any prior pending or private work before changing shared access.
2. Use a trusted terminal with an explicit, verified `DATABASE_URL`. Run `npm ci`, `npm run typecheck`, `npm test` and `npm run build`. Run `npm run cms:migrate` to apply the additive approval and notification migrations. Apply prepared hashes with `node --import tsx scripts/approval-setup.ts apply` on the intended target only. This retains the role workspaces and expires existing team sessions. Use the same preparation and application steps to rotate credentials.
3. Set server-only Production values for `CMS_ORIGIN` and `SITE_URL` to the canonical HTTPS origin with no trailing slash. Set `RESEND_API_KEY` to a sending-only key, `APPROVAL_FROM` to the verified sender `g-bevs@toolio-gti.com`, `APPROVAL_RECIPIENTS` to the approved comma-separated GTI list and `EDITOR_RECIPIENTS` to the approved GGT list. Enable real sending only by setting `GBEVS_LIVE_EMAIL=enabled` in Production. Check that no real recipients or production API keys are used in a preview.
4. Verify GTI access on the protected candidate, then deploy only the approved release to the existing live project. Recheck both roles, protected fields, language selection and public rendering. Have the teams sign out after testing. For a rollback, freeze writes and restore the prior known-good public build with legacy administrative writes blocked. Reconcile any newer approvals before database recovery.

## Delivery and recovery

Each decision or submission writes an email job in the same transaction. The server delivers jobs after the response. The authenticated inbox polls for outstanding work and retries failures with delay and provider idempotency keys. After eight attempts investigate the sender, key and provider logs. Check `approval_mail` for unsent records. A provider acceptance ID indicates acceptance, not human receipt. With no active inbox, retries wait until the next authenticated visit. Verify the intended deployment and recipient settings before requeuing failed jobs.
