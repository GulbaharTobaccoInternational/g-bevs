/** Locally served Google Fonts used by the approved-reference reconstruction. */
export const referenceFonts = [
  {
    id: "gruppo",
    name: "Gruppo",
    family: "Gruppo",
    src: "/fonts/gruppo.woff2",
  },
  { id: "prata", name: "Prata", family: "Prata", src: "/fonts/prata-400.ttf" },
  {
    id: "tilt-warp",
    name: "Tilt Warp",
    family: "Tilt Warp",
    src: "/fonts/tilt-warp-400.ttf",
  },
  {
    id: "permanent-marker",
    name: "Permanent Marker",
    family: "Permanent Marker",
    src: "/fonts/permanent-marker-400.ttf",
  },
  {
    id: "barlow-condensed",
    name: "Barlow Condensed",
    family: "Barlow Condensed",
    src: "/fonts/barlow-condensed-400.ttf",
  },
].map((font) => ({ ...font, locales: ["en"], weight: "400", licensed: true }));
