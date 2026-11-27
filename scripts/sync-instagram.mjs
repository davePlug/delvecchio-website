#!/usr/bin/env node
// SYNC: a capture of the Instagram profile -> data/instagram.json + data/instagram/<post>.jpg
//
//   node scripts/sync-instagram.mjs                       read .instagram-capture/capture.json, update the files
//   node scripts/sync-instagram.mjs --from <capture.json>  the same, from another capture file
//   node scripts/sync-instagram.mjs --dry-run              read, check and download; write nothing
//
// Where a capture comes from: Instagram has no public feed, so an AI agent
// opens the dealer's public profile in a normal browser, logged out, and writes
// what it reads to a small JSON file (the shape is in AGENTS.md). The agent only
// writes that text. This script trusts none of it: it checks every value,
// downloads the photos itself and writes the files the site is built from.
//
// Rules for anyone (person or AI) editing this file:
//  - This script never destroys good data: on any doubt it leaves
//    data/instagram.json and the photos exactly as they were and exits with an error.
//  - Stay polite: one request per new photo, one at a time, an honest
//    User-Agent. No proxies, no logging in, no User-Agent tricks. If Instagram
//    refuses, tell the owner.
//  - It removes only photos it stored itself (the ones listed in the previous
//    data/instagram.json).
//  - No dependencies. Node built-ins only.

import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  INSTAGRAM_ORIGIN, InstagramError, MAX_IMAGE_BYTES, checkImageBytes, handleFromProfileUrl, isInstagramImageUrl,
  normalizeCapture, validateInstagramFile,
} from './lib/parse-instagram.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_PATH = resolve(ROOT, 'content/site.json');
const OUT_PATH = resolve(ROOT, 'data/instagram.json');
const IMAGES_DIR = resolve(ROOT, 'data/instagram');
const DEFAULT_CAPTURE = resolve(ROOT, '.instagram-capture/capture.json');

const REQUEST_TIMEOUT_MS = 20_000;
const PAUSE_BETWEEN_PHOTOS_MS = 1_500;
const USER_AGENT = process.env.SYNC_USER_AGENT
  || 'scuderia-del-vecchio-site/1.0 (aggiornamento dei post Instagram del sito del concessionario)';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const fromIndex = args.indexOf('--from');
const capturePath = fromIndex >= 0 && args[fromIndex + 1] ? resolve(process.cwd(), args[fromIndex + 1]) : DEFAULT_CAPTURE;

function fail(message) {
  console.error(`\nPOST INSTAGRAM NON AGGIORNATI: ${message}`);
  console.error('Il file data/instagram.json e le foto non sono stati toccati: il sito continua a mostrare gli ultimi post validi.');
  process.exit(1);
}

async function readJson(path, label) {
  let text;
  try {
    text = await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new InstagramError('BAD_JSON', `${label} non è JSON valido: ${error.message}`);
  }
}

/** One polite request for one photo. The bytes are checked by the caller. */
async function fetchPhoto(url, code) {
  let response;
  try {
    response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, 'Accept': 'image/jpeg,image/png,image/webp' },
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new InstagramError('FETCH_FAILED', `Post ${code}: foto non scaricata (${error.message}).`);
  }
  if (!response.ok) {
    throw new InstagramError('FETCH_FAILED', `Post ${code}: Instagram ha risposto ${response.status} alla richiesta della foto. L'indirizzo della foto è scaduto (la cattura va rifatta) oppure la richiesta è stata rifiutata.`);
  }
  if (!isInstagramImageUrl(response.url)) {
    throw new InstagramError('IMAGE_HOST', `Post ${code}: la richiesta della foto è stata deviata fuori dai server di Instagram.`);
  }
  if (Number(response.headers.get('content-length')) > MAX_IMAGE_BYTES) {
    throw new InstagramError('IMAGE_TOO_BIG', `Post ${code}: la foto supera ${(MAX_IMAGE_BYTES / 1_000_000).toFixed(1).replace('.', ',')} MB.`);
  }
  return Buffer.from(await response.arrayBuffer());
}

/** A photo stored by an earlier run, if it is still there and still a photo. */
async function storedPhoto(previousPost) {
  if (!previousPost || typeof previousPost.image !== 'string' || !previousPost.image.startsWith(`${previousPost.code}.`)) return null;
  try {
    const info = checkImageBytes(await readFile(join(IMAGES_DIR, previousPost.image)));
    return { name: previousPost.image, width: info.width, height: info.height };
  } catch {
    return null;
  }
}

