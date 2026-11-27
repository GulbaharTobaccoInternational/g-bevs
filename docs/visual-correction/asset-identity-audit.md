# Asset identity audit — visual correction

Read-only inspection of the 38 files in the supplied `Website elements` directory, 35 raster files in `source-assets`, and 46 raster/vector files in `public/assets`. Original files, frontend code, and database content were not changed. Contact sheets and individual image views were used; filenames alone were not accepted as identity evidence.

The PDF and live Framer reference determine which composition belongs in each section. This report identifies the available artwork and its limits; it does not claim that a subject match is a visual match.

## Path bases and measurements

- **Supplied** = `/Users/marketing/Downloads/G-Bevs Website/G bevs website elements/Website elements/`
- **Source** = `/Users/marketing/Downloads/G-Bevs Website/sippy-homepage/source-assets/`
- **Public** = `/Users/marketing/Downloads/G-Bevs Website/sippy-homepage/public/assets/`

Every path below is relative to the named absolute base. Bounds are `x, y, width, height`, in source pixels, enclosing alpha values greater than 8/255. They describe the visible artwork rather than the canvas box. An alpha channel does not imply that a background is transparent: both Sippy landscape images fill their entire canvas.

Full metadata and SHA-256 file hashes are in [asset-identity-inventory.json](asset-identity-inventory.json). Alpha bounds are especially important for the Milano logo, large Milano packshots, wooden base, and small droplets.

## Material findings

1. **Three distinct cut-mango identities exist.** Supplied `Sippy/Mango.png` and Source `mango-top.png` are the same bright, smooth cubed-mango composition, with minor pixel differences between versions. Source `mango-cut.png` is a darker, more photographic, low-angle cut mango. Source `mango-cubes.png` is another bright cubed mango with a different orientation and substantial vertical canvas padding. They are not interchangeable.
2. **The supplied Chaunsa Mango and Guava packshots have baked checkerboards.** `Sippy/Sippy Chaunsa Mango nectar.png` and `Sippy/Sippy guava Nectar.png` are opaque PNGs. Existing `mango-nectar.png` and `guava-nectar.png` are clean transparent versions and should be retained when their pack design matches the reference.
3. **Two Sippy orchard backgrounds are available.** `H1 BG Sippy.png` is the existing 4,338×3,000 landscape. The unused `Sippy Bg 2.png` is a different 26,568×9,609 panoramic composition. Cropping the former cannot reproduce every part of the latter.
4. **There is no isolated Chillup podium, Chillup splash/stage background, Milano orange trail/light background, or benefit-icon set in the supplied 38 assets.** The only Chillup images beyond logo/cans are four complete opaque promotional cards. Their photographs, central circular icons, thin green outlines, and captions are already flattened together.
5. **The current two brand background images are generated approximations.** Source `reconstructed/chillup-background.png` and `reconstructed/milano-background.png`, and their Public WebPs, are not original supplied artwork. No asset in this audit establishes them as faithful substitutes.
6. **Five Milano Classic can poses are supplied; only three were prepared for the current app.** The two unused large square canvases contain additional poses and considerable transparency. There is no green Milano variant in this asset set. Recolouring a black can would invent packaging.
7. **The Milano SVG logo contains extreme canvas padding.** Its letters occupy only about 55% of canvas width and 15% of height; positioning the raw SVG box as if it were tightly cropped will make the visible wordmark unexpectedly small.
8. **Existing WebP derivatives generally preserve the original canvas and transparency.** They do not eliminate the wooden base's empty upper half or the small droplets' padding. Some large originals are intentionally resized; these differences are listed below.

## Exact packshot and fruit map

