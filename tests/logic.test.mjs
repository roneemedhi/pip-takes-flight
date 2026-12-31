import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const L = require("../src/logic.js");

assert.equal(L.clamp(140, 0, 100), 100);
assert.equal(L.clamp(-5, 0, 100), 0);
assert.equal(L.altitudeFor(false, 80), 0);
assert.ok(L.altitudeFor(true, 35) > 400);
assert.equal(L.stickerAt(0), "star");
assert.equal(L.stickerAt(6), "heart");
assert.match(L.speechFor("night"), /Night/);
assert.equal(L.validEnquiry({ name: "Ronee", email: "a@b.co", idea: "fly please" }), true);
assert.equal(L.validEnquiry({ name: "R", email: "nope", idea: "x" }), false);

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
assert.match(html, /© Ronee Medhi · productbyronee\.me/);
assert.match(html, /LinkedIn/);
assert.doesNotMatch(html, /<img\b/i, "no img tags");
assert.match(html, /class="penguin"/);
assert.match(html, /class="propeller"/);

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const appDir = new URL("..", import.meta.url).pathname;
const images = walk(appDir).filter((p) => !p.includes("/docs/") && /\.(png|jpe?g|webp|gif|avif|bmp|ico)$/i.test(p)); // docs/ holds README previews, not app assets
assert.deepEqual(images, [], "zero image files in app code (README previews live in docs/)");
console.log("12/12 tests pass, zero image files");
