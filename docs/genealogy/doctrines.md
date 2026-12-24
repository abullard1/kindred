# Doctrines, evidence grading, and proof arguments

Read this before creating, revising, or upgrading any claim in a Kindred archive. These principles apply regardless of country, language, or record system.

## 1. The Genealogical Proof Standard

A conclusion holds up when all five parts of the Genealogical Proof Standard (Board for Certification of Genealogists) are met:

1. Reasonably exhaustive research across every surviving record group relevant to the place, period, and administrative layers. Log unsuccessful searches with repository, collection, date span, name variants, and known coverage limits.
2. Complete, reproducible citations answering who created the record, what it is, when it was created, where it is held, and where and when you viewed it, plus a stable locator (no session tokens or ephemeral search links), private local file path, and SHA-256 hash. Copy the citation and verbatim text in the same step you open the record; never compose a citation from memory.
3. Thorough analysis and correlation, weighing provenance, purpose of creation, informant knowledge, and consistency across genuinely independent sources using timelines and whole-family groups.
4. Explicit resolution of conflicting evidence. Never overwrite, hide, or average away contradictions. Record every discrepancy, weigh each informant's knowledge, and either explain the resolution or leave the claim open.
5. A concise, written conclusion for every indirect, disputed, or complex identity, stating what observation could overturn it.

## 2. Sources, information, and evidence

Judge each record along three separate dimensions instead of a single good/bad label:

**Source (what survived).** An `Original` is the actual document or a faithful full-page image (still inspect facsimiles for tight bindings, skipped frames, or lost colour). A `Derivative` is an index, transcription, abstract, database extract, translation, or OCR snippet; derivatives help you locate records, though they strip away neighbourhood and same-page context. An `Authored` work is a compiled genealogy, family chart, online user tree, local history, or AI-generated summary. `Testimony` is oral recollection or an interview note.

Check independence before counting corroboration. A scan, its index entry, and twenty online trees copying that index share one origin. Likewise, a death certificate, gravestone, and obituary are not independent if the same relative provided the details for all three.

**Information (who knew each fact).** Evaluate field by field. Primary information comes from an eyewitness or participant close to the event, such as an officiant recording a ceremony or a parent registering a birth. Secondary information comes from hearsay, later memory, or a third party, such as a relative estimating an elder's age or recalling parents' names on a death certificate. Undetermined information has an unknown informant. One document routinely mixes primary and secondary fields.

**Evidence (how it answers your question).** Direct evidence addresses the question explicitly (still fallible if the informant was mistaken). Indirect evidence combines two or more facts to support an answer. Negative evidence is the meaningful absence of an expected record, valid only when the collection was examined whole, the person was expected to appear, and survival and coverage are verified.

## 3. Evidence grading scale

Grade one statement at a time. Never convert a language model's confidence score into an evidence grade.

| Grade | Requirement | Limits |
| --- | --- | --- |
| `Unverified` | Family chart, oral recollection, or unsourced clue awaiting inspection. | Do not cite or present as established fact. |
| `Lead` | Plausible candidate, derivative index hit, web or press snippet, or unresolved conflict. | Never upgrade above `Lead` on user trees or uninspected index rows alone. |
| `Probable` | Strong direct or converging indirect evidence with alternatives weighed and open gaps stated in `reason`. | Requires at least one cited source and written reasoning naming what is still missing. |
| `Confirmed` | Reviewed `Original` source with primary or knowledgeable information, coverage checked, homonyms and conflicts resolved, and written reasoning. | Never grant from `Derivative`, `Authored`, or `Testimony` alone, or without human visual inspection of the original scan. |
| `Rejected` | Evidence rules out this assertion (wrong person, chronological impossibility, disproved link). | Keep the claim and record why it failed so future searches do not repeat it. Never mark a blocked or incomplete search `Rejected`; leave it unresolved. |

### Common grading pitfalls

