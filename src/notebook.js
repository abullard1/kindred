"use strict";

function notebook() {
  shell(
    title("Kindred notebook") +
      "<p>" +
      (archive.demo
        ? "This is a fictional starter archive. Clear it to start your own family tree."
        : "Keep your archive JSON and scans in a private folder.") +
      "</p>" +
      '<div class="row wrap">' +
      (archive.demo
        ? btn("resetBlank()", "Clear template", "primary")
        : btn("resetBlank()", "New blank archive", "border") +
          btn("restoreExample()", "Load example", "border")) +
      btn("document.getElementById('input').click()", "Open JSON", "border") +
      btn("download()", "Export JSON", archive.demo ? "border" : "primary") +
      btn("chooseFile()", "Load files", "border") +
      "</div>" +
      '<p class="small">' +
      (dirty ? "Unsaved changes. " : "") +
      "Export before closing. Original files stay separate." +
      "</p><hr>" +
      '<div class="row wrap">' +
      btn("edit('people')", "Add person", "border") +
      btn("edit('sources')", "Add source", "border") +
      (root
        ? btn("edit('claims')", "Add claim", "border") +
          btn("edit('searches')", "Log search", "border")
        : "") +
      btn("tour(0)", "Tour", "border") +
      "</div><hr>" +
      mini("Research log") +
      archive.searches
        .slice()
        .reverse()
        .map(
          (r) =>
            '<div class="kin">' +
            personRow(r.person, r.date) +
            "<strong>" +
            esc(r.scope) +
            "</strong><p>" +
            esc(r.result) +
            "</p><p>Next check: " +
            esc(r.next) +
            "</p>" +
            btn(
              "edit('searches',searchesById['" + r.id + "'])",
              "Edit search",
              "border",
            ) +
            "</div>",
        )
        .join("") +
      '<hr><div class="row wrap"><a class="btn" href="docs/genealogy/README.md" target="_blank" rel="noopener">Research doctrines</a><a class="btn" href="AGENTS.md" target="_blank" rel="noopener">Agent instructions</a></div>',
  );
}

function resetBlank() {
  load(emptyArchive());
  toast("Cleared to a blank archive. Add your first person to begin.");
}

function restoreExample() {
  load(structuredClone(example));
  demoMedia();
  refresh();
  home();
  toast("Restored the fictional starter example.");
}

function saveNote(id) {
  people[id].note = $("#note").value;
  dirty = true;
  toast("Note updated. Export JSON to keep changes.");
}

function load(data) {
  validate(data);
  if (dirty && !confirm("Discard changes in memory? Cancel to export first."))
    return;
  clearMedia();
  archive = data;
  book = [];
  galleryItems = [];
  current = null;
  compare = null;
  groups = [];
  recordFocus = null;
  $("#fields").replaceChildren();
  dirty = false;
  refresh();
  home();
}

$("#input").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    load(JSON.parse(await file.text()));
  } catch (error) {
    toast("Could not open archive. " + error.message);
  }
};

function download() {
  const link = document.createElement("a");
  link.download = "kindred.json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(archive, null, 2)], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  shell(
    title("Export archive") +
      "<p>Verify the downloaded JSON before closing. Keep original files alongside it.</p>" +
      btn("dirty=false;closeAll()", "I saved a copy", "primary"),
    true,
  );
}
function el(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children.filter((value) => value != null));
  return node;
}

const fields = {
  people: {
    name: "Name",
    lifespan: "Years shown on the tree",
    spouse: "Spouse",
    bio: "Biography",
  },
  claims: {
    person: "Person",
    text: "Claim",
    parent: "Parent if applicable",
    date: "Date or year",
    place: "Place",
    latitude: "Latitude",
    longitude: "Longitude",
    role: "Relationship label",
    grade: "Grade",
    sources: "Sources (select all that apply)",
    reason: "Reasoning and conflicts",
  },
  sources: {
    citation: "Repository, reference and URL",
    kind: "Source type",
    accessed: "Date consulted",
    url: "Record URL",
    translation: "Translation",
    assessment: "Assessment",
    transcript: "Verbatim text",
    file: "Private file reference",
    sha256: "SHA-256",
  },
  searches: {
    person: "Person",
    date: "Search date",
    scope: "Collection, ranges and variants",
    result: "Result and coverage",
    next: "Next check",
  },
};

