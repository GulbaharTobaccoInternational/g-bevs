# Approved-design correction — validation

15 October 2026. The right-hand images in `Sippy issues codex.pdf` and the original Framer pages are the visual authority. This report supersedes the earlier generic-brand reconstruction review. The original project and supplied source files were not modified. No public deployment was made.

## Visual evidence

All three PDF pages were rendered and inspected. A source-asset audit preceded the corrections. The retained [defect register](defect-register.md) records root causes and the [asset audit](asset-identity-audit.md) records visual identity checks.

The browser captured 70 comparison screenshots: five pages × seven sizes × reference/local. Both sides of each pair used the same tab and the same verified viewport. Files are in [screenshots](screenshots/), named `PAGE-reference-WIDTH.png` and `PAGE-local-WIDTH.png`. Raw browser measurements are in [viewport-checks.json](viewport-checks.json).

| Viewport | Group | Sippy language control | Mango hero | Chillup | Milano |
|---|---|---|---|---|---|
| 1920 × 1080 | Compared | Compared | Compared | Compared | Compared |
| 1440 × 900 | Compared | Compared | Compared | Compared | Compared |
| 1280 × 800 | Compared | Compared | Compared | Compared | Compared |
| 1024 × 768 | Responsive check | Responsive check | Responsive check | Responsive check | Responsive check |
| 768 × 1024 | Responsive check | Responsive check | Responsive check | Responsive check | Responsive check |
| 390 × 844 | Responsive check | Responsive check | Responsive check | Responsive check | Responsive check |
| 375 × 812 | Responsive check | Responsive check | Responsive check | Responsive check | Responsive check |

All 35 local measurements reported document width equal to viewport width and zero broken images. Lower-page detail checks covered the mango benefit illustrations and both promotional panels, Chillup's podium, cards and citrus panel, and Milano's Classic, variants and motion sections. Desktop details were inspected at 1440px; mobile full-page layouts and promotional panels were inspected at 390px/375px.

The original Framer pages keep a 1200px canvas below desktop width, cropping logos, text, controls and products. Its Sippy page also overflows horizontally at the four smaller sizes. The local pages scale the approved composition to fit; below 600px campaign copy flows below its artwork, benefit columns reflow, and all navigation remains reachable. These are deliberate responsive adaptations, not a claim that the mobile screenshots match Framer's cropped rendering.

Framer's bottom mockup notice and hosting badge are not website content. Some reference screenshots capture partially loaded backgrounds or product entrance frames; the PDF, supplied recordings and settled live views were used to distinguish these from the intended design. The reference mango hero intermittently leaves the two right fruits at near-zero opacity; the local settled state follows the three-fruit composition shown in the PDF and recording.

## Functional checks

- Production build and TypeScript check passed.
- All 11 CMS tests passed, including fresh database seeding, sessions, roles, draft/publication separation, rollback, optimistic concurrency, independent translations, image decoding, font glyph coverage, archive, and user-session revocation.
- HTTP smoke checks passed on 21 routes, authenticated CMS access, CSRF rejection, private-preview redirect, inaccessible private files and unpublished-page protection. Hash comparison verified that all 84 draft records and publication pointers remained unchanged across the production restart.
- Mobile brand and Sippy menus were opened with pointer input and Enter; Tab reached links, the focused link had a visible outline, and Escape closed the menu and restored toggle focus. Active items use dark text on a pale fill; other items use light text on a dark background. Product and brand links were followed successfully.
- English → Dari → Pashto switching retained the page. Unpublished translations continued to use the existing English fallback, rather than displaying fabricated translations. Noto Naskh Arabic support remains intact.
- Mango → Guava → Mango navigation passed. All three mango layers reached opacity 1, scale 1 and their resting positions. A pointer drag produced distinct fruit transforms; leaving the hero reset both pointer variables to zero. Reduced-motion rules disable entrance/marquee motion and pointer transforms. Existing Sippy water-effect code was not changed.
- In the authenticated production CMS, the five new font families appeared in the Font library and the section editor. Changing Milano's heading to temporary QA text updated the private iframe. Selecting Prata for that heading changed its computed font to Prata. Cancel/discard restored ENERGY and Barlow Condensed. These test edits were never saved or published.

## Editability and preserved data

Headings, descriptions, benefit labels, navigation and buttons use CMS-backed HTML. Artwork and packaging lettering remain images. The correction migration creates a private backup, changes only absent or unchanged default fields, and preserves authored content, users, translations and revision history. It publishes corrections only to local editions that were already published. Re-running it does not reapply changes to authored fields.

New campaign artwork is edited using the **Scene** media slot; independent cans use **Product Overlay**. Earlier Product/Background slots remain in the stored draft for compatibility and rollback. They are not the active scene slots in these dedicated campaign layouts. The new fonts are also selectable in the CMS. Existing custom WOFF2 upload and language-coverage validation remain available.

## Remaining fidelity limits

1. Chillup's original jagged brush lettering, the group neon lettering and Milano's distressed/slashed display lettering are baked into original images and have no supplied editable font. Permanent Marker and Barlow Condensed are real-font approximations. Gruppo, Prata, Poppins and Tilt Warp match the identified original font families. This is not pixel-perfect typography.
2. Marketing lettering was surgically removed from original campaign artwork with the built-in image-generation editor. Small texture differences in edited regions remain possible. Original files, edited masters, optimized derivatives and provenance are retained.
3. Campaign scenes retain the original integrated cans, splashes, reflections and podiums. Independent matching cutouts sit over the integrated cans where appropriate. Changing to a substantially different can silhouette requires updating the scene as well as the cutout; it is not a fully separated 3D scene.
4. Mango entrance timing/easing and pointer response are reconstructed from live transforms and recordings, not recovered Framer source curves. The independent movement and reset behavior were exercised; exact timing equivalence is not claimed.
5. No new translated marketing copy was commissioned or published. Existing untranslated templates remain drafts. Pixel-difference percentages were not used because animation, incomplete reference loads and font rasterization would make them misleading.

Final production captures also show the [settled mango hero](screenshots/final-mango-settled-1440.png), [mango promotional panels](screenshots/final-mango-panels-1440.png), [Chillup podium](screenshots/final-chillup-podium-1440.png), and [Milano Classic section](screenshots/final-milano-classic-1440.png).

![Corrected group page at 1440 × 900](screenshots/final-group-1440.png)

![Corrected Chillup page at 1440 × 900](screenshots/chillup-local-1440.png)

![Corrected Milano page at 1440 × 900](screenshots/milano-local-1440.png)
