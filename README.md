# Witch Hunter · Hunter's Companion (web)

An unofficial companion for the **Witch Hunter** board game, ported from the iPhone app. It runs in any
browser on phones, tablets and laptops, and is a plain static site that GitHub Pages can host as is.

- **New Hunt**: a step-by-step wizard with Back: Hunter, Aspect, Boss, Normal/Hard side, the modifiers
  (Headstart, Elite Basic, Elite Minions), Town, then Potions/Deckbuilding.
- **Setup checklist**: character, enemy, town, adapted to the choices.
- **Turn tracker**: one phase at a time. Each phase has a Reminders button with reminder cards, including
  annotated Encounter and Minion card explainers. *End the hunt* sits in the round panel: Keep playing, or
  Abandon hunt (not logged), or record a victory or defeat.
- **Rules reminder** with search.
- **Victories & Defeats** by challenge, Boss, Hunter and Aspect, plus **Log a hunt** for games played without the tracker.
- Every **?** opens the bundled rulebook PDF at the referenced rule, with the text highlighted.

Hunts are saved in the browser's `localStorage`; nothing is sent anywhere.

## Run locally

Any static file server works, for example:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

(Opening `index.html` straight from disk won't work, because browsers block ES modules on `file://`.)

## Publish on GitHub Pages

Settings → Pages → *Deploy from a branch* → `main`, folder `/ (root)`. There is no build step.

## Layout

```
index.html              page shell
css/app.css             palette and layout (phone, tablet, laptop breakpoints)
js/app.js               screens, routing (#/new, #/setup, #/tracker, #/rules, #/records, #/log)
js/data.js              Hunters, Aspects, Bosses, setup steps, phases, rule summaries and rulebook references
js/store.js             saved state in localStorage
js/rulebook.js          PDF viewer: finds and highlights the quoted rule text
js/icons.js             Lucide icons
assets/                 rulebook PDF, art and game icons from the rulebook
vendor/pdfjs/           PDF.js (legacy build, Apache-2.0)
```

## Credits

Witch Hunter, its rulebook and its art belong to their creators; the rulebook is a free download and is
bundled here for the rule links. Icons by [Lucide](https://lucide.dev) (ISC). PDF rendering by
[PDF.js](https://mozilla.github.io/pdf.js/) (Apache-2.0).
