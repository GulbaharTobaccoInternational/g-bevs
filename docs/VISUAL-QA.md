> Latest follow-up: [edge positioning and water interaction QA](EDGE-DROPLET-QA.md). The screenshots below document the preceding responsive pass.

# Responsive visual QA — 24 September 2026

Refactored the existing implementation, retaining the original desktop composition, assets, copy, colors and typefaces. The approved change makes the actual hero, cream content background and footer fill the browser width. The original 1440px implementation was saved before editing and compared repeatedly throughout the pass.

## Responsive changes

- Removed the fixed-width viewport declaration, centered 1200px root and green body gutters. The page root is fluid; only the desktop content composition has a maximum width.
- Grouped existing text/product/splash layers into sections. Desktop retains the original coordinates; tablet uses normal-flow two-column grids; mobile stacks copy and product artwork.
- Hero packs, wooden platform, foreground fruit and branch respond individually to available width. Logo and controls have independent tablet/mobile placements.
- Retained complete product aspect ratios. Six intrinsically cropped desktop images switch to the supplied complete renders of the same flavors below 1024px; individual CSS rotations retain the original tilted positioning style.
- Added fluid type sizes, readable wrapping, usable mobile controls and a footer grid.
- Removed the prototype preview note and its scroll listener entirely.
- Limited clipping to decorative splash windows. Root/body overflow remains visible: no hidden desktop canvas or global overflow mask.

## Exact viewport checks

All checks report page/root/background/footer width equal to the viewport, no important element extending beyond the viewport, and no broken or unloaded image after traversing the page. Full-page screenshots were taken after loading the lazy images by scrolling the entire page.

| Viewport | Document scroll width | Result | Screenshots |
| --- | --- | --- | --- |


At 390px, `document.documentElement.scrollWidth === window.innerWidth === 390`. Headings are 48px, body text is 17px, and all nine hero products and all six complete story renders stay inside the viewport. The page height follows the content rather than retaining the desktop height.

Raw measurements: [responsive-checks.json](responsive-checks.json).

## Desktop parity

Compared five 1200px-wide content crops against the saved 1440px baseline: introduction, benefits, real-fruit copy, natural-flavour copy and every-moment copy. The original text coordinates, sizes and section boundaries remain unchanged. Pixels with a channel difference greater than 10/255 account for only 0–0.03% of each sampled crop (rounded). This measurement excludes the intentionally extended hero/background edges, removed notice and footer background.

[Saved baseline](screenshots/before-1440.png) · [Comparison measurements](desktop-comparison.json).

The hero landscape and foreground grass extend across wide screens. The centered products, wood platform, logo, fruit and navigation retain the original desktop placement. Hero cartons use `object-fit: contain` so no packaging is stretched or cropped.

## Interaction checks

- Mobile menu opens above the home/language controls, stays in bounds, closes by button or Escape, and exposes `aria-expanded`.
- Closed menu items are inert. Contact scrolls to the existing footer and closes the menu.
- Dari and Pashto were clicked and verified to open their corresponding live reference pages; browser Back returned to the local homepage.
- Product and CTA destinations remain the existing reference links. Hover lifts still work; tablet/mobile mouse hover distances are reduced to avoid overshooting the scene.
- The branch video and reduced-motion preference handling remain intact.
- [Mobile menu screenshot](screenshots/mobile-menu-375.png).

## Build and scope

`npm run build` and `npm run typecheck` pass. Both homepage URLs remain static Next.js routes. Only the English homepage was changed; no other brand or product pages were built.

These are browser viewport tests, not physical-device certification. The original artwork is intrinsically cropped on desktop; complete product sources are used for the responsive layouts. FAQ and the source's footer labels still have no destination. Their future pages are outside this homepage pass. Initial reference-audit details remain in [INITIAL-VISUAL-QA.md](INITIAL-VISUAL-QA.md) as historical notes.
