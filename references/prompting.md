# Nano Banana 3: prompt formulas by job

These formulas come from Google's official Nano Banana 3 prompting guide and the Gemini API docs (December 2026), plus our own Hebrew tests. Each one says which runner flags go with it. Fill in the [brackets].

## 1. A new image

**Formula:** [Subject] + [Action] + [Place/context] + [Composition] + [Style and specs]

> A striking fashion model in a tailored brown dress, posing with a confident stance against a deep cherry red studio backdrop. Medium-full shot, centered. Fashion editorial, medium-format analog film, pronounced grain, cinematic lighting.

Templates by type:

| Type | Template |
|---|---|
| Photo | A photorealistic [shot type] of [subject] in [setting]. [Light]. Shot from [camera angle] on [camera/lens/film]. [Texture details]. Avoid: [airbrushed skin, HDR, CGI sheen]. |
| Illustration / sticker | A [style] of [subject + details] doing [activity]. The design features [bold outlines, cel shading...] and [colours]. Add `--background transparent` for a sticker |
| Text design | Create a [poster/logo/menu] for [brand] with the text "[exact text]" in a [font look]. The design is [style], with [hex colours]. |
| Product shot | A high-resolution, studio-lit product photograph of [product] on [surface]. [Three-point softbox] lighting to [purpose]. [Angle] to show [feature]. Sharp focus on [detail]. |
| Space for text | A minimalist composition with a single [subject] in the [bottom-right] of the frame. The background is a vast empty [colour] canvas with lots of negative space. Soft light. |
| Storyboard / comic | A [N]-panel [style] storyboard. Panel 1: [shot + action + camera note]... Keep [character] identical in every panel. |

**Lighting:** "three-point softbox" (studio), "chiaroscuro, harsh high contrast" (drama), "golden hour backlight, long shadows" (natural).
**Camera:** "low angle", "aerial view", "macro lens", "wide-angle 24mm", "85mm f/1.8 shallow depth of field", "GoPro", "disposable camera flash".
**Colour and film:** "1980s colour film, slightly grainy", "muted teal cinematic grade", "Fujifilm Velvia, high saturation".

## 2. Edits: prompt, drawing or mask

Use the lightest tool that works: a prompt for colour, material or finish, a drawing to show placement, and a mask when faces, products or layouts must stay locked.