| Identity | Supplied path | Existing Source / Public identity | Dimensions / useful bounds | Visual notes |
|---|---|---|---|---|
| Chaunsa Mango Nectar | `Sippy/Sippy Chaunsa Mango nectar.png` | `mango-nectar.png` / `mango-nectar.webp` | Supplied 903×1741, opaque; existing 572×1384, bounds 1,0,570,1384 | White lower carton, black horizontal Sippy band, mango fruit. Do not confuse with green Mango Fruit Drink. Supplied image contains checkerboard pixels. |
| Mango Fruit Drink | `Sippy/Sippy Mango juice.png` | `mango-drink.png` / `mango-drink.webp` | 687×1534; bounds 0,1,687,1533 | Green carton, large vertical Sippy lettering, single mango graphic. |
| Mango Colada Fruit Drink | `Sippy/Sippy Mango Colada juice.png` | `colada-drink.png` / `colada-drink.webp` | 687×1534; bounds 0,0,687,1527 | Green carton with mango cubes and coconut. |
| Tropical Fruit Drink | `Sippy/Sippy Mango Tropical juice.png` | `tropical-drink.png` / `tropical-drink.webp` | 687×1534; bounds 2,0,685,1534 | Green carton with mango, pink guava, orange. Filename is misleading: front label says Tropical Fruit Drink. |
| Apple Fruit Drink | `Sippy/Sippy apple juice.png` | `apple-drink.png` / `apple-drink.webp` | 687×1534; bounds 0,1,686,1533 | Green carton, vertical Sippy, red apple. |
| Guava Nectar | `Sippy/Sippy guava Nectar.png` | `guava-nectar.png` / `guava-nectar.webp` | Supplied 880×1787, opaque; existing 572×1384, full bounds | White lower carton, black horizontal Sippy band, green and pink guava. Supplied image contains checkerboard pixels. |
| Orange Nectar | `Sippy/Sippy Orange Nectar.png` | `orange-nectar.png` / `orange-nectar.webp` | 572×1384; bounds 0,0,571,1383 | White carton with whole/sliced orange. Supplied and Source PNGs are byte-identical. |
| Peach Nectar | `Sippy/Sippy Peach Nectar.png` | `peach-nectar.png` / `peach-nectar.webp` | 572×1384; bounds 0,0,572,1382 | White carton with red/yellow peach. Byte-identical supplied/source PNGs. |
| Tropical Nectar | `Sippy/tropical nectar sippy.png` | `tropical-nectar.png` / `tropical-nectar.webp` | 572×1384, full bounds | White carton, green grapes above black Sippy band, berries below. Distinct from Tropical Fruit Drink. |
| Bright cubed mango | `Sippy/Mango.png` | `mango-top.png` / `mango-top.webp` | 1335×1158; bounds 1,38,1334,1036 | Smooth bright yellow-orange cubes, round raised silhouette. Same artwork composition, small pixel differences. |
| Darker photographic mango | No matching supplied file in this folder | `mango-cut.png` / `mango-cut.webp` | 937×692; bounds 1,1,935,690 | Low-angle, broad oval cut, darker left side and photographic flesh texture. Original manifest points to Framer decorative asset. |
| Alternative cubed mango | No matching supplied file in this folder | `mango-cubes.png` / `mango-cubes.webp` | 1024×1024; bounds 2,130,965,749 | Different perspective/cube arrangement; transparent space above and below. Original manifest points to Framer decorative asset. |
| Red apple | `Sippy/Apple.png` | `apple.png` / `apple.webp` | 924×908; bounds 2,1,914,907 | Round red apple with water droplets. Byte-identical supplied/source PNGs. |
| Whole/sliced orange | `Sippy/Orange.png` | `orange.png` / `orange.webp` | 1143×805; bounds 0,1,1143,804 | Whole orange with two leaves and front cut half. Byte-identical supplied/source PNGs. |
| Guava grouping, supplied | `Sippy/Guava.png` | Not currently prepared | 1536×1024; bounds 232,188,1125,804 | Three fruits, front pink cut face, long pale stem/leaf; significant surrounding transparency. |
| Guava grouping, existing | No identical supplied file in this folder | `guava.png` / `guava.webp` | 1347×935; bounds 0,1,1347,933 | Similar subject but different fruit shape, wet texture, stem and leaf arrangement. Do not swap by filename alone. Original manifest points to Framer. |

### Pre-angled Sippy cartons

These are already tilted and cut off on one side. Applying an additional rotation can double the intended pose. All six Source PNGs are byte-identical to the named supplied file.

| Supplied path | Source / Public | Identity | Original dimensions |
|---|---|---|---|
| `Sippy/Sippy H2 1.png` | `angled-pack-1.png` / `.webp` | Tropical Nectar; grapes/berries | 757×1549 |
| `Sippy/Sippy H2 2.png` | `angled-pack-2.png` / `.webp` | Apple Fruit Drink | 827×1823 |
| `Sippy/Sippy H2 3.png` | `angled-pack-3.png` / `.webp` | Chaunsa Mango Nectar | 1393×3021 |
| `Sippy/Sippy H2 4.png` | `angled-pack-4.png` / `.webp` | Mango Fruit Drink | 1242×2748 |
| `Sippy/Sippy H2 5.png` | `angled-pack-5.png` / `.webp` | Peach Nectar | 1259×2730 |
| `Sippy/Sippy H2 6.png` | `angled-pack-6.png` / `.webp` | Tropical Fruit Drink | 769×1689 |

