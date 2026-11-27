import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numerals } from '../src/lib/numerals.mjs';

const count = (markup, pattern) => (markup.match(pattern) ?? []).length;

test('a number is drawn digit by digit, in boxes 5 wide and 7 tall with 1 between them', () => {
  const one = numerals(7).toString();
  assert.match(one, /^<svg class="num" viewBox="0 0 5 7" width="5" height="7" data-digits="1" aria-hidden="true" focusable="false">/);
  assert.equal(count(one, /<g transform=/g), 1);

  const two = numerals('20').toString();
  assert.ok(two.includes('viewBox="0 0 11 7"') && two.includes('data-digits="2"'));
  assert.deepEqual([...two.matchAll(/<g transform="translate\((\d+) 0\)"/g)].map((match) => Number(match[1])), [0, 6]);
  assert.deepEqual([...two.matchAll(/--i: (\d+)/g)].map((match) => Number(match[1])), [0, 1], 'digits are numbered, so they can be drawn one after the other');

  assert.ok(numerals('404').toString().includes('viewBox="0 0 17 7"'));
});

test('the 1 is narrower than the other digits, so a number never stands apart from its 1 or stops short of its edge', () => {
  assert.ok(numerals(1).toString().includes('viewBox="0 0 2.5 7"'));
  const eleven = numerals(11).toString();
  assert.ok(eleven.includes('viewBox="0 0 6 7"'));
  assert.deepEqual([...eleven.matchAll(/<g transform="translate\(([\d.]+) 0\)"/g)].map((match) => Number(match[1])), [0, 3.5]);
  const nineteen = numerals(19).toString();
  assert.ok(nineteen.includes('viewBox="0 0 8.5 7"') && nineteen.includes('width="8.5"'));
  assert.deepEqual([...nineteen.matchAll(/<g transform="translate\(([\d.]+) 0\)"/g)].map((match) => Number(match[1])), [0, 3.5]);
  const twentyOne = numerals(21).toString();
  assert.ok(twentyOne.includes('viewBox="0 0 8.5 7"'), 'a number that ends in 1 is as wide as its ink');
  assert.deepEqual([...twentyOne.matchAll(/<g transform="translate\(([\d.]+) 0\)"/g)].map((match) => Number(match[1])), [0, 6]);
  // The ink of the 1 lies inside its own box: the stem from 1.5 to 2.5, the flag from 0.08.
  const one = /<path class="num__solid" d="([^"]+)"\/><path d="([^"]+)"\/>/.exec(numerals(1).toString());
  assert.equal(one[1], 'M1.38 0h1.12L1.2 2.6H.08z');
  assert.equal(one[2], 'M2 0v7');
});

test('a space is a wider gap between groups, not a digit', () => {
  const phone = numerals('334 597 3246').toString();
  assert.ok(phone.includes('viewBox="0 0 63 7"') && phone.includes('data-digits="10"'));
  assert.deepEqual([...phone.matchAll(/<g transform="translate\((\d+) 0\)"/g)].map((match) => Number(match[1])), [0, 6, 12, 20, 26, 32, 40, 46, 52, 58]);
});

test('every digit has its stroke and the length it is drawn over; the drawing holds no text', () => {
  const all = numerals('0123456789').toString();
  assert.equal(count(all, /<g transform=/g), 10);
  assert.equal(count(all, /<path d="M[^"]+"\/>/g), 10, 'one stroked path per digit');
  assert.equal(count(all, /<path class="num__solid" d="M[^"]+"\/>/g), 1, 'and the flag of the 1, which is solid');
  for (const match of all.matchAll(/--len: ([\d.]+); --steps: (\d+)/g)) {
    assert.ok(Number(match[1]) >= 7 && Number(match[1]) < 20, 'a stroke runs between 7 and 20 units');
    assert.equal(Number(match[2]), Math.round(Number(match[1])));
  }
  assert.equal(all.replace(/<[^>]+>/g, ''), '', 'screen readers get the number from the text beside it, not from here');
  assert.ok(!all.includes('pathLength'), 'lengths are measured, not normalised');
});

test('it is not a typeface: anything but digits and spaces is refused', () => {
  for (const value of ['', ' ', '12a', '€ 9.900', '<svg>', '1-2', '１２']) {
    assert.throws(() => numerals(value), /solo cifre e spazi/, `"${value}" should be refused`);
  }
  assert.doesNotThrow(() => numerals(0));
});

test('the class is the caller\'s; it is escaped like any other value', () => {
  assert.ok(numerals(3, { className: 'num num--count' }).toString().startsWith('<svg class="num num--count" '));
  assert.ok(!numerals(3, { className: '"><script>' }).toString().includes('<script>'));
});
