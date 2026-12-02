// LARGE FIGURES — the numbers the page sets large: what a car costs, the
// number to call, the number of the page that is not found.
//
// They are set in the site's own typeface (Archivo, heavy), like everything
// else written on the page. Until 2026-12-02 they were drawings, built from
// the two elements of the firm's mark; the owner found them odd ("the fonts
// look weird, drawn on the fly") and asked for plain type. The stylesheet
// gives a figure the box the drawing had (`.num` in site.css), so it still
// stands on the lines of the grid.
//
// No business facts here. A figure shows a number that already stands in the
// page as text for screen readers (a price with its euro sign, a phone number
// with "Chiama il"); the figure itself is hidden from them, so the number is
// not read twice.

import { html } from './html.mjs';

/**
 * A number set large, as one line of type.
 *
 * `text` may hold digits and spaces; a space parts groups of digits (the
 * thousands of a price). Anything else is refused: a sign, a comma or a word
 * beside a figure is written by the caller, where it can be seen.
 * `data-digits` says how many digits there are, so the stylesheet can step a
 * long number down to fit its sheet.
 */
export function numerals(text, { className = 'num' } = {}) {
  const value = String(text).trim().replace(/ +/g, ' ');
  if (!/^\d[\d ]*$/.test(value)) throw new Error(`I numeri grandi accettano solo cifre e spazi: "${value}".`);
  const digits = value.replace(/ /g, '').length;
  return html`<span class="${className}" data-digits="${digits}" aria-hidden="true">${value}</span>`;
}
