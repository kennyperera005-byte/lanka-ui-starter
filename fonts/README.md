# Fonts

These fonts are **not** under the MIT licence. Each one is licensed under the
**SIL Open Font License 1.1**, and its licence travels with it in that folder's
`OFL.txt`. Keep that file next to the font if you copy it.

| Folder | Font | Script | Copyright |
|---|---|---|---|
| `noto-sans/` | Noto Sans (variable, 100–900) | Latin, Latin Extended | The Noto Project Authors |
| `noto-sans-sinhala/` | Noto Sans Sinhala (variable, 100–900) | Sinhala | The Noto Project Authors |
| `noto-sans-tamil/` | Noto Sans Tamil (variable, 100–900) | Tamil | The Noto Project Authors |

**Where they come from:** the Fontsource variable packages
(`@fontsource-variable/noto-sans`, `-sinhala`, `-tamil`, version 5.3.1), which
repackage the fonts from Google Fonts as WOFF2 files split by script. We only
ship the script files a Sri Lankan interface needs. Upstream sources:
https://github.com/notofonts/sinhala, https://github.com/notofonts/tamil and
https://github.com/notofonts/latin-greek-cyrillic.

**What the OFL lets you do:** use, bundle, modify and redistribute the fonts,
including inside commercial software. You may not sell a font on its own, and
the licence text must ship with it. None of these three fonts has a Reserved
Font Name. See the OFL FAQ: https://openfontlicense.org/ofl-faq/

**System fonts are not bundled.** Iskoola Pota, Nirmala UI, Latha and Apple's
Sinhala/Tamil Sangam MN fonts are only *named* in the CSS fallback list, for
devices that already have them. Their licences don't allow redistribution.
