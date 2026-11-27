# Changes 3 — acceptance checklist

## Five-page PDF corrections

| Source | Defect                                      | Completed correction / evidence                                                                                                                                                             |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page 1 | Low-quality lower Sippy coral splash        | Transparent 2172px ribbon; correct 3:1 rendering, safe cut ends and footer clearance. `final-en-sippy-1920.png`, `flow-390-en-2.jpg`.                                                       |
| Page 1 | Chillup RTL labels disconnected from icons  | Feature articles own icon and copy; physical grid is fixed and text direction is local. `proof-desktop-fa-AF-chillup-pure.png`, `proof-phone-chillup-hero.png`.                             |
| Page 2 | Five-feature captions outside citrus banner | Intrinsic feature band contains icon/title/description, wrapping and padding. `proof-desktop-en-chillup-citrus.png`.                                                                        |
| Page 2 | Motion heading/body collide with cans       | Copy ends before the smallest of all five original cans. `proof-desktop-fa-AF-milano-motion.png`.                                                                                           |
| Page 2 | Classic spacing                             | Heading, paragraph and three feature articles flow with balanced spacing; authentic source can retained. `proof-ps-AF-375-feature-flow.jpg`.                                                |
| Page 3 | Repeated banner/spacing annotations         | Same fixes verified; page 3 was rendered and visually reviewed separately. `reference/pdf-3.png`.                                                                                           |
| Page 4 | Milano Dari/Pashto text overlaps artwork    | Safe zones for hero, Classic, variants and Motion; original artwork remains physically fixed; phone text reflows. `proof-desktop-ps-AF-milano-hero.png`, `proof-phone-milano-variants.png`. |
| Page 5 | Green variant subtitle / hierarchy          | Distinct variant groups in the original safe zones; clean mobile crop removes baked labels. `proof-phone-milano-variants.png`.                                                              |
| Page 5 | Unwanted G-Bevs text under Sippy logo       | Actual logo retained; generic label omitted. All production captures report `footerGBevs: false`.                                                                                           |
| Page 5 | Isolated Milano Classic footer label        | Product link is inside the translated Products list. `final-ps-AF-milano-1920.png`, `flow-390-fa-AF-3.jpg`.                                                                                 |

## Page coverage

Each page has 27 production captures: all three languages at all nine required widths. All pages received top-to-bottom manual image review at desktop, tablet and phone sizes. See [validation](validation.md) for the exact scope and evidence names.

| Page                     | Public suffix                  | Captures | Layout / language result |
| ------------------------ | ------------------------------ | -------: | ------------------------ |
| G-Bevs landing           | `/`                            |       27 | Pass                     |
| Sippy homepage           | `/sippy-home-english`          |       27 | Pass                     |
| Chillup homepage         | `/chillup`                     |       27 | Pass                     |
| Milano homepage          | `/milano`                      |       27 | Pass                     |
| Orange Nectar            | `/products/orange-nectar`      |       27 | Pass                     |
| Peach Nectar             | `/products/peach-nectar`       |       27 | Pass                     |
| Tropical Nectar          | `/products/tropical-nectar`    |       27 | Pass                     |
| Guava Nectar             | `/products/guava-nectar`       |       27 | Pass                     |
| Chaunsa Mango Nectar     | `/products/mango-nectar`       |       27 | Pass                     |
| Apple Fruit Drink        | `/products/apple-drink`        |       27 | Pass                     |
| Mango Fruit Drink        | `/products/mango-drink`        |       27 | Pass                     |
| Mango Colada Fruit Drink | `/products/colada-drink`       |       27 | Pass                     |
| Tropical Fruit Drink     | `/products/tropical-drink`     |       27 | Pass                     |
| Chillup Lemon & Lime     | `/products/chillup-lemon-lime` |       27 | Pass                     |
| Milano Classic           | `/products/milano-classic`     |       27 | Pass                     |

Required widths: 1920, 1600, 1440, 1280, 1024, 768, 430, 390 and 375px. Locales: `en`, `fa-AF` and `ps-AF`. The centered 1200px canvas, dark side backgrounds, artwork proportions, banner containment, safe RTL text, footer hierarchy and working CMS are complete for this local correction pass.
