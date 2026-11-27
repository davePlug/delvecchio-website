// PARSER for the Instagram posts — pure functions: no network, no files.
//
// Instagram has no public feed. The posts are read from the dealer's public
// profile by an AI agent with a browser, which writes what it saw to a small
// "capture" file. Nothing in a capture is trusted: this module checks every
// value before it can reach data/instagram.json.
//
// Rules for anyone (person or AI) editing this file:
//  - Never loosen a guard to "make the sync pass". A failing guard means the
//    capture is wrong or Instagram changed: fix the cause and add a test.
//  - Everything read from a capture is untrusted text. Never build HTML here.
//  - No dependencies. Node built-ins only.

import { imageSize, imageType } from './image-size.mjs';

export const INSTAGRAM_ORIGIN = 'https://www.instagram.com';
/** How many posts the home page shows. */
export const POSTS_SHOWN = 3;
/** A profile page shows twelve posts: a capture with more was not read from one. */
export const MAX_CAPTURED = 12;
export const MAX_IMAGE_BYTES = 1_500_000;
export const MIN_IMAGE_SIDE = 320;
const MAX_IMAGE_SIDE = 6000;
const CAPTION_MAX = 400;
/** A capture older than this was not written by the run that is importing it. */
const CAPTURE_MAX_AGE_MS = 48 * 60 * 60 * 1000;
const FIRST_DAY = '2010-10-06'; // Instagram opened that day: nothing was posted before.

const HANDLE = '[A-Za-z0-9._]{1,30}';
const CODE = '[A-Za-z0-9_-]{5,20}';
const PROFILE_URL_RE = new RegExp(`^https://www\\.instagram\\.com/(${HANDLE})/?$`);
const POST_URL_RE = new RegExp(`^https://www\\.instagram\\.com/(?:(${HANDLE})/)?(p|reel)/(${CODE})/?$`);
const HANDLE_RE = new RegExp(`^${HANDLE}$`);
const CODE_RE = new RegExp(`^${CODE}$`);
const IMAGE_FILE_RE = new RegExp(`^(${CODE})\\.(jpg|png|webp)$`);
const IMAGE_URL_RE = /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:cdninstagram\.com|fbcdn\.net)\/[^\s"'<>\\]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const KINDS = Object.freeze(['photo', 'video', 'album']);
// Control characters and the two Unicode line separators, built by code so that no editor can mangle them.
const CONTROL_RE = new RegExp(`[\\u0000-\\u001f\\u007f${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`, 'g');
const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export class InstagramError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'InstagramError';
    this.code = code;
  }
}

function cleanText(value, max = 160) {
  if (value === null || value === undefined) return '';
  return Array.from(String(value).replace(CONTROL_RE, ' ').replace(/\s+/g, ' ').trim())
    .slice(0, max)
    .join('');
}

