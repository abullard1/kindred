function periodSelect(key, v) {
  return (
    '<select aria-label="Period" onchange="' +
    key +
    "=+this.value;" +
    (key === "era" ? "showTimeline()" : "places()") +
    '">' +
    opt(0, "All years", v) +
    Array.from(
      new Set(
        events.filter((e) => e.y).map((e) => Math.floor(e.y / 100) * 100),
      ),
    )
      .filter((y) => events.some((e) => e.y >= y && e.y < y + 100))
      .map((y) => opt(y, y + "s", v))
      .join("") +
    "</select>"
  );
}
const inPeriod = (e, n) => !n || (e.y >= n && e.y < n + 100);
let decade = null,
  illustrated = false;
function eventCard(e) {
  let x = e.art,
    place = e.place.split(" (")[0].split(" [")[0],
    dt = e.date.split(" (")[0],
    type = e.type;
  return (
    '<div class="chron">' +
    (x
      ? btn("view('" + x.id + "')", thumb(x), "eventImage", "Open " + x.id)
      : '<div class="eventSymbol">' +
        icon(
          type === "Marriage"
            ? "link-2"
            : type.startsWith("B")
              ? "plus"
              : "minus",
          16,
        ) +
        "</div>") +
    btn(
      "person('" + e.id + "')",
      '<span class="grow"><b>' +
        esc(name(e.id)) +
        "</b><small>" +
        esc([type, place].filter(Boolean).join(", ")) +
        '</small></span><span class="eventDate">' +
        esc(dt || "Undated") +
        "<small>" +
        esc(e.status) +
        "</small></span>",
      "chronText",
      e.date + ", " + e.place,
    ) +
    "</div>"
  );
}
function showTimeline() {
  let a = events.filter((e) => inPeriod(e, era) && (!illustrated || e.art)),
    first = era || Math.floor((events.find((e) => e.y)?.y || 1900) / 10) * 10,
    last = era
      ? era + 90
      : Math.floor((events.findLast((e) => e.y)?.y || first) / 10) * 10,
    bins = Array.from(
      { length: 1 + (last - first) / 10 },
      (_, i) => first + 10 * i,
    ),
    counts = bins.map((y) => a.filter((e) => e.y >= y && e.y < y + 10).length),
    max = Math.max(...counts, 1);
  if (!counts[bins.indexOf(decade)]) decade = null;
  let arr = a.filter((e) => !decade || (e.y >= decade && e.y < decade + 10));
  if (sort !== "time") arr.reverse();
  let hist = bins
    .map(
      (y, i) =>
        '<button class="bin ' +
        (decade === y ? "chosen" : "") +
        '" title="' +
        y +
        "s: " +
        counts[i] +
        '" aria-label="' +
        y +
        "s, " +
        counts[i] +
        ' entries" aria-pressed="' +
        (decade === y) +
        '" ' +
        (counts[i] ? "" : "disabled") +
        ' onclick="decade=decade===' +
        y +
        "?null:" +
        y +
        ';showTimeline()"><i style="height:' +
        (3 + (counts[i] * 95) / max) +
        '%"></i>' +
        (y % (era ? 20 : 50) === 0 ? "<span>" + y + "</span>" : "") +
        "</button>",
    )
    .join("");
  let rows = "",
    previous = -1;
  for (let e of arr) {
    if (e.y !== previous) {
      rows +=
        (previous === -1 ? "" : "</div></section>") +
        '<section class="yr"><h3>' +
        esc(e.y || "Undated") +
        "</h3><div>";
      previous = e.y;
    }
    rows += eventCard(e);
  }
  main.innerHTML =
    '<div class="chronology"><div class="timeHead"><div class="row spread wrap"><h2>Timeline</h2><div class="row wrap">' +
    periodSelect("era", era).replace("era=", "decade=null;era=") +
    '<select aria-label="Timeline records" onchange="illustrated=this.value===&quot;scans&quot;;decade=null;showTimeline()">' +
    opt("all", "All events", illustrated ? "scans" : "all") +
    opt("scans", "With scans", illustrated ? "scans" : "all") +
    "</select>" +
    btn(
      "sort=sort==='time'?'reverse':'time';showTimeline()",
      sort === "time" ? "Oldest first" : "Newest first",
      "border",
    ) +
    '</div></div><div class="hist">' +
    hist +
    '</div><div class="row spread"><small>' +
    arr.length +
    " entries</small>" +
    (decade
      ? btn(
          "decade=null;showTimeline()",
          decade + "s " + icon("x", 13),
          "small",
        )
      : "") +
    "</div></div>" +
    (rows
      ? rows + "</div></section>"
      : empty("No entries. Change the period or filter.")) +
    "</div>";
  main.scrollTop = 0;
}
