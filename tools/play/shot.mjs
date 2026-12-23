#!/usr/bin/env node
// Plays through some steps in a headless browser (1280x720) and saves a screenshot after each one.
//
//   node shot.mjs OUT_DIR [STEP ...]
//
//   battle          start a match, always the same one
//   640,360         click
//   300,400>500,400 drag
//   wait:3000       wait, in ms
//   js:CODE         run code in the page, with everything in `lak` (see Main.js). Prints the result, which has to be
//                   small: returning `lak.game` itself crashes the page.
import fs from "node:fs";
import path from "node:path";
import { openGame } from "./browser.mjs";

const [out, ...steps] = process.argv.slice(2);
if (!out) throw new Error("usage: shot.mjs OUT_DIR [STEP ...]");
fs.mkdirSync(out, { recursive: true });

const { page, close } = await openGame();
const { mouse } = page;

async function run(step) {
  if (step === "battle") {
    await page.evaluate(() => {
      lak.seed();
      return lak.battle();
    });
  } else if (step.startsWith("wait:")) {
    await page.waitForTimeout(Number(step.slice(5)));
  } else if (step.startsWith("js:")) {
    const result = await page.evaluate(step.slice(3));
    if (result !== undefined) console.log(result);
  } else {
    if (!/^\d+,\d+(>\d+,\d+)?$/.test(step)) throw new Error(`unknown step: ${step}`);
    const [from, to] = step.split(">").map((point) => point.split(",").map(Number));
    await mouse.move(...from);
    await mouse.down();
    await page.waitForTimeout(100);
    if (to) {
      await mouse.move(...to, { steps: 12 });
      await page.waitForTimeout(200);
    }
    await mouse.up();
  }
  await page.waitForTimeout(1500);
}

try {
  await page.waitForTimeout(1500);
  for (const [index, step] of ["start", ...steps].entries()) {
    if (index) await run(step);
    const file = path.join(out, `${index}.png`);
    await page.screenshot({ path: file });
    console.log(`${file}  ${step}`);
  }
} finally {
  await close();
}
