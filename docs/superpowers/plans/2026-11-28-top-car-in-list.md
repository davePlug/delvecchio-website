# Top car repeated in the list: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When the Instagram posts stand between the top car and the list, the top car stays fixed (the newest car), and the list after the posts holds every car under "Tutte le N auto".

**Architecture:** `lot()` in `src/render.mjs` renders the top car without an `id`, on an `<ol>` marked `data-fixed`, and renders every car in the list. `src/static/app.js` notices that there is no `[data-first]` and then sorts and filters the list alone. Nothing changes on a page without posts.

**Tech stack:** Node 20 built-ins only. Tests run with `node:test` through `npm run verify`.

**Spec:** `docs/superpowers/specs/2026-11-28-top-car-in-list-design.md`

## Global constraints

- No dependencies, no framework, no `package-lock.json`.
- No business facts in templates. The new texts ("Tutte le N auto", "Vedi tutte le N auto") are generic UI words, like the ones they replace.
- Never weaken a check. `checkPages` must pass on every rendered page.
- `npm run verify` must end with `VERIFICA SUPERATA`.

---

### Task 1: Markup — the top car fixed and repeated in the list

**Files:**
- Modify: `src/render.mjs`: `car()` (about line 206) and `lot()` (about lines 345 to 400)
- Test: `test/render.test.mjs`: the split test (about line 316)

**Interfaces:**
- Produces: `car(site, listing, order, { lead = order === 0, eager = order < 2, anchor = true } = {})`. `lead` gives the large photo sizes and `fetchpriority="high"`. `eager` sets `loading="eager"`. `anchor` writes `id="auto-N"`.
- Produces, in the split markup: `<ol class="cars cars--first" data-fixed>` (no `data-first`); `<p class="lot__more" data-more><a href="#altre-auto-titolo">Vedi tutte le N auto</a></p>`; `<h2 id="altre-auto-titolo" data-rest-title>Tutte le N auto</h2>`; `<ol class="cars" data-cars>` with all N cars.

- [ ] **Step 1: Write the failing test.** Replace the assertions in the split test that name "altra auto" or count cars, and add the new ones:

```js
// line 329: in the big regex, `data-first` → `data-fixed`, the link text → `Vedi tutte le 2 auto`, the heading text → `Tutte le 2 auto`
assert.equal(count(lead, /<li class="car"/g), 1, 'one car stands above the posts');
assert.equal(count(markup, /<li class="car"/g), 3, 'and it stands again in the list, with every other car');
const rest = /<section class="rest"[\s\S]*?<\/section>/.exec(markup)[0];
assert.equal(count(rest, /<li class="car"/g), 2);
assert.ok(!/<ol class="cars cars--first" data-fixed>\s*<li class="car" id=/.test(markup), 'the copy at the top has no address of its own');
for (const listing of listings) assert.equal(count(markup, new RegExp(`id="auto-${listing.number}"`, 'g')), 1);
assert.ok(!/<ol class="cars" data-cars>[\s\S]*?fetchpriority/.test(markup), 'the list fetches no photo first');
// three cars:
assert.ok(three.includes('<p class="lot__more" data-more><a href="#altre-auto-titolo">Vedi tutte le 3 auto</a></p>'));
assert.ok(three.includes('<h2 id="altre-auto-titolo" data-rest-title>Tutte le 3 auto</h2>'));
```

- [ ] **Step 2: Run it and see it fail.** Run `node --test test/render.test.mjs`. Expected: FAIL in the Instagram test (the old texts, two `<li>`).

- [ ] **Step 3: Implement.** In `car()`:

```js
function car(site, listing, order, { lead = order === 0, eager = order < 2, anchor = true } = {}) {
  ...
  const first = lead;
  ...
        loading="${eager ? 'eager' : 'lazy'}"${first ? html` fetchpriority="high"` : ''} ...
  return html`<li class="car"${anchor ? html` id="auto-${listing.number}"` : ''} data-number=...
```

In `lot()`, split case: the top `<ol>` gets `data-fixed` and `car(site, first, 0, { anchor: false })`. The list renders `ordered.map((listing, index) => car(site, listing, index, { lead: false, eager: false }))`. The link text is `Vedi tutte le ${ordered.length} auto`, and the heading is `Tutte le ${ordered.length} auto`. The page without posts keeps `data-first`, `others` and its own wording.

- [ ] **Step 4: Run it and see it pass.** Run `node --test test/render.test.mjs`. Expected: PASS. The other tests are unchanged and pass.

### Task 2: Script — sort and filter the list alone when the top is fixed

**Files:**
- Modify: `src/static/app.js`: the sort and filter section (about lines 200 to 400)

**Interfaces:**
- Consumes: `[data-fixed]` and no `[data-first]` from Task 1.

- [ ] **Step 1: Implement.**

```js
const firstPlace = document.querySelector('[data-first]');
const fixed = !firstPlace; // with the posts between, the top car stands still and only the list moves
...
if (!list || sortSelects.length === 0 || chips.length === 0) return;
const rows = fixed ? [...list.children] : [...firstPlace.children, ...list.children];
// in apply():
const firstBefore = fixed ? null : firstPlace.firstElementChild;
if (!fixed && !row.hidden && shown === 1) { ...firstPlace.append(row) } else list.append(row);
const firstNow = fixed ? null : firstPlace.firstElementChild;
// in describe(): when fixed, the heading and the link keep the page's own words; only the line about an empty class is the script's.
if (fixed) { if (restState) restState.hidden = true; return; }
// cheapest link:
(fixed ? restTitle || list : firstPlace).scrollIntoView(...)
```

- [ ] **Step 2: Check in the browser** (`npm run dev`, 390 px and 1440 px):
  - The top car never changes.
  - "Berlina" shows only berline in the list, with the count line under the table.
  - "Prezzo più basso" reorders the list.
  - "da € 2.800" scrolls to the list, sorted.
  - The console shows no errors.

### Task 3: Docs, verify, commit

**Files:**
- Modify: `DESIGN.md`: the car list, the movement section, "Don't send a car across the posts…"
- Modify: `.impeccable/surfaces/src-render-mjs.md`: append a dated note

- [ ] **Step 1:** Rewrite the lines that say the top is the first result of the order or the class, that the list is "the others", or that a car rises into the first place. When the posts stand between, the top is the newest car and stays put, and the list holds every car. Without the posts, the behaviour is as before.
- [ ] **Step 2:** Run `npm run verify`. Expected: exit 0 and `VERIFICA SUPERATA`.
- [ ] **Step 3:** Commit: `git add src/render.mjs src/static/app.js test/render.test.mjs DESIGN.md .impeccable/surfaces/src-render-mjs.md docs/superpowers/plans`, then `git commit -m "Home: top car stays fixed and is repeated in the full list"`.
