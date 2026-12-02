import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHome, renderNotFound, renderPrivacy } from '../src/render.mjs';
import { checkPages, imageSize } from '../scripts/build.mjs';
import { assignNumbers, mapListing } from '../scripts/lib/parse-listings.mjs';
import { makePost, makeRawListing, makeSite } from './helpers.mjs';

function sentinelSite() {
  return makeSite({
    business: { name: 'Officina Sentinella', signName: 'Sentinella', city: 'Zzcity', tagline: 'Frase di prova.' },
    contact: { phone: '+393990001122', whatsapp: '+393990001122', email: '', instagramUrl: '', facebookUrl: '' },
    address: { street: 'Via Sentinella 1', postalCode: '00100', city: 'Zzcity', province: 'ZZ', lat: 1, lng: 2, mapsUrl: 'https://www.google.com/maps/search/?api=1&query=zz' },
    people: [{ name: 'Persona Prova', role: 'Vendita' }],
    about: { title: 'Chi siamo', paragraphs: ['Paragrafo di prova.'] },
    legal: { companyName: 'Sentinella S.r.l.', vatNumber: '12345678903', taxCode: '', rea: '', registeredOffice: '', pec: '', financeDisclaimer: '' },
    seo: { title: 'Sentinella', description: 'Descrizione di prova.' },
  });
}

const listings = assignNumbers([
  mapListing(makeRawListing()),
  mapListing(makeRawListing({ prices: { public: { price: '€ 8.900', priceRaw: 8900 } } })),
]);

const count = (markup, pattern) => (markup.match(pattern) ?? []).length;

test('pages hold no business facts of their own', () => {
  const site = sentinelSite();
  const pages = [
    renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }),
    renderPrivacy({ site }),
    renderNotFound({ site }),
  ];
  for (const markup of pages) {
    for (const leaked of ['Vecchio', '3345973246', '334 597', 'Filippis', 'Catanzaro', '88100']) {
      assert.ok(!markup.includes(leaked), `a template contains the hardcoded fact "${leaked}"`);
    }
    assert.ok(markup.includes('399 000 1122'));
  }
  assert.ok(pages[0].includes('Officina <span>Sentinella</span>'));
  assert.ok(pages[0].includes('Via Sentinella 1'));
  assert.ok(pages[0].includes('P.IVA 12345678903'));
  assert.ok(!pages[0].includes('foot__missing'));
});

test('a missing P.IVA shows as a marked gap, never as a silent omission', () => {
  const site = sentinelSite();
  site.legal.vatNumber = '';
  const pages = [
    renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }),
    renderPrivacy({ site }),
    renderNotFound({ site }),
  ];
  for (const markup of pages) {
    assert.ok(markup.includes('<span class="foot__missing">P.IVA non ancora inserita</span>'));
  }
});

test('text from the content file and from AutoScout24 is escaped', () => {
  const site = sentinelSite();
  site.business.tagline = '<script>alert("tagline")</script>';
  const hostile = assignNumbers([
    mapListing(makeRawListing({ vehicle: { make: '"><img src=x onerror=alert(1)>', model: '</h3><script>alert(2)</script>' } })),
    mapListing(makeRawListing({ vehicle: { make: 'A-"><script>alert(3)</script>', model: 'x-<b>y</b>' } })),
  ]);
  const markup = renderHome({ site, listings: hostile, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!markup.includes('<script>alert'));
  assert.ok(!markup.includes('<img src=x'));
  assert.ok(!markup.includes('<b>y</b>'), 'a name with a hyphen is escaped inside the span that keeps it whole');
  assert.ok(markup.includes('&lt;script&gt;alert(&quot;tagline&quot;)&lt;/script&gt;'));
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
});

test('the car list is in the HTML, each car with its number, link and WhatsApp message', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.equal(count(markup, /<li class="car"/g), 2);
  for (const listing of listings) {
    assert.ok(markup.includes(`id="auto-${listing.number}"`));
    assert.ok(markup.includes(`href="${listing.url}"`));
    // The car's own number is set small, "N. 1", and read out as a word.
    assert.ok(markup.includes(`<p class="car__ref"><span class="sr">Numero ${listing.number}</span><span aria-hidden="true">N. ${listing.number}</span></p>`));
  }
  assert.ok(markup.includes('https://wa.me/393990001122?text='));
  assert.ok(markup.includes(encodeURIComponent('per la n. 1: Jeep Renegade')));
  assert.ok(markup.includes('Aggiornato il 22/11 alle 20:33'), 'time is shown in Italian time');
});

