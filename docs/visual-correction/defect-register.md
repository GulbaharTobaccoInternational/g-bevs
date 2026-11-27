# Visual correction register

Authority: the three-page `Sippy issues codex.pdf`, right-hand comparison images, and https://sippy.framer.website/. Inspected all three rendered PDF pages and the original landing, mango, Chillup and Milano pages before frontend edits. Exact Framer assets recovered with browser pageAssets; unmodified files and URL manifests retained in `source-assets/framer-original/`.

## Diagnosis

The previous renderer applied one generic two-column template to substantially different art-directed compositions. It replaced exact scenes with generated alternatives, substituted Unicode symbols for artwork, added CTAs and a universal CSS plinth, and gave product pages an unrelated full-width header. Several asset names were matched by subject rather than visual identity. CMS capability was preserved, but visual validation did not adequately compare the approved compositions.

| ID | Page / section | Incorrect implementation | Required reference | Root cause | Correction | Validation |
|---|---|---|---|---|---|---|
| G01 | Group scene | Three almost vertical strips, unrelated backgrounds, oversized packs | 1200×800 desktop composition; orchard, concert and blue/orange stage; steep green diagonals | Generic grid and generated backgrounds | Recover exact scene, preserve geometry and product coordinates | Corrected; visually checked |
| G02 | Group header | Separate G-Bevs navigation and large heading | Floating black rounded badge, green border, Gulbahar logo, divider, Gruppo BEVERAGES | Generic header | Dedicated CMS-backed badge | Corrected; visually checked |
| G03 | Group links | Extra brand headings and arrows | Three black rounded pills, grey outlines and exact labels near bottom | Invented UI | Restore reference buttons and hit areas | Corrected; visually checked |
| S01 | Sippy home languages | Misaligned labels and nested box | Compact aligned three-segment control beside menu | Existing direct-child CSS no longer matches nested CMS component | Correct nested control geometry | Corrected; visually checked |
| S02 | Mango hero layout | Full-width generic stage/header, large floating pack | Cream exterior, 1200×800 stage, logo inside upper left, round green menu, centered 221×538 pack at x484/y181 | Generic product template | Dedicated responsive measured stage | Corrected; visually checked |
| S03 | Mango fruit | Two dark photographic wedges | Bright rounded cubed mango left and two independently moving fruits right | Wrong asset identity | Exact recovered fruit images and correct count/scale | Corrected; visually checked |
| S04 | Mango motion/text | Generic bobbing, mixed-case background heading | Independent interactive fruit movement, reset states, uppercase 107px Poppins marquee behind pack | Unverified generic animation | Observe reference transforms and recording, reproduce with reduced-motion support | Implemented and exercised; exact curves approximated |
| S05 | Mango content | Duplicate title/body, generic symbols | Prata 46px green heading, Poppins 28px body, four exact illustrated benefits, Tilt Warp labels, cream background and droplets | Generic details renderer | Restore exact illustrated columns and hierarchy | Corrected; visually checked |
| S06 | Mango green panel | Broad lime panel, small generic pack/right | Rounded dark green panel, original pack/fruit/splash at left; white serif copy and orange outline icons at right | Invented composition | Exact scene with lettering removed; editable HTML overlay | Corrected; visually checked |
| S07 | Mango orange panel | Ochre full-width block, no glass, large translucent pack | Rounded orange panel; left white serif title and five icons; right juice glass, straw, mango and splash | Missing original asset | Exact recovered scene; editable text; preserve cream gap | Corrected; visually checked |
| C01 | Chillup hero | Generic italic font, incorrect logo, arbitrary copy proportions | Brush LIVE / huge green CHILL / LIVE LOUD, source icon treatments, exact splash scene | Shared brand template and substitute scene | Dedicated measured layout; source scene, appropriate real brush font | Corrected composition; font approximation documented |
| C02 | Chillup can hole | Black ellipse under can | Can integrated directly in splash | Unconditional `.product-plinth` element, not image transparency | Remove generic plinth; retain original splash layer | Corrected; visually checked |
| C03 | Chillup secondary | Can left, flat ellipse, extra LEMON & LIME CTA | Left brush copy/three icons, center upright can on thick luminous podium, right three benefits | Generic reversed grid; missing source scene | Recover exact podium scene; remove invented CTA; restore three-column composition | Corrected; visually checked |
| N01 | Dropdown | Dark green text on dark background | Readable pale text, clear active/hover/focus, keyboard and touch access | Inherited theme color | Explicit menu colors and interaction checks | Corrected; visually checked |
| M01 | Milano hero | Generic gold tunnel, unsuitable font/spacing | Original dark industrial perspective and light trails, large tilted can, condensed typography | Substitute background/general renderer | Source scene and measured editable type | Corrected composition; font approximation documented |
| M02 | Milano Classic | Smaller can, generic rays, extra CTA | Large diagonal can left, orange streaks; outlined 01 and condensed gold CLASSIC ENERGY right; three detailed icon columns | Wrong scene/scale/template | Exact scene, correct pack coordinates, real condensed font, editable copy | Corrected; visually checked |
| Q01 | All affected pages | Unverified composition at different sizes | Same-size reference/local comparisons at seven required viewport sizes | Previous QA emphasized routes/build | Visual comparison plus functional regression; record limitations honestly | 70 captures, seven sizes; see validation.md |

## Reference measurements

At 1440×900, original pages use a centered 1200px content canvas (x120). Group and Chillup hero height800. Mango hero height800, pack x604/y181/w221/h538, logo x170/y21/w167/h81. Mango title y920, benefit images y1134–1163, labels y1350. Green panel x153.5/y1498/w1133/h483; orange panel y1997/h453. Chillup podium section y800/h675; center can x674/y858/w173/h469. Milano hero h708, can x746/y116/w279/h554; Classic section y709/h664, can x192/y771/w504/h510. All coordinates are original DOM measurements, not guessed from the PDF.

Packaging lettering and brand-logo artwork remain images. Marketing headings, descriptions and labels must be real editable text. Original font identification: Gruppo (group), Prata (Sippy heading), Tilt Warp (benefit labels), Poppins (Sippy body/marquee). Chillup/Milano campaign typography is baked into scene files and requires a close real-font reconstruction.

See [validation and limitations](validation.md) and [source provenance/edit briefs](provenance.md).
