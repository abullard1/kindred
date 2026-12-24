# Release checks

Run these checks on a fresh extracted copy using fictional data only. Never test with a real family archive.

1. Run `node --test`. Open `index.html` offline directly from disk. Step through the tour, replay it from the notebook, skip it, and test **Start blank** from the tour. Confirm the starter example loads 15 people, 3 illustrated records, and 1 search.
2. In **Tree**, switch between Fan chart and Pedigree, change generation count, focus a branch, pan, zoom, and reset. Navigate segments with arrow keys and Enter. Open Story, Family, Sources, and Notes. Search with `Ctrl+K` (or `⌘K`) for Nell, a source, and a claim. Confirm Back and Escape close panels cleanly.
3. In **Artifacts**, open two records side by side, rotate, zoom, reset, and step forward and back. Confirm each transcript matches the active record. Check **Timeline** filters and the **Summary** chapter selector.
4. In **Places**, zoom out to 45% and minimum zoom as well as zoomed-in clusters. Confirm there are no horizontal wrapping bands across high latitudes, clusters open cleanly, and unmapped entries appear.
5. Click **Start blank** (or **Clear template** in the notebook) to reset to a clean slate. Open all five views empty, then restore the example from the notebook to verify switching works both ways.
6. In a blank archive, add two people and one source, link a parent with a claim, enter markup characters in a name to confirm literal text rendering, and verify circular parent links are rejected.
7. Attach a test PNG, export `kindred.json`, verify the download, and reopen it. Confirm local media must be re-selected, a mismatched SHA-256 triggers a warning, and malformed JSON leaves the current archive intact.
8. Check a narrow mobile viewport (around 360 px) across all five views, chart controls, drawers, editor, and notebook, including keyboard navigation.
9. Inspect the release file list and contents to confirm zero real family records, personal paths, credentials, deployment settings, or private images are included.
