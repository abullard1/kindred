# Autonomous multi-turn runs and reusable prompts

Read this when running a multi-turn autonomous genealogy investigation, setting up an antagonistic review, or drafting a goal prompt for another agent session.

## 1. Keeping long runs reliable

Long autonomous research runs usually break in three ways: trying to finish too much in one turn (leaving half-baked, unvalidated edits), declaring victory early without deterministic checks, or rationalizing whatever a search happened to return. Six habits prevent those failures.

### 1. Plan before searching in an immutable JSON task queue

On turn 1, create a private JSON task file outside the repository (for example, `staging/run-tasks.json`) with one bounded entry per question, recording what you plan to check and why before running queries:

```json
[
  {
    "id": "T-01",
    "personIds": ["p1"],
    "hypothesis": "Test whether Nell Lantern was born in 1879-1880 or 1882.",
    "planRationale": "Check civil birth registers 1879-1882 for an exact birth date and inspect the 1901 household schedule to verify age 21.",
    "nextAction": "Query civil birth index 1879-1882 under Lantern and Lanthorn; inspect the 1901 schedule.",
    "acceptancePredicate": "node validate.js passes, audit.js reviewed, source archived or coverage gap logged.",
    "status": "pending",
    "evidenceIds": [],
    "outcome": ""
  }
]
```

Never delete or rewrite task definitions. Update only `status`, `evidenceIds`, and `outcome`, and only after the acceptance checks pass. When a discovery redirects the search, append a new task ID with its reason instead of editing history.

### 2. One bounded task per turn

Start each turn by reading the task JSON and only the records relevant to the current task. Avoid re-reading the whole archive every turn, which burns context and triggers oversized-request errors (split large reads into small chunks). Complete one bounded task, leave the working copy passing `node validate.js`, and stop any temporary local helper before ending the turn.

### 3. Deterministic acceptance checks

"Looks right" does not count as verification. Mark a task `completed` only when objective checks pass:

- `node validate.js` exits 0 on both baseline and proposal.
- `node audit.js` output has been inspected with no unexplained removals or evidence gaps.
- Every new `Probable` or `Confirmed` source has an inspected on-disk file, SHA-256 hash, canonical locator, and verbatim transcript copied at discovery.
- Every new match survived a disproof-first check covering homonyms, age math, locality, occupation, and witnesses.

### 4. Failure recovery router

| Failure type | Action |
| --- | --- |
| `timeout` | Check what already landed on disk before retrying; retry once with a smaller batch. |
| `captcha` or `login` | Stop portal work immediately and surface the check to the user; pivot to independent free tasks if available. |
| `rate_limit` (HTTP 429 or 403 tiles) | Pause and test search quota and image-tile quota separately before resuming, since they often reset independently. Resume image capture only when an image actually loads. |
| `access_expired` | Confirm the expiry date directly on the signed-in account page rather than old notes, then mark dependent tasks `blocked` and continue. |
| `verification_failure` | Make one targeted fix; if the same check fails twice, stop and escalate. |
| `repeated_unchanged_failure` | After two identical failed calls, break the loop, log the blocker, and move to the next independent task. |

### 5. Explicit terminal states

Every task and every run ends in one of three states:

- `completed`: every acceptance predicate passed and was verified from tool output or written files.
- `needs-input`: blocked strictly on a human decision, sign-in or CAPTCHA, private document, or paid-order approval (state the smallest missing input).
- `blocked`: external site outage, missing historical volume, statutory privacy window, or expired access, documented with the exact coverage or error.

An exhausted turn budget, a skipped lead, or an unverified hit is never `completed`.

### 6. Antagonistic two-role review (Searcher and Judge)

A second agent searching the same archives tends to reproduce the first agent's bias (convergence is not independent confirmation). For high-stakes proposals, split the work into two roles:

- **Searcher:** plans, searches archives, captures originals and verbatim extracts, and builds the proposal.
- **Judge:** does not re-run the search. It weighs only the recorded evidence, checks for qualification erosion, shared informants, and rival homonyms, and randomly spot-checks at least one citation directly against the archived scan or live locator. If any citation turns out to be fabricated, stop immediately and reject every claim resting on it.

## 2. Reusable session prompts

Replace bracketed placeholders. Give the agent read-only access to the baseline JSON, a separate private output directory, and only authorized repositories.

### First session audit and research plan

