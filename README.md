<p align="center">
  <img src="cover.jpg" alt="Day 01 — Image Generation with Nano Banana 3" width="100%">
</p>

<h1 align="center">Day 01 — Image Generation with Nano Banana 3</h1>
<p align="center">
  <strong>10 Days 10 Skills</strong> · Claude Code course by <a href="https://guyaga.club">Guy Aga</a>
</p>
<p align="center">
  <img src="https://img.shields.io/badge/Model-Nano%20Banana%203-E63B2E?style=flat-square" alt="Nano Banana 3">
  <img src="https://img.shields.io/badge/Skill-nano--banano--pro-111111?style=flat-square" alt="Skill">
  <img src="https://img.shields.io/badge/Level-Beginner-E8E4DD?style=flat-square&labelColor=111111" alt="Beginner">
</p>

---

## What is this?

A Claude Code skill that makes and edits images with **Nano Banana 3** (`gemini-nano-banana-3`), Google's newest image model (December 2026). You describe what you want in words, and Claude writes the prompt, runs it and saves the image.

## At a glance

- **What it makes:** images saved to your folder (PNG, or a layered SVG with editable text), made from a text prompt or edited from your own photos.
- **Good for:** social posts and ads with headline text, including Hebrew; product cut-outs on a transparent background; changing one exact area of a photo; splitting a poster into layers or upscaling it to 4K or 8K.
- **Models and tools:** Nano Banana 3 (`gemini-nano-banana-3`) through the Gemini API. Optional: Google web and image search grounding, a YouTube video as the source, Nano Banana 2.1 or Nano Banana Pro on request.
- **What you need:** Node.js 18+ and a Gemini API key with billing or prepaid credit (`GEMINI_API_KEY`, from https://aistudio.google.com/apikey). No CLI to install and no packages. It does not run without a key: image models have no free tier.
- **Cost:** about $0.05 per 2K image ($0.034 at 1K, $0.113 at 4K, $0.34 at 8K), plus about $0.01-0.04 for thinking. The runner prints the real cost after each image.
- **Time:** usually well under a minute per image; layers, 4K and 8K at high thinking can take several minutes.
- **Works with:** gpt2-image (GPT Image, the second image skill), brand-kit, social-carousel, storyboard-studio, the video pack (fal-ai-video-generation), seedance, kling.
- **Install:** Members: copy the install prompt from the skill's page at guyaga.club. Or by hand: `git clone https://github.com/guyaga/10d10s-day01-image-generation ~/.claude/skills/nano-banano-pro`

## What's new in Nano Banana 3

| Feature | What it means for you |
|---|---|
| **Precise edits** | Change one exact area by prompt, by drawing circles and arrows on the photo, or with a mask that locks everything else |
| **Real transparency** | Stickers, logos and product cut-outs on a true transparent background, with soft edges and shadows |
| **Layers** | Split any image or finished ad into a clean background and separate transparent layers, to rearrange or animate |
| **Layered SVG** | Posters, ads and slides with live editable text: change the headline without making a new image |
| **Brand control** | Exact HEX colours, matching a font from a sample, labels wrapped onto bottles and cans, translating a finished design |
| **Long edit sessions** | Faces, products and rooms stay steady across many edits |
| **Up to 8K** | Native 1K and 2K, upscale to 2K, 4K or 8K |
| **Grounding** | Build images from live Google web search, image search or a YouTube video |
| **Text in images** | Including Hebrew. See the tips in the skill |

## Install

Paste this into Claude Code:

```
Install the skill from https://github.com/guyaga/10d10s-day01-image-generation into ~/.claude/skills/nano-banano-pro (git clone, or git pull if the folder already exists). Then help me set GEMINI_API_KEY and make one test image.
```

Or by hand:

```bash
git clone https://github.com/guyaga/10d10s-day01-image-generation ~/.claude/skills/nano-banano-pro
```

**Already have it?** Run `git pull` in `~/.claude/skills/nano-banano-pro`. The skill keeps its old folder name (`nano-banano-pro`) so the other course skills that use it keep working.

## You need

- **Claude Code**
- **Node.js 18+** (no packages needed)
- **A Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey). Image models have **no free tier**, so turn on billing or add prepaid credit. $10 is about 200 images at 2K.

Set the key in one of two ways. Either set it as an environment variable:

```bash
# macOS / Linux
export GEMINI_API_KEY=your-key
# Windows PowerShell
$env:GEMINI_API_KEY="your-key"
```

Or put `GEMINI_API_KEY=your-key` in a `.env` file in your project folder or in the skill folder. See `.env.example`.

## Use it

Just ask Claude Code:

```
Make an Instagram post (4:5) for my bakery's new sourdough, warm morning light, headline "Fresh at 7"
Cut the sneaker out of this photo onto a transparent background
Split this poster into layers so I can animate it
Turn this slide into a layered SVG with editable text
Upscale this image to 4K
Make an infographic about this week's weather in Tel Aviv, using Google Search
```

Behind the scenes Claude runs the runner:

```bash
node ~/.claude/skills/nano-banano-pro/scripts/generate.mjs --prompt "..." --ratio 4:5 --output post.png
```

Run it with `--help` to see every option, or `--dry-run` to see the request without paying.

## Price

| Size | Per image |
|---|---|
| 1K | $0.034 |
| 2K (default) | $0.050 |
| 4K | $0.113 |
| 8K | $0.34 |

Thinking adds about $0.01–0.04 per image. Google web and image search gives 5,000 free searches a month, then $14 per 1,000. Prices from [Google's pricing page](https://ai.google.dev/gemini-api/docs/pricing), checked 29.12.2026. The runner prints the real cost after each image.

## Files

| File | What it is |
|---|---|
| `SKILL.md` | What Claude reads: modes, settings, prompting rules, Hebrew tips, use cases, fixes |
| `references/prompting.md` | Prompt formulas for each job, from Google's official guide |
| `scripts/generate.mjs` | The runner (Node, no packages) |

## Troubleshooting

| Problem | Fix |
|---|---|
| `GEMINI_API_KEY is not set` | Set the key (see above) |
| `402` | Prepaid credit is used up: add credit in AI Studio > Billing |
| `403` / permission denied | The key's project has no billing |
| Spelling mistake in the text | Shorten the text, add `--thinking high`, regenerate |
| The edit changed other things | End the prompt with "Keep ... identical. Change nothing else." or use a mask |
| Grey squares on a cut-out | Don't write "white background" or "checkerboard"; describe only the object |

## Links

- [Nano Banana 3 prompting guide (Google)](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana)
- [Developer's guide to Nano Banana 3 (Google)](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)
- [Gemini API image docs](https://ai.google.dev/gemini-api/docs/image-generation)
- [Sparta club](https://guyaga.club)

---

<p align="center">
  <strong>10 Days 10 Skills</strong> — Claude Code course<br>
  <a href="https://guyaga.club">guyaga.club</a> · Guy Aga © 2026
</p>

---

Made by Guy Aga for **Sparta by Guyaga**, the Hebrew-first AI club at https://guyaga.club. Members get the step-by-step video for this skill, the courses, hourly AI news and the community.
