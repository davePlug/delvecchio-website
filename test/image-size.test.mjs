import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { svgProblems, svgSize } from '../scripts/lib/image-size.mjs';
import { BuildError, loadLogo } from '../scripts/build.mjs';
import { makePng } from './helpers.mjs';

const DRAWING = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 214 100"><path fill="#000" d="M0 0h10v10z"/></svg>';

test('reads the measures of an SVG from its viewBox, or from its width and height', () => {
  assert.deepEqual(svgSize(DRAWING), { width: 214, height: 100 });
  assert.deepEqual(svgSize('<svg viewBox="-10,-5, 80.5 40" width="999"></svg>'), { width: 80.5, height: 40 });
  assert.deepEqual(svgSize('<?xml version="1.0"?>\n<svg width="120px" height="60"></svg>'), { width: 120, height: 60 });
  assert.equal(svgSize('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), null);
  assert.equal(svgSize('<svg viewBox="0 0 0 100"></svg>'), null);
  assert.equal(svgSize('not a drawing'), null);
});

test('a logo in SVG must be a plain drawing: nothing that runs, nothing that loads', () => {
  assert.deepEqual(svgProblems(DRAWING), []);
  assert.deepEqual(svgProblems('<svg viewBox="0 0 2 2"><defs><linearGradient id="a"/></defs><path fill="url(#a)" d="M0 0h2v2z"/><a href="#a"/></svg>'), [], 'a reference inside the file is fine');
  const refused = {
    'not an svg': 'just some text',
    script: '<svg viewBox="0 0 1 1"><script>alert(1)</script></svg>',
    handler: '<svg viewBox="0 0 1 1" onload="alert(1)"></svg>',
    'foreign object': '<svg viewBox="0 0 1 1"><foreignObject><p>x</p></foreignObject></svg>',
    'embedded image': '<svg viewBox="0 0 1 1"><image href="data:image/png;base64,AAAA"/></svg>',
    'link to a site': '<svg viewBox="0 0 1 1"><a href="https://example.org/"><path d="M0 0"/></a></svg>',
    'code in a link': '<svg viewBox="0 0 1 1"><a href="javascript:alert(1)"><path d="M0 0"/></a></svg>',
    'remote paint': '<svg viewBox="0 0 1 1"><path fill="url(https://example.org/a.svg#b)" d="M0 0"/></svg>',
    'imported style': '<svg viewBox="0 0 1 1"><style>@import "https://example.org/a.css";</style></svg>',
  };
  for (const [name, text] of Object.entries(refused)) {
    assert.notDeepEqual(svgProblems(text), [], `${name} should be refused`);
  }
});

test('the build reads the logo\'s measures and refuses a logo it cannot trust', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'logo-'));
  await writeFile(join(dir, 'logo.svg'), DRAWING);
  assert.deepEqual(await loadLogo(dir, 'logo.svg'), { file: 'logo.svg', width: 214, height: 100 });

  await writeFile(join(dir, 'logo.png'), makePng(640, 300));
  assert.deepEqual(await loadLogo(dir, 'logo.png'), { file: 'logo.png', width: 640, height: 300 });

  await writeFile(join(dir, 'codice.svg'), '<svg viewBox="0 0 1 1"><script>alert(1)</script></svg>');
  await assert.rejects(loadLogo(dir, 'codice.svg'), (error) => error instanceof BuildError && /non è un disegno semplice/.test(error.message));

  await writeFile(join(dir, 'senza-misure.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h1v1z"/></svg>');
  await assert.rejects(loadLogo(dir, 'senza-misure.svg'), (error) => error instanceof BuildError && /viewBox/.test(error.message));

  await writeFile(join(dir, 'finto.png'), 'this is text, not a picture, padded to be long enough');
  await assert.rejects(loadLogo(dir, 'finto.png'), (error) => error instanceof BuildError && /non è un file PNG valido/.test(error.message));

  await writeFile(join(dir, 'travestito.webp'), makePng(10, 10));
  await assert.rejects(loadLogo(dir, 'travestito.webp'), (error) => error instanceof BuildError && /non è un file WEBP valido/.test(error.message));

  await writeFile(join(dir, 'pesante.svg'), `${DRAWING}${' '.repeat(300_001)}`);
  await assert.rejects(loadLogo(dir, 'pesante.svg'), (error) => error instanceof BuildError && /troppo pesante/.test(error.message));
});
