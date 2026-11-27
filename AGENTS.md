# Instructions for AI assistants (Claude, ChatGPT/Codex, others)

This repository is the website of **Scuderia Del Vecchio**, a used-car dealer in Catanzaro, Italy. The person asking you for changes is usually **not a developer**. Answer them in Italian, in plain words, and tell them what you changed and what happens next.

The site is deliberately tiny: static pages, **zero dependencies**, built by a few Node scripts. Keep it that way.

## The three things to know

1. **Texts, hours, services, contacts, legal data → one file: `content/site.json`.** Almost every request is an edit to that file and nothing else.
2. **Cars are never edited by hand.** They arrive from the dealer's AutoScout24 page into `data/listings.json` (generated). To change a car, the dealer changes the ad on AutoScout24.
3. **After any change run `npm run verify`.** It must end with `VERIFICA SUPERATA`. If it fails, read the message (it is in plain Italian), fix the cause, run it again. Never publish with a failing verify.

## File map

| Path | Kind | Notes |
|---|---|---|
| `content/site.json` | **CONTENT** | The one file to edit. Plain text only, no HTML. Keep every section. |
| `content/images/` | **CONTENT** | Business photos. Lowercase names with hyphens, `.jpg` / `.png` / `.webp`, max 1.5 MB. |
| `data/listings.json` | **GENERATED** | Written by `npm run sync`. Never edit by hand. |
| `dist/` | **GENERATED** | The built site. Never edit, never commit. |
| `src/render.mjs` | CODE | Page markup. No business facts in here. |
| `src/static/site.css`, `src/static/app.js` | CODE | Styles and the small browser script. Follow `DESIGN.md`. |
| `src/lib/`, `scripts/lib/` | CODE | Helpers: escaping, formatting, parser, validator. |
| `scripts/sync-listings.mjs` | CODE | AutoScout24 → `data/listings.json`. |
| `scripts/build.mjs`, `scripts/verify.mjs`, `scripts/dev.mjs` | CODE | Build, the one gate, local preview. |
| `test/` | CODE | Tests run by verify. Add one when you fix a bug. |
| `.github/workflows/*.yml` | **FROZEN** | Publishing and scheduled sync. Do not change without the owner asking for exactly that. |
| `PRODUCT.md`, `DESIGN.md`, `.impeccable/` | CONTEXT | What the site is for and how it must look. Read before changing design. |

## Commands

```bash
npm run verify   # tests + content checks + build. Run after every change.
npm run dev      # preview at http://localhost:4321 (rebuilds on save)
npm run sync     # refresh the cars from AutoScout24 now
npm run build    # build into dist/ (verify already does this)
```

Needs Node 20 or newer. There is nothing to install: do not run `npm install`.

## Never

- **Never add a dependency**, a framework, TypeScript, a bundler or a `package-lock.json`. Node built-ins only.
- **Never edit `data/listings.json` or `dist/` by hand.**
- **Never put business facts in templates** (names, phone, address, hours, prices, claims). They live in `content/site.json`. A test fails if you do.
- **Never invent facts.** No years in business, reviews, awards, "official dealer", warranties or financing rates unless the owner gives them to you. If a fact is missing, ask.
- **Never add third-party embeds**: Google Fonts, Google Maps iframes, analytics, tag managers, social widgets, chat widgets, video embeds. The site has no cookie banner because it loads nothing from third parties except the car photos. Links are fine; embeds are not. The build refuses them.
- **Never put HTML in `content/site.json`**, and never use `innerHTML` or `trusted()` with text from that file or from AutoScout24.
- **Never weaken a check to make something pass**: not in the validator, not in the sync guards, not in the page checks, not in a test. A failing check means the input is wrong.
- **Never add tricks to the sync**: no proxies, no headless browsers, no fake User-Agents, no faster schedule. If AutoScout24 refuses the request, tell the owner.
- **Never touch the workflows' triggers, permissions or concurrency**, never add a personal access token, a `gh-pages` branch, a third-party deploy action or a `CNAME` file. Do not "update" action versions from memory: check the action's releases first.
- **Never force-push.** Run `git pull --rebase` before pushing: a robot commits car updates to `main` several times a day.
- When you give a file back to someone who will paste it (for example into the github.com editor), **always give the whole file**, never a fragment or "the rest stays the same".

