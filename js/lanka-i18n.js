/* Lanka UI Starter — i18n core.
   Plain ES module, no dependencies, no build step.
   Formatting (plurals, numbers, dates, money, sorting) uses the browser's
   built-in Intl APIs, which get their data from Unicode CLDR. */

export const STATUSES = ["community-draft", "native-reviewed", "native-verified"];

/* ---------- Text helpers (safe for Sinhala and Tamil) ---------- */

/** Normalise to NFC so the same letter typed two ways compares equal.
    NFC keeps the zero-width joiner (U+200D) that Sinhala needs. */
export function normalize(text) {
  return String(text == null ? "" : text).normalize("NFC");
}

/** Split into letters as people see them.
    Intl.Segmenter's grapheme rules don't join Sinhala conjuncts (al-lakuna +
    ZWJ + consonant, as in ශ්‍රී) or the Tamil ligatures க்ஷ and ஸ்ரீ, so we
    merge those pieces back together. */
export function graphemes(text, locale) {
  const value = normalize(text);
  let parts;
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const seg = new Intl.Segmenter(locale, { granularity: "grapheme" });
    parts = Array.from(seg.segment(value), (s) => s.segment);
  } else {
    parts = Array.from(value); // fallback: code points (less accurate)
  }
  const out = [];
  for (const part of parts) {
    const prev = out[out.length - 1];
    if (prev && joinsNext(prev, part)) out[out.length - 1] = prev + part;
    else out.push(part);
  }
  return out;
}

function joinsNext(prev, next) {
  if (prev.endsWith("\u0DCA\u200D") && /^[\u0D9A-\u0DC6]/.test(next)) return true;                         // Sinhala al-lakuna + ZWJ
  if (prev.endsWith("\u0B95\u0BCD") && next.startsWith("\u0BB7")) return true; // Tamil க்ஷ
  if (prev.endsWith("\u0BB8\u0BCD") && next.startsWith("\u0BB0\u0BC0")) return true; // Tamil ஸ்ரீ
  return false;
}

/** Shorten text without cutting a letter in half. */
export function truncate(text, maxGraphemes, locale, ellipsis = "…") {
  const parts = graphemes(text, locale);
  if (parts.length <= maxGraphemes) return parts.join("");
  return parts.slice(0, Math.max(0, maxGraphemes)).join("") + ellipsis;
}

/** Case- and form-insensitive "contains", for search boxes. */
export function includesText(haystack, needle, locale) {
  const h = normalize(haystack).toLocaleLowerCase(locale);
  const n = normalize(needle).toLocaleLowerCase(locale);
  return h.includes(n);
}

/** Replace {name} placeholders. Unknown placeholders are left visible. */
export function interpolate(text, params = {}) {
  return String(text).replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  );
}

/** Long-text test: wraps text and pads it by about half its length with
    tall Sinhala and Tamil letters, keeping {placeholders} intact. */
export function pseudo(text) {
  const pad = ["ශ්‍රී", "ஸ்ரீ", "ක්‍ය", "கௌ", "ප්‍ර", "க்ஷ"];
  const target = Math.ceil(graphemes(text).length / 2);
  let extra = "";
  for (let i = 0; graphemes(extra).length < target; i++) extra += pad[i % pad.length];
  return "⟦" + text + (extra ? " " + extra : "") + "⟧";
}

/* ---------- The i18n object ---------- */

/**
 * createI18n({ languages, fallback, basePath, storageKey })
 * languages: [{ code: "en", file: "en.json" }, ...] or ["en", "si", "ta"]
 */
