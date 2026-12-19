#!/usr/bin/env node
/* Lanka UI Starter — string checks. No dependencies.
   Run: node scripts/check-strings.mjs
   Fails (exit 1) if:
   - a key is missing from any language, or a language has an extra key
   - {placeholders} don't match the English source
   - a plural string is missing its "other" form, uses a form name the
     language doesn't have, or one of its forms drops a {placeholder}
   - a status isn't one of the three allowed values
   - a string is above "community-draft" without a named reviewer and date
   - a "native-verified" string has no evidence (e.g. a screenshot link)
   Also prints how many strings in each language are still drafts. */
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "locales");
const STATUSES = ["community-draft", "native-reviewed", "native-verified"];
const errors = [];
const warnings = [];

function placeholders(text) {
  const values = typeof text === "object" && text !== null ? Object.values(text) : [text];
  const found = new Set();
  values.forEach((v) => String(v).replace(/\{(\w+)\}/g, (_, n) => found.add(n)));
  return found;
}

// Rules for every file, the English source included
function checkShapes(file, cat) {
  let categories = null;
  try { categories = new Intl.PluralRules(cat.locale).resolvedOptions().pluralCategories; } catch { /* bad locale */ }
  for (const [k, e] of Object.entries(cat.strings)) {
    const where = `${file} → ${k}`;
    if (!e || e.text == null || e.text === "") { errors.push(`${where}: empty text`); continue; }
    if (typeof e.text === "object") {
      if (e.text.other == null) errors.push(`${where}: plural needs an "other" form`);
      if (categories) {
        Object.keys(e.text).filter((f) => !categories.includes(f))
          .forEach((f) => errors.push(`${where}: "${f}" isn't a plural form in ${cat.locale} (it has ${categories.join(", ")})`));
      }
      Object.entries(e.text).filter(([, v]) => typeof v !== "string" || !v)
        .forEach(([f]) => errors.push(`${where}: plural form "${f}" is empty`));
    } else if (typeof e.text !== "string") {
      errors.push(`${where}: text must be a string or a plural object`);
    }
  }
}

const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const catalogs = {};
for (const f of files) {
  try {
    catalogs[f] = JSON.parse(readFileSync(join(dir, f), "utf8"));
  } catch (e) {
    errors.push(`${f}: not valid JSON (${e.message})`);
  }
}

const sourceFile = Object.keys(catalogs).find((f) => catalogs[f].role === "source");
if (!sourceFile) errors.push('No source language: one file needs "role": "source".');

const source = sourceFile ? catalogs[sourceFile].strings || {} : {};
const sourceKeys = Object.keys(source);

for (const [file, cat] of Object.entries(catalogs)) {
  if (!cat.locale) errors.push(`${file}: missing "locale" (e.g. "si-LK")`);
  if (!cat.strings || typeof cat.strings !== "object") { errors.push(`${file}: missing "strings"`); continue; }
  checkShapes(file, cat);
  if (file === sourceFile) continue;

  const keys = Object.keys(cat.strings);
  sourceKeys.filter((k) => !keys.includes(k)).forEach((k) => errors.push(`${file}: missing key "${k}"`));
  keys.filter((k) => !sourceKeys.includes(k)).forEach((k) => errors.push(`${file}: extra key "${k}" not in ${sourceFile}`));

  let drafts = 0;
  for (const k of keys) {
    const e = cat.strings[k];
    const where = `${file} → ${k}`;
    if (!e || e.text == null || e.text === "") continue; // reported by checkShapes
    if (source[k] && (typeof source[k].text === "object") !== (typeof e.text === "object")) {
      errors.push(`${where}: plural/non-plural doesn't match the source`);
    }

    if (source[k]) {
      const want = placeholders(source[k].text);
      // Check each plural form on its own, so a form can't quietly drop {count}
      const forms = typeof e.text === "object" ? Object.entries(e.text) : [["", e.text]];
      for (const [form, text] of forms) {
        const label = form ? `${where} (${form})` : where;
        const have = placeholders(text);
        [...want].filter((p) => !have.has(p)).forEach((p) => errors.push(`${label}: placeholder {${p}} is missing`));
        [...have].filter((p) => !want.has(p)).forEach((p) => errors.push(`${label}: unknown placeholder {${p}}`));
      }
    }

    if (!STATUSES.includes(e.status)) { errors.push(`${where}: status must be one of ${STATUSES.join(", ")}`); continue; }
    if (e.status === "community-draft") { drafts++; continue; }
    if (!e.reviewer || typeof e.reviewer !== "string") errors.push(`${where}: "${e.status}" needs a named reviewer`);
    if (!e.reviewedOn || !/^\d{4}-\d{2}-\d{2}$/.test(e.reviewedOn)) errors.push(`${where}: "${e.status}" needs reviewedOn as YYYY-MM-DD`);
    if (e.status === "native-verified" && !e.evidence) errors.push(`${where}: "native-verified" needs evidence (e.g. a screenshot link)`);
  }
  const pct = keys.length ? Math.round((drafts / keys.length) * 100) : 0;
  warnings.push(`${file}: ${drafts} of ${keys.length} strings are community drafts (${pct}%)`);
}

console.log(`Checked ${files.length} language files, ${sourceKeys.length} keys.`);
warnings.forEach((w) => console.log("  · " + w));
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  errors.forEach((e) => console.error("  ✗ " + e));
  process.exit(1);
}
console.log("\nAll checks passed.");
