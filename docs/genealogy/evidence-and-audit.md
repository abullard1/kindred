# Evidence capture, integrity checks, triage, and auditing

Read this when saving primary files, checking SHA-256 hashes, using automated vision or decision triage, or auditing proposed edits to an archive.

## 1. Three-layer evidence preservation

Preserve every consulted source, whether from a free repository or an authorized subscription, across three layers at the moment the claim is logged:

1. **Unaltered native original file:** Download the repository's native image or PDF (full-resolution JPEG, PNG, TIFF, or PDF) whenever permitted. Do not label a cropped viewport screenshot, thumbnail, or fit-width canvas export as a native original. If only a canvas capture or low-resolution preview is obtainable, record its exact pixel dimensions (`WxH`) and label it accurately. Visually inspect every saved file to verify dimensions, edges, headings, facing pages, marginal notes, and that you actually captured a record rather than a login wall, blank tile, or error page.
2. **Canonical locator and full-page context:** Store the stable record URL (with session tokens stripped and search URLs resolved to the specific entry) alongside the physical or catalogue reference so the item stays retrievable if a website changes. When saving a full-page web capture alongside an original scan, capture at native desktop width (at least 1280 CSS px, or 2560 px at 2x HiDPI) and reject downscaled narrow renders.
3. **Structured source row and verbatim transcript:** Record the source in the JSON with repository citation, `kind`, `accessed` date, `url`, verbatim `transcript`, private relative `file` path, and `sha256`. Keep private evidence files outside the public repository with owner-only permissions (`chmod 600`).

## 2. SHA-256 integrity, deduplication, and lineage

Compute a SHA-256 hash when saving each file and re-check it after copying (Kindred's viewer calculates and checks SHA-256 automatically when local files are loaded). Remember that a valid checksum proves file integrity, never historical truth or accurate transcription.

- **Deduplicate by hash:** Before creating a new source ID, compare the file's SHA-256 against already archived files. A byte-identical download is the same source; delete the duplicate and reuse the existing source ID so one scan is never counted twice.
- **Keep superseded captures:** When a higher-resolution native download replaces an earlier canvas capture or low-res scan, keep the earlier file privately for audit history and note `supersedes <old-source-id>` in `assessment`.
- **Split conflated files cleanly:** If one source ID turns out to hold two distinct records, keep the original ID for the first record, create a new ID for the second, rename the files clearly, and update every claim that cites them before running validation.
- **Quarantine non-evidence files:** Move search-result HTML dumps, error pages, and index-only pages with no scan out of the main `sources/` directory (into a `quarantine/` or `staging/` folder) so every file in `sources/` corresponds to a cited source.

## 3. Immutable IDs and single-writer discipline

Assign fresh UUIDs (or frozen IDs) to new rows and never renumber existing IDs. Read claim and source IDs directly from the validated JSON rather than typing them from memory.

Never let two concurrent sessions edit the same master JSON file at once. Parallel research threads should write candidate claims, transcripts, and negative searches to a separate staging file referencing stable person IDs, leaving one writer to merge, validate, and audit. Whenever claims or files change, refresh any derived summaries or gap reports in the same pass so stale counts are never quoted.

## 4. Automated vision and decision-model triage

When using a vision or decision model to triage large folders of record images (legibility checks, wrong-page detection, candidate ranking, or archive consistency sweeps):

1. Pre-filter options to valid items that actually exist on disk. Otherwise a model can pick a missing file or invalid ID with high confidence.
2. Ask typed questions (single-judgment choices, binary probabilities, or rubric scores) rather than open prose.
3. Calibrate cutoffs on eye-labelled samples before trusting thresholds. Default uncertain bands (such as 0.35 to 0.65) are rough starting points: models can be overconfident on tiny handwriting while underconfident on clean index pages, so calibrate record scans separately from web or index pages.
4. Route near-half probabilities to deterministic checks or human review.
5. Verify every automated flag deterministically on disk (pixel dimensions, eye inspection, file existence, `validate.js`, `audit.js`). Never let a decision model edit an archive directly.
6. Check data-retention policies before sending private scans through an external vision service, and send only authorized material.

## 5. Auditing and 3-2-1 preservation

Before handing off any proposed edit, run:

```sh
node validate.js /private/baseline.json
node validate.js /private/proposal.json
node audit.js /private/baseline.json /private/proposal.json
```

Inspect every `audit.js` exit code 2 (removed IDs or `Probable` / `Confirmed` claims missing `file` or `sha256`), every grade transition, every new parent link, duplicate SHA-256 hashes, impossible dates, and unused sources. Open changed relationships in Kindred in both directions to confirm an unfamiliar reader can trace every claim back to the words in its source.

Keep long-term private backups using the 3-2-1 rule: 3 copies of the archive JSON and original scans on 2 different storage media with 1 encrypted offsite copy, verifying SHA-256 parity after copies and periodically testing an offline restore. Never build a public demo by redacting or blurring a real family archive, because dates, places, and relationships remain re-identifiable; always use synthetic fixtures instead.
