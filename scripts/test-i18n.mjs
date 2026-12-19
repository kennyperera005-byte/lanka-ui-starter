#!/usr/bin/env node
/* Lanka UI Starter — unit tests for js/lanka-i18n.js. No dependencies.
   Run: node scripts/test-i18n.mjs */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lib = await import(pathToFileURL(join(root, "js/lanka-i18n.js")).href);

// Minimal browser stand-ins so createI18n can run in Node
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
globalThis.document = { documentElement: { lang: "" }, querySelectorAll: () => [] };
Object.defineProperty(globalThis, "navigator", { value: { languages: ["si-LK", "en"] }, configurable: true });
globalThis.fetch = async (path) => {
  try {
    const body = readFileSync(join(root, path), "utf8");
    return { ok: true, json: async () => JSON.parse(body) };
  } catch {
    return { ok: false, json: async () => ({}) };
  }
};

let passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log("  ✓ " + name); }
  catch (e) { console.error("  ✗ " + name + "\n    " + e.message); process.exitCode = 1; }
}

console.log("Text helpers");
await test("normalize joins decomposed Sinhala and Tamil vowel signs", () => {
  assert.equal(lib.normalize("\u0D9A\u0DD9\u0DCF"), "\u0D9A\u0DDC"); // කො
  assert.equal(lib.normalize("\u0B95\u0BC6\u0BBE"), "\u0B95\u0BCA"); // கொ
});
await test("normalize keeps the zero-width joiner in ශ්‍රී", () => {
  assert.ok(lib.normalize("ශ්\u200Dරී").includes("\u200D"));
});
await test("truncate never cuts a letter in half", () => {
  const out = lib.truncate("ශ්‍රී ලංකාව", 1, "si", "");
  assert.equal(out, "ශ්‍රී");
});
await test("graphemes keeps Sinhala joined forms and Tamil க்ஷ / ஸ்ரீ whole", () => {
  assert.deepEqual(lib.graphemes("ශ්‍රී", "si"), ["ශ්‍රී"]);
  assert.deepEqual(lib.graphemes("ක්‍ය ර්‍ක", "si"), ["ක්‍ය", " ", "ර්‍ක"]);
  assert.deepEqual(lib.graphemes("க்ஷ ஸ்ரீ", "ta"), ["க்ஷ", " ", "ஸ்ரீ"]);
  assert.deepEqual(lib.graphemes("ක්ක", "si"), ["ක්", "ක"]); // no ZWJ: stays apart
});
await test("includesText matches however the letter was typed", () => {
  assert.ok(lib.includesText("\u0D9A\u0DDC\u0DC5\u0DB9", "\u0D9A\u0DD9\u0DCF", "si"));
});
await test("interpolate fills known placeholders and keeps unknown ones", () => {
  assert.equal(lib.interpolate("Hi {name}, {x}", { name: "Nimal" }), "Hi Nimal, {x}");
});
await test("pseudo keeps placeholders and grows the text", () => {
  const out = lib.pseudo("Hello, {name}");
  assert.ok(out.includes("{name}"));
  assert.ok(lib.graphemes(out).length > lib.graphemes("Hello, {name}").length);
});

console.log("createI18n");
const i18n = await lib.createI18n({ languages: ["en", "si", "ta"], basePath: "locales/", storageKey: "t" });
await test("picks the browser's preferred language", () => assert.equal(i18n.language, "si"));
await test("sets <html lang>", () => assert.equal(document.documentElement.lang, "si"));
await test("translates a key", () => assert.equal(i18n.t("action.save"), "සුරකින්න"));
await test("Sinhala plural: 0 and 1 are 'one' in CLDR, and keep the number", () => {
  assert.equal(i18n.pluralCategory(0), "one");
  assert.ok(i18n.t("notifications.count", { count: 0 }).includes("0"));
});
await test("Tamil plural forms differ for 1 and 5", async () => {
  await i18n.setLanguage("ta");
  assert.equal(i18n.pluralCategory(1), "one");
  assert.equal(i18n.pluralCategory(5), "other");
  assert.equal(i18n.t("notifications.count", { count: 1 }), "1 புதிய அறிவிப்பு");
  assert.equal(i18n.t("notifications.count", { count: 5 }), "5 புதிய அறிவிப்புகள்");
});
await test("remembers the chosen language", () => assert.equal(store.get("t"), "ta"));
await test("reports community-draft status for Tamil strings", () => assert.equal(i18n.status("action.save"), "community-draft"));
await test("English is the source text", async () => {
  await i18n.setLanguage("en");
  assert.equal(i18n.status("action.save"), "source");
});
await test("unknown keys come back as the key, not a crash", () => assert.equal(i18n.t("no.such.key"), "no.such.key"));
await test("long-text test mode grows text and keeps placeholders", () => {
  i18n.setPseudo(true);
  const out = i18n.t("greeting", { name: "Nimal" });
  i18n.setPseudo(false);
  assert.ok(out.startsWith("⟦") && out.includes("Nimal"));
});
await test("a missing translation falls back to English and is reported", async () => {
  const lib2 = await lib.createI18n({ languages: ["en", "si"], basePath: "locales/", storageKey: null });
  await lib2.setLanguage("si");
  delete (await lib2.load("si")).strings["action.save"];
  assert.equal(lib2.t("action.save"), "Save");
  assert.equal(lib2.status("action.save"), "missing");
});
await test("Sinhala joiner only joins a following consonant", () => {
  assert.deepEqual(lib.graphemes("ක්\u200D ", "si").length, 2);
});
await test("summary counts every key", () => {
  const s = i18n.summary("si");
  assert.equal(s.counts["community-draft"], s.total);
});
await test("money uses LKR", () => assert.match(i18n.formatMoney(1000, "LKR", {}, "en"), /LKR|Rs/));

console.log(`\n${passed} passed${process.exitCode ? ", some failed" : ""}.`);
