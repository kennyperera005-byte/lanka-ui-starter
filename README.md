# Lanka UI Starter

An open-source starter kit for web interfaces in **English, Sinhala and Tamil**,
focused on Sinhala and Tamil typography and on being honest about translation
status.

> **Translation status:** every Sinhala and Tamil string is a **community draft**.
> It was written with AI assistance and hasn't been checked by native speakers
> yet. See [CONTRIBUTING-TRANSLATIONS.md](CONTRIBUTING-TRANSLATIONS.md).

Version 0.1. No build step, no dependencies, works on any static host.

## What's in it

- **Typography for three scripts.** Self-hosted Noto Sans, Noto Sans Sinhala and
  Noto Sans Tamil (variable fonts, split by script, about 375 KB in total). Sinhala
  and Tamil automatically get a slightly larger size and taller lines, so marks
  above and below the letters have room.
- **A small i18n core** (`js/lanka-i18n.js`, plain JavaScript): string lookup,
  `{placeholders}`, plurals, and dates, numbers, money (LKR), relative times, lists
  and sorting, all from the browser's built-in `Intl` APIs.
- **Text helpers written with Sinhala and Tamil in mind:** matching letters however
  they were typed (Unicode NFC), never stripping the joiner Sinhala needs (ZWJ in
  ශ්‍රී), and shortening text without cutting a letter in half.
- **Components:** button, text field (label, help, error), language switcher,
  card, alert, top bar, bottom navigation and dialog. Mobile-first, 48px touch
  targets, built for keyboard and screen-reader use (Sinhala and Tamil
  screen-reader support not yet tested), themed from one tokens file.
- **Translation status on every string:** community draft, native-reviewed or
  native-verified, with reviewer, date and source.
- **Checks that run on every push and pull request:** every key exists in every language,
  placeholders match, plurals have an "other" form, and no string moves above
  community draft without a named reviewer.
- **A demo page** with a language switcher, side-by-side phones, a letter
  rendering test, live formatting samples, a translation status panel, an
  "outline draft strings" switch and a long-text test mode.

## Try it

```
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly won't load the
language files, because browsers block that.)

Run the checks:

```
node scripts/check-strings.mjs
node scripts/test-i18n.mjs
```

## Use it in your project

1. Copy `css/`, `fonts/` and `js/lanka-i18n.js` (you don't need `css/demo.css` or
   `js/demo.js`).
2. Link the styles, in this order: `fonts.css`, `tokens.css`, `lanka.css`.
3. Put your strings in `locales/en.json`, `si.json` and `ta.json`.
4. Mark up text with `data-lk="your.key"` and start it from your own script file:

```html
<button class="lk-btn lk-btn--primary" data-lk="action.save">Save</button>
<script type="module" src="js/app.js"></script>
```

```js
// js/app.js
import { createI18n } from "./lanka-i18n.js";
const i18n = await createI18n({ languages: ["en", "si", "ta"] });
i18n.translate();
i18n.onChange(() => i18n.translate());
// later: i18n.setLanguage("si");
```

Keeping the script in its own file (not inline) means it works under a strict
Content Security Policy like the demo's.

The first language is the fallback. The kit remembers the visitor's choice,
otherwise follows their browser's language, and sets `<html lang>` so fonts and
screen readers switch too.

### String files

```json
{
  "locale": "si-LK",
  "name": "සිංහල",
  "role": "translation",
  "strings": {
    "greeting": { "text": "ආයුබෝවන්, {name}", "status": "community-draft", "reviewer": null, "reviewedOn": null, "source": "ai-draft-2026-12" },
    "notifications.count": { "text": { "one": "…", "other": "…" }, "status": "community-draft", "reviewer": null, "reviewedOn": null }
  }
}
```

English is the source (`"role": "source"`) and only needs `text`. Plural forms
follow Unicode CLDR categories for each language (`Intl.PluralRules`).

### API

| Call | What it does |
|---|---|
| `t(key, params)` | Text for the current language, with `{placeholders}` and plurals (`params.count`) |
| `setLanguage(code)` / `language` | Switch language / the current one |
| `translate(root)` | Fill every `data-lk` element (and `data-lk-attr="placeholder:key"`) |
| `status(key)` / `summary(code)` | A string's translation status / counts per status |
| `formatNumber`, `formatMoney`, `formatDate`, `formatRelative`, `formatList`, `compare` | `Intl` formatting in the current language |
| `normalize`, `graphemes`, `truncate`, `includesText` | Text helpers (exported separately) |

## Decisions in v0.1

- **Tamil target:** Sri Lankan Tamil (`ta-LK`). Where Indian Tamil usage differs
  and we're not sure, it's noted in the glossary.
- **Money:** each language's standard CLDR format (රු. in Sinhala, Rs. in Tamil,
  LKR in English).
- **Digits:** standard 0–9 in all three languages.
- **Sinhala months:** the browser's traditional month names (දුරුතු…), flagged for
  native review.
- **Fonts are self-hosted**, so no visitor data goes to a font service.

## What we haven't checked yet

Honest list, so you know what to test before relying on it:

- **Translations:** none are native-reviewed yet.
- **Real devices:** line heights and sizes are starting values. They haven't been
  tested on a range of Android phones.
- **Browsers:** formatting comes from each browser's own CLDR data, so output can
  differ slightly between browsers and versions. The tests run in Node.
- **Mixed-language text:** an element with its own `lang` gets that language's
  font and line height, but not its size step (`--lk-scale`). Set the size
  yourself if a short Sinhala or Tamil phrase sits inside English text.
- **Screen readers:** Sinhala and Tamil voice support on TalkBack, VoiceOver and
  NVDA hasn't been tested.

## Related work

- **Sri Lanka Digital Design System (SLDDS)**, published on the Ministry of
  Digital Economy's site (mode.gov.lk): government guidelines for trilingual, accessible digital services. This kit
  aims to fit with its accessibility goals. It isn't affiliated with or endorsed
  by it.
- **Unicode CLDR:** the locale data behind every date, number and plural here.
- **Fontsource:** the self-hostable font packages these fonts come from.
- **bhasha-js:** a React i18n library for South Asian languages, including
  Sinhala and Tamil.

## Licence

- **Code and docs:** MIT. See [LICENSE](LICENSE).
- **Fonts:** SIL Open Font License 1.1. See [fonts/README.md](fonts/README.md).

Built by Ryan with Claude Code, as part of an open portfolio.
