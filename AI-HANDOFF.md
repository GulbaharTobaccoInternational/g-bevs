> **Latest staging phase — 27 November 2026:** Work on branch `main` in the approved `GulbaharTobaccoInternational/g-bevs` repository. Read `docs/DEPLOYMENT.md` first. Vercel project `g-bevs` has managed Neon Postgres and server-side shared access controlled by `STAGING_SHARED_ACCESS`, `SITE_ACCESS_PIN`, and `SITE_ACCESS_SECRET`. Never commit their values. The same HTTP-only session opens `/admin` without a second login. Keep Milano-only mode, PDF-matched artwork, gold segmented language selector and the 75% preview editor. Private database backups and migration evidence live under `.data/deployment/`. Earlier sections below record historical work and are superseded by these current instructions.

> Latest Milano layout correction: see `docs/visual-qa/milano/README.md` and its eight-page reference/overlay gallery. The approved Milano canvas is now 1672 × 941; retain the existing CMS and translations.

> **Current Milano phase (27 November 2026):** See [Milano rebuild and QA](docs/milano-2026/validation.md). The new supplied PDF overrides older Milano references. Milano-only mode is enabled in `src/lib/site-mode.ts`.

# Sippy English Homepage — Detailed AI Handoff

Prepared: 15 October 2026.

This document summarizes the work performed in this conversation, the current implementation, the reasons for important decisions, and the evidence available for another AI to continue. Source files and saved reports were inspected when preparing this handoff. The browser tests and build results described below are from the completed implementation passes on 24 September 2026; they were not rerun merely to write this document.

## 1. Current status and scope

The Sippy English homepage has been reconstructed in Next.js, React, and TypeScript, followed by a responsive refactor and targeted wide-screen positioning and water-droplet interaction fixes.

Completed scope:

- English homepage, including hero, nine-product lineup, introductory copy and CTA, benefits, six large product illustrations, fruit and splash transitions, three subsequent story sections, and footer.
- Actual HTML text, navigation, buttons/links, and SVG benefit icons, assembled with individual original graphical assets.
- Responsive desktop, tablet, and mobile layouts.
- Independent viewport-edge decorations and centered content.
- Product/fruit hover effects, menu interaction, animated mango branch, and independent falling droplets.
- Local asset delivery, image optimization, accessibility basics, and documented visual QA.

Not implemented in this trial:

- Sippy mango or other product-detail pages.
- Dari or Pashto homepage implementations.
- Chillup pages, a group landing page, or Milano pages as part of this Sippy task.
- FAQ, careers, legal, or other footer destination pages.
- A CMS, backend, form submission system, commerce, or analytics integration.
- Public deployment of this Sippy build.

The browser being open to `https://sippy.framer.website/spiiy-mango` does not mean that page has been rebuilt. It is an external reference/destination. The user has not yet requested its implementation in this conversation.

## 2. Project location and separation from the parent workspace

Work in this directory:

```text
/Users/marketing/Downloads/Gulbahar VR website/sippy-homepage
```

Local homepage URLs:

- `http://127.0.0.1:3000/sippy-home-english`
- `http://127.0.0.1:3000/` — renders the same homepage.

Do not confuse this nested Next.js project with the parent workspace application. The parent directory contains a separate GTI/Milano 3D application using Vite, its own package.json, assets, reports, README, and HANDOFF.md. Its development port is 5173, not the Sippy port 3000. Those files are outside this Sippy task.

On 15 October, the parent Git working tree contained many unrelated changes, and its `.gitignore` explicitly ignored `sippy-homepage/`. The Sippy folder therefore may not appear in ordinary Git status or file searches that respect ignore rules. Use a scoped `rg --files --hidden --no-ignore` with dependency/build exclusions when inspecting it. Do not assume it is committed or protected by the parent repository. Do not reset, stage, or alter unrelated parent changes.

This handoff creation changes documentation only. It does not change the site or the parent application. Local server availability must be checked anew in any future session.

## 3. User requirements and instruction history

### Initial trial

Primary design reference:

`https://sippy.framer.website/sippy-home-english`

The original request required:

1. Audit the complete live page before coding.
2. Prefer live Framer evidence, then supplied reference screenshots, then original local assets.
3. Inspect layout, typography, spacing, colors, image composition, overlap, navigation, hover/scroll behavior, animation, and responsive behavior.
4. Reconstruct sections using actual HTML/CSS/React. Never use complete section screenshots as the rendered website.
5. Reuse original assets; recreate simple missing marks/icons in SVG/CSS; do not substitute stock photography.
6. Build only the English homepage using Next.js, React, TypeScript, responsive CSS, and reusable components.
7. Run locally, compare visually at matching viewport sizes, correct differences, and repeat.

### Responsive follow-up — supersedes initial source-matching mobile behavior

The user accepted the desktop visual reproduction but explicitly requested a genuinely responsive version. The live site remained the truth for design, **not for responsive behavior**.

Authorized changes included:

- Remove the fixed desktop canvas and green outer gutters.
- Extend actual section backgrounds across the browser width.
- Keep the desktop composition visually close to the existing version.
- Reflow tablet/mobile content instead of cropping or scaling an entire desktop page.
- Keep all important products and text visible with no horizontal scrolling.
- Remove the “Website Preview Mockup” notice and explanatory prototype text.
- Preserve original assets, copy, colors, typography, section order, and overall style.

Requested sizes: 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, and 375×812.

### Edge-positioning and droplet follow-up

The user then requested three targeted corrections:

1. Large cropped packs should enter from the viewport's left/right edges, independently of the centered content container.
2. The hero mango branch should attach to the top-left viewport edge. Apply the same distinction to other edge decorations.
3. Each water droplet should detach and fall independently on direct mouse hover, accelerate like gravity, drift/rotate slightly, fade, wait, and respawn. Use lightweight CSS/React and keep touch/mobile static.

Requested sizes: 1920×1080, 1600×900, 1440×900, 1280×800, 1024×768, and 390×844. Explicitly compare 1440 versus 1920.

The user prohibited redesign, copy changes, new product assets, or changes to the established mobile structure in this last pass.

Original follow-up briefs are available locally at:

```text
/Users/marketing/.codex/attachments/1223819e-12f3-49f6-9371-0ec2217c71e0/pasted-text.txt
/Users/marketing/.codex/attachments/50980973-5831-4067-a766-4d8d8e2ebd26/pasted-text.txt
```

## 4. Audit findings and page composition

The reference was inspected from top to bottom. The original local source collection was found in `/Users/marketing/Downloads/Sippy`. The parent workspace's reference images concerned the unrelated 3D room; no separate Sippy section screenshots were found in the Sippy source folder during the initial audit.

The following coordinates describe the **original 1200px desktop reference**, not responsive section heights:

| Area | Original approximate vertical extent | Contents |
| --- | --- | --- |
| Hero | 0–834px | Orchard landscape, animated branch, centered logo, nine cartons, wooden display, foreground fruit/grass, menu/home/language controls |
| Introduction | Copy around 915–1431px | “Naturally / Tropical Goodness / in Every Sip,” description, Explore Flavors CTA |
| Large tropical/apple composition | Packs around 1156–2955px | Large right tropical nectar pack, large left apple drink pack, droplets |
| Benefits | 2018–2545px | Five circular SVG icons and real text |
| Apple transition | 2239–3295px | Pink juice splash and apples |
| Mango / real fruit | 3297–5054px | “Real Fruit / real refreshment,” two mango products, orange splash, swoosh, mango pieces |
| Peach / natural flavour | 4719–6102px | “Bursting With / Natural Flavour,” peach pack, red splash |
| Tropical / every moment | 5732–7012px | “Made For / Every Moment,” tropical drink pack, final splash |
| Footer | 7011–7401px | Logo, three text columns, email, source phone number |

Sections deliberately overlap on desktop; these are not independent rectangular rows.

Measured reference styling:

- Centered content design width: 1200px.
- Original document height: approximately 7401px.
- Original surrounding green: `#073116`; content cream: `#f4eee7`; footer: `#033020`.
- Display headings: Inter Black, 81px, line-height 1.2, `#00522e`.
- Script headings: Kaushan Script, 56px, line-height 1.2, `#ee6d2a`.
- Body: Poppins Regular, generally 26px/1.2; final story 24px.
- Original CTA: 386×78px, 29px Inter Medium.
- Hero: five nectar cartons at 89×213px and four fruit-drink cartons at 95×213px, with 7px gaps.