async function main() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 20) fail(`Serve Node 20 o più recente (questo è ${process.versions.node}).`);

  const content = await readJson(CONTENT_PATH, 'content/site.json');
  const account = handleFromProfileUrl(content?.contact?.instagramUrl);

  const inside = relative(ROOT, capturePath);
  const captureLabel = inside && !inside.startsWith('..') ? inside : capturePath;
  const capture = await readJson(capturePath, captureLabel);
  if (capture === null) {
    fail(`Non trovo il file di cattura "${captureLabel}". Lo scrive l'assistente dopo aver letto il profilo Instagram (le istruzioni sono in AGENTS.md).`);
  }

  const picked = normalizeCapture(capture, { account, now: new Date() });
  console.log(`Cattura di @${account}: ${capture.posts.length} post letti, tengo i ${picked.length} più recenti.`);

  const previous = await readJson(OUT_PATH, 'data/instagram.json');
  const previousPosts = Array.isArray(previous?.posts) ? previous.posts : [];
  const previousByCode = new Map(previousPosts.map((post) => [post?.code, post]));

  const downloads = [];
  const posts = [];
  for (const post of picked) {
    let photo = await storedPhoto(previousByCode.get(post.code));
    if (photo) {
      console.log(`  ${post.code} (${post.date}): foto già salvata`);
    } else {
      if (downloads.length > 0) await sleep(PAUSE_BETWEEN_PHOTOS_MS);
      const bytes = await fetchPhoto(post.imageUrl, post.code);
      let info;
      try {
        info = checkImageBytes(bytes);
      } catch (error) {
        if (error instanceof InstagramError) throw new InstagramError(error.code, `Post ${post.code}: ${error.message}`);
        throw error;
      }
      photo = { name: `${post.code}.${info.ext}`, width: info.width, height: info.height };
      downloads.push({ name: photo.name, bytes });
      console.log(`  ${post.code} (${post.date}): foto scaricata, ${info.width} x ${info.height}, ${Math.round(bytes.length / 1000)} kB`);
    }
    posts.push({ code: post.code, url: post.url, date: post.date, kind: post.kind, caption: post.caption, image: photo.name, width: photo.width, height: photo.height });
  }

  const now = new Date().toISOString();
  const changed = !previous || JSON.stringify(previousPosts) !== JSON.stringify(posts);
  const next = {
    _readme: 'GENERATO da scripts/sync-instagram.mjs a partire da una lettura del profilo Instagram. Non modificare a mano: le modifiche vengono sovrascritte.',
    source: `${INSTAGRAM_ORIGIN}/${account}/`,
    account,
    checkedAt: changed ? now : previous.checkedAt,
    changedAt: changed ? now : (previous.changedAt ?? previous.checkedAt),
    count: posts.length,
    posts,
  };

  const problems = validateInstagramFile(next);
  if (problems.length > 0) fail(`I dati letti non superano i controlli:\n  - ${problems.join('\n  - ')}`);

  const summary = `${posts.length} post, ${changed ? 'elenco cambiato' : 'nessuna variazione'}${downloads.length > 0 ? `, ${downloads.length} foto nuove` : ''}`;

  if (dryRun) {
    console.log(`\nProva senza scrittura: ${summary}.`);
    return;
  }
  if (!changed && downloads.length === 0) {
    console.log(`\nNiente da scrivere: ${summary}.`);
    return;
  }

  // Photos first, the list last: the list never names a photo that is not there.
  await mkdir(IMAGES_DIR, { recursive: true });
  for (const download of downloads) {
    const target = join(IMAGES_DIR, download.name);
    const staging = `${target}.${process.pid}.tmp`;
    await writeFile(staging, download.bytes);
    await rename(staging, target);
  }
  if (changed) {
    const staging = `${OUT_PATH}.${process.pid}.tmp`;
    await writeFile(staging, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
    await rename(staging, OUT_PATH);
  }
  // Remove only what an earlier run of this script stored and the list no longer names.
  const kept = new Set(posts.map((post) => post.image.toLowerCase()));
  for (const old of previousPosts) {
    if (typeof old?.image !== 'string' || typeof old?.code !== 'string') continue;
    if (!old.image.startsWith(`${old.code}.`) || /[\\/]/.test(old.image) || kept.has(old.image.toLowerCase())) continue;
    await unlink(join(IMAGES_DIR, old.image)).catch(() => {});
  }
  console.log(`\nScritto data/instagram.json: ${summary}.`);
}

main().catch((error) => {
  if (error instanceof InstagramError) fail(error.message);
  fail(`Errore inatteso: ${error.stack ?? error}`);
});
