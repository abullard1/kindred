const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { validate, emptyArchive } = require("../src/model");
const example = require("../src/example");

test("empty and demo archives round trip", () => {
  for (const data of [emptyArchive(), example])
    assert.deepEqual(validate(JSON.parse(JSON.stringify(data))), data);
});
for (const [label, change] of Object.entries({
  checksum: (a) => (a.sources[0].sha256 = "bad"),
  duplicate: (a) => a.people.push(a.people[0]),
  cycle: (a) =>
    a.claims.push({ ...a.claims[1], id: "loop", person: "p2", parent: "p1" }),
  dangling: (a) => a.claims[0].sources.push("ghost"),
  missing: (a) => (a.claims[1].parent = "missing"),
  derivative: (a) => (a.claims[0].sources = ["s2"]),
  unsupported: (a) => (a.claims[1].reason = ""),
  invalid: (a) => (a.people[0].name = {}),
  grade: (a) => (a.claims[0].grade = "certain"),
}))
  test("reject " + label, () => {
    const data = structuredClone(example);
    change(data);
    assert.throws(() => validate(data));
  });

const { review } = require("../audit");

test("review lists changed grades, evidence gaps and removed IDs", () => {
  const copy = structuredClone(example);
  copy.claims[0].grade = "Lead";
  copy.searches = [];
  const result = review(example, copy);
  assert.deepEqual(result.gradeChanges, [["c1", "Confirmed", "Lead"]]);
  assert.deepEqual(result.removed, ["r1"]);
  assert.ok(result.gaps.some(([c, s]) => c === "c2" && s === "s2"));
  assert.ok(!JSON.stringify(result).includes("Lantern"));
});
test("moving an ID to another table counts as removal", () => {
  const copy = structuredClone(example);
  copy.people.push({ id: copy.searches.pop().id, name: "Example" });
  assert.deepEqual(review(example, copy).removed, ["r1"]);
});
test("reject invalid coordinates, malformed IDs and unknown spouse", () => {
  for (const patch of [
    { latitude: "91" },
    { longitude: "east" },
    { id: "'" },
  ]) {
    const data = structuredClone(example);
    Object.assign(data.claims[0], patch);
    assert.throws(() => validate(data));
  }
  const data = structuredClone(example);
  data.people[0].spouse = "absent";
  assert.throws(() => validate(data));
});

test("map coastline has no antimeridian-wrapping segments", () => {
  const src = fs.readFileSync(
    path.join(__dirname, "..", "assets", "map.js"),
    "utf8",
  );
  const match = src.match(/const coastline = "([^"]+)";/);
  assert.ok(match, "missing coastline path");
  let maxDx = 0;
  for (const subpath of match[1].split("M").slice(1)) {
    const pts = subpath
      .replace(/Z.*$/, "")
      .split("L")
      .map((pair) => pair.split(",").map(Number));
    for (let i = 1; i < pts.length; i++) {
      const dx = Math.abs(pts[i][0] - pts[i - 1][0]);
      if (dx > maxDx) maxDx = dx;
    }
  }
  assert.ok(maxDx < 1000, `antimeridian wrap detected: maxDx=${maxDx}`);
});

test("AGENTS.md and notebook doc pointers resolve to existing files", () => {
  const root = path.join(__dirname, "..");
  for (const file of ["AGENTS.md", "README.md", "src/notebook.js"]) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const refs = text.match(/docs\/[\w./-]+\.md/g) || [];
    assert.ok(refs.length > 0, `expected doc links in ${file}`);
    for (const ref of new Set(refs))
      assert.ok(fs.existsSync(path.join(root, ref)), `broken pointer in ${file}: ${ref}`);
  }
});

test("no middle dots or em dashes in UI, SVGs, or docs", () => {
  const root = path.join(__dirname, "..");
  const targets = [
    "index.html",
    "README.md",
    "AGENTS.md",
    ...fs.readdirSync(path.join(root, "src")).map((f) => path.join("src", f)),
    ...fs
      .readdirSync(path.join(root, "assets"))
      .filter((f) => f.endsWith(".svg"))
      .map((f) => path.join("assets", f)),
    ...fs
      .readdirSync(path.join(root, "docs"))
      .filter((f) => f.endsWith(".md"))
      .map((f) => path.join("docs", f)),
    ...fs
      .readdirSync(path.join(root, "docs", "genealogy"))
      .filter((f) => f.endsWith(".md"))
      .map((f) => path.join("docs", "genealogy", f)),
  ];
  for (const rel of targets) {
    const text = fs.readFileSync(path.join(root, rel), "utf8");
    assert.ok(!/[·•—]/.test(text), `found dot or em-dash separator in ${rel}`);
  }
});
