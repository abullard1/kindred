# Reading and transcribing original records

Read this whenever inspecting a register scan, census page, civil certificate, land or probate record, or printed index image in any language or script.

## 1. Read blind first

Inspect the original image before looking at the stored transcript or the family tree. Knowing the expected surname or date creates strong confirmation bias and leads both humans and AI models to misread ink to fit the tree.

1. Open the saved native image directly instead of relying on an index extract or OCR snippet.
2. Map the whole page before focusing on the target row: volume, jurisdiction, parish or district, and year header; column headings across the full spread (including the facing page on double-page ledgers); entry numbering and page continuations (households, wills, and deeds often continue onto the next page); 2 to 3 neighbouring rows for relatives, neighbours, and scribe letterforms; and any marginal notes, stamps, interlineations, or later official amendments (such as marriage or death notes added in the margin of a birth register years later).
3. Transcribe literally what the ink shows, bracketing uncertain letters.
4. Only after finishing your blind reading, compare it against the stored transcript and the tree, and list every discrepancy for human review.

## 2. Zooming, cropping, and adjacent pages

Do not read dense handwriting or tiny printed index rows from a zoomed-out full-page image. Zoom into the native image or save temporary crops of headers, entry numbers, and target rows into a scratch folder such as `/tmp/`, then inspect them at full pixel resolution. Keep scratch crops out of your permanent evidence folder.

When a cited entry number or name is missing from the saved page, re-read the folio or page header at full resolution and inspect the immediately preceding and following images before calling the citation wrong. A single misread digit in an index reference is the most common cause of an apparent mismatch.

Note physical or imaging defects honestly in `assessment`: tight bindings hiding gutter text, faded ink, bleed-through, torn edges, or skipped frames.

## 3. Verbatim transcription rules

Keep literal text, translation, and interpretation in separate fields (`transcript`, `translation`, and `assessment` or claim `reason`).

- Copy what is on the page rather than modernizing it. Preserve original spellings, capitalization, punctuation, diacritics, archaic abbreviations, ditto marks (`"` or `do.`), and obsolete characters or scripts.
- Record crossed-out or struck-through text explicitly, for example `[struck through: 12 years]`. Struck entries in age columns, marriage durations, or registers often reveal earlier marriages, corrected mistakes, or hidden facts.
- Bracket anything uncertain using `[unclear]`, `[illegible]`, or `[J?ohn]`. Never let a model guess an unreadable surname from context.
- Never insert facts that do not appear on the page (no inferred birth years inside a baptism transcript, no assumed maiden names inside a census transcript, no modern place names in verbatim ink).
- Check paleography empirically. Compare unfamiliar letters, digits, or abbreviations against 3 to 5 known words written by the same scribe on the same or nearby pages before committing to a reading.

## 4. Common historical and indexing traps

| Trap | What happens in practice | How to handle it |
| --- | --- | --- |
| Rounded or estimated ages | Historical censuses and registers often rounded adult ages (such as down to multiples of 5) or recorded rough estimates by neighbours or clerks. | Treat stated ages as approximate birth-year ranges and note the local enumeration rule. |
| Ceremony versus event | Baptisms, naming ceremonies, burials, and delayed registrations frequently happened weeks, months, or years after birth or death. | Grade the date strictly for the recorded event; do not assume birth or death dates unless stated. |
| Intentions versus marriages | Banns, licences, bonds, and contracts record intent to marry; ceremonies sometimes occurred elsewhere or never took place. | Confirm the actual ceremony date, place, and witnesses in the marriage register itself. |
| Calendar and New Year shifts | Countries switched from Julian to Gregorian across four centuries (1582 into the 20th century), moved New Year dates (producing double-dated years like `1741/2`), or used regnal, religious, or era calendars. | Keep the clerk's literal date in `transcript` and note the conversion rule in `reason`. |
| Historical kinship labels | Words like cousin, in-law, nephew, brother, Jr./Sr., or household labels (adopted, step, ward, apprentice) carried broader or non-biological meanings in earlier periods. | Transcribe the exact term and verify biological versus social or legal ties with independent records. |
| Fluid names and scripts | Clerks wrote phonetically across dialects and languages; people used patronymics, farm or house names, double surnames, or localized names after migrating. | Weigh full household and cluster evidence instead of rejecting or merging records on spelling alone. |
| Index errors and printed misprints | Derivative indexes misread handwriting, and official printed indexes occasionally print out-of-range volume or page numbers. | When two indexes disagree, wait for a third independent index or the original image before calling one a slip, and record both readings. |
| Unexpected surname or locality | A record shows a different mother's surname, parish, or birthplace than the tree assumes. | Log it as an explicit conflict; it may point to a remarriage, migration, or a homonym from another family. |

## 5. Re-verify before keeping changes

Whenever you propose a correction, addition, or rejection against an existing tree, re-read the original primary image itself rather than an earlier transcription or chat note. Compare every field directly against the image and keep the change only if the image supports it. If no readable image is available, record the gap explicitly instead of marking the entry verified.
