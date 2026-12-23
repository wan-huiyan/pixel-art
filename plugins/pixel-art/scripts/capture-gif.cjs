#!/usr/bin/env node
// Render a CSS-animated SVG to a looping GIF.
//
//   node capture-gif.cjs input.svg [output.gif] [--fps 8] [--duration SECONDS] [--hold 1.5]
//
// --hold is still time after the last animation ends. If every animation loops, nothing ends,
// so the GIF is one cycle with no hold unless you ask for one.
//
// Needs: ffmpeg on PATH, and the puppeteer package (npm install puppeteer, or point
// NODE_PATH at a node_modules folder that already has it).
//
// The script pauses every animation and sets the clock itself for each frame, so the GIF
// keeps the same timing as the SVG however slow the screenshots are.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

function fail(message) {
  console.error(`capture-gif: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const files = [];
  const opts = { fps: 8, hold: null, duration: null };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i].match(/^--(fps|duration|hold)$/);
    if (flag) {
      const value = Number(argv[++i]);
      if (!(value > 0)) fail(`--${flag[1]} needs a number above 0`);
      opts[flag[1]] = value;
    } else if (argv[i].startsWith('--')) {
      fail(`unknown option ${argv[i]}`);
    } else {
      files.push(argv[i]);
    }
  }
  if (files.length < 1 || files.length > 2) {
    fail('usage: node capture-gif.cjs input.svg [output.gif] [--fps 8] [--duration S] [--hold 1.5]');
  }
  const input = path.resolve(files[0]);
  const output = path.resolve(files[1] || input.replace(/\.svg$/i, '') + '.gif');
  return { input, output, ...opts };
}

// The frame size comes from the viewBox, so the GIF has no white margins.
function viewBoxSize(svgText) {
  const root = svgText.match(/<svg\b[^>]*>/);
  const box = root && root[0].match(/\bviewBox\s*=\s*["']\s*([^"']+?)\s*["']/);
  if (!box) throw new Error('the <svg> element has no viewBox');
  const [, , width, height] = box[1].split(/[\s,]+/).map(Number);
  if (!(width > 0 && height > 0)) throw new Error(`cannot read a width and height from viewBox "${box[1]}"`);
  return { width: Math.round(width), height: Math.round(height) };
}

async function captureFrames(opts, framesDir) {
  let puppeteer;
  try {
    puppeteer = require('puppeteer');
  } catch {
    throw new Error('puppeteer not found. Run "npm install puppeteer" or set NODE_PATH.');
  }
  const size = viewBoxSize(fs.readFileSync(opts.input, 'utf8'));
  const browser = await puppeteer.launch({ headless: true, timeout: 120000 }); // a first start can be slow
  try {
    const page = await browser.newPage();
    await page.setViewport(size);
    await page.goto(pathToFileURL(opts.input).href, { waitUntil: 'load' });

    const { endMs, allLoop } = await page.evaluate(({ width, height }) => {
      document.documentElement.setAttribute('width', width);
      document.documentElement.setAttribute('height', height);
      window.animations = document.getAnimations();
      let end = 0;
      let allLoop = true;
      for (const animation of window.animations) {
        animation.pause();
        const timing = animation.effect.getComputedTiming();
        // A looping animation never ends; count one cycle of it.
        const finite = Number.isFinite(timing.endTime);
        if (finite) allLoop = false;
        end = Math.max(end, finite ? timing.endTime : timing.delay + timing.duration);
      }
      return { endMs: window.animations.length ? end : null, allLoop };
    }, size);
    if (endMs === null) throw new Error('no CSS animations found (SMIL <animate> is not supported)');

    const seconds = opts.duration ?? endMs / 1000 + (opts.hold ?? (allLoop ? 0 : 1.5));
    const total = Math.max(1, Math.round(seconds * opts.fps));
    for (let i = 0; i < total; i++) {
      await page.evaluate(async (ms) => {
        for (const animation of window.animations) animation.currentTime = ms;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      }, (i * 1000) / opts.fps);
      await page.screenshot({ path: path.join(framesDir, `frame${String(i).padStart(4, '0')}.png`) });
    }
    return { total, size };
  } finally {
    await browser.close();
  }
}

// Two passes: build one palette from all frames, then encode with it.
function buildGif(opts, framesDir) {
  const frames = path.join(framesDir, 'frame%04d.png');
  const palette = path.join(framesDir, 'palette.png');
  const ffmpeg = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
  ffmpeg(['-framerate', String(opts.fps), '-i', frames,
    '-vf', 'palettegen=max_colors=128:stats_mode=full', palette]);
  ffmpeg(['-framerate', String(opts.fps), '-i', frames, '-i', palette,
    '-lavfi', 'paletteuse=dither=bayer:bayer_scale=5', '-loop', '0', opts.output]);
}

(async () => {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.input)) fail(`no such file: ${opts.input}`);
  const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'capture-gif-'));
  try {
    const { total, size } = await captureFrames(opts, framesDir);
    buildGif(opts, framesDir);
    const kb = Math.round(fs.statSync(opts.output).size / 1024);
    console.log(`${opts.output}: ${size.width}x${size.height}, ${total} frames at ${opts.fps} fps, ${kb} KB`);
  } finally {
    fs.rmSync(framesDir, { recursive: true, force: true });
  }
})().catch((error) => fail(error.message));