## Brand cans, logos and flattened cards

| Supplied path | Public derivative | Dimensions; alpha bounds | Visual identity / integration note |
|---|---|---|---|
| `Milano/Milano Can Interactive 1.png` | `brands/milano-can.webp` | 388×770; 2,0,386,770 | Black/gold Classic, nearly upright with a mild lean. |
| `Milano/Milano Can Interactive 2.png` | `brands/milano-tilted.webp` | 696×704; full canvas | Strong diagonal from bottom-left to top-right; illuminated gold lower rim. |
| `Milano/Milano Can Interactive 5.png` | `brands/milano-motion.webp` | 450×650; full canvas | Intermediate diagonal, silver side rim. |
| `Milano/Milano Can for AI.png` | None | 3840×3840; 795,233,2370,3430 | Large moderately tilted Classic can. Huge horizontal empty space; do not scale by square canvas alone. |
| `Milano/Milano Can tilterd.png` | None | 2048×2048; 105,312,1747,1345 | More horizontal diagonal pose with silver rim. Substantial empty vertical space. Filename spelling preserved. |
| `Milano/Milano Logo.svg` | None | SVG 640×411; visible glyphs 145,174,350,63 | Black serif MILANO wordmark; not a can or lighting layer. |
| `Chillup/Chillup 1 Can.png` | `brands/chillup-can.webp` | 460×705; full canvas | Leaning lemon/lime can, black lower ring and visible bottom. No pedestal or splash in the asset. |
| `Chillup/Chillup-h2-image.png` | `brands/chillup-upright.webp` | 240×651; full canvas | Upright slim can. No pedestal underneath; adding only this image necessarily omits a reference podium. |
| `Chillup/Chillup Logo.png` | `brands/chillup-logo.webp` | 791×595; 7,5,776,585 | Blue/white/green Chillup wordmark and lime shape, transparent exterior. |
| `Sippy/Sippy Logo.svg` | `logo.svg` | SVG 80×39; essentially full bounds | Green outlined Sippy wordmark. Byte-identical supplied/public SVGs. |
| `Chillup/ChatGPT Image Sep 15, 2026, 05_43_03 PM (1).png` | `brands/chillup-gathering.webp` | 1058×1487; opaque | Family meal, central people icon, green frame; “FOR EVERY GATHERING” plus body copy baked in. |
| `Chillup/ChatGPT Image Sep 15, 2026, 05_43_04 PM (2).png` | `brands/chillup-fresh.webp` | 1058×1487; opaque | Lemon/lime can and water; central droplet icon; “FRESH TO THE LAST SIP” caption. |
| `Chillup/ChatGPT Image Sep 15, 2026, 05_43_05 PM (3).png` | `brands/chillup-cool.webp` | 1058×1487; opaque | Ice bowl with cans/hand; central snowflake; “COOL IN THE HEAT” caption. |
| `Chillup/ChatGPT Image Sep 15, 2026, 05_43_05 PM (4).png` | `brands/chillup-together.webp` | 1058×1487; opaque | Outdoor group meal; central people icon; “BETTER TOGETHER” caption. |

The Chillup cards' first heading begins around source y≈913; a top crop ending before y=900 removes printed captions, but leaves the printed circular icon and border in the photograph. Cropping is not an extraction of a clean photo or independent icon. Keep CMS captions outside the printed text area.

## Background, branch, splash and support layers

