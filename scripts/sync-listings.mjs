#!/usr/bin/env node
// SYNC: AutoScout24 dealer page -> data/listings.json
//
//   node scripts/sync-listings.mjs            read the live page, update the file
//   node scripts/sync-listings.mjs --dry-run  read and check, write nothing
//
// Rules for anyone (person or AI) editing this file:
//  - This script never destroys good data: on any doubt it leaves
//    data/listings.json exactly as it was and exits with an error.
//  - Stay polite: a couple of requests per run, one at a time, an honest
//    User-Agent. No proxies, no headless browsers, no User-Agent tricks.
//  - No dependencies. Node built-ins only.

import { readFile, writeFile, rename, mkdir, appendFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { ListingsError, MAX_PAGES, assignNumbers, mergePages, parseDealerPage, validateListingsFile } from './lib/parse-listings.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_PATH = resolve(ROOT, 'content/site.json');
const OUT_PATH = resolve(ROOT, 'data/listings.json');

const REQUEST_TIMEOUT_MS = 20_000;
const PAUSE_BETWEEN_PAGES_MS = 1_500;
const RETRY_PAUSES_MS = [3_000, 8_000];
/** Re-stamp `checkedAt` at most about once a day even when the stock is unchanged. */
const HEARTBEAT_MS = 20 * 60 * 60 * 1000;
const USER_AGENT = process.env.SYNC_USER_AGENT
  || 'scuderia-del-vecchio-site/1.0 (aggiornamento annunci del sito del concessionario)';

const dryRun = process.argv.includes('--dry-run');

function fail(message) {
  console.error(`\nANNUNCI NON AGGIORNATI: ${message}`);
  console.error('Il file data/listings.json non è stato toccato: il sito continua a mostrare l\'ultimo elenco valido.');
  process.exit(1);
}

async function fetchPage(url) {
  for (let attempt = 0; ; attempt += 1) {
    let response;
    let retryable = false;
    let reason = '';
    try {
      response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, 'Accept': 'text/html', 'Accept-Language': 'it-IT,it;q=0.9' },
        redirect: 'follow',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (response.ok) return await response.text();
      retryable = response.status === 429 || response.status >= 500;
      const body = (await response.text().catch(() => '')).slice(0, 500).replace(/\s+/g, ' ');
      reason = `AutoScout24 ha risposto ${response.status} per ${url}. Inizio risposta: ${body}`;
    } catch (error) {
      retryable = true;
      reason = `Richiesta non riuscita per ${url}: ${error.message}`;
    }
    if (!retryable || attempt >= RETRY_PAUSES_MS.length) throw new ListingsError('FETCH_FAILED', reason);
    const retryAfter = Number(response?.headers.get('retry-after'));
    const pause = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 30_000) : RETRY_PAUSES_MS[attempt];
    console.log(`  tentativo non riuscito, riprovo fra ${Math.round(pause / 1000)} s`);
    await sleep(pause);
  }
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function main() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 20) fail(`Serve Node 20 o più recente (questo è ${process.versions.node}).`);

  const content = await readJson(CONTENT_PATH);
  // SYNC_SOURCE_URL exists only to rehearse a failure; the real address lives in content/site.json.
  const sourceUrl = process.env.SYNC_SOURCE_URL || content?.listings?.sourceUrl;
  const expectedSlug = content?.listings?.dealerSlug;
  if (typeof sourceUrl !== 'string' || !sourceUrl.startsWith('https://www.autoscout24.it/concessionari/')) {
    fail('In content/site.json manca "listings.sourceUrl" (la pagina AutoScout24 del concessionario).');
  }
  if (typeof expectedSlug !== 'string' || expectedSlug === '') {
    fail('In content/site.json manca "listings.dealerSlug".');
  }

  console.log(`Leggo ${sourceUrl}`);
  const pages = [];
  let collected = 0;
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    if (page > 1) await sleep(PAUSE_BETWEEN_PAGES_MS);
    const url = page === 1 ? sourceUrl : `${sourceUrl}?page=${page}`;
    const parsed = parseDealerPage(await fetchPage(url));
    pages.push(parsed);
    collected += parsed.listings.length;
    console.log(`  pagina ${page}: ${parsed.listings.length} auto (totale dichiarato ${parsed.total})`);
    if (collected >= parsed.total || parsed.listings.length === 0) break;
  }

  const merged = mergePages(pages, { expectedSlug });
  const total = merged.total;

  const previous = await readJson(OUT_PATH);
  const listings = assignNumbers(merged.listings, previous?.listings);
  const now = new Date();
  const changed = !previous || JSON.stringify(previous.listings) !== JSON.stringify(listings);
  const previousCheck = previous ? Date.parse(previous.checkedAt) : NaN;
  const heartbeat = !changed && (Number.isNaN(previousCheck) || now.getTime() - previousCheck > HEARTBEAT_MS);

  const next = {
    _readme: 'GENERATO da scripts/sync-listings.mjs leggendo AutoScout24. Non modificare a mano: le modifiche vengono sovrascritte.',
    source: sourceUrl,
    checkedAt: changed || heartbeat ? now.toISOString() : previous.checkedAt,
    changedAt: changed ? now.toISOString() : (previous.changedAt ?? previous.checkedAt),
    count: total,
    listings,
  };

  const problems = validateListingsFile(next);
  if (problems.length > 0) fail(`I dati letti non superano i controlli:\n  - ${problems.join('\n  - ')}`);

  const summary = changed
    ? `${total} auto, elenco cambiato`
    : heartbeat ? `${total} auto, nessuna variazione (data di controllo aggiornata)` : `${total} auto, nessuna variazione`;

  if (dryRun) {
    console.log(`\nProva senza scrittura: ${summary}.`);
  } else if (changed || heartbeat) {
    await mkdir(dirname(OUT_PATH), { recursive: true });
    const staging = `${OUT_PATH}.${process.pid}.tmp`;
    await writeFile(staging, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
    await rename(staging, OUT_PATH);
    console.log(`\nScritto data/listings.json: ${summary}.`);
  } else {
    console.log(`\nNiente da scrivere: ${summary}.`);
  }

  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\ncount=${total}\n`);
  }
}

main().catch((error) => {
  if (error instanceof ListingsError) fail(error.message);
  fail(`Errore inatteso: ${error.stack ?? error}`);
});
