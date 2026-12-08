# Milano visual review

8 December 2026. All eight PDF artboards were rendered from the supplied Milano master. English and Pashto were compared at the native 1672 × 941 canvas with matching Chrome screenshots and 50% overlays. Dari was reviewed against the same artwork and its own published copy. The six small images below are included in Git. Full-resolution captures and the interactive gallery are kept in this folder on the review computer and excluded from deployment.

| Section | What was checked and corrected |
| --- | --- |
| [Own the Energy](review/own-the-energy.webp) | The tilted can stays on the first phone screen. The slogan, accent and four benefit rows keep their text together when it wraps. |
| [Classic Energy](review/classic-energy.webp) | The outlined number and rule stay together. Supporting copy remains readable on phones. Each separator sits between equal feature columns. |
| [Two Sides of Energy](review/two-sides.webp) | Separate crops of the original background place each can on its own light beam. Each description stays with its product. The contact label and arrow remain together in both writing directions. |
| [Energy in Motion](review/energy-in-motion.webp) | The original five positions and rotation are shared across sizes. The arrow and cans are scaled together on phones and tablets. |

Each desktop image shows the PDF on the left and the browser on the right, with English above Pashto. The [390-pixel phone](review/390.webp) and [768-pixel tablet](review/768.webp) sheets show English, Dari and Pashto from left to right, including the footer.

## Verification

- Tested 1920 × 1080, 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 430 × 932, 390 × 844, 375 × 812 and 844 × 390. The PDF canvas was also tested.
- The logo, navigation and nine product images retained their positions when switching languages at each width. Browser text ranges showed no collisions with cans, clipped cans or horizontal overflow. Compared all four sections visually in all three languages.
- Exercised the segmented language control, keyboard and touch menu, both brand links, the contact anchor and the localized return-to-top link. Sippy remains restricted.
- Verified both brands in the actual CMS iframe, all four sections and all three languages, three device modes and full-screen mode. An iframe readiness fix also covers reopening a cached preview. Tested a larger body font, a longer Pashto heading, draft isolation, reload, publish and restoration against a separate local QA database. The shared staging editions were left unchanged.
- Compared the previous staging release with the corrected local production build using the same Chrome renderer, viewport and font settings. All six Chillup screenshots and all 138 measured DOM elements per capture matched exactly.
- TypeScript, all 24 automated tests and the production build passed. The HTTP smoke test checked the PIN gate, scoped CMS access and byte equality of 182 deployed files. See [machine-readable results](verification.json).

## Known differences

The available Noto Naskh Arabic font has different glyph shapes from the PDF’s Adobe Arabic. The supplied Bahij heading font was retained. The second motion can retains the proportions of the original source image, while the PDF widens it by about 5%. The gold language selector and hamburger remain available even though the PDF omits them. The published contact settings contain no phone number or email, so the existing contact button leads to the footer.

## Repeating the browser checks

Start the production build, provide the existing site PIN privately, and run `node --env-file=.env.local scripts/qa-milano-browser.mjs` with Playwright Core and Chrome available. Set `PLAYWRIGHT_MODULE` if Playwright Core is installed outside the project. Set `QA_ORIGIN` to check a different staging host. This check only reads public pages and previews after signing in.
