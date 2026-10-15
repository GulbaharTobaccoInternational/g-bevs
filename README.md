# Sippy English homepage trial

A Next.js App Router, React and TypeScript reconstruction of the live Sippy English homepage. The existing Milano project in the parent folder is untouched.

## Run

From this folder:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000/sippy-home-english (the root URL shows the same homepage).

```sh
npm run typecheck
npm run build
npm start
```

## Implementation

- Actual HTML headings, descriptions, benefits, button, language selector, navigation and footer.
- Individual product, fruit, splash, landscape and display layers. No flattened section mockups.
- Original local assets preferred; missing decorative assets and fonts downloaded from the public reference. No runtime image/font dependency on Framer.
- Reusable components in `src/components/sippy`; product/link configuration and droplet placements in `src/data`.
- Hero pack lift, fruit lift, enlarged pack hover, independent falling water droplets, expanding menu, original branch video, and responsive navigation.
- Keyboard menu operation, Escape to close, visible keyboard focus, meaningful product alternative text, decorative image hiding, and reduced-motion handling.
- Static server-rendered pages. Client code is limited to navigation, droplet interaction state and the video motion preference.

## Accuracy and scope

The Framer design remains the visual source; its fixed-width mobile crop has been replaced by the user-authorized responsive pass. Desktop backgrounds extend edge-to-edge around the centered original composition. At 768–1023px the content uses a two-column flow, and below 768px text and products stack. The root uses the device viewport with no page scaling or horizontal overflow mask.

The six angled desktop files are already cropped inside the source images. Below 1024px, responsive `<picture>` sources use the supplied complete renders of those same products, tilted with CSS and contained within their sections. Desktop keeps the original artwork.

Only the English homepage is implemented. Product, language and group-home links retain the live Framer destinations. Contact in the menu now scrolls to the existing footer. FAQ and the other footer labels remain plain text, matching the source; no additional pages were created. The source’s sample contact number remains unchanged. The prototype preview notice has been removed. The Framer platform badge is not reproduced.

The wide-screen edge positioning and falling-water follow-up is documented in `docs/EDGE-DROPLET-QA.md`.

See `docs/AUDIT.md` for the original reference audit and `docs/VISUAL-QA.md` for the current responsive validation, measurements and screenshots.

## Assets

`public/assets` contains the delivered WebP derivatives, original logo SVG and branch video. `source-assets` retains the photographic masters used to generate the WebP files. Regenerate with `npm run optimize-assets`.

The 33 raster assets total 54,329,102 original bytes and 8,805,196 delivered bytes (83.8% smaller). Lower-page images load lazily. Image provenance and optimization measurements are recorded in `docs/asset-manifest.json` and `docs/asset-optimization.json`.

The brand artwork is supplied project material or taken from the user-specified reference, not stock imagery. Inter, Poppins and Kaushan Script are the exact font files used by that reference.
