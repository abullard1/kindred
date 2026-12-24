"use strict";
const $ = (q) => document.querySelector(q),
  main = $("main"),
  modal = $("#modal"),
  light = $("#light"),
  tip = $("#tip"),
  esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;"),
  icon = (i, n = 16) =>
    '<svg aria-hidden="true" width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    (icons[i] || "") +
    "</svg>",
  btn = (fn, html, cl = "", label = "") =>
    '<button class="' +
    cl +
    '" onclick="' +
    esc(fn) +
    '" ' +
    (label
      ? 'aria-label="' + esc(label) + '" title="' + esc(label) + '"'
      : "") +
    ">" +
    html +
    "</button>",
  ib = (fn, i, label) => btn(fn, icon(i), "icon", label),
  opt = (v, t, sel) =>
    '<option value="' +
    esc(v) +
    '" ' +
    (sel == v ? "selected" : "") +
    ">" +
    esc(t) +
    "</option>",
  pages = ["Tree", "Artifacts", "Timeline", "Places", "Summary"],
  colors = ["#9caaff", "#7ad1ed", "#70d5b3", "#e6ac87"],
  gradeColors = {
    Confirmed: "#78d6ac",
    Probable: "#aeb6ff",
    Unverified: "#ccc9c9",
    Lead: "#f5ba79",
    Rejected: "#ff9494",
  },
  tag = (t) =>
    t
      ? '<span class="tag" style="color:' +
        (gradeColors[t] || "#bbb") +
        '">' +
        esc(t) +
        "</span>"
      : "",
  mini = (x) => '<span class="cap">' + esc(x) + "</span>",
  empty = (t) => '<p class="muted">' + esc(t) + "</p>",
  normalize = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase(),
  kind = (x) => esc(x.kind),
  thumb = (x) =>
    images[x.id]
      ? '<img loading="lazy" class="thumb" alt="" src="' + images[x.id] + '">'
      : icon("file-text", 26);
let page = 0,
  root = archive.people[0]?.id,
  limit = 11,
  layout = 0,
  z = 1,
  tx = 0,
  ty = 0,
  zoomRender,
  personId,
  back = [],
  book = [],
  current,
  compare,
  angle = 0,
  docZ = 1,
  docX = 0,
  docY = 0,
  filter = "",
  category = "all",
  era = 0,
  period = 0,
  sort = "time",
  timer;
const name = (id) => people[id]?.name || id,
  short = (id) => name(id).split(" (")[0],
  initials = (id) =>
    short(id)
      .split(" ")
      .filter(Boolean)
      .filter((_, i, a) => !i || i === a.length - 1)
      .map((w) => w[0])
      .join(""),
  dates = (id) => people[id]?.lifespan || "",
  avatar = (id) => '<span class="avatar">' + esc(initials(id)) + "</span>",
  personRow = (id, label = "") =>
    btn(
      "person('" + id + "')",
      avatar(id) +
        '<span class="grow">' +
        esc(name(id)) +
        "<br><small>" +
        esc([label, dates(id), id].filter(Boolean).join(", ")) +
        "</small></span>" +
        icon("chevron-right"),
      "item",
    ),
  sourceRow = (x) =>
    btn(
      "view('" + x.id + "')",
      thumb(x) +
        '<span class="grow"><small>' +
        x.id +
        " / " +
        kind(x) +
        '</small><span class="clip">' +
        esc(x.citation) +
        "</span></span>",
      "item",
    ),
  claims = (id) => byPerson.get(id) || [],
  refs = (x) => bySource.get(x.id) || [],
  owners = (x) => [...new Set(refs(x).map((id) => assertions[id].person))],
  sources = (id) =>
    [...new Set(claims(id).flatMap((c) => c.sources))].map((id) => records[id]);
