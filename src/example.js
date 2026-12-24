"use strict";

// Fictional teaching records. No real repository or document is represented.
const example = {
  version: 1,
  demo: true,
  people: [
    {
      id: "p1",
      name: "Nell Lantern",
      bio: "A bookbinder in Paperwick. Two records disagree about her age.",
    },
    {
      id: "p2",
      name: "Otis Lantern",
      spouse: "p3",
      bio: "Printer at the river workshop.",
    },
    { id: "p3", name: "June Reed", bio: "Named in the baptism entry." },
    { id: "p4", name: "Iris Lark" },
    { id: "p5", name: "Eli Lantern" },
    { id: "p6", name: "Pearl Sedge" },
    { id: "p7", name: "Kit Reed" },
    ...[
      "Robin Lark",
      "Evelyn Lake",
      "Asa Lantern",
      "Vera Glen",
      "Mabel Sedge",
      "Ivan Hill",
      "Piers Reed",
      "May Elm",
    ].map((name, i) => ({ id: "p" + (i + 8), name })),
  ],
  sources: [
    {
      id: "s1",
      kind: "Original",
      citation: "Paperwick chapel, baptisms, folio 12, entry 8",
      accessed: "2025-03-01",
      transcript:
        "14 May 1882. Nell, child of Otis Lantern, printer, and June Reed, of Mill Lane.",
    },
    {
      id: "s2",
      kind: "Derivative",
      citation: "Paperwick directory index, 1901, household 45",
      accessed: "2025-03-02",
      transcript:
        "Mill Lane: Otis Lantern, printer. Nell, 21, daughter, bookbinder.",
    },
    {
      id: "s3",
      kind: "Authored",
      citation: "Undated family chart, sheet 1",
      accessed: "2025-03-03",
      transcript: "Otis son of Iris and Eli. June daughter of Pearl and Kit.",
    },
  ],
  claims: [
    {
      id: "c1",
      person: "p1",
      text: "Baptised",
      place: "Paperwick",
      latitude: "52.2",
      longitude: "-1.6",
      date: "1882-05-14",
      grade: "Confirmed",
      sources: ["s1"],
      reason:
        "The officiant recorded the baptism on the dated register page. Birth date is unstated.",
    },
    {
      id: "c2",
      person: "p1",
      parent: "p2",
      text: "Father named as Otis",
      grade: "Probable",
      sources: ["s1", "s2"],
      reason:
        "Name, trade and street agree. Check the original household entry to resolve the age discrepancy.",
    },
    {
      id: "c3",
      person: "p1",
      parent: "p3",
      text: "Mother named as June",
      grade: "Probable",
      sources: ["s1"],
      reason:
        "The baptism names June. A second identification is still needed.",
    },
    {
      id: "c4",
      person: "p1",
      text: "Born around 1880",
      date: "1880",
      place: "Paperwick",
      latitude: "52.2",
      longitude: "-1.6",
      grade: "Lead",
      sources: ["s2"],
      reason:
        "Age 21 in 1901 suggests 1879 or 1880. A later baptism is possible. Birthplace is a hypothesis.",
    },
    {
      id: "c9",
      person: "p1",
      text: "Bookbinder in the directory",
      date: "1901",
      place: "Mill Lane",
      latitude: "52.22",
      longitude: "-1.62",
      grade: "Lead",
      sources: ["s2"],
      reason:
        "The index describes an occupation. Inspect the original household before accepting the identity.",
    },
    ...Array.from({ length: 8 }, (_, i) => ({
      id: "c" + (10 + i),
      person: "p" + (4 + Math.floor(i / 2)),
      parent: "p" + (8 + i),
      text: "Parent reported by family",
      grade: "Unverified",
      sources: [],
    })),
    ...["p4", "p5", "p6", "p7"].map((parent, i) => ({
      id: "c" + (5 + i),
      person: i < 2 ? "p2" : "p3",
      parent,
      text: "Parent on family chart",
      grade: "Unverified",
      sources: ["s3"],
    })),
  ],
  searches: [
    {
      id: "r1",
      person: "p1",
      date: "2025-03-04",
      scope: "Paperwick births, 1879–82, Lantern and Lanthorn",
      result: "No match. The 1880 volume is missing.",
      next: "Inspect the 1901 household image and adjacent parish registers.",
    },
  ],
};
if (typeof module !== "undefined") module.exports = example;