test('what a car costs is set large in type, and written out beside it for screen readers', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  // The dearer of two cars of the same age stands first.
  assert.match(markup, /data-order="0"[\s\S]*?<p class="car__price" data-snap><span class="sr">Prezzo € 11\.900<\/span><span class="num num--price" data-digits="5" aria-hidden="true">11 900<\/span><span class="car__euro" aria-hidden="true">€<\/span><\/p>/);
  assert.match(markup, /data-order="1"[\s\S]*?<p class="car__price" data-snap><span class="sr">Prezzo € 8\.900<\/span><span class="num num--price" data-digits="4" aria-hidden="true">8 900<\/span>/);
  assert.ok(!/num--(lead|arrive)|--len:|data-build/.test(markup), 'no price is built: every number stands whole');
  // The digits stand in groups of three, as the price is read: a space after the thousands (asserted above: "11 900", "8 900").
  // No number on the page is a drawing any more (the owner, 2026-12-02), and no car's own number is set large: the large figures on a car are prices.
  assert.equal(count(markup, /<svg class="num/g), 0);
  assert.equal(count(markup, /class="num"[ >]/g), 0);
  // A car's words are held together, between its photograph and its two cells:
  // beside the photograph of the first car they are one column.
  assert.equal(count(markup, /<\/a>\s*<div class="car__text">\s*<div class="car__head" data-snap>[\s\S]*?<\/div>\s*<p class="car__actions">/g), 2);

  // A car with no price says so in words; one whose price came only as text shows that text.
  const [plain, textOnly] = assignNumbers([mapListing(makeRawListing()), mapListing(makeRawListing())]);
  plain.price = null;
  plain.priceText = null;
  textOnly.price = null;
  textOnly.priceText = '€ 9.500';
  const wordy = renderHome({ site: sentinelSite(), listings: [plain, textOnly], checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(wordy.includes('<p class="car__price car__price--words" data-snap>Prezzo su richiesta</p>'));
  assert.ok(wordy.includes('<p class="car__price car__price--words" data-snap><span class="sr">Prezzo </span>€ 9.500</p>'));
  assert.ok(!wordy.includes('num--price'), 'and no figure is set large for them');
  assert.match(wordy, /<h2 class="lot__total lot__total--lead" id="elenco-titolo">2 auto in vendita<\/h2>/, 'with no prices to read, the line that counts names none');
  assert.deepEqual(checkPages({ 'index.html': wordy }), []);
});

test('the promises are not repeated under the first car: they stand once, in their own section', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!markup.includes('pledges'));
  assert.ok(markup.includes('<section class="terms" id="acquisto"'));
});

test('what the numbers are for is said where the first of them stands: beside the opening lines, or under the first car on a phone', () => {
  const site = sentinelSite();
  site.texts.lotIntro = 'Riga sui numeri.';
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  // The line, the order and the classes stand twice in the page and show once (the stylesheet picks which).
  assert.match(markup, /<div class="lot__title" data-snap>[\s\S]*?<\/div>\s*<div class="tools tools--head">\s*<p class="lot__intro" data-snap>Riga sui numeri\.<\/p>\s*<div class="controls">[\s\S]*?<\/div>\s*<p class="lot__count" data-count data-snap aria-live="polite" hidden><\/p>\s*<\/div>\s*<\/div>\s*<ol class="cars cars--first" data-first>/);
  assert.match(markup, /<ol class="cars cars--first" data-first>[\s\S]*?<\/ol>\s*<div class="tools tools--under">\s*<p class="lot__intro" data-snap>Riga sui numeri\.<\/p>\s*<div class="controls">/);
  assert.equal(count(markup, /class="lot__intro"/g), 2, 'and nowhere else');
  assert.equal(count(markup, /<select data-sort>/g), 2);
  assert.equal(count(markup, /class="chip" data-class="" data-label="" aria-pressed="true">Tutte <span>2<\/span>/g), 2);
  assert.equal(count(markup, /data-controls hidden/g), 4, 'the order and the classes are hidden until the script shows them');
  // The classes and the order are one table at every width: the order is the cell after the last class, in both places.
  assert.match(markup, /<div class="tools tools--head">[\s\S]*?<div class="chips"[\s\S]*?<\/div>\s*<label class="sort" data-controls hidden>[\s\S]*?<\/label>\s*<\/div>\s*<p class="lot__count"/);
  assert.match(markup, /<div class="tools tools--under">[\s\S]*?<div class="chips"[\s\S]*?<\/div>\s*<label class="sort" data-controls hidden>[\s\S]*?<\/label>\s*<\/div>\s*<p class="lot__count"/);
  assert.match(markup, /<div class="lot__foot" data-snap>\s*<p class="lot__fine" data-snap>/, 'the foot of the list keeps the small print');
  site.texts.lotIntro = '';
  const bare = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!bare.includes('lot__intro'));
  assert.equal(count(bare, /<select data-sort>/g), 2, 'the order and the classes do not depend on the line');
});

