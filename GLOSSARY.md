# Glossary

The core UI words in Lanka UI Starter, in English, Sinhala and Tamil.

> **Every Sinhala and Tamil term here is a community draft.** It was written with AI assistance and hasn't been checked by a native speaker yet. Please don't treat it as an official or verified translation. To help review it, see [CONTRIBUTING-TRANSLATIONS.md](CONTRIBUTING-TRANSLATIONS.md).

The source of truth is `locales/*.json`. This page is a readable copy; if they disagree, the JSON wins.

| Key | English | Sinhala | Tamil | Status |
|---|---|---|---|---|
| `action.save` | Save | සුරකින්න | சேமி | Community draft |
| `action.cancel` | Cancel | අවලංගු කරන්න | ரத்துசெய் | Community draft |
| `action.settings` | Settings | සැකසීම් | அமைப்புகள் | Community draft |
| `action.search` | Search | සොයන්න | தேடு | Community draft |
| `action.signIn` | Sign in | පුරනය වන්න | உள்நுழை | Community draft |
| `action.signOut` | Sign out | වරනය වන්න | வெளியேறு | Community draft |
| `action.language` | Language | භාෂාව | மொழி | Community draft |
| `action.back` | Back | ආපසු | பின் | Community draft |
| `action.next` | Next | ඊළඟ | அடுத்து | Community draft |
| `action.close` | Close | වසන්න | மூடு | Community draft |
| `action.delete` | Delete | මකන්න | நீக்கு | Community draft |
| `action.edit` | Edit | සංස්කරණය කරන්න | திருத்து | Community draft |
| `action.loading` | Loading… | පූරණය වෙමින්… | ஏற்றுகிறது… | Community draft |
| `action.error` | Error | දෝෂයකි | பிழை | Community draft |
| `action.tryAgain` | Try again | නැවත උත්සාහ කරන්න | மீண்டும் முயலவும் | Community draft |
| `action.home` | Home | මුල් පිටුව | முகப்பு | Community draft |
| `action.menu` | Menu | මෙනුව | மெனு | Community draft |
| `action.profile` | Profile | පැතිකඩ | சுயவிவரம் | Community draft |
| `action.notifications` | Notifications | දැනුම්දීම් | அறிவிப்புகள் | Community draft |
| `action.help` | Help | උදව් | உதவி | Community draft |
| `action.yes` | Yes | ඔව් | ஆம் | Community draft |
| `action.no` | No | නැත | இல்லை | Community draft |
| `action.ok` | OK | හරි | சரி | Community draft |
| `action.requiredField` | Required field | අවශ්‍ය ක්ෂේත්‍රය | கட்டாயப் புலம் | Community draft |
| `action.showPassword` | Show password | මුරපදය පෙන්වන්න | கடவுச்சொல்லைக் காட்டு | Community draft |
| `action.hidePassword` | Hide password | මුරපදය සඟවන්න | கடவுச்சொல்லை மறை | Community draft |

## Alternatives and open questions

- **Sign in** (Sinhala): the draft පුරනය වන්න is a coined computing term. The everyday ඇතුළු වන්න may suit more people. To validate.
- **Sign out** (Sinhala): the draft වරනය වන්න is a coined computing term. ඉවත් වන්න is the everyday alternative. To validate.
- **Edit** (Sinhala): the draft is formal. Many people say the loanword එඩිට් කරන්න. To validate.
- **Loading…** (Tamil): Sri Lankan preference not known. To validate.
- **Menu** (Tamil): also seen: பட்டியல்; Sri Lankan vs Indian usage not known. To validate.
- **Profile** (Tamil): Sri Lankan preference not known. To validate.
- **Required field** (Sinhala): formal. To validate.

- **Try again** (Tamil): the draft மீண்டும் முயலவும் is the polite form; the plain button form மீண்டும் முயல் may fit the button rule better. To validate.
- **No**, **Loading…**, **Error** (Sinhala): the drafts are formal written forms (for example නැත; spoken නෑ). To validate.

### Wider questions

- **Tamil buttons:** short plain forms (சேமி) or polite forms (சேமிக்கவும்)? v0.1 uses plain forms on buttons and polite forms in messages, but a native reviewer should decide.
- **Sinhala month names:** the browser shows the traditional names (දුරුතු, නවම්…). Is that what people expect in an app, or would English-derived names be more familiar?
- **Sinhala plurals:** CLDR treats 0 and 1 the same way, so "0 new notifications" uses the "one" form. Is that natural?

## Tone we're aiming for

- **English:** plain and short, sentence case, no exclamation marks in errors.
- **Sinhala:** the polite "-න්න" form for actions (සුරකින්න). Everyday words over literary or very formal ones. To validate with native speakers.
- **Tamil (Sri Lankan, `ta-LK`):** short plain forms on buttons (சேமி) and polite "-வும்" forms in messages (மீண்டும் முயலவும்). Address people as நீங்கள். Sri Lankan Tamil vocabulary can differ from Indian Tamil; where we're not sure, it's noted above. To validate with native speakers.

## Where we compared terms

- **Unicode CLDR** (Unicode License v3) supplies dates, numbers, plurals and language names through the browser. We don't copy CLDR data into the repo.
- **Microsoft Terminology** and **Mozilla Pontoon** were used only to compare wording, because their licences don't fit copying into an MIT project. No strings were copied from them.