The original Framer mobile implementation was essentially a centered desktop crop. That was initially reproduced for fidelity, then intentionally replaced under the explicit responsive follow-up.

## 5. Asset sourcing and optimization

### Supplied originals used

- Sippy logo and hero landscape.
- Nine complete product renders: orange nectar, peach nectar, tropical nectar, guava nectar, mango nectar, apple drink, mango drink, mango colada drink, and tropical drink.
- Apple and orange fruit images.
- Six angled/cropped large product images, originally named `Sippy H2 1.png` through `Sippy H2 6.png`.
- Red splash and mango swoosh.

### Assets obtained from the public reference

- Small, medium, and large droplets.
- Mango burst, mango top, cut mango, mango cubes, and guava.
- Wooden display, grass, pink splash, orange splash, and bottom splash.
- Original transparent looping mango-branch WebM.
- Exact font files used by the reference: Inter regular/medium/bold/black, Poppins Regular, and Kaushan Script.

All these are served locally. There is no runtime dependency on Framer for image/font delivery. Navigation still intentionally links to some live Framer pages.

No important photographic asset remained missing after combining supplied assets and public-reference assets. No random stock assets were introduced. Five benefits icons and the home mark were recreated as SVG; text, controls, and footer content were rebuilt as HTML.

Files and provenance:

- `source-assets/`: 33 retained PNG masters.
- `public/assets/`: WebP derivatives, logo SVG, and branch WebM.
- `public/fonts/`: six local WOFF2 files.
- `docs/asset-manifest.json`: exact source paths/URLs and provenance labels.
- `docs/asset-optimization.json`: per-image dimensions and byte counts.
- `scripts/optimize-assets.mjs`: reproducible Sharp conversion.

Optimization settings: resize inside 2048×2048 without enlargement, with a 2400px limit for the landscape; WebP quality 94, alpha quality 100, effort 6.

Recorded raster total: **54,329,102 original bytes → 8,805,196 delivered bytes**, approximately **83.8% smaller**. This total is for the 33 raster assets, not the entire page payload including fonts/video/code. Hero assets load eagerly; lower decorative/product imagery generally loads lazily.

## 6. Implementation structure

Installed versions recorded in package.json:

- Next.js `16.3.6`
- React / React DOM `19.3.0`
- TypeScript `^5.8.3`
- Sharp `^0.35.4`

The application uses the App Router. Both homepage routes render the same `SippyHome` component and were statically prerendered by the successful production build.

| File | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | English document language, page metadata, device-width viewport, global stylesheet |
| `src/app/page.tsx` | Root homepage route |
| `src/app/sippy-home-english/page.tsx` | Named homepage route |
| `src/app/globals.css` | Local fonts, original design coordinates, responsive layouts, edge anchors, hover effects, droplet animation, reduced motion |
| `src/components/sippy/SippyHome.tsx` | Complete composition, hero, introduction, section grouping, decorative placement, local ContentLayer helper |
| `Artwork.tsx` | Reusable individual image layer; coordinates, aspect ratio, optional link, lazy/eager loading, responsive picture source |
| `EdgeArtwork.tsx` | Full-width desktop anchoring wrapper for oversized packs; transparent to compact layout |
| `Droplet.tsx` | Per-droplet interaction state and correctly sized hit target |
| `MangoBranch.tsx` | Original looping video with motion-preference handling |
| `Navigation.tsx` | Menu toggle, Escape handling, home/contact/language navigation |
| `Benefits.tsx` | Five SVG icons and HTML benefit labels |
| `StoryCopy.tsx` | Reusable heading/script/description block |
| `Footer.tsx` | Footer logo, source labels, and contact copy |
| `src/data/sippy.ts` | Reference base URL, mango destination, nine product records |
| `src/data/droplets.json` | Original droplet kinds, coordinates, and dimensions |
| `next.config.ts` | Standalone output, disabled dev indicator, explicit Turbopack project root |

Client components are limited to navigation, branch playback preference, and droplet state. No Framer runtime or heavy physics library was added.

