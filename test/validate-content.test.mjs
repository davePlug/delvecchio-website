import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidPartitaIva, parseRange, validateContent } from '../scripts/lib/validate-content.mjs';
import { makeSite } from './helpers.mjs';

const hasError = (result, fragment) => result.errors.some((message) => message.includes(fragment));

test('a complete site passes; a missing P.IVA is a warning, not an error', () => {
  const result = validateContent(makeSite());
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings.some((message) => message.includes('Partita IVA')));
});

test('catches a paste that dropped whole sections', () => {
  const site = makeSite();
  delete site.hours;
  delete site.legal;
  const result = validateContent(site);
  assert.ok(hasError(result, '"hours"'));
  assert.ok(hasError(result, '"legal"'));
});

test('checks opening hours', () => {
  assert.deepEqual(parseRange('09:00-13:00'), [540, 780]);
  assert.equal(parseRange('9-13'), null);
  assert.equal(parseRange('13:00-09:00'), null);
  const bad = makeSite();
  bad.hours = { ...bad.hours, monday: ['9-13'], tuesday: ['15:30-19:30', '09:00-13:00'], wednesday: 'chiuso' };
  const result = validateContent(bad);
  assert.ok(hasError(result, 'hours.monday'));
  assert.ok(hasError(result, 'hours.tuesday'));
  assert.ok(hasError(result, 'hours.wednesday'));
});

test('checks closures', () => {
  const site = makeSite();
  site.hours.closures = [{ date: '25/12/2026', reason: 'Natale' }, { date: '2026-12-26', reason: '' }];
  const result = validateContent(site);
  assert.ok(hasError(result, 'closures[0].date'));
  assert.ok(hasError(result, 'closures[1].reason'));
});

test('checks the phone number format', () => {
  const site = makeSite();
  site.contact.phone = '334 597 3246';
  assert.ok(hasError(validateContent(site), 'contact.phone'));
});

test('checks the Partita IVA check digit', () => {
  assert.equal(isValidPartitaIva('12345678903'), true);
  assert.equal(isValidPartitaIva('12345678901'), false);
  assert.equal(isValidPartitaIva('1234567890'), false);
  const site = makeSite();
  site.legal.vatNumber = '12345678901';
  assert.ok(hasError(validateContent(site), 'Partita IVA'));
  site.legal.vatNumber = '12345678903';
  const result = validateContent(site);
  assert.deepEqual(result.errors, []);
  assert.ok(!result.warnings.some((message) => message.includes('Partita IVA')));
});

test('refuses HTML and leftover placeholder text', () => {
  const site = makeSite();
  site.about.paragraphs = ['<b>Benvenuti</b>'];
  site.business.tagline = 'TODO scrivere';
  const result = validateContent(site);
  assert.ok(hasError(result, 'HTML'));
  assert.ok(hasError(result, 'provvisorio'));
});

test('checks photos: name, format, description, existence', () => {
  const site = makeSite();
  site.photos = [
    { file: 'IMG_1234.HEIC', alt: 'Sede' },
    { file: 'Foto Sede.jpg', alt: 'Sede' },
    { file: 'sede.jpg', alt: '' },
    { file: 'officina.jpg', alt: 'Officina' },
  ];
  const result = validateContent(site, { imageExists: (file) => file === 'sede.jpg' });
  assert.ok(hasError(result, 'HEIC'));
  assert.ok(hasError(result, 'photos[1].file'));
  assert.ok(hasError(result, 'photos[2].alt'));
  assert.ok(hasError(result, 'non trovo "officina.jpg"'));
});

test('checks the focus point of a photo', () => {
  const site = makeSite();
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', focus: '70% 0%' }];
  assert.deepEqual(validateContent(site).errors, []);
  for (const focus of ['center', '70 0', '120% 0%', '70%', '70% 0%; color: red', 70]) {
    site.photos[0].focus = focus;
    assert.ok(hasError(validateContent(site), 'photos[0].focus'), `"${focus}" should be refused`);
  }
  site.photos[0].focus = '';
  assert.deepEqual(validateContent(site).errors, []);
});

test('a photo may name a light copy for link previews: a JPG or PNG that exists', () => {
  const site = makeSite();
  const exists = (file) => ['sede.jpg', 'sede-condivisione.jpg'].includes(file);
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', share: 'sede-condivisione.jpg' }];
  assert.deepEqual(validateContent(site, { imageExists: exists }).errors, []);
  for (const share of ['Sede.JPG', 'sede.webp', 'sede condivisione.jpg', 7]) {
    site.photos[0].share = share;
    assert.ok(hasError(validateContent(site, { imageExists: exists }), 'photos[0].share'), `"${share}" should be refused`);
  }
  site.photos[0].share = 'altra.jpg';
  assert.ok(hasError(validateContent(site, { imageExists: exists }), 'non trovo "altra.jpg"'));
  site.photos[0].share = '';
  assert.deepEqual(validateContent(site, { imageExists: exists }).errors, []);
});

