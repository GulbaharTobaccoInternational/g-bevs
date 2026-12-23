# Approval release verification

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