function toast(t) {
  $("#notice").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 3800);
}
function closeAll() {
  modal.innerHTML = light.innerHTML = "";
  personId = "";
  back = [];
  tip.hidden = true;
}
function go(n = page, reset = true) {
  main.onscroll = null;
  closeAll();
  page = n;
  if (reset) {
    decade = null;
    illustrated = false;
    tx = ty = 0;
    z = 1;
    filter = "";
    era = period = 0;
    category = "all";
  }
  const mark =
    '<svg class="mark" viewBox="0 0 32 32" fill="none" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M3.13 20.19A13 13 0 0 1 6.04 13.64" stroke="#626a80" stroke-width="2.1"/>' +
    '<path d="M8.36 11.48A13 13 0 0 1 14.64 9.07" stroke="#8c96b8" stroke-width="2.1"/>' +
    '<path d="M17.36 9.07A13 13 0 0 1 23.64 11.48" stroke="#8c96b8" stroke-width="2.1"/>' +
    '<path d="M25.96 13.64A13 13 0 0 1 28.87 20.19" stroke="#626a80" stroke-width="2.1"/>' +
    '<path d="M8.96 20.5A7.2 7.2 0 0 1 14.87 14.89" stroke="#c3cbff" stroke-width="2.4"/>' +
    '<path d="M17.13 14.89A7.2 7.2 0 0 1 23.04 20.5" stroke="#c3cbff" stroke-width="2.4"/>' +
    '<circle cx="16" cy="22" r="2.6" fill="#f4f5f8"/></svg>';
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform)
    ? "⌘ K"
    : "Ctrl K";
  $("header").innerHTML =
    btn(
      "home()",
      mark +
        "<span>" +
        (archive.demo ? "Lantern <i>/</i> Reed" : "Kindred") +
        "</span>",
      "brand",
      "Return to first person",
    ) +
    '<nav aria-label="Archive">' +
    pages
      .map((t, i) =>
        btn(
          "go(" + i + ")",
          icon(["network", "images", "history", "map", "book-open"][i]) + t,
          i === n ? "active" : "",
        ),
      )
      .join("") +
    '</nav><div class="row">' +
    btn(
      "search()",
      icon("search") + "<span>Search</span><kbd>" + shortcut + "</kbd>",
      "search border",
      "Search people and records",
    ) +
    btn(
      "notebook()",
      icon("notebook-pen", 17),
      "icon border",
      "Kindred notebook",
    ) +
    "</div>";
  $("nav .active").setAttribute("aria-current", "page");
  main.className = [0, 3].includes(n) ? "space" : "";
  main.scrollTop = 0;
  [tree, artifacts, showTimeline, places, summary][n]();
}
function home() {
  root = archive.people[0]?.id;
  limit = 11;
  layout = 0;
  go(0);
}
function center(id) {
  root = id;
  limit = 11;
  go(0);
}
function shell(body, dialog = false) {
  tip.hidden = true;
  modal.innerHTML =
    '<div class="overlay" onclick="if(event.target===this)closeAll()"><section role="dialog" aria-modal="true" tabindex="-1" class="' +
    (dialog ? "dialog" : "drawer") +
    '">' +
    body +
    "</section></div>";
  let panel = modal.querySelector("section");
  panel.setAttribute(
    "aria-label",
    panel.querySelector("h2")?.textContent || "Search",
  );
  panel.focus({ preventScroll: true });
  panel.onkeydown = (e) => {
    if (e.key !== "Tab" || light.innerHTML) return;
    let a = [
      ...panel.querySelectorAll(
        "button:not(:disabled),input,select,textarea,summary,a[href]",
      ),
    ].filter((o) => o.getClientRects().length);
    if (!a.length) return;
    if (
      e.shiftKey &&
      (document.activeElement === a[0] || document.activeElement === panel)
    ) {
      e.preventDefault();
      a.at(-1).focus();
    } else if (!e.shiftKey && document.activeElement === a.at(-1)) {
      e.preventDefault();
      a[0].focus();
    }
  };
}
function title(t) {
  return (
    '<div class="row spread"><h2>' +
    esc(t) +
    "</h2>" +
    ib("closeAll()", "x", "Close") +
    "</div>"
  );
}
document.addEventListener("keydown", (e) => {
  if ($("dialog[open]")) return;
  if (e.key === "Escape") {
    if (light.innerHTML) closeRecord();
    else closeAll();
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    closeAll();
    search();
    return;
  }
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.defaultPrevented)
    return;
  if (
    !e.defaultPrevented &&
    e.key === "Enter" &&
    e.target.matches("g[role=button]")
  )
    e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  if (light.innerHTML && ["ArrowLeft", "ArrowRight"].includes(e.key))
    stepDoc(e.key === "ArrowLeft" ? -1 : 1);
  if (["+", "=", "-", "0"].includes(e.key) && !e.ctrlKey && !e.metaKey) {
    let f = e.key === "0" ? 0 : e.key === "-" ? 0.8 : 1.25;
    if ($("#paper img")) docZoom(f);
    else if (
      $(".stage") &&
      !modal.innerHTML &&
      !light.innerHTML &&
      [0, 3].includes(page)
    )
      zoom(f);
  }
});
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (page === 0) tree();
    if (page === 3) places();
  }, 100);
});
