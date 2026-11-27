import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  InstagramError, MAX_IMAGE_BYTES, POSTS_SHOWN, checkImageBytes, handleFromProfileUrl, isInstagramImageUrl,
  mapPost, normalizeCapture, romeDay, validateInstagramFile,
} from '../scripts/lib/parse-instagram.mjs';
import { imageType } from '../scripts/lib/image-size.mjs';
import { makeCapture, makePng, makePost, makeRawPost } from './helpers.mjs';

const code = (expected) => (error) => error instanceof InstagramError && error.code === expected;
const account = 'profilo.prova';
const now = new Date('2026-11-27T09:00:00.000Z');
const context = { account, today: '2026-11-27' };

test('reads the account name from the profile address, and nothing else', () => {
  assert.equal(handleFromProfileUrl('https://www.instagram.com/profilo.prova/'), 'profilo.prova');
  assert.equal(handleFromProfileUrl('https://www.instagram.com/_profilo_'), '_profilo_');
  for (const bad of ['', undefined, 'https://instagram.com/x/', 'https://www.instagram.com/', 'https://www.instagram.com/p/Dabc12345/', 'https://www.instagram.com/x/?hl=it', 'https://evil.example/www.instagram.com/x/']) {
    assert.throws(() => handleFromProfileUrl(bad), code('NO_ACCOUNT'), String(bad));
  }
});

test('maps a captured post to the slim record', () => {
  const raw = makeRawPost({ code: 'DgIH2AYNoti' });
  assert.deepEqual(mapPost(raw, context), {
    code: 'DgIH2AYNoti',
    url: 'https://www.instagram.com/p/DgIH2AYNoti/',
    date: '2026-11-20',
    kind: 'photo',
    caption: 'Tanta buona strada! Un\'altra consegna in sede. #consegna',
    imageUrl: raw.imageUrl,
  });
});

test('a reel keeps its own address and counts as a video; the day is the day in Italy', () => {
  const reel = mapPost(makeRawPost({ url: 'https://www.instagram.com/profilo.prova/reel/DdmQVc2NWVs/', kind: undefined, postedAt: '2026-09-22T22:30:00.000Z' }), context);
  assert.equal(reel.url, 'https://www.instagram.com/reel/DdmQVc2NWVs/');
  assert.equal(reel.kind, 'video');
  assert.equal(reel.date, '2026-09-23', '22:30 UTC is already the next day in Italy');
  assert.equal(mapPost(makeRawPost({ url: 'https://www.instagram.com/p/Dabc12345/', postedAt: '2026-11-01' }), context).date, '2026-11-01');
  assert.equal(romeDay(new Date('2026-11-26T23:30:00.000Z')), '2026-11-27');
});

test('refuses posts that are not posts of this account', () => {
  for (const url of [
    'https://www.instagram.com/altro.profilo/p/Dabc12345/',
    'https://evil.example/p/Dabc12345/',
    'http://www.instagram.com/p/Dabc12345/',
    'https://www.instagram.com/p/Dabc12345/?igsh=1',
    'https://www.instagram.com/p/Dab/',
    'https://www.instagram.com/p/Dabc12345/" onclick="1',
    'https://www.instagram.com/stories/highlights/17896204097143755/',
    '',
  ]) {
    assert.throws(() => mapPost(makeRawPost({ url }), context), (error) => error instanceof InstagramError && ['POST_SHAPE', 'WRONG_ACCOUNT'].includes(error.code), url);
  }
  assert.throws(() => mapPost(makeRawPost({ url: 'https://www.instagram.com/altro.profilo/p/Dabc12345/' }), context), code('WRONG_ACCOUNT'));
  assert.throws(() => mapPost(null, context), code('POST_SHAPE'));
});

test('refuses impossible dates and unknown kinds', () => {
  for (const postedAt of ['', undefined, 'September 22, 2026', '22/11/2026', '2026-02-30', '2026-11-28', '2009-01-01', '2026-11-28T08:00:00.000Z', 1795000000]) {
    assert.throws(() => mapPost(makeRawPost({ postedAt }), context), code('POST_SHAPE'), String(postedAt));
  }
  assert.throws(() => mapPost(makeRawPost({ kind: 'story' }), context), code('POST_SHAPE'));
  assert.equal(mapPost(makeRawPost({ kind: 'album' }), context).kind, 'album');
});

