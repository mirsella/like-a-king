#!/usr/bin/env node
// Serves the game from this repo. Edit code/, config/ or assets/, then reload the page.
//
//   node serve.mjs [PORT]
//
// Open /new to erase the save and start over, or /new?tutorial to start over with the tutorial.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { rebuild } from "../decompile/rebuild.mjs";

const repo = path.join(import.meta.dirname, "../..");
const DEFAULT_PORT = 8792; // Browsers keep the save per port, so it has to stay the same.

// What the game asks for, and where this repo keeps it. The first match wins.
const ROUTES = [
  [/^\/$/, "web/index.html"],
  [/^\/css\//, "web/css/"],
  [/^\/scr\//, "web/"],
  [/^\/config\.json$/, "web/config.json"],
  [/^\/sdk\.js$/, "tools/play/sdk.js"],
  [/^\/conf\//, "config/"],
  [/^\/resources\/frameWaiter\.gif$/, "assets/images/misc/frameWaiter.gif"],
  [/^\/resources\/images\//, "assets/images/"],
  [/^\/resources\/fonts\//, "assets/fonts/"],
  [/^\/resources\/loader\//, "assets/spritesheets/loader/"],
  [/^\/resources\/sounds\/(.*)\.m4a$/, "assets/audio/$1.mp3"],
  [/^\/resources\/graph\/sheets\//, "assets/spritesheets/"],
  // The code expects the web build's newer peasant, which only exists at 0.7 scale.
  [/^\/resources\/graph\/animations\/v1\/game\/units\/humanPeasant\./, "assets/spine/scale-0.7/humanPeasant."],
  [/^\/resources\/graph\/animations\/v1\//, "assets/spine/"],
];

const TYPES = {
  ".css": "text/css",
  ".fnt": "text/xml",
  ".gif": "image/gif",
  ".html": "text/html",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
};

/** Starts the server. Port 0 picks a free one. */
export async function serve(port = DEFAULT_PORT) {
  let bundles = {};

  async function answer(url) {
    if (url === "/new") return [200, ".html", "<script>localStorage.clear(); location.replace('/' + location.search);</script>"];
    // The game keeps config in localStorage until its version, `cnf`, changes. A new one per load makes edits show.
    if (url === "/conf/ver.json") return [200, ".json", `{"cnf":${Date.now()}, "scr":19, "src":19, "and":"1.1.9"}`];
    if (url === "/") {
      try {
        bundles = await rebuild(import.meta.dirname, { sourcemap: "inline" });
      } catch (error) {
        return [500, "", `The code does not build.\n\n${error.message}`];
      }
    }
    const script = url.replace("/scr/", "");
    if (Object.hasOwn(bundles, script)) return [200, ".js", bundles[script]];

    const route = ROUTES.find(([pattern]) => pattern.test(url));
    const file = route && path.join(repo, url.replace(...route));
    if (!file?.startsWith(repo + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      // For bad config, the game itself only says "Loading failed!".
      if (url.startsWith("/conf/")) console.error(`${url.replace("/conf/", "config/")}: not found`);
      return [404, "", "not found"];
    }
    const extension = path.extname(file);
    const body = fs.readFileSync(file);
    if (extension === ".json") {
      try {
        JSON.parse(body);
      } catch (error) {
        console.error(`${path.relative(repo, file)}: ${error.message}`);
        return [500, "", error.message];
      }
    }
    return [200, extension, body];
  }

  const server = http.createServer(async (request, response) => {
    const [status, extension, body] = await answer(request.url.split("?")[0]);
    response.writeHead(status, { "content-type": TYPES[extension] ?? "text/plain", "cache-control": "no-store" });
    response.end(body);
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  return { url: `http://localhost:${server.address().port}/`, close: () => server.close() };
}

if (import.meta.main) {
  const { url } = await serve(process.argv[2] && Number(process.argv[2]));
  console.log(`Play at ${url}`);
}
