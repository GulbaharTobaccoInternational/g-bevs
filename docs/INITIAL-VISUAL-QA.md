# Visual QA

The entire reference was inspected from top to bottom in the browser before implementation. The local implementation was then compared against the reference at matching desktop dimensions, with repeated passes through the hero, introduction, benefits, apple transition, mango story, peach story, final story and footer.

## Corrections made during comparisons

1. Replaced stretched fitting with the source’s cover crops; set landscape fitting to contain. This corrected the flattened mango piece and final red splash.
2. Corrected the surrounding green to #073116.
3. Matched the reference’s font smoothing, resolving overly heavy button, footer and body text.
4. Matched line breaks, retained trailing spaces that affect text alignment, and refined the benefit-row positions.
5. Corrected expanded menu order and spacing after observing its completed animation.
6. Rebuilt the preview notice as actual text with viewport-dependent sizing.
7. Switched to optimized WebP assets and checked visible composition and image loading again.

## Browser checks

- Normal desktop: 1440 × 900, multiple full-page traversal comparisons.
- Large desktop: 1920 × 1080.
- Tablet: 768 × 1024, source’s centered crop.
- Mobile: 390 × 844, source’s centered crop and scroll behavior.
- Menu opens and closes; Escape closes it and expanded state is exposed accessibly.
- Product, fruit, language and group-home destinations inspected against the reference.
- No broken loaded images found in the local browser checks.
- Scroll notice hides when leaving the page top.

## Build validation

`npm run typecheck` and `npm run build` pass. Both `/` and `/sippy-home-english` are statically rendered.

## Limits

These are desktop-browser viewport checks, not physical-device certification. This is a close visual reconstruction, not a pixel-perfect claim. Original local artwork can appear sharper than Framer’s resized image variants. Benefit SVG paths, preview-notice raster-to-text reconstruction, the footer logo’s registration mark, video frame timing and CSS spring approximation have small differences. The Framer platform watermark is intentionally omitted.

The source’s mobile layout is not a usable reflowing design: navigation and copy can be outside the viewport. That behavior is faithfully preserved for this visual trial and should be resolved before calling a future consumer deployment fully responsive.