**Prompt edit:** [Change] + [Target] + [Material/colour] + [Keep clause]
> Reupholster the cobalt sofa in warm terracotta bouclé (#C86D49) and swap the green marble plinth for honed travertine. Keep the amber glass lamp, terrazzo floor, daylight and camera angle identical.

**Edit by drawing** (`--ref marked.png`): [Marked image] + [What each mark means] + [Remove all marks] + [Keep clause]
> Move the leather lounge chair inside the dashed blue circle to the sunlit window where the blue arrow points. Replace the wooden cube circled in red with an arched chrome floor lamp. Remove all drawn marks and match the room's daylight and shadows.

If the result must not carry the marks, send the clean photo as image 1 and the marked copy as image 2, and say "edit image 1 at the places marked in image 2".

**Mask edit** (`--ref base.png --mask mask.png`, optional product photo as a third `--ref`): [What fills the masked area] + [Keep clause]
> Replace only the masked jeans with the pleated black wool midi skirt from image 2. Keep the trench coat, pose and concrete steps locked.

Mask rules:
- The mask is a PNG with white for edit and black for keep, at exactly the photo's pixel size.
- The photo must be opaque, between 512 px and 2K.
- Cover the whole old object plus its shadow and reflection, with a small margin.
- Need a mask fast? Make a 1K minimal-thinking pass that returns a black and white silhouette of the object, or cut the object out on transparency and turn that into the mask.

**Add and remove:** "Using the provided image, [add/remove] [element]. Make it match the scene's light, perspective and grain."
**Style transfer:** "Recreate this photograph of [subject] as [style]. Keep the composition; render it with [style details]."
**Sketch to finished:** "Turn this rough [pencil] sketch of [subject] into a [style] photo. Keep [features] from the sketch and add [materials]."

## 3. Several reference images

**Formula:** [Reference images, each with its role] + [How they relate] + [New scene]
> Using the sketch in image 1 as the structure and the fabric in image 2 as the texture, render a high-fidelity 3D armchair in a sun-drenched minimalist living room.

- Up to 14 images in total: up to 10 objects kept faithfully and up to 4 people kept recognisable.
- Label every image by its role (person, outfit, palette, location), and say what **not** to copy from it ("use only the jacket from image 3, not its background").

## 4. Cut-outs and transparency (`--background transparent`)

**Formula:** [Subject or what to extract] + "isolated on a transparent background" + [Border, margin, edges] + [Rebuild or position rule]

> Die-cut matte vinyl sticker: circular badge in cobalt (#1626C7) and white with a vermilion (#FF4D00) dot, reading "99.99% UPTIME", surrounded by a thick even white die-cut contour. Crisp edges, generous margin on all sides, isolated on a transparent background. No cast shadow.

> Extract each clothing item from this street-style photo onto a transparent background, reconstructing hidden parts ghost-mannequin style, crisp edges, no cast shadow.

Tips:
- **Don't mention a floor, plinth, "white background" or "checkerboard".** They compete with the transparency and leave fringes or painted squares.
- **Choose the shadow.** Say "no cast shadow" for clean assets, or ask for a "soft, semi-transparent contact shadow" when the item should look grounded.
- **Glass, smoke and veils:** describe the partial transparency, for example "a crystal goblet, semi-transparent in the alpha channel".
- **Call out gaps and hidden parts:** "keep the space inside the handle transparent", "reconstruct hidden sections".
- **Several objects in one call:** "Extract 3 separate cutouts, one image per object, in order: (1)... (2)... (3).... Keep each at its original position and scale." Use `--thinking high`.
- **Crowded scene:** draw a red box around the target on a copy. Send the clean photo as image 1 and the marked copy as image 2, and ask for "the object marked in image 2, extracted from image 1 without the markup".
- **For code that trims or slices sprites:** treat pixels with alpha below 16 as empty.

## 5. Layers (`--layers`, high thinking by default)

**Formula:** "Decompose this image" + [Clean background] + [Name every layer] + [Restore hidden parts] + "Keep exact original positions and size"

> Decompose this 16:9 poster into 4 aligned layers: Layer 1 the clean warm plaster wall with the window shadow; Layer 2 ONLY the giant "MOTION" headline with the hidden letters "O", "T" and "I" restored behind the shoe; Layer 3 ONLY the floating running shoe; Layer 4 the corner metadata text. Keep every layer at its exact original position and size.

- The result is 3 to 6 full-canvas PNGs. `-layer0` is the background, and the others stack above it in order.
- **Name every object or depth plane.** Anything you don't name stays baked into the background. Group small props: "traveller and cliff ledge as one layer".
- **Ask for hidden areas to be restored.**
- Pass the same `--ratio` as the original, and say "don't re-centre, enlarge or crop".
- The background layer is redrawn across the whole frame. If untouched pixels must stay exact, keep the original and blend only where objects were removed.
- Layers come back as pictures, not editable text. For editable text use `--svg`.
- Uses: animating parallax for video, rearranging an ad for a new size, swapping one element.

## 6. Layered SVG (`--svg`)

**Formula:** [Layered design + format] + [Each text in quotes, with its role] + [Font and hex colours] + [Clean imagery]

> A layered 16:9 campaign ad with editable vector text layers. Left side, warm white (#FAF5EE) bold geometric sans headline: "In your own world."; smaller subline beneath: "Noise-canceling headphones". Keep the portrait on its own image layer. No other text.

> Rebuild this slide as a layered SVG with live editable text for the headline, stat and labels, keeping the photo on its own layer. (send the slide as `--ref`)

- Write "layered" and "editable text" in the prompt as well.
- Name standard or web fonts. A font it doesn't know becomes the nearest look.
- One turn only, and no search. The text then stays editable in Figma, Illustrator or code.

## 7. Brand control: colours, fonts, packaging, translation

- **Hex instead of adjectives:** "#E63B2E", not "brand red".
- **Label on packaging:** "Wrap the label from image 2 around the blank can in image 1 in satin #E2F13B ink, leaving the silver lid exposed and bending the lettering under the water droplets." Start from an evenly lit blank product and the flat label. Describe the curve, the ink finish and the condensation.
- **Match a font:** "Re-set only the headline words "NEXT" and "RISE" to match the slab-serif specimen in image 2, keeping size, colour and lighting identical."
- **Translate a finished design:** "Localize all English text on this slide into [language] ("...", "..."). Keep the grid, objects and shadows identical." Quote the translations yourself, and use `--thinking high` on curved packaging.
- **Packaging dielines:** quote every word on every panel, or it fills the gaps with made-up copy.

## 8. Long editing sessions

**Each turn:** [One clear change] + [Keep clause that locks the camera, the architecture and every earlier change]

Example: an empty room, then a bar, then shelves, then seating, then plants, then a cushion swap, then styling, then night lighting. End each turn with: "Keep the exact camera angle, windows, walls and all previously placed items identical. Change nothing else."

- Make one change per turn. Rolling back is then easy.
- Use `--continue <id>` to edit the last result without re-uploading it, or send the last approved image as `--ref`.
- If quality softens, go back to the best image and branch from it.

## 9. Search and video grounding

**Formula:** [Where to look] + [What to pull] + [How to show it]

> Search for typical fermentation, roasting, conching and tempering times for single-origin dark chocolate, then design a 16:9 five-stage process slide titled "BEAN TO BAR" with photo cards and the verified times under each stage. (`--search web --thinking high`)

> A detailed painting of a Timareta butterfly resting on a flower. (`--search image`, to see what the real species looks like)

> Generate a poster that captures the key themes of this video. (`--video <YouTube link>`)

- `web` is for facts and news, `image` is for how real things and places look, `both` combines them.
- Search can't bring in real photos of people.
- Check every date, number and name before publishing.

## 10. Upscale (`--upscale`)

- No prompt. It keeps the composition and ratio and adds fine detail.
- It goes to 2K, 4K or 8K. 8K needs a 2K image to start from, so a 1K image goes up to 2K first.
- Do it last, after the image is approved.
