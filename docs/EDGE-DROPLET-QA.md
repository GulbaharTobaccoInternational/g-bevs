# Edge positioning and water-droplet pass

The full-width composition now owns edge artwork. Centered content uses a separate, zero-height positioning layer with its original 1200px maximum width. Desktop packs use explicit left/right viewport anchoring with a small negative inset, while the hero branch is a direct child of the full-width hero at x=0. The same treatment applies to the later cropped packs and associated edge fruit/splash artwork, keeping cropped asset ends outside the viewport.

The existing mobile grid/stacking layout, product sources, headings, colors, fonts, copy and section order are retained. At 390px the four heading Y positions and 5998px page height exactly match the prior responsive pass.

## Position checks

| Viewport | Left pack X | Right pack right edge | Branch X | Horizontal overflow |
| --- | ---: | ---: | ---: | --- |
| 1920 × 1080 | -76.80 | 1996.80 | 0 | None |
| 1600 × 900 | -64.00 | 1664.00 | 0 | None |
| 1440 × 900 | -57.59 | 1497.59 | 0 | None |
| 1280 × 800 | -51.19 | 1331.19 | 0 | None |
| 1024 × 768 | -40.95 | 1064.95 | 0 | None |
| 390 × 844 | Complete mobile render in flow | Complete mobile render in flow | 0 | None |

The desktop pack widths remain 644px and 626px from 1280px upward. Going from 1440 to 1920 moves the edge assets outward, while the content follows the centered container. Text and benefit coordinates relative to that container are unchanged. All tested pages had zero broken or unloaded images after a full traversal.

[Measured bounds](screenshots/edge-pass/viewport-checks.json).

## Water interaction

Each droplet has its own React state and a small elliptical hit area aligned with the visible water inside the original transparent image. Moving over empty image padding does not release it.

- Fine mouse pointers at widths of 1024px and above trigger the interaction.
- The drop accelerates with `cubic-bezier(0.4, 0, 1, 1)`, falling 220–270px over 975ms with 9px of drift and a slight rotation.
- It remains opaque initially, fades near the end, waits 255ms, resets while invisible, and fades back in over 270ms.
- The complete cycle takes 1500ms. No timer, physics library or shared animation trigger is used.
- Two different droplets were triggered in succession and observed in independent animation states. Afterwards both returned to opacity 1 and no transform. Moving back over a respawned droplet triggered a new fall.
- Keeping the pointer stationary does not continually retrigger the same drop.
- Mobile, coarse pointers and reduced-motion preferences retain static water graphics. The 390px check confirms pointer hit areas are disabled.
- One exact duplicate in the reference placements is filtered out so a stationary copy does not remain behind a falling droplet.

[Interaction measurements](screenshots/edge-pass/interaction-checks.json).

## Visual captures

1440px and 1920px full-page captures were visually compared at the same page coordinates. The packs meet the outer edges, the center remains open, and splash cut ends no longer stop inside the content area.

| Size | Hero | Entire page |
| --- | --- | --- |
| 1920 × 1080 | [Hero](screenshots/edge-pass/1920x1080-hero.png) | [Full page](screenshots/edge-pass/1920x1080-full.png) |
| 1600 × 900 | [Hero](screenshots/edge-pass/1600x900-hero.png) | [Full page](screenshots/edge-pass/1600x900-full.png) |
| 1440 × 900 | [Hero](screenshots/edge-pass/1440x900-hero.png) | [Full page](screenshots/edge-pass/1440x900-full.png) |
| 1280 × 800 | [Hero](screenshots/edge-pass/1280x800-hero.png) | [Full page](screenshots/edge-pass/1280x800-full.png) |
| 1024 × 768 | [Hero](screenshots/edge-pass/1024x768-hero.png) | [Full page](screenshots/edge-pass/1024x768-full.png) |
| 390 × 844 | [Hero](screenshots/edge-pass/390x844-hero.png) | [Full page](screenshots/edge-pass/390x844-full.png) |

### 1440px product section

![1440px product section](screenshots/edge-pass/1440-packs.png)

### 1920px product section

![1920px product section](screenshots/edge-pass/1920-packs.png)

## Build

Production build and TypeScript checks pass. This pass changes only the Sippy homepage implementation; the parent Milano project and original assets remain untouched.
