const recordTitle = (x) => x.citation;
const img = (x) => images[x.id] || "";
let galleryItems = [],
  recordFocus;
function artifacts() {
  const filters = {
    all: "All sources",
    images: "Images",
    pdf: "PDFs",
    ...Object.fromEntries(kinds.map((k) => [k, k])),
  };
  main.innerHTML =
    '<section class="content archiveShelf"><div class="row wrap shelfHead"><h1>Artifacts</h1><span id="count" class="mono" aria-live="polite"></span><label>' +
    icon("search") +
    '<input type="search" aria-label="Search artifacts" placeholder="Name, year, reference" value="' +
    esc(filter) +
    '" oninput="filter=this.value;gallery()"></label><select aria-label="Record type" onchange="category=this.value;gallery()">' +
    Object.entries(filters)
      .map(([v, t]) => opt(v, t, category))
      .join("") +
    "</select>" +
    btn("edit('sources')", "Add source", "border") +
    '</div><div class="grid"></div><div id="more"></div></section>';
  gallery();
}
function gallery(n = 48) {
  const q = normalize(filter.trim()),
    exact = archive.sources.find((s) => normalize(s.id) === q);
  const ordered = archive.sources;
  galleryItems = ordered
    .filter(
      (x) =>
        (category === "all" ||
          category === x.kind ||
          (category === "images" && images[x.id]) ||
          (category === "pdf" && /\.pdf$/i.test(x.file || ""))) &&
        (!q ||
          (exact
            ? x === exact
            : normalize(
                [
                  x.id,
                  x.citation,
                  x.transcript,
                  refs(x).join(" "),
                  x.translation,
                  recordTitle(x),
                  ...owners(x).map(name),
                ].join(" "),
              ).includes(q))),
    )
    .sort((a, b) => Number(!!images[b.id]) - Number(!!images[a.id]));
  book = galleryItems;
  $("#count").textContent = book.length.toLocaleString("en-GB");
  let imageCount = book.filter((x) => images[x.id]).length;
  $(".archiveShelf .grid").innerHTML =
    book
      .slice(0, n)
      .map((x) => {
        const id = x.id,
          pic = images[id],
          title = recordTitle(x),
          caption = /\.pdf$/i.test(x.file || "") ? "PDF" : kind(x);
        return btn(
          "openGalleryRecord('" + id + "')",
          (pic
            ? '<span class="pic"><img loading="lazy" decoding="async" src="' +
              pic +
              '" alt=""></span>'
            : icon("file-text", 18)) +
            '<span class="clip">' +
            esc(title) +
            '</span><span class="recordId">' +
            id +
            (pic ? "" : " / " + esc(caption)) +
            "</span>",
          "tile " + (pic ? "photo" : "textRecord"),
          id + ": " + title,
        );
      })
      .join("") || empty("No matching sources.");
  $("#more").innerHTML =
    n < book.length
      ? btn("gallery(" + (n + 60) + ")", "Load more", "border") +
        (n < imageCount && imageCount < book.length
          ? btn(
              "gallery(" +
                book.length +
                ');document.querySelector(".textRecord").scrollIntoView()',
              "Other sources " + icon("arrow-right"),
            )
          : "")
      : "";
}
function openGalleryRecord(id) {
  book = galleryItems;
  view(id, true);
}
function closeRecord() {
  light.innerHTML = "";
  if (recordFocus?.isConnected) recordFocus.focus({ preventScroll: true });
}
function view(id, keep = false) {
  const x = records[id];
  if (!x) return;
  if (!light.innerHTML) recordFocus = document.activeElement;
  if (!keep || !book.includes(x)) book = archive.sources;
  const immersive = !!$(".viewer.focusView");
  current = x;
  angle = docX = docY = 0;
  docZ = 1;
  compare = null;

  const number = book.indexOf(x),
    rel = owners(x),
    choices = archive.sources.filter((r) => r !== x && img(r));
  const local = files[id]
    ? '<a class="btn" target="_blank" rel="noopener noreferrer" href="' +
      files[id] +
      '">Open file</a>'
    : "";
  const online = /^https?:\/\/[^\s]+$/.test(x.url)
    ? '<a class="btn" target="_blank" rel="noopener noreferrer" href="' +
      esc(x.url) +
      '">Archive ' +
      icon("arrow-up-right") +
      "</a>"
    : "";

  const citations = [
    ["Archive", x.citation],
    ["Accessed", x.accessed],
    ["Evidence", x.kind],
    ["Claims", refs(x).join(", ")],
    ["People", rel.join(", ")],
    ["URL", x.url],
    ["File", x.file],
    ["SHA-256", x.sha256],
  ];
  light.innerHTML =
    '<div role="dialog" aria-modal="true" aria-label="Record ' +
    id +
    '" class="viewer recordViewer' +
    (immersive ? " focusView" : "") +
    '"><div class="sheet"><div class="row spread docbar">' +
    mini(id + " (" + (number + 1) + " of " + book.length + ")") +
    '<div class="row">' +
    ib("stepDoc(-1)", "chevron-left", "Previous record") +
    ib("stepDoc(1)", "chevron-right", "Next record") +
    ib("closeRecord()", "x", "Close viewer") +
    ib("toggleInfo()", "panels-top-left", "Toggle details") +
    '</div></div><div class="stage" id="paper"></div><div class="tools"></div></div><aside class="info">' +
    mini(id + " / " + kind(x)) +
    "<h3>" +
    esc(recordTitle(x)) +
    "</h3>" +
    (local || online
      ? '<div class="row wrap">' + local + online + "</div>"
      : "") +
    btn("edit('sources',records['" + id + "'])", "Edit source", "border") +
    btn("chooseFile('" + id + "')", "Open local file", "border") +
    (img(x) && choices.length
      ? '<select aria-label="Compare records" onchange="compare=records[this.value];showDoc()"><option value="">Compare records…</option>' +
        choices
          .map((r) => opt(r.id, r.id + ": " + recordTitle(r).slice(0, 68)))
          .join("") +
        "</select>"
      : "") +
    (img(x)
      ? "<hr>" +
        mini("Record extract") +
        '<p class="paper">' +
        esc(x.transcript) +
        "</p>"
      : "") +
    (x.translation
      ? mini("Translation") + "<p>" + esc(x.translation) + "</p>"
      : "") +
    rel.map((i) => personRow(i)).join("") +
    (x.assessment
      ? "<details><summary>Research assessment</summary><p>" +
        esc(x.assessment) +
        "</p></details>"
      : "") +
    "<details><summary>Linked claims (" +
    refs(x).length +
    ")</summary>" +
    refs(x)
      .map((i) => claim(assertions[i]))
      .join("") +
    "</details><details><summary>Provenance</summary><dl>" +
    citations
      .filter((pair) => pair[1])
      .map(([label, t]) => "<dt>" + esc(label) + "</dt><dd>" + esc(t) + "</dd>")
      .join("") +
    "</dl></details></aside></div>";
  showDoc();
  $('.docbar [aria-label="Close viewer"]').focus({ preventScroll: true });
}
function toggleInfo() {
  $(".recordViewer").classList.toggle("focusView");
}
function stepDoc(d) {
  view(book[(book.indexOf(current) + d + book.length) % book.length].id, true);
}
function showDoc() {
  const old = $("#paper");
  old.replaceWith(old.cloneNode(false));
  const s = $("#paper"),
    x = current,
    f = img(x);
  docZ = 1;
  docX = docY = angle = 0;
  s.classList.toggle("reading", !f);
  s.innerHTML = f
    ? [x, compare]
        .filter(Boolean)
        .map(
          (v) =>
            '<div class="scanPane"><img draggable="false" alt="' +
            esc(recordTitle(v)) +
            '" src="' +
            img(v) +
            '">' +
            (compare ? '<span class="scanTag">' + v.id + "</span>" : "") +
            "</div>",
        )
        .join("")
    : '<article class="recordText">' +
      mini("Record extract (" + x.id + ")") +
      '<p class="paper">' +
      esc(x.transcript) +
      "</p>" +
      empty(files[x.id] ? "" : "No original image loaded.") +
      "</article>";
  $(".sheet .tools").innerHTML = f
    ? '<div class="group">' +
      ib("docZoom(.8)", "minus", "Zoom out") +
      btn("docZoom(0)", "100%", "docpercent", "Reset image") +
      ib("docZoom(1.25)", "plus", "Zoom in") +
      ib("angle+=90;docZoom(1)", "rotate-cw", "Rotate") +
      "</div>" +
      mini(x.id)
    : "";
  if (f) {
    pointer(
      s,
      (a, b) => {
        docX += a;
        docY += b;
        docZoom(1);
      },
      docZoom,
    );
    s.ondblclick = (e) => docZoom(docZ > 1.01 ? 0 : 2.5, e.clientX, e.clientY);
  } else s.ondblclick = null;
}
function docZoom(f, x, y) {
  const old = docZ;
  if (!f) {
    docX = docY = angle = 0;
    docZ = 1;
  } else {
    docZ = Math.max(0.25, Math.min(18, docZ * f));
    const rects = [...document.querySelectorAll(".scanPane")].map((e) =>
      e.getBoundingClientRect(),
    );
    const r = rects.find((r) => x >= r.left && x <= r.right) || rects[0];
    const a = x == null ? 0 : x - r.left - r.width / 2,
      b = y == null ? 0 : y - r.top - r.height / 2;
    docX = a + ((docX - a) * docZ) / old;
    docY = b + ((docY - b) * docZ) / old;
  }
  document
    .querySelectorAll("#paper img")
    .forEach(
      (e) =>
        (e.style.transform =
          "translate(" +
          docX +
          "px," +
          docY +
          "px) scale(" +
          docZ +
          ") rotate(" +
          angle +
          "deg)"),
    );
  $(".docpercent").textContent = Math.round(docZ * 100) + "%";
}