`Artwork` stores both original pixel design values and responsive percentage values in CSS variables. Original positions use a 1200px coordinate system. Product artwork is kept separate from copy and section structure; no complete mockup screenshot is rendered as a section.

## 7. Initial reconstruction and visual correction work

The initial implementation rebuilt the audited composition and was repeatedly compared with the live reference at matching desktop viewports.

Corrections recorded during those comparisons:

1. Corrected fitting/crops where stretched assets changed the appearance of mango and splash artwork; used the appropriate cover/contain behavior per layer.
2. Matched the surrounding green to `#073116`.
3. Matched font smoothing to resolve overly heavy body, button, and footer text.
4. Refined line breaks, alignment-sensitive whitespace, and benefit-row positions.
5. Corrected menu order and spacing after observing its fully expanded reference state.
6. Initially reconstructed the prototype notice as real text and implemented its scroll behavior. **This feature was later removed completely by request.**
7. Converted raster assets to WebP and rechecked composition and loading.

Original hover behavior was approximated using CSS easing based on reference transitions: approximately 0.4-second spring behavior with bounce 0.2. Hero packs lift about 90px and scale to 1.2; primary fruit lifts about 30px and scales to 1.1; other layer effects use 1.1–1.2 scaling. These are visual approximations, not identical Framer spring simulations.

## 8. Responsive rebuild actions

- Replaced the fixed-width viewport with `width: device-width, initialScale: 1`.
- Removed the centered fixed-width root and resulting outer green gutters.
- Made actual hero, cream composition, and footer backgrounds full width.
- Retained centered desktop content and original desktop copy coordinates.
- Grouped artwork and copy into responsive sections.
- Used normal-flow two-column layouts at 768–1023px and stacked layouts below 768px.
- Scaled/repositioned hero logo, cartons, platform, fruit, branch, and controls individually rather than scaling the entire page.
- Added fluid typography, readable mobile wrapping, accessible controls, and a responsive footer grid.
- Removed the prototype notice and its scroll listener.
- Limited clipping to local decorative windows instead of masking a broken layout with global overflow hiding.
- Kept product aspect ratios intact.

Important asset decision: the six original desktop pack files are intrinsically cropped. CSS cannot recover their missing content. Below 1024px, `<picture>` switches to the supplied complete render of the same product, with CSS rotation to retain the tilted visual style. Desktop still uses the original large cropped assets.

| Angled desktop asset | Compact source | Side on desktop |
| --- | --- | --- |
| `angled-pack-1.webp` | `tropical-nectar.webp` | Right |
| `angled-pack-2.webp` | `apple-drink.webp` | Left |
| `angled-pack-3.webp` | `mango-nectar.webp` | Right |
| `angled-pack-4.webp` | `mango-drink.webp` | Left |
| `angled-pack-5.webp` | `peach-nectar.webp` | Right |
| `angled-pack-6.webp` | `tropical-drink.webp` | Left |

At 390px, the recorded heading size is 48px and body size 17px. All nine hero cartons and all six complete story renders remain within the viewport. The document height follows flowing content.

## 9. Wide-screen positioning corrections

The previous responsive version still positioned edge decorations inside the centered 1200px composition. At wider widths, this pulled cropped packs and the branch inward. The correction separates two positioning systems:

- **Content:** centered, responsive, maximum-width layer.
- **Edge decoration:** full-width section/viewport positioning.

Specific changes:

1. Made `.composition` full width while preserving the desktop vertical design extent.
2. Added `ContentLayer`, centered at up to 1200px, for copy, benefits, and non-edge decorative placements.
3. Added `EdgeArtwork` wrappers around all six large packs, using their original vertical positions and dimensions.
4. Anchored each pack with a small negative inset: `clamp(-100px, -4vw, -40px)` on the relevant side.
5. Kept desktop widths at the original artwork sizes, scaling down for smaller desktop widths.
6. Moved the branch out of `.hero-scene` and made it a direct child of the full-width hero, at x=0. Desktop width is `min(22vw, 264px)`.
7. Applied edge/full-width placement to associated mango pieces, swoosh, and splash windows.
8. Corrected splash positioning after the moved packs exposed hard image boundaries that had previously been hidden. Pink/orange/final splash ends now remain outside the visible content area; the red wave spans the full width. Product packaging is not stretched.
9. Set wrappers to `display: contents` in compact layouts so existing mobile/tablet flow is preserved.
10. Fixed a temporary mobile grid regression caused by the new wrapper structure by resetting benefits grid placement. Rechecked the original mobile heading positions and document height afterward.

