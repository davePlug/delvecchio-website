// HOUSE NUMERALS — the ten digits, drawn for this site and nothing else.
//
// They are built from the two elements of the firm's own mark: the pill (two
// straight bars closed by a half circle) and the diagonal. One stroke weight,
// a seventh of the height, like the mark's. Each digit lives in a box 5 wide
// and 7 tall; a path is the centre line of a stroke 1 thick, and anything that
// runs past the box is cut flat by its edge, the way the mark cuts its own
// diagonals. The diagonal falls 2 for every 1 it moves across. The 1 alone is
// narrower (2.5 wide): with a full box it would stand apart from its
// neighbours and stop short of the line a number ends on.
//
// No business facts here: these are shapes. They show numbers that already
// exist as text in the page (a count, a car's number, a phone number); the
// text stays in the page for screen readers, search and copy.

import { html, trusted } from './html.mjs';

const BOX = { width: 5, height: 7, gap: 1 };

/** Centre lines, stroked 1 thick. */
const STROKES = Object.freeze({
  0: 'M.5 2.5a2 2 0 0 1 4 0v2a2 2 0 0 1-4 0v-2z',
  1: 'M2 0v7',
  2: 'M0 .5h3a1.5 1.5 0 0 1 0 3H.5v3H5',
  3: 'M0 .5h3a1.5 1.5 0 0 1 0 3H1.5M3 3.5a1.5 1.5 0 0 1 0 3H0',
  4: 'M3.75 0v7M0 4.75h5M3.19-.5L.56 4.75',
  5: 'M5 .5H.5v3H3a1.5 1.5 0 0 1 0 3H0',
  6: 'M5 .5H2A1.5 1.5 0 0 0 .5 2v3A1.5 1.5 0 0 0 2 6.5h1a1.5 1.5 0 0 0 0-3H2A1.5 1.5 0 0 0 .5 5',
  7: 'M0 .5h4.5M4.69-.5l-4 8',
  8: 'M2 .5h1a1.5 1.5 0 0 1 0 3H2a1.5 1.5 0 0 1 0-3zM2 3.5h1a1.5 1.5 0 0 1 0 3H2a1.5 1.5 0 0 1 0-3z',
  9: 'M0 6.5h3A1.5 1.5 0 0 0 4.5 5V2A1.5 1.5 0 0 0 3 .5H2a1.5 1.5 0 0 0 0 3h1A1.5 1.5 0 0 0 4.5 2',
});

/** How wide a digit's box is, where it is not the 5 of the others. The first and last ink of a number touch the edges of its drawing. */
const WIDTHS = Object.freeze({ 1: 2.5 });

/** Solid pieces: the flag of the 1 is cut level at its foot, which a stroke cannot do. */
const FILLS = Object.freeze({
  1: 'M1.38 0h1.12L1.2 2.6H.08z',
});

/**
 * How far the longest stroke of each digit runs, in units, rounded up a little.
 * The page uses it to draw a digit along its own stroke, a unit at a time.
 * (Measured, not left to the browser's `pathLength`: Chromium leaves the last
 * stretch of a closed stroke undrawn when the length is normalised.)
 */
const LENGTHS = Object.freeze({ 0: 16.6, 1: 7, 2: 17.75, 3: 9.25, 4: 7, 5: 17.75, 6: 19.8, 7: 8.95, 8: 11.45, 9: 19.8 });

/**
 * A number drawn in the house numerals, as one inline SVG.
 *
 * `text` may hold digits and spaces; a space is a wider gap between groups
 * (a phone number). Anything else is refused: this is not a typeface.
 * The SVG is hidden from screen readers: print the same number as text beside it.
 */
export function numerals(text, { className = 'num' } = {}) {
  const value = String(text).trim();
  if (!/^\d[\d ]*$/.test(value)) throw new Error(`I numeri disegnati accettano solo cifre e spazi: "${value}".`);
  const glyphs = [];
  let x = 0;
  let index = 0;
  for (const char of value) {
    if (char === ' ') { x += BOX.gap * 2; continue; }
    const fill = FILLS[char] ? `<path class="num__solid" d="${FILLS[char]}"/>` : '';
    glyphs.push(`<g transform="translate(${x} 0)" style="--i: ${index}; --len: ${LENGTHS[char]}; --steps: ${Math.round(LENGTHS[char])}">${fill}<path d="${STROKES[char]}"/></g>`);
    x += (WIDTHS[char] ?? BOX.width) + BOX.gap;
    index += 1;
  }
  const width = x - BOX.gap;
  // Each digit is cut by its own box: the outer <svg> cuts top and bottom, and no stroke leaves its box sideways.
  return html`<svg class="${className}" viewBox="0 0 ${width} ${BOX.height}" width="${width}" height="${BOX.height}" data-digits="${index}" aria-hidden="true" focusable="false">${trusted(glyphs.join(''))}</svg>`;
}
