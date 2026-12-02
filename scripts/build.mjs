#!/usr/bin/env node
// BUILD: content/site.json + data/listings.json (+ data/instagram.json) -> dist/ (the published site)
//
//   node scripts/build.mjs
//   SITE_URL=https://example.org node scripts/build.mjs   (sets absolute URLs)
//
// The build refuses to write a broken site: it validates the content and the
// car list first, and checks the finished pages at the end.
//
// Rules for anyone (person or AI) editing this file:
//  - No dependencies. Node built-ins only.
//  - Never delete anything this script did not create itself.

import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, unlink, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateContent } from './lib/validate-content.mjs';
import { validateListingsFile } from './lib/parse-listings.mjs';
import { InstagramError, checkImageBytes, validateInstagramFile } from './lib/parse-instagram.mjs';
import { imageSize, imageType, svgProblems, svgSize } from './lib/image-size.mjs';
import { renderHome, renderNotFound, renderPrivacy } from '../src/render.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_PHOTO_BYTES = 1_500_000;
const MAX_SHARE_BYTES = 300_000;
const MAX_LOGO_BYTES = 300_000;
const PHOTO_HOST = 'https://prod.pictures.autoscout24.net/';
const MANIFEST = '.build-manifest.json';

export class BuildError extends Error {
  constructor(title, details = []) {
    super([title, ...details.map((line) => `  - ${line}`)].join('\n'));
    this.name = 'BuildError';
  }
}

async function readJsonFile(path, label) {
  let text;
  try {
    text = await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      const problem = new BuildError(`Manca il file ${label}.`, label.includes('listings') ? ['Esegui: npm run sync'] : []);
      problem.missing = true;
      throw problem;
    }
    throw error;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new BuildError(`${label} non è JSON valido: ${error.message}`, [
      'Di solito è una virgola o una virgoletta mancante. Ricontrolla l\'ultima modifica.',
    ]);
  }
}

async function listFiles(dir) {
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return out;
    throw error;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await listFiles(path));
    else if (entry.isFile() && entry.name !== '.DS_Store') out.push(path);
  }
  return out;
}

export { imageSize };

/**
 * Checks on the finished pages. They catch the ways this project usually gets
 * broken: third-party embeds, absolute paths, inline handlers.
 */
export function checkPages(pages) {
  const problems = [];
  for (const [file, markup] of Object.entries(pages)) {
    const rootPathsAllowed = file === '404.html';
    if (/<iframe\b/i.test(markup)) problems.push(`${file}: contiene un <iframe>. Niente contenuti incorporati da altri siti (mappe, video, widget).`);
    if (/<[^>]+\son[a-z]+\s*=/i.test(markup)) problems.push(`${file}: contiene un gestore di eventi scritto nell'HTML (onclick, onerror...).`);

    for (const tag of markup.matchAll(/<(img|script|link|source|video|audio|embed|object)\b[^>]*>/gi)) {
      const kind = tag[1].toLowerCase();
      const attrs = [...tag[0].matchAll(/\s(src|href|srcset|data)\s*=\s*"([^"]*)"/gi)];
      for (const [, attr, value] of attrs) {
        const urls = attr.toLowerCase() === 'srcset' ? value.split(',').map((part) => part.trim().split(/\s+/)[0]) : [value];
        for (const url of urls) {
          if (url === '' || url.startsWith('data:')) continue;
          if (kind === 'link' && /rel="canonical"/i.test(tag[0])) continue;
          if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) {
            if (kind === 'img' && url.startsWith(PHOTO_HOST)) continue;
            problems.push(`${file}: <${kind}> carica "${url}" da un altro sito. Sono ammesse solo le foto delle auto da AutoScout24.`);
          } else if (url.startsWith('/') && !rootPathsAllowed) {
            problems.push(`${file}: <${kind}> usa il percorso assoluto "${url}". I percorsi devono essere relativi (senza "/" iniziale).`);
          }
        }
      }
    }

    for (const link of markup.matchAll(/<a\b[^>]*\shref\s*=\s*"([^"]*)"/gi)) {
      const href = link[1];
      if (href.startsWith('http://')) problems.push(`${file}: link non sicuro "${href}" (usa https://).`);
      if (/^javascript:/i.test(href)) problems.push(`${file}: link con codice "${href}".`);
      if (href.startsWith('/') && !rootPathsAllowed) problems.push(`${file}: il link "${href}" usa un percorso assoluto.`);
    }
  }
  return problems;
}