The desktop content remains independently centered. Do not re-parent edge packs or the branch back into the centered scene during future refactoring.

## 10. Water-droplet behavior

Each droplet is a separate `Droplet` component with a local `falling` boolean. There is no shared trigger, timer-based physics loop, or external physics dependency.

Trigger requirements:

- Actual pointer entry with `event.pointerType === "mouse"`.
- Viewport width at least 1024px.
- `(hover: hover)` and `(pointer: fine)`.
- `(prefers-reduced-motion: no-preference)`.
- The droplet is not already falling.

The transparent source images have substantial padding. Each gets a small elliptical hit area aligned with the visible water, expressed as percentages `[x, y, width, height]`:

- Small: `[42, 42, 19, 16]`.
- Medium: `[22, 28, 50, 39]`.
- Large: `[5, 6, 85, 83]`.

Hovering empty padding does not trigger the fall.

Animation details:

- Total cycle: 1500ms.
- Falling phase: approximately 975ms.
- Acceleration easing: `cubic-bezier(0.4, 0, 1, 1)`.
- Fall distance: 220px for small/medium and 270px for large.
- Horizontal drift: deterministic ±9px, based on placement.
- Slight rotation and scale reduction; opacity stays high initially then fades.
- Hidden hold: approximately 255ms.
- Reset to the original location while invisible, followed by about 270ms fade-in.
- `onAnimationEnd` clears the state for the next interaction.

The stationary hit target stays active while the image moves; state blocks repeat triggers during the fall. Disabling/re-enabling the target during animation was found to cause repeated triggering under a stationary pointer, so that approach was removed.

One exact duplicate droplet placement is filtered by x/y/kind in `SippyHome.tsx` so an unchanged duplicate does not remain visible behind the falling image.

Touch/coarse-pointer views and reduced-motion preferences retain static droplets. The branch video separately pauses for reduced motion and resumes when that preference changes back.

## 11. Navigation, content, and accessibility

Navigation behavior:

- Menu button toggles open/closed state and exposes `aria-expanded` and `aria-controls`.
- Closed items are inert; Escape closes the menu.
- Contact scrolls to `#contact` in the footer and closes the menu.
- Home and the home icon link to the live Framer group root.
- English is the current language; Dari and Pashto link to their live reference homepages.
- FAQ is plain text, matching the lack of a source destination.
- Footer labels remain plain text; destination pages were not invented.

The product link mapping intentionally preserves the source, including unusual flavor/destination combinations:

| Hero product | Existing external path |
| --- | --- |
| Orange Nectar | `/spiiy-mango` |
| Peach Nectar | `/spiiy-mango` |
| Tropical Nectar | `/spiiy-mango` |
| Guava Nectar | `/spiiy-guava` |
| Chaunsa Mango Nectar | `/spiiy-mango` |
| Apple Fruit Drink | `/sippy-apple` |
| Mango Fruit Drink | `/sippy-trop` |
| Mango Colada Fruit Drink | `/sippy-trop` |
| Tropical Fruit Drink | `/sippy-trop` |

Base URL: `https://sippy.framer.website`. The spelling `spiiy-mango` is intentional because it is the actual reference path. The Explore Flavors CTA also links there. Do not silently “correct” these destinations without a new scope decision.

Benefits are actual text: No Artificial Sweeteners; No Artificial Flavours; Made with Real Fruit; Best Served Chilled; 200 ml Convenient Pack.

The footer retains `contact@g-bevs.com` and the reference's apparent placeholder telephone number `00 11 22 33 44 55`. No real number was invented.

Other accessibility measures include meaningful product alt text, hidden decorative graphics, visible keyboard focus, English document language, and reduced-motion handling. No formal accessibility certification was performed.

## 12. Verification performed and results

### Initial reproduction

