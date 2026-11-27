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
    // The number is drawn, and it is also there as words.
    assert.match(markup, new RegExp(`<p class="car__num" data-snap><span class="sr">Numero ${listing.number}</span><span class="car__n" aria-hidden="true">N\\.</span><svg class="num" [^>]*data-digits="1" aria-hidden="true"`));
  }
  assert.ok(markup.includes('https://wa.me/393990001122?text='));
  assert.ok(markup.includes(encodeURIComponent('per la n. 1: Jeep Renegade')));
  assert.ok(markup.includes('Aggiornato il 22/11 alle 20:33'), 'time is shown in Italian time');
});

test('what the numbers are for is said where the first of them stands: beside the count, or under the first car on a phone', () => {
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
  // Each is written in the order it is seen in: beside the count the order is the last cell of the table, on a phone it comes first.
  assert.match(markup, /<div class="tools tools--head">[\s\S]*?<div class="chips"[\s\S]*?<\/div>\s*<label class="sort" data-controls hidden>[\s\S]*?<\/label>\s*<\/div>\s*<p class="lot__count"/);
  assert.match(markup, /<div class="tools tools--under">[\s\S]*?<div class="controls">\s*<label class="sort" data-controls hidden>[\s\S]*?<\/label>\s*<div class="chips"/);
  assert.match(markup, /<div class="lot__foot" data-snap>\s*<p class="lot__fine">/, 'the foot of the list keeps the small print');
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

test('the count of cars is the heading of the list: drawn large, and written out', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.match(markup, /<h2 class="count" id="elenco-titolo"><span class="count__figure"><span class="sr">2<\/span><svg class="num num--count" viewBox="0 0 5 7" [^>]*data-digits="1" aria-hidden="true" focusable="false">[\s\S]*?<\/svg><\/span> <span class="count__words">auto in vendita<\/span><\/h2>/);
  // The heading, read as text, is the plain sentence.
  const heading = /<h2 class="count"[^>]*>([\s\S]*?)<\/h2>/.exec(markup)[1].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '');
  assert.equal(heading, '2 auto in vendita');
  assert.match(markup, /<main>\s*<section class="lot" id="elenco" aria-labelledby="elenco-titolo">/, 'the list opens the page');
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
    assert.match(page, /<p class="foot__grid" data-grid-switch hidden><button type="button" aria-pressed="true">Griglia<\/button><\/p>/, 'the grid switch is hidden until the script shows it');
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

test('the number to call is drawn in groups a narrow sheet can break between, and written out', () => {
  const site = sentinelSite();
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const link = /<p class="call__number" data-snap><a href="tel:\+393990001122">([\s\S]*?)<\/a><\/p>/.exec(markup);
  assert.ok(link, 'the drawn number is one link to the phone');
  assert.ok(link[1].startsWith('<span class="sr">Chiama il 399 000 1122</span>'));
  assert.deepEqual([...link[1].matchAll(/<svg class="num num--call" [^>]*data-digits="(\d)"/g)].map((match) => match[1]), ['3', '3', '4']);

  // A number that is not a mobile is one long run: it is cut in fours, never left as one drawing too wide for a phone.
  site.contact.phone = '+390961123456';
  site.contact.whatsapp = '+393990001122';
  const landline = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  const groups = [...landline.matchAll(/<svg class="num num--call" [^>]*data-digits="(\d)"/g)].map((match) => Number(match[1]));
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
  // the other cars open again under a heading of their own, before the terms.
  assert.match(markup, /<main>\s*<section class="lot" id="elenco"[^>]*>\s*<div class="lot__head" data-snap>[\s\S]*?<ol class="cars cars--first" data-first>\s*<li class="car"[\s\S]*?<\/ol>\s*<div class="tools tools--under">[\s\S]*?<\/div>\s*<p class="lot__more" data-more><a href="#altre-auto-titolo">Vai all&#39;altra auto<\/a><\/p>\s*<\/section>\s*<section class="feed" id="instagram" aria-labelledby="instagram-titolo">[\s\S]*?<\/section>\s*<section class="rest" aria-labelledby="altre-auto-titolo">\s*<div class="rest__head" data-snap>\s*<h2 id="altre-auto-titolo" data-rest-title>L&#39;altra auto<\/h2>\s*<p class="intro rest__state" data-rest-state hidden><span data-rest-words><\/span> <a href="#elenco" data-change>Cambia ordine o classe<\/a><\/p>\s*<\/div>\s*<ol class="cars" data-cars>\s*<li class="car"[\s\S]*?<\/ol>\s*<p class="lot__none" data-none data-snap hidden>[\s\S]*?<div class="lot__foot" data-snap>[\s\S]*?<\/section>\s*<section class="terms" id="acquisto"/);
  const lead = /<section class="lot" id="elenco"[\s\S]*?<\/section>/.exec(markup)[0];
  assert.equal(count(lead, /<li class="car"/g), 1, 'one car stands above the posts');
  assert.ok(!lead.includes('lot__foot'), 'and the small print waits for the end of the list');
  assert.equal(count(markup, /<li class="car"/g), 2);
  const three = renderHome({ site, listings: assignNumbers([mapListing(makeRawListing()), mapListing(makeRawListing()), mapListing(makeRawListing())]), checkedAt: '2026-11-22T19:33:00.000Z', posts });
  // The posts stand between the order and classes and most of the cars they govern: a link
  // under the first car leads to the others and says how many they are; their heading says the same.
  assert.ok(three.includes('<p class="lot__more" data-more><a href="#altre-auto-titolo">Vai alle altre 2 auto</a></p>'));
  assert.ok(three.includes('<h2 id="altre-auto-titolo" data-rest-title>Le altre 2 auto</h2>'));
  // The order and the class in force are shown at the others only once the script can change them.
  assert.equal(count(three, /data-rest-state hidden/g), 1);
  assert.deepEqual(checkPages({ 'index.html': three }), []);
  assert.ok(markup.includes('<h2 id="instagram-titolo">Titolo di prova</h2>'));
  assert.ok(markup.includes('<p class="intro">Riga di prova.</p>'));
  assert.equal(count(markup, /<li class="post"/g), 3);
  for (const post of posts) {
    assert.ok(markup.includes(`src="instagram/${post.image}" width="${post.width}" height="${post.height}"`), 'the photo is the site\'s own copy, with its measures');
    assert.equal(count(markup, new RegExp(`href="${post.url}"`, 'g')), 2, 'photo and text both lead to the post');
  }
  assert.ok(!/cdninstagram|fbcdn/.test(markup), 'nothing is loaded from Instagram');
  assert.ok(markup.includes('<time datetime="2026-11-20">20 novembre 2026</time>'));
  assert.ok(markup.includes('Video, <time datetime="2026-09-23">23 settembre 2026</time>'), 'a video says so');
  assert.ok(markup.includes('>Guarda il post<span class="sr">, foto su Instagram</span>'), 'a post with no caption still has a link with words');
  assert.match(markup, /<a class="btn" href="https:\/\/www\.instagram\.com\/profilo\.sentinella\/" target="_blank" rel="noopener">Seguici su Instagram/);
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
  const markup = renderHome({ site: sentinelSite(), listings: [], checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(markup.includes('In questo momento l\'elenco è vuoto') || markup.includes('In questo momento l&#39;elenco è vuoto'));
  assert.ok(markup.includes('tel:+393990001122'));
  assert.ok(!markup.includes('<li class="car"'));
  assert.ok(markup.includes('<span class="count__figure"><span class="sr">0</span>'), 'the count says zero');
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

test('the page that is not found draws its number and leads back to the cars', () => {
  const markup = renderNotFound({ site: sentinelSite(), basePath: '/sito/' });
  assert.match(markup, /<p class="lost"><svg class="num num--lost" viewBox="0 0 17 7" [^>]*data-digits="3" aria-hidden="true"/);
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
