# GGT and GTI release candidate

The release candidate keeps the existing production content. Only reviewed code and migrations belong in the release. The two English Sippy edits made in the separate staging database remain there.

- A read-only PostgreSQL 18 dump restored successfully into a private local database. All 60 published documents and translations matched the source checksum. Both additive migrations ran on the restored database.
- The restored copy provided 117 public screenshots across the group homepage, Sippy, Milano, Chillup and all nine products in English, Dari and Pashto. Chrome at 1440 px and WebKit at 768 and 390 px showed no missing images, overflow or public editor controls. The original public artwork was unchanged. The product arrows transitioned from Mango Nectar to Apple Drink in both engines. Mobile WebKit used the transparent still where video alpha was unavailable.
- The protected staging build showed GGT and GTI at all three widths. Password-only login, saved private edits, restricted publishing, mandatory rejection feedback, corrected resubmission, exact approval, logout and restoration were exercised. The staging checksum returned to its own starting value after restoring the test page.
- The sender domain was verified with sending enabled. Resend reported delivery of four workflow notices and a separate test of the dedicated sending-only key to simulated inboxes. Browser renders covered desktop and mobile email. No staff email was used. Operational inbox receipt and native iPhone Safari remain unverified.
- A production push and deployment require owner confirmation of the distribution lists and secure password preparation. Repeat backup and verify live behavior during cutover.

## Password-only staging verification

Tested the protected, isolated approval preview from the local feature branch. GitHub and production remained unchanged. The two team passwords and deployment credentials are kept outside the repository.

- TypeScript, the production build and all 28 automated tests passed. The build checked the 214 original public files against the local manifest.
- The public homepage opened without an application login. Anonymous requests could not view private previews or use the CMS. Both roles signed in through a single password field. The server enforced secure cookies, role checks, cross-origin protection and logout. Unit tests covered throttling and password rotation.
- Chrome displayed the three brand homepages in English, Dari and Pashto with pencils restricted to editable content. No horizontal overflow or pencils inside the header, navigation or footer were detected on these nine desktop views.
- A mobile editor saved two Pashto Chillup fields with a typography change, reloaded and submitted them together. A separate mobile WebKit visitor saw only the public copy. GTI reviewed the comparison and both preview sizes. The server rejected an empty reason. A rejection preserved both fields for correction and resubmission. Approval updated staging. History restored the previous publication. All 60 published content values matched the baseline after rollback.
- Resend reported delivery of both submissions, the rejection with feedback and the approval to simulated test recipients. The submission links opened the relevant protected request. Operational mailbox delivery requires the approved sender and recipient configuration.
- The second full cycle passed after standardizing GTI timestamps on UTC. Browser checks included the Sippy artwork and Apple glass banner. A physical iPhone still requires an owner check.

> Historical test report for the previous account-based release. The current workflow is described in [the editor guide](CONTENT-STUDIO.md).

## Previous release verification

The checkpoint is local on `feature/gti-approvals`. The earlier version is saved at `checkpoint/before-approvals-8f6481b`. The production application and access method remain unchanged.

## Public website

The mobile WebKit decoder played the VP9 WebM but returned zero transparent pixels in the sampled frame. Chromium retained the alpha channel. The video begins invisible over a transparent still extracted from the original. The browser only reveals the moving branch after a decoded frame contains both transparent and opaque pixels. Unsupported playback, blocked autoplay and reduced motion retain the still. The desktop animation worked in Chrome.

On smaller screens the glass now fits inside its artwork area with a six-percent inset and a matching backdrop. Both banners were checked across nine products. The desktop Apple composition remains intact. Milano retains its final artwork and back-to-top action without the extra logo footer. Chillup remains footer-free. Sippy retains its original footer.

The screenshot matrix covered the group page, Sippy, Chillup, Milano and nine Sippy products in English, Dari and Pashto. Chrome and Playwright WebKit on macOS each produced 351 full-page captures. The nine sizes were 1920 × 1080, 1440 × 900, 1024 × 768, 768 × 1024, 430 × 932, 390 × 844, 375 × 812, 360 × 800 and 844 × 390. Layout captures used reduced motion for consistent comparisons. Motion and fallback were checked separately. Contact sheets and individual screenshots were visually examined. The automated checks found no failed image loads, page errors, measured overflow or public pencils. Each capture had three language links.

No separate new annotated screenshot was available in the final brief. Both reported issues were reproduced in WebKit. A physical iPhone and native iOS Safari were unavailable. Verify Safari and another iOS browser on a device before handover.

## Editing, approval and recovery

- TypeScript, a production build in an isolated workspace and all 25 automated tests passed. The HTTP checks matched 214 served files to the originals. Additional Chrome checks covered 30 Milano layouts and 18 pencil previews and cancellations across brands, languages and device widths.
- Local PostgreSQL restored the production backup. The additive migration was run repeatedly. The contents of publications, revisions, drafts, translation provenance, documents, media, media files and users matched pre-migration checksums. Both the managed database backup and the stopped local database copy are private and excluded from Git.
- Separate test accounts exercised mobile Pashto Chillup heading, body and weight edits. The private draft survived refresh. The original remained public until GTI approved both fields together. The approved content survived refresh and application restart. History restored the earlier copy. The resulting 60 published content records matched the backup.
- The desktop English Peach Nectar and Dari Milano batch went through return, correction, resubmission and rejection. Chrome and WebKit exercised the editor. The GTI and Mahal screens automatically showed pending and decision notifications in WebKit without a reload.
- Tests covered interactive GTI enrollment, authenticator enforcement and replay, single-use invitations, logout, account suspension, revocation, rate limits, unauthenticated requests, cross-origin writes, role escalation, protected fields, independent drafts, concurrent decisions, stale proposals and rollback. A database constraint intentionally failed after the publication writes in a multi-language approval. The transaction preserved both prior pages and the pending request.
- No production test edits, account enrollment, emails, live migration or deployment were performed. Email remains optional and untested with a real provider. See [deployment requirements](DEPLOYMENT.md) and [account instructions](CONTENT-STUDIO.md).