- Full reference and local-page traversals, comparing hero, introduction, benefits, apple transition, mango, peach, final story, and footer.
- Desktop checks at 1440×900 and 1920×1080.
- Initial source-crop checks at 768×1024 and 390×844; these mobile behaviors were later superseded.
- Menu, Escape, hover effects, link destinations, image loading, and the then-present preview notice checked.
- TypeScript and production build passed.

### Responsive pass

All eight requested sizes were captured: 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, and 375×812.

Recorded findings:

- Full-width page/background/footer and no horizontal overflow.
- No broken or unloaded images after scrolling through the entire page to load lazy assets.
- At 390px, `document.documentElement.scrollWidth === window.innerWidth === 390`.
- Important text and product artwork remain visible.
- Mobile menu remains in bounds and supports toggle/Escape; Contact reaches the footer.
- Dari and Pashto destinations were clicked and verified, then browser Back returned locally.
- Five desktop text/benefit crops were compared against the saved pre-refactor 1440px local baseline. Reported changed-pixel fractions were 0–0.03% for those crops. This was a limited local-before/after comparison, not a claim of whole-page pixel identity to Framer.

### Latest edge/droplet pass

| Viewport | Left pack X | Right pack right edge | Branch X | Horizontal overflow |
| --- | ---: | ---: | ---: | --- |
| 1920×1080 | -76.80 | 1996.80 | 0 | None |
| 1600×900 | -64.00 | 1664.00 | 0 | None |
| 1440×900 | -57.59 | 1497.59 | 0 | None |
| 1280×800 | -51.19 | 1331.19 | 0 | None |
| 1024×768 | -40.95 | 1064.95 | 0 | None |
| 390×844 | Complete mobile artwork in flow | Complete mobile artwork in flow | 0 | None |

Negative left coordinates and right edges beyond the viewport are intentional for cropped desktop decoration, contained by local clipping windows. They do not produce a page-level horizontal scrollbar.

Additional findings:

- First left/right pack widths remain 644px/626px at 1280px and above; they scale down at 1024px.
- Centered text and benefit coordinates remain unchanged relative to their content container.
- At 390px, the prior heading Y positions and approximately 5998px document height were retained.
- All six sizes had zero broken/unloaded images after full traversal.
- 1440px and 1920px captures were visually compared at matching page coordinates; packs remained attached to outer edges and splash boundaries no longer stopped in the center.
- Individual droplets begin from their original positions without an immediate jump.
- Two droplets were triggered in succession and observed falling independently.
- Both returned to opacity 1 with no transform, and a respawned droplet could trigger again.
- A stationary pointer did not continuously retrigger a droplet.
- At 390px, all droplet hit targets were disabled.
- Reduced-motion protection was verified in implementation; the OS preference was not physically toggled during the recorded last interaction check.

The final TypeScript check and production build passed after the duplicate-droplet correction. The build statically rendered `/` and `/sippy-home-english`. The test viewport override was reset and the local homepage left available for review at the end of that session.

These are desktop-browser viewport checks, not physical-device or broad cross-browser certification. There is no Sippy automated test-suite script in package.json; browser evidence and build/type checks should not be described as an automated end-to-end suite.

## 13. Evidence and documentation index

All paths below are relative to the Sippy project root.

| Artifact | Purpose |
| --- | --- |
| `README.md` | Run instructions and current implementation overview |
| `docs/AUDIT.md` | Original source audit and asset availability |
| `docs/INITIAL-VISUAL-QA.md` | Initial reconstruction comparisons; historical mobile/notice behavior |
| `docs/VISUAL-QA.md` | Responsive-pass changes and verification |
| `docs/EDGE-DROPLET-QA.md` | Latest positioning/interaction report with screenshot links |
| `docs/asset-manifest.json` | Asset provenance and original source locations |
| `docs/asset-optimization.json` | Raster optimization measurements |
| `docs/responsive-checks.json` | Eight-size responsive measurements |
| `docs/desktop-comparison.json` | Limited desktop baseline comparison results |
| `docs/screenshots/before-1440.png` | Pre-responsive local baseline |
| `docs/screenshots/responsive-*-hero.png` | Responsive hero captures |
| `docs/screenshots/responsive-*-full.png` | Responsive full-page captures |
| `docs/screenshots/mobile-menu-375.png` | Compact menu evidence |
| `docs/screenshots/edge-pass/viewport-checks.json` | Latest six-size measurements |
| `docs/screenshots/edge-pass/interaction-checks.json` | Droplet trigger/reset measurements |
| `docs/screenshots/edge-pass/*-hero.png` | Latest six-size hero captures |
| `docs/screenshots/edge-pass/*-full.png` | Latest six-size full-page captures |
| `docs/screenshots/edge-pass/1440-packs.png` | 1440px product-section crop |
| `docs/screenshots/edge-pass/1920-packs.png` | Same page region at 1920px |
| `docs/screenshots/edge-pass/droplets-independent.png` | Independent animation evidence |

