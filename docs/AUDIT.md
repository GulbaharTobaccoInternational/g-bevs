> Historical reference audit from the initial replication. The later responsive pass supersedes the source-matching mobile crop and preview notice decisions; see [current QA](VISUAL-QA.md).

# Reference audit — 24 September 2026

Primary reference: https://sippy.framer.website/sippy-home-english

The workspace originally contained a Milano packaging review application. Its four `Reference Images` PNGs depict that unrelated 3D room. The relevant source assets were found in `/Users/marketing/Downloads/Sippy`. No separate Sippy section screenshots were found in that folder; the live reference supplied the section composition.

| Section | Original local assets | Reference-only assets / reconstruction |
|---|---|---|
| Hero (0–834px) | Sippy logo, H1 landscape, all nine cartons, apple and orange | Wood display, guava, cut mango, grass, animated mango branch; navigation and language controls built in HTML/SVG |
| Tropical Goodness (915–1431px copy) | Sippy H2 1 and 2 angled tropical/apple packs | Droplets, small mango/splash; heading, description and CTA built in HTML |
| Product benefits (2018–2545px) | Surrounding angled packs | Five SVG icons and actual text replacing the flattened benefit panel |
| Apple transition (2239–3295px) | Apple | Original pink splash |
| Real Fruit / mango (3297–5054px) | Sippy H2 3 and 4, mango swoosh | Additional orange splash, mango pieces; actual text |
| Natural Flavour / peach (4719–6102px) | Sippy H2 5, red splash | Actual text |
| Every Moment / tropical (5732–7012px) | Sippy H2 6 | Final red splash; actual text |
| Footer (7011–7401px) | Sippy logo | Actual footer labels and supplied reference contact copy |

All important photographic assets are available locally or from the live reference. No unrelated substitutes were introduced. Some image labels in Framer do not match the product pictured; the visible product and exact link destination take priority.

## Measured design

- Main width: 1200px. Centered on large and normal desktop; centered crop below 1200px.
- Total document height: 7401px. Main artwork ends at 7012px; footer starts at 7011px.
- Background: #073116. Content: #f4eee7. Footer: #033020.
- Display text: Inter Black, 81px, 1.2 line height, #00522e.
- Script text: Kaushan Script, 56px, 1.2 line height, #ee6d2a.
- Body: Poppins Regular, 26px/1.2 (24px in final story).
- Primary CTA: 386 × 78px, 29px Inter Medium.
- Nine hero packs: five 89 × 213px and four 95 × 213px, with 7px gaps.
- Individual photographic layers use cover fitting, except the landscape uses contain.

## Interactions

The public reference's animation definitions confirm 0.4-second spring transitions with bounce 0.2. Hero packs scale to 1.2 and move up 90px. Most fruit scales to 1.1 and lifts 30px. Oversized packs, droplets and the primary CTA scale to 1.1. Other fruit/splashes and the benefits panel scale to 1.2. CSS easing approximates the spring response without importing Framer.

The hero branch is an original looping transparent WebM. The menu expands to Home, FAQ and Contact. Only Home has a destination. The preview notice fades on downward scrolling.

## Uncertainties retained in this trial

- No responsive reflow exists in the source. The small-screen crop is preserved, not silently redesigned.
- Several product links point to seemingly unrelated flavour pages; exact source destinations are retained.
- The footer phone number appears to be a placeholder; it is preserved rather than invented.
- The icon strokes and preview-notice typography are reconstructed from raster reference material; minor differences remain.
- Hover springs are approximated in CSS, not claimed to be identical frame by frame.
