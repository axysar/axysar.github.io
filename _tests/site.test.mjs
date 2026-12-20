// Checks for the hand-written parts of the site. Run from the repo root:
//   node --test _tests/site.test.mjs
// No packages needed. Jekyll skips folders that start with "_", so this file is not published.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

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
