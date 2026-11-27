#!/usr/bin/env node
// VERIFY — the one gate. Run it after every change:  npm run verify
//
//   1. content/site.json is read and checked (errors in plain Italian)
//   2. tests (car-list parser, content checks, page rendering)
//   3. a full build, which also checks data/listings.json and the finished pages
//
// It needs no network. GitHub runs this same command before every
// publication: if it fails there, the site online stays as it was.

import { spawnSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BuildError, build, loadContent } from './build.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function heading(text) {
  console.log(`\n== ${text} ==`);
}

function stop(error) {
  console.error(error instanceof BuildError ? `\n${error.message}` : error);
  console.error('\nVERIFICA FALLITA: correggi i punti qui sopra e riprova con: npm run verify');
  process.exit(1);
}

async function main() {
  heading('1/3 Contenuti (content/site.json)');
  try {
    await loadContent(ROOT);
    console.log('Contenuti a posto.');
  } catch (error) {
    stop(error);
  }

  heading('2/3 Test');
  const testDir = join(ROOT, 'test');
  const files = (await readdir(testDir)).filter((name) => name.endsWith('.test.mjs')).sort().map((name) => join(testDir, name));
  const tests = spawnSync(process.execPath, ['--test', ...files], { cwd: ROOT, stdio: 'inherit' });
  if (tests.status !== 0) {
    console.error('\nVERIFICA FALLITA: i test non passano. Niente è stato pubblicato.');
    process.exit(1);
  }

  heading('3/3 Costruzione del sito');
  try {
    await build();
  } catch (error) {
    stop(error);
  }

  console.log('\nVERIFICA SUPERATA.');
}

main();
