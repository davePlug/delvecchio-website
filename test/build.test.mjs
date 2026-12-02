import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, imageSize } from '../scripts/build.mjs';

const quiet = () => {};

test('with the site address, the build writes a sitemap that lists every page and robots.txt points to it', async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'sito-'));
  try {
    const siteUrl = 'https://esempio.github.io/sito';
    await build({ outDir, siteUrl: `${siteUrl}/`, log: quiet });
    const sitemap = await readFile(join(outDir, 'sitemap.xml'), 'utf8');
    assert.ok(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
    const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
    assert.deepEqual(locs, [`${siteUrl}/`, `${siteUrl}/privacy.html`]);
    for (const lastmod of sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) {
      assert.match(lastmod[1], /^\d{4}-\d{2}-\d{2}$/);
    }
    assert.ok(!sitemap.includes('404.html'), 'the "not found" page must not be in the sitemap');
    const robots = await readFile(join(outDir, 'robots.txt'), 'utf8');
    assert.ok(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`));
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});

test('without the site address, no sitemap is written (its addresses must be absolute)', async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'sito-'));
  try {
    await build({ outDir, siteUrl: '', log: quiet });
    await assert.rejects(stat(join(outDir, 'sitemap.xml')), { code: 'ENOENT' });
    const robots = await readFile(join(outDir, 'robots.txt'), 'utf8');
    assert.ok(!robots.includes('Sitemap:'));
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});

test('the built page states the measures of the picture a shared link shows, and the iPhone icon is a square PNG of 180', async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'sito-'));
  try {
    await build({ outDir, siteUrl: 'https://esempio.github.io/sito', log: quiet });
    const home = await readFile(join(outDir, 'index.html'), 'utf8');
    const shared = home.match(/<meta property="og:image" content="[^"]*\/images\/([^"]+)">/)[1];
    const size = imageSize(await readFile(join(outDir, 'images', shared)));
    assert.ok(home.includes(`<meta property="og:image:width" content="${size.width}">`));
    assert.ok(home.includes(`<meta property="og:image:height" content="${size.height}">`));
    const icon = await readFile(join(outDir, 'assets', 'apple-touch-icon.png'));
    assert.deepEqual(imageSize(icon), { width: 180, height: 180 });
    assert.ok(icon.length < 20_000, 'the icon stays light');
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});
