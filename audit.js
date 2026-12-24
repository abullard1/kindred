"use strict";

const { readFileSync } = require("node:fs");
const { isDeepStrictEqual } = require("node:util");
const { validate } = require("./src/model");

// Compare by immutable ID. Keep private text and locations out of the report.
function review(before, after) {
  validate(before);
  validate(after);
  const added = [],
    changed = [],
    removed = [],
    gradeChanges = [],
    gaps = [],
    unused = [];
  for (const table of ["people", "claims", "sources", "searches"]) {
    const original = new Map(before[table].map((row) => [row.id, row]));
    for (const row of after[table]) {
      const old = original.get(row.id);
      if (!old) added.push(row.id);
      else if (!isDeepStrictEqual(old, row)) {
        changed.push(row.id);
        if (table === "claims" && old.grade !== row.grade)
          gradeChanges.push([row.id, old.grade, row.grade]);
      }
      original.delete(row.id);
    }
    removed.push(...original.keys());
  }
  const sources = new Map(after.sources.map((s) => [s.id, s]));
  const used = new Set();
  for (const c of after.claims) {
    for (const id of c.sources) {
      used.add(id);
      const source = sources.get(id);
      if (
        ["Confirmed", "Probable"].includes(c.grade) &&
        (!source.file?.trim() || !source.sha256)
      )
        gaps.push([c.id, id]);
    }
  }
  for (const id of sources.keys()) if (!used.has(id)) unused.push(id);
  return { added, changed, removed, gradeChanges, gaps, unused };
}

if (require.main === module) {
  try {
    if (process.argv.length !== 4)
      throw Error("Usage: node audit.js BASELINE PROPOSAL");
    const result = review(
      ...process.argv.slice(2).map((p) => JSON.parse(readFileSync(p, "utf8"))),
    );
    console.log(JSON.stringify(result, null, 2));
    if (result.removed.length || result.gaps.length) process.exitCode = 2;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { review };
