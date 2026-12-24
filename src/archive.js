"use strict";

let archive = validate(example);
let dirty = false;
let byPerson, bySource, searchesById, people, records, assertions, events;
const images = Object.create(null);
const files = Object.create(null);
function index(rows) {
  const result = Object.create(null);
  for (const row of rows) result[row.id] = row;
  return result;
}

function refresh() {
  searchesById = index(archive.searches);
  people = index(archive.people);
  records = index(archive.sources);
  assertions = index(archive.claims);
  byPerson = new Map(archive.people.map((p) => [p.id, []]));
  bySource = new Map(archive.sources.map((s) => [s.id, []]));
  for (const c of archive.claims) {
    byPerson.get(c.person).push(c);
    for (const id of c.sources) bySource.get(id).push(c.id);
  }
  events = archive.claims
    .filter((c) => c.grade !== "Rejected" && (c.date || c.place))
    .map((c) => ({
      id: c.person,
      date: c.date || "",
      place: c.place || "",
      status: c.grade,
      type: c.text,
      y: Number(c.date?.match(/\b\d{4}\b/)?.[0] || 0),
      art: records[c.sources.find((id) => images[id])],
      pin:
        c.latitude && c.longitude ? [c.place, +c.longitude, +c.latitude] : null,
    }))
    .sort((a, b) => (a.y || 10000) - (b.y || 10000));
}

function parents(id) {
  const links = new Map();
  for (const c of byPerson.get(id)) {
    if (c.parent && c.grade !== "Rejected") {
      const current = links.get(c.parent);
      if (!current || grades.indexOf(c.grade) > grades.indexOf(current[1]))
        links.set(c.parent, [c.parent, c.grade, c.role || "Parent"]);
    }
  }
  return [...links.values()];
}

function treeDepth(id, cache = new Map()) {
  if (!cache.has(id))
    cache.set(
      id,
      1 + Math.max(0, ...parents(id).map(([p]) => treeDepth(p, cache))),
    );
  return Math.min(11, cache.get(id));
}
refresh();
