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
  ]);
  const markup = renderHome({ site, listings: hostile, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!markup.includes('<script>alert'));
  assert.ok(!markup.includes('<img src=x'));
  assert.ok(markup.includes('&lt;script&gt;alert(&quot;tagline&quot;)&lt;/script&gt;'));
  assert.deepEqual(checkPages({ 'index.html': markup }), []);
});

test('the car list is in the HTML, each car with its number, link and WhatsApp message', () => {
  const markup = renderHome({ site: sentinelSite(), listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.equal((markup.match(/<li class="car"/g) ?? []).length, 2);
  for (const listing of listings) {
    assert.ok(markup.includes(`id="auto-${listing.number}"`));
    assert.ok(markup.includes(`href="${listing.url}"`));
  }
  assert.ok(markup.includes('https://wa.me/393990001122?text='));
  assert.ok(markup.includes(encodeURIComponent('per la n. 1: Jeep Renegade')));
  assert.ok(markup.includes('<h2 id="elenco-titolo"><strong>2 auto</strong> in vendita</h2>'));
  assert.ok(markup.includes('Aggiornato il 22/11 alle 20:33'), 'time is shown in Italian time');
});

test('the photo of the place carries its focus point; the name and the line about who is there stand on it', () => {
  const site = sentinelSite();
  site.photos = [{ file: 'sede.jpg', alt: 'La sede', focus: '70% 0%' }];
  const withPhoto = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.match(withPhoto, /<div class="mast mast--photo">\s*<div class="mast__photo">\s*<img [^>]*alt="La sede"[^>]*style="--focus: 70% 0%"[^>]*>\s*<\/div>\s*<div class="mast__in">\s*<h1 class="sign">Officina <span>Sentinella<\/span><\/h1>\s*<p class="mast__lead">Frase di prova\.<\/p>\s*<p class="mast__note">In sede trovi Persona Prova\.<\/p>\s*<\/div>\s*<\/div>\s*<div class="trim"><\/div>/);
  assert.deepEqual(checkPages({ 'index.html': withPhoto }), []);

  site.photos = [{ file: 'sede.jpg', alt: 'La sede' }];
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('--focus'));

  // With no photo the band is plain and keeps every line.
  site.photos = [];
  const withoutPhoto = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!withoutPhoto.includes('mast__photo') && !withoutPhoto.includes('mast--photo'));
  assert.match(withoutPhoto, /<div class="mast">\s*<div class="mast__in">\s*<h1 class="sign">Officina <span>Sentinella<\/span><\/h1>\s*<p class="mast__lead">Frase di prova\.<\/p>\s*<p class="mast__note">In sede trovi Persona Prova\.<\/p>\s*<\/div>\s*<\/div>\s*<div class="trim"><\/div>/);

  // With nobody named the line is left out, not left empty.
  site.people = [];
  assert.ok(!renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' }).includes('mast__note'));
});

test('the home page opens its fascia onto the masthead and closes that with a trim of its own; inner pages keep theirs on the fascia', () => {
  const site = sentinelSite();
  const home = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.match(home, /<header class="fascia fascia--open">[\s\S]*<\/header>\s*<div class="mast[^"]*">[\s\S]*?<h1 class="sign">Officina <span>Sentinella<\/span><\/h1>\s*<p class="mast__lead">Frase di prova\.<\/p>[\s\S]*?<\/div>\s*<\/div>\s*<div class="trim"><\/div>\s*<main>/);
  for (const page of [renderPrivacy({ site }), renderNotFound({ site })]) {
    assert.ok(page.includes('<header class="fascia">'));
    assert.ok(!page.includes('fascia--open') && !page.includes('class="trim"') && !page.includes('class="mast'));
  }
});

function sentinelSiteWithInstagram() {
  const site = sentinelSite();
  site.contact.instagramUrl = 'https://www.instagram.com/profilo.sentinella/';
  site.texts.instagramTitle = 'Titolo di prova';
  site.texts.instagramIntro = 'Riga di prova.';
  return site;
}

test('the Instagram posts stand before the car list, shown from the site\'s own copies', () => {
  const site = sentinelSiteWithInstagram();
  const posts = [
    makePost({ caption: 'Prima consegna.' }),
    makePost({ kind: 'video', width: 1080, height: 1920, date: '2026-09-23' }),
    makePost({ caption: '' }),
  ];
  posts[1].url = `https://www.instagram.com/reel/${posts[1].code}/`;
  const markup = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts });

  assert.match(markup, /<main>\s*<section class="feed" id="instagram" aria-labelledby="instagram-titolo">[\s\S]*?<\/section>\s*<section class="lot" id="elenco"/);
  assert.ok(markup.includes('<h2 id="instagram-titolo">Titolo di prova</h2>'));
  assert.ok(markup.includes('<p class="intro">Riga di prova.</p>'));
  assert.equal((markup.match(/<li class="post">/g) ?? []).length, 3);
  for (const post of posts) {
    assert.ok(markup.includes(`src="instagram/${post.image}"`), 'the photo is the site\'s own copy');
    assert.equal((markup.match(new RegExp(`href="${post.url}"`, 'g')) ?? []).length, 2, 'photo and text both lead to the post');
  }
  assert.ok(!/cdninstagram|fbcdn/.test(markup), 'nothing is loaded from Instagram');
  assert.ok(markup.includes('<time datetime="2026-11-20">20 novembre 2026</time>'));
  assert.ok(markup.includes('Video, <time datetime="2026-09-23">23 settembre 2026</time>'), 'a video says so');
  assert.equal((markup.match(/post__photo--tall/g) ?? []).length, 1, 'only the photo taller than its opening may slip');
  assert.equal((markup.match(/style="--spare: /g) ?? []).length, 1);
  assert.ok(markup.includes('style="--spare: 29.7"'), 'a 9:16 cover in a 4:5 opening has 29.7% of its height to spare');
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
  assert.ok(!/<div class="feed__head">[\s\S]*?class="intro"[\s\S]*?<\/div>\s*<ol class="posts">/.test(plain));
});

test('with no posts, or no profile address, the page is the one without the section', () => {
  const site = sentinelSiteWithInstagram();
  const without = renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z' });
  assert.ok(!without.includes('class="feed"') && !without.includes('id="instagram"'));
  assert.equal(renderHome({ site, listings, checkedAt: '2026-11-22T19:33:00.000Z', posts: [] }), without);
  assert.match(without, /<main>\s*<section class="lot" id="elenco"/);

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
