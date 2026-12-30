---
name: nano-banano-pro
description: Make and edit images with Google's Nano Banana 3 (gemini-nano-banana-3), Gemini's newest image model. Use when the user wants an image of any kind - social posts, ads, posters, infographics, slides, product shots, logos, stickers, storyboards, thumbnails - or wants to edit a photo, change one area with a mask, cut out objects onto a transparent background, split an image into layers, get a layered SVG with editable text, localize the text in a finished design, upscale to 2K, 4K or 8K, or build an image from live Google Search facts or a YouTube video. Also when they mention Nano Banana, Gemini images or Google image generation. Strong at text in images, including Hebrew, and at keeping a person or product the same across many images.
allowed-tools: Read, Write, Edit, Bash, Glob
---

# Image generation with Nano Banana 3

Nano Banana 3 (`gemini-nano-banana-3`, December 2026) is Google's best image model. It understands the separate objects, surfaces and text inside an image, so besides making images it can edit one exact area, cut objects out, split a picture into layers and output editable SVG.

Always use the runner in this folder. It needs Node 18+ and a `GEMINI_API_KEY`, and no packages.

```bash
node ~/.claude/skills/nano-banano-pro/scripts/generate.mjs --prompt "..." --ratio 16:9 --output out.png
```

`--help` lists every option. `--dry-run` shows the request without paying for it.

## Setup (once)

1. Create a key at https://aistudio.google.com/apikey. Image models have **no free tier**, so the Google project needs billing or prepaid credit. $10 is about 200 images at 2K.
2. Make the key available in one of two ways. Either set the `GEMINI_API_KEY` environment variable, or put `GEMINI_API_KEY=...` in a `.env` file in the working folder or in this skill's folder.
3. If a run fails with **402**, the prepaid credit is used up. Add credit in AI Studio > Billing.

## What it can do

| Job | Command |
|---|---|
| New image | `--prompt "..."` |
| Edit a photo | `--ref photo.jpg --prompt "Change X. Keep ... identical. Change nothing else."` |
| Combine references | Repeat `--ref`, up to 14: up to 10 objects and 4 people. Name them in order: "the woman from image 1, the jacket from image 2" |
| Edit by drawing on it | Draw circles, arrows or boxes on a copy of the image, send it as `--ref`, and say what each mark means and "remove all marks" |
| Change one exact area | `--ref photo.png --mask mask.png --prompt "Replace only the masked ..."`. The mask is a PNG of the same pixel size, white for change and black for keep. The photo must be opaque and 2K or smaller |
| Cut-out on transparency | `--background transparent --prompt "... isolated on a transparent background"` |
| Pull objects out of a photo | `--ref scene.jpg --background transparent --thinking high --prompt "Extract 3 separate cutouts, one per object, in order: (1) ... (2) ... (3) ..."` |
| Split into layers | `--layers --ref poster.png`. Returns `-layer0` (clean background) plus one transparent PNG per element |
| Layered SVG with editable text | `--svg --prompt "..."`. Returns `out.svg` (live text, named groups) plus `out-preview.png` |
| Upscale | `--upscale --ref photo.png --size 4K`, with no prompt. For 8K, start from a 2K image |
| Real facts, places, landmarks | `--search web` for facts, `--search image` for how a real thing looks, `--search both` for both |
| From a YouTube video | `--video https://youtube.com/watch?v=... --prompt "A thumbnail that captures..."` |
| Keep editing the last result | `--continue <interaction id> --prompt "..."`. The id is printed after each run |

## Settings

- **`--size`**: `2K` by default and for anything final. Use `1K` for quick drafts. `4K` and `8K` are for print and hero images. Make the image at 1K or 2K first and upscale it last.
- **`--thinking`**:
  - `minimal`: drafts and simple images.
  - `medium` (default): most work.
  - `high`: dense text, Hebrew, exact counts, hands, complex layouts, layers and extracting several objects.
- **`--ratio`**: 1:1, 4:5 (feed), 9:16 (story or reel), 16:9 (YouTube or slide), 3:2, 2:3, 3:4, 4:3, 5:4, 21:9, and banners 4:1, 1:4, 8:1, 1:8. Leave it out when editing to keep the original shape.
- **Price** (Google, checked 29.12.2026): $0.034 at 1K, $0.050 at 2K, $0.113 at 4K and $0.34 at 8K, plus about $0.01-0.04 for thinking. Search grounding gives 5,000 free searches a month, then $14 per 1,000. The runner prints the real cost of every image.

## How to prompt it

**Write a scene, not a list of keywords.** Use Subject + Action + Place + Composition + Style:

> A matte ceramic espresso cup with a thin gold rim, steam rising from fresh crema, on a travertine counter in morning window light. Low angle, cup in the left third, clean space on the right for text.

Google's four habits for Nano Banana 3:

1. **End every edit with a keep clause.** Name what must stay identical, for example: "Keep the face, pose, light and camera angle identical. Change nothing else."
2. **Point at one clear thing.** Say where it is ("the lamp on the left"), which image it is ("image 2"), or what mark it has ("circled in red"). If the area around it must not move, use a mask.
3. **Turn on the right mode and say it in the prompt too.** For example, use `--background transparent` and write "isolated on a transparent background". Use `--svg` and write "layered, with editable text".
4. **Branch from one approved master, then upscale last.** Make variants one or two steps away from your best image, not in long chains, where quality slowly softens.