test('refuses photos that do not come from Instagram\'s own servers', () => {
  for (const imageUrl of [
    'https://evil.example/a.jpg',
    'https://cdninstagram.com.evil.example/a.jpg',
    'https://evilcdninstagram.com/a.jpg',
    'http://scontent-fco2-1.cdninstagram.com/a.jpg',
    'https://scontent-fco2-1.cdninstagram.com/a.jpg" onerror="1',
    'https://scontent-fco2-1.cdninstagram.com/',
    `https://scontent-fco2-1.cdninstagram.com/${'a'.repeat(2100)}.jpg`,
    'data:image/jpeg;base64,AAAA',
    '',
    undefined,
  ]) {
    assert.throws(() => mapPost(makeRawPost({ imageUrl }), context), code('IMAGE_HOST'), String(imageUrl).slice(0, 60));
  }
  assert.ok(isInstagramImageUrl('https://instagram.fcia2-1.fna.fbcdn.net/v/t51.29350-15/1_n.jpg?_nc_cat=1'));
  assert.ok(isInstagramImageUrl('https://scontent.cdninstagram.com/v/t51/1_n.jpg'));
});

test('a caption becomes one line of plain text, cut at a word when very long, never through an emoji', () => {
  assert.equal(mapPost(makeRawPost({ caption: `  Prima riga\r\n\r\n\tseconda\u0000 riga ${String.fromCharCode(0x2028)} fine ` }), context).caption, 'Prima riga seconda riga fine');
  assert.equal(mapPost(makeRawPost({ caption: undefined }), context).caption, '');
  assert.equal(mapPost(makeRawPost({ caption: '<b>ciao</b>' }), context).caption, '<b>ciao</b>', 'kept as text: the page escapes it');
  const long = mapPost(makeRawPost({ caption: 'parola '.repeat(200) }), context).caption;
  assert.ok(Array.from(long).length <= 401 && long.endsWith('parola…'));
  const emoji = mapPost(makeRawPost({ caption: '🚗'.repeat(900) }), context).caption;
  assert.equal(emoji, `${'🚗'.repeat(400)}…`);
  assert.ok(!/[\ud800-\udbff](?![\udc00-\udfff])/.test(emoji), 'no emoji cut in half');
});

test('keeps the newest posts, newest first, whatever their place in the page', () => {
  const pinned = makeRawPost({ code: 'DH5-Ba9p0JD', postedAt: '2026-03-01T10:00:00.000Z' });
  const posts = [
    pinned,
    makeRawPost({ code: 'DgFuB7etKRC', postedAt: '2026-11-18T10:00:00.000Z' }),
    makeRawPost({ code: 'DgIH2AYNoti', postedAt: '2026-11-20' }),
    makeRawPost({ code: 'DgIH2AYNotj', postedAt: '2026-11-20' }),
    makeRawPost({ code: 'Df2A7h2xJXP', postedAt: '2026-11-10T10:00:00.000Z' }),
  ];
  const picked = normalizeCapture(makeCapture({ posts }), { account, now });
  assert.equal(picked.length, POSTS_SHOWN);
  assert.deepEqual(picked.map((post) => post.code), ['DgIH2AYNotj', 'DgIH2AYNoti', 'DgFuB7etKRC'], 'same day: the later code first');
  assert.equal(normalizeCapture(makeCapture({ posts: [pinned] }), { account, now }).length, 1, 'fewer than three posts is fine');
  assert.equal(normalizeCapture(makeCapture({ account: '@Profilo.Prova' }), { account, now }).length, 1, 'the @ and the case of the name do not matter');
});

