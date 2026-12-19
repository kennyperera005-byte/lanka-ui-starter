# Helping review translations

Thank you for looking. Every Sinhala and Tamil string in Lanka UI Starter starts
as a **community draft**: written with AI assistance and not yet checked by a
native speaker. Native speakers are what turn a draft into something people can
trust.

Reviewing is voluntary. We won't contact you about it. Help when it suits you.

## The three statuses

| Status | What it means | Who can set it |
|---|---|---|
| `community-draft` | Written or machine-assisted. Not checked by a native speaker. This is the default. | Anyone |
| `native-reviewed` | A named native speaker has read it and says it's correct and natural. | A pull request reviewed by that person |
| `native-verified` | A named native speaker has checked it **on screen, in context**, and approves it for release. | A pull request reviewed by that person, with a screenshot |

The automatic check (`node scripts/check-strings.mjs`) refuses any string above
`community-draft` that has no `reviewer` and `reviewedOn` date, and any
`native-verified` string without `evidence`.

## How a string is stored

```json
"action.save": {
  "text": "සුරකින්න",
  "status": "community-draft",
  "reviewer": null,
  "reviewedOn": null,
  "source": "ai-draft-2026-12",
  "alternatives": [],
  "note": ""
}
```

After review it might look like this:

```json
"action.save": {
  "text": "සුරකින්න",
  "status": "native-reviewed",
  "reviewer": "@your-github-handle",
  "reviewedOn": "2027-01-15",
  "source": "ai-draft-2026-12"
}
```

## How to review

1. Open the demo, switch to your language and turn on **Outline draft strings**.
2. Read the strings in `locales/si.json` or `locales/ta.json`, and the
   alternatives and notes in [GLOSSARY.md](GLOSSARY.md).
3. Either open an issue with the **Translation review** template, or send a pull
   request that changes the text and status of the strings you checked.
4. A status only goes up in a pull request that you, the native speaker, have
   approved. Please only mark strings you have actually checked.

## Your name

- You choose how you're credited. Use your GitHub handle, a name, or ask to stay
  anonymous (we'll record "native speaker, anonymous" and the date).
- Your name is only recorded with your agreement, and you can ask for it to be
  removed at any time.
- Please don't include personal contact details in strings, issues or PRs.
- To be clear about what "anonymous" can and can't do: it applies to the credit
  in our files only. Your GitHub account is visible on any issue or pull request
  you open. We can remove your name from the current files, but older git
  history may still show it.

## What we're unsure about

The open questions are listed in [GLOSSARY.md](GLOSSARY.md), for example:

- Sinhala "Sign in": the coined පුරනය වන්න, or the everyday ඇතුළු වන්න?
- Tamil buttons: short forms (சேமி) or polite forms (சேமிக்கவும்)?
- Sri Lankan Tamil words for Menu, Profile and Loading.
- Sinhala month names: the browser shows the traditional names (දුරුතු…). Is that
  what people expect in an app?

Thank you.