## Recipes

All of these are edits to `content/site.json`, then `npm run verify`.

**Change opening hours.** Edit `hours`. Each day is a list of ranges written `"09:00-13:00"`; an empty list `[]` means closed.
```json
"saturday": ["09:30-12:30"],
"sunday": []
```

**Add a holiday or one-off closure.** Add to `hours.closures`. Past dates can stay; the site ignores them.
```json
"closures": [{ "date": "2026-12-25", "reason": "Natale" }]
```

**Add, rename or remove a service.** Edit the `services` list: `{ "name": "Officina" }`.

**Change the phone or WhatsApp number.** Edit `contact.phone` and `contact.whatsapp`, with country code and no spaces: `"+393331234567"`. Every link on the site follows.

**Change a text.** `business.tagline` (under the name), `texts.*` (section intros), `promises` (the three checks), `about` (who we are), `privacy.sections`.

**Add the legal data.** Fill `legal.vatNumber` (11 digits; the check digit is verified), `legal.registeredOffice`, `legal.taxCode`, `legal.rea`, `legal.pec`. Empty values are simply not shown. The P.IVA is legally required on the home page.

**Replace or add a photo.** Put the file in `content/images/` (for example `sede-esterno.jpg`), then point `photos` at it and describe it in `alt`. The first photo is the one shown: it fills the top of the home page, with the name written on its lower part, so pick a wide, sharp photo (2000 px or more) whose bottom third can be darkened. A phone shows a tall cut of it and a computer a wide one: `focus` says which point must stay in view, as two percentages, from the left and from the top (`"focus": "58% 0%"`; leave it out for top centre). After changing the photo, look at the top of the page at phone width and at computer width. iPhone `.heic` files do not work on the web: convert first (`sips -s format jpeg foto.heic --out foto.jpg`); shrink large files (`sips -Z 2000 foto.jpg`).

**Something was confirmed by the business.** Remove the matching line from `_toConfirm` so the warning disappears.

**"The cars are not updating."** Run `npm run sync` and read the message.
- It works locally but the scheduled run on GitHub fails → AutoScout24 is probably refusing GitHub's servers. Tell the owner; the fallback is to run `npm run sync` on a normal computer and push `data/listings.json`.
- It says the page has no data block or the structure changed → AutoScout24 changed its page. Fix the mapping in `scripts/lib/parse-listings.mjs`, add a test in `test/parse-listings.test.mjs`, never loosen a guard.
- GitHub shows the scheduled workflow as disabled → it pauses schedules after 60 days without activity. Re-enable it under Actions → Sito → Enable workflow.
The site keeps showing the last good list in all these cases.

**Use a custom domain.** GitHub → Settings → Pages → Custom domain (and follow GitHub's DNS instructions). Nothing changes in this repository: the build takes the address from GitHub. Do not add a `CNAME` file.

## How publishing works

Pushing to `main` runs `.github/workflows/site.yml`: verify → build → publish to GitHub Pages. The same workflow runs on a schedule a few times a day and also refreshes the cars first. If the car refresh fails, the site is still published with the last good list and the run ends red so the owner gets an email.

So: **edit → `npm run verify` → commit → `git pull --rebase` → push.** Nothing else publishes the site.

## Changing the design

Read `DESIGN.md` and `.impeccable/surfaces/` first. The look is one committed idea ("Il Viale": the site is the dealer's own building. On the home page the dark band on top opens onto the photo of the place, which fills the first screen and carries the name in white on its lower part, in the lettering of the sign over the door; then a white wall with the cars seen through openings in it, each with its yellow number and its price in charcoal on the photo; square corners, green only for what is live, and the yellow and red of Catanzaro used in two places only: a two-line trim at the edge of every dark band, and the yellow tag with each car's number). Movement is of two kinds and nothing else: the cars slide to their new places when the list is sorted or filtered; and, as the page scrolls, photographs have depth (the place holds back and comes a little nearer, each car slips a little slower than the page inside its frame, never enlarged), and the two lines of the trim cross twice: once when the home page opens, and on top of the dark "Prima di comprare" band as it arrives. Text never moves at a speed of its own and nothing fades in. Extend it; do not restyle it piecemeal. Check any visual change at phone width (390 px) and desktop (1440 px) with `npm run dev`.
