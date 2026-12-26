# Catholic Funeral Planner

A free web guide that helps families and parishes plan a Catholic funeral. People can read about the funeral rites, choose hymns and Scripture readings, and download a planning booklet as a PDF or Word file. The site is available in English, Afrikaans and isiXhosa.

**Live site:** https://jddcef.github.io/FuneralPlanningCatholic/

## What it does

- **Explains the rites:** the Vigil, the Funeral Mass or service, and the Committal, with a timeline from illness to memorials.
- **Lets people choose music and readings:** 8 hymns, each with a video, a YouTube search link in case the video disappears, and its words where they're free to print. 16 readings (First Reading, Psalm, Second Reading, Gospel) can be filtered by theme.
- **Makes a booklet:** a PDF with a live preview on the page, or a Word file. It includes a cover with the church name and an optional cover image, the parish contact details, the order of service, the chosen hymns and readings, and an optional cross watermark.
- **Lets a parish customise it:** the church name and contact details can be edited on the page or set in the link (see [Parish links](#parish-links)).
- **Offers downloads:** a planning checklist, a programme template, a readings booklet, a vigil guide (each as PDF or Word), and the *Last Conversations* card deck (`last-conversations-deck/`).

Selections, settings and the chosen language are saved in the browser's localStorage. The cover image is not saved. There is no server and no account.

## Running it locally

It's a static site, so any web server works:

```sh
python -m http.server 4173
# open http://127.0.0.1:4173
```

Opening `index.html` directly mostly works too. The libraries (jQuery, Tailwind, jsPDF, docx, pdf.js, compromise) load from CDNs, so you need an internet connection.

## Tests

```sh
npm ci
npx playwright install chromium   # first time only
npm test                          # unit tests, then browser tests
npm run test:unit                 # node --test (logic, storage, translations)
npm run test:e2e                  # Playwright browser tests (starts a local server)
```

`tests/docx_test.html` is a manual test page for building Word files. Its footer has a version number that must be bumped on every change (see `AGENTS.md`).

## Project layout

```
index.html               The whole site (sections, modals, script includes)
css/style.css            Styles that add to Tailwind
js/app.js                UI, booklet preview, PDF and Word generation
js/planner-logic.js      Pure helpers (themes, validation, hymn words, parish links), unit tested
js/planner-storage.js    Versioned localStorage for selections, unit tested
js/translations.js       en / af / xh strings and t(); falls back to English
js/hymns.js              Hymn data
js/readings.js           Reading data
last-conversations-deck/ Stand-alone card deck (has its own en/fr language files)
samples/                 Example parish booklet (St Paul's 2025)
tests/                   Unit tests, Playwright browser tests, docx test page
```

## Editing content

### Hymns (`js/hymns.js`)

Each hymn needs `title`, `youtube`, `description`, `theme` and `firstLine`, plus **one** of these:

- `words: { credit, verses: [...], refrain? }` for public-domain texts. The booklets print every verse, the refrain once after verse 1, and the credit line. Separate lines within a verse with `\n`.
- `copyright: "..."` for texts still under copyright, such as *On Eagle's Wings*, *Be Not Afraid* and *How Great Thou Art*. Don't add these words. The booklets print the first line, the copyright credit, and a note that the words need a parish licence (OneLicense, CCLI).

`search` is optional and replaces the default YouTube search ("<title> hymn"). Prefer videos from publisher or verified channels that allow embedding. A unit test checks that every hymn has either words or a copyright line.

### Readings (`js/readings.js`)

Each reading has `id`, `type`, `title`, `ref`, `text` and `theme`. `ref` must name exactly the verses in `text`. Psalms also have a `response`, and a blank line (`\n\n`) in `text` wherever the response is repeated.

The texts are from the Douay-Rheims Bible (American Edition of 1899), which is in the public domain, copied from [eBible.org](https://ebible.org/engDRA/). Most modern Catholic translations (NABRE, NRSV-CE, RSV-2CE, ESV-CE) are under copyright, so check the publisher's terms before using one. The credit line is `readings_credit` in `js/translations.js`.

### Translations (`js/translations.js`)

Add each new key to `en` first, then to `af` and `xh`; a unit test fails if one is missing. On the page, a missing key shows in English. The isiXhosa phrases between `DRAFT` and `END DRAFT` still need review by a first-language speaker. In HTML, mark text with `data-translate="key"`; in JavaScript, use `t('key')`.

## Parish links

A parish can share a link that pre-fills its details. The **🔗 Generate & Copy URL** button next to the contact details builds one and copies it. Supported parameters:

| Parameter | Sets |
|---|---|
| `church_name` | Church name on the booklet cover |
| `contact_desc` | Contact blurb |
| `contact_phone`, `contact_email` | Phone and email |
| `contact_address`, `contact_hours` | Address and office hours |

These details appear on the page and in the booklets. Values from the link are always shown as plain text, never run as HTML. If someone edits a detail, it is removed from the address bar so their change isn't undone on reload.

## Deployment

GitHub Pages serves the `main` branch from the repository root, so every push to `main` goes live. Keep links relative (`last-conversations-deck/`, not `/last-conversations-deck/`), because the site lives under `/FuneralPlanningCatholic/`.

## Licence

The previous README described the project as MIT-licensed, but there is no `LICENSE` file yet. Hymn texts marked `copyright` in `js/hymns.js` belong to their owners and are not covered by this project's licence.
