// Run: node --test tests/capture-gif.test.mjs
// Needs ffmpeg and puppeteer (set NODE_PATH if puppeteer lives elsewhere). Fails, never skips, without them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), "../plugins/pixel-art/scripts/capture-gif.cjs");
const dir = mkdtempSync(join(tmpdir(), "capture-gif-test-"));
const run = (args, env = {}) => spawnSync(process.execPath, [SCRIPT, ...args],
  { encoding: "utf8", env: { ...process.env, ...env } });

const svg = (style, cls) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40">
<style>${style}</style><rect width="80" height="40" fill="#fff"/>
<rect class="${cls}" x="30" y="10" width="20" height="20" fill="#000"/></svg>`;

// Brightness of the middle pixel in every GIF frame: 255 = square hidden, 0 = square shown.
const middlePixels = (gif) => [...execFileSync("ffmpeg", ["-loglevel", "error", "-i", gif,
  "-vf", "crop=1:1:40:20,format=gray", "-fps_mode", "passthrough", "-f", "rawvideo", "-"])];

test("frames follow the SVG's own timing", () => {
  const input = join(dir, "appear.svg");
  const output = join(dir, "appear.gif");
  // The square appears at 1.0 s and the animation ends at 1.1 s.
  writeFileSync(input, svg(
    "@keyframes show{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:show .1s linear 1s forwards}", "a"));
  const result = run([input, output, "--fps", "10", "--hold", "0.9"]);
  assert.equal(result.status, 0, result.stderr);
  const pixels = middlePixels(output);
  assert.equal(pixels.length, 20, "(1.1 s animation + 0.9 s hold) x 10 fps");
  const shown = pixels.findIndex((value) => value < 128);
  assert.equal(shown, 11, `square should first show in frame 11 (t=1.1 s): ${pixels}`);
  assert.ok(pixels.slice(shown).every((value) => value < 40), "square stays to the last frame");
});

test("a drawing with no animation is refused", () => {
  const input = join(dir, "still.svg");
  writeFileSync(input, svg("", "none"));
  const temp = join(dir, "temp");
  mkdirSync(temp);
  const result = run([input, join(dir, "still.gif")], { TMPDIR: temp });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /no CSS animations/);
  assert.ok(!existsSync(join(dir, "still.gif")));
  assert.deepEqual(readdirSync(temp).filter((name) => name.startsWith("capture-gif-")), [], "no frames left behind");
});

test("a drawing that only loops gives exactly one cycle", () => {
  const input = join(dir, "loop.svg");
  const output = join(dir, "loop.gif");
  writeFileSync(input, svg("@keyframes p{50%{opacity:0}} .a{animation:p 1s linear infinite}", "a"));
  const result = run([input, output, "--fps", "10"]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /, 10 frames at 10 fps/);
});
