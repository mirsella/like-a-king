#!/usr/bin/env node
// Bundles a decompiled tree back into the `main.js` and `frame.js` that the game's own loader expects.
//
//   node rebuild.mjs DECOMPILED_DIR OUT_DIR
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

/** Bundles `Main.js` and `Frame.js` from `source`. Returns the contents of `main.js` and `frame.js`. */
export async function rebuild(source, options) {
  const bundles = {};
  for (const entry of ["Main", "Frame"]) {
    const { outputFiles } = await build({
      entryPoints: [path.join(source, `${entry}.js`)],
      write: false,
      bundle: true,
      format: "iife",
      globalName: "bundled",
      charset: "utf8",
      keepNames: true,
      logLevel: "warning",
      // RequireJS hands over sprintf; everything else is a page global.
      banner: { js: `define("${entry}", ["sprintf"], function (sprintfModule) {\nconst require = () => sprintfModule;` },
      footer: { js: "return bundled;\n});" },
      external: ["sprintf"],
      ...options,
    });
    bundles[`${entry.toLowerCase()}.js`] = outputFiles[0].text;
  }
  return bundles;
}

if (import.meta.main) {
  const [source, out] = process.argv.slice(2);
  if (!source || !out) throw new Error("usage: rebuild.mjs DECOMPILED_DIR OUT_DIR");
  fs.mkdirSync(out, { recursive: true });
  for (const [file, text] of Object.entries(await rebuild(source))) fs.writeFileSync(path.join(out, file), text);
}
