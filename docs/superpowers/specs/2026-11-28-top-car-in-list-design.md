# The top car, repeated in the list

Date: 2026-11-28. Approved by the owner by buttons the same day.

## Problem

On the home page the newest car stands alone at the top, on the azure plane. The Instagram posts stand next, and then the other cars under "Le altre 19 auto". The owner: "Whatever car is displayed at the very top needs to be repeated in the list because otherwise it's very confusing. The 1st element is very far away from the others."

## Decisions (the owner's)

1. The top car is repeated in the list below.
2. The top car stays fixed: it is always the newest car and no longer changes with the order or the class (option "Resta fissa").

## Scope

This applies only when the Instagram posts stand between the top car and the list (`split` in `lot()` in `src/render.mjs`). With no posts the first car and the others already stand together, and that page stays as it is. With one car alone there is no list, also as today.

## What the visitor sees

- **Top:** the azure plane with the newest car, as today. Under it the link reads "Vedi tutte le N auto" (N = all cars, for example 20), where today it reads "Vai alle altre 19 auto".
- **List:** after the posts the heading reads "Tutte le N auto" (today "Le altre 19 auto"). The list holds every car, the top one included; in the default order (Più recenti) the top car is the first entry. The repeated entry carries no extra mark.
- **Order and classes:** they act only on the list they stand over. The top place never changes. The count line under the table, the "Nessuna auto in questa classe" line and the line with the order and class in force work as today, counted on the list.
- **"da € 2.800" in the opening line:** as today, it sets the order to "Prezzo più basso". It now lands on the list heading and no longer touches the top place.

## Markup (`src/render.mjs`, `lot()`, split case)

- The top `<ol class="cars cars--first">` holds the newest car. Its `<li>` has no `id`, so `#auto-N` addresses are never duplicated. It keeps `data-order="0"`, the eager photo and `fetchpriority="high"`.
- The list `<ol class="cars" data-cars>` renders every car in `ordered`, each with `id="auto-N"`. The first entry's photo loads lazily, because the copy at the top has already fetched it (same file).
- The heading id stays `altre-auto-titolo`, so the existing links, CSS and tests keep their anchor. Only its text changes. The link under the top car points at it as today.
- `chips` (the classes and their counts) are counted on all cars. Today they already are.
- The top `<ol>` keeps `data-first` only when the page is not split. In the split case it gets `data-fixed` instead, so the script leaves it alone.

## Script (`src/static/app.js`, sort and filter)

- When the top place is fixed (`[data-fixed]`, or no `[data-first]`), `rows` are the list's entries only. Every visible row is placed in the list, and nothing moves into a first place. The "rise into the first place" animation does not run. The slide of the entries in the list works as today.
- The heading ("Tutte le N auto") and the link under the top car ("Vedi tutte le N auto") no longer change with the class: N is always the total, as the page writes it. The script stops rewriting them in the fixed case. How many cars a class holds is said by the count line under the table, as today ("7 auto nella classe Berlina").
- The cheapest link sets "Prezzo più basso" and scrolls to the list heading.

## Not changing

The page without posts, the empty list, the desktop table of controls, the azure plane's look, and the JSON-LD (it carries no car list today).

## Tests (`test/render.test.mjs`)

- With posts and several cars: the list contains the top car's number; `id="auto-N"` appears exactly once per car; the heading says "Tutte le N auto"; the link says "Vedi tutte le N auto"; the top `<li>` has no id; the top `<ol>` carries `data-fixed`, not `data-first`.
- The existing split-page tests are updated to the new texts. The unsplit tests stay unchanged.

## Docs

DESIGN.md (the car list, the movement section, the "first place is a window" lines), `.impeccable/surfaces/src-render-mjs.md`, and the sidecar where it describes the first place moving.
