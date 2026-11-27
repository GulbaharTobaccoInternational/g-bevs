# Changes 3 — centered layout and visual corrections

Completed locally on 5 November 2026. Design authority remains [the original Framer website](https://sippy.framer.website/), the supplied recordings and the five-page **G-Bevs changes 3.pdf**. This pass supersedes the unlimited-width layout from Changes 2.

## Result

The public website uses one centered **1200px maximum canvas**. At 1920px its left edge is 360px; at 1600px it is 200px. Dark side backgrounds are intentional: Sippy uses `#073116`, and the other brand canvases use black. Products, banners and internal coordinates stop expanding above 1200px. Smaller screens use responsive grids, natural text flow and proportional artwork rather than a transform applied to the whole page.

All 15 public pages and all three languages share `WebsiteShell`. The group landing, Sippy homepage, nine Sippy products, Chillup homepage/product and Milano homepage/product are included.

Before implementation, the complete working state was captured on local branch `checkpoint/before-changes-3-20261105`, commit `2c03e21b431d22334ef9ac90d2e2514842154458`. The checkpoint excludes credentials, the live database, dependencies and this pass's review captures. Work continues on `development`; no public deployment was performed.

## Reference review

Every PDF page was rendered at 180 DPI and visually examined, including the embedded screenshots and annotations. Pages 2 and 3 repeat the same correction panel. The page renders and extracted text are in [reference](reference/). The original Framer group, Sippy, Chillup, Milano and Apple layouts were measured and captured at 1920px before changing the shell; each uses a 1200px content canvas. See [reference measurements](reference/layout-measurements.json).

The complete supplied recording timeline was reviewed again using the retained Changes 2 contact sheets, including Chillup at approximately 49.5–61.5 seconds and Milano at 64.5–75 seconds. The live Chillup reference sometimes loaded incomplete artwork, so the PDF, supplied source scenes and recording were used together. The current local implementation was not treated as the design authority.

## Implementation

- **Shared coordinates:** `--site-unit: min(1vw, 12px)` keeps formerly viewport-based artwork, spacing, type and controls within the 1200px canvas. Existing vertical viewport behavior and responsive breakpoints remain where appropriate. Group-page environmental extensions and feathered wide-screen masks were removed; the original central artwork is retained. [Coordinate decisions](width-unit-decisions.json) and [final targeted audit](final-coordinate-audit.txt) record the scope. `viewport-audit.txt` is the initial, pre-correction inventory.
- **Structured campaign content:** Chillup and Milano use a copy container plus actual feature grids. Each feature article owns its icon, heading and description. The icon sprites reuse the authentic source scene's icon pixels. Their geometry stays physically LTR while individual text blocks use the selected language direction. The five-feature citrus band grows with its captions and remains inside the section. The original brush underline has a reserved area above the supporting paragraph.
- **Milano safe text zones:** Hero, Classic, variants and Motion copy follows normal vertical flow inside measured zones. Motion's copy ends at 25.7% of the canvas, before the first of the original five ascending cans. Classic has balanced feature columns. The two variants retain their original pack positions and separate labels. The decorative numeric marker displays `01` in Barlow Condensed in every language; its stored CMS value is unchanged.
- **Phones:** Copy and feature groups reflow below artwork. Clean hero backgrounds retain their brand lighting and add contrast behind lower copy. Hero titles stay in the physical left zone in RTL, with the original can on the right. Pure, Classic and variants use product-preserving source crops that remove obsolete baked icon/label areas. All cans remain recognizable and complete. The Sippy RTL intro reserves space for its floating mango.
- **Footers:** Authentic logos, readable links and a semantic Products group replace the old competing footer layout. The Sippy footer omits the unwanted generic G-Bevs label. Milano Classic is a child of Products. English, Dari and Pashto use the same physical grid and appropriate text direction. Decorative artwork stays above navigation.
- **Sippy splash:** The lower coral ribbon now has a crisp transparent reconstruction at its real 3:1 aspect, with its cut ends outside the canvas. The original 3840px pink splash was recovered for the other pink ribbon. The renderer upgrades only the original default slots; custom CMS media replacements are respected. No stored content or asset records were migrated.

## Visual verification

[Production measurements](production-checks.json), mirrored in [visual checks](visual-checks.json), contain **405 unique captures: 15 pages × 3 languages × 9 widths**. All were captured from the production build after scrolling the complete page to load and reveal its content.

| Viewport    | Page/language captures | Result |
| ----------- | ---------------------: | ------ |
| 1920 × 1080 |                     45 | Pass   |
| 1600 × 1000 |                     45 | Pass   |
| 1440 × 900  |                     45 | Pass   |
| 1280 × 800  |                     45 | Pass   |
| 1024 × 768  |                     45 | Pass   |
| 768 × 1024  |                     45 | Pass   |
| 430 × 932   |                     45 | Pass   |
| 390 × 844   |                     45 | Pass   |
| 375 × 812   |                     45 | Pass   |

The measured checks found no horizontal overflow, broken loaded images, clipped headings, feature groups leaving their campaign frame or feature/copy intersections. All shells equal `min(viewport width, 1200px)` and are centered. No footer contains the unwanted G-Bevs label. Water droplets remain confined to Sippy pages.

There are **729 passing wide-screen comparisons** of canvas dimensions, header/control/pack/footer dimensions and relative horizontal positions, plus campaign frame and feature geometry, against the 1920px baseline. These comparisons cover 1600, 1440 and 1280px in all languages. [Matrix summary](matrix-summary.json), [wide-screen comparisons](wide-invariants.json).

Measurements were supplemented by actual image inspection. Every page in every language was reviewed top to bottom at 1920, 768 and 390px. The 390px pages were split into 1250px-high strips so text and artwork could be inspected at useful scale. Native crops were also inspected for the circled Chillup/Milano sections, Sippy splash/footer, 375/430px feature flow, phone hero/variants and menus. Earlier visual checks also covered representative 1600, 1280 and 1024px brand sections.

The screenshot review exposed and led to corrections for RTL grid reversal and duplicated icons, tablet sidebar row drift, Motion text reaching the smallest can, mobile hero text moving over cans, obsolete mobile baked labels, the citrus paragraph crossing its brush underline and the Sippy RTL mango/intro collision. Captures affected by each correction were refreshed. A clean measurement report alone was not used as visual approval.

Evidence is in [screenshots](screenshots/):

- `final-{locale}-{page}-{width}.png`: all 405 full-page production captures.
- `desktop-{locale}-overview-{1..3}.jpg`: 45 desktop page overviews.
- `tablet-{locale}-overview-{1..3}.jpg`: 45 tablet page overviews.
- `flow-390-{locale}-{1..10}.jpg`: all 45 phone pages in sequential image strips.
- `proof-*`: native section crops and interaction evidence.

Files beginning `first-`, `review-` and earlier `tablet-` section crops retain intermediate diagnosis and can show resolved defects. The `final-*` captures and explicitly named proof images are the final evidence. The helper scripts are documentation tools and do not ship in public UI.

## Functional verification

- **Production build and TypeScript:** passed. Final build ID: `l8zIhLhPxGXMntkGyUaF-`.
- **CMS suite:** all 15 tests passed after the component changes. Subsequent changes were CSS spacing and documentation only.
- **HTTP smoke:** all 49 routes passed. Authentication, CSRF, private previews, private-file protection and unpublished-template behavior passed.
- **Restart persistence:** the authenticated draft/publication hash still equals the recorded baseline after rebuild/restart. All **84 CMS editions** are retained; this pass did not save or publish content changes.
- **CMS browser check:** opened Guava Nectar in Pashto, edited the Product information heading, saw the unsaved text in the 390px private preview, then discarded it. The original heading returned and Save Draft became disabled. [Preview evidence](screenshots/proof-cms-pashto-preview.png).
- **Public controls:** the 375px Pashto Milano menu and English Sippy menu fit inside the viewport and close with Escape. English language switching stays on Milano. Pashto Apple → next Mango Drink → previous Apple uses the correct locale and authentic pack.
- **Droplets:** two independent source droplets on the centered 1920px Sippy page entered `falling` independently; the first became `gone`, stayed gone on re-entry and both reset on real refresh. The existing 1.8× motion speed, automatic small-screen mode and text-path protection are retained.
- `git diff --check` and Prettier checks on the changed frontend files passed.

The local production server is left running at [website](http://127.0.0.1:3000/en) and [Content Studio](http://127.0.0.1:3000/admin). The parent-folder **Start G-Bevs Website.command** launcher remains available after a Mac restart. Localhost works while its server process is running.

## Image provenance and practical limits

One image was generated in this pass using **built-in image generation**, editing the supplied coral ribbon reference. No API-key/CLI image fallback was used. [Exact prompt](image-prompts.json), [asset metadata](generated-assets.json).

| Asset              | Saved master / web file                                                                               | Status                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Lower coral ribbon | `source-assets/changes-3/bottom-splash-crisp.png`; `public/assets/reference/bottom-splash-crisp.webp` | 2172 × 724, transparent; reconstructed liquid detail |
| Pink ribbon        | `public/assets/reference/pink-splash-hires.webp`                                                      | 3840 × 1102, transparent; recovered original source  |

The generated ribbon preserves the source's color and flowing composition, but its liquid pixels are a reconstruction. Existing packaging, logos and approved full-size campaign scenes were not regenerated in this pass. Prior product-specific generated banner variants and independent motion approximations remain as documented in Changes 2. This is a faithful responsive reconstruction, not a pixel-identical export of Framer's animation timeline. Company translations and their review provenance remain unchanged; native-language editorial approval remains separate from layout verification.

No external hosting, production publication, account creation or business-content changes were performed.
