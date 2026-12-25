# Contributing to PromptVault

Thanks for helping creators write better prompts! Contributions of all
sizes are welcome: new templates, Hindi/English description fixes, UI
improvements and bug reports.

## Adding a template

1. Add one object to `data/prompts.json`:

   ```json
   {
     "id": "cv-09",
     "title": "Your Template Title",
     "category": "cinematic-video",
     "tags": ["video", "night"],
     "template": "10-second video: {character} in {location}…",
     "variables": ["character", "location"],
     "description": {
       "en": "One-line English description.",
       "hi": "Ek line ki Hindi description (Roman script)."
     }
   }
   ```

2. Rules:
   - `id` must be unique; use the category prefix (`cc`, `cv`, `ps`,
     `af`, `hd`, `sr`) plus the next number.
   - `variables` must exactly match the `{placeholders}` in `template`.
   - Templates must be your own original writing — no copied prompt
     packs, no real-person likeness prompts, no brand logos.
   - Both descriptions are required; keep them to one line each.
3. Run `npm test` — the suite validates every template in the library.

## Code changes

- Keep it dependency-free: plain HTML/CSS/JS, no CDN, no build step.
- Library logic belongs in `src/promptvault.js` with a test in `tests/`.
- Run `npm test` before opening a pull request; CI runs the same suite.

## Pull requests

- One topic per PR, with a short description of what changed and why.
- Screenshots help for UI changes.
- Be kind in reviews — see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