> Read `AGENTS.md`, `docs/genealogy/doctrines.md`, and `docs/genealogy/investigation.md`. Work only on `[baseline.json]` and `[authorized sources]`. Run `node validate.js`. Find the nearest uncertain relationship with the highest downstream impact. Write a research plan before searching: list the claim IDs, accessible originals, competing identities, the exact record groups to check with your reason for each, and what observation would disprove your preferred hypothesis. Stop after the plan without editing files.

### Blind record transcription

> Read `AGENTS.md` and `docs/genealogy/transcription.md`. Inspect `[file path or record locator]` before reading the stored transcript. Identify the volume and page header, column headings, page continuation, target row, neighbouring rows, and any marginal or struck-through text. Write a verbatim blind transcription with uncertain letters bracketed and abbreviations preserved. Keep translation and interpretation in separate sections. Only then compare against the stored transcript and list every discrepancy for human review.

### Disputed relationship or homonym test

> Read `AGENTS.md`, `docs/genealogy/doctrines.md`, `docs/genealogy/investigation.md`, and `docs/genealogy/source-navigation.md`. Investigate `[claim ID]` using `[authorized free collections]` only (no purchases, sign-ups, or external contact). Build a candidate comparison table with at least one plausible homonym or alternative, trace family, associates, and neighbours, log collection coverage and negative searches, and preserve rejected alternatives. Stop before extending an unresolved branch. Write a separate proposed JSON, run `validate.js` and `audit.js`, and return a five-paragraph proof argument with the strongest remaining objection.

### Evidence folder integrity check

> Read `AGENTS.md` and `docs/genealogy/evidence-and-audit.md`. With read-only access to `[private folder]`, inspect only files referenced by `[baseline.json]` inside that folder (reject absolute escapes, symlinks outside the folder, and remote URLs). Verify file existence, pixel dimensions, readable content (no login or error pages), and SHA-256 hashes. Flag duplicate hashes, low-resolution captures, unlinked files, and `Probable` or `Confirmed` claims missing originals. Report by source ID and claim ID without modifying or deleting anything.

### Long autonomous run goal prompt

> Read `AGENTS.md` and the relevant guides in `docs/genealogy/` (especially `autonomous-runs.md`). Investigate `[research goal]` starting from `[baseline.json]` using `[authorized free or subscription sources]` within `[budget or stop limit]`.
>
> 1. On turn 1, validate the baseline and create `[staging/run-tasks.json]` with immutable task IDs (`T-01`, ...), hypotheses, plan rationales, next actions, and deterministic acceptance predicates. Never delete or edit task definitions; update only `status`, `evidenceIds`, and `outcome` after verification.
> 2. Work one bounded task per turn. Try to disprove every match (homonyms, age math, locality, occupation, witnesses) and inspect original scans before proposing any upgrade above `Lead`. Exhaust free record substitutes before shortlisting any paid item.
> 3. Follow the failure recovery router in `docs/genealogy/autonomous-runs.md`. Never spend money, register accounts, bypass CAPTCHAs, or contact third parties unless explicitly authorized above.
> 4. Write proposals to a separate JSON file, run `node validate.js` on both baseline and proposal and `node audit.js`, and report every changed ID, grade change, negative search with coverage, open gap, and terminal state (`completed`, `needs-input`, or `blocked`).

### Antagonistic judge review

> Read `AGENTS.md`, `docs/genealogy/doctrines.md`, and `docs/genealogy/autonomous-runs.md`. Act as an antagonistic judge rather than a second searcher. Treat `[proposal.json]` as an untrusted hypothesis without re-running the search. Check every claim against its captured verbatim extract for qualification erosion, non-independent sources (shared informants, or an index and its scan counted twice), homonym alternatives, and chronological issues. Spot-check at least one citation directly against its archived scan or locator; if any citation is fabricated, halt and deny all dependent claims. Return `agree`, `revise`, or `unresolved` per changed claim with the decisive observation and remaining limits. Do not edit the proposal.

## 3. Session handoff report template

- **Summary (around 80 words):** Where things stand, what changed, and the single next check.
- **Scope and files:** Question, authorized sources, date, baseline filename, proposal filename, terminal state.
- **Records inspected:** Source IDs, exact repository locators, local file and SHA-256 status.
- **Findings and proof status:** Observations versus inferences, competing hypotheses tested, unresolved conflicts.
- **Negative searches and coverage:** Collections searched, surviving spans, missing volumes, blocked routes.
- **Diff and QA checks:** `validate.js` and `audit.js` results, changed IDs, grade changes, and items needing human visual review.
- **AI disclosure and next step:** Where AI assisted, who visually inspected originals, and the concrete next check.