test('the first car has a place to itself, the others a list of their own', () => {
  const cars = assignNumbers([mapListing(makeRawListing()), mapListing(makeRawListing()), mapListing(makeRawListing())]);
  const markup = renderHome({ site: sentinelSite(), listings: cars, checkedAt: '2026-11-22T19:33:00.000Z' });
  const first = /<ol class="cars cars--first" data-first>([\s\S]*?)<\/ol>/.exec(markup);
  const others = /<ol class="cars" data-cars>([\s\S]*?)<\/ol>/.exec(markup);
  assert.ok(first && others);
  assert.equal(count(first[1], /<li class="car"/g), 1);
  assert.ok(first[1].includes('data-order="0"'), 'the newest car stands first');
  assert.deepEqual([...others[1].matchAll(/data-order="(\d+)"/g)].map((match) => match[1]), ['1', '2']);
  assert.equal(count(markup, /<li class="car"/g), 3, 'no car is shown twice');
  // With nothing between the two lists they are one section, with no second heading.
  assert.match(markup, /<section class="lot" id="elenco"[^>]*>[\s\S]*?<ol class="cars cars--first" data-first>[\s\S]*?<ol class="cars" data-cars>[\s\S]*?<p class="lot__none" data-none data-snap hidden>[\s\S]*?<div class="lot__foot" data-snap>[\s\S]*?<\/section>\s*<section class="terms"/);
  assert.ok(!markup.includes('class="rest"') && !markup.includes('altre-auto-titolo'));
  assert.ok(!markup.includes('lot__more') && !markup.includes('rest__state'), 'with the two lists together nothing needs bridging');
  assert.ok(!markup.includes('lot--split'), 'and the first plane ends as the list goes on, with no ink plane over its foot');
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
});

