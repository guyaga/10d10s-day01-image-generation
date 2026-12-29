#!/usr/bin/env node
// Nano Banana 3 runner (Gemini Interactions API, v1beta). Node 18+, no packages.
// node generate.mjs --prompt "..." --output out.png [--ref a.png]... [--ratio 16:9] [--size 2K]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `Nano Banana 3 (gemini-nano-banana-3): generate, edit, cut out, split into layers, build layered SVG, upscale.

  --prompt "..."        What to make or change (not allowed with --upscale)
  --output <path>       Default output.png. Several images become output-1.png, output-2.png ...
  --ref <path>          Image to edit or use as a reference. Repeat up to 14 times, in the order the prompt names them
  --mask <path>         Hard mask: black/white PNG, same pixel size as the first --ref. White = change, black = keep
  --ratio <r>           1:1 2:3 3:2 3:4 4:3 4:5 5:4 9:16 16:9 21:9 1:4 4:1 1:8 8:1 (default: from the prompt or the image)
  --size <s>            1K | 2K (default) | 4K | 8K
  --thinking <t>        minimal | medium (default) | high (dense text, Hebrew, exact counts, layers, cut-outs of many objects)
  --background <b>      transparent | opaque | auto. transparent = real alpha PNG
  --layers              Split the --ref image into a clean background + 2-5 transparent layers (prompt optional)
  --svg                 Layered SVG with editable text + a PNG preview (single turn, no --search)
  --upscale             Enlarge each --ref to --size (2K, 4K or 8K) without changing it. No prompt
  --search <s>          web | image | both. Ground the image in Google Search (facts, real places, landmarks)
  --video <url>         Public YouTube link to use as context (thumbnails, posters, summary infographics)
  --continue <id>       Keep editing the image from an earlier run (its interaction id is printed after each run)
  --model <id>          Default gemini-nano-banana-3
  --dry-run             Print the request without sending it
