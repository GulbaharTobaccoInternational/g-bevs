> Current implementation and validation: [Changes 3 — centered layout and visual correction report](changes-3/validation.md), [page/PDF checklist](changes-3/checklist.md) and [translation audit](TRANSLATION-AUDIT.md). The site now uses one centered 1200px canvas. Earlier reports and the implementation table below are retained as history; their older layout, source-asset and missing-content limitations are superseded by Changes 2 and Changes 3.

> Updated visual correction: [approved-reference reconstruction and validation](visual-correction/validation.md). The report below describes the earlier implementation and is retained as history.

# Reference and editable-artwork map

Reference: `https://sippy.framer.website/`, its three brand pages and the linked Apple, Mango, Guava and Tropical product pages. Supplied screenshots and both screen recordings were inspected. Recording contact-sheet evidence is retained at `docs/screenshots/cms-expansion/recording-frames.png`. The file inventory is in `full-asset-inventory.json`; original and optimized brand asset mappings are in `brand-asset-manifest.json`. Historical Sippy source/output mappings remain in `asset-manifest.json`.

## Page map and result

| Page / section | Reconstruction and editability | Remaining visual/content difference |
|---|---|---|
| Group landing | Three diagonal photographic brand panels, independent supplied packshots, CMS names and category labels, hover lift, responsive stacked panels | Simplified group masthead; not a pixel-identical Framer export |
| Sippy homepage | Existing landscape, display, fruit, edge artwork, branch video and independent falling droplets retained. Intro, story, benefits, links, footer and artwork sources use CMS data | Fixed decorative composition remains intentional. Long translations or extra hero products require preview review |
| Milano: Own the Energy | Text-free black/gold background reconstruction; supplied isolated can; actual HTML eyebrow, headline, subtitle, body and benefit labels | Background rays/smoke and icon geometry approximate the reference |
| Milano: Classic Energy | CMS title, prose, benefits and CTA with isolated can and CSS lighting | CSS ambience replaces the original flattened scene |
| Milano: Two Sides of Energy | Editable variant copy and available classic artwork | Clean green Milano can is missing; no fake green-can recoloring was created |
| Milano: Energy in Motion | Separate animated can instances and editable text | Lightweight CSS motion approximates the recording, not the original Framer timeline |
| Chillup: Live Chill / Live Loud | Text-free green stage/splash background; independent can and HTML copy | Background photograph reconstructed, not pixel-identical |
| Chillup: One Flavour / Pure Chill | Editable heading, benefits and product CTA; supplied upright can | Small original cutout limits large-screen sharpness |
| Chillup: The Chill Up Moment | Four source photos clipped above their baked captions; independent CMS headings/body beneath each photo | Caption-bearing original pixels remain in the source file but outside the rendered photo viewport; packaging lettering inside photographs remains |
| Chillup: Burst of Citrus | Editable text, supplied can, CSS lights/glow | CSS composition differs from source poster |
| Sippy product pages | Local URLs for all nine supplied packs, floating artwork, editable flavour word, next/previous and related products | Five products have no verified detailed source copy; their extra copy remains blank |
| Apple / Mango / Guava / Tropical detail | Verified reference descriptions and four editable benefit notes | Original benefit illustrations simplified to decorative symbols |
| Mango promotional panels | “Refreshment. That Fits Your Life” and “Good for You. Good for Every Day.” rebuilt as HTML headings/benefits with CSS gradients and isolated fruit/pack | Composition differs from flattened photographic banners; claims copied from supplied reference still require business approval before external release |
| Contact / FAQ / Terms / Careers / Offices / Regulations / Certifications / Permissions | Editable unpublished templates | Approved business content is missing; sample phone and Lorem Ipsum excluded |

## Exact residual flattened text

- All Sippy packshot names, ingredients, volume and claims printed on packaging in `public/assets/*-nectar.webp`, `*-drink.webp`, `angled-pack-*.webp` and original source masters.
- Milano packaging in `public/assets/brands/milano-can.webp`, `milano-tilted.webp`, `milano-motion.webp`; Chillup packaging in `chillup-can.webp` and `chillup-upright.webp`.
- Sippy and Chillup logo lettering (`public/assets/logo.svg`, `public/assets/brands/chillup-logo.webp`). These are brand artwork, not independently editable copy.
- Packaging/logo lettering inside Chillup lifestyle photographs. The lower marketing captions are hidden by a photo-only viewport and rendered separately as editable HTML.

These assets can be replaced from the CMS, but their printed lettering cannot be edited as text. A change to packaging requires an approved editable packaging master and a new render. None of the original full-page posters is used as a substitute for editable page text. Unused supplied screenshots/composites are reference material, not public website content.

## Generated background provenance

Imagegen was used only to remove text/cans from reference-inspired background scenes. Original references remain unchanged. Final masters:

- `source-assets/reconstructed/milano-background.png` (1536 × 1024), delivered as `public/assets/brands/milano-background.webp`.
- `source-assets/reconstructed/chillup-background.png` (1536 × 1024), delivered as `public/assets/brands/chillup-background.webp`.

Milano prompt intent: remove all letters, logos, navigation, icons and the can; preserve the black/gold light-streak corridor and smoke; keep the left 45% suitable for independent live text. Chillup prompt intent: remove all text, logos, navigation, icons and the can; preserve green stage lights, water splash and limes; keep the left 45% suitable for live text. The generated backgrounds were visually inspected for residual lettering. Product artwork was reintroduced from the supplied isolated assets, not regenerated.

The source and visual comparison demonstrate preserved palette/composition and genuine marketing-text editability. They do not establish pixel-perfect identity. There was no approved Dari/Pashto copy to compare visually; the CMS was tested with a temporary Pashto test word, discarded without publication.