/** A caption as one line of plain text, cut at a word when it is very long. */
function cleanCaption(value) {
  const text = cleanText(value, CAPTION_MAX * 4);
  const letters = Array.from(text);
  if (letters.length <= CAPTION_MAX) return text;
  const cut = letters.slice(0, CAPTION_MAX).join('');
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > CAPTION_MAX / 2 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:!?-]+$/, '')}…`;
}

/** "2026-11-27", for the day it is in Italy at that moment. */
export function romeDay(date) {
  const parts = {};
  const formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' });
  for (const part of formatter.formatToParts(date)) parts[part.type] = part.value;
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isRealDay(day) {
  if (!DATE_RE.test(day)) return false;
  const parsed = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day;
}

/** Accepts "2026-11-20" or a full ISO moment; returns the day in Italy, or null. */
function postDay(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (DATE_RE.test(text)) return isRealDay(text) ? text : null;
  if (!DATE_TIME_RE.test(text)) return null;
  const moment = new Date(text);
  return Number.isNaN(moment.getTime()) ? null : romeDay(moment);
}

/** Instagram's post codes grow with time: a later post has a larger one. Used only to order two posts of the same day. */
function codeRank(code) {
  let rank = 0n;
  for (const letter of code) rank = rank * 64n + BigInt(CODE_ALPHABET.indexOf(letter));
  return rank;
}

/** The account name inside "https://www.instagram.com/<name>/". */
export function handleFromProfileUrl(url) {
  const match = PROFILE_URL_RE.exec(typeof url === 'string' ? url.trim() : '');
  if (!match) {
    throw new InstagramError('NO_ACCOUNT', 'In content/site.json "contact.instagramUrl" deve essere l\'indirizzo del profilo Instagram, per esempio "https://www.instagram.com/nomeprofilo/".');
  }
  return match[1];
}

export function isInstagramImageUrl(url) {
  return typeof url === 'string' && url.length <= 2048 && IMAGE_URL_RE.test(url);
}

/** Maps one captured post to the record the site uses, plus the address its photo is fetched from. */
export function mapPost(raw, { account, today }) {
  if (!raw || typeof raw !== 'object') throw new InstagramError('POST_SHAPE', 'Post senza dati.');

  const address = typeof raw.url === 'string' ? raw.url.trim() : '';
  const match = POST_URL_RE.exec(address);
  if (!match) throw new InstagramError('POST_SHAPE', `Post con un indirizzo non previsto: "${cleanText(raw.url, 120)}"`);
  const [, owner, section, code] = match;
  if (owner && owner.toLowerCase() !== account.toLowerCase()) {
    throw new InstagramError('WRONG_ACCOUNT', `Il post ${code} è del profilo "${owner}", non di "${account}".`);
  }

  const date = postDay(raw.postedAt);
  if (!date) throw new InstagramError('POST_SHAPE', `Post ${code}: la data "${cleanText(raw.postedAt, 40)}" non è valida (serve "2026-11-20" oppure una data ISO completa).`);
  if (date < FIRST_DAY || date > today) throw new InstagramError('POST_SHAPE', `Post ${code}: la data ${date} non è possibile.`);

  const kind = raw.kind === undefined || raw.kind === null || raw.kind === '' ? (section === 'reel' ? 'video' : 'photo') : raw.kind;
  if (!KINDS.includes(kind)) throw new InstagramError('POST_SHAPE', `Post ${code}: tipo non previsto "${cleanText(raw.kind, 40)}".`);

  if (!isInstagramImageUrl(raw.imageUrl)) {
    throw new InstagramError('IMAGE_HOST', `Post ${code}: la foto non arriva dai server di Instagram: "${cleanText(raw.imageUrl, 120)}"`);
  }

  return {
    code,
    url: `${INSTAGRAM_ORIGIN}/${section}/${code}/`,
    date,
    kind,
    caption: cleanCaption(raw.caption),
    imageUrl: raw.imageUrl,
  };
}

/**
 * Checks a whole capture and returns the newest posts, newest first.
 * Throws rather than return a partial or doubtful list.
 */
export function normalizeCapture(capture, { account, now = new Date() } = {}) {
  if (!capture || typeof capture !== 'object' || Array.isArray(capture)) {
    throw new InstagramError('BAD_CAPTURE', 'Il file di cattura non contiene un oggetto JSON.');
  }
  const seenAccount = typeof capture.account === 'string' ? capture.account.trim().replace(/^@/, '') : '';
  if (seenAccount.toLowerCase() !== account.toLowerCase()) {
    throw new InstagramError('WRONG_ACCOUNT', `La cattura è del profilo "${cleanText(seenAccount, 40)}", non di "${account}".`);
  }
  const capturedAt = typeof capture.capturedAt === 'string' && DATE_TIME_RE.test(capture.capturedAt) ? Date.parse(capture.capturedAt) : NaN;
  if (Number.isNaN(capturedAt)) throw new InstagramError('BAD_CAPTURE', 'La cattura non dice quando è stata fatta ("capturedAt").');
  if (capturedAt > now.getTime() + 5 * 60 * 1000 || now.getTime() - capturedAt > CAPTURE_MAX_AGE_MS) {
    throw new InstagramError('STALE_CAPTURE', 'La cattura non è di adesso (più vecchia di due giorni, o con una data nel futuro): va rifatta.');
  }
  if (!Array.isArray(capture.posts) || capture.posts.length === 0) {
    throw new InstagramError('NO_POSTS', 'La cattura non contiene nessun post: Instagram ha mostrato una pagina vuota oppure ha chiesto di accedere.');
  }
  if (capture.posts.length > MAX_CAPTURED) {
    throw new InstagramError('TOO_MANY', `La cattura contiene ${capture.posts.length} post: una pagina del profilo ne mostra al massimo ${MAX_CAPTURED}.`);
  }

  const today = romeDay(now);
  const posts = capture.posts.map((raw) => mapPost(raw, { account, today }));
  const seen = new Set();
  for (const post of posts) {
    // Compared without case: two files that differ only by case are one file on a Mac.
    const key = post.code.toLowerCase();
    if (seen.has(key)) throw new InstagramError('DUPLICATE', `Il post ${post.code} compare due volte nella cattura.`);
    seen.add(key);
  }

  // By date and not by place in the page: pinned posts stand first on a profile whatever their age.
  posts.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    const [rankA, rankB] = [codeRank(a.code), codeRank(b.code)];
    return rankA < rankB ? 1 : rankA > rankB ? -1 : 0;
  });
  return posts.slice(0, POSTS_SHOWN);
}

/** Checks the bytes of a downloaded photo. Returns its kind and size, or throws. */
export function checkImageBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new InstagramError('NOT_AN_IMAGE', 'La foto è arrivata vuota.');
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new InstagramError('IMAGE_TOO_BIG', `La foto pesa ${(buffer.length / 1_000_000).toFixed(1)} MB: il massimo è ${(MAX_IMAGE_BYTES / 1_000_000).toFixed(1).replace('.', ',')} MB.`);
  }
  const ext = imageType(buffer);
  const size = ext ? imageSize(buffer) : null;
  if (!ext || !size || !(size.width > 0) || !(size.height > 0) || size.width > MAX_IMAGE_SIDE || size.height > MAX_IMAGE_SIDE) {
    throw new InstagramError('NOT_AN_IMAGE', 'Il file scaricato non è una foto JPG, PNG o WebP.');
  }
  if (size.width < MIN_IMAGE_SIDE || size.height < MIN_IMAGE_SIDE) {
    throw new InstagramError('IMAGE_TOO_SMALL', `La foto è troppo piccola (${size.width} x ${size.height}): serve la versione grande, non la miniatura.`);
  }
  return { ext, width: size.width, height: size.height };
}

/** Checks a stored posts file (data/instagram.json). Returns a list of problems. */
export function validateInstagramFile(file) {
  const problems = [];
  if (!file || typeof file !== 'object' || Array.isArray(file)) return ['Il file dei post non è un oggetto JSON.'];
  if (!Array.isArray(file.posts)) return ['Il file dei post non contiene "posts".'];
  if (file.count !== file.posts.length) problems.push(`"count" (${file.count}) non corrisponde al numero di post (${file.posts.length}).`);
  if (file.posts.length > POSTS_SHOWN) problems.push(`Ci sono ${file.posts.length} post: il massimo è ${POSTS_SHOWN}.`);
  if (typeof file.checkedAt !== 'string' || Number.isNaN(Date.parse(file.checkedAt))) problems.push('"checkedAt" non è una data valida.');
  if (typeof file.account !== 'string' || !HANDLE_RE.test(file.account)) problems.push('"account" non è un nome di profilo Instagram.');
  const seen = new Set();
  for (const [index, post] of file.posts.entries()) {
    const where = `post n. ${index + 1}`;
    if (!post || typeof post !== 'object' || !CODE_RE.test(post.code ?? '')) { problems.push(`${where}: "code" non valido.`); continue; }
    if (seen.has(post.code.toLowerCase())) problems.push(`${where}: "code" ripetuto.`);
    seen.add(post.code.toLowerCase());
    if (post.url !== `${INSTAGRAM_ORIGIN}/p/${post.code}/` && post.url !== `${INSTAGRAM_ORIGIN}/reel/${post.code}/`) problems.push(`${where}: "url" non punta a quel post su Instagram.`);
    if (typeof post.date !== 'string' || !isRealDay(post.date)) problems.push(`${where}: "date" non è una data valida.`);
    if (!KINDS.includes(post.kind)) problems.push(`${where}: "kind" non previsto.`);
    if (typeof post.caption !== 'string' || /[\u0000-\u001f\u007f]/.test(post.caption) || Array.from(post.caption).length > CAPTION_MAX + 1) problems.push(`${where}: "caption" non è una riga di testo semplice.`);
    const image = IMAGE_FILE_RE.exec(typeof post.image === 'string' ? post.image : '');
    if (!image || image[1] !== post.code) problems.push(`${where}: "image" deve essere il file di quel post (per esempio "${post.code}.jpg").`);
    for (const key of ['width', 'height']) {
      if (!(Number.isInteger(post[key]) && post[key] > 0)) problems.push(`${where}: "${key}" deve essere un numero intero.`);
    }
  }
  return problems;
}
