# Remove mileage and gearbox from the car cards

Date: 2026-12-02. Requested by the owner.

## Goal

Every car on the site shows its year and fuel only. Mileage ("Chilometri") and gearbox ("Cambio") are no longer shown anywhere on the page, and the list can no longer be sorted by mileage.

## Decisions

- **Page only.** `scripts/sync-listings.mjs` and `scripts/lib/parse-listings.mjs` keep reading `km` and `gearbox` into `data/listings.json`. Nothing in the sync, its guards or its tests changes. Showing them again later means restoring the markup, nothing else.
- **Sort by mileage goes too** (owner's choice): a sort by a number the card does not show would make no sense to the visitor.
- **Two facts on one row** (owner's choice): Anno | Alimentazione side by side, one row of two cells, 3 cells tall instead of 6.

## Changes

1. `src/render.mjs`, `car()`:
   - remove the `Chilometri` and `Cambio` rows from `<dl class="car__facts">`; keep `Anno` then `Alimentazione`;
   - remove the `data-km` attribute from `<li class="car">`.
   - `tools()`: remove `<option value="km">Meno chilometri</option>`.
   - remove the `formatKm` import; `formatKm` has no other caller and no test, so delete it from `src/lib/format.mjs` too.
2. `src/static/app.js`: remove the `km` comparator from the sort table.
3. `src/static/site.css`:
   - `.car__facts`: `grid-template: minmax(0, 1fr) / repeat(2, minmax(0, 1fr))`, `height: calc(3 * var(--u))`; update the comment ("The two facts are two boxes, side by side").
   - Phone rule for the first car (`.cars--first .car .car__facts div:nth-child(-n + 2)` and the comment above it): check it still reads right with two rows; drop the selector if it only existed for the four-row table.
4. `DESIGN.md`: the car-box paragraph (four facts, two by two, 6 cells tall) and the "Do" line (year, km, fuel and gearbox) say two facts, year and fuel, one row, 3 cells tall. Any first-screen measures that depend on the card height are re-measured, not guessed.
5. `PRODUCT.md`: the stock-grid line drops km and gearbox, and the sort mention stays generic.
6. Test: add one to the existing render/page tests asserting the built home page has no `Chilometri`, no `Cambio` label, no `value="km"` and no `data-km`, and still has `Anno` and `Alimentazione` for every car.

## Unchanged

`data/listings.json`, the sync, the parser and its tests, the WhatsApp message (it names the number, the car and the price only), structured data, the workflows.

## Verification

- `npm run verify` ends with `VERIFICA SUPERATA`.
- `npm run dev`, look at the home page at 390 px and 1440 px: the facts row sits on the grid lines, the first car's price is still on the first screen on a phone, the sort menu has no mileage option and sorting still works.
