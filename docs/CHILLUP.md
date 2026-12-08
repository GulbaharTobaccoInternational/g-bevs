# Chillup staging release · December 2026

The four sections follow the eight 1672 × 941 artboards in the supplied Chillup Reference PDF. The original assets remain in the sibling G-Bevs Recreated Files/Chillup directory. The versioned website uses only the optimized derivatives, SVG icons, brush paths and fonts.

## Content and art direction

The English and Pashto copy follows the approved pages. The pre-existing Dari edition and its company-source metadata are retained. The new header occupies the blank upper margin of the hero. The hamburger and language controls use the same header on both brands. Sippy and individual product routes remain restricted.

The hero and citrus use a lossless derivative of the original angled can. The podium uses the original upright can. All three preserve the can’s aspect ratio. Artwork layers keep left-to-right physical coordinates across locales. Headings, captions, feature copy and claims are editable HTML. Cards use the four supplied photos and the original icons. Both brush paths were extracted from the corresponding PDF artboards.

The supplied Latin faces are Marker Felt, Gotham and Red Hat Display. The bold supporting face is Roboto. Arabic-script typography uses the supplied Bahij faces and the existing Noto Naskh Arabic. Adobe Arabic was named in a PDF, with no standalone font file supplied. Confirm company webfont rights before a public launch.

## Editorial review

- All five citrus banner groups retain source claims. Ingredient, popularity and packaging statements require company substantiation. Their fields carry needs-review metadata and a warning in the editor.
- The reference repeats the English and Pashto gathering caption on the heat card. Both are kept and flagged.
- The last Pashto feature sentence on the podium page is clipped in the reference. Its ending was completed from the parallel English wording and flagged for review.
- The existing Dari text is retained where its wording differs from the new artboards. Earlier company and AI provenance stays attached to the respective fields.

## Operation

The shared website PIN opens the existing editor. Select Brand, Language and Section, edit a text field or typography, then use Save Draft or Publish. Published pages read the selected language from the persistent CMS. No image or layout controls are available to the presentation publisher.

On a database created from scratch the seed applies the release. For an existing database run the following once with its private environment loaded. Stop the associated server first when using a local PGlite directory.

```sh
node --import tsx scripts/release-chillup.ts
```

This command backs up Chillup content, publication pointers and field provenance under the ignored .data/chillup-release directory. One transaction records version 4, creates new revisions and advances only the three Chillup publications. An already applied release is skipped. Earlier published revisions remain available. The release refuses to publish over a pending draft.

## Local verification evidence

Open docs/deployment-qa/chillup/index.html in the original workspace. It links all eight page comparisons and overlays, responsive screenshots and CMS evidence. The evidence directory and full reference PDF are excluded from Git and Vercel. The source-level tests and HTTP smoke test are kept in the repository.
