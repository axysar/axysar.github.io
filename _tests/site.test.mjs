// Checks for the hand-written parts of the site. Run from the repo root:
//   node --test _tests/site.test.mjs
// No packages needed. Jekyll skips folders that start with "_", so this file is not published.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(join(root, path), "utf8");

test("Flutter apps load their code from their own folder", () => {
  assert.match(read("sitarguru/index.html"), /<base href="\/sitarguru\/">/);
  assert.match(read("tablaguru/index.html"), /<base href="\/tablaguru\/">/);
});

test("front page has no dead YugmaXR domain or old email address", () => {
  const html = read("index.html");
  assert.doesNotMatch(html, /yugmaxr\.com/);
  assert.doesNotMatch(html, /akshaysarode\.com/);
  assert.match(html, /mailto:hello@akshaysarode\.io/);
});

function loadEscapeHtml() {
  const source = read("midistudio/app.js");
  const match = source.match(/function escapeHtml\(value\) \{[\s\S]*?\n\}/);
  assert.ok(match, "escapeHtml is defined in midistudio/app.js");
  const context = {};
  vm.runInNewContext(`${match[0]}; result = escapeHtml;`, context);
  return context.result;
}

test("MidiStudio escapeHtml turns markup into text", () => {
  const escapeHtml = loadEscapeHtml();
  assert.equal(escapeHtml(`<img src=x onerror="a('b')">&`), "&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;");
  assert.equal(escapeHtml('Lead "A"'), "Lead &quot;A&quot;");
  assert.equal(escapeHtml(64), "64");
});

test("MidiStudio templates do not insert raw widget or port text", () => {
  const lines = read("midistudio/app.js").split("\n");
  const raw = /\$\{(widget\.\w+|portLabel\([^)]*\)|[a-zA-Z]+\.portName|input\.id|output\.id|option\.(value|label))\b[^}]*\}/;
  const offenders = lines
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => /<[a-z/]|="/.test(line) && raw.test(line))
    .filter(({ line }) => !/=== |\? "selected"/.test(line.match(raw)[0]));
  assert.deepEqual(offenders, [], "every widget/port value inside HTML goes through escapeHtml");
});

