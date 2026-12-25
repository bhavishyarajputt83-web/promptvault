![PromptVault banner](assets/banner.svg)

# PromptVault

**Free, open-source prompt library manager for AI creators.**
**AI creators ke liye muft, open-source prompt library.**

PromptVault is a small, dependency-free web app with a curated library of
AI image/video prompt templates. Pick a template, fill in the variables
(`{character}`, `{outfit}`, `{location}`…), watch the live preview, copy
the finished prompt into your favourite generator, and save your own
versions in the browser. No account, no tracking, no build step.

PromptVault ek chhota sa web app hai jisme AI image/video ke taiyaar
prompt templates milte hain. Template chuno, variables bharo, live preview
dekho, prompt copy karke apne generator me daalo, aur apne prompts browser
me save karo. Koi account nahi, koi tracking nahi.

## Features

- **40 original templates** across 6 categories: character consistency,
  cinematic video, product shots, anime fights, Hindi drama, social reels
- **Search + filter** by keyword, category and tag
- **Variable form with live preview** — unfilled variables stay visible as
  `{placeholders}` so nothing is silently dropped
- **Copy to clipboard** in one click
- **Save your own prompts** in `localStorage`, with JSON export/import
- **Hindi + English** description on every template
- **Zero dependencies, no CDN, no build step** — plain HTML/CSS/JS,
  ready for GitHub Pages
- **Tested core library** (`src/promptvault.js`) you can reuse in Node
  or the browser

## Quick start

```bash
git clone https://github.com/bhavishyarajputt83-web/promptvault.git
cd promptvault
npm run serve        # python3 -m http.server 8000
# open http://localhost:8000
```

Or just open the GitHub Pages deployment in your browser — everything
runs client-side.

## Use the library in code

```js
import { renderTemplate, searchPrompts } from "./src/promptvault.js";

renderTemplate("{character} in {location}", { character: "Shera" });
// "Shera in {location}"  — missing values keep their placeholder
```

## Run the tests

```bash
npm test             # node --test, requires Node >= 18
```

## Project layout

```
index.html          web app entry
app.js              UI logic (imports src/promptvault.js)
styles.css          styling, light + dark
data/prompts.json   the template library (single source of truth)
src/promptvault.js  render / search / filter / validate library
tests/              node --test suite
docs/ROADMAP.md     where this is going
```

## Contributing

New templates, translations and fixes are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md). Every template in
`data/prompts.json` must pass `validatePrompt` and the test suite.

## License

[MIT](LICENSE) © Bhavishya Rajput. Templates may be used freely,
including commercially; attribution is appreciated but not required.