test('one car alone stands on its plane, with nothing to sort or filter', () => {
  const site = sentinelSite();
  const one = assignNumbers([mapListing(makeRawListing())]);
  const markup = renderHome({ site, listings: one, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.equal(count(markup, /<li class="car"/g), 1);
  assert.match(markup, /<ol class="cars cars--first" data-first>\s*<li class="car"/);
  assert.ok(!markup.includes('data-cars') && !markup.includes('data-sort') && !markup.includes('class="chip"') && !markup.includes('data-none'));
  assert.equal(count(markup, /class="lot__intro"/g), 2, 'the line about the numbers stays');
  assert.match(markup, /<div class="lot__foot" data-snap>[\s\S]*?<\/section>\s*<section class="terms"/, 'and the list still closes on its small print');
  site.texts.lotIntro = '';
  assert.ok(!renderHome({ site, listings: one, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('class="tools'), 'with no line either, nothing is left of that block');
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
});

test('the count of cars is the heading of the list, in a line of type with the prices it runs between: never a drawing', () => {
  const site = sentinelSite();
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  // With no sentence of the business's own, the line that counts opens the list.
  assert.match(markup, /<div class="lot__title" data-snap>\s*<h2 class="lot__total lot__total--lead" id="elenco-titolo">2 auto in vendita, <a href="#auto-2" data-cheapest>da € 8\.900<\/a> a € 11\.900<\/h2>\s*<p class="lot__status">\s*<span class="lot__checked">Aggiornato il 22\/11 alle 20:33<\/span>\s*<span class="open" data-open-status>/);
  assert.ok(!markup.includes('lot__say'));
  assert.ok(!markup.includes('num--count') && !markup.includes('class="count'), 'the count is not drawn');
  assert.match(markup, /<main>\s*<section class="lot" id="elenco" aria-labelledby="elenco-titolo">/, 'the list opens the page');

  // The business's own sentence opens the list when there is one; the line that counts follows it, small.
  site.texts.lotTitle = 'Frase di apertura.';
  const withSentence = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.match(withSentence, /<div class="lot__title" data-snap>\s*<p class="lot__say">Frase di apertura\.<\/p>\s*<h2 class="lot__total" id="elenco-titolo">2 auto in vendita, <a href="#auto-2" data-cheapest>da € 8\.900<\/a> a € 11\.900<\/h2>\s*<p class="lot__status">/);
  assert.equal(count(withSentence, /<h2 /g), count(markup, /<h2 /g), 'the sentence is not one more heading');
  assert.deepEqual(checkPages({ 'index.html': withSentence }), []);

  // One car, or cars at one price, run between nothing.
  const one = renderHome({ site, listings: assignNumbers([mapListing(makeRawListing())]), checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(one.includes('<h2 class="lot__total" id="elenco-titolo">1 auto in vendita</h2>'));
  const same = renderHome({ site, listings: assignNumbers([mapListing(makeRawListing()), mapListing(makeRawListing())]), checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(same.includes('<h2 class="lot__total" id="elenco-titolo">2 auto in vendita</h2>'));
});

test('only the first car of the list is offered the larger photo; a compound name is kept whole', () => {
  const cars = assignNumbers([
    mapListing(makeRawListing({ vehicle: { ...makeRawListing().vehicle, make: 'Mercedes-Benz', model: 'CLA 220', firstRegistrationDate: { formatted: '10/2024', raw: '2024-10-01' } } })),
    mapListing(makeRawListing()),
    mapListing(makeRawListing()),
  ]);
  const markup = renderHome({ site: sentinelSite(), listings: cars, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.equal(count(markup, /sizes="\(min-width: 1024px\) 54vw/g), 1);
  assert.equal(count(markup, /sizes="\(min-width: 1024px\) 30vw/g), 2);
  assert.match(markup, /data-order="0"[\s\S]*?sizes="\(min-width: 1024px\) 54vw[\s\S]*?data-order="1"/, 'and it is the first one');
  assert.equal(count(markup, /1280x960\.webp 1280w/g), 3);
  assert.ok(markup.includes('<span class="nb">Mercedes-Benz</span> CLA 220<span class="sr">, scheda su AutoScout24</span>'));
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
});

test('every page stands on one sheet: the top, the content, the foot; Call and WhatsApp are fixed outside it', () => {
  const site = sentinelSite();
  const home = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const pages = [home, renderPrivacy({ site }), renderNotFound({ site })];
  for (const page of pages) {
    assert.match(page, /<div class="page"><div class="sheet">\s*<header class="top" data-snap>[\s\S]*?<\/header>\s*<main[\s\S]*?<\/main>\s*<footer class="foot" data-snap>[\s\S]*?<\/footer>\s*<\/div><\/div>\s*<div class="reach reach--bar" role="group" aria-label="Contatti">/);
    assert.equal(count(page, /<h1[\s>]/g), 1, 'one title per page');
    assert.equal(count(page, /class="reach reach--top"/g), 1);
    assert.equal(count(page, /class="reach reach--bar"/g), 1);
    assert.ok(!/data-grid|foot__grid/.test(page), 'the grid is always there: nothing puts it away');
    assert.match(page, /<head>[\s\S]*<script src="[^"]*assets\/app\.js\?v=dev" defer><\/script>[\s\S]*<\/head>/, 'the script is asked for early and runs after the page is read');
    assert.equal(count(page, /<script src=/g), 1);
  }
  // On the home page the name is the title; on the others it leads back to the home page.
  assert.match(home, /<header class="top" data-snap>\s*<nav class="menu" aria-label="Sezioni della pagina">[\s\S]*?<\/nav>\s*<div class="brand">\s*<div class="brand__text">\s*<h1 class="brand__name">Officina <span>Sentinella<\/span><\/h1>\s*<p class="brand__lead">Frase di prova\.<\/p>\s*<p class="brand__note">In sede trovi Persona Prova\.<\/p>\s*<\/div>\s*<\/div>/);
  for (const [page, href] of [[pages[1], './'], [pages[2], '/']]) {
    assert.ok(page.includes(`<p class="brand__name"><a href="${href}">Officina <span>Sentinella</span></a></p>`));
    assert.ok(!page.includes('<h1 class="brand__name">'));
  }
  // With nobody named the line is left out, not left empty.
  site.people = [];
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('brand__note'));
});

test('the logo comes from the content, with its measures; without one the name stands alone', () => {
  const site = sentinelSite();
  for (const page of [renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }), renderPrivacy({ site }), renderNotFound({ site })]) {
    assert.ok(!page.includes('brand__mark') && !page.includes('brand__home'));
  }
  site.logo = { file: 'marchio.svg', width: 214, height: 100 };
  const home = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', siteUrl: 'https://example.org/sito' });
  assert.match(home, /<div class="brand">\s*<img class="brand__mark" src="images\/marchio\.svg" width="214" height="100" alt="">\s*<div class="brand__text">/);
  assert.ok(home.includes('"logo":"https://example.org/sito/images/marchio.svg"'), 'and it is named in the structured data');
  const privacy = renderPrivacy({ site });
  assert.match(privacy, /<a class="brand__home" href="\.\/" tabindex="-1" aria-hidden="true"><img class="brand__mark" src="images\/marchio\.svg" width="214" height="100" alt=""><\/a>/);
  const lost = renderNotFound({ site, basePath: '/sito/' });
  assert.ok(lost.includes('<img class="brand__mark" src="/sito/images/marchio.svg" width="214" height="100" alt="">'), 'a 404 can be shown at any depth');
  assert.deepEqual(checkPages({ 'index.html': home, 'privacy.html': privacy, '404.html': lost }), []);
});

test('the photo of the place stands with the people and carries its focus point', () => {
  const site = sentinelSite();
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', focus: '70% 0%' }];
  const withPhoto = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.match(withPhoto, /<section class="about" id="chi-siamo"[^>]*>\s*<div class="about__text" data-snap>[\s\S]*?<\/div>\s*<figure class="place">\s*<img src="images\/sede\.jpg" [^>]*alt="La sede"[^>]*style="--focus: 70% 0%">\s*<\/figure>\s*<ul class="people">\s*<li><strong>Persona Prova<\/strong> <span>Vendita<\/span><\/li>\s*<\/ul>\s*<\/section>\s*<section class="service" id="assistenza"/, 'the people are named under the photograph of the place');
  assert.deepEqual(checkPages({ 'index.html': withPhoto }), []);

  site.photos = [{ file: 'sede.jpg', alt: 'La sede' }];
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('--focus'));

  site.photos = [];
  const withoutPhoto = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!withoutPhoto.includes('class="place"'));
  assert.match(withoutPhoto, /<div class="about__text" data-snap>[\s\S]*?<\/div>\s*<ul class="people">/, 'with no photograph the names follow the words');
});

test('a shared link shows the light copy of the photo when there is one', () => {
  const site = sentinelSite();
  site.photos = [{ file: 'sede.jpg', alt: 'La sede' }];
  const plain = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', siteUrl: 'https://esempio.test/sito' });
  assert.ok(plain.includes('<meta property="og:image" content="https://esempio.test/sito/images/sede.jpg">'));
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', share: 'sede-condivisione.jpg' }];
  const light = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', siteUrl: 'https://esempio.test/sito' });
  assert.ok(light.includes('<meta property="og:image" content="https://esempio.test/sito/images/sede-condivisione.jpg">'));
  assert.ok(light.includes('"image":"https://esempio.test/sito/images/sede-condivisione.jpg"'));
  assert.match(light, /<img src="images\/sede\.jpg" [^>]*alt="La sede"/, 'the page itself keeps the full photo');
});

test('car photos name their car, and the first one is fetched first', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const photos = [...markup.matchAll(/<a class="car__photo"[^>]*><img ([^>]+)>/g)].map((match) => match[1]);
  assert.equal(photos.length, listings.length);
  for (const attributes of photos) assert.match(attributes, /alt="[^"]+"/, 'every car photo has its name as alt');
  assert.equal(count(markup, /fetchpriority="high"/g), 1, 'only the first car\'s photo is fetched first');
  assert.match(photos[0], /fetchpriority="high"/);
});

test('the number to call is set large in groups a narrow sheet can break between, and written out', () => {
  const site = sentinelSite();
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const link = /<p class="call__number" data-snap><a href="tel:\+393990001122">([\s\S]*?)<\/a><\/p>/.exec(markup);
  assert.ok(link, 'the large number is one link to the phone');
  assert.ok(link[1].startsWith('<span class="sr">Chiama il 399 000 1122</span>'));
  assert.deepEqual([...link[1].matchAll(/<span class="num num--call" data-digits="(\d)" aria-hidden="true">(\d+)<\/span>/g)].map((match) => match[2]), ['399', '000', '1122']);

  // A number that is not a mobile is one long run: it is cut in fours, never left as one figure too wide for a phone.
  site.contact.phone = '+390961123456';
  site.contact.whatsapp = '+393990001122';
  const landline = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const groups = [...landline.matchAll(/<span class="num num--call" data-digits="(\d)" aria-hidden="true">\d+<\/span>/g)].map((match) => Number(match[1]));
  assert.ok(groups.length > 1 && groups.every((digits) => digits <= 4));
  assert.equal(groups.reduce((sum, digits) => sum + digits, 0), 10);
});

function sentinelSiteWithInstagram() {
  const site = sentinelSite();
  site.contact.instagramUrl = 'https://www.instagram.com/profilo.sentinella/';
  site.texts.instagramTitle = 'Titolo di prova';
  site.texts.instagramIntro = 'Riga di prova.';
  return site;
}

test('the Instagram posts stand after the first car and before the others, shown from the site\'s own copies', () => {
  const site = sentinelSiteWithInstagram();
  const posts = [
    makePost({ caption: 'Prima consegna.' }),
    makePost({ kind: 'video', width: 1080, height: 1920, date: '2026-09-23' }),
    makePost({ caption: '' }),
  ];
  posts[1].url = `https://www.instagram.com/reel/${posts[1].code}/`;
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts });

  // The count and the first car start the page; the posts come straight after them;
  // the whole list opens again under a heading of its own, the top car with it, before the terms.
  assert.match(markup, /<main>\s*<section class="lot lot--split" id="elenco"[^>]*>\s*<div class="lot__head lot__head--wide" data-snap>\s*<div class="lot__title" data-snap>[\s\S]*?<\/div>\s*<\/div>\s*<ol class="cars cars--first" data-fixed>\s*<li class="car"[\s\S]*?<\/ol>\s*<p class="lot__more" data-more><a class="btn btn--paper" href="#altre-auto-titolo">Vedi tutte le 2 auto<\/a><\/p>\s*<\/section>\s*<section class="feed" id="instagram" aria-labelledby="instagram-titolo">[\s\S]*?<\/section>\s*<section class="rest" aria-labelledby="altre-auto-titolo">\s*<div class="rest__head" data-snap>\s*<h2 id="altre-auto-titolo" data-rest-title>Tutte le 2 auto<\/h2>\s*<\/div>\s*<div class="tools tools--rest">[\s\S]*?<\/div>\s*<p class="intro rest__state" data-rest-state data-snap hidden><span data-rest-words><\/span><\/p>\s*<ol class="cars" data-cars>\s*<li class="car"[\s\S]*?<\/ol>\s*<p class="lot__none" data-none data-snap hidden>[\s\S]*?<div class="lot__foot" data-snap>[\s\S]*?<\/section>\s*<section class="terms" id="acquisto"/);
  // With the posts in the page the order and the classes stand once, over the cars they govern, and nowhere above the posts.
  assert.equal(count(markup, /<select data-sort>/g), 1);
  assert.equal(count(markup, /class="tools tools--(head|under)"/g), 0);
  assert.ok(!markup.includes('data-change'), 'no way back is needed: the order and the classes are right there');
  const lead = /<section class="lot lot--split" id="elenco"[\s\S]*?<\/section>/.exec(markup)[0];
  assert.equal(count(lead, /<li class="car"/g), 1, 'one car stands above the posts');
  assert.ok(!lead.includes('lot__foot'), 'and the small print waits for the end of the list');
  assert.equal(count(markup, /<li class="car"/g), 3, 'and it stands again in the list, with every other car');
  const rest = /<section class="rest"[\s\S]*?<\/section>/.exec(markup)[0];
  assert.equal(count(rest, /<li class="car"/g), 2);
  assert.ok(!/<ol class="cars cars--first" data-fixed>\s*<li class="car" id=/.test(markup), 'the copy at the top has no address of its own');
  for (const listing of listings) assert.equal(count(markup, new RegExp(`id="auto-${listing.number}"`, 'g')), 1);
  assert.ok(!/<ol class="cars" data-cars>[\s\S]*?fetchpriority/.test(markup), 'the list fetches no photo first');
  const three = renderHome({ site, listings: assignNumbers([mapListing(makeRawListing()), mapListing(makeRawListing()), mapListing(makeRawListing())]), checkedAt: '2026-11-22T19:33:00.000Z', posts });
  // A button under the top car leads to the whole list and says how many cars it holds; its heading says the same.
  assert.ok(three.includes('<p class="lot__more" data-more><a class="btn btn--paper" href="#altre-auto-titolo">Vedi tutte le 3 auto</a></p>'));
  assert.ok(three.includes('<h2 id="altre-auto-titolo" data-rest-title>Tutte le 3 auto</h2>'));
  // The list is far down, so the count in the opening lines leads to it too; with no posts between, the list is right there and the count is plain words.
  assert.match(three, /<h2 class="lot__total[^"]*" id="elenco-titolo"><a href="#altre-auto-titolo">3 auto in vendita<\/a>/);
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('<a href="#altre-auto-titolo">'), 'no posts: nothing to jump over');
  // The line that speaks when a class leaves no other car is the script's to show.
  assert.equal(count(three, /data-rest-state data-snap hidden/g), 1);
  assert.deepEqual(checkPages({ 'index.html': three }), []);
  assert.ok(markup.includes('<h2 id="instagram-titolo">Titolo di prova</h2>'));
  assert.ok(markup.includes('<p class="intro">Riga di prova.</p>'));
  assert.equal(count(markup, /<li class="post"/g), 3);
  for (const post of posts) {
    assert.ok(markup.includes(`src="instagram/${post.image}" width="${post.width}" height="${post.height}"`), 'the photo is the site\'s own copy, with its measures');
    assert.equal(count(markup, new RegExp(`href="${post.url}"`, 'g')), 1, 'the photo is the one link to the post');
  }
  assert.ok(!/cdninstagram|fbcdn/.test(markup), 'nothing is loaded from Instagram');
  assert.ok(markup.includes('<time datetime="2026-11-20">20 novembre 2026</time>'));
  assert.ok(markup.includes('Video, <time datetime="2026-09-23">23 settembre 2026</time>'), 'a video says so');
  // The photo says what it is for image search: whose post, what kind, which day; what was written under the post follows it in the link's name.
  assert.equal(count(markup, /alt="Officina Sentinella, foto su Instagram del 20 novembre 2026"/g), 2);
  assert.equal(count(markup, /alt="Officina Sentinella, video su Instagram del 23 settembre 2026"/g), 1);
  assert.ok(!/<img src="instagram\/[^>]*alt=""/.test(markup), 'no post photo is left without words');
  assert.ok(markup.includes('<span class="sr">: Prima consegna.</span>'), 'what was written under a post names its link');
  assert.equal(count(markup, /<span class="sr">: /g), 2, 'a post with no caption is named by its photo alone');
  assert.ok(!markup.includes('post__text'), 'under a photo stands the day and nothing else');
  assert.equal(count(markup, /<p class="post__date">/g), 3);
  assert.match(markup, /<a class="btn btn--paper feed__follow" href="https:\/\/www\.instagram\.com\/profilo\.sentinella\/" target="_blank" rel="noopener">Seguici su Instagram <span class="feed__handle">@profilo\.sentinella<\/span>/);
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
  for (const leaked of ['Vecchio', '3345973246', 'Filippis', 'Catanzaro', '_scuderiadelvecchio_']) {
    assert.ok(!markup.includes(leaked), `a template contains the hardcoded fact "${leaked}"`);
  }

  // The title is optional; the sentence too.
  site.texts.instagramTitle = '';
  site.texts.instagramIntro = '';
  const plain = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts });
  assert.ok(plain.includes('<h2 id="instagram-titolo">Su Instagram</h2>'));
  assert.ok(!/<div class="feed__head" data-snap>[\s\S]*?class="intro"[\s\S]*?<\/div>\s*<ol class="posts">/.test(plain));
});

test('with no posts, or no profile address, the page is the one without the section', () => {
  const site = sentinelSiteWithInstagram();
  const without = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!without.includes('class="feed"') && !without.includes('id="instagram"'));
  assert.equal(renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts: [] }), without);
  assert.match(without, /<section class="lot" id="elenco"[\s\S]*?<\/section>\s*<section class="terms" id="acquisto"/);
  assert.ok(!without.includes('class="rest"'), 'and the car list is one section again');

  site.contact.instagramUrl = '';
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts: [makePost()] }).includes('class="feed"'));
});

