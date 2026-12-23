# axysar.github.io

GitHub Pages site for Akshay Sarode.

Live URL:
- https://axysar.github.io/

This repository is a **static GitHub Pages user site**. The root page is an index of the web apps hosted here, with one link to the main website, [akshaysarode.io](https://akshaysarode.io), for Akshay's profile and companies. Under that root, separate folders hold public pages and web builds for several small projects: browser tools, landing pages, privacy and support pages, and compiled Flutter web apps.

The repository has no build step, package manifest or CI workflow. Every file is served exactly as committed.

---

## Contents

- [What is published here](#what-is-published-here)
- [Status](#status)
- [How it is served](#how-it-is-served)
- [Directory map](#directory-map)
- [Projects in detail](#projects-in-detail)
  - [Root app index](#root-app-index)
  - [MidiStudio](#midistudio--midistudio)
  - [unedit](#unedit--unedit)
  - [SitarGuru](#sitarguru--sitarguru)
  - [TablaGuru](#tablaguru--tablaguru)
  - [Candor privacy policy](#candor-privacy-policy--candorprivacy)
  - [Ujex CLI preview](#ujex-cli-preview--ujex-cli)
- [SEO and crawler configuration](#seo-and-crawler-configuration)
- [Tech stack](#tech-stack)
- [External services referenced](#external-services-referenced)
- [Data and storage](#data-and-storage)
- [Working on the site](#working-on-the-site)
- [Conventions](#conventions)
- [Known gaps and risks](#known-gaps-and-risks)
- [Licenses](#licenses)

---

## What is published here

| Path | What it is | Type |
|---|---|---|
| `/` | "Web apps by Akshay Sarode": practise buttons for SitarGuru and TablaGuru, one card per app (with a phone shot and fact badges), then guides and policies, a link to akshaysarode.io, and contact links | Hand-written HTML/CSS |
| `/midistudio/` | **MidiStudio**: a local-first browser MIDI studio for checking ports, note labels and raw bytes | Hand-written HTML/CSS/JS |
| `/midistudio/middle-c/` | Guide: "Why middle C shows up as C3 or C4" | Static article |
| `/unedit/` | **unedit**: landing page and download for a local tool that turns JSON into 9:16 MP4 reels (v1.2.0, early release) | Static page + release zip |
| `/unedit/studio.html` | unedit's single-file "reel studio" design preview | Self-contained HTML |
| `/sitarguru/` | **SitarGuru**: a Flutter web build of an offline-first riyaz (practice) studio for Hindustani music | Compiled Flutter web |
| `/sitarguru/marketing/` | SitarGuru landing page | Static page |
| `/tablaguru/` | **TablaGuru**: a Flutter web build of a tabla practice studio | Compiled Flutter web |
| `/tablaguru/marketing/` | TablaGuru landing page | Static page |
| `/candor/privacy/` | Privacy policy for the Candor Chrome extension (v0.1.0) | Static page |
| `/ujex-cli/preview.png` | Preview image for Ujex CLI (an image only) | Image asset |

## Status

- **Maturity:** a personal site that grows by publishing. Git history runs from February 2026 (first profile page) through December 2026, with the newest commits adding the SitarGuru and TablaGuru builds.
- **Per project**, as each page labels itself:
  - unedit: `v1.2.0 · early release · MIT`
  - SitarGuru and TablaGuru: `version.json` reports `1.0.0`, build `1`
  - Candor: the privacy policy covers "Candor 0.1.0 Chrome extension and its local companion server"
  - MidiStudio: published as a demo (commit message `feat: publish MidiStudio demo`), with no version number
- **No source code for the compiled apps:** SitarGuru and TablaGuru appear only as build output. Their Dart/Flutter source lives elsewhere. The commit history says they are published from a repository called "riyaz", which shares an audio package named `surlaya_audio` ("SurLaya"). That repository is not part of this one.

## How it is served

- This is a GitHub Pages **user site** (the repository name is `<user>.github.io`), so the default branch is served at `https://axysar.github.io/`.
- There is **no `CNAME` file**. This repository is therefore served at the `github.io` address, and every canonical URL, Open Graph URL and sitemap URL in the repo uses `https://axysar.github.io/...`. The main domain `akshaysarode.io` is only *linked* from the pages (navigation, JSON-LD `sameAs`, contact links). Whether that domain is hosted from somewhere else is not something this repo shows.
- **No `.nojekyll` file and no `.github/workflows/`**. GitHub Pages' default publishing applies (uncertain whether Jekyll processing is on in the Pages settings; none of the files use Jekyll features).
- `sitarguru/_headers` holds HTTP security headers (CSP, HSTS, `X-Frame-Options`, `Permissions-Policy` with `microphone=(self)`, and others) in the `_headers` format used by Netlify and Cloudflare Pages. **GitHub Pages does not read this file**, so these headers are not applied when the site is served from here.

## Directory map

```
axysar.github.io/
├── index.html                  # Root app index (inline CSS, JSON-LD CollectionPage)
├── robots.txt                  # Crawler policy (search and AI-training bots allowed)
├── sitemap.xml                 # Sitemap for every hosted page, with lastmod
├── llms.txt                    # Plain list of the hosted apps for AI assistants
├── _tests/site.test.mjs        # Checks for the hand-written pages (node --test; not published)
├── assets/
│   ├── apps/*.webp             # 390 × 844 first-screen shots of each app for the front page cards (each under 40 KB)
│   └── share/*.jpg             # 1200 × 630 share images: home, midistudio, sitarguru (each under 200 KB)
├── googlee6d7a432d6f23fa9.html # Google Search Console verification file
├── e6d7a432d6f23fa9.txt        # IndexNow key file (added with the SEO commit)
├── README.md
│
├── midistudio/                 # MidiStudio: browser MIDI studio
│   ├── index.html              # App shell: Overview, Routing, Composer, Dashboard, Timeline views
│   ├── app.js                  # ~2.9k lines, all app logic (Web MIDI via WebMidi.js)
│   ├── styles.css              # ~1.9k lines
│   ├── fonts/, vendor/         # Outfit, IBM Plex Mono and WebMidi.js, each with its licence
│   ├── favicon.svg
│   ├── LICENSE                 # MIT
│   └── middle-c/index.html     # Middle C / MIDI note 60 explainer
│
├── unedit/                     # unedit: JSON → 9:16 MP4 reel tool
│   ├── index.html              # Landing page (setup, pipeline, designs, FAQ)
│   ├── studio.html             # ~540 KB single-file reel studio (fonts inlined)
│   ├── unedit-1.2.0.zip        # Downloadable release
│   ├── unedit-1.2.0.sha256     # SHA-256 checksum of the zip
│   ├── launch/                 # demo.mp4, demo-poster.jpg, demo-frame.jpg
│   ├── licenses/               # JetBrains Mono and Manrope OFL texts
│   └── LICENSE                 # MIT
│
├── sitarguru/                  # SitarGuru Flutter web build (~54 MB)
│   ├── index.html, flutter.js, flutter_bootstrap.js, flutter_service_worker.js, main.dart.js
│   ├── sw.js                   # Hand-written offline worker (its cache is named after the source commit)
│   ├── manifest.json           # PWA manifest
│   ├── version.json            # app_name sitar_guru, 1.0.0+1
│   ├── _headers                # Security headers (not used by GitHub Pages)
│   ├── privacy.html, support.html
│   ├── marketing/index.html    # Landing page
│   ├── icons/                  # PWA icons (192/512, maskable)
│   ├── canvaskit/              # Bundled CanvasKit (incl. chromium/ and webparagraph/ variants)
│   └── assets/
│       ├── assets/audio/tanpura/      # 24 WAVs: 12 tonics × {ma, pa} tunings
│       ├── assets/data/               # achievements, alankars, lessons, ragas, taals (.json)
│       ├── assets/fonts/              # Inter, JetBrains Mono, Playfair Display, Tiro Devanagari Hindi (+ OFL)
│       ├── assets/images/
│       ├── packages/surlaya_audio/assets/audio/{harmonium,metronome,tabla}/
│       ├── packages/record_web/assets/js/
│       ├── packages/cupertino_icons/assets/
│       ├── shaders/, fonts/, AssetManifest.*, FontManifest.json, NOTICES
│
├── tablaguru/                  # TablaGuru Flutter web build (~52 MB)
│   ├── index.html, flutter.js, flutter_bootstrap.js, flutter_service_worker.js, main.dart.js
│   ├── sw.js                   # Hand-written offline worker, as in sitarguru/
│   ├── marketing/              # Landing page and its share picture (share.jpg, 1200 × 630)
│   ├── tabla_audio.js          # Hand-written Web Audio engine + mic spectrum analyser
│   ├── manifest.json, version.json (tabla_guru, 1.0.0+1)
│   ├── privacy.html, support.html
│   ├── icons/, canvaskit/
│   └── assets/
│       ├── assets/audio/tanpura/      # 24 WAVs: 12 tonics × {ma, pa}
│       ├── assets/data/               # achievements, compositions, lehras, lessons, taals (.json)
│       ├── assets/fonts/              # incl. Cinzel, Cinzel Decorative
│       └── packages/surlaya_audio/…   # Shared harmonium/metronome/tabla samples
│
├── candor/privacy/index.html   # Candor extension privacy policy
└── ujex-cli/preview.png        # Ujex CLI preview image
```

## Projects in detail

### Root app index

`index.html` is one self-contained page: all CSS is inline, the only JavaScript is one line that fills in the year in the footer (plus a JSON-LD data block), and it uses system fonts.

- **Content:** "Web apps by Akshay Sarode". The hero has "Practise sitar" and "Practise tabla" buttons and an "Add to Home Screen" hint. Neither the hero, the two music app cards nor `llms.txt` says the music apps work offline. Since the release of 23 December 2026 they do once opened, and the apps' own pages say so; the front page can follow. Below it, "Apps" (SitarGuru, TablaGuru, MidiStudio, unedit) and then "Guides and policies" (the middle C guide, the Candor privacy policy). Each card uses that page's own title and description, a top accent in the app's own colour, and a whole-card link. App cards also show a phone shot from `assets/apps/` and small fact badges. Every badge repeats a phrase from that app's own pages, and a test checks this.
- **Accessibility:** a "Skip to apps" link is the first focusable element, and an inline SVG favicon avoids the `/favicon.ico` 404.
- **Navigation:** Apps, Contact, and one link to `akshaysarode.io`.
- **SEO markup:** a `<link rel="canonical">`, Open Graph and Twitter Card meta tags (with `assets/share/home.jpg`), a Google site-verification meta tag, and a schema.org `CollectionPage` JSON-LD block. Its `ItemList` follows the card order. The four apps are `SoftwareApplication` items with `applicationCategory`, a description, and `operatingSystem: "Web"` for the browser apps. unedit is a local Node tool, so it gets `softwareRequirements`, `softwareVersion` and `downloadUrl` instead. There are no `offers` or ratings, because no price or rating is stated anywhere. `author` is Akshay Sarode, with `url` akshaysarode.io.
- **Visual design:** a dark gradient background, two animated blurred "bg-shape" blobs (`@keyframes drift`), cards, and responsive breakpoints at 620 px and 420 px. Animations and smooth scrolling stop under `prefers-reduced-motion: reduce`.

### MidiStudio — `/midistudio/`

> "Prove what MIDI is really saying — then control it."

MidiStudio is a local-first browser MIDI studio. It is built for one situation: a MIDI monitor says C3, the DAW says C4, and you need to know which is right.

- **Runtime:** plain JavaScript (`app.js`), with [WebMidi.js](https://webmidijs.org/) **3.1.16** served from `midistudio/vendor/` (Apache 2.0, unchanged from the npm package). Its two fonts, Outfit and IBM Plex Mono (SIL OFL 1.1), are in `midistudio/fonts/`. The page asks no other site for anything. The UI says to use Chromium browsers (Chrome or Edge) for Web MIDI support.
- **Views** (`APP_VIEWS`, keyboard shortcuts `1`–`5`):
  1. **Overview:** connect MIDI and see a "Studio Readiness" checklist and the next step.
  2. **Routing:** the connection hub (output and watched inputs, optional SysEx), compatibility calibration, and the Input Verifier ("Learn Next Note").
  3. **Composer:** the "Message Lab" for building and sending typed messages, with **Send & Release** so Note On messages are not left hanging, plus a raw byte input that takes hex by default and decimal with a `d` prefix.
  4. **Dashboard:** a "Widget Kit" for macro buttons, CC faders and monitor tiles, with a widget inspector, layout JSON copy and import, and reset.
  5. **Timeline:** live incoming and outgoing MIDI traffic, filtered by direction and type (Note On/Off, CC, Program Change, Pitch Bend, aftertouch, SysEx, Clock, transport and more) or by search. It can **Export Filtered** to a TSV file.
- **Compatibility presets** (`COMPATIBILITY_PRESETS`): middle C labelled as C3, C4 or C5 or with a custom octave offset; channels shown as 1–16 or 0–15; bytes shown as hex or decimal.
- **Safety:** a **Panic** button (`P`) and an option to treat a velocity-0 Note On as a Note Off.
- **Phone layout:** below 920 px the sidebar becomes a drawer opened by the Menu button. The sidebar's entry animation is turned off inside that media query, because its `fill-mode: both` would otherwise pin the drawer open over the page (fixed December 2026, and covered by a test).
- **Persistence:** settings and dashboard layout are stored in `localStorage` under the key `midistudio-workstation-v1`. It also migrates the older key `midisim-workstation-v1`. Up to 180 timeline events are kept in memory (`MAX_EVENTS`).
- **Companion article:** `middle-c/index.html` opens with a no-JavaScript "Quick answer" box (pick C3 or C4 to see that it is MIDI note 60 and which MidiStudio Note Labels option to choose). It explains that middle C is MIDI note 60 (`0x3C`), why DAWs label it differently, and how to check this in MidiStudio. It links to the MIDI.org message summary and Apple's documentation.
- **Fonts:** IBM Plex Mono and Outfit, served from `midistudio/fonts/`.

### unedit — `/unedit/`

> "Don't edit. Unedit." Ship scroll-stopping 9:16 reels without opening a video editor. JSON in, MP4 out, offline, MIT.

This folder is the **landing and distribution page** for unedit. The tool's source is packaged inside `unedit-1.2.0.zip`.

- **Pipeline** (as the landing page describes it): a JSON project file picks a design and fills its slots. Headless Chromium (Playwright) plays the reel at 1080×1920, and ffmpeg muxes one loop into an H.264 MP4. Optional outputs are a poster JPG (`--poster`), SRT captions (`--srt`) and the raw WebM take.
- **Designs:** five archetypes: `r1` hook, `r2` stat-jump, `r9` list, `r14` compare, `r15` proof. Brand packs are applied with `--brand`, and A/B variants with `variants[]`.
- **Release zip contents** (24 files): `record.mjs` (the CLI), `smoke.mjs` (render checks), `src/{config,reels,srt}.mjs`, `studio.html`, a `workbench/` (local UI with `server.mjs`), `content/_templates/*.json` with a `schema.json`, the sample `content/kill-the-timeline.json`, `brands/`, `package.json`, `pnpm-lock.yaml`, and licenses.
- **Integrity:** `unedit-1.2.0.sha256` holds the SHA-256 hash of the zip.
- **Demo media:** `launch/demo.mp4` with its poster and frame images, which the page says were recorded with `node record.mjs kill-the-timeline`.
- **`studio.html`** is the self-contained studio. CSS, JS, SVG and subset fonts are inlined so recording works offline. The landing page links to it as "Open preview".

Setup, as **documented on the landing page** (these commands run inside the extracted release, not in this repo):

```sh
# Requirements stated on the page: Node.js >= 22.13, pnpm 11.1.1, ffmpeg
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
node record.mjs doctor
npm run workbench                       # local UI
node record.mjs new my-post hook        # scaffold
node record.mjs preview my-post --watch # preview
node record.mjs my-post                 # → out/my-post.mp4
npm run smoke                           # render checks for all five designs
```

### SitarGuru — `/sitarguru/`

> "Daily riyaz. Real sur." A pocket riyaz studio for Hindustani classical music: live pitch, tanpura, tabla, ragas and lessons. Works offline once opened.

- **Build:** Flutter web output with compile target `dart2js` and the **CanvasKit** renderer, from the Flutter engine revision recorded in `flutter_bootstrap.js`. CanvasKit is bundled locally under `canvaskit/`. `sw.js`, a hand-written service worker, stores the app after the first visit, so it opens offline from then on. Flutter's own `flutter_service_worker.js` is included but does nothing. `manifest.json` makes it an installable PWA (`display: standalone`).
- **Bundled content** (`assets/assets/data/`): `ragas.json`, `taals.json`, `alankars.json`, `lessons.json`, `achievements.json`. The landing page advertises **62 ragas, 12 taals, 50 alankars and 30 lessons**.
- **Audio:** tanpura drones for all 12 tonics in *ma* and *pa* tunings, plus harmonium, metronome and tabla samples from the shared `surlaya_audio` package. Recording uses the `record_web` package.
- **Features** listed on `marketing/index.html`: a live pitch ribbon measured against your Sa (graded perfect < 10¢, close < 25¢, off ≥ 25¢); a clearly labelled demo mode when the microphone is unavailable; "honest minutes", meaning streaks only count sessions of 30 s or more; and an offline studio.
- **Privacy** (`privacy.html`, effective 2026-12-22): no accounts and no cloud sync. Practice data and recordings stay on the device. The microphone is used only for live pitch and recording. There are no ad IDs and no remote analytics SDKs.
- **Support** (`support.html`): a table of common issues, with contact by email.
- **Security headers:** `_headers` (see [How it is served](#how-it-is-served)).

### TablaGuru — `/tablaguru/`

> A pocket riyaz and tabla practice studio for taal, laya, lehra and classical compositions.

- **Build:** Flutter web with `dart2js` and CanvasKit, the same engine revision as SitarGuru. It includes a PWA manifest and its own `sw.js`, as SitarGuru does.
- **`tabla_audio.js`** is hand-written and loaded before the Flutter bootstrap. It is a low-latency polyphonic Web Audio API driver (master gain, sample buffers, tanpura and lehra sources) plus a microphone spectrum analyser that uses `getUserMedia` and an `AnalyserNode`. It backs the web-only "Bol Listener".
- **Bundled content:** `taals.json`, `compositions.json`, `lehras.json`, `lessons.json`, `achievements.json`, tanpura drones for all 12 tonics in *ma* and *pa* tunings, and the shared `surlaya_audio` samples.
- **Features** named in `support.html`: Taal wheel, Drum pads, Layakari, Lehra studio, Lessons and the Bol Listener. Live mic analysis runs only on web. On phone and desktop builds the listener is a tap-driven trainer instead.
- **Privacy** (`privacy.html`, effective 2026-12-23): no account. Progress is stored in the browser, and microphone audio is processed on the device and not uploaded. The page notes that GitHub Pages logs visitor IPs.

### Candor privacy policy — `/candor/privacy/`

This is a single static page, dated December 7, 2026. It is the privacy policy for **Candor 0.1.0**, a Chrome extension with a local companion server that helps draft and review answers for job application forms. The policy says:

- there are no analytics and no developer-run backend;
- the extension talks to a Candor server that the user runs on their own computer;
- that server uses the user's `profile.md` and an optional local answer library;
- model calls go to whichever provider the user configures. Local options named are Ollama and LM Studio; hosted options named are OpenAI and OpenRouter.

The Candor extension and server code are **not** in this repo.

### Ujex CLI preview — `/ujex-cli/`

This folder holds only `preview.png` (added in commit `docs: add Ujex CLI preview`). No page in this repo links to it, and the sitemap does not list it. It appears to be hosted here so other places can embed it (uncertain).

## SEO and crawler configuration

- **`robots.txt`** explicitly **allows** search and user-triggered agents: Googlebot, Bingbot, Applebot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, and `*`. It also allows the training crawlers GPTBot, ClaudeBot and CCBot. It points to the sitemap.
- **`sitemap.xml`** lists `/`, `/midistudio/`, `/midistudio/middle-c/`, `/unedit/`, `/sitarguru/`, `/sitarguru/marketing/`, `/tablaguru/`, `/tablaguru/marketing/`, `/candor/privacy/` and the SitarGuru and TablaGuru `privacy.html` and `support.html` pages. Each has a `lastmod` taken from `git log -1 --format=%cs -- <file>`. Update it when a page changes: a test fails when a `lastmod` is older than the page's last commit.
- **`llms.txt`** lists the same apps and policy pages with each page's own description, and points to akshaysarode.io for the person.
- **Verification and indexing files:** `googlee6d7a432d6f23fa9.html` (Google Search Console) and `e6d7a432d6f23fa9.txt` (an IndexNow key file). Both are public by design.
- Canonical links are set on the root, MidiStudio and its middle C page, unedit, SitarGuru and TablaGuru with their landing and policy pages, and the Candor page. Open Graph tags are set where the page has them. Share images (`og:image`, `summary_large_image`) are set on the root, MidiStudio, the SitarGuru and TablaGuru landing pages and unedit.
- **Not measured yet:** there is no analytics beacon. A Cloudflare Web Analytics site for axysar.github.io is an owner to-do. Once it exists, the beacon goes into the hand-written pages, with a note in each privacy page.

## Tech stack

| Area | Technology |
|---|---|
| Hosting | GitHub Pages (static, no build) |
| Root, MidiStudio, unedit landing, policy pages | Hand-written HTML5, CSS and vanilla JavaScript |
| MIDI | Web MIDI API via **WebMidi.js 3.1.16** (in `midistudio/vendor/`) |
| Audio (TablaGuru web) | Web Audio API, `getUserMedia`, `AnalyserNode` |
| SitarGuru / TablaGuru | **Flutter web** (dart2js, CanvasKit renderer), PWA manifest and service worker; Flutter packages visible in assets: `surlaya_audio`, `record_web`, `cupertino_icons` |
| unedit (in the zip) | Node.js ≥ 22.13, pnpm 11.1.1, Playwright (Chromium), ffmpeg, as stated on the landing page |
| Fonts | System fonts (root); bundled IBM Plex Mono and Outfit (MidiStudio); bundled Inter, JetBrains Mono, Playfair Display, Tiro Devanagari Hindi, Cinzel and Manrope (Flutter apps and unedit, OFL) |

## External services referenced

The pages load or link to these services. There are no API keys, environment variables or backend endpoints in this repo.

- **GitHub Pages:** hosting.
- **Google Fonts** (`fonts.gstatic.com`): only the font fallbacks referenced by the Flutter runtime of the two music apps.
- **Google Search Console** and **IndexNow:** site verification and indexing.
- Outbound links only: akshaysarode.io, LinkedIn, Instagram, X, GitHub, MIDI.org, Apple Developer docs, and the GitHub Privacy Statement.

## Data and storage

No database or server-side storage exists in this repo. All user data stays in the visitor's browser:

- **MidiStudio:** `localStorage` key `midistudio-workstation-v1` (settings and widget layout).
- **SitarGuru / TablaGuru:** browser or on-device local storage for progress, settings and optional recordings, as their privacy pages describe. Static content (ragas, taals, lessons, compositions and so on) ships as JSON in `assets/assets/data/`.

## Working on the site

There is nothing to install or build for the hand-written parts. To preview locally, serve the repository root with any static file server, for example:

```sh
# documentation only — any static server works
python3 -m http.server 8000
# then open http://localhost:8000/
```

Updating each part:

- **Root, MidiStudio, unedit landing, policy pages:** edit the HTML, CSS or JS directly and commit.
- **SitarGuru / TablaGuru:** these are build artifacts. Rebuild both in their source repository with `tools/build_web.sh`, which sets the base paths and writes the file list into `sw.js`. Replace the two folders here with its output, and commit (the history shows commits like "Publish … web release"). Do not hand-edit `main.dart.js`, `flutter_bootstrap.js` or anything under `assets/`.
- **unedit release:** replace `unedit-1.2.0.zip`, regenerate the `.sha256`, and update the download links and version text in `unedit/index.html`.
- **Checks:** `node --test _tests/site.test.mjs` (Node 18 or newer, no packages needed). It runs 31 tests, all passing on 23 December 2026. They check:
  - every same-site `href`/`src` in the hand-written pages resolves to a file (no network);
  - the Flutter base paths;
  - MidiStudio's HTML escaping (widgets, port names, readiness text), the phone menu, and that it loads nothing from another site;
  - unedit's phone width and side margins;
  - no "offline" claim for the music apps until they ship a `sw.js`;
  - the front page: skip link, favicon, card order, badges, app shots and share images;
  - the front page JSON-LD;
  - the middle C answer box;
  - the sitemap (including `lastmod` freshness) and `llms.txt`.
- **Front page pictures:** if an app's first screen changes, re-take its shot in a headless Chrome at 390 × 844 and save it as WebP (about quality 72, under 40 KB) in `assets/apps/`. The share images in `assets/share/` are 1200 × 630 JPEGs under 200 KB.
- **Deploy:** push to the default branch. GitHub Pages publishes automatically. There is no CI.

## Conventions

- Each project lives in its own top-level folder named in lowercase (`midistudio`, `unedit`, `sitarguru`, `tablaguru`, `candor`, `ujex-cli`). URLs end in a folder plus `index.html`, which gives clean paths.
- Pages are self-contained: CSS and JS are inline or sit beside the page, and links are relative inside each folder.
- Policy and support pages are kept small, use system fonts, and carry no tracking.
- Commit messages are mostly Conventional-Commits-style (`feat:`, `docs:`) or "Publish … release".
- Accessibility touches show up throughout: skip links, `aria-label`s, `:focus-visible` styles and `prefers-reduced-motion` handling.

## Known gaps and risks

- **Only builds from `tools/build_web.sh` belong here.** That script in the source repository sets `<base href="/sitarguru/">` and `<base href="/tablaguru/">` and refuses a wrong one. A build made without `--base-href` writes `<base href="/">`, and the apps then fail to load their code at their sub-paths (this happened with the 16 December release). Every page in the two folders comes from the source repository, so a change made here by hand is lost at the next release.
- **`sitarguru/_headers` has no effect on GitHub Pages.** Its CSP and other security headers are not applied here. TablaGuru has no `_headers` file.
- **The repository is large.** The two Flutter builds are about 105 MB of compiled JS, WASM, WAV samples and fonts, and the samples are duplicated between `sitarguru/` and `tablaguru/`. Each release republishes many binary files into git history.
- **MidiStudio's library does not update by itself.** For a new WebMidi.js version, replace the file in `midistudio/vendor/` and its name in `midistudio/index.html`, and compare it with the npm package's checksum.
- **Few automated checks:** `_tests/site.test.mjs` covers the hand-written pages only. Nothing runs it automatically (GitHub Actions stays off on purpose), so run it before every push. There is no HTML validation.
- **Going back needs care.** Visitors keep a stored copy of the two Flutter apps. A build without a `sw.js` would not replace it, so release a corrected build that has one instead of putting an old build back.

## Licenses

- `midistudio/LICENSE`: MIT ("MidiStudio contributors"). WebMidi.js (Apache 2.0) and the two fonts (SIL OFL 1.1) have their licence texts beside them in `midistudio/vendor/` and `midistudio/fonts/`.
- `unedit/LICENSE`: MIT. Font licenses (SIL OFL) are in `unedit/licenses/`.
- SitarGuru and TablaGuru ship third-party notices in `assets/NOTICES`, and OFL texts for their bundled fonts in `assets/assets/fonts/`.
- The root site and the other pages have no repository-wide license file.