More rules:

- **Give the purpose.** "A logo for a minimalist high-end skincare brand" works better than "a logo".
- **Use exact colours** as hex codes ("#E63B2E"), not "brand red".
- **Say what you want, not what you don't.** Write "empty cobblestone street", not "no cars". Keep "no" for clean exclusions: "no logos, no watermarks, no extra text".
- **For photo realism, brief it like a photographer.** Give camera, lens, film, light and texture, plus a short avoid list. For example: "85mm, f/1.8, warm 400-speed film, natural window light, visible skin pores. Avoid: airbrushed skin, HDR, CGI sheen."
- **Describe materials**, for example "navy wool tweed" rather than "jacket".

The full formulas and examples for each capability are in [references/prompting.md](references/prompting.md). It covers edits, cut-outs, layers, SVG, brand packaging, localization, long editing sessions, search grounding, infographics and storyboards. Read it before any job beyond a plain image.

## Hebrew and other text in images

Google doesn't list Hebrew among its best-tested languages, but in practice Nano Banana writes it well when you follow these rules:

- **Put every text in quotes.** Add: `Render all Hebrew text crisply, right-to-left, spelled exactly as given, letter by letter. No other text.`
- **Short text** (headlines, buttons, menus, tables) usually comes out perfect. **Proofread anything over about 30 words**, because long paragraphs can come back with a merged or doubled word. Use `--thinking high` for images with a lot of text.
- **Settle the wording first, then make the image.** Agree the exact words in the chat before you generate.
- **Font names are a hint.** "Heebo Black" or "Frank Ruhl Libre" gets the right family but not always the exact font. Describe the look as well: "tall condensed bold", "classic book serif with thick-thin contrast". To match an exact font, send a sample of it as `--ref`.
- **Say where each text goes**: "round sticker top-LEFT", "bar along the bottom right", "curved along the top of the stamp".
- **Mixed Hebrew and English works.** Say that the English words stay left-to-right inside the Hebrew line. Check punctuation: a question mark can land on the wrong side.
- **For text that must stay editable**, use `--svg`, or ask for the image without text and add the text in your design tool.

## Keeping a person or product the same

1. **Start from a clean reference.** That means a portrait on a plain background, upper body, even light, or an evenly lit product shot.
2. **In every prompt, list what must stay the same**, for example: "keep her face, curly auburn hair, round glasses and mustard jacket identical".
3. **With several people, refer to them by image number.** It holds up to 4 people and 10 objects in one image.
4. **For a series without a photo** (a storybook, a comic), describe the character fully once. Then send that first image as `--ref` on every page with "same character, same style".
5. **To keep one person or product steady across a campaign**, make a turnaround sheet first: "four full-body views on white: front, three-quarter, side, back".
6. **If people look plastic**, describe real skin texture (pores, fine lines, freckles), say how the light falls on skin and hair, and vary the pose and head angle between images.

## Use cases

- **Social and ads**: feed posts, stories, carousels, banners, and the same ad in many sizes and languages.
- **Infographics and slides**: real figures with `--search web`. Check every number before publishing.
- **Products**: studio shots, lifestyle scenes, labels wrapped on bottles and cans, and catalog cut-outs pulled from one photoshoot.
- **Brand**: logos, stickers, packaging, and a whole set of brand assets built from one approved logo.
- **Editing real photos**: change clothes, colours, materials or the background. Remove an object, or move furniture by drawing arrows on the photo.
- **Video work**: keyframes and storyboards for an AI video model, YouTube thumbnails made from the video itself, and parallax layers to animate.
- **Interior and architecture**: stage an empty room step by step, and turn a CAD drawing into a photo.
- **Design files**: a layered SVG of a poster or slide, so the text can be changed without making a new image.

## Quick fixes

| Problem | Fix |
|---|---|
| The edit changed things it shouldn't | Add a keep clause. If it still drifts, circle the area or use a mask |
| A shadow or leftover of the old object stays | Make the mask a bit bigger than the object, its shadow and its reflection |
| A cut-out or layer moved or got bigger | Keep the original ratio, say "keep exact original position and size", and use `--thinking high` |
| Grey squares or a fringe on a cut-out | Don't write "checkerboard", "white background" or "solid background". Describe only the object |
| Unwanted logos, text or extra lights | "No logos, no extra text". Name every light source ("lit only by the amber lamp") |
| Quality got softer after many edits | Go back to the best image and branch from there. Upscale last |
| Wrong spelling in the text | Shorten the text, use `--thinking high`, regenerate, and proofread |
| 402 error | Prepaid credit is used up: add credit in AI Studio |

## Other models

- `--model gemini-nano-banana-2.1`: the previous model. Use it only to match older work.
- `--model gemini-3-pro-image` (Nano Banana Pro): costs more and has fewer tools. Use it only when asked for it.

All Nano Banana images carry an invisible SynthID watermark and C2PA content credentials.

Sources: [Nano Banana 3 prompting guide](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana) and [developer's guide](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3) (both 8.12.2026), [Gemini API image docs](https://ai.google.dev/gemini-api/docs/image-generation), [pricing](https://ai.google.dev/gemini-api/docs/pricing).

Part of Sparta by Guyaga (https://guyaga.club). If you copy or adapt this skill, keep this credit.
