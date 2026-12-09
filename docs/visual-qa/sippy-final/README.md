# Sippy reconstruction review

9 December 2026

The Framer homepage establishes the order of all nine cartons. It links to four standalone compositions for Chaunsa Mango Nectar, Guava Nectar, Apple Fruit Drink and Tropical Fruit Drink. All seven available homepage language and product references were captured at 1200 × 900. The five additional product pages use their supplied carton photographs and the same measured composition. [Original Framer website](https://sippy.framer.website/)

## Product artwork

All 18 banners use one of two shared components. The English desktop banners measure 1140 × 444 CSS pixels within the centred 1200-pixel canvas, with a 27-pixel gap. At that width, the revised Chaunsa carton sits at (483, 180) and measures 222 × 540, compared with (484, 181) and 221 × 538 in Framer. Translated text flows independently of the artwork. Narrow screens stack the photography and copy. The local review includes each reference capture, before-and-after homepage/product heroes, overlays, full English/Dari/Pashto pages, a CMS screenshot and captures at the requested breakpoints. [All 18 banners](sippy-all-18-banners.webp) · [Artwork sources and generation prompts](artwork.md)

## Verification

- The production build, TypeScript checks and 26 automated tests passed.
- Chrome loaded 30 Sippy page editions at 10 viewport sizes, including 844 × 390 landscape. No missing images, text crossing the viewport, horizontal overflow or uncaught page errors were recorded.
- The actual editor rendered the first selectable text field in all 150 section-and-language combinations. The measured feature banner matched the public component in desktop, tablet and mobile previews. The local isolated database test saved a private change, reopened it, published it and restored the starting text and typography.
- Browser interaction checks covered all nine slider destinations, both wraparound directions, browser history, language switching on a product, brand navigation, independent fruit movement, hover, reduced motion and a droplet remaining hidden when revisiting a product.
- The PIN-protected HTTP check verified byte equality for 197 public files. Local working copies and existing public editions were migrated independently. Original publication revisions remain available.
- Added product copy and translations are marked for internal editorial review. Existing company text and manual overrides retain their source attribution. No new nutrition or ingredient claims were inferred from the imagery.

The full-resolution local gallery is `docs/visual-qa/sippy-final/index.html`. Browser review files, original generation masters and local database backups are excluded from the website deployment.
