# Changes 2 — reconstruction and visual validation

5 November 2026. This is the current correction report; earlier reports remain historical. The existing application, database, translations, authentication and publishing workflow are retained. The production server is running locally at http://127.0.0.1:3000, with Content Studio at `/admin`.

## Reference evidence

All three reference sources were inspected before visual implementation:

- **Correction PDF:** all six pages rendered at 180 dpi and visually reviewed. Page 3's small banner collections were extracted/enlarged. See [rendered references](reference/) and [enlarged banners](reference/pdf-banner-references.png).
- **Original live site:** https://sippy.framer.website/ — group gateway; Sippy home in English, Dari and Pashto; linked Apple, Mango, Guava and Tropical products; Chillup and Milano in all three languages. The original exposes four linked Sippy detail pages and no separate linked Chillup/Milano detail pages. Menu opening/closing and Apple → Tropical navigation were exercised. [Menu evidence](reference/live-original-menu-open.png), [next product](reference/live-original-next.png), [observed links](reference/live-links.json).
- **Recordings:** both available MOV files are byte-identical: 75.52 seconds, 1196×876, approximately 50.89 fps. Reviewed 25 frames throughout and 20 detailed frames from 29.5–36 seconds. [Full timeline](reference/recording-overview.jpg), [slider timing](reference/recording-timing.jpg). The original is `G bevs website elements/Fulll website screen recording.mov` in the parent project folder.

At 30–30.5 seconds Mango introduces individual fruits. At 31.5–33 seconds Apple introduces the carton, left fruit, upper-right fruit and lower-right fruit. Mango replays at 33.75–35 seconds. Frames at 36–40.5 seconds establish detail/banner proportions; 46.5 seconds the diagonal group layout; 49.5–61.5 seconds Chillup; 64.5–75 seconds Milano. Frames from 7.5–25.5 seconds establish splash, pack and footer relationships.

Several live backgrounds loaded incompletely; initial entrance frames can also appear black. Settled source artwork, PDF and recording resolve those cases. Live droplet hover/drag did not reveal an unambiguous fall sequence, so exact original droplet timing is not claimed. The latest explicit requirement, **fall once and remain gone until refresh**, supersedes the previous reset behavior.

## Delivered corrections

- All nine Sippy sliders use a centered, fully visible authentic carton and three separate fruit elements. Fruit piles are confined to the lower promotional system. The carton entrance lasts 650ms; fruit entrances last 700ms with 120/380/620ms delays. Pointer movement affects individual fruits. Next/previous navigation replays the entrance for the new product.
- Tropical Nectar includes green apple, orange and guava, with no peach reuse. Orange and Guava use recovered original individual fruit assets. The final [nine-slider comparison](screenshots/all-nine-sliders.png) was visually inspected.
- Sippy grass uses one continuous sheet. Responsive splash windows reach viewport edges, including the two-column tablet composition. A high-resolution continuous red splash replaces the low-resolution source. Decorative sections clip before the footer. [Responsive full-page comparison](screenshots/sippy-responsive-final-review.jpg).
- Droplets mount only on Sippy, use small fixed placements and check actual text lines/controls with a 10px safety gap. Independent falls become invisible after about 542ms within an 833ms lifecycle. Consumed drops remain hidden across cancellation, rerender and pointer re-entry until refresh. Unsafe placements/paths are suppressed; reduced-motion and hidden-tab behavior are handled.
- Both Sippy banner types share consistent dimensions, margins and corners: dark-green angled-carton/fruit/ice/splash artwork, and bright flavour-specific glass/fruit/splash scenes. Original artwork is retained where available. Marketing headings and feature labels remain live CMS HTML; raster marketing text is outside the artwork viewport or masked. [Nine-product banner comparison](screenshots/all-nine-banner-review.jpg).
- Logos, language controls, menus, cartons and decorative coordinates retain their physical positions across languages. Only text direction, font, wrapping and alignment change. Narrow RTL dropdowns stay within the viewport. The final non-Sippy product header font line-box discrepancy was corrected.
- Group, Chillup and Milano retain the authentic central scene at a maximum 1200px foreground width; reconstructed environmental backgrounds extend to the sides. Products are not enlarged to fill widescreen space. Group diagonal separators continue through the extension. Initial rectangular seams and mismatched horizons were found in visual review and corrected. Brand compositions remain layered in Dari/Pashto. Milano's black subtitle patch and an actual subtitle/body collision were removed.
- Ordinary content managers see text, typography, language, large preview, save and permitted publishing controls. Media/layout/page configuration and technical/source administration are excluded from their editor. Administrators retain these capabilities in collapsed settings. Desktop editing allocates about 30% to fields and 70% to preview; page and section choices follow website order. [Production CMS](screenshots/cms-final-production.png), [typography and preview](screenshots/cms-typography-final-production.png).

