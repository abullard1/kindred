let searchGroup = 0,
  searchSize = 24,
  personTab = 0;
function search(q = "", group = -1, size = 24) {
  shell(
    '<div class="row lookup">' +
      icon("search", 18) +
      '<input id="query" aria-label="Search archive" autocomplete="off" placeholder="Name, place, record or ID" oninput="results(this.value)">' +
      ib("closeAll()", "x", "Close") +
      '</div><div class="tabs lookup-tabs"></div><div id="results"></div>',
    true,
  );
  const field = $("#query");
  field.value = q;
  results(q, group, size);
  field.focus();
  field.closest("section").onkeydown = wrapLookup(
    field.closest("section").onkeydown,
  );
}
function wrapLookup(pass) {
  return (e) => {
    if (light.innerHTML) return;
    if (e.key === "Tab") return pass(e);
    let rows = [
        ...document.querySelectorAll(
          "#results > button,#results > details > summary",
        ),
      ],
      i = rows.indexOf(e.target);
    if (e.key === "Enter" && e.target.id === "query" && rows.length) {
      e.preventDefault();
      rows[0].click();
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    let next = i + (e.key === "ArrowDown" ? 1 : -1);
    (rows[next] || $("#query")).focus();
  };
}
function results(q, group = -1, size = 24) {
  if ($("#query").value !== q) $("#query").value = q;
  let text = normalize(q.trim()),
    words = text.split(/\s+/),
    hit = (s) => {
      let v = normalize(s);
      return words.every((w) => v.includes(w));
    };
  let lists = [
    archive.people.filter((p) =>
      hit(
        [
          p.id,
          p.name,
          p.bio,
          p.lifespan,
          ...events.filter((e) => e.id === p.id).map((e) => e.place),
        ].join(" "),
      ),
    ),
    archive.sources.filter((x) =>
      hit([x.id, x.citation, x.transcript].join(" ")),
    ),
    archive.claims.filter((c) => hit([c.id, c.text].join(" "))),
  ];
  let exact = lists.findIndex((a) => a.some((x) => normalize(x.id) === text));
  searchGroup =
    group >= 0
      ? group
      : exact >= 0
        ? exact
        : Math.max(
            0,
            lists.findIndex((a) => a.length),
          );
  searchSize = size;
  let matches = lists[searchGroup];
  const rank = (r) =>
    normalize(r.id) === text
      ? 0
      : searchGroup === 0 && text && normalize(name(r.id)).startsWith(text)
        ? 1
        : 2;
  matches.sort((a, b) => rank(a) - rank(b));
  $(".lookup-tabs").innerHTML = lists
    .map((a, i) =>
      btn(
        "results($('#query').value," + i + ")",
        ["People", "Sources", "Claims"][i] + " <small>" + a.length + "</small>",
        i === searchGroup ? "active" : "",
      ),
    )
    .join("");
  const rows = [
    (p) => personRow(p.id),
    sourceRow,
    (c) =>
      '<details><summary class="item"><span>' +
      mini(c.id) +
      '<span class="clip">' +
      esc(c.text) +
      "</span></span>" +
      icon("chevron-down") +
      "</summary>" +
      claim(c) +
      "</details>",
  ];
  let list = $("#results"),
    prev = list.scrollTop;
  list.innerHTML =
    matches.slice(0, size).map(rows[searchGroup]).join("") ||
    empty("No matches");
  if (matches.length > size)
    list.insertAdjacentHTML(
      "beforeend",
      btn(
        "results($('#query').value,searchGroup,searchSize+24)",
        "Show more",
        "border lookup-more",
      ),
    );
  list.scrollTop = size > 24 ? prev : 0;
}
function claim(c) {
  const files = c.sources.map((id) => records[id]);
  return (
    btn("edit('claims',assertions['" + c.id + "'])", "Edit claim", "border") +
    '<div><div class="row wrap">' +
    tag(c.grade) +
    mini(c.id + " / " + (c.parent ? "Parent link" : "Claim")) +
    "</div><p>" +
    esc(c.text) +
    '</p><p class="small">' +
    esc(c.reason) +
    "</p>" +
    (c.place ? '<p class="small">' + esc(c.place) + "</p>" : "") +
    '<div class="row wrap">' +
    files
      .map((x) => btn("view('" + x.id + "')", x.id + " ↗", "border"))
      .join("") +
    (files.length ? "" : empty("No linked manifest row")) +
    "</div></div><hr>"
  );
}
function paths(id, target = archive.people[0]?.id, seen = []) {
  if (seen.includes(target)) return [];
  if (id === target) return [[id]];
  return parents(target).flatMap(([p]) =>
    paths(id, p, [...seen, target]).map((a) => [target, ...a]),
  );
}
function profileBack() {
  const prev = back.pop();
  if (!prev) return;
  if (prev.query != null) {
    personId = "";
    search(prev.query, prev.group, prev.size);
    $("#results").scrollTop = prev.y;
    return;
  }
  person(prev.id, prev.tab, false);
  if (prev.path && $(".lineage")) $(".lineage").open = true;
  $(".drawer").scrollTop = prev.y;
}
function lineage(ps) {
  return (
    '<details class="lineage"><summary>' +
    icon("route") +
    '<span class="grow">' +
    (ps.length === 1
      ? "Path to first person"
      : ps.length + " paths to first person") +
    "</span>" +
    icon("chevron-down") +
    "</summary>" +
    ps
      .map(
        (a) =>
          '<div class="trail">' +
          a
            .map((v, i) => {
              const edge = i ? parents(a[i - 1]).find(([k]) => k === v) : null;
              return btn(
                "person('" + v + "')",
                '<span class="step">' +
                  (i + 1) +
                  '</span><span class="grow">' +
                  esc(short(v)) +
                  "<br><small>" +
                  esc([edge?.[2], dates(v)].filter(Boolean).join(", ")) +
                  "</small></span>" +
                  (edge ? tag(edge[1]) : ""),
                "item",
              );
            })
            .join("") +
          "</div>",
      )
      .join("<hr>") +
    "</details>"
  );
}
function familyPanel(id, p) {
  const group = (heading, a) =>
    a.length ? '<div class="kin">' + mini(heading) + a.join("") + "</div>" : "";
  let par = parents(id),
    spouses = [],
    children = [],
    siblings = [];
  for (let q of archive.people) {
    if (q === p) continue;
    const v = q.id,
      parentsOf = parents(v),
      edge = parentsOf.find(([k]) => k === id);
    if (v === p.spouse || q.spouse === id) spouses.push(personRow(v));
    if (edge) children.push(personRow(v, edge[1]));
    const shared = parentsOf.filter(([k]) => par.some(([u]) => k === u));
    if (shared.length)
      siblings.push(personRow(v, shared.map(([k]) => short(k)).join(" & ")));
  }
  return (
    group(
      "Parents",
      par.map(([v, s, r]) => personRow(v, [r, s].filter(Boolean).join(", "))),
    ) +
      group(spouses.length > 1 ? "Spouses" : "Spouse", spouses) +
      group("Children", children) +
      group("Shared parents", siblings) || empty("No family links")
  );
}
function profileStory(id, p, ss, ps) {
  const bio = p.bio,
    ev = events.filter((e) => e.id === id),
    images = ss.filter(img);
  let html = ps[0]?.length > 1 ? lineage(ps) : "";
  if (images.length)
    html +=
      '<div class="row spread"><h3>Artifacts</h3>' +
      btn(
        "person('" + id + "',2)",
        ss.length + " sources " + icon("chevron-right"),
        "subtle",
      ) +
      '</div><div class="strip">' +
      images
        .slice(0, 10)
        .map((x) =>
          btn(
            "view('" + x.id + "')",
            thumb(x),
            "",
            x.id + ": " + x.citation.slice(0, 95),
          ),
        )
        .join("") +
      "</div>";
  if (ev.length)
    html +=
      '<div class="life">' +
      ev
        .map(
          (e) =>
            "<div>" +
            mini(e.type) +
            '<div class="row wrap"><strong>' +
            esc(e.date || "Undated") +
            "</strong>" +
            tag(e.status) +
            "</div><small>" +
            esc(e.place) +
            "</small></div>",
        )
        .join("") +
      "</div>";
  if (bio)
    html +=
      bio.length > 280
        ? '<details class="research"><summary>Research notes ' +
          icon("chevron-down") +
          "</summary><p>" +
          esc(bio) +
          "</p></details>"
        : "<p>" + esc(bio) + "</p>";
  if (!images.length && !ev.length) html += familyPanel(id, p);
  return html;
}
function person(id, t = 0, push = true) {
  if (!people[id]) return;
  light.innerHTML = "";
  if (push && $("#query"))
    back.push({
      query: $("#query").value,
      group: searchGroup,
      size: searchSize,
      y: $("#results").scrollTop,
    });
  else if (push && personId && personId !== id)
    back.push({
      id: personId,
      tab: personTab,
      y: $(".drawer")?.scrollTop || 0,
      path: $(".drawer .lineage")?.open,
    });
  personId = id;
  personTab = t;
  const p = people[id],
    ss = sources(id),
    cs = claims(id),
    ps = paths(id),
    rel = ps[0]?.length - 1;
  const role =
    rel === 0
      ? "Root"
      : rel > 0
        ? ["", "Parent", "Grandparent", "Great-grandparent"][rel] ||
          rel - 2 + "× great-grandparent"
        : "";
  let content =
    t === 0
      ? profileStory(id, p, ss, ps)
      : t === 1
        ? familyPanel(id, p)
        : t === 2
          ? btn("edit('claims')", "Add claim", "border") +
            btn("edit('sources')", "Add source", "border") +
            '<div class="kin">' +
            mini("Sources (" + ss.length + ")") +
            ss.map(sourceRow).join("") +
            '</div><div class="kin">' +
            mini("Claims (" + cs.length + ")") +
            cs.map(claim).join("") +
            "</div>"
          : '<textarea id="note" aria-label="Personal notes" placeholder="Private note…">' +
            esc(p.note) +
            "</textarea>" +
            btn("saveNote('" + id + "')", "Save note", "primary") +
            "<hr>" +
            mini("Research notes (" + id + ")") +
            "<p>" +
            esc(p.bio || "No summary yet.") +
            "</p><p>" +
            esc(p.note) +
            "</p>";
  let prev = back.at(-1),
    top = prev
      ? btn(
          "profileBack()",
          icon("arrow-left") +
            "<span>" +
            esc(prev.query != null ? "Search" : short(prev.id)) +
            "</span>",
          "trail-back",
        )
      : mini(id);
  shell(
    '<div class="row spread profile-top">' +
      top +
      ib("closeAll()", "x", "Close") +
      '</div><div class="row identity">' +
      avatar(id) +
      '<div class="grow"><h2>' +
      esc(name(id)) +
      "</h2><small>" +
      esc([role, dates(id)].filter(Boolean).join(", ")) +
      '</small></div></div><div class="row profile-actions">' +
      btn(
        "center('" + id + "')",
        icon("network") + " Show in tree",
        "primary grow",
      ) +
      btn(
        "edit('people',people['" + id + "'])",
        icon("pencil") + " Edit",
        "border",
      ) +
      '</div><div class="tabs profile-tabs">' +
      ["Story", "Family", "Sources", "Notes"]
        .map((a, i) =>
          btn("person('" + id + "'," + i + ")", a, i === t ? "active" : ""),
        )
        .join("") +
      "</div>" +
      content,
  );
}
function heading(t, sub, extra = "") {
  return (
    '<div class="row spread wrap heading"><div><h1>' +
    esc(t) +
    "</h1><p>" +
    esc(sub) +
    "</p></div>" +
    extra +
    "</div>"
  );
}
