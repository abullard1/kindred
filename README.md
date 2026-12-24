<p align="center">
  <img src=".github/media/banner.svg" alt="Kindred: Offline family trees and archival evidence." width="100%">
</p>

<h1 align="center">Kindred: offline, private genealogy workspace</h1>

<p align="center">
  Open one HTML file, map your family tree, and trace every claim back to the source words.<br>
  Everything stays on your machine, with AI research guides included.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3A3A42?style=flat-square&labelColor=08080A" alt="License: MIT" height="20"></a>
  <a href="#privacy"><img src="https://img.shields.io/badge/network-offline-3A3A42?style=flat-square&labelColor=08080A" alt="Offline" height="20"></a>
  <a href="#open-it"><img src="https://img.shields.io/badge/dependencies-zero-3A3A42?style=flat-square&labelColor=08080A" alt="Zero runtime dependencies" height="20"></a>
  <a href="#checks"><img src="https://img.shields.io/badge/CLI-Node_22+-3A3A42?style=flat-square&labelColor=08080A" alt="Node 22+ optional CLI" height="20"></a>
</p>

<p align="center">
  <a href="#open-it">Open it</a> /
  <a href="#how-it-works">How it works</a> /
  <a href="#privacy">Privacy</a> /
  <a href="#work-with-an-ai-agent">AI research</a> /
  <a href="#checks">Checks</a>
</p>

## Open it

Download or clone this repository and open **`index.html`** in a modern desktop browser. Nothing needs to be installed, built, or hosted.

Kindred opens with a short tour and a fictional starter family (**Lantern / Reed**) showing why an 1882 baptism and an age in a 1901 directory do not settle a birth year. Click **Start blank** in the tour, on the Tree bar, or in **Kindred notebook** (top right) to clear the template and start your own archive.

## How it works

Add people, original scans, verbatim transcripts, and graded claims (`Unverified`, `Lead`, `Probable`, `Confirmed`, `Rejected`). Competing explanations, coverage gaps, and unsuccessful searches live right beside the tree.

<p align="center">
  <img src=".github/media/preview.png" alt="Kindred fan chart showing the fictional Lantern and Reed starter family, navigation bar, and Start blank control." width="820">
</p>

- **Tree:** Fan chart and pedigree views with branch focus, generation limits, keyboard navigation, and profile drawers.
- **Artifacts:** Record gallery and side-by-side scan viewer with zoom, rotation, transcripts, and SHA-256 checksum verification.
- **Timeline:** Era filters, decade navigation, and illustrated-only filtering.
- **Places:** Clustered offline Natural Earth map built from coordinates you supply, plus an unmapped entries list.
- **Summary:** Sourced narrative chapters with clean PDF printing.

Press `Ctrl+K` (or `⌘K` on macOS) to search people, sources, and claims. Press `Esc` to close any drawer or viewer.

## Privacy

Kindred makes **zero network requests**.

- **Edits stay in browser memory** until you click **Export JSON** to save `kindred.json`.
- **Original scans never leave your disk.** Load local PNG, JPEG, WebP, or PDF files from your own private folder; exports store file references and SHA-256 hashes, never image bytes.
- **Keep real family data outside this repository.** The bundled `.gitignore` blocks everything except the public project files by default.

## Work with an AI agent

Kindred ships with an [`AGENTS.md`](AGENTS.md) entry point and seven region-agnostic research guides under [`docs/genealogy/`](docs/genealogy/README.md):

- [Core doctrines and evidence grading](docs/genealogy/doctrines.md)
- [Navigating archives, indexes, and portals](docs/genealogy/source-navigation.md)
- [Reading and transcribing original records](docs/genealogy/transcription.md)
- [Investigating lines, cluster research, and homonyms](docs/genealogy/investigation.md)
- [Free record substitutes, newspapers, and archive enquiries](docs/genealogy/free-routes-and-outreach.md)
- [Evidence capture, integrity checks, and auditing](docs/genealogy/evidence-and-audit.md)
- [Autonomous multi-turn runs and reusable prompts](docs/genealogy/autonomous-runs.md)

Try it on the fictional starter family by exporting `kindred.json` from the notebook and giving your agent read access to this folder and the export:

> Read AGENTS.md and the relevant guides in docs/genealogy/. Work only on my fictional kindred.json export. Review the birth-year claim for Nell Lantern (c4), check its sources, weigh alternative explanations, and log the next discriminating search. Do not use external services. Write a separate proposed JSON file, run validate.js and audit.js, and list the changed IDs.

## Checks

Optional command-line validation and diff auditing require Node.js 22 or newer:

```sh
node --test
node validate.js /private/kindred.json
node audit.js /private/kindred.json /private/kindred-proposed.json
```

`validate.js` checks schema shape, permanent IDs, parent cycles, coordinates, source links, and minimum grading rules. `audit.js` flags grade transitions, removed IDs, unused sources, and `Probable` or `Confirmed` claims missing a file reference or SHA-256 hash (exit code 2 signals items to review).

## Contributing

Run `node --test` and walk through the synthetic [release checks](docs/checks.md) before opening a pull request. Never submit real family records, personal paths, or private scans.

Kindred is built with AI assistance.

## Acknowledgements

Kindred is built with vanilla JavaScript, HTML5, CSS, and SVG, with [Inter](https://rsms.me/inter/), [Lucide](https://lucide.dev/), and [Natural Earth](https://www.naturalearthdata.com/) coastlines via [world-atlas](https://github.com/topojson/world-atlas) and [d3-geo](https://github.com/d3/d3-geo). Research methodology draws on the Board for Certification of Genealogists, Elizabeth Shown Mills, the National Genealogical Society, and Library of Congress paleography guides. See [credits](docs/credits.md) for full details.

## License

Kindred is free software under the MIT License.