## Executed verification

| Check | Result and evidence |
|---|---|
| Production build and TypeScript | Passed after the final CSS correction (`npm run build`). |
| CMS regression suite | All 15 tests passed: multilingual seeding/provenance, authentication, permissions, sessions, draft/publication separation, revisions, concurrency, translation validation, typography coverage, image validation and archive history. |
| HTTP and security | All 49 public routes passed; authentication, CSRF, private preview/files and unpublished templates passed. |
| Restart persistence | `node scripts/http-smoke.mjs --compare` passed after the final build and production restart. Hash includes all 84 drafts, versions, content and publication pointers. |
| Responsive matrix | **360 unique records:** 15 public pages × 3 languages × 8 actual viewports. No horizontal document overflow, clipped headings or broken loaded images. URL and actual dimensions verified before capture. [Results](visual-checks.json). |
| Viewports | 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812. Full-page captures include the footer and loaded lower artwork. |
| Language geometry | **3,840 measured comparisons**, where the header/logo/controls/pack/stage exists, with no differences above 1px. [Geometry report](language-geometry.json). |
| RTL menus | Sippy, Chillup and Milano in Dari/Pashto at 375×812: dropdowns inside viewport. Product dropdown, Escape/focus return, same-route language switching and next/previous navigation also exercised. [Menu bounds](menu-checks.json). |
| Slider animation | 48 real computed-style samples and staged captures verified carton first, then left/upper-right/lower-right fruits. Fruit opacity was approximately 0.31/0/0 at 246ms, 0.96/0.66/0 at 586ms, and 1/1/0.97 at 1133ms after initiating reload; all settled by 1.64s. Sampling includes browser/navigation overhead. [Samples](animation-samples.json), [early](screenshots/entrance-stage-5.png), [middle](screenshots/entrance-stage-17.png), [settled](screenshots/entrance-stage-41.png). |
| Droplets | Two distinct droplets fell simultaneously, became hidden, stayed gone after pointer re-entry and reset only on refresh. [Falling](screenshots/droplets-once.png), [gone](screenshots/droplets-gone.png). Seven swept-path/text-collision geometry assertions passed. No droplets on non-Sippy matrix pages. |
| CMS | Guava → Pashto → Product information and the large private preview verified. An unsaved test word appeared in preview, then Cancel/Discard restored the original. No test content saved or published in this pass. Production CMS captured again after restart. Ordinary-role UI restrictions reviewed in source; server permissions covered by tests. |
| Diff hygiene | `git diff --check` passed. No deployment, commit or push performed. |

Captures use `screenshots/final-{locale}-{page}-{width}.png`. The [defect and page checklist](checklist.md) links representative final views. Mobile overview sheets for all 15 pages in each language, desktop slider/banner galleries, tablet brand comparisons and targeted RTL crops were actually visually inspected. The matrix is not a substitute for image review. Final fruit refinements were rechecked at desktop/tablet/mobile sizes; all 48 affected non-Sippy product captures were refreshed after the last header adjustment.

## Content preservation and provenance

The local database retains **84 complete CMS editions**, **60 public editions** and **1,518 field-source records** (66 company PDF, 14 company PowerPoint, 148 AI-corrected and 1,290 AI-translation). This pass changes media references and rendering, not published copy. The media-only migration preserves pending editorial drafts and updates only the corresponding public media baseline rather than publishing pending wording. Reapplying the finished migration reported zero changes. Private backups are under `.data/changes-2-backups/`; credentials and database remain private.

Seven images were generated through the built-in image tool: three environment-only wide backgrounds, three individual fruit cutouts and one continuous red splash. [Exact prompts and mode](image-prompts.json), [generation records](generated-assets.json). PNG masters are in `source-assets/changes-2/`; optimized WebP files are in `public/assets/reference/`. Two additional individual fruits and six banner scenes were recovered from observed original Framer asset URLs. Authentic supplied packaging and logos were retained.

## Practical differences and limits

Recorded choreography was reconstructed; exact original Framer easing curves were unavailable. Four Type A products retain original 3D artwork; five use the authentic front pack with CSS perspective/beveled side depth because matching side-panel renders were unavailable. These are visual approximations, not new packaging designs. Environmental side extensions are generated continuations rather than recovered original panoramas.

Packaging/logo lettering remains part of the authentic artwork. Other visible marketing text remains editable. Older unused fields remain in the database for history/compatibility and are hidden from ordinary Sippy editors when their text is not rendered. Ingredient, nutrition or health approval is not implied by creative imagery or copy.

Reduced-motion behavior was reviewed in source; native OS reduced-motion emulation was not performed. AI-created/corrected Dari and Pashto still need native-language review; see the [translation audit](../TRANSLATION-AUDIT.md). The local site has not been published externally.
