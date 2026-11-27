# Translation content and source audit

5 November 2026. Company wording is the first source; missing copy and necessary corrections are AI drafts for native-language review. No professional language verification is claimed.

## Source review

All 11 pages of the August company PDF and all five slides of the September PowerPoint were rendered and visually inspected. The PDF's language boxes appear empty in the page renders, but **90 of its 100 form fields contain text**. Both the canonical AcroForm fields and 100 page widgets were extracted. The PDF uses `/TM` mapping names and different `/T` visible names; comparing via the mapping names confirms all values agree. The untouched source documents remain at their original paths.

- [Exact originals, page text and PowerPoint shape text](translations/company-source.json).
- [Every PDF field and its target section](translations/company-coverage.json).
- [Imported field records](translations/translations.json), keyed by document, section, field and language.
- [Company/corrected field provenance](translations/source-map.json).
- [Original factual claims replaced with neutral creative wording](translations/claims-review.json).

## Coverage and priority

| Source | Website mapping | Treatment |
| --- | --- | --- |
| PDF pages 1–2 | Sippy intro, benefits, real-fruit, natural-flavour and every-moment | Supplied Dari/Pashto wording, corrected for spelling, punctuation and natural phrasing where needed. |
| PDF pages 3–4 | Mango description, illustrated features, refreshment and every-day banners | Company translation first; ingredient, low-sugar and health assertions replaced with neutral creative copy. |
| PDF pages 5–8 | Chillup hero, pure/podium, side features and citrus | Company translations retained/corrected where suitable. August experience cards superseded by the newer September campaign. |
| PDF pages 9–11 | Milano hero, Classic, motion and two-sides | Company messages retained; ingredient/performance assertions replaced with neutral lifestyle copy. |
| PowerPoint slide 1 | G-Bevs brand-selection scene | Original English artwork inspected; missing language labels translated into editable CMS text. |
| PowerPoint slide 2 | Chillup moments/campaign | English campaign wording read from embedded artwork. |
| PowerPoint slides 3–4 | Chillup Pashto/Dari moments/campaign | Newer company headings and card copy prioritized, spelling and awkward wording corrected. Remaining English in embedded slide artwork is not treated as translated text. |
| PowerPoint slide 5 | Chillup Dari campaign signoff | Company signoff retained with consistent brand spelling. |
| All remaining pages/fields | G-Bevs, nine Sippy products, Chillup product, Milano product, navigation, buttons, footer and unpublished information-page titles | Complete AI translation drafts based on the existing English content and actual product identity. |

Missing-source copy uses neutral flavour/lifestyle wording. Each added Sippy product has a specific promotional headline rather than one repeated generic headline. Product labels and official Latin brand names may remain Latin. Product packaging is physical artwork and is not mirrored or presented as editable HTML text.

## Review and limitations

Company copy contains statements about sweeteners, additives, real-fruit ingredients, low sugar, hydration, energy, concentration, performance, vitamins, caffeine, taurine, recycling and popularity. These remain preserved in the source and administrator review records; neutral wording is used where factual verification is absent. No invented quantities, certifications or contact details were added.

Some company translations contain obvious issues, including “کوټ” for a sip, misspelled natural-language words, awkward line breaks, and a heat/cooling slogan whose literal phrasing does not read naturally. Corrections preserve the marketing meaning. Their original wording and exact source location remain attached to the CMS metadata and structured source map. All AI-created or corrected text requires native Dari/Pashto review.

The repeatable importer fills blank fields and designated initial seed values, retains newer manual edits, stores source/review metadata, and does not duplicate records. Fresh database seeding uses the same multilingual records. Review metadata is administrative content and is excluded from public renderers and translation-completeness requirements. Unapproved business-information templates remain unpublished; no contact details are fabricated.

Runtime publication, persistence and browser rendering checks are recorded with the website's final QA results after the local import.
