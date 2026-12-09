# iHATEWebP

**A free, private, in-browser toolbox for everyday image chores.** Live at [ihatewebp.com](https://ihatewebp.com/).

Ever downloaded an image only to find it's a `.webp` that your software refuses to open? iHATEWebP converts it (and does a handful of other small image jobs) right in your browser. There are no uploads, accounts, watermarks, or limits.

> **Do you really hate WebP?** Not at all. WebP compresses far better than PNG. The name comes from how many people say "I hate WebP" when their software won't open it.

<p align="center">
  <a href="https://ihatewebp.com/"><img src="docs/screenshots/home.png" alt="iHATEWebP home page listing the converter, editing and misc. tools" width="800"></a>
</p>

---

## Table of Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Privacy](#privacy)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Adding a Conversion Format](#adding-a-conversion-format)
- [Deployment](#deployment)
- [Roadmap](#roadmap)

---

## Screenshots

<table>
  <tr>
    <td width="50%"><a href="https://ihatewebp.com/convert/png/"><img src="docs/screenshots/convert.png" alt="Converting an image to PNG"></a><br><b>Convert</b>: drop in any image (or a whole batch) and save it as PNG, JPEG, WebP or AVIF.</td>
    <td width="50%"><a href="https://ihatewebp.com/compress/"><img src="docs/screenshots/compress.png" alt="Compressing an image with format and resolution options"></a><br><b>Compress</b>: choose an output format and resolution, and watch the new file size update live.</td>
  </tr>
  <tr>
    <td width="50%"><a href="https://ihatewebp.com/letterbox/?w=1&h=1"><img src="docs/screenshots/letterbox.png" alt="Letterboxing an image to a 1:1 ratio"></a><br><b>Letterbox</b>: pad an image to any aspect ratio with black, white, transparent or custom-colored bars.</td>
    <td width="50%"><a href="https://ihatewebp.com/flip/"><img src="docs/screenshots/flip.png" alt="Flipping an image"></a><br><b>Flip</b>: mirror an image horizontally or vertically.</td>
  </tr>
  <tr>
    <td width="50%"><a href="https://ihatewebp.com/password-generators/"><img src="docs/screenshots/password-generator.png" alt="Passphrase generator with separator, word count and capitalization options"></a><br><b>Password Generator</b>: passphrases, passcodes and PINs from <code>crypto.getRandomValues</code>.</td>
    <td width="50%"></td>
  </tr>
</table>

---

## Features

### Convert Images

| Route                                                   | Description                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| [`/convert/png/`](https://ihatewebp.com/convert/png/)   | Convert any browser-readable image to PNG                           |
| [`/convert/jpeg/`](https://ihatewebp.com/convert/jpeg/) | Convert to JPEG (`/convert/jpg/` and `/convert/jpe/` redirect here) |
| [`/convert/webp/`](https://ihatewebp.com/convert/webp/) | Convert to WebP 😭                                                  |
| [`/convert/avif/`](https://ihatewebp.com/convert/avif/) | Convert to AVIF (depends on the browser's encoder support)          |

All converters support **bulk conversion**: select many files at once and get a progress bar while they convert. You can download each file on its own or as a single **ZIP archive** (built with [`@zip.js/zip.js`](https://gildas-lormeau.github.io/zip.js/)). The app remembers which download mode you prefer.

### Edit Images

| Tool                     | Route                    | What it does                                                                                                                 |
| ------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **Flip**                 | `/flip/`                 | Mirror an image horizontally or vertically                                                                                   |
| **Rotate**               | `/rotate/`               | Rotate in 90° steps                                                                                                          |
| **Letterbox**            | `/letterbox/`            | Pad an image to any aspect ratio with a background color. Accepts `?w=` and `?h=` query params (e.g. `/letterbox/?w=16&h=9`) |
| **Square Image Gen**     | `/letterbox/?w=1&h=1`    | The letterbox tool preset to 1:1                                                                           |
| **Replace Transparency** | `/replace-transparency/` | Flatten transparent areas onto a solid background color and export as JPEG                                |
| **Rasterize SVG**        | `/rasterize/`            | Render an `.svg` to a PNG at the resolution you choose                                                     |
| **Compress**             | `/compress/`             | Downscale and re-encode an image (PNG / JPEG / WebP) with a live file-size readout                         |
| **Add Caption**          | `/caption/`              | Add a caption under the photo in a Polaroid-style frame, or as a bar over its bottom edge                  |
| **Image Rounder**        | `/round/`                | Round the corners, or crop to a squircle or circle. Outputs a PNG with transparent corners                  |
| **Crop**                 | `/crop/`                 | Free-form crop or fixed ratios (1:1, 16:9, 4:3, 9:16)                                                      |
| **Resize**               | `/resize/`               | Set width and height in pixels or percent                                                                  |
| **Batch Resize**         | `/batch-resize/`         | Resize many images and download them as a ZIP                                                              |
| **Adjustments**          | `/adjust/`               | Brightness, contrast, and saturation                                                                       |
| **Filters**              | `/filters/`              | Grayscale, sepia, blur, and sharpen                                                                        |
| **Annotate**             | `/annotate/`             | Draw text, arrows, and boxes                                                                               |
| **Screenshot Framer**    | `/screenshot-frame/`     | Place a screenshot on a background with padding, rounded corners, and a shadow                             |
| **Compression Compare**  | `/compress-compare/`     | Show one image at several JPEG qualities with file sizes                                                   |
| **Color Palette**        | `/palette/`              | List the main colors in an image                                                                           |
| **ASCII Art**            | `/ascii/`                | Turn an image into monospace ASCII art                                                                     |
| **Error Level Analysis** | `/ela/`                  | Highlight regions that recompress differently                                                              |
| **BMP / TIFF / TGA**     | `/export-formats/`       | Export formats browsers cannot encode natively                                                             |

### GIFs

| Tool                   | Route              | What it does                                                                 |
| ---------------------- | ------------------ | ---------------------------------------------------------------------------- |
| **Video to GIF**       | `/video-to-gif/`   | Sample frames from a video and save them as an animated GIF                  |
| **GIF Frame Extractor**| `/gif-frames/`     | Save every frame as a PNG inside a ZIP archive                               |
| **GIF Cropper**        | `/gif-crop/`       | Crop every frame of a GIF to the same rectangle                              |
| **GIF Optimizer**      | `/gif-optimize/`   | Shrink a GIF by lowering colors, scale, and frame rate                       |

### Video

| Tool                        | Route                 | What it does                                                                                          |
| --------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------- |
| **Video Compressor**        | `/video-compress/`    | Lower resolution/bitrate, or target a file size with Discord/WhatsApp/etc. presets. Prefers MP4 when the browser can record it. Runs in real time. |
| **Video Trimmer**           | `/video-trim/`        | Keep only part of a video                                                                             |
| **Video Cropper**           | `/video-crop/`        | Crop the video frame                                                                                  |
| **Thumbnail Grabber**       | `/video-thumbnail/`   | Save a frame as PNG or JPEG                                                                           |
| **Format Converter**        | `/video-convert/`     | Convert browser-playable video (MOV, MKV, …) to MP4 or WebM                                           |

### Misc.

| Tool                     | Route                    | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Password Generator**   | `/password-generators/`  | Three modes: **Passphrase** (random words from a curated list, where an entry such as `ab initio` counts as two words, and **Lock Words** keeps chosen words when you regenerate; with capitalization, separator and punctuation options and an entropy estimate), **Passcode** (random characters from configurable sets, with rejection sampling to avoid modulo bias) and **PIN** (4–10 digits). All randomness comes from `crypto.getRandomValues`. |
| **Dice Roller**          | `/dice/`                 | Roll up to 20 dice with d4, d6, d8, d10, d12, d20 or d100, with a total. Uses `crypto.getRandomValues`.                                                                                                                                                                                                                                                                                                                                                 |
| **Website Icon Maker**   | `/favicon/`              | Turn one image into a favicon pack: `favicon.ico`, PNG icons for browsers, Apple and Android, and a web manifest                                                                                                                                                                                                                                                                                                                                        |
| **Metadata Viewer**      | `/metadata/`             | Show the camera, dates, software and any GPS location stored in a JPEG or PNG, read straight from the file bytes                                                                                                                                                                                                                                                                                                                                        |
| **Remove Metadata**      | `/strip-metadata/`       | Remove EXIF, GPS, dates and text from a JPEG or PNG. The pixels are copied unchanged, with no re-encoding                                                                                                                                                                                                                                                                                                                                               |
| **Reverse Image Search** | `/reverse-image-search/` | Paste a public image URL and open Google, Bing, Yandex, TinEye, Baidu, KarmaDecay, RepostSleuth, iqdb, SauceNAO, ascii2d, trace.moe, PicTriev, and Alamy                                                                                                                                                                                                                                                                                                |
| **File Type Detector**   | `/file-type/`            | Name a file's real type from its first bytes (magic numbers), not its extension                                                                                                                                                                                                                                                                                                                                                                         |

### Audio

| Tool              | Route             | What it does                                                                                   |
| ----------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| **Audio Editor**  | `/audio/`         | Waveform viewer with trim, volume, and fade in / fade out. Export is WAV.                      |
| **Extract Audio** | `/audio-extract/` | Pull the audio track out of a video (or audio file the browser can decode) and save it as WAV. |

### Design

| Tool                    | Route                       | What it does                                                              |
| ----------------------- | --------------------------- | ------------------------------------------------------------------------- |
| **Color Converter**     | `/color-converter/`         | Convert between HEX, RGB, HSL, and OKLCH                                  |
| **Gradient Generator**  | `/gradient-generator/`      | Build a CSS linear or radial gradient from color stops                    |
| **Shadow Generator**    | `/shadow-generator/`        | Tune a CSS `box-shadow` and copy the rule                                 |
| **Border Radius**       | `/border-radius-generator/` | Generate linked or per-corner `border-radius` CSS                         |
| **Contrast Checker**    | `/contrast-checker/`        | Check foreground/background contrast against WCAG 2 AA and AAA            |
| **Palette Generator**   | `/palette-generator/`       | Build a color scheme from one color (complementary, analogous, and more)  |

### Data

| Tool              | Route            | What it does                                                         |
| ----------------- | ---------------- | -------------------------------------------------------------------- |
| **CSV Viewer**    | `/csv-viewer/`   | Sort columns, clean empty rows, and chart numeric values from a CSV  |
| **JSON Viewer**   | `/json-viewer/`  | Browse a JSON file or pasted JSON as an expandable tree              |

### Utilities

| Tool                     | Route                  | What it does                                                              |
| ------------------------ | ---------------------- | ------------------------------------------------------------------------- |
| **Calculator**           | `/calculator/`         | Basic arithmetic with parentheses, percent, and exponents                 |
| **Unit Converter**       | `/unit-converter/`     | Convert length, mass, temperature, volume, speed, and digital storage     |
| **Compound Interest**    | `/compound-interest/`  | Project growth from principal, rate, compounding, and optional deposits   |

### General Utilities

| Tool              | Route     | What it does                                                       |
| ----------------- | --------- | ------------------------------------------------------------------ |
| **File Zipper**   | `/zip/`   | Bundle any files into one ZIP archive. Files stay in your browser. |
| **File Unzipper** | `/unzip/` | Open a ZIP archive, then save any file inside it or all of them.   |

### QR codes

| Tool               | Route             | What it does                                              |
| ------------------ | ----------------- | --------------------------------------------------------- |
| **QR Generator**   | `/qr-generator/`  | Encode text as a PNG or SVG QR code                       |
| **QR Reader**      | `/qr-reader/`     | Decode a QR code from an image                            |

### Security

| Tool                   | Route              | What it does                                                         |
| ---------------------- | ------------------ | -------------------------------------------------------------------- |
| **Secret Key**         | `/secret-key/`     | Generate a 256-bit key in hex, Base64, and Base64URL                 |
| **Text Redactor**      | `/text-redactor/`  | Hide emails, phones, and card numbers in pasted text                 |
| **JWT Inspector**      | `/jwt-inspector/`  | Decode a JWT and show claims and expiry (no signature verification)  |

### Developer

| Tool                | Route                 | What it does                                              |
| ------------------- | --------------------- | --------------------------------------------------------- |
| **Regex Tester**    | `/regex-tester/`      | Test a regular expression against text                    |
| **Diff Checker**    | `/diff-checker/`      | Compare two texts line by line                            |
| **Hash Generator**  | `/hash-generator/`    | SHA-1 / SHA-256 / SHA-512 hashes and HMAC                 |
| **UUID Generator**  | `/uuid-generator/`    | UUID v4 and v7                                            |
| **Nano ID**         | `/nanoid-generator/`  | Compact Nano IDs                                          |
| **Base64**          | `/base64/`            | Encode or decode Base64                                   |
| **URL Encoder**     | `/url-encoder/`       | Percent-encode or decode URL text                         |
| **HTML Entities**   | `/html-entities/`     | Escape or unescape HTML entities                          |
| **JSON Formatter**  | `/json-formatter/`    | Pretty-print or minify JSON                               |
| **YAML Formatter**  | `/yaml-formatter/`    | Format YAML or convert YAML to JSON                       |
| **SQL Formatter**   | `/sql-formatter/`     | Pretty-print SQL                                          |

### Text

| Tool                         | Route                 | What it does                                           |
| ---------------------------- | --------------------- | ------------------------------------------------------ |
| **Markdown Editor**          | `/markdown-editor/`   | Edit Markdown with a live preview                      |
| **Text Cleaner**             | `/text-cleaner/`      | Collapse spaces, drop empties/duplicates, sort lines   |
| **Word Counter**             | `/word-counter/`      | Count words, characters, lines, and sentences          |
| **Extract URLs & Emails**    | `/extract-contacts/`  | Pull unique URLs and emails from text                  |

### Quality-of-Life

- **Drop anything** on the home page: detect the file type and open the matching tool, or ask which tool when several fit
- **Drag & drop** or **paste from clipboard** (Ctrl/Cmd+V) into any file selector
- Image previews in the file selector
- Light/dark mode via [`mode-watcher`](https://github.com/svecosystem/mode-watcher)
- **Offline support:** a service worker caches every page and asset on the first visit, so the app keeps working without a connection. In Chromium-based browsers an **Install App** link in the footer adds it to your desktop or home screen.
- **Copy to clipboard:** a Copy Image button on every result, plus an optional setting to copy each new result automatically
- Prerendered tool pages with SEO-friendly URLs; first-party public analytics via small serverless routes

---

## Privacy

**Your files never leave your device.** Every tool runs on the HTML `<canvas>` API (plus `FileReader`, `Blob` and Web Crypto) inside your browser. The site has no backend, so it has nowhere to upload to.

---

## Tech Stack

- **Framework:** [SvelteKit](https://svelte.dev/docs/kit) + [Svelte 5](https://svelte.dev/) (runes)
- **Adapter:** [`@sveltejs/adapter-static`](https://svelte.dev/docs/kit/adapter-static) (prerendered `build/`); first-party analytics APIs are Vercel `/api` serverless functions
- **Build tool:** [Vite](https://vite.dev/)
- **Language:** TypeScript
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite`
- **UI components:** [shadcn-svelte](https://shadcn-svelte.com/) on top of [Bits UI](https://bits-ui.com/)
- **Icons:** [Lucide](https://lucide.dev/) and [unplugin-icons](https://github.com/unplugin/unplugin-icons) (Iconify)
- **Fonts:** Inter, Manrope and JetBrains Mono via Fontsource
- **ZIP archives:** [`@zip.js/zip.js`](https://github.com/gildas-lormeau/zip.js)
- **Package manager:** [pnpm](https://pnpm.io/)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS release)
- [pnpm](https://pnpm.io/installation). The version is pinned in `package.json` under `packageManager`, so running `corepack enable` picks it up automatically.

### Install & Run

```sh
git clone https://github.com/claytonkruse/toolbox.git ihatewebp
cd ihatewebp
pnpm install
pnpm dev
```

The dev server starts at <http://localhost:5173>. Add `-- --open` to open it in your browser automatically.

---

## Scripts

| Command            | Description                                          |
| ------------------ | ---------------------------------------------------- |
| `pnpm dev`         | Start the Vite dev server with HMR                   |
| `pnpm build`       | Prerender the whole site to static files in `build/` |
| `pnpm preview`     | Serve the production build locally                   |
| `pnpm check`       | Type-check the project with `svelte-check`           |
| `pnpm check:watch` | Type-check in watch mode                             |
| `pnpm format`      | Format everything with Prettier                      |
| `pnpm lint`        | Check formatting with Prettier and lint with ESLint  |
| `pnpm test`        | Run Vitest unit tests for pure helpers               |

Use `pnpm check`, `pnpm lint`, and `pnpm test` before committing.

---

## Project Structure

```
.
├── src/
│   ├── app.html                  # HTML shell
│   ├── app.css                   # Tailwind + theme tokens
│   ├── service-worker.js         # Offline caching of build + static assets
│   ├── lib/
│   │   ├── imageUtils.ts         # Canvas helpers as the static ImageUtils class: load, flip, rotate, scale, flatten, save
│   │   ├── icons.ts              # Shared icon exports
│   │   ├── utils.ts              # `cn()` class-merging helper (shadcn)
│   │   └── components/
│   │       ├── FileSelector.svelte       # Click / drag-drop / paste file input with previews
│   │       ├── ImagePreview.svelte
│   │       ├── ResolutionSelector.svelte
│   │       ├── SaveButton.svelte
│   │       ├── Footer.svelte
│   │       └── ui/                       # shadcn-svelte generated components
│   └── routes/
│       ├── +layout.svelte / +layout.ts   # Global layout; prerender + trailing slashes
│       ├── +page.svelte                  # Home page / tool index
│       ├── about/                        # FAQ
│       ├── convert/
│       │   ├── formats.ts                # Supported output formats + aliases
│       │   └── [format]/                 # Dynamic, prerendered converter pages
│       ├── compress/
│       ├── flip/
│       ├── rotate/
│       ├── letterbox/
│       ├── rasterize/
│       ├── replace-transparency/
│       ├── password-generators/          # Passphrase, Passcode & PIN generators + words.txt
│       ├── zip/                          # ZIP archive creation (zip.js)
│       └── unzip/                        # ZIP archive extraction
├── static/                       # Favicons & web manifest
├── components.json               # shadcn-svelte config
├── svelte.config.js
└── vite.config.ts
```

---

## How It Works

Every image tool follows the same pattern, built on the helpers in [`src/lib/imageUtils.ts`](src/lib/imageUtils.ts):

1. **Read** the selected `File` into a data URL with `FileReader`.
2. **Decode** it into an `HTMLImageElement`.
3. **Draw** it onto an off-screen `<canvas>`, applying the transform (flip, rotate, scale, background fill, etc.).
4. **Encode** the result with `canvas.toDataURL('image/<format>')`.
5. **Save** it by clicking a temporary `<a download>` element.

Because encoding goes through `canvas.toDataURL`, the output formats available depend on the browser. Every browser supports PNG and JPEG. WebP and AVIF encoding vary by browser, and a browser that can't encode the requested format falls back to PNG.

The whole site is prerendered (`export const prerender = true`) with trailing slashes. The `/convert/[format]/` pages are generated from `formats.ts` through an `entries()` generator, and alias routes such as `/convert/jpg/` issue a `301` redirect to their canonical page.

---

## Adding a Conversion Format

1. Add an entry to [`src/routes/convert/formats.ts`](src/routes/convert/formats.ts):

   ```ts
   {
   	name: 'GIF',           // display name; lowercased for the URL and MIME type
   	aliases: ['GIFF'],     // optional; these redirect to the canonical route
   	ext: 'gif'             // optional; file extension (defaults to name.toLowerCase())
   }
   ```

2. Optionally add a button for it on the home page (`src/routes/+page.svelte`).

The route is prerendered automatically at build time.

---

## Deployment

`pnpm build` writes a static site to `build/` (works with the existing Vercel Output Directory). First-party analytics live in top-level [`api/analytics/`](api/analytics/) as Vercel serverless functions that proxy to a durable HTTPS counter store.

```sh
pnpm build
pnpm preview   # sanity-check the static build locally
pnpm dev       # also mounts /api/analytics/* via Vite middleware
```

For durable public counters, set `ANALYTICS_UPSTASH_REDIS_REST_URL=https://vps.clayk.cc/ihatewebp-analytics` and `ANALYTICS_UPSTASH_REDIS_REST_TOKEN` (from the VPS `.env`) in the Vercel project — see [`docs/analytics-store.md`](docs/analytics-store.md). Without a durable backend, counters work in-memory during local `vite dev` only.

---

## Roadmap

Each unchecked line is one tool or one change. File processing runs in the browser (nothing is uploaded). First-party public analytics counters use small serverless routes plus optional Redis for durable aggregates. Items marked _(needs a model)_ depend on a machine-learning model that runs in the browser, and may turn out not to be feasible.

### Done

- [x] Convert images to PNG, JPEG, WebP and AVIF, in bulk, with a ZIP download option and progress bars
- [x] Paste images from the clipboard into any file selector
- [x] Rotate (90° steps), flip, and letterbox images
- [x] Replace transparency with a solid background color
- [x] Rasterize SVGs to PNG
- [x] Image compressor
- [x] Image caption adder (Polaroid and bar styles)
- [x] Image rounder (rounded corners, squircle, circle)
- [x] Copy result images to the clipboard, with optional auto-copy
- [x] Website icon maker (favicon pack)
- [x] Image metadata viewer and remover
- [x] Video compressor
- [x] File zipper and unzipper
- [x] Password, passphrase and PIN generator
- [x] Dice roller
- [x] Offline use: every page is cached, and the app can be installed
- [x] Code: file selector only renders a preview when the `preview` prop is set
- [x] Code: `imageUtils` rewritten as the `ImageUtils` class

### Images

- [x] Cropper: free-form crop and fixed aspect ratios
- [x] Resizer: set width and height in pixels or percent (the compressor only sets height)
- [x] Batch resizer: resize many images at once and download them as a ZIP
- [x] Adjustments: brightness, contrast, and saturation
- [x] Filters: grayscale, sepia, blur, and sharpen
- [x] Annotate: draw text, arrows, and boxes on an image
- [x] Screenshot framer: place a screenshot on a background with padding, rounded corners, and a shadow
- [x] Compression comparison: show one image at several quality levels side by side, with file sizes
- [x] Color palette extractor: list the main colors in an image
- [x] Squircle shape as an option in the SVG rasterizer
- [x] More output formats: BMP, TIFF, and TGA (browsers cannot encode these, so each needs its own encoder)
- [x] ASCII art from an image
- [x] Error level analysis: re-save a JPEG at a known quality and highlight the areas that change differently, which shows likely edits
- [ ] Upscaler _(needs a model)_ — deferred: would require shipping a large in-browser ML model
- [ ] OCR, copying text out of an image _(needs a model)_ — deferred: would require shipping a large in-browser ML model
- [ ] Font identifier _(needs a model and a font database)_ — deferred: needs both a model and a font database

### Reverse image search

- [x] Reverse image search page: paste an image URL and get one link per engine: Google, Bing, Yandex, TinEye, Baidu, KarmaDecay (Reddit), RepostSleuth (Reddit), iqdb, SauceNAO, ascii2d, trace.moe (anime), PicTriev (faces), and Alamy (stock). TinEye and Google also list larger copies of the same image. A local file cannot be passed to an engine by link, so the page should tell the member to upload it on the engine's own site.

### GIFs

- [x] Video to GIF
- [x] GIF frame extractor: save every frame as a PNG
- [x] GIF cropper
- [x] GIF optimizer: reduce the file size

### Video

- [x] Target file size: enter a size in MB, and the bitrate is calculated from the video's length
- [x] Platform presets that set the target size: Discord, Telegram, WhatsApp, Gmail, Instagram, TikTok, YouTube, Facebook, X, LinkedIn, Slack, and Reddit (check each platform's current limit when building this)
- [x] MP4 output wherever the browser can record MP4, because several platforms reject WebM
- [x] Trimmer: keep only part of a video
- [x] Cropper: crop the video frame
- [x] Thumbnail grabber: save a frame as an image
- [x] Format converter: MOV, MKV, and other formats the browser can play, to MP4 or WebM

### Audio

- [x] Trimmer
- [x] Volume changer
- [x] Fade in and fade out
- [x] Waveform viewer
- [x] Extract the audio track from a video

### Files

- [x] "Drop anything" box on the home page: detect the dropped file's type and open the matching tool, or ask which tool when several fit
- [x] File type detector: name a file's real type from its first bytes, not its extension

### PDF

These need a PDF library, such as pdf-lib or pdf.js.

- [x] Merge PDFs
- [x] Split a PDF
- [x] Compress a PDF
- [x] Sign a PDF
- [x] Add a watermark
- [x] Password-protect a PDF
- [x] PDF to images
- [x] PDF to text

### QR codes

- [x] QR code generator (PNG and SVG)
- [x] QR code reader

### Security

- [x] Secret key generator: 256-bit keys in hex, Base64, and Base64URL
- [x] Text redactor: hide emails, phone numbers, and card numbers in pasted text
- [x] JWT inspector: decode a token and show its claims and expiry

### Developer

- [x] Regex tester
- [x] Diff checker
- [x] Hash generator (SHA-1, SHA-256, SHA-512, and HMAC)
- [x] UUID generator (v4 and v7)
- [x] Nano ID generator
- [x] Base64 encoder and decoder
- [x] URL encoder and decoder
- [x] HTML entity encoder and decoder
- [x] JSON formatter
- [x] YAML formatter and YAML-to-JSON converter
- [x] SQL formatter

### Text

- [x] Markdown editor with live preview
- [x] Text cleaner: remove extra spaces and empty lines, remove duplicate lines, sort lines
- [x] Word and character counter
- [x] Extract URLs and email addresses from text

### Design

- [x] Color converter: HEX, RGB, HSL, and OKLCH
- [x] Gradient generator
- [x] CSS shadow generator
- [x] Border radius generator
- [x] Contrast checker (WCAG 2)
- [x] Palette generator: build a color scheme from one color

### Data

- [x] CSV viewer: sort, clean, and chart a CSV file
- [x] JSON viewer: browse a JSON file as a tree

### Business

- [x] Invoice generator (PDF)
- [x] Receipt generator (PDF)
- [x] Expense report

### Utilities

- [x] Calculator
- [x] Unit converter
- [x] Compound interest calculator

---

Made by [Clayton Kruse](https://claytonkruse.com/).
