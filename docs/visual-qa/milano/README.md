# Milano visual correction — 27 November 2026

The four Milano sections now use the supplied PDF's 1672 × 941 coordinate system instead of the earlier 1200px Framer canvas. All eight PDF pages and the corresponding English/Pashto website sections were rendered, compared and visually reviewed. Dari uses the same RTL structure with independent existing wording. The work changes Milano CSS and adds one scoped, locally served Naskh Bold font; the Milano component, CMS code, routes, translations, database and other brands were not edited in this correction.

Open [the comparison gallery](index.html). Each page has a high-resolution reference, original website crop, before overlay, corrected screenshot, final 50% overlay, difference image and section-specific remaining discrepancies.

## Visual QA method

- Source: `G-Bevs Recreated Files/Milano/Reference PDFs/Milano Can reference PDF.pdf`. Eight pages, each exactly 1672 × 941 points, ratio 1.776833.
- Rendered at 3344 × 1882 for visual inspection. Poppler unexpectedly omitted repeated can/icon layers on some Pashto pages; complete MuPDF renders were cross-checked with the separated assets and used for comparison. Both rendering sets remain available locally.
- Final reference PNGs and website screenshots are all 1672 × 941. Each corrected website screenshot shows only the corresponding section at its actual reference size. Captures come from the running application, not mocked HTML or flattened reference artwork.
- Original website geometry was a 1200px canvas; its hero heights differed by language. Before section crops were fitted proportionally onto the same 1672 × 941 comparison canvas without distorting them. Native original full-page screenshots and their geometry are retained under `before/`.
- `compare.mjs` computes actual 50% per-channel overlays and absolute image differences with Sharp. The original before/after files remain separate. Whole-image difference values in `image-difference-metrics.json` are diagnostic, not a percentage fidelity score: JPEG capture, color rendering, text antialiasing and compatible RTL fonts affect them.
- The hero was corrected and visually checked before Classic, then Two Sides, then Motion. After RTL font and responsive refinements, final section captures and overlays were reviewed again. Delayed/stale browser frames were identified and replaced by individual captures after the relevant view had rendered.
- PDF text boxes describe font bounds; browser boxes describe CSS layout boxes. They are not interchangeable measurements of visible glyph ink. The overlays were used to assess visible alignment; JSON retains both sets of measurements.

## Corrected composition

| Section | Changes and remaining differences |
| --- | --- |
| [Own the Energy](hero.md) | Native can scale/position, headline, slogan, feature list and dividers |
| [Classic Energy](classic.md) | Can, 01, baseline, underline and three feature groups |
| [Two Sides of Energy](two-sides.md) | Both can anchors, copy groups, accent lines and CTA |
| [Energy in Motion](motion.md) | Five independent sizes/positions, rotation, arrow and copy |

All original cans and backgrounds are retained. No artwork was generated, stretched or replaced. The scoped canvas is centred with black sides above 1672px; at a 1920px viewport its measured edges are x=124 and x=1796. The reference desktop composition applies above 1100px. Tablet uses a wider two-column product arrangement; mobile stacks the content, aligns product rows and retains the complete motion arrow and five-can sequence.

## Typography

English uses the supplied Barlow Condensed Bold, Black Italic and Fjalla One. Classic RTL headings use the supplied Bahij Aban Bold. Actual Adobe Arabic font files were not supplied: the small font-note PDF names them but does not contain usable fonts. Milano therefore uses a scoped Naskh regular/bold fallback, with sizes adjusted against the PDF. Exact Arabic glyph identity remains a limitation.

The shared Arabic face declared weights 400–900 while serving a static regular file. A genuine bold face already available in the installed font package was copied to `public/fonts/milano/naskh-bold.woff2` and declared under the **Milano Naskh** family, preserving other brands' styles. Existing Noto licensing is retained in `public/fonts/NOTO-LICENSE.txt`. CMS field/section typography still overrides the defaults normally.

## Verification

| Boundary | Evidence |
| --- | --- |
| Actual UI | Eight English/Pashto native-size sections and all four Dari sections visually examined; 50% overlays and product details reviewed |
| Responsive | 24 cases: English/Pashto/Dari × 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812 |
| Geometry | Zero missing images, horizontal overflow, text width overflow, out-of-section can/text bounds or text/can box intersections, at 1px tolerance |
| Visual responsive review | All three languages at 375 and 768; additional 1024 English and 1920 English captures |
| TypeScript | `npm run typecheck` passed |
| Unit/integration tests | `npm test`: 18 passed, 0 failed; includes auth, permissions, drafts/publications, revisions, fonts and text-only Milano policy |
| Production build | `npm run build` passed; see `production-build.log` |
| Server → CMS data → page | `milano-http-smoke.mjs` passed: 84 editions, 3 published Milano editions, independent translations, expected routes and private previews |
| Production browser | Fresh production page rendered with no console errors; Pashto at 375px visually checked after build; language links worked |
| Public assets | All 147 public files served byte-for-byte correctly, including the added font |
| Auth/CSRF | Existing authentication and CSRF smoke checks passed |
| Data protection | No content save/publish or migration performed for this correction. CMS/editor, auth, route and database source files were not changed |

27 can bounding boxes were compared across all three languages. Apart from the deliberately unstretched second-smallest motion can, the maximum absolute coordinate/dimension error is 0.0244px at the native reference size (browser subpixel rounding). See [can comparison](measurement-comparison.json).

See [responsive measurements](responsive-measurements.json), [geometry results](responsive-results.json), [reference measurements](reference-measurements.json), [desktop measurements](desktop-measurements.json) and [HTTP smoke results](http-smoke.json).

The existing macOS managed production server has been restarted with the final build. No Git commit, push, history rewrite or external deployment was performed. QA images remain excluded by the existing Git/Vercel rules; only the small implementation font is added to deployable media.

## Remaining limitations

- Adobe Arabic's exact glyph shapes/metrics require the actual approved web-font files. Current fallback and minor browser/PDF rasterization differences are documented per section.
- The PDF slightly stretches the second-smallest motion can. The website preserves the supplied can's original proportions.
- Original CMS wording and punctuation are preserved, including minor English case/punctuation differences noted per section. Verified contact details are still absent from the existing settings, so the CTA keeps its existing footer destination.
- Browser review used the available Chromium-based in-app browser; other engines were not tested. Existing Dari copy still requires its normal language approval before public release.

## Continuation

Frontend: `src/app/milano.css`. Do not reset this to the older 1200px layout. Source before this correction is preserved as `before/milano.css` and `before/Milano.tsx.before`. The `.before` suffix keeps the source snapshot out of TypeScript compilation. No database restoration is needed to undo this CSS/font change. This report supersedes the layout portions of `docs/milano-2026/validation.md`.
