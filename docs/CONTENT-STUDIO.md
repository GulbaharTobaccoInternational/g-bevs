# Content Studio guide

## Everyday editing

1. Sign in at `/admin`. Choose a brand card, Edit Website or Manage Products, then choose an item.
2. Choose English, Dari or Pashto. The CMS interface stays English. Translation fields show the English source underneath.
3. Select a section from the ordered list or click it in the large preview. Edit its headline, descriptions or labels. The dashed outline identifies the selected section. Only text rendered by the Sippy product presentation is shown to ordinary content managers.
4. Open Font & text style to select the font, size and alignment for the page, section or individual text field. Advanced text settings contain weight, line height and letter spacing. Restore original text style removes the local override.
5. Administrators can expand Administrator settings for images, links, visibility, display order and technical configuration. Ordinary content managers do not see those controls or the Images & Fonts module. Original Sippy decorative positions remain design-controlled.
6. Choose Desktop, Tablet or Mobile in Live draft preview. The preview shows unsaved changes and is only accessible to authenticated staff.
7. Save draft, or Send for review. Neither changes the public website. Cancel changes asks before discarding local edits. Navigating away with unsaved changes is guarded.
8. An authorized publisher selects Publish after saving. A successful publish switches the public revision immediately. Validation errors leave the existing public version in place.

Concurrent edits are protected: a stale save receives an error instead of overwriting newer work. Reload to obtain the current saved version, then reapply your changes.

## Translations and fonts

Translate page titles, descriptions, all source text, and informative image descriptions. Completion is measured against English. Fonts and links are configuration, not translation prose. Publishing an incomplete language is blocked. Adding English navigation/content fields also creates blank translation slots; it does not publish them.

Font inheritance is global → language → brand → page → section → individual text. Under Website settings → Language typography, “Original design defaults” preserves the existing English design fonts. To change the global default, use the Typography controls with Global default selected. Brand defaults are under Brands. Translation drafts initially use Noto Naskh Arabic. A more specific override takes precedence over language or brand defaults.

Font library accepts licensed WOFF2 files up to 4 MB. Confirm that you have permission to use the font. The server decodes the font and checks character coverage. The editor only offers fonts verified for the selected language. Coverage does not prove good shaping or suitable design: review real translated copy, punctuation, numerals and long headings before publication.

Language buttons keep visitors on the equivalent page. Until that language is published, a notice explains that English is displayed. Translate and publish shared Navigation, Website settings and Brand identity as well as page content.

## Products, pages and navigation

Administrators can add a product or page to create a draft with a stable URL. Select the brand and design theme, then fill the content and image slots under Administrator settings. Publish to make it public; Unpublish archives the current edition without deleting its revisions. Existing URLs are stable rather than silently renamed.

Navigation supports additional links, display order and visibility. Footer links and approved business contact fields live in Website settings. Contact/legal templates are initially unpublished; publish approved content before adding links to them. The Sippy hero uses its original nine-product composition; large catalogue expansion needs layout review, although product pages also expose the full related-product collection.

## Media library

Upload PNG, JPEG or WebP images, maximum 12 MB / 40 megapixels. The server decodes, strips metadata, limits dimensions to 4096px and saves an optimized WebP derivative with transparency. Animated images and SVG uploads are rejected. Existing trusted SVG logos and the Sippy branch video remain available. New video uploads are not supported in this release.

For product cutouts, use transparent artwork at least 800 × 1200 where available. For backgrounds, aim for 1920 × 1080. Warnings do not block use of the smaller original reference assets. Images used in historical revisions cannot be deleted because rollback needs them. Only administrators can remove unused uploaded library entries; original assets are protected and removed file bytes are retained for recovery. Keep original uploaded masters outside the CMS if you need lossless archival copies.

## Revisions and permissions

Revision history lists saves and publishes. Restore copies the selected revision into a new draft. Review it and Publish to complete a rollback; history is never overwritten. Drafts & publishing lists review and publication status. Activity log records content and user operations.

- Administrator: all modules, users, scoped access and unused-media removal.
- Content Editor: edit authorized content, save drafts, submit for review and restore into drafts.
- Publisher: editor capabilities plus publish/unpublish authorized content.

Brand restrictions are enforced on the server. An empty brand selection means all brands and shared content. A scoped user cannot edit global navigation/settings or unrelated drafts. The media/font library is managed by administrators; verified fonts remain selectable by content managers. Disabling a user invalidates their sessions; the current administrator cannot disable or demote themselves.
