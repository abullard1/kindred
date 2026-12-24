"use strict";

const { readFileSync } = require("node:fs");
const { validate } = require("./src/model");

try {
  if (process.argv.length !== 3) throw Error("Usage: node validate.js PATH");
  const data = validate(JSON.parse(readFileSync(process.argv[2], "utf8")));
  for (const key of ["people", "sources", "claims", "searches"])
    console.log(key, data[key].length);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
