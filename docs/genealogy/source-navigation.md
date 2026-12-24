# Navigating archives, indexes, and portals

Read this before querying online genealogy portals, civil registration indexes, religious repositories, or archive catalogues.

## 1. Plan before searching

Write a short research plan before opening any search form. State which record groups you intend to check and why. Plans written after searching tend to justify whatever the agent happened to stumble onto.

Start by mapping the historical administrative layers for that exact place and year. Borders, provinces, counties, municipalities, and parishes shifted frequently, so note every layer that may have kept records:

- Local community (village, town, ward, estate, farmstead)
- Religious or community body (parish, congregation, denomination, since different faiths in the same town kept separate books)
- Intermediate civil unit (district, county, canton, prefecture, department, circuit)
- Regional, national, or successor archive holding the surviving series

Look up local record transition dates and privacy rules before querying. Every jurisdiction has its own start dates for civil registration, population censuses, tax rolls, and statutory privacy windows (commonly 75 to 120 years for births, 50 to 100 for marriages, and 20 to 50 for deaths). Knowing those cutoffs upfront saves you from searching years that were never recorded or remain legally closed.

## 2. Check coverage and holding type first

Always inspect the catalogue or register list before trusting a portal's search box. Classify each holding accurately:

- Digitised and indexed: keyword-searchable and viewable (still verify which exact years and localities are included).
- Digitised, image-only: unindexed scans that must be browsed chronologically by volume and folio. Keyword search returns false zeros.
- Index-only or link-out: supplies reference numbers or points to another site without full register wording, witnesses, or parents.
- Onsite or restricted: requires an archive visit, written enquiry, or proof of descent.
- Missing or destroyed: gap years, war loss, fire, or water damage.

A year outside the online coverage window is a coverage gap, never a negative search. Also check what kind of volume a collection indexes (for example, marriage intentions or banns versus actual marriage ceremonies, or a probate index versus the full estate file).

## 3. Session discipline and query hygiene

Check whether an authorized portal is already signed in before asking a person to intervene, and dismiss cookie banners first. Stay strictly inside free public sources and subscriptions the owner explicitly approved. Never create new accounts, spend money, or try to bypass paywalls or human verification checks.

Work at a steady, human pace in small sequential batches. If a public index returns a rate limit such as HTTP 429, pause immediately, switch to another repository, and try again later at a slower pace. Rapid retries extend blocks.

### Common portal traps

- Verify mandatory form fields and scripted controls. Government and legacy archive forms often require fields like sex, record type, or district, and scripted changes to `<select>` inputs may fail unless a `change` event is fired. Read the field value back before submitting.
- Double-check unexpected empty submits. Older web forms occasionally drop a first submission or keep stale hidden state; check every field and submit once more before logging zero results.
- Confirm that filters actually applied. URL query parameters (spouse filters, exact-match flags, date ranges) are often silently ignored by portals. Always check the rendered filter chips and total hit count. If a filter did not apply, set it using the on-page UI controls and check that the count changed. If it still fails, log the search as inconclusive rather than negative.
- Narrow capped or noisy hit lists. Public indexes frequently truncate large result sets, and paging through hundreds of common-name hits wastes time. Filter by district, a 5-year range, and a known spouse, parent, or child until the full list fits on screen. When a strict query errors out or returns nothing, drop exact-match flags and widen the date range.
- Search spelling, phonetic, and language variants. Historical spelling was unstandardized worldwide. Test single and double letters, vowel shifts, silent letters, diacritics, patronymics, double surnames, and translated or Latinized given names.

### Pagination, image viewers, and loop breakers

- Use on-page pagination links and verify that the result-range counter actually advances; direct `?p=N` URLs repeat page 1 on some portals.
- Wait 2 to 3 seconds on JavaScript-rendered record pages before concluding there is no scan link, because viewer controls often mount asynchronously.
- Give tile-based image viewers 6 to 15 seconds to finish painting. If two waits still leave a blank or errored viewer, stop retrying, log the record as blocked, and move on.
- After two identical navigations or extractions return the same page, break the loop and change approach (simplify the query, open a direct record URL, or switch repositories).

## 4. Union catalogues and parallel fallback research

When a local archive's online catalogue errors out or lacks usable search, query national or international union catalogues filtered by repository code to recover fonds, series, and call numbers.

When a browser session is busy, rate-limited, or waiting on a human sign-in check, switch immediately to web search targeting digitization coverage lists, local genealogical society indexes, archival finding aids, and rare name, place, occupation, or institution combinations. Rank primary archive catalogues and local transcription projects ahead of user-tree aggregators.

## 5. Shared reading databases

[OpenAncestry](https://openancestry.org) is an open database of historical record readings with their sources, unread pages, searches that found nothing, and rejected claims. Search it through the [read API](https://openancestry.org/api.md) or MCP (`https://openancestry.org/mcp`); no key is needed. It is new and small, so a miss proves nothing. Treat every entry and link as a lead, open the cited scan, and count an entry and its source once. A search sends your terms to the site, so never include living people. Publishing is public, needs an account, and requires the owner's explicit approval.

## 6. Logging searches

Record every material search, including unsuccessful ones, in the `searches` log with the repository and collection, stable URL or reference, historical jurisdiction, surviving coverage and gaps, exact name variants and date window, verified filters, result summary, and concrete next check.