The responsive report's exact-viewport Markdown table is empty in the current file; use its raw JSON and saved screenshots for the individual sizes. The latest edge report has a populated table.

Older audit/QA statements about preserving a fixed-width mobile crop or retaining a preview notice are historical. The responsive pass supersedes them, and the edge/droplet report supersedes prior centered-edge positioning and droplet hover scaling.

## 14. Run and verification commands

Run commands from the nested Sippy project, not the parent workspace:

```sh
cd "/Users/marketing/Downloads/Gulbahar VR website/sippy-homepage"
npm ci
npm run dev
```

The development script binds to 127.0.0.1:3000. Before starting a new server, check whether the intended Sippy server already occupies that port. A previously supplied local link is not proof that a server is still running weeks later.

Validation and production mode:

```sh
npm run typecheck
npm run build
npm start
```

Regenerate local raster derivatives only when appropriate:

```sh
npm run optimize-assets
```

The project includes `AGENTS.md` and `CLAUDE.md`. The Next.js agent rule requires reading relevant installed documentation under `node_modules/next/dist/docs/` before editing application code because this version may differ from remembered framework APIs. Follow those local instructions when continuing.

## 15. Known limits and continuation guidance

1. Visual fidelity is close, but not certified pixel-perfect. Recreated SVG icon paths, footer logo registration-mark details, video frame timing, font rendering, and CSS spring approximation can differ from Framer.
2. The user-authorized responsive behavior deliberately differs from the live site's desktop-crop behavior.
3. External product/language/group links are retained because those pages have not been rebuilt. The homepage is not a complete standalone multi-page website yet.
4. Footer labels without source destinations remain non-interactive. The source's apparent placeholder phone number needs a business-provided replacement before a broader release.
5. The Framer platform watermark was intentionally not reproduced. The prototype preview notice was explicitly removed by request.
6. No public deployment, physical-phone certification, broad cross-browser certification, or formal accessibility/performance audit is documented for this Sippy trial.
7. Do not use the unrelated parent app's hosting configuration or deployment pipeline for Sippy without establishing the intended deployment scope.
8. Keep original assets and the working responsive design. Do not restart from scratch or modernize the design in a continuation.
9. Preserve the two positioning systems: centered content and full-width edge artwork. Preserve compact `<picture>` replacements for the intrinsically cropped desktop packs.
10. When changing layout, compare at both 1440px and 1920px, then inspect 1024px, tablet, and 390px. Scroll the full page before checking lazy-image completeness or taking full-page evidence.
11. When changing droplet behavior, check direct visible-water hit detection, independent simultaneous falls, reset/re-entry, stationary-pointer behavior, and disabled compact/reduced-motion interaction.
12. For a future product-detail page, first obtain the user's actual scope, audit that page independently, and reuse existing asset/component foundations where appropriate. Do not infer new implementation authorization merely from the current browser URL.

## 16. Recommended AI continuation brief

You are continuing an existing Sippy Next.js homepage reconstruction. Work only in `sippy-homepage/` unless the user explicitly expands scope. Read this handoff, the latest QA report, the project instructions, and the relevant source files before editing. The English homepage, responsive refactor, viewport-edge decoration fixes, and per-droplet falling interaction are complete. Preserve the design and original assets. Historical mobile-crop and preview-notice decisions are superseded. The remaining pages and public deployment are outside the completed trial. Treat recorded QA as historical evidence and verify current runtime behavior when making further changes.
