# CMS expansion QA — 15 October 2026

This report covers the expanded local application. Previous Sippy reports are retained as historical evidence.

## Executed automated checks

- `npm run typecheck`: passed.
- `npm run build`: passed on Next.js 16.3.8, including dynamic public, admin, API and media routes. Replaced the incompatible standalone/next-start combination with standard `npm start` configuration.
- `npm test`: 11 integration tests passed against isolated temporary PostgreSQL-engine data. Tests cover bootstrap, password/session behavior, draft/public separation, publishing/rollback, optimistic concurrency, brand permissions, translation completion, unsafe input, decoded raster/font uploads, usage protection, product create/archive, revoked sessions and propagation of new translation slots.
- `npm audit --omit=dev`: zero vulnerabilities. The initial sandboxed request failed DNS; the successful permitted registry request is the final result.
- `node scripts/http-smoke.mjs --record` and `--compare`: 21 routes returned expected content; unauthorized CMS/upload calls return 401, cross-origin mutation 403, anonymous draft preview redirects to login, unpublished templates/private credential-file paths return 404. All 84 draft records and publication IDs matched across a production rebuild/restart.
- Build tracing excludes local database, uploads, credentials, reference documentation and source masters. Earlier standalone packaging accidentally traced local data; that generated copy was removed and tracing corrected. Final source/public files do not contain local account credentials.

## Browser checks

Five page types were measured at every required size: group landing, Sippy, Chillup, Milano and Mango detail. Sizes: 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812. Document width equals viewport width after correcting the Sippy menu overflow at 1280 and 1024. See `cms-responsive-checks.json`.

Full-page scrolling at 1440 and 390 loaded all images: group 7, Sippy 87, Chillup 10, Milano 9, Mango detail 16. The two initially unloaded Mango related-product thumbnails loaded after horizontal scrolling; no broken image remained.

Desktop/mobile screenshots were inspected in the browser during this session: group diagonal panels, Sippy content/edge art, Chillup hero, product hero/promotions and the mobile RTL editor preview. Existing screenshot archives are retained. Newly generated browser screenshots are in the conversation tool output; the current browser integration did not provide filesystem screenshot paths. This is visual inspection, not a pixel-diff regression suite. Final production inspection found a few pixels of baked lettering at the bottom of Chillup card photos; the photo crop was tightened to remove them.

Sippy: two distinct droplets were triggered simultaneously; both entered falling state independently, reset to zero active, and re-entry triggered again. Mobile hit-target pointer events are disabled. Existing reduced-motion conditions, animation cleanup and independent positioning code remain. Mobile menu stays within bounds and closes with Escape.

CMS: actual browser login succeeded; Milano heading draft was saved, public page stayed unchanged, publishing updated it, and restoring/publishing the original revision returned it to ENERGY. QA revisions remain in local history. Pashto draft preview displayed a temporary shaped word with `dir=rtl` and Noto Naskh Arabic at mobile width; it was discarded and the database smoke check confirms it was not saved. An iframe hydration race was found and fixed using an explicit ready handshake. Final editor console check showed no errors. Cancel uses an accessible in-page confirmation, tested through discard and disabled Save state.

## Limits and remaining external work

- No approved Dari/Pashto translations, official contact/legal text, missing product descriptions or green Milano cutout were supplied. They remain explicit content/artwork gaps.
- Font character coverage and a sample RTL preview were verified. Full native-language editorial/shaping review requires the actual translations.
- Tests ran on local PGlite; external PostgreSQL, shared/object media storage, multi-instance deployment, production HTTPS, SSO/MFA/recovery and backup infrastructure were not provisioned or end-to-end tested.
- New video upload is not implemented; the original Sippy branch video is preserved. Image/font uploads are implemented and tested.
- No Lighthouse/Core Web Vitals benchmark, screen-reader audit, cross-browser device lab or penetration test was performed. Layout tests were in the Codex Chromium-based browser.
- Reconstructed backgrounds/icons and certain sections are approximations, not pixel-identical. Residual packaging/logo text and exact missing sources are listed in RECONSTRUCTION.md.
- No public deployment occurred.
