import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ListingsError, assignNumbers, extractPageProps, imageUrl, mapListing, mergePages, parseDealerPage, validateListingsFile,
} from '../scripts/lib/parse-listings.mjs';
import { makePage, makeRawListing } from './helpers.mjs';

const code = (expected) => (error) => error instanceof ListingsError && error.code === expected;

test('maps a listing to the slim record', () => {
  const raw = makeRawListing({ id: '22ffd3e7-96e7-47d1-acae-871e4916aa99' });
  const listing = mapListing(raw);
  assert.deepEqual(listing, {
    id: '22ffd3e7-96e7-47d1-acae-871e4916aa99',
    url: 'https://www.autoscout24.it/annunci/jeep-renegade-diesel-bianco-22ffd3e7-96e7-47d1-acae-871e4916aa99',
    make: 'Jeep',
    model: 'Renegade',
    version: 'Renegade 2.0 Mjt 4WD',
    price: 11900,
    priceText: '€ 11.900',
    km: 54000,
    registered: '2016-04',
    powerHp: 120,
    powerKw: 88,
    fuel: 'Diesel',
    gearbox: 'Manuale',
    body: 'SUV/Fuoristrada/Pick-up',
    offerType: 'Usato',
    image: 'https://prod.pictures.autoscout24.net/listing-images/22ffd3e7-96e7-47d1-acae-871e4916aa99_aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.jpg',
  });
  assert.equal(imageUrl(listing.image, '480x360'), `${listing.image}/480x360.webp`);
});

test('tolerates missing optional facts but not a missing identity', () => {
  const sparse = mapListing(makeRawListing({ images: [], prices: {}, vehicle: { make: 'Fiat' } }));
  assert.equal(sparse.image, null);
  assert.equal(sparse.price, null);
  assert.equal(sparse.km, null);
  assert.equal(sparse.registered, null);
  assert.throws(() => mapListing(makeRawListing({ vehicle: {} })), code('LISTING_SHAPE'));
  assert.throws(() => mapListing(makeRawListing({ id: 'not-an-id' })), code('LISTING_SHAPE'));
});

test('refuses listing links that do not point to an AutoScout24 ad', () => {
  assert.throws(() => mapListing(makeRawListing({ url: 'https://evil.example/annunci/x' })), code('LISTING_SHAPE'));
  assert.throws(() => mapListing(makeRawListing({ url: '/annunci/x" onclick="1' })), code('LISTING_SHAPE'));
});

test('refuses photos from an unexpected host or shape', () => {
  assert.throws(() => mapListing(makeRawListing({ images: ['https://evil.example/a.jpg/250x188.webp'] })), code('IMAGE_SHAPE'));
  assert.throws(() => mapListing(makeRawListing({ images: ['javascript:alert(1)'] })), code('IMAGE_SHAPE'));
});

test('strips control characters and collapses whitespace in scraped text', () => {
  const listing = mapListing(makeRawListing({ vehicle: { make: '  Alfa\u0000 \n Romeo ', model: 'Giulia' } }));
  assert.equal(listing.make, 'Alfa Romeo');
});

test('joins two pages into the full list', () => {
  const first = Array.from({ length: 20 }, () => makeRawListing());
  const second = Array.from({ length: 3 }, () => makeRawListing());
  const pages = [
    parseDealerPage(makePage({ listings: first, total: 23 })),
    parseDealerPage(makePage({ listings: second, total: 23 })),
  ];
  const merged = mergePages(pages, { expectedSlug: 'scuderia-del-vecchio' });
  assert.equal(merged.total, 23);
  assert.equal(merged.listings.length, 23);
  const ids = merged.listings.map((l) => l.id);
  assert.deepEqual(ids, [...ids].sort(), 'stored order is deterministic');
});

test('accepts an empty lot only when the page itself says zero', () => {
  const merged = mergePages([parseDealerPage(makePage({ listings: [], total: 0 }))], { expectedSlug: 'scuderia-del-vecchio' });
  assert.deepEqual(merged, { total: 0, listings: [] });
  assert.throws(
    () => mergePages([parseDealerPage(makePage({ listings: [], total: 23 }))], { expectedSlug: 'scuderia-del-vecchio' }),
    code('COUNT_MISMATCH'),
  );
});