| Exact path (base indicated) | Dimensions; alpha bounds | Identity and limitation |
|---|---|---|
| Supplied `Sippy/H1 BG Sippy.png`; Source `landscape.png`; Public `landscape.webp` | Source 4338×3000, filled; Public 2400×1660 | Blue sky, mountains, green grass, sun at right. Supplied/source originals byte-identical. |
| Supplied `Sippy/Sippy Bg 2.png` | 26568×9609, filled | Different ultra-wide orchard landscape; not equivalent to `landscape.png`. No prepared derivative. |
| Supplied `Sippy/_0002_Mango.png` | 3628×3331; 0,0,3628,3330 | Leafy hanging branch with whole mango fruits. No prepared still derivative. |
| Supplied `Sippy/_0003_Pomgrenate-Plant.png` | 4071×3313; full bounds | Leafy hanging branch with red pomegranates. No prepared derivative. |
| Supplied `Sippy/Base.png` | 10159×4964; 299,2272,9563,2275 | Two rough horizontal timber planks, small leaves at bottom. Upper 46% of canvas is transparent. Not a Chillup/Milano podium. |
| Source `wood-display.png`; Public `wood-display.webp` | 4096×2001, bounds 121,916,3855,918; Public 2048×1001, bounds 60,458,1928,459 | Same wooden support composition, with retained top transparency. CSS box center is not artwork center. |
| Source `grass.png`; Public `grass.webp` | 4096×223 / 2048×112; filled bounds | Very thin grass strip with alpha at upper edge. |
| Source `mango-burst.png`; Public `mango-burst.webp` | 1920×1920; 106,42,1704,1878 | Orange liquid burst rising from a shallow pool. Does not contain fruit or packaging. |
| Source `mango-swoosh.png`; Public `mango-swoosh.webp` | 1403×1121; 0,27,1379,1058 | Yellow/orange curved liquid crescent and droplets. |
| Source `orange-splash.png`; Public `orange-splash.webp` | 1756×677; 0,9,1756,656 | Horizontal yellow/orange liquid wave. |
| Source `red-splash.png`; Public `red-splash.webp` | 939×606; 0,5,939,588 | Red curved liquid wave; taller raised crest on right. |
| Source `bottom-splash.png`; Public `bottom-splash.webp` | 1774×533; 0,1,1774,519 | Wide red liquid ribbon, shallow central splash. |
| Source `pink-splash.png`; Public `pink-splash.webp` | 3840×1102, bounds 1,4,3839,1098; Public 2048×588 | Wide pale pink liquid wave. |
| Source `drop-large.png`; Public `drop-large.webp` | 130×146; 7,9,115,132 | Large near-circular refractive droplet. |
| Source `drop-medium.png`; Public `drop-medium.webp` | 130×146; 28,40,71,67 | Small flattened droplet, retains same large canvas as other droplets. |
| Source `drop-small.png`; Public `drop-small.webp` | 130×146; 53,61,26,24 | Tiny circular droplet centered in mostly empty canvas. Preserve its validated sizing logic. |
| Source `reconstructed/chillup-background.png`; Public `brands/chillup-background.webp` | 1536×1024; opaque | Generated green lights, splash, floor reflection and limes. No product, podium, text or icons. Original source provenance not established. |
| Source `reconstructed/milano-background.png`; Public `brands/milano-background.webp` | 1536×1024; opaque | Generated black/gold radial light-trail scene. No product, text or icons. Original source provenance not established. |

## Derivative checks and remaining layers

- Public `angled-pack-3.webp`, `angled-pack-4.webp`, `angled-pack-5.webp` are resized to 944×2048, 926×2048 and 944×2048. Other angled packs retain original dimensions. They preserve the supplied poses and alpha.
- Other original-to-WebP size changes are the landscape, wooden base, grass, and pink splash listed above. Brand can derivatives retain the dimensions of their selected small originals; unused large Milano sources may offer better source resolution after reference pose matching.
- Existing Source decorative assets absent from the supplied folder have documented Framer URLs in `docs/asset-manifest.json`. This provides provenance, not proof of correct current placement.
- Public `mango-branch.webm` is the existing reference-derived animated branch, documented in the same manifest. It is a video and outside the raster/vector bounds calculations. Preserve the existing validated animation unless a direct reference comparison establishes a defect.
- Missing clean layers include: group landing page brand backgrounds/separators/header badge; Chillup hero splash/stage and secondary illuminated podium; Milano hero orange energy trails/decorative lighting; independently editable source files for the flattened Chillup card icons/captions; and green Milano packaging.
- Missing layers should be retrieved from the original reference or accurately reconstructed from the documented source composition. A substitute with a similar subject is not a completed fidelity correction. Packaging lettering is part of the actual packshot and should not be erased or recreated as marketing copy.

Validation status: **asset identification and transparency audit complete; reference-to-section mapping remains the parent visual audit's responsibility.** No frontend or database edits were made for this report.