/** Reads and checks content/site.json and its photos. Throws a BuildError in plain Italian. */
export async function loadContent(root = ROOT) {
  const site = await readJsonFile(join(root, 'content/site.json'), 'content/site.json');
  const imagesDir = join(root, 'content/images');
  const imageFiles = (await listFiles(imagesDir)).map((path) => relative(imagesDir, path));
  const { errors, warnings } = validateContent(site, { imageExists: (file) => imageFiles.includes(file) });
  if (errors.length > 0) throw new BuildError('content/site.json ha errori: il sito NON è stato aggiornato.', errors);

  const photos = [];
  for (const photo of site.photos) {
    const source = join(imagesDir, photo.file);
    const info = await stat(source);
    if (info.size > MAX_PHOTO_BYTES) {
      throw new BuildError(`La foto content/images/${photo.file} è troppo pesante (${(info.size / 1_000_000).toFixed(1)} MB).`, [
        'Massimo 1,5 MB. Su Mac: sips -Z 2000 -s format jpeg -s formatOptions 80 foto.jpg --out foto.jpg',
      ]);
    }
    const size = imageSize(await readFile(source));
    // The light copy a shared link shows has measures of its own, stated with it.
    const shareSize = photo.share ? imageSize(await readFile(join(imagesDir, photo.share))) : null;
    photos.push({
      ...photo,
      ...(size ?? {}),
      ...(shareSize ? { shareWidth: shareSize.width, shareHeight: shareSize.height } : {}),
    });
  }
  // The first photo is the one a shared link shows. WhatsApp leaves the
  // picture out of the preview when the file is over about 300 kB.
  const shared = site.photos[0] ? site.photos[0].share || site.photos[0].file : '';
  if (shared) {
    const bytes = (await stat(join(imagesDir, shared))).size;
    if (bytes > MAX_SHARE_BYTES) {
      warnings.push(`La foto per le anteprime dei link (content/images/${shared}) pesa ${Math.round(bytes / 1000)} kB: oltre 300 kB WhatsApp non la mostra. Fanne una copia leggera (su Mac: sips -Z 1200 -s formatOptions 80 ${shared} --out ${shared.replace(/\.[a-z]+$/, '')}-condivisione.jpg) e scrivine il nome in "photos[0].share".`);
    }
  }
  const logo = site.business.logo ? await loadLogo(imagesDir, site.business.logo) : null;
  return { site: { ...site, photos, logo }, photos, logo, imagesDir, warnings };
}

/**
 * The logo named in "business.logo": its measures, read from the file itself.
 * An SVG must be a plain drawing (shapes and colours, nothing that runs or
 * loads); a PNG or WebP must be what its name says.
 */
export async function loadLogo(imagesDir, file) {
  const bytes = await readFile(join(imagesDir, file));
  if (bytes.length > MAX_LOGO_BYTES) {
    throw new BuildError(`Il logo content/images/${file} è troppo pesante (${Math.round(bytes.length / 1000)} kB).`, [
      'Massimo 300 kB. Un logo SVG pesa di solito pochi kB: esportalo senza immagini incorporate.',
    ]);
  }
  if (file.endsWith('.svg')) {
    const text = bytes.toString('utf8');
    const problems = svgProblems(text);
    if (problems.length > 0) {
      throw new BuildError(`Il logo content/images/${file} non è un disegno semplice: ${problems.join('; ')}.`, [
        'Un logo SVG deve contenere solo forme e colori. Esportalo di nuovo come SVG semplice, oppure usa un PNG.',
      ]);
    }
    const size = svgSize(text);
    if (!size) {
      throw new BuildError(`Non riesco a leggere le misure del logo content/images/${file}.`, [
        'Il file SVG deve avere l\'attributo viewBox, per esempio viewBox="0 0 214 100".',
      ]);
    }
    return { file, ...size };
  }
  const size = imageSize(bytes);
  if (!size || imageType(bytes) !== file.split('.').pop()) {
    throw new BuildError(`Il logo content/images/${file} non è un file ${file.split('.').pop().toUpperCase()} valido.`, [
      'Esportalo di nuovo dal programma di grafica, in formato SVG, PNG o WebP.',
    ]);
  }
  return { file, ...size };
}

/**
 * Reads data/instagram.json and checks that every photo it names is there and
 * is a photo. No file means no posts. A broken file stops the build.
 */
export async function loadPosts(root = ROOT, instagramDir = join(root, 'data/instagram')) {
  let file;
  try {
    file = await readJsonFile(join(root, 'data/instagram.json'), 'data/instagram.json');
  } catch (error) {
    if (error instanceof BuildError && error.missing) return [];
    throw error;
  }
  const regenerate = 'Rigeneralo con: npm run sync:instagram (dopo una nuova lettura del profilo, vedi AGENTS.md)';
  const problems = validateInstagramFile(file);
  if (problems.length > 0) {
    throw new BuildError('data/instagram.json non supera i controlli (non va modificato a mano).', [...problems, regenerate]);
  }
  for (const post of file.posts) {
    let bytes;
    try {
      bytes = await readFile(join(instagramDir, post.image));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      throw new BuildError(`Manca la foto data/instagram/${post.image} del post ${post.code}.`, [regenerate]);
    }
    try {
      checkImageBytes(bytes);
    } catch (error) {
      if (!(error instanceof InstagramError)) throw error;
      throw new BuildError(`La foto data/instagram/${post.image} non supera i controlli: ${error.message}`, [regenerate]);
    }
  }
  return file.posts;
}