// Resolve a site path like "/sitarguru/" or "../privacy.html" to a file in the repo.
function fileForPath(path, fromPage = "index.html") {
  const base = new URL(fromPage, "https://axysar.github.io/");
  const url = new URL(path, base);
  let file = decodeURIComponent(url.pathname).replace(/^\//, "");
  if (file === "" || file.endsWith("/")) file += "index.html";
  return file;
}

function internalLinks(page) {
  return [...read(page).matchAll(/href="([^"#:]+)(#[^"]*)?"/g)].map(m => m[1]);
}

test("front page lists every hosted app and each link resolves", () => {
  const html = read("index.html");
  for (const path of ["/midistudio/", "/midistudio/middle-c/", "/unedit/", "/sitarguru/", "/tablaguru/", "/candor/privacy/"]) {
    assert.ok(html.includes(`href="${path}"`), `front page links to ${path}`);
  }
  for (const link of internalLinks("index.html")) {
    assert.ok(existsSync(join(root, fileForPath(link))), `${link} exists`);
  }
  assert.doesNotMatch(html, /Building <strong>YugmaXR/);
  assert.doesNotMatch(html, /\p{Extended_Pictographic}/u, "no emoji read aloud");
});

test("front page stops its animations for reduced motion", () => {
  const html = read("index.html");
  const block = html.match(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n    \}\n/);
  assert.ok(block, "reduced-motion block exists");
  assert.match(block[0], /scroll-behavior: auto/);
  assert.match(block[0], /\.bg-shape[\s\S]*animation: none/);
});

test("SitarGuru landing page fonts and footer links point at real files", () => {
  const page = "sitarguru/marketing/index.html";
  const html = read(page);
  const fonts = [...html.matchAll(/url\("([^"]+\.ttf)"\)/g)].map(m => m[1]);
  assert.equal(fonts.length, 4);
  for (const font of fonts) assert.ok(existsSync(join(root, fileForPath(font, page))), `${font} exists`);
  for (const link of ["../privacy.html", "../support.html"]) {
    assert.ok(html.includes(`href="${link}"`));
    assert.ok(existsSync(join(root, fileForPath(link, page))));
  }
});

test("SitarGuru policy pages do not send readers to a private repository", () => {
  for (const page of ["sitarguru/privacy.html", "sitarguru/support.html"]) {
    assert.doesNotMatch(read(page), /docs\//);
  }
});

test("front page head describes the app index, with valid CollectionPage JSON-LD", () => {
  const html = read("index.html");
  assert.match(html, /<title>Web apps by Akshay Sarode<\/title>/);
  const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(block, "JSON-LD block exists");
  const data = JSON.parse(block[1]);
  assert.equal(data["@type"], "CollectionPage");
  assert.equal(data.author.url, "https://akshaysarode.io/");
  assert.doesNotMatch(html, /ProfilePage/);
});

test("front page JSON-LD describes the four apps as SoftwareApplication, in page order, with no price or rating", () => {
  const html = read("index.html");
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const items = data.mainEntity.itemListElement;
  assert.deepEqual(items.map(i => i.position), items.map((_, n) => n + 1));
  const apps = items.filter(i => i.item).map(i => i.item);
  assert.deepEqual(apps.map(a => a.name), ["SitarGuru", "TablaGuru", "MidiStudio", "unedit"]);
  const cardOrder = [...html.matchAll(/<h3 class="name"><a href="([^"]+)">/g)].map(m => m[1]).slice(0, 4);
  assert.deepEqual(apps.map(a => new URL(a.url).pathname), cardOrder, "same order as the cards");
  for (const app of apps) {
    assert.equal(app["@type"], "SoftwareApplication");
    assert.ok(app.applicationCategory && app.description, `${app.name} has a category and description`);
    assert.ok(existsSync(join(root, fileForPath(new URL(app.url).pathname))), `${app.name} url exists`);
    for (const key of ["offers", "aggregateRating", "review"]) assert.ok(!(key in app), `${app.name} has no ${key}`);
    assert.doesNotMatch(app.description, /offline/i, "no offline promise (see phase 4)");
  }
  for (const name of ["SitarGuru", "TablaGuru", "MidiStudio"]) assert.equal(apps.find(a => a.name === name).operatingSystem, "Web");
  for (const name of ["SitarGuru", "TablaGuru"]) {
    const version = JSON.parse(read(`${name.toLowerCase()}/version.json`)).version;
    assert.equal(apps.find(a => a.name === name).softwareVersion, version, `${name} version matches version.json`);
  }
  const unedit = apps.find(a => a.name === "unedit");
  assert.ok(existsSync(join(root, new URL(unedit.downloadUrl).pathname.slice(1))), "unedit download exists");
  assert.match(read("unedit/index.html"), new RegExp(`unedit-${unedit.softwareVersion.replaceAll(".", "\\.")}\\.zip`));
});

test("hosted pages carry a canonical link and a description", () => {
  for (const page of ["midistudio/index.html", "sitarguru/marketing/index.html", "sitarguru/privacy.html",
    "sitarguru/support.html", "tablaguru/marketing/index.html", "tablaguru/privacy.html", "tablaguru/support.html"]) {
    const html = read(page);
    assert.match(html, /<link rel="canonical" href="https:\/\/axysar\.github\.io\//, `${page} has a canonical`);
    assert.match(html, /<meta name="description" content="[^"]+"/, `${page} has a description`);
  }
  assert.match(read("midistudio/index.html"), /<meta name="twitter:card" content="summary(_large_image)?">/);
});

test("sitemap lists every hosted page with a lastmod, and each one exists", () => {
  const xml = read("sitemap.xml");
  const locs = [...xml.matchAll(/<loc>https:\/\/axysar\.github\.io(\/[^<]*)<\/loc>/g)].map(m => m[1]);
  for (const path of ["/", "/midistudio/", "/midistudio/middle-c/", "/unedit/", "/sitarguru/", "/sitarguru/marketing/", "/tablaguru/", "/tablaguru/marketing/", "/candor/privacy/"]) {
    assert.ok(locs.includes(path), `sitemap has ${path}`);
  }
  for (const path of locs) assert.ok(existsSync(join(root, fileForPath(path))), `${path} exists`);
  assert.equal((xml.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length, locs.length);
});

test("sitemap lastmod is not older than the page's last commit", t => {
  let gitDate;
  try {
    execFileSync("git", ["-C", root, "rev-parse", "--git-dir"], { stdio: "ignore" });
    gitDate = file => execFileSync("git", ["-C", root, "log", "-1", "--format=%cs", "--", file], { encoding: "utf8" }).trim();
  } catch {
    t.skip("git is not available");
    return;
  }
  const xml = read("sitemap.xml");
  for (const [, path, lastmod] of xml.matchAll(/<loc>https:\/\/axysar\.github\.io(\/[^<]*)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
    const committed = gitDate(fileForPath(path));
    if (committed) assert.ok(lastmod >= committed, `${path}: lastmod ${lastmod} is older than its last commit ${committed}`);
  }
});

test("llms.txt links only to pages that exist", () => {
  const text = read("llms.txt");
  const urls = [...text.matchAll(/https:\/\/axysar\.github\.io(\/[^)\s]*)/g)].map(m => m[1]);
  assert.ok(urls.length >= 6);
  for (const path of urls) assert.ok(existsSync(join(root, fileForPath(path))), `${path} exists`);
  assert.match(text, /https:\/\/akshaysarode\.io\//);
});

test("MidiStudio drawer is not pinned open by the entry animation on narrow screens", () => {
  const css = read("midistudio/styles.css");
  const block = css.match(/@media \(max-width: 920px\) \{[\s\S]*?\n  \.app-sidebar \{([\s\S]*?)\n  \}/);
  assert.ok(block, "narrow-screen .app-sidebar rule exists");
  assert.match(block[1], /animation: none;/, "drawer opts out of surface-in below 920px");
  assert.match(block[1], /transform: translateX\(calc\(-100% - 18px\)\)/, "drawer is hidden off-screen");
});

// Every same-site href, src and poster in the hand-written pages maps to a file in the repo.
// Absolute https://axysar.github.io/ links count as same-site. No network.
const handWrittenPages = ["index.html", "midistudio/index.html", "midistudio/middle-c/index.html", "unedit/index.html",
  "unedit/studio.html", "sitarguru/marketing/index.html", "sitarguru/privacy.html", "sitarguru/support.html",
  "tablaguru/marketing/index.html", "tablaguru/privacy.html", "tablaguru/support.html", "candor/privacy/index.html"];

test("hand-written pages have no broken same-site links", () => {
  const missing = [];
  let checked = 0;
  for (const page of handWrittenPages) {
    for (const m of read(page).matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
      const value = m[1];
      if (/^(mailto:|tel:|data:|javascript:|#)/.test(value)) continue;
      const url = new URL(value, new URL(page, "https://axysar.github.io/"));
      if (url.host !== "axysar.github.io") continue;
      checked++;
      if (!existsSync(join(root, fileForPath(url.href)))) missing.push(`${page}: ${value}`);
    }
  }
  assert.deepEqual(missing, []);
  assert.ok(checked >= 40, `checked ${checked} links`);
});

test("unedit fits a phone and its command list is text, not an image", () => {
  const html = read("unedit/index.html");
  assert.match(html, /\.step\{[^}]*min-width:0/, "grid steps may shrink below their code width");
  assert.match(html, /\.step code\{[^}]*max-width:100%/);
  assert.match(html, /\.cli\{[^}]*max-width:100%/);
  assert.match(html, /<pre class="cli[^"]*" role="region" aria-label="Command reference" tabindex="0">/);
  assert.doesNotMatch(html, /role="img" aria-label="CLI reference"/);
});

test("front page has an inline favicon and a skip link as the first focusable element", () => {
  const html = read("index.html");
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml,/);
  const body = html.slice(html.indexOf("<body>"));
  const firstLink = body.match(/<a [^>]*>/)[0];
  assert.match(firstLink, /class="skip" href="#apps"/);
  assert.match(html, /<section id="apps"[^>]*tabindex="-1"/);
});

test("front page puts the four apps before guides, each card clickable and in its app's colour", () => {
  const html = read("index.html");
  const apps = html.slice(html.indexOf('<section id="apps"'), html.indexOf('<section id="guides"'));
  const guides = html.slice(html.indexOf('<section id="guides"'), html.indexOf('<section id="contact"'));
  const titles = section => [...section.matchAll(/<h3 class="name"><a href="([^"]+)">/g)].map(m => m[1]);
  assert.deepEqual(titles(apps), ["/sitarguru/", "/tablaguru/", "/midistudio/", "/unedit/"]);
  assert.deepEqual(titles(guides), ["/midistudio/middle-c/", "/candor/privacy/"]);
  assert.equal((apps.match(/class="card app[^"]*" style="--accent: #[0-9a-f]{6}"/g) || []).length, 4);
  assert.match(html, /\.card\.app \.name a::after \{\s*content: "";\s*position: absolute;/);
  assert.match(html, /\.card\.app \.links \{\s*position: relative;\s*z-index: 1;/);
});

test("middle C guide has a no-JavaScript answer box that uses only C3 and C4 and note 60", () => {
  const html = read("midistudio/middle-c/index.html");
  const box = html.match(/<section class="answer"[\s\S]*?<\/section>/);
  assert.ok(box, "answer box exists");
  assert.equal((box[0].match(/type="radio"/g) || []).length, 2);
  assert.match(box[0], /Middle C = C3/);
  assert.match(box[0], /Middle C = C4/);
  assert.doesNotMatch(box[0], /<script/);
  for (const n of box[0].matchAll(/MIDI note <strong>(\d+)<\/strong>/g)) assert.equal(n[1], "60");
  // The option names it quotes must exist in MidiStudio itself.
  const app = read("midistudio/index.html");
  assert.match(app, /<option value="c3">Middle C = C3<\/option>/);
  assert.match(app, /<option value="c4">Middle C = C4<\/option>/);
  // Without :has() support both answers stay visible.
  assert.match(html, /@supports selector\(:has\(\*\)\) \{\s*\.answer \.ans \{ display: none; \}/);
});

test("app cards show a small, sized, described screenshot of each app", () => {
  const html = read("index.html");
  const imgs = [...html.matchAll(/<img class="shot" src="(\/assets\/apps\/[a-z]+\.webp)" width="390" height="844" loading="lazy" decoding="async" alt="([^"]{20,})" \/>/g)];
  assert.deepEqual(imgs.map(m => m[1]), ["/assets/apps/sitarguru.webp", "/assets/apps/tablaguru.webp", "/assets/apps/midistudio.webp", "/assets/apps/unedit.webp"]);
  for (const [, src] of imgs) {
    const bytes = readFileSync(join(root, src));
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP", `${src} is WebP`);
    assert.ok(bytes.length < 40 * 1024, `${src} is under 40 KB (${bytes.length})`);
  }
});

test("front page hero leads with practise buttons and makes no offline promise", () => {
  const html = read("index.html");
  const hero = html.slice(html.indexOf('<section class="hero"'), html.indexOf('<section id="apps"'));
  assert.match(hero, /<a class="btn primary big" href="\/sitarguru\/">Practise sitar<\/a>/);
  assert.match(hero, /<a class="btn primary big" href="\/tablaguru\/">Practise tabla<\/a>/);
  assert.match(hero, /need no account/);
  // The shipped Flutter builds have no working service worker yet (phase 2), so no offline claim here.
  assert.doesNotMatch(hero, /offline/i);
});

test("front page badges repeat only what each app's own pages say", () => {
  const html = read("index.html");
  const text = page => read(page).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  // badge -> [page, phrase that page states]
  const sources = {
    sitarguru: { "No account": ["sitarguru/privacy.html", /no accounts/i], "No cloud sync": ["sitarguru/privacy.html", /no cloud sync/i] },
    tablaguru: { "No account": ["tablaguru/support.html", /needs no account/i],
      "Practice data stays on your device": ["tablaguru/support.html", /practice data stays on your device/i] },
    midistudio: { "No account": ["midistudio/index.html", /No account/], "Local-first": ["midistudio/index.html", /Local-first/],
      "Chrome or Edge": ["midistudio/middle-c/index.html", /in Chrome or Edge/] },
    unedit: { "v1.2.0": ["unedit/index.html", /v1\.2\.0/], "MIT": ["unedit/index.html", /\bMIT\b/],
      "Offline": ["unedit/index.html", /offline, on your machine/], "No account": ["unedit/index.html", /no accounts/] },
  };
  for (const [slug, expected] of Object.entries(sources)) {
    const card = html.match(new RegExp(`<a href="/${slug}/">[\\s\\S]*?<ul class="badges"[^>]*>(.*?)</ul>`));
    assert.ok(card, `${slug} has badges`);
    const badges = [...card[1].matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]);
    assert.deepEqual(badges.sort(), Object.keys(expected).sort(), `${slug} badges`);
    for (const [badge, [page, phrase]] of Object.entries(expected)) assert.match(text(page), phrase, `${slug} "${badge}" is stated in ${page}`);
  }
});

test("share images exist at 1200x630 and the pages point at them", () => {
  const pages = { "index.html": "home.jpg", "midistudio/index.html": "midistudio.jpg", "sitarguru/marketing/index.html": "sitarguru.jpg" };
  for (const [page, image] of Object.entries(pages)) {
    const html = read(page);
    const url = `https://axysar.github.io/assets/share/${image}`;
    assert.ok(html.includes(`<meta property="og:image" content="${url}"`), `${page} og:image`);
    assert.ok(html.includes(`<meta name="twitter:image" content="${url}"`), `${page} twitter:image`);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
    assert.match(html, /<meta property="og:image:alt" content="[^"]{20,}"/);
    const bytes = readFileSync(join(root, "assets/share", image));
    assert.equal(bytes.readUInt16BE(0), 0xffd8, `${image} is a JPEG`);
    // Find the SOF0/SOF2 frame header for the pixel size.
    let i = 2;
    while (i < bytes.length && !(bytes[i] === 0xff && (bytes[i + 1] === 0xc0 || bytes[i + 1] === 0xc2))) i += 2 + bytes.readUInt16BE(i + 2);
    assert.equal(bytes.readUInt16BE(i + 5), 630, `${image} height`);
    assert.equal(bytes.readUInt16BE(i + 7), 1200, `${image} width`);
    assert.ok(bytes.length < 200 * 1024, `${image} under 200 KB`);
  }
});

test("MidiStudio readiness and next-step text goes through escapeHtml", () => {
  const source = read("midistudio/app.js");
  // The active output's name is one of these details, and a device can call itself anything.
  for (const [name, value] of [["readiness-title", "step.title"], ["readiness-detail", "step.detail"],
    ["next-step-title", "next.title"], ["next-step-detail", "next.detail"]]) {
    assert.ok(source.includes(`class="${name}">\${escapeHtml(${value})}<`), `${name} is escaped`);
    assert.doesNotMatch(source, new RegExp(`class="${name}">\\$\\{(step|next)\\.`), `${name} is not raw`);
  }
});

test("the music apps are not called offline while they have no working service worker", () => {
  const cards = read("index.html");
  const llms = read("llms.txt").split("\n");
  for (const [slug, name] of [["sitarguru", "SitarGuru"], ["tablaguru", "TablaGuru"]]) {
    if (existsSync(join(root, slug, "sw.js"))) continue;
    const card = cards.match(new RegExp(`<li class="card app[^>]*>(?:(?!</li>\\s*<li class="card)[\\s\\S])*?<a href="/${slug}/">[\\s\\S]*?<img class="shot"[^>]*>`));
    assert.ok(card, `${name} card exists`);
    assert.doesNotMatch(card[0], /offline/i, `${name} card`);
    const line = llms.find(l => l.startsWith(`- [${name}](`));
    assert.ok(line, `${name} is in llms.txt`);
    assert.doesNotMatch(line, /offline/i, `${name} line in llms.txt`);
  }
});

test("unedit hero keeps its side margins and the pipeline can shrink", () => {
  const html = read("unedit/index.html");
  const hero = html.match(/\n\.hero\{([^}]*)\}/)[1];
  assert.doesNotMatch(hero, /padding:/, "a padding shorthand would cancel .wrap's side padding");
  assert.match(hero, /padding-top:84px;padding-bottom:60px/);
  assert.match(html, /\.pipe>\*\{min-width:0\}/);
  assert.match(html, /\.hero>\*\{min-width:0\}/, "hero text may shrink to a 320 px phone");
});

test("MidiStudio's closed phone menu cannot be reached, and its open menu is solid", () => {
  const css = read("midistudio/styles.css");
  const narrow = css.slice(css.indexOf("@media (max-width: 920px) {"));
  const closed = narrow.match(/\n  \.app-sidebar \{([\s\S]*?)\n  \}/)[1];
  const open = narrow.match(/\n  body\.sidebar-open \.app-sidebar \{([\s\S]*?)\n  \}/)[1];
  assert.match(closed, /visibility: hidden;/);
  assert.match(closed, /background: var\(--color-bg-top\);/);
  assert.match(open, /visibility: visible;/);
  assert.match(css.match(/\n\.sidebar-backdrop \{([\s\S]*?)\n\}/)[1], /visibility: hidden;/, "the closed menu's backdrop takes no Tab stop");
});

test("MidiStudio names an unknown widget type instead of failing on it", () => {
  const source = read("midistudio/app.js");
  const known = source.match(/const WIDGET_TYPES = \[([^\]]+)\]/);
  assert.ok(known, "WIDGET_TYPES is defined");
  assert.deepEqual([...known[1].matchAll(/"(\w+)"/g)].map(m => m[1]), ["macro", "ccFader", "monitor"]);
  assert.match(source.match(/function importLayout\(\) \{[\s\S]*?\n\}/)[0], /Unknown widget type: /);
});

test("middle C answers sit in one live region", () => {
  const box = read("midistudio/middle-c/index.html").match(/<section class="answer"[\s\S]*?<\/section>/)[0];
  assert.equal((box.match(/aria-live=/g) || []).length, 1);
  assert.match(box, /<div aria-live="polite">\s*<p class="ans ans-none">/);
});

test("MidiStudio loads nothing from another site", () => {
  const html = read("midistudio/index.html");
  for (const [, url] of html.matchAll(/<(?:script|link rel="(?:stylesheet|preconnect|icon)")[^>]*(?:src|href)="([^"]+)"/g)) {
    assert.doesNotMatch(url, /^(https?:)?\/\//, `${url} is served from this site`);
  }
  const css = read("midistudio/styles.css");
  const fonts = [...css.matchAll(/url\("\.\/(fonts\/[^"]+)"\)/g)].map(m => m[1]);
  assert.equal(fonts.length, 6);
  for (const font of fonts) assert.ok(existsSync(join(root, "midistudio", font)), `${font} exists`);
  assert.doesNotMatch(css, /url\("?https?:/);
  for (const licence of ["fonts/outfit-OFL.txt", "fonts/ibm-plex-mono-OFL.txt", "vendor/webmidi-LICENSE.txt"]) {
    assert.ok(existsSync(join(root, "midistudio", licence)), `${licence} exists`);
  }
});
