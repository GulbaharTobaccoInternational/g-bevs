# Reference reconstruction provenance

Original visual authority: https://sippy.framer.website/, its `/sippy-home-english`, `/spiiy-mango`, `/chillup` and `/milano` pages, the supplied comparison PDF and supplied screen recordings. The browser's observed-asset bundle manifests preserve original URLs, filenames and content types under `source-assets/framer-original/{group,mango,chillup,milano}/`. Some original `.png` URLs actually contain AVIF/WebP data; originals have not been rewritten.

## Scene mapping and accepted edit briefs

The built-in image-generation editor was used for surgical lettering removal after the exact original assets were recovered. Common brief: use the supplied image as the composition authority; remove only marketing lettering outside product packaging; reconstruct the immediate background beneath that lettering; preserve framing, product labels, can/pack identity, lighting, splashes, fruit, icons, borders, divider lines, podium and palette; do not redesign or add objects. The removed marketing text is rendered independently as CMS-backed HTML.

| Scene | Unmodified original in its bundle folder | Specific lettering removed | Edited master |
|---|---|---|---|
| Group | group/4810e0aab848c6ba.png | Neon LIVE CHILL only | group-textless.png |
| Chillup hero | chillup/612c5bba0239bd87.png | LIVE CHILL LIVE LOUD, description and three benefit captions | chillup-hero-textless.png |
| Chillup podium | chillup/d22a426a308ebef2.png | Left headline/body/three captions and right three benefit descriptions; retain actual luminous podium | chillup-podium-textless.png |
| Chillup citrus | chillup/042128910d407373.png | Headline/body and five lower benefit captions; preserve underline and icons | chillup-citrus-textless.png |
| Mango green panel | mango/c4bacb13df2ef6fd.png | Right heading and four descriptions; preserve orange illustrations and pack lettering | mango-life-textless.png |
| Mango orange panel | mango/b51badbb65235b4d.png | Left heading and five descriptions; preserve glass, straw, fruit and icons | mango-daily-textless.png |
| Milano hero | milano/dff6efaef0c70ab0.png | Headline/subtitle/body and four captions; preserve icons, rules and energy trails | milano-hero-textless.png |
| Milano Classic | milano/1b7ff614c4974eb9.png | 01, CLASSIC ENERGY, body and three captions; preserve can angle and trails | milano-classic-textless.png |
| Milano variants | milano/0efdc8d2dc622620.png | Headline/body/variant labels and CTA lettering; preserve cans and CTA outline | milano-variants-textless.png |
| Milano motion | milano/3633b74b83377f23.png | ENERGY IN MOTION and supporting text; preserve all cans and orange arrow | milano-motion-textless.png |

Edited masters are in `source-assets/reconstructed/`. Optimized scene derivatives are in `public/assets/reference/` with `-scene.webp` filenames. These are image assets, not flattened webpage screenshots. The original brand/logo/packaging lettering intentionally remains image-based.

The exact mango pack is `mango/93ec9320f00207e6.png`; bright cubed mango is `mango/9e6302ed940991ae.png`. The original benefit illustrations are `1059b081e8401a8d`, `fd7105eeeef3b0c8`, `bedf4de2a5df9226` and `037c39e345048cb1` in the mango bundle. Group pack cutouts are `6874cd9829694d05`, `484b3e41698773ad` and `78d280cb3c2f10b8`; Gulbahar logo is `57757bbfe1fb3d76.svg`. Milano's tight logo is `65d942791909ec8e.png`. Existing supplied clean Chillup/Milano cutouts are retained for independent overlays. No substitute orchard, generic rays or CSS podium is used in the corrected scenes.

## Fonts

Locally served files were obtained from official Google Fonts distribution URLs. Gruppo matches the group headline; Prata matches Sippy's serif details; Poppins 900 restores the hero marquee weight; Tilt Warp matches benefit labels. Permanent Marker approximates the original brush lettering. Barlow Condensed (400/600/700/800/900) approximates Milano's campaign type. These are defaults; CMS typography overrides remain available.

Redistribution licenses are retained in `public/fonts/licenses/`: Gruppo, Prata, Tilt Warp, Barlow Condensed and Poppins use their official SIL OFL text; Permanent Marker uses its official Apache license. Sources are `https://raw.githubusercontent.com/google/fonts/main/ofl/FAMILY/OFL.txt` for the former families and `https://raw.githubusercontent.com/google/fonts/main/apache/permanentmarker/LICENSE.txt` for Permanent Marker. Uploaded custom-font validation is unchanged. Unused audition fonts were removed.
