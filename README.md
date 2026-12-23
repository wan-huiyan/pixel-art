# pixel-art: pixel art SVG to README GIF, a Claude Code skill

Ask Claude for a pixel art banner. It draws an SVG from small rectangles, animates it with CSS and turns it into a GIF that plays in your README. No image generator. For people who want a small moving picture at the top of a project page.

[![A pixel art banner that builds up step by step: a person asks for a banner, Claude draws it as banner.svg, the capture script makes banner.gif, and the GIF goes into a README](docs/banner.gif)](docs/banner.svg)

This banner was drawn to the skill's rules and captured with its script. Source: [`docs/banner.svg`](docs/banner.svg). Result: [`docs/banner.gif`](docs/banner.gif), 920×290, 50 frames at 8 fps, 46 KB. Rebuild it from a clone of this repo:

```bash
node plugins/pixel-art/scripts/capture-gif.cjs docs/banner.svg docs/banner.gif
```

**Credit:** the drawing rules are [wanshuiyin's pixel-art skill](https://github.com/wanshuiyin/Auto-claude-code-research-in-sleep/blob/main/skills/pixel-art/SKILL.md) (MIT). This repo adds the GIF step and more layout pitfalls. See [what is added](#what-this-adds-to-the-original).

[![GitHub release](https://img.shields.io/github/v/release/wan-huiyan/pixel-art)](https://github.com/wan-huiyan/pixel-art/releases)
[![license](https://img.shields.io/github/license/wan-huiyan/pixel-art)](LICENSE)
[![last commit](https://img.shields.io/github/last-commit/wan-huiyan/pixel-art)](https://github.com/wan-huiyan/pixel-art/commits)
[![Claude Code](https://img.shields.io/badge/Claude_Code-skill-orange)](https://claude.com/claude-code)

## Use it for

- **README hero images**: characters talking, a pipeline in steps, before and after
- **Slides**: an illustrated callout, a mascot intro, a process diagram
- **Social and blog posts**: a small picture in your project's colour
- **Animated banners**: when a still picture is not enough

## Install

In Claude Code, run these two commands one at a time:

```bash
/plugin marketplace add wan-huiyan/pixel-art
```

```bash
/plugin install pixel-art@wan-huiyan-pixel-art
```

Or copy the skill folder yourself:

```bash
git clone --depth 1 https://github.com/wan-huiyan/pixel-art.git /tmp/pixel-art
mkdir -p ~/.claude/skills && cp -R /tmp/pixel-art/plugins/pixel-art ~/.claude/skills/pixel-art
```

For Cursor, copy the same folder to `~/.cursor/skills/pixel-art`:

```bash
git clone --depth 1 https://github.com/wan-huiyan/pixel-art.git /tmp/pixel-art-cursor
mkdir -p ~/.cursor/skills && cp -R /tmp/pixel-art-cursor/plugins/pixel-art ~/.cursor/skills/pixel-art
```

## Use

```
You: Make a pixel art banner for my README: me on the left, Claude in the
     middle, a browser on the right, with arrows between us.

Then: Animate it, one character at a time, and make the GIF.
```

Claude writes the SVG, opens it for you to look at, takes your changes, then adds the animation and runs the capture script.

## The capture script

[`capture-gif.cjs`](plugins/pixel-art/scripts/capture-gif.cjs) turns any CSS-animated SVG into a looping GIF. It needs Node, `ffmpeg` and the `puppeteer` package (`npm install puppeteer`, or point `NODE_PATH` at a `node_modules` folder that has it).

```bash
node plugins/pixel-art/scripts/capture-gif.cjs input.svg output.gif --fps 8 --hold 1.5
```

It pauses the animations and sets the clock for each frame, so a slow screenshot does not change the timing. The frame size comes from the SVG's `viewBox`.

## Do you need a GIF at all?

Often not. GitHub plays CSS animation inside an SVG shown with `![](file.svg)`. Make a GIF when you also want the picture somewhere that does not take SVG, or when the text must look the same for everyone (an SVG uses the reader's fonts).

## What this adds to the original

Every line of the original skill is still here except its one-line description, which now also names the GIF request. Added:

- how to animate the SVG with CSS, and how to embed the result
- the capture script and its test
- three layout pitfalls: text inside round icons, right-aligned text running off a banner, old labels left in subtitles

Check the difference yourself, from a clone of this repo:

```bash
curl -s https://raw.githubusercontent.com/wanshuiyin/Auto-claude-code-research-in-sleep/e67ae162/skills/pixel-art/SKILL.md \
  | diff - plugins/pixel-art/SKILL.md
```

## What the drawing rules cover

- A character template on a 7px grid: hair, skin, eyes, mouth, clothes
- Scene layouts: two characters talking, one character with a label, a group
- Speech bubbles with tails, and arrows that point the right way
- A list of layout traps to check before you call it done

## When to animate

| You want | Use |
|---|---|
| One picture of how something fits together | A still SVG: sharp at any size and lighter than a GIF |
| Steps that appear one by one, before and after, characters arriving | An animated SVG, or a GIF made from it |
| Heavy motion or particle effects | Something else. This skill aims at calm, readable pixel art |

## Design decisions

- **Fades, not moves.** The drawings already use SVG transforms to place each group. Animating a transform on the same group gives surprising results; opacity does not touch position.
- **A 7px grid.** It comes from the original skill. It leaves room for a face while characters stay small.
- **GIF for reuse.** It is an ordinary image file, so it goes where images go.
- **One palette for all frames.** The script builds the colour palette from the whole animation before encoding, so colours do not shift between frames.

## Limits

- Output is SVG and GIF. No PNG sprite sheets. For game sprites use a pixel editor such as Aseprite.
- The script records CSS animations only, not SMIL `<animate>`.
- The skill sticks to fades. Walking or gesturing characters are not covered.
- The GIF is rendered at the `viewBox` size, so on a high-density screen it looks softer than the SVG.
- The layouts are meant for a few characters, about one to six.

## Test

```bash
node --test tests/capture-gif.test.mjs
```

Needs `ffmpeg` and `puppeteer`; it fails rather than skips without them.

## Changes

- **1.1.0**: capture script shipped with the skill; credit and licence notice for the original; install commands fixed; corrected the claim that animated SVG does not play in a README.
- **1.0.0**: first release.

## License

[MIT](LICENSE). The original skill © 2026 wanshuiyin, the additions © 2026 Huiyan Wan.