export async function build({ root = ROOT, outDir = join(root, 'dist'), siteUrl = process.env.SITE_URL ?? '', log = console.log } = {}) {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 20) throw new BuildError(`Serve Node 20 o più recente (questo è ${process.versions.node}).`);

  const normalizedUrl = siteUrl.trim().replace(/\/+$/, '');
  if (normalizedUrl && !/^https:\/\/[^\s]+$/.test(normalizedUrl)) throw new BuildError(`SITE_URL non valido: "${siteUrl}".`);
  const basePath = normalizedUrl ? `${new URL(normalizedUrl).pathname.replace(/\/+$/, '')}/` : '/';

  // 1. Content
  const { site, photos, logo, imagesDir, warnings } = await loadContent(root);
  const siteForPages = site;

  // 2. Cars
  const listingsFile = await readJsonFile(join(root, 'data/listings.json'), 'data/listings.json');
  const listingProblems = validateListingsFile(listingsFile);
  if (listingProblems.length > 0) {
    throw new BuildError('data/listings.json non supera i controlli (non va modificato a mano).', [...listingProblems, 'Rigeneralo con: npm run sync']);
  }

  // 2b. Instagram posts. Optional: without the file the page simply has no such section.
  const instagramDir = join(root, 'data/instagram');
  const posts = await loadPosts(root, instagramDir);

  // 3. Assets
  const staticDir = join(root, 'src/static');
  const staticFiles = await listFiles(staticDir);
  const hash = createHash('sha256');
  for (const file of staticFiles.filter((path) => /\.(css|js)$/.test(path)).sort()) hash.update(await readFile(file));
  const assetVersion = hash.digest('hex').slice(0, 10);

  // 4. Pages
  const pages = {
    'index.html': renderHome({ site: siteForPages, listings: listingsFile.listings, checkedAt: listingsFile.checkedAt, posts, siteUrl: normalizedUrl, assetVersion }),
    'privacy.html': renderPrivacy({ site: siteForPages, siteUrl: normalizedUrl, assetVersion }),
    '404.html': renderNotFound({ site: siteForPages, basePath, assetVersion }),
  };
  const pageProblems = checkPages(pages);
  if (pageProblems.length > 0) throw new BuildError('Le pagine costruite non superano i controlli: il sito NON è stato aggiornato.', pageProblems);

  // 5. Write
  const written = [];
  const put = async (name, data) => {
    const target = join(outDir, name);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, data);
    written.push(name.split(sep).join('/'));
  };
  const copy = async (source, name) => {
    const target = join(outDir, name);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(source, target);
    written.push(name.split(sep).join('/'));
  };

  for (const [name, markup] of Object.entries(pages)) await put(name, markup);
  for (const file of staticFiles) await copy(file, join('assets', relative(staticDir, file)));
  for (const photo of photos) {
    await copy(join(imagesDir, photo.file), join('images', photo.file));
    if (photo.share) await copy(join(imagesDir, photo.share), join('images', photo.share));
  }
  if (logo) await copy(join(imagesDir, logo.file), join('images', logo.file));
  for (const post of posts) await copy(join(instagramDir, post.image), join('instagram', post.image));

  const robots = ['User-agent: *', 'Allow: /'];
  if (normalizedUrl) {
    robots.push(`Sitemap: ${normalizedUrl}/sitemap.xml`);
    const today = new Date().toISOString().slice(0, 10);
    await put('sitemap.xml', [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      `  <url><loc>${normalizedUrl}/</loc><lastmod>${today}</lastmod></url>`,
      `  <url><loc>${normalizedUrl}/privacy.html</loc><lastmod>${site.privacy.updated}</lastmod></url>`,
      '</urlset>',
      '',
    ].join('\n'));
  }
  await put('robots.txt', `${robots.join('\n')}\n`);

  // 6. Remove only files a previous build created and this one no longer does.
  let previous = [];
  try {
    previous = JSON.parse(await readFile(join(outDir, MANIFEST), 'utf8'));
  } catch { /* first build */ }
  for (const stale of previous.filter((name) => !written.includes(name))) {
    await unlink(join(outDir, stale)).catch(() => {});
  }
  await writeFile(join(outDir, MANIFEST), `${JSON.stringify(written.sort(), null, 2)}\n`);

  for (const warning of warnings) {
    log(process.env.GITHUB_ACTIONS ? `::warning title=Da completare::${warning}` : `  attenzione: ${warning}`);
  }
  log(`Sito costruito in ${relative(root, outDir) || outDir}: ${listingsFile.listings.length} auto, ${posts.length} post Instagram, ${Object.keys(pages).length} pagine${normalizedUrl ? `, indirizzo ${normalizedUrl}` : ''}.`);
  return { warnings, pages, count: listingsFile.listings.length, posts: posts.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  build().catch((error) => {
    console.error(error instanceof BuildError ? `\n${error.message}\n` : error);
    process.exit(1);
  });
}
