# November corrections — final validation

5 November 2026. Continues the existing Next.js application and preserves the original project. The current correction briefs supersede the earlier all-brand droplet instruction and the earlier empty-translation policy. The latest accepted browser matrix is [verified-current.json](verified-current.json); preliminary captures and prior reports are retained as development history.

## Delivered corrections

- Sippy header controls align to the viewport's right edge with a connected dropdown, readable states, outside-click dismissal and keyboard/Escape support.
- Sippy story copy flows without the previous heading/body overlap. Grass edges blend into the source landscape; splash placements extend to viewport edges without exposed internal rectangular ends.
- Product heroes fill the available width. An independent grid host centers the authentic pack across LTR/RTL and reduced-motion rules.
- Shared brand-styled footers provide the original logos, brand navigation and actual product destinations. No contact details were invented.
- All 11 existing products have descriptions, illustrated features and two promotional sections. The nine Sippy products use the retained Mango scene banners or new fruit-specific layered compositions. No substitute packaging was generated.
- Eight transparent fruit compositions and eight transparent drink/splash scenes were generated using the built-in image tool. [Prompts](image-prompts.json), [asset provenance](generated-artwork.json), [visual asset review](generated-artwork-review.png), original PNG masters under `source-assets/generated-november/`, and optimized assets under `public/assets/generated/` are retained.
- Only Sippy mounts the droplet controller. Original home/benefit placements remain stable and scattered; size limits are centralized. Falling duration is 833 ms (1.8× the old speed), with independent motion, re-entry/reset guards, passive touch handling, narrow-screen/coarse-pointer automatic cycles, and reduced-motion/hidden-tab cancellation. No new droplet field remains on G-Bevs, Chillup or Milano.
- The CMS provides four primary tasks, visual page/product cards, named language tabs, section thumbnails and click-to-select preview, image replacement guidance, font samples, collapsed advanced controls, and publication confirmation. Roles and authentication are preserved.

## Language content and provenance

All 11 company PDF pages, its canonical AcroForm values and page widgets, and all five PowerPoint slides were reviewed. Originals, mapping and factual-review notes are in the [translation audit](../TRANSLATION-AUDIT.md).

The actual local database has **84 complete CMS editions**, with **60 published editions** belonging to existing public pages and shared content. The 1,518 field-source records comprise 66 company-PDF, 14 company-PowerPoint, 148 AI-corrected and 1,290 AI-translation records. Source/original/review metadata is normalized separately from public content and available to administrators. English, Dari and Pashto fields remain editable. Unapproved business-information templates remain unpublished.

The importer retains manual or unmatched edits and fills only blank/imported/designated seed fields. Its second run reported **0 imported, 0 preserved exceptions, 1,518 unchanged, 0 unmapped, 0 publication writes and 0 failures**. Reapplying generated artwork updated zero editions. Private pre-import backups and detailed audit logs are retained in `.data/translation-backups/` and `.data/artwork-backups/`.

## Executed checks

- Final production build and TypeScript passed.
- All **15 CMS tests** passed: fresh multilingual seeding/provenance, authentication/sessions, permissions, draft/publication separation, rollback, optimistic concurrency, incomplete-translation rejection, editorial metadata, font coverage, image validation, product/archive history and session revocation.
- **49 HTTP routes** passed across all three languages, plus authentication, CSRF, private-preview/files and unpublished-page checks. Draft/publication hashes matched after the final build and restart.
- The final isolated browser run recorded **360 unique checks**: 15 public pages × three languages × eight actual viewports. Every capture verified the URL, width and height before saving. Sizes: 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844 and 375×812. No document overflow, clipped headings, broken loaded images, unintended English fallback or locale mismatch was reported. Final files use the `verified-` prefix in [screenshots](screenshots/).
- Full mobile pages and lower sections were visually inspected across the product families; representative Dari/Pashto full pages are retained. [English mobile overview 1](screenshots/final-review-1.png), [overview 2](screenshots/final-review-2.png), [overview 3](screenshots/final-review-3.png).
- Product arrows, same-page English/Dari/Pashto switching and menu keyboard focus/Escape behavior were exercised. The final pack host measured a center delta of zero in the checked RTL desktop case.
- Desktop pointer interaction triggered two final smaller Sippy droplets simultaneously and both returned to rest. A narrow-screen observation sampled automatic falling/reset cycles without hover. Reduced-motion rules were reviewed in code; OS-level reduced-motion emulation was not performed.
- Authenticated essential CMS workflow was exercised: Sippy → Orange Nectar → Pashto → heading edit → decorative image replacement → private preview → Save Draft → confirmed Publish. Public heading/image and RTL state were verified after a production restart. The user approved this temporary local test; its original unpublished draft was restored afterward. The later permanent company/AI translation import was separately authorized by the new brief. The final CMS also showed populated Pashto fields, AI review labels and working private preview.

## Practical limits and review

AI-created or corrected Dari/Pashto needs native-language review; no professional linguistic certification is claimed. Company factual claims are preserved in the source review records; neutral public copy is used where verification is missing. Generated fruit/drink images are creative presentation assets, not ingredient or nutrition verification.

Product packaging and logos retain their authentic printed artwork. Marketing headings, descriptions, feature labels and buttons are HTML/CMS text; physical packaging lettering requires separate original packaging design files to edit. The retained Mango/brand background scenes contain integrated physical product imagery and reflections, so substantially changing a pack silhouette can require an accompanying scene replacement.

Original AI display lettering and exact recovered Framer animation curves were not supplied. Real editable fonts and reconstructed motion remain documented approximations. English desktop scene identity is retained; smaller screens and longer RTL copy use adapted flow layouts. Some live Framer reference backgrounds load incompletely; the PDF, source assets and retained settled reference views remain the visual authority.
