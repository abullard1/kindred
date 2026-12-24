"use strict";

const grades = ["Unverified", "Lead", "Probable", "Confirmed", "Rejected"];
const kinds = ["Original", "Derivative", "Authored", "Testimony"];

function emptyArchive() {
  return { version: 1, people: [], claims: [], sources: [], searches: [] };
}

function validate(data) {
  function check(condition, message) {
    if (!condition) throw Error(message);
  }
  check(data?.version === 1, "Expected a Kindred version 1 archive.");
  if (data.demo !== undefined)
    check(typeof data.demo === "boolean", "Invalid example flag");
  const tables = {
    people: ["name"],
    claims: ["person", "text", "grade"],
    sources: ["citation", "kind", "accessed", "transcript"],
    searches: ["person", "date", "scope", "result", "next"],
  };
  const ids = new Set();
  for (const [table, required] of Object.entries(tables)) {
    check(Array.isArray(data[table]), "Missing list: " + table);
    for (const row of data[table]) {
      check(
        typeof row?.id === "string" &&
          /^[\w-]+$/.test(row.id) &&
          !ids.has(row.id),
        "Missing or duplicate ID in " + table,
      );
      ids.add(row.id);
      for (const field of required) {
        check(
          typeof row[field] === "string" && row[field].trim(),
          row.id + " needs " + field,
        );
      }
      for (const [key, value] of Object.entries(row)) {
        if (table !== "claims" || key !== "sources")
          check(typeof value === "string", row.id + " expects text for " + key);
      }
    }
  }
  for (const s of data.sources)
    if (s.sha256)
      check(/^[0-9a-f]{64}$/i.test(s.sha256), "Invalid SHA-256 at " + s.id);
  const parents = new Map(data.people.map((p) => [p.id, []]));
  const sources = new Map(data.sources.map((s) => [s.id, s]));
  for (const p of data.people)
    if (p.spouse)
      check(
        p.spouse !== p.id && parents.has(p.spouse),
        "Invalid spouse at " + p.id,
      );
  for (const s of data.sources)
    check(kinds.includes(s.kind), "Unknown source type at " + s.id);
  for (const row of [...data.searches, ...data.claims])
    check(parents.has(row.person), "Unknown person at " + row.id);
  for (const c of data.claims) {
    check(grades.includes(c.grade), "Unknown grade at " + c.id);
    check(
      Array.isArray(c.sources) &&
        c.sources.every((id) => sources.has(id)) &&
        new Set(c.sources).size === c.sources.length,
      "Check source references at " + c.id,
    );
    if (["Confirmed", "Probable", "Rejected"].includes(c.grade))
      check(
        c.sources.length && c.reason?.trim(),
        c.id + " needs evidence and reasoning.",
      );
    if (c.grade === "Confirmed")
      check(
        c.sources.some((id) => sources.get(id).kind === "Original"),
        c.id + " needs an original source.",
      );
    if (c.latitude || c.longitude)
      check(
        c.place?.trim() &&
          c.latitude?.trim() &&
          c.longitude?.trim() &&
          Math.abs(Number(c.latitude)) <= 90 &&
          Math.abs(Number(c.longitude)) <= 180,
        "Check place and coordinates at " + c.id,
      );
    if (c.parent) {
      check(
        parents.has(c.parent) && c.parent !== c.person,
        "Invalid parent at " + c.id,
      );
      if (c.grade !== "Rejected") parents.get(c.person).push(c.parent);
    }
  }
  const path = new Set(),
    done = new Set();
  function visit(id) {
    if (done.has(id)) return;
    check(!path.has(id), "Parent cycle involving " + id);
    path.add(id);
    parents.get(id).forEach(visit);
    path.delete(id);
    done.add(id);
  }
  data.people.forEach((p) => visit(p.id));
  return data;
}

if (typeof module !== "undefined") module.exports = { validate, emptyArchive };