function edit(table, row) {
  const form = $("form");
  const draft = row || { person: personId || root, sources: [] };
  const choices = archive.people.map((p) => [p.id, p.name + " / " + p.id]);
  const options = {
    person: choices,
    spouse: [["", "None"], ...choices],
    parent: [["", "None"], ...choices],
    grade: grades.map((g) => [g, g]),
    kind: kinds.map((k) => [k, k]),
  };
  $("#title").textContent =
    (row ? "Edit " : "Add ") +
    {
      people: "person",
      claims: "claim",
      sources: "source",
      searches: "search",
    }[table];
  $("#fields").replaceChildren();
  $("[role=alert]").textContent = "";
  for (const [key, label] of Object.entries(fields[table])) {
    if (key === "sources") {
      const group = el("fieldset", el("legend", label));
      for (const s of archive.sources) {
        const input = el("input");
        input.type = "checkbox";
        input.name = key;
        input.value = s.id;
        input.checked = draft.sources.includes(s.id);
        group.append(el("label", input, s.citation));
      }
      if (!archive.sources.length)
        group.append("Add records in Sources first.");
      $("#fields").append(group);
      continue;
    }
    const multiline = ["reason", "bio", "transcript", "result"].includes(key);
    const input = el(
      options[key] ? "select" : multiline ? "textarea" : "input",
    );
    input.name = key;
    if (options[key])
      for (const [value, text] of options[key])
        input.add(new Option(text, value));
    if (draft[key] != null) input.value = draft[key];
    $("#fields").append(el("label", label, input));
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const item = {
      ...row,
      ...Object.fromEntries(values),
      id: row?.id || crypto.randomUUID(),
    };
    if (table === "claims") item.sources = values.getAll("sources");
    const updated = row
      ? archive[table].map((r) => (r === row ? item : r))
      : [...archive[table], item];
    try {
      const next = { ...archive, [table]: updated };
      archive = validate(next);
    } catch (error) {
      $("[role=alert]").textContent = error.message;
      return;
    }
    if (
      table === "sources" &&
      row &&
      (row.file !== item.file || row.sha256 !== item.sha256)
    ) {
      if (files[row.id]) URL.revokeObjectURL(files[row.id]);
      delete files[row.id];
      delete images[row.id];
    }
    dirty = true;
    $("#editor").close();

    refresh();
    if (table === "people" && !root) root = item.id;
    go(page);
    if (table === "people") person(item.id);
    if (table === "claims") person(item.person, 2);
    if (table === "sources") view(item.id);
    if (table === "searches") notebook();
    toast("Updated in memory. Export to keep changes.");
  };
  $("#editor").showModal();
}
$("#cancel").onclick = () => $("#editor").close();
window.onbeforeunload = (event) => {
  if (dirty) {
    event.preventDefault();
    event.returnValue = true;
  }
};

const steps = [
  [
    "Explore a starter family",
    "This example family is fictional. Click any segment to open a profile, choose Show in tree to follow a branch, or switch to Pedigree at the bottom.",
  ],
  [
    "Trace claims to records",
    "Open Artifacts to compare the baptism register against the directory index. Summary walks through the reasoning, and the notebook holds the search log.",
  ],
  [
    "Start your own archive",
    "Click Start blank below (or Clear template in the top-right notebook) to wipe this example and start fresh. Export JSON before closing so your work stays saved.",
  ],
];
function tour(i) {
  $("#heading").textContent = steps[i][0];
  $("#guide").textContent = steps[i][1];
  $("#next").textContent = i === steps.length - 1 ? "Finish" : "Next";
  $("#next").onclick = () =>
    i + 1 < steps.length ? tour(i + 1) : $("#intro").close();
  if (!$("#intro").open) $("#intro").showModal();
}

$("#skip").onclick = () => $("#intro").close();
$("#blank").onclick = () => {
  $("#intro").close();
  resetBlank();
};
$("#intro").onclose = () => {
  try {
    localStorage.setItem("kindred.tour", "seen");
  } catch {
    /* Storage may be disabled. */
  }
};
demoMedia();
refresh();
home();
let seen = false;
try {
  seen = localStorage.getItem("kindred.tour") === "seen";
} catch {
  /* Show the tour. */
}
if (!seen) tour(0);
