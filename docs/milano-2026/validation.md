> **Later visual correction:** The canvas/positioning in this phase has been superseded by [the PDF comparison pass](../visual-qa/milano/README.md). CMS implementation notes below remain historical evidence.

# Milano rebuild — 27 November 2026

Milano has a new, separate frontend using the user's `G-Bevs Recreated Files/Milano` assets and eight-page reference. This design supersedes older Milano positioning/font references. All eight PDF pages were rendered at 2200px wide and visually reviewed, then compared with actual browser captures. Screen recordings were not inspected.

## Implemented

- Four independently flowing sections: Own the Energy, Classic Energy, Two Sides of Energy and Energy in Motion. All section copy is real editable text.
- Supplied Barlow Condensed Bold and genuine Black Italic, Fjalla One and Bahij Aban Bold are locally served. Cans retain their original dimensions, all visible pixels and alpha values. Background derivatives are 2880px wide; originals remain in the supplied folder.
- English and Pashto follow the new reference wording, with malformed PDF text extraction corrected against the rendered glyphs. Existing Dari wording was retained; the missing contact CTA was translated separately and marked for review. Existing Dari provenance was retained.
- Grid/Flex layouts group icons, labels, accents and dividers. Product images retain aspect ratios. Mobile sections stack naturally; tablet variants use two wider product groups. Larger screens retain the centred 1200px shell and dark side backgrounds. Text expansion can increase section height without rescaling desktop background art.
- `src/lib/site-mode.ts` centralizes `MILANO_ONLY_MODE = true`. Root and localized home URLs redirect to Milano; other public brand/product/company routes return 404. Only Milano URLs are advertised in the sitemap. Hamburger and other-brand navigation are absent from this experience. Set the flag to false and rebuild to restore the multi-brand public routing and original full CMS. No brand data/assets/components were deleted.
- `/admin` opens Milano directly after the existing authentication flow. Its layout uses approximately 75% preview and 25% controls, with full-screen preview, four ordered sections, three languages, readable field names, typography defaults/reset, private drafts and authorized publishing.
- The live preview renders the actual `PublicRenderer`/Milano component with draft content. Unsaved-language changes have a discard/keep prompt. Ordinary users' save requests are also constrained on the server to existing text and typography; layout, links and media changes are rejected. Existing permissions still control publication.
- The Mac launcher follows the new locale redirect and detects the website shell, replacing its old homepage-title readiness check. The existing managed server is running at port 3000 and automatic startup/KeepAlive remains enabled.

## Verification

| Check | Result |
| --- | --- |
| TypeScript / production build | Passed on final application |
| CMS and Milano policy tests | 18 passed, 0 failed (`npm test`) |
| Browser matrix | English, Dari, Pashto × 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812 |
| Clipped text, broken images, text/can intersections | None in 24 cases |
| Product containment | Every can bounding box stays inside its section |
| Product horizontal position and size when changing language | Maximum change 0px at each tested width |
| Page access / redirects / sitemap | 18 localized page outcomes plus root, admin, aliases and private endpoints passed |
| Authentication / CSRF / private preview | Passed |
| Asset delivery | All 146 public files returned exact local file bytes (macOS metadata files excluded) |
| CMS UI | Login, language/section selection, preview-click selection, font/size, reset, save draft, publish, full-screen, long Dari mobile copy and unsaved-change protection passed |
| Restart persistence | Saved draft survived production rebuild and managed-server restart; published copy remained unchanged until Publish |
| Test cleanup | Temporary English wording and typography restored; long Dari preview changes discarded without saving |
| Data preservation | All 81 non-Milano draft editions and their publication pointers unchanged; all 84 editions retained |
| Other implementation | Sippy component files, existing shared Chillup/old Milano renderer and its CSS, and SQL schema match pre-work backups |

The reviewed visual comparisons show the new composition and typography hierarchy. The implementation intentionally uses flowing web layout, readable feature descriptions and responsive adaptations rather than a flattened fixed-size PDF. Regular RTL glyph metrics differ because the requested Adobe font files are unavailable; no pixel-identical claim is made.

## Evidence and backups

- [Screenshot gallery](../../../sippy-homepage-archive/milano-rebuild-2026-11-27/gallery.html): full-resolution 24-case matrix and eight side-by-side section comparisons (PDF left, website right).
- [Geometry](../../../sippy-homepage-archive/milano-rebuild-2026-11-27/responsive-geometry.json), [product geometry](../../../sippy-homepage-archive/milano-rebuild-2026-11-27/product-geometry.json), [preservation](../../../sippy-homepage-archive/milano-rebuild-2026-11-27/preservation.json), [can pixels](../../../sippy-homepage-archive/milano-rebuild-2026-11-27/can-pixel-validation.json).
- Source before the rebuild is preserved under `sippy-homepage-archive/milano-rebuild-2026-11-27/before-source`.
- Pre-change Milano drafts, publication pointers, provenance and typography are privately backed up under `.data/milano-rebuild-2026-11-27`. Revisions and audit history remain intact. A cold snapshot after the content migration is also kept outside the app. No Git commits, pushes, resets or external deployment were performed.
- New checks: `node scripts/milano-http-smoke.mjs`. The older `http-smoke.mjs` expects all brands to be available and is intended for full multi-brand mode.
- The November 18 transfer ZIP predates this rebuild; it was not silently replaced.

## Remaining inputs / limits

1. `Fonts/Adobe arabic and Adobe Arabic Bold.pdf` is a one-page note naming the fonts; it contains no usable Adobe Arabic font files or attachments. Existing Noto Naskh Arabic is used as the compatible regular RTL face, while supplied Bahij Aban Bold is used for Classic headings/features. To reproduce Adobe Arabic's exact glyph shapes/metrics, actual approved web font files are needed.
2. Contact email/phone are blank in existing approved settings, and the extracted company source contains none. The contact CTA scrolls to the contact area. No address, number or contact form destination was invented. Verified details are needed to make this a direct contact channel.
3. New Dari CTA needs native-language review before public release. Browser QA used the available Chromium-based browser; other browser engines were not tested. Nothing was deployed publicly.