`;
const RATIOS = "1:1 2:3 3:2 3:4 4:3 4:5 5:4 9:16 16:9 21:9 1:4 4:1 1:8 8:1".split(" ");
const FLAGS = new Set(["--layers", "--svg", "--upscale", "--dry-run"]);
const VALUES = ["--prompt", "--output", "--mask", "--ratio", "--size", "--thinking", "--background", "--search", "--video", "--continue", "--model"];
const a = { refs: [], output: "output.png", size: "2K", model: "gemini-nano-banana-3" };
const argv = process.argv.slice(2);
const stop = (m) => { console.error(`Error: ${m}`); process.exit(1); };
for (let i = 0; i < argv.length; i++) {
  const k = argv[i];
  if (k === "--help" || k === "-h") { console.log(HELP); process.exit(0); }
  if (FLAGS.has(k)) { a[k.slice(2).replace("-", "")] = true; continue; }
  const v = argv[++i];
  if (v === undefined) stop(`${k} needs a value.`);
  if (k === "--ref") a.refs.push(v);
  else if (VALUES.includes(k)) a[k.slice(2)] = v;
  else stop(`unknown flag ${k}. Run with --help.`);
}

// API key: environment first, then a .env file in the current folder or next to the skill.
function keyFromEnvFile() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  for (const f of [path.resolve(".env"), path.join(here, "..", ".env"), path.join(here, ".env")]) {
    try {
      const m = fs.readFileSync(f, "utf8").match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)/m);
      if (m) return m[1].trim();
    } catch {}
  }
}
const key = process.env.GEMINI_API_KEY || keyFromEnvFile();

a.size = a.size.toUpperCase();
a.thinking ??= a.layers ? "high" : "medium";
if (!key && !a.dryrun) stop("GEMINI_API_KEY is not set. Get one at https://aistudio.google.com/apikey (needs billing).");
if (!["1K", "2K", "4K", "8K"].includes(a.size)) stop("--size must be 1K, 2K, 4K or 8K (capital K).");
if (a.ratio && !RATIOS.includes(a.ratio)) stop(`--ratio must be one of ${RATIOS.join(" ")}.`);
if (!["minimal", "medium", "high"].includes(a.thinking)) stop("--thinking must be minimal, medium or high.");
if (a.search && !["web", "image", "both"].includes(a.search)) stop("--search must be web, image or both.");
if (a.refs.length > 14) stop("14 reference images at most.");
for (const f of [...a.refs, a.mask].filter(Boolean)) if (!fs.existsSync(f)) stop(`file not found: ${f}`);
if ([a.layers, a.svg, a.upscale].filter(Boolean).length > 1) stop("use only one of --layers, --svg, --upscale.");
const jpeg = /\.jpe?g$/i.test(a.output);
if (a.upscale) {
  if (!a.refs.length && !a.continue) stop("--upscale needs --ref images, or --continue <id> to upscale the last run's images.");
  if (a.prompt || a.mask || a.ratio || a.search || a.video || a.background) stop("--upscale takes only --ref, --size and --output (no prompt, ratio, mask or search).");
  if (a.size === "1K") stop("--upscale goes to 2K, 4K or 8K. For 8K start from a 2K image (upscale to 2K first).");
} else if (a.layers) {
  if (a.refs.length !== 1) stop("--layers needs exactly one --ref (the image to split).");
  if (a.background === "transparent") stop("leave --background out with --layers, or the background layer comes back empty.");
  if (jpeg) stop("--layers saves PNG layers: use a .png output name.");
  a.prompt ??= "Decompose the layers in this image. Keep every layer at its exact original position and size.";
} else if (!a.prompt) {
  console.log(HELP); process.exit(1);
}
if (a.svg && (a.search || a.continue)) stop("--svg is single-turn and can't use --search or --continue.");
if (a.mask) {
  if (!a.refs.length) stop("--mask needs the image to edit as the first --ref.");
  if (!/\.png$/i.test(a.mask)) stop("the mask must be a PNG (black = keep, white = change).");
  const size = (f) => { const b = fs.readFileSync(f); return b.toString("ascii", 1, 4) === "PNG" ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : null; };
  const [s1, s2] = [size(a.refs[0]), size(a.mask)];
  if (s1 && s2 && s1 !== s2) stop(`the mask is ${s2} but the image is ${s1}. They must match exactly.`);
}
if (jpeg && a.background === "transparent") stop("a transparent image must be saved as .png.");

const mime = (f) => ({ ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".heic": "image/heic", ".heif": "image/heif" })[path.extname(f).toLowerCase()] || "image/png";
const image = (f, role) => ({
  type: "image",
  mime_type: mime(f),
  data: fs.readFileSync(f).toString("base64"),
  ...(role ? { annotations: [{ type: "image_metadata", reference_type: role }] } : {}),
});
const input = [];
if (a.video) input.push({ type: "video", uri: a.video, mime_type: "video/mp4" });
a.refs.forEach((f, i) => input.push(image(f, a.mask && i === 0 ? "base_image" : null)));
if (a.mask) input.push(image(a.mask, "mask"));
if (a.prompt && !a.upscale) input.push({ type: "text", text: a.prompt });

const wantPng = a.layers || a.svg || a.background === "transparent" || !jpeg;
const body = {
  model: a.model,
  ...(input.length ? { input: input.length === 1 && input[0].type === "text" ? input[0].text : input } : {}),
  response_format: {
    type: "image",
    mime_type: wantPng ? "image/png" : "image/jpeg",
    image_size: a.size,
    ...(a.ratio && !a.upscale ? { aspect_ratio: a.ratio } : {}),
    ...(a.background && !a.upscale && !a.layers ? { background: a.background } : {}),
  },
  ...(a.svg ? { response_modalities: ["text", "image"] } : {}),
  generation_config: a.upscale
    ? { image_config: { task: "upscale" } }
    : { thinking_level: a.thinking, ...(a.svg ? { image_config: { task: "svg_layering" } } : {}) },
  ...(a.search ? { tools: [{ type: "google_search", search_types: a.search === "both" ? ["web_search", "image_search"] : [`${a.search}_search`] }] } : {}),
  ...(a.continue ? { previous_interaction_id: a.continue } : {}),
};

if (a.dryrun) {
  const shown = JSON.parse(JSON.stringify(body, (k, v) => (k === "data" ? `<${v.length} base64 chars>` : v)));
  console.log(JSON.stringify(shown, null, 2));
  process.exit(0);
}

const t0 = Date.now();
let json;
for (let attempt = 1; ; attempt++) {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(900000), // layers, 4K and 8K at high thinking can take several minutes
  });
  json = await res.json().catch(() => ({}));
  if (res.ok) break;
  if ([429, 500, 503].includes(res.status) && attempt < 4) {
    console.error(`${res.status}, retrying in ${4 * attempt}s...`);
    await new Promise((r) => setTimeout(r, 4000 * attempt));
    continue;
  }
  const hint = res.status === 402 ? " (prepaid credit is used up: add credit in AI Studio > Billing)"
    : res.status === 403 ? " (the key has no billing: image models have no free tier)" : "";
  stop(`${res.status}${hint} ${JSON.stringify(json.error || json).slice(0, 500)}`);
}

// Final images sit in model_output steps. "thought" steps hold draft images: skip them.
const images = [];
const texts = [];
const walk = (o) => {
  if (!o || typeof o !== "object") return;
  if (o.type === "thought") return;
  if (o.type === "image" && o.data) { images.push({ data: o.data, mime: o.mime_type || "image/png" }); return; }
  if (o.type === "text" && typeof o.text === "string" && o.text.trim()) texts.push(o.text.trim());
  for (const v of Object.values(o)) walk(v);
};
walk(json.steps || json.outputs || json);
if (!images.length) stop(`no image came back (status ${json.status}). ${texts.join(" ").slice(0, 300) || JSON.stringify(json).slice(0, 400)}`);

const outExt = path.extname(a.output) || ".png";
const stem = a.output.slice(0, a.output.length - path.extname(a.output).length);
const extFor = (m) => (m.includes("svg") ? ".svg" : m.includes("jpeg") ? ".jpg" : m.includes("png") ? ".png" : outExt);
const saved = [];
images.forEach((img, i) => {
  const ext = extFor(img.mime);
  let f;
  if (a.svg) f = ext === ".svg" ? `${stem}.svg` : `${stem}-preview${ext}`;
  else if (a.layers) f = `${stem}-layer${i}${ext}`; // layer0 = background, then foreground layers in order
  else f = images.length === 1 ? `${stem}${ext}` : `${stem}-${i + 1}${ext}`;
  fs.writeFileSync(f, Buffer.from(img.data, "base64"));
  saved.push(f);
});
saved.forEach((f) => console.log(`saved ${f}`));
if (texts.length) console.log(`model note: ${texts.join(" ").slice(0, 600)}`);

// USD per million tokens (ai.google.dev pricing, checked 2026-12-29): input 1.50, text + thinking 7.50, images 30.
const u = json.usage || {};
const img = (u.output_tokens_by_modality || []).find((m) => m.modality === "image")?.tokens ?? u.total_output_tokens ?? 0;
const other = (u.total_output_tokens || 0) - img + (u.total_thought_tokens || 0);
const cost = ((u.total_input_tokens || 0) * 1.5 + other * 7.5 + img * 30) / 1e6;
console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s, cost ~$${cost.toFixed(3)}${a.search ? " + search" : ""}`);
if (json.id && !a.svg) console.log(`interaction id: ${json.id}  (to keep editing: --continue ${json.id} --prompt "...")`);