test('the logo is optional: a file name in content/images, a drawing or a picture', () => {
  const site = makeSite();
  const exists = { imageExists: (file) => file === 'logo.svg' || file === 'sede.jpg' };
  assert.deepEqual(validateContent(site, exists).errors, [], 'absent is fine');
  site.business.logo = '';
  assert.deepEqual(validateContent(site, exists).errors, [], 'empty is fine');
  site.business.logo = 'logo.svg';
  assert.deepEqual(validateContent(site, exists).errors, []);
  for (const logo of ['Logo.svg', 'logo.jpg', '../logo.svg', 'images/logo.svg', 'logo.svg?x=1', 'logo', 7, ['logo.svg']]) {
    site.business.logo = logo;
    assert.ok(hasError(validateContent(site, exists), 'business.logo'), `"${logo}" should be refused`);
  }
  site.business.logo = 'marchio.png';
  assert.ok(hasError(validateContent(site, exists), 'non trovo "marchio.png"'));
});

test('items to confirm with the business surface as warnings', () => {
  const site = makeSite({ _toConfirm: ['Orario del mattino'] });
  const result = validateContent(site);
  assert.ok(result.warnings.some((message) => message.includes('Orario del mattino')));
});

test('the sentence that opens the car list is optional, short plain text', () => {
  const site = makeSite();
  assert.deepEqual(validateContent(site).errors, [], 'absent is fine');
  site.texts.lotTitle = '';
  assert.deepEqual(validateContent(site).errors, [], 'empty is fine');
  site.texts.lotTitle = 'Prima il prezzo.';
  assert.deepEqual(validateContent(site).errors, []);
  site.texts.lotTitle = 'x'.repeat(91);
  assert.ok(hasError(validateContent(site), 'texts.lotTitle'), 'a headline, not a paragraph');
  site.texts.lotTitle = 7;
  assert.ok(hasError(validateContent(site), 'texts.lotTitle'));
  site.texts.lotTitle = '<b>Prima il prezzo</b>';
  assert.ok(validateContent(site).errors.length > 0, 'and no HTML in it');
});

test('the two lines of the Instagram section are optional, short plain text', () => {
  const site = makeSite();
  assert.deepEqual(validateContent(site).errors, [], 'absent is fine');
  site.texts.instagramTitle = '';
  site.texts.instagramIntro = '';
  assert.deepEqual(validateContent(site).errors, [], 'empty is fine');
  site.texts.instagramTitle = 'Su Instagram';
  site.texts.instagramIntro = 'Le ultime consegne.';
  assert.deepEqual(validateContent(site).errors, []);
  site.texts.instagramTitle = 'x'.repeat(61);
  assert.ok(hasError(validateContent(site), 'texts.instagramTitle'));
  site.texts.instagramTitle = 7;
  assert.ok(hasError(validateContent(site), 'texts.instagramTitle'));
  site.texts.instagramTitle = 'Su Instagram';
  site.texts.instagramIntro = '<b>Le ultime consegne</b>';
  assert.ok(hasError(validateContent(site), 'texts.instagramIntro'));
});

test('the Google score is optional; when there is one, every part of it is checked', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  const site = makeSite();
  assert.deepEqual(validateContent(site, { now }).errors, [], 'absent is fine');
  site.reviews = { rating: '', count: '', url: '', checked: '' };
  assert.deepEqual(validateContent(site, { now }).errors, [], 'an empty score is fine: no stamp');
  site.reviews = { rating: 4.7, count: 49, url: 'https://www.google.com/search?q=Scuderia+Del+Vecchio', checked: '2026-12-02' };
  const fresh = validateContent(site, { now });
  assert.deepEqual(fresh.errors, []);
  assert.ok(!fresh.warnings.some((message) => message.includes('reviews')), 'a score read today raises nothing');
  for (const rating of [0, 5.5, 4.75, '4,7', '4.7']) {
    assert.ok(hasError(validateContent({ ...site, reviews: { ...site.reviews, rating } }, { now }), 'reviews.rating'), `refuses ${JSON.stringify(rating)}`);
  }
  assert.deepEqual(validateContent({ ...site, reviews: { ...site.reviews, rating: 1.1 } }, { now }).errors, [], 'one decimal, whatever its floating point');
  for (const count of [0, 4.5, '49']) {
    assert.ok(hasError(validateContent({ ...site, reviews: { ...site.reviews, count } }, { now }), 'reviews.count'), `refuses ${JSON.stringify(count)}`);
  }
  for (const url of ['', 'http://www.google.com/search?q=x', 'https://www.recensioni-finte.it/', 'https://www.google.com/search?q="x"']) {
    assert.ok(hasError(validateContent({ ...site, reviews: { ...site.reviews, url } }, { now }), 'reviews.url'), `refuses ${url}`);
  }
  for (const url of ['https://www.google.it/maps/place/x', 'https://maps.app.goo.gl/AbC123', 'https://g.page/r/abc/review']) {
    assert.deepEqual(validateContent({ ...site, reviews: { ...site.reviews, url } }, { now }).errors, [], `accepts ${url}`);
  }
  assert.ok(hasError(validateContent({ ...site, reviews: { ...site.reviews, checked: '' } }, { now }), 'reviews.checked'), 'says when it was read');
  assert.ok(hasError(validateContent({ ...site, reviews: { ...site.reviews, checked: '2027-01-10' } }, { now }), 'reviews.checked'), 'not in the future');
  const stale = validateContent({ ...site, reviews: { ...site.reviews, checked: '2026-08-01' } }, { now });
  assert.deepEqual(stale.errors, []);
  assert.ok(stale.warnings.some((message) => message.includes('ricontrollalo')), 'an old score asks to be read again');
});