test('refuses a short or duplicated list', () => {
  const listings = [makeRawListing(), makeRawListing()];
  assert.throws(
    () => mergePages([parseDealerPage(makePage({ listings, total: 5 }))]),
    code('COUNT_MISMATCH'),
  );
  const same = makeRawListing();
  assert.throws(
    () => mergePages([parseDealerPage(makePage({ listings: [same, same], total: 2 }))]),
    code('COUNT_MISMATCH'),
  );
});

test('refuses another dealer and a total that moves between pages', () => {
  const page = parseDealerPage(makePage({ listings: [makeRawListing()], total: 1, slug: 'altro-concessionario' }));
  assert.throws(() => mergePages([page], { expectedSlug: 'scuderia-del-vecchio' }), code('WRONG_DEALER'));
  const a = parseDealerPage(makePage({ listings: [makeRawListing()], total: 2 }));
  const b = parseDealerPage(makePage({ listings: [makeRawListing()], total: 3 }));
  assert.throws(() => mergePages([a, b]), code('TOTAL_CHANGED'));
});

test('fails loudly on a blocked or changed page', () => {
  assert.throws(() => extractPageProps(''), code('EMPTY_PAGE'));
  assert.throws(() => extractPageProps('<html><body><h1>Access Denied</h1></body></html>'), code('NO_DATA_BLOCK'));
  assert.throws(() => extractPageProps('<script id="__NEXT_DATA__" type="application/json">{not json</script>'), code('BAD_JSON'));
  assert.throws(() => extractPageProps('<script id="__NEXT_DATA__">{"props":{}}</script>'), code('NO_PAGE_PROPS'));
  assert.throws(() => parseDealerPage(makePage({ pageProps: { slug: 'x', numberOfResults: 3 } })), code('NO_LISTINGS'));
  assert.throws(() => parseDealerPage(makePage({ pageProps: { slug: 'x', listings: [] } })), code('NO_TOTAL'));
});

test('validates the stored file', () => {
  const listings = assignNumbers([mapListing(makeRawListing()), mapListing(makeRawListing())]);
  const good = { checkedAt: '2026-11-22T13:17:00.000Z', count: 2, listings };
  assert.deepEqual(validateListingsFile(good), []);
  assert.notDeepEqual(validateListingsFile({ ...good, count: 5 }), []);
  assert.notDeepEqual(validateListingsFile({ ...good, checkedAt: 'ieri' }), []);
  assert.notDeepEqual(validateListingsFile({ ...good, listings: [{ ...listings[0], url: 'https://evil.example/' }, listings[1]] }), []);
  assert.notDeepEqual(validateListingsFile({ ...good, listings: [listings[0], listings[0]] }), []);
  assert.notDeepEqual(validateListingsFile({ ...good, listings: [{ ...listings[0], price: '11900' }, listings[1]] }), []);
  assert.notDeepEqual(validateListingsFile({ ...good, listings: [listings[0], { ...listings[1], number: listings[0].number }] }), []);
  assert.notDeepEqual(validateListingsFile({ ...good, listings: [listings[0], { ...listings[1], number: null }] }), []);
});

test('a car keeps its number; a new car takes the lowest free one', () => {
  const [a, b, c, d] = [1, 2, 3, 4].map(() => mapListing(makeRawListing()));
  const first = assignNumbers([a, b, c]);
  assert.deepEqual(first.map((l) => l.number), [1, 2, 3]);
  // b is sold, d arrives: a and c keep their numbers, d takes the freed 2.
  const second = assignNumbers([d, c, a], first);
  const byId = new Map(second.map((l) => [l.id, l.number]));
  assert.equal(byId.get(a.id), 1);
  assert.equal(byId.get(c.id), 3);
  assert.equal(byId.get(d.id), 2);
  assert.equal(a.number, undefined, 'input records are not modified');
});
