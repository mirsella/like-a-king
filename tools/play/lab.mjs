#!/usr/bin/env node
// Runs a combat experiment in the real game and prints what it returns.
//
//   node lab.mjs EXPERIMENT.js
//
// The file is the body of an async function that gets `lab` (see lab.js). Start from example.lab.js.
import fs from "node:fs";
import { openGame } from "./browser.mjs";

const file = process.argv[2];
if (!file) throw new Error("usage: lab.mjs EXPERIMENT.js");

const { page, close } = await openGame();
try {
  const result = await page.evaluate(`lak.startLab().then(async (lab) => {\n${fs.readFileSync(file, "utf8")}\n})`);
  if (Array.isArray(result)) console.table(result);
  else console.log(result);
} finally {
  await close();
}
