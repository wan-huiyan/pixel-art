<h1 align="center"><img src="docs/readme/banner.svg" width="100%" alt="pixel-art: pixel art SVG to README GIF, a Claude Code skill"/></h1>

<p align="center">
  <img src="docs/readme/how-it-works.svg" width="720" alt="A small pixel art film. A person and an orange cat stand beside a page of grey text. The person asks: My puppy, please! The cat lifts a paintbrush and the picture falls into place square by square. The puppy wags its tail and food drops into its bowl. A camera films it and the label puppy.gif appears. Last, the puppy moves on the page, and the person and the cat are happy."/>
  <br/><sub>The film is pixel art too: one SVG made of rectangles. The story is made up; the puppy GIF is <a href="#more-moving-examples">in this repo</a>.</sub>
</p>

<p align="center">
  <a href="https://github.com/wan-huiyan/pixel-art/releases"><img src="https://img.shields.io/github/v/release/wan-huiyan/pixel-art" alt="GitHub release"/></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/wan-huiyan/pixel-art" alt="license"/></a>
  <a href="https://github.com/wan-huiyan/pixel-art/commits"><img src="https://img.shields.io/github/last-commit/wan-huiyan/pixel-art" alt="last commit"/></a>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-skill-orange" alt="Claude Code skill"/></a>
</p>

> **Ask Claude for a pixel art banner. It draws an SVG from small rectangles, animates it with CSS and turns it into a GIF that plays in your README.**
> No image generator. For people who want a small moving picture at the top of a project page.

**Credit:** the drawing rules are [wanshuiyin's pixel-art skill](https://github.com/wanshuiyin/Auto-claude-code-research-in-sleep/blob/main/skills/pixel-art/SKILL.md) (MIT). This repo adds the GIF step and more layout pitfalls. See [what is added](#what-this-adds-to-the-original).

## More moving examples

<table>
<tr>
<td width="50%" align="center"><a href="docs/readme/puppy.svg"><img src="docs/readme/puppy.gif" width="100%" alt="A pixel art puppy sits on a rug, food drops into its bowl, it wags its tail and hearts appear, then it naps"/></a><br/><sub><b>A pet</b>: dinner, hearts, then a nap · <a href="docs/readme/puppy.svg">source SVG</a></sub></td>
<td width="50%" align="center"><a href="docs/readme/weather.svg"><img src="docs/readme/weather.gif" width="100%" alt="Pixel art weather: rain falls on a small house, the sky clears, a rainbow comes up band by band, the sun shines and flowers open"/></a><br/><sub><b>Weather</b>: rain, then a rainbow · <a href="docs/readme/weather.svg">source SVG</a></sub></td>
</tr>
<tr>
<td width="50%" align="center"><a href="docs/readme/rocket.svg"><img src="docs/readme/rocket.gif" width="100%" alt="A pixel art rocket: three, two, one, go. It lifts off in smoke, flies to the moon and plants a flag"/></a><br/><sub><b>A rocket</b>: three, two, one, to the moon · <a href="docs/readme/rocket.svg">source SVG</a></sub></td>
<td width="50%" align="center"><a href="docs/readme/shop.svg"><img src="docs/readme/shop.gif" width="100%" alt="A pixel art bakery: the lights come on, bread and cakes appear in the window one by one, a customer comes and gets a bag of bread"/></a><br/><sub><b>A tiny shop</b>: lights on, bread out, first customer · <a href="docs/readme/shop.svg">source SVG</a></sub></td>
</tr>
</table>

Each is 560×280 at 8 fps and between 21 and 52 KB, captured with [the script below](#the-capture-script). Every shape is a rectangle on the skill's 7px grid.

These four, and the film, go further than the skill's own instructions. The skill teaches fades: parts of one drawing that appear in turn. Here a whole drawing is swapped for the next one, which makes the tail wag, and the skill has no recipe for that yet. The puppy and the customer are also larger than its 8-pixel character, and the puppy has more colours than it advises.

<img src="docs/readme/squares.svg" width="100%" alt=""/>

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

<img src="docs/readme/squares.svg" width="100%" alt=""/>

## The capture script

[`capture-gif.cjs`](plugins/pixel-art/scripts/capture-gif.cjs) turns any CSS-animated SVG into a looping GIF. It needs Node, `ffmpeg` and the `puppeteer` package (`npm install puppeteer`, or point `NODE_PATH` at a `node_modules` folder that has it).

```bash
node plugins/pixel-art/scripts/capture-gif.cjs input.svg output.gif --fps 8 --hold 1.5
```

It pauses the animations and sets the clock for each frame, so a slow screenshot does not change the timing. The frame size comes from the SVG's `viewBox`.

[![A pixel art banner that builds up step by step: a person asks for a banner, Claude draws it as banner.svg, the capture script makes banner.gif, and the GIF goes into a README](docs/banner.gif)](docs/banner.svg)

This banner was drawn to the skill's rules and captured with its script. Source: [`docs/banner.svg`](docs/banner.svg). Result: [`docs/banner.gif`](docs/banner.gif), 920×290, 50 frames at 8 fps, 46 KB. Rebuild it from a clone of this repo:

```bash
node plugins/pixel-art/scripts/capture-gif.cjs docs/banner.svg docs/banner.gif
```

## Do you need a GIF at all?

Often not. GitHub plays CSS animation inside an SVG shown with `![](file.svg)`. Make a GIF when you also want the picture somewhere that does not take SVG, or when the text must look the same for everyone (an SVG uses the reader's fonts).

<a id="when-to-animate"></a>

| You want | Use |
|---|---|
| One picture of how something fits together | A still SVG: sharp at any size and lighter than a GIF |
| Steps that appear one by one, before and after, characters arriving | An animated SVG, or a GIF made from it |
| Heavy motion or particle effects | Something else. This skill aims at calm, readable pixel art |

<img src="docs/readme/squares.svg" width="100%" alt=""/>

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

## Design decisions

- **Fades, not moves.** The drawings already use SVG transforms to place each group. Animating a transform on the same group gives surprising results; opacity does not touch position.
- **A 7px grid.** It comes from the original skill. It leaves room for a face while characters stay small.
- **One palette for all frames.** The script builds the colour palette from the whole animation before encoding, so colours do not shift between frames.

<img src="docs/readme/squares.svg" width="100%" alt=""/>

## Limits

- Output is SVG and GIF. No PNG sprite sheets. For game sprites use a pixel editor such as Aseprite.
- The script records CSS animations only, not SMIL `<animate>`.
- The skill sticks to fades. Walking or gesturing characters are not covered: see the note under [the examples](#more-moving-examples).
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