- Watch for qualification erosion across summaries. Keep verbatim extracts, interpretation, and archive conclusions separate so a cautious note like "probably her sister, judging by age and household" never quietly turns into "her sister" in the next summary and a confirmed link in the tree.
- Do not hide date conflicts by picking a favourite explanation. When a religious ceremony date and census ages point to different birth years, list every plausible cause (delayed ceremony, an earlier child of the same name who died, a homonym, or rounded age) and name the record that would separate them. Leave the birth-year claim open as `Lead`.
- Keep recorded or social parentage distinct from biological claims. Use `role` and clear wording for adoptive, step, foster, guardian, or recorded relationships.
- Never rewrite an old claim to fit a newer record. Add the new source, note the contradiction, and keep the grade history visible in `reason` or the search log.
- When a parent link is downgraded or rejected, review every ancestor branch above it and stop extending past an uncertain parent unless explicitly asked to explore a speculative line.

## 4. Responsible AI principles

Within the Source/Information/Evidence framework, an AI response is an `Authored` derivative containing information of undetermined origin. It carries zero evidentiary weight until traced back to a real record that says what is claimed. Following the National Genealogical Society's responsible AI framework:

1. **Accuracy:** Check every name, date, place, citation, and parent link against original records. Two model runs on the same image still represent one record. Never invent citations, middle names, or missing calendar dates.
2. **Disclosure:** Note where AI searched, transcribed, translated, or compared material, and who visually checked the originals.
3. **Privacy:** Protect living people and sensitive personal data. Avoid sending private records to unauthorized services or leaking them into public repositories.
4. **Education:** Watch for typical model failure modes: fluent post-hoc rationalization, confirmation bias toward existing tree names, silent name creep, and confident guesses on illegible handwriting.
5. **Compliance:** Follow archive terms of service, copyright rules, licensing, and local privacy laws.

## 5. Writing a falsifiable proof argument

For a disputed link or complex identity, write five short paragraphs in `reason` or a proof note:

1. **Question:** State one concrete question naming the person ID and claim ID.
2. **Observations:** Give the exact facts from inspected sources (`s1`, `s2`), keeping literal text separate from inference.
3. **Correlation and alternatives:** Explain how independent observations fit together and test competing explanations (homonyms, delayed events, remarriages, indexing errors).
4. **Coverage and limits:** List collections checked, surviving date spans, missing volumes, and what remains unseen.
5. **Decision and falsifier:** State the grade, any gap keeping it below `Confirmed`, and the specific record or fact that would overturn your conclusion.

### Example from the fictional starter archive

**Question.** Does Nell Lantern's (`p1`) 1882 baptism establish a birth year of 1882 (`c4`)?

**Observations.** The original chapel register (`s1`) records a baptism on 14 May 1882 for Nell, child of Otis Lantern, printer, and June Reed, of Mill Lane, with no birth date stated. The 1901 directory index (`s2`) lists Nell, age 21, daughter, bookbinder, in Otis Lantern's Mill Lane household.

**Correlation and alternatives.** Father's name, occupation, and street match across `s1` and `s2`, pointing to one household. Age 21 in 1901 implies a birth around 1879 or 1880, which could reflect a delayed baptism, an earlier child named Nell who died young, an indexing error, or a misreported age. The undated family chart (`s3`) is authored and cannot settle the date.

**Coverage and limits.** Paperwick births from 1879 to 1882 were searched under `Lantern` and `Lanthorn` (`r1`), though the 1880 volume is missing. That gap prevents ruling out an 1880 birth.

**Decision and falsifier.** Keep `c1` (`Confirmed`) strictly for baptism on 14 May 1882 and keep `c4` at `Lead`. Inspect the original 1901 household schedule, then search civil birth records and adjacent parishes for 1879 to 1882. A civil birth entry or an 1880 to 1881 infant burial for an earlier Nell would settle or overturn the hypothesis.
