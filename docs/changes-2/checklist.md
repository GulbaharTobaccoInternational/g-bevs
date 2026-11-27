# Changes 2 — reference and visual defect checklist

Reference priority: latest brief/PDF corrections; original live/mockup and PDF approved composition; recording for motion; authentic supplied packaging. Existing multilingual CMS data is preserved.

## Sources inspected before implementation
- Six PDF pages rendered at 180 dpi and visually reviewed, including enlarged page 3 banner collections.
- Both available .mov recordings are byte-identical: 75.52 seconds, 1196×876, ~50.89 fps. Reviewed 25 frames throughout and 20 detailed frames from 29.5–36s. Original at `G bevs website elements/Fulll website screen recording.mov`.
- Live Framer group, Sippy EN/Dari/Pashto, Apple/Mango/Guava/Tropical, Mango Dari/Pashto, Chillup and Milano EN/Dari/Pashto inspected. Original site exposes four Sippy product routes and no separate linked Chillup/Milano product pages. Several live background assets/interstitial entrance frames load inconsistently; recording/PDF/source artwork remain composition authority.
- Timing: 29.5s Sippy collection; 30–30.5s Mango three sequential fruit entrances; 31.5–33s Apple carton then left/top-right/lower-right apples; 33.75–35s Mango sequential replay; 36–40.5s details and both banners; 46.5s diagonal group; 49.5–61.5s Chillup; 64.5–75s Milano. 7.5–25.5s show splash/pack/footer relationships. Recording does not isolate exact droplet timing; latest explicit once-only requirement wins.

## Defects (mark complete only after local visual inspection)
| Area | Defect | Status / evidence |
|---|---|---|
| All nine Sippy sliders | Static fruit piles, wrong background identity, clipped/overscaled pack | Corrected and visually inspected: [all nine](screenshots/all-nine-sliders.png). |
| Slider motion | Three individual flavour-matched staged entrances, navigation transition | Verified carton first, then three separate fruits: [48 samples](animation-samples.json); arrows exercised. Exact original curves remain reconstructed. |
| Tropical Nectar | Incorrect peach identity; green apple/mixed fruit required | Green apple/orange/guava inspected at desktop, tablet and mobile in all languages. |
| Sippy landscape | Repeated grass tile seam | Single continuous sheet inspected in desktop and mobile full pages. |
| Sippy story | Splash ends visible internally, low resolution, footer intrusion | High-resolution red wave; full-viewport splash windows; section clipping before footer. [Responsive comparison](screenshots/sippy-responsive-final-review.jpg). |
| Sippy droplets | Copy collisions; drops respawn after fall | Text-line/swept-path safety checks; two simultaneous falls → gone → no re-entry → refresh reset observed. [Gone](screenshots/droplets-gone.png). |
| Product banners A/B | Flat carton, crop, inaccurate card/feature proportions | Both systems inspected across nine products: [gallery](screenshots/all-nine-banner-review.jpg). Five cartons use CSS depth with authentic front artwork; four use original 3D scenes. |
| Header/navigation | RTL moves controls and clips dropdown | No measured language geometry differences above 1px; six narrow RTL brand menus fully in view. [Bounds](menu-checks.json), [geometry](language-geometry.json). |
| Chillup/Milano | Translated layered campaigns replaced by vertical flow | Layered desktop/tablet heroes retained in all languages; intentional mobile adaptations inspected. [Tablet gallery](screenshots/tablet-review.jpg). |
| Group + brand widescreen | Fixed 1200px letterboxing; do not zoom products | Full-width environmental extension, source-sized central packs, continuous group diagonals. Initial seams/horizons corrected and revised screenshots inspected. |
| Milano | Black subtitle background patch | Transparent subtitle; English subtitle/body collision and RTL benefit spacing corrected and visually inspected. |
| CMS | Small preview; media/layout/technical controls distract editor | Majority-width preview, ordered section selection, ordinary-editor restrictions, collapsed administrator settings. [Production preview](screenshots/cms-final-production.png). |
| Verification | All languages/full pages/desktop/tablet/mobile + build/functional | 360 unique responsive checks, 15 CMS tests, 49 HTTP routes, restart persistence and final production build passed. [Final report](validation.md). |

## Page-by-page final review

Each row has English, Dari and Pashto full-page captures at all eight sizes in `screenshots/final-{locale}-{page}-{width}.png`. Desktop, tablet and mobile overviews and targeted larger crops were visually reviewed. All rows have zero horizontal overflow, clipped headings and broken loaded images in the final matrix. Links below show representative English desktop captures; language-specific mobile sheets are also retained.

| Page | Corrected composition and full-page review |
|---|---|
| G-Bevs | [Group gateway](screenshots/final-en-group-1920.png): background extensions and diagonal separators; three original brand scenes, mobile brand cards. |
| Sippy | [Homepage](screenshots/final-en-sippy-1440.png): continuous grass, story/splashes, once-only droplets and footer boundary. |
| Orange Nectar | [Product](screenshots/final-en-orange-nectar-1440.png): three original individual oranges; both promotional systems. |
| Peach Nectar | [Product](screenshots/final-en-peach-nectar-1440.png): individual peaches; authentic carton and peach banners. |
| Tropical Nectar | [Product](screenshots/final-en-tropical-nectar-1440.png): green apple and mixed-fruit identity; both banners. |
| Guava Nectar | [Product](screenshots/final-en-guava-nectar-1440.png): original individual guava; recovered original banner artwork. |
| Chaunsa Mango Nectar | [Product](screenshots/final-en-mango-nectar-1440.png): sequential mango pieces and original Type A/B scenes. |
| Apple Fruit Drink | [Product](screenshots/final-en-apple-drink-1440.png): three original apples; recovered angled-carton and glass scenes. |
| Mango Fruit Drink | [Product](screenshots/final-en-mango-drink-1440.png): individual mango elements and matching rich banners. |
| Mango Colada | [Product](screenshots/final-en-colada-drink-1440.png): mango/coconut identity retained in slider and lower banners. |
| Tropical Fruit Drink | [Product](screenshots/final-en-tropical-drink-1440.png): individual mixed fruits and original lower banner artwork. |
| Chillup | [Homepage](screenshots/final-en-chillup-1920.png): wide green environment, layered translations, lower campaign scenes and footer. |
| Lemon & Lime | [Product](screenshots/final-en-chillup-lemon-lime-1440.png): authentic can, full detail/promotional sections and language-stable header. |
| Milano | [Homepage](screenshots/final-en-milano-1920.png): wide gold/black environment, clear subtitle, layered translations and footer. |
| Milano Classic | [Product](screenshots/final-en-milano-classic-1440.png): authentic can, complete lower content and language-stable header. |

[Dari mobile 1](screenshots/mobile-fa-AF-overview-1.jpg) · [2](screenshots/mobile-fa-AF-overview-2.jpg) · [3](screenshots/mobile-fa-AF-overview-3.jpg) · [Pashto mobile 1](screenshots/mobile-ps-AF-overview-1.jpg) · [2](screenshots/mobile-ps-AF-overview-2.jpg) · [3](screenshots/mobile-ps-AF-overview-3.jpg).

Remaining source limitations and approximations are listed explicitly in [validation.md](validation.md#practical-differences-and-limits).