test('refuses a capture that is empty, doubtful, stale or of another account', () => {
  assert.throws(() => normalizeCapture(null, { account, now }), code('BAD_CAPTURE'));
  assert.throws(() => normalizeCapture([], { account, now }), code('BAD_CAPTURE'));
  assert.throws(() => normalizeCapture(makeCapture({ account: 'altro.profilo' }), { account, now }), code('WRONG_ACCOUNT'));
  assert.throws(() => normalizeCapture({ ...makeCapture(), account: undefined }, { account, now }), code('WRONG_ACCOUNT'));
  assert.throws(() => normalizeCapture(makeCapture({ posts: [] }), { account, now }), code('NO_POSTS'));
  assert.throws(() => normalizeCapture({ ...makeCapture(), posts: 'tre' }, { account, now }), code('NO_POSTS'));
  assert.throws(() => normalizeCapture(makeCapture({ posts: Array.from({ length: 13 }, () => makeRawPost()) }), { account, now }), code('TOO_MANY'));
  assert.throws(() => normalizeCapture(makeCapture({ capturedAt: '2026-11-24T08:00:00.000Z' }), { account, now }), code('STALE_CAPTURE'));
  assert.throws(() => normalizeCapture(makeCapture({ capturedAt: '2026-11-27T12:00:00.000Z' }), { account, now }), code('STALE_CAPTURE'));
  assert.throws(() => normalizeCapture(makeCapture({ capturedAt: 'ieri' }), { account, now }), code('BAD_CAPTURE'));
  const twice = makeRawPost({ code: 'DgIH2AYNoti' });
  assert.throws(() => normalizeCapture(makeCapture({ posts: [twice, { ...twice }] }), { account, now }), code('DUPLICATE'));
  assert.throws(() => normalizeCapture(makeCapture({ posts: [twice, makeRawPost({ code: 'dgih2aynoti' })] }), { account, now }), code('DUPLICATE'), 'one file on a Mac');
  // One bad post refuses the whole capture: never a partial list.
  assert.throws(() => normalizeCapture(makeCapture({ posts: [makeRawPost(), makeRawPost({ imageUrl: 'https://evil.example/a.jpg' })] }), { account, now }), code('IMAGE_HOST'));
});

test('checks the bytes of a downloaded photo', () => {
  assert.deepEqual(checkImageBytes(makePng(1080, 1350)), { ext: 'png', width: 1080, height: 1350 });
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x05, 0x46, 0x04, 0x38]), Buffer.alloc(16)]);
  assert.equal(imageType(jpeg), 'jpg');
  assert.deepEqual(checkImageBytes(jpeg), { ext: 'jpg', width: 1080, height: 1350 });
  assert.throws(() => checkImageBytes(Buffer.from('<!doctype html><html><body>Accedi per continuare</body></html>')), code('NOT_AN_IMAGE'));
  assert.throws(() => checkImageBytes(Buffer.alloc(0)), code('NOT_AN_IMAGE'));
  assert.throws(() => checkImageBytes('non un buffer'), code('NOT_AN_IMAGE'));
  assert.throws(() => checkImageBytes(makePng(150, 150)), code('IMAGE_TOO_SMALL'));
  assert.throws(() => checkImageBytes(makePng(90000, 1350)), code('NOT_AN_IMAGE'));
  assert.throws(() => checkImageBytes(makePng(1080, 1350, MAX_IMAGE_BYTES + 1)), code('IMAGE_TOO_BIG'));
});

test('validates the stored file', () => {
  const posts = [makePost(), makePost({ kind: 'video', url: undefined })];
  posts[1].url = `https://www.instagram.com/reel/${posts[1].code}/`;
  const good = { account, checkedAt: '2026-11-27T09:00:00.000Z', count: 2, posts };
  assert.deepEqual(validateInstagramFile(good), []);
  assert.deepEqual(validateInstagramFile({ ...good, count: 0, posts: [] }), [], 'no posts is a valid file');

  const broken = (change) => validateInstagramFile({ ...good, posts: [{ ...posts[0], ...change }, posts[1]] });
  assert.notDeepEqual(validateInstagramFile(null), []);
  assert.notDeepEqual(validateInstagramFile({ ...good, posts: undefined }), []);
  assert.notDeepEqual(validateInstagramFile({ ...good, count: 5 }), []);
  assert.notDeepEqual(validateInstagramFile({ ...good, account: 'due parole' }), []);
  assert.notDeepEqual(validateInstagramFile({ ...good, checkedAt: 'mai' }), []);
  assert.notDeepEqual(validateInstagramFile({ ...good, count: 4, posts: [makePost(), makePost(), makePost(), makePost()] }), [], 'more than the page shows');
  assert.notDeepEqual(validateInstagramFile({ ...good, posts: [posts[0], { ...posts[0] }] }), [], 'repeated');
  for (const change of [
    { code: '../x' },
    { url: 'https://evil.example/p/x/' },
    { url: `https://www.instagram.com/p/${posts[1].code}/` },
    { date: '2026-13-01' },
    { kind: 'story' },
    { caption: 'due\nrighe' },
    { caption: 7 },
    { image: '../../content/site.json' },
    { image: `${posts[1].code}.jpg` },
    { image: `${posts[0].code}.gif` },
    { width: 0 },
    { height: '1350' },
  ]) {
    assert.notDeepEqual(broken(change), [], JSON.stringify(change));
  }
});