test('text read on Instagram is escaped', () => {
  const site = sentinelSiteWithInstagram();
  const posts = [makePost({ caption: '"><img src=x onerror=alert(1)><script>alert(2)</script>' })];
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts });
  assert.ok(!markup.includes('<script>alert') && !markup.includes('<img src=x'));
  assert.ok(markup.includes('&quot;&gt;&lt;img src=x onerror=alert(1)&gt;'));
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
});

test('an empty lot still gives the visitor a way forward', () => {
  const site = sentinelSite();
  site.texts.lotTitle = 'Frase di apertura.';
  const markup = renderHome({ site, listings: [], checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(markup.includes('In questo momento l\'elenco è vuoto') || markup.includes('In questo momento l&#39;elenco è vuoto'));
  assert.ok(markup.includes('tel:+393990001122'));
  assert.ok(!markup.includes('<li class="car"'));
  assert.ok(markup.includes('<h2 class="lot__total lot__total--lead" id="elenco-titolo">Auto in vendita</h2>'), 'the heading counts nothing');
  assert.ok(!markup.includes('lot__say'), 'and the sentence about cars and prices waits for a car');
  assert.ok(!markup.includes('data-sort') && !markup.includes('class="chip"'), 'and there is nothing to sort or filter');

  // The posts, when there are any, still follow.
  const withPosts = renderHome({ site: sentinelSiteWithInstagram(), listings: [], checkedAt: '2026-11-22T19:33:00.000Z', posts: [makePost()] });
  assert.match(withPosts, /<section class="lot lot--empty" id="elenco"[\s\S]*?<\/section>\s*<section class="feed" id="instagram"[\s\S]*?<\/section>\s*<section class="terms"/);
  assert.ok(!withPosts.includes('class="rest"'));
});

test('one car and the posts: the car, its small print, then the posts', () => {
  const markup = renderHome({ site: sentinelSiteWithInstagram(), listings: assignNumbers([mapListing(makeRawListing())]), checkedAt: '2026-11-22T19:33:00.000Z', posts: [makePost()] });
  assert.match(markup, /<ol class="cars cars--first" data-first>[\s\S]*?<\/ol>[\s\S]*?<div class="lot__foot" data-snap>[\s\S]*?<\/section>\s*<section class="feed" id="instagram"[\s\S]*?<\/section>\s*<section class="terms"/);
  assert.ok(!markup.includes('class="rest"') && !markup.includes('data-cars'));
  assert.ok(!markup.includes('lot__more') && !markup.includes('rest__state'), 'and there are no others to lead to');
});

test('the page that is not found sets its number large and leads back to the cars', () => {
  const markup = renderNotFound({ site: sentinelSite(), basePath: '/sito/' });
  assert.ok(markup.includes('<p class="lost"><span class="num num--lost" data-digits="3" aria-hidden="true">404</span></p>'));
  assert.ok(markup.includes('<h1>Pagina non trovata</h1>'));
  assert.ok(markup.includes('<a class="btn btn--ink" href="/sito/#elenco">Vai alle auto in vendita</a>'));
  assert.ok(markup.includes('<meta name="robots" content="noindex">'));
});

test('finished pages pass the page checks; the checks catch the usual breakage', () => {
  const site = sentinelSite();
  const pages = {
    'index.html': renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', siteUrl: 'https://example.org/sito' }),
    'privacy.html': renderPrivacy({ site, siteUrl: 'https://example.org/sito' }),
    '404.html': renderNotFound({ site, basePath: '/sito/' }),
  };
  assert.deepEqual(checkPages(pages), []);
  const bad = {
    'a.html': '<iframe src="https://www.google.com/maps/embed"></iframe>',
    'b.html': '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody">',
    'c.html': '<script src="https://www.googletagmanager.com/gtag/js"></script>',
    'd.html': '<img src="/images/sede.jpg">',
    'e.html': '<img src="x.jpg" onerror="alert(1)">',
    'f.html': '<img src="https://evil.example/a.jpg">',
    'g.html': '<a href="http://example.org">x</a>',
  };
  for (const [file, markup] of Object.entries(bad)) {
    assert.notDeepEqual(checkPages({ [file]: markup }), [], `${file} should be refused`);
  }
});

test('reads image sizes from file headers', () => {
  const png = Buffer.alloc(32);
  png.writeUInt32BE(0x89504e47, 0);
  png.writeUInt32BE(640, 16);
  png.writeUInt32BE(480, 20);
  assert.deepEqual(imageSize(png), { width: 640, height: 480 });
  assert.equal(imageSize(Buffer.from('not an image at all, just text padding here')), null);
});

test('the structured data says between which prices the cars on sale run, read from the cars themselves', () => {
  const site = sentinelSite();
  const read = (markup) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(markup)[1]);
  assert.equal(read(renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' })).priceRange, '€ 8.900 – € 11.900');
  assert.equal(read(renderHome({ site, listings: listings.slice(0, 1), checkedAt: '2026-11-22T19:33:00.000Z' })).priceRange, '€ 11.900', 'one price is a range of one');
  assert.ok(!('priceRange' in read(renderHome({ site, listings: [], checkedAt: '2026-11-22T19:33:00.000Z' }))), 'no cars, no range');
});

test('the Google score is a stamp above the sentence: set large, written out, a link to Google; with no score, no stamp', () => {
  const reviews = { rating: 4.7, count: 49, url: 'https://www.google.com/search?q=Officina+Prova', checked: '2026-12-02' };
  const site = makeSite({ reviews, texts: { ...makeSite().texts, lotTitle: 'Frase di apertura.' } });
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.equal(count(markup, /class="score"/g), 1);
  assert.ok(markup.indexOf('class="score"') < markup.indexOf('class="lot__say"'), 'before the sentence');
  assert.ok(markup.includes('href="https://www.google.com/search?q=Officina+Prova" target="_blank" rel="noopener"'));
  assert.ok(markup.includes('<span class="sr">4,7 su 5 su Google, 49 recensioni</span>'), 'the score in words for a screen reader');
  assert.ok(markup.includes('49 recensioni su Google'));
  assert.equal(count(markup, /<span class="num num--score" aria-hidden="true">4,7<\/span>/g), 1, 'the score set large, once, hidden from screen readers');
  assert.ok(/<rect x="-0.5" y="-0.5" width="57.50"/.test(markup), 'four stars and seven tenths of the fifth are filled');

  const five = renderHome({ site: makeSite({ reviews: { ...reviews, rating: 5, count: 1 } }), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(five.includes('5,0 su 5 su Google, 1 recensione<'), 'a round score keeps its tenth; one review is one');

  for (const without of [makeSite(), makeSite({ reviews: { rating: '', count: '', url: '', checked: '' } })]) {
    assert.ok(!renderHome({ site: without, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('class="score'), 'no score, no stamp');
  }
});

test('each car states its year and fuel only: no mileage, no gearbox, no sort by mileage', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const cars = count(markup, /<li class="car"/g);
  assert.equal(count(markup, /<dt>Anno<\/dt>/g), cars);
  assert.equal(count(markup, /<dt>Alimentazione<\/dt>/g), cars);
  assert.equal(count(markup, /<dl class="car__facts"[^>]*>(?:(?!<\/dl>)[\s\S])*<\/dl>/g), cars);
  for (const word of ['<dt>Chilometri</dt>', '<dt>Cambio</dt>', 'km non indicati', 'cambio non indicato', 'value="km"', 'Meno chilometri', 'data-km=', '54.000 km', 'Manuale']) {
    assert.ok(!markup.includes(word), `the page still holds ${word}`);
  }
});

test('a shared link states the photo\'s measures and what it shows', () => {
  const site = sentinelSite();
  const at = { listings, checkedAt: '2026-11-22T19:33:00.000Z', siteUrl: 'https://esempio.test/sito' };
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', width: 1600, height: 1000, share: 'sede-condivisione.jpg', shareWidth: 1200, shareHeight: 758 }];
  const light = renderHome({ site, ...at });
  assert.ok(light.includes('<meta property="og:image:width" content="1200">'), 'the measures are the light copy\'s');
  assert.ok(light.includes('<meta property="og:image:height" content="758">'));
  assert.ok(light.includes('<meta property="og:image:alt" content="La sede">'));
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', width: 1600, height: 1000 }];
  const full = renderHome({ site, ...at });
  assert.ok(full.includes('<meta property="og:image:width" content="1600">'));
  assert.ok(full.includes('<meta property="og:image:height" content="1000">'));
  site.photos = [{ file: 'sede.jpg', alt: 'La sede' }];
  const unmeasured = renderHome({ site, ...at });
  assert.ok(!unmeasured.includes('og:image:width'), 'no measures are written that were not read');
  assert.ok(unmeasured.includes('<meta property="og:image:alt" content="La sede">'));
  const local = renderHome({ site, listings, checkedAt: at.checkedAt });
  assert.ok(!local.includes('og:image'), 'without the site address there is no shared picture at all');
});

test('the business data points to its map', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(markup.includes('"hasMap":"https://www.google.com/maps/search/?api=1&query=zz"'));
  const site = sentinelSite();
  site.address.mapsUrl = '';
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('hasMap'));
});

test('every page offers an icon for the home screen of an iPhone', () => {
  const pages = {
    'index.html': renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' }),
    'privacy.html': renderPrivacy({ site: sentinelSite() }),
    '404.html': renderNotFound({ site: sentinelSite() }),
  };
  for (const [name, markup] of Object.entries(pages)) {
    assert.match(markup, /<link rel="apple-touch-icon" href="[^"]*assets\/apple-touch-icon\.png">/, name);
  }
});
