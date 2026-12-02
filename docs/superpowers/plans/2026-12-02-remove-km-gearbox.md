# Remove mileage and gearbox from the car cards — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every car on the home page shows Anno and Alimentazione only, on one row; mileage and gearbox are gone from the page, and so is the sort by mileage.

**Architecture:** Page-only change. `src/render.mjs` stops emitting the two facts, the `data-km` attribute and the sort option; `src/static/app.js` drops its `km` comparator; `src/static/site.css` makes the facts table one row of two cells, 3 cells tall. The sync keeps reading `km` and `gearbox` into `data/listings.json`.

**Tech Stack:** Node 20 built-ins only, `node:test`, static HTML/CSS/JS.

**Spec:** `docs/superpowers/specs/2026-12-02-remove-km-gearbox-design.md`

## Global Constraints

- No dependencies, no `npm install`, no `package-lock.json`.
- Never edit `data/listings.json`, `data/instagram*`, `dist/`.
- Do not touch `scripts/sync-listings.mjs`, `scripts/lib/parse-listings.mjs`, `test/parse-listings.test.mjs`, `test/helpers.mjs`.
- Sizes in cells (`var(--u)`), never loose pixels; the facts row is `calc(3 * var(--u))` tall.
- Gate: `npm run verify` ends with `VERIFICA SUPERATA`, read unfiltered.
- Check visually at 390 px and 1440 px with `npm run dev`.

## Review Focus

- A car with no `fuel`: the row still shows two cells, the second reading "alimentazione non indicata" (existing behaviour, unchanged).
- Sorting by every remaining option still reorders cars and the first-place animation still runs.
- Phone, first car on the azure plane: the facts list renders as two rows with a top rule, no gap left by the removed rows, price still on the first screen at 390 px.
- Long fuel labels ("Elettrica/Benzina") stay on one line with ellipsis in a half-width cell at 390 px.
- The filter chips and the count line are unaffected by removing `data-km`.

---

### Task 1: Cards show two facts, no mileage sort

**Files:**
- Modify: `src/render.mjs:20` (import), `:237` (`data-km`), `:245-250` (facts), `:279` (sort option)
- Modify: `src/lib/format.mjs:87-89` (delete `formatKm`)
- Modify: `src/static/app.js:235` (delete `km` comparator)
- Modify: `src/static/site.css:862-872` (facts grid), `:1083-1084` (phone first-car rule)
- Test: `test/render.test.mjs`

**Interfaces:**
- Consumes: `renderHome({ site, listings, checkedAt })`, `sentinelSite()`, `listings`, `count()` already in `test/render.test.mjs`.
- Produces: nothing new.

- [ ] **Step 1: Write the failing test** — append to `test/render.test.mjs`:

```js
test('each car states its year and fuel only: no mileage, no gearbox, no sort by mileage', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.equal(count(markup, /<dt>Anno<\/dt>/g), count(markup, /<li class="car"/g));
  assert.equal(count(markup, /<dt>Alimentazione<\/dt>/g), count(markup, /<li class="car"/g));
  assert.equal(count(markup, /<dl class="car__facts"[^>]*>(?:(?!<\/dl>)[\s\S])*<\/dl>/g), count(markup, /<li class="car"/g));
  for (const word of ['<dt>Chilometri</dt>', '<dt>Cambio</dt>', 'km non indicati', 'cambio non indicato', 'value="km"', 'Meno chilometri', 'data-km=', '54.000 km', 'Manuale']) {
    assert.ok(!markup.includes(word), `the page still holds ${word}`);
  }
});
```

- [ ] **Step 2: Run it, expect FAIL**

Run: `node --test test/render.test.mjs`
Expected: the new test fails with "the page still holds <dt>Chilometri</dt>"; all others pass.

- [ ] **Step 3: Implement**
  - `src/render.mjs`: in `car()` keep only the `Anno` and `Alimentazione` `<div>`s, in that order; drop `data-km="…"` from the `<li>`; in `tools()` drop the `km` `<option>`; drop `formatKm` from the import on line 20.
  - `src/lib/format.mjs`: delete `formatKm` (no other caller).
  - `src/static/app.js`: delete the `km:` line from `sorters`.
  - `src/static/site.css`: `.car__facts` → `grid-template: minmax(0, 1fr) / repeat(2, minmax(0, 1fr)); height: calc(3 * var(--u));`; comment above says "The two facts are two boxes side by side". In the phone block, `div:nth-child(-n + 2) { font-weight: inherit; }` and its comment existed for the four-row table: remove them if both remaining rows already render plain label / heavy value without it (check at 390 px in Step 5), otherwise keep and reword the comment for two rows.

- [ ] **Step 4: Run it, expect PASS**

Run: `node --test test/render.test.mjs`
Expected: all tests pass, exit 0.

- [ ] **Step 5: Look at it**

`npm run dev` (background, log to scratchpad), open `http://localhost:4321` at 390 px and 1440 px. Expected: facts row on grid lines in every box, first car's price on the first phone screen, sort menu has 4 options and each reorders. Stop the server.

- [ ] **Step 6: Commit**

```bash
git add src/render.mjs src/lib/format.mjs src/static/app.js src/static/site.css test/render.test.mjs
git commit -m "Cars state year and fuel only; no mileage, no gearbox, no sort by mileage"
```

### Task 2: Documents follow

**Files:**
- Modify: `DESIGN.md:313` (car box paragraph), `DESIGN.md:374` ("Do" line), any first-screen measure in `DESIGN.md` that cites the card or facts height
- Modify: `PRODUCT.md:43`

- [ ] **Step 1: Edit**
  - `DESIGN.md:313`: "the four facts (year, km, fuel, gearbox) as a ruled table two by two, 6 cells tall" → "the two facts (year, fuel) as a ruled table of one row, two cells side by side, 3 cells tall".
  - `DESIGN.md:374`: "state year, km, fuel and gearbox for every car, in that order" → "state year and fuel for every car, in that order".
  - `grep -n -i "6 cells\|four facts\|chilometri\|gearbox\|km" DESIGN.md PRODUCT.md` and fix every remaining reference to the removed facts or the mileage sort; re-measure (do not guess) any first-screen figure that depended on the card height.
  - `PRODUCT.md:43`: "price, year, km, fuel, gearbox" → "price, year, fuel".

- [ ] **Step 2: Verify**

Run: `npm run verify`
Expected: ends with `VERIFICA SUPERATA`, exit 0.

- [ ] **Step 3: Commit**

```bash
git add DESIGN.md PRODUCT.md
git commit -m "DESIGN.md, PRODUCT.md: cars state year and fuel only"
```
