import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numerals } from '../src/lib/numerals.mjs';

test('a number is set as one line of type, hidden from screen readers, with the count of its digits', () => {
  assert.equal(numerals(7).toString(), '<span class="num" data-digits="1" aria-hidden="true">7</span>');
  assert.equal(numerals('20').toString(), '<span class="num" data-digits="2" aria-hidden="true">20</span>');
  assert.equal(numerals(404).toString(), '<span class="num" data-digits="3" aria-hidden="true">404</span>');
  const all = numerals('0123456789').toString();
  assert.ok(all.includes('>0123456789<') && all.includes('data-digits="10"'));
});

test('it is type, not a drawing: no picture, no clock, nothing to build', () => {
  const figure = numerals('36 900').toString();
  assert.ok(!/<svg|<path|style=|data-build/.test(figure));
  assert.ok(figure.includes('aria-hidden="true"'), 'screen readers get the number from the text beside it, not read twice');
});

test('a space parts groups of digits and is not counted as one', () => {
  const phone = numerals('334 597 3246').toString();
  assert.ok(phone.includes('>334 597 3246<') && phone.includes('data-digits="10"'));
  const price = numerals(' 11  900 ').toString();
  assert.ok(price.includes('>11 900<') && price.includes('data-digits="5"'), 'spaces at the ends go, a run of them is one');
});

test('digits and spaces only: a sign, a comma or a word is refused', () => {
  for (const value of ['', ' ', '12a', '€ 9.900', '<svg>', '1-2', '１２', '4,7']) {
    assert.throws(() => numerals(value), /solo cifre e spazi/, `"${value}" should be refused`);
  }
  assert.doesNotThrow(() => numerals(0));
});

test('the class is the caller\'s; it is escaped like any other value', () => {
  assert.ok(numerals(3, { className: 'num num--count' }).toString().startsWith('<span class="num num--count" '));
  assert.ok(!numerals(3, { className: '"><script>' }).toString().includes('<script>'));
});