export async function createI18n(options = {}) {
  const languages = (options.languages || ["en", "si", "ta"]).map((l) =>
    typeof l === "string" ? { code: l, file: l + ".json" } : l
  );
  const fallback = options.fallback || languages[0].code;
  const basePath = options.basePath || "locales/";
  const storageKey = options.storageKey === undefined ? "lk-lang" : options.storageKey;
  const catalogs = {};
  const listeners = new Set();
  let current = null;
  let pseudoMode = false;

  async function load(code) {
    if (catalogs[code]) return catalogs[code];
    const lang = languages.find((l) => l.code === code);
    if (!lang) throw new Error("Unknown language: " + code);
    const response = await fetch(basePath + lang.file);
    if (!response.ok) throw new Error("Couldn't load " + basePath + lang.file);
    const data = await response.json();
    if (!data || typeof data.strings !== "object") throw new Error(lang.file + " needs a \"strings\" object");
    catalogs[code] = data;
    return data;
  }

  function pickInitial() {
    try {
      const saved = storageKey && localStorage.getItem(storageKey);
      if (saved && languages.some((l) => l.code === saved)) return saved;
    } catch (e) { /* storage may be blocked */ }
    const wanted = (navigator.languages || [navigator.language || ""]).map((x) => String(x).toLowerCase());
    for (const w of wanted) {
      const base = w.split("-")[0];
      const hit = languages.find((l) => l.code.toLowerCase() === w) ||
        languages.find((l) => l.code.toLowerCase() === base || l.code.toLowerCase().split("-")[0] === base);
      if (hit) return hit.code;
    }
    return fallback;
  }

  function entry(key, code = current) {
    const own = catalogs[code] && catalogs[code].strings[key];
    if (own) return { ...own, lang: code, missing: false };
    const fb = catalogs[fallback] && catalogs[fallback].strings[key];
    if (fb) return { ...fb, lang: fallback, missing: true };
    return null;
  }

  function locale(code = current) {
    return (catalogs[code] && catalogs[code].locale) || code;
  }

  function pluralCategory(count, code = current) {
    return new Intl.PluralRules(locale(code)).select(Number(count));
  }

  function t(key, params = {}, code = current) {
    const e = entry(key, code);
    if (!e) {
      if (typeof console !== "undefined") console.warn("[lanka-i18n] missing key:", key);
      return key;
    }
    let text = e.text;
    if (text && typeof text === "object") {
      const n = params.count;
      const cat = n == null ? "other" : pluralCategory(n, e.lang);
      text = text[cat] != null ? text[cat] : text.other;
      if (n != null) params = { ...params, count: formatNumber(n, {}, e.lang) };
    }
    const out = interpolate(text, params);
    return pseudoMode ? pseudo(out) : out;
  }

  function status(key, code = current) {
    const e = entry(key, code);
    if (!e) return "missing";
    if (e.missing) return "missing";
    const cat = catalogs[code];
    if (cat && cat.role === "source") return "source";
    return STATUSES.includes(e.status) ? e.status : "community-draft";
  }

  /* Formatting, all via Intl */
  function formatNumber(n, opts = {}, code = current) { return new Intl.NumberFormat(locale(code), opts).format(n); }
  function formatMoney(n, currency = "LKR", opts = {}, code = current) {
    return new Intl.NumberFormat(locale(code), { style: "currency", currency, ...opts }).format(n);
  }
  function formatDate(d, opts = { dateStyle: "full" }, code = current) { return new Intl.DateTimeFormat(locale(code), opts).format(d); }
  function formatRelative(value, unit, opts = { numeric: "auto" }, code = current) {
    return new Intl.RelativeTimeFormat(locale(code), opts).format(value, unit);
  }
  function formatList(items, opts = { type: "conjunction" }, code = current) { return new Intl.ListFormat(locale(code), opts).format(items); }
  function compare(a, b, code = current) { return new Intl.Collator(locale(code)).compare(normalize(a), normalize(b)); }
  function languageName(code, inCode = code) {
    const cat = catalogs[code];
    if (cat && cat.name && inCode === code) return cat.name;
    try { return new Intl.DisplayNames([locale(inCode)], { type: "language" }).of(code); } catch (e) { return code; }
  }

  /* Fill in every element marked with data-lk="key".
     data-lk-params='{"name":"Nimal"}'  data-lk-attr="placeholder:key;aria-label:key" */
  function translate(root = document) {
    root.querySelectorAll("[data-lk]").forEach((el) => {
      const key = el.getAttribute("data-lk");
      let params = {};
      const raw = el.getAttribute("data-lk-params");
      if (raw) { try { params = JSON.parse(raw); } catch (e) { params = {}; } }
      const code = el.closest("[data-lk-lang]") ? el.closest("[data-lk-lang]").getAttribute("data-lk-lang") : current;
      el.textContent = t(key, params, code);
      const st = status(key, code);
      el.setAttribute("data-lk-status", st);
      // Fallback text is in another language: tell fonts and screen readers
      const e = st === "missing" ? entry(key, code) : null;
      if (e && e.lang !== code) {
        el.setAttribute("lang", e.lang);
        el.setAttribute("data-lk-fallback", "");
      } else if (el.hasAttribute("data-lk-fallback")) {
        el.removeAttribute("lang");
        el.removeAttribute("data-lk-fallback");
      }
    });
    root.querySelectorAll("[data-lk-attr]").forEach((el) => {
      const code = el.closest("[data-lk-lang]") ? el.closest("[data-lk-lang]").getAttribute("data-lk-lang") : current;
      el.getAttribute("data-lk-attr").split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s && s.trim());
        if (attr && key && /^(placeholder|title|aria-label|alt|value)$/.test(attr)) el.setAttribute(attr, t(key, {}, code));
      });
    });
  }

  async function setLanguage(code) {
    await load(code);
    current = code;
    document.documentElement.lang = code;
    try { if (storageKey) localStorage.setItem(storageKey, code); } catch (e) { /* ignore */ }
    listeners.forEach((fn) => fn(code));
    return code;
  }

  function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

  function setPseudo(on) { pseudoMode = !!on; listeners.forEach((fn) => fn(current)); }

  function summary(code) {
    const counts = { "community-draft": 0, "native-reviewed": 0, "native-verified": 0, missing: 0, source: 0 };
    const keys = Object.keys((catalogs[fallback] || {}).strings || {});
    keys.forEach((k) => { counts[status(k, code)] = (counts[status(k, code)] || 0) + 1; });
    return { total: keys.length, counts };
  }

  // Load the fallback first so missing keys can always fall back.
  await load(fallback);
  await setLanguage(pickInitial());

  return {
    get language() { return current; },
    get languages() { return languages.map((l) => l.code); },
    get pseudo() { return pseudoMode; },
    load, locale, t, status, summary, translate, setLanguage, onChange, setPseudo,
    pluralCategory, formatNumber, formatMoney, formatDate, formatRelative, formatList, compare, languageName,
  };
}
