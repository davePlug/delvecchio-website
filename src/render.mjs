// PAGES — turns content/site.json, data/listings.json and data/instagram.json into HTML.
//
// Rules for anyone (person or AI) editing this file:
//  - No business facts here (names, phone, address, hours, prices, claims):
//    they all come from content/site.json. Only layout and interface labels.
//  - Every value goes through the `html` template, which escapes it. Never use
//    `trusted()` on text from site.json, from AutoScout24 or from Instagram.
//  - No third-party embeds (fonts, maps, analytics, social widgets): they
//    would require a cookie banner. Links are fine, embeds are not.
//  - The car list is rendered here, once. The browser script only sorts and
//    hides these cars; it never builds them.

import { html, jsonForScript, trusted } from './lib/html.mjs';
import { imageUrl } from '../scripts/lib/parse-listings.mjs';
import {
  DAYS, DAY_NAMES, SCHEMA_DAYS, bodyLabel, capitalize, carName, formatCheckedAt, formatDate, formatKm,
  formatPhone, formatPrice, formatRange, formatYear, hoursSummary, sortNewestFirst, whatsappDigits,
} from './lib/format.mjs';

const NEW_TAB = trusted('target="_blank" rel="noopener"');
const NEW_TAB_NOTE = html`<span class="sr"> (si apre in una nuova scheda)</span>`;

function slug(text) {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function whatsappUrl(site, message) {
  const number = whatsappDigits(site.contact.whatsapp || site.contact.phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function joinList(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

/** "Anna Rossi" + "Marco Rossi" -> "Anna e Marco Rossi"; different surnames stay in full. */
function peopleNames(people) {
  const names = people.map((person) => person.name.trim()).filter(Boolean);
  const parts = names.map((name) => name.split(/\s+/));
  const surnames = parts.map((words) => words.slice(1).join(' '));
  const shared = names.length > 1 && surnames[0] !== '' && surnames.every((surname) => surname === surnames[0]);
  return shared ? `${joinList(parts.map((words) => words[0]))} ${surnames[0]}` : joinList(names);
}

/* ------------------------------------------------------------------ shell */

function shell({ site, title, description, body, assets, canonical, ogImage, structuredData, noindex }) {
  const { base, version } = assets;
  return html`<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
${noindex ? html`<meta name="robots" content="noindex">` : ''}
${canonical ? html`<link rel="canonical" href="${canonical}">` : ''}
<meta name="theme-color" content="#2a2b2d">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website">
<meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="${site.business.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
${canonical ? html`<meta property="og:url" content="${canonical}">` : ''}
${ogImage ? html`<meta property="og:image" content="${ogImage}">` : ''}
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${base}fonts/cabin-variable-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}site.css?v=${version}">
${structuredData ? html`<script type="application/ld+json">${jsonForScript(structuredData)}</script>` : ''}
</head>
<body>
${body}
<script src="${base}app.js?v=${version}" defer></script>
</body>
</html>
`.toString();
}

/** Call and WhatsApp: a fixed bar on a phone, part of the fascia on a desk. */
function reach(site) {
  const phone = site.contact.phone;
  const message = `Ciao, vi scrivo dal sito di ${site.business.name}.`;
  return html`<div class="reach" role="group" aria-label="Contatti">
    <a class="reach__call" href="tel:${phone}"><span class="reach__verb">Chiama</span> <span>${formatPhone(phone)}</span></a>
    <a class="reach__wa" href="${whatsappUrl(site, message)}" ${NEW_TAB}>WhatsApp${NEW_TAB_NOTE}</a>
  </div>`;
}

/** `open` leaves the trim off: on the home page the dark band opens onto the photo of the place, and the trim closes that. */
function fascia(site, menu, label, { open = false } = {}) {
  return html`<header class="${open ? 'fascia fascia--open' : 'fascia'}">
  <div class="fascia__in">
    <nav class="menu" aria-label="${label}">
      ${menu}
    </nav>
    ${reach(site)}
  </div>
</header>`;
}

function footer(site, { homeHref, privacyHref }) {
  const { legal, address } = site;
  // The P.IVA is legally required on the home page: until the business supplies
  // it, the slot shows as a marked gap instead of quietly disappearing.
  const lines = [
    legal.companyName,
    legal.registeredOffice ? `Sede legale: ${legal.registeredOffice}` : `${address.street}, ${address.postalCode} ${address.city} (${address.province})`,
    legal.vatNumber ? `P.IVA ${legal.vatNumber}` : html`<span class="foot__missing">P.IVA non ancora inserita</span>`,
    legal.taxCode ? `Codice fiscale ${legal.taxCode}` : '',
    legal.rea ? `REA ${legal.rea}` : '',
    legal.pec ? `PEC ${legal.pec}` : '',
  ].filter(Boolean);
  return html`<footer class="foot">
  <div class="foot__in">
    <ul class="foot__legal">
      ${lines.map((line) => html`<li>${line}</li>`)}
    </ul>
    <p class="foot__links"><a href="${homeHref}">Auto in vendita</a> <a href="${privacyHref}">Privacy</a></p>
  </div>
</footer>`;
}

/* ------------------------------------------------------------------- home */

function car(site, listing, order) {
  const name = carName(listing);
  const price = formatPrice(listing);
  const message = `Ciao, vi scrivo dal sito per la n. ${listing.number}: ${name} (${price}). È ancora disponibile?`;
  const eager = order < 2;
  const photo = listing.image
    ? html`<img src="${imageUrl(listing.image, '480x360')}"
        srcset="${imageUrl(listing.image, '250x188')} 250w, ${imageUrl(listing.image, '480x360')} 480w, ${imageUrl(listing.image, '800x600')} 800w"
        sizes="(min-width: 1320px) 390px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
        width="480" height="360" alt="" decoding="async" referrerpolicy="no-referrer"
        loading="${eager ? 'eager' : 'lazy'}" data-fallback="assets/foto-in-arrivo.svg">`
    : html`<img src="assets/foto-in-arrivo.svg" width="480" height="360" alt="">`;
  return html`<li class="car" id="auto-${listing.number}" data-number="${listing.number}" data-order="${order}"
      data-price="${listing.price ?? ''}" data-km="${listing.km ?? ''}" data-class="${slug(bodyLabel(listing.body))}">
    <a class="car__photo" href="${listing.url}" ${NEW_TAB} tabindex="-1" aria-hidden="true">${photo}</a>
    <p class="car__num"><span class="sr">Numero </span><span aria-hidden="true">N. </span>${listing.number}</p>
    <div class="car__head">
      <h3 class="car__name"><a href="${listing.url}" ${NEW_TAB}>${name}<span class="sr">, scheda su AutoScout24</span>${NEW_TAB_NOTE}</a></h3>
      <p class="car__price"><span class="sr">Prezzo </span>${price}</p>
    </div>
    <dl class="car__facts">
      <div><dt>Anno</dt><dd>${formatYear(listing)}</dd></div>
      <div><dt>Chilometri</dt><dd>${formatKm(listing.km)}</dd></div>
      <div><dt>Alimentazione</dt><dd>${listing.fuel ?? 'alimentazione non indicata'}</dd></div>
      <div><dt>Cambio</dt><dd>${listing.gearbox ?? 'cambio non indicato'}</dd></div>
    </dl>
    ${listing.version ? html`<p class="car__version">${listing.version}</p>` : ''}
    <p class="car__actions">
      <a class="car__wa" href="${whatsappUrl(site, message)}" ${NEW_TAB}>Scrivi su WhatsApp<span class="sr"> per la numero ${listing.number}, ${name}</span>${NEW_TAB_NOTE}</a>
      <a class="car__more" href="${listing.url}" ${NEW_TAB} tabindex="-1" aria-hidden="true">Scheda su AutoScout24</a>
    </p>
  </li>`;
}

/** One Instagram post: its photo through an opening in the wall, then the day and what was written under it. */
function post(item) {
  const day = formatDate(item.date);
  const what = item.kind === 'video' ? 'video' : item.kind === 'album' ? 'album di foto' : 'foto';
  // The opening is 4:5. A photo taller than that has spare height (a share of its own
  // height, in percent) and may slip inside the opening; one that fits stands still.
  const spare = (1 - (5 / 4) / (item.height / item.width)) * 100;
  const tall = spare >= 14;
  return html`<li class="post">
    <a class="${tall ? 'post__photo post__photo--tall' : 'post__photo'}" href="${item.url}" ${NEW_TAB} tabindex="-1" aria-hidden="true"><img src="instagram/${item.image}" width="${item.width}" height="${item.height}" alt="" loading="lazy" decoding="async"${tall ? html` style="--spare: ${spare.toFixed(1)}"` : ''}></a>
    <p class="post__date">${item.kind === 'video' ? 'Video, ' : ''}<time datetime="${item.date}">${day}</time></p>
    <p class="post__text"><a href="${item.url}" ${NEW_TAB}>${item.caption || 'Guarda il post'}<span class="sr">, ${what} su Instagram</span>${NEW_TAB_NOTE}</a></p>
  </li>`;
}

/**
 * What the business shows of itself on Instagram: the latest posts, from the
 * site's own copies of the photos (nothing is loaded from Instagram).
 * With no posts, or no profile address, the section is not there at all.
 */
function feed(site, posts) {
  const profile = site.contact.instagramUrl;
  if (!profile || !Array.isArray(posts) || posts.length === 0) return '';
  return html`<section class="feed" id="instagram" aria-labelledby="instagram-titolo">
  <div class="feed__head">
    <h2 id="instagram-titolo">${site.texts.instagramTitle || 'Su Instagram'}</h2>
    ${site.texts.instagramIntro ? html`<p class="intro">${site.texts.instagramIntro}</p>` : ''}
  </div>
  <ol class="posts">
    ${posts.map((item) => post(item))}
  </ol>
  <p class="feed__foot"><a class="btn" href="${profile}" ${NEW_TAB}>Seguici su Instagram${NEW_TAB_NOTE}</a></p>
</section>`;
}

function lot(site, listings, checkedAt) {
  const ordered = sortNewestFirst(listings);
  const classes = new Map();
  for (const listing of ordered) {
    const label = bodyLabel(listing.body);
    classes.set(label, (classes.get(label) ?? 0) + 1);
  }
  const chips = [...classes.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'it'));
  // The count says "for sale", not "today": when the refresh fails the last
  // good list stays up, and the time of the last check beside it tells the truth.
  const title = html`<h2 id="elenco-titolo"><strong>${plural(ordered.length, 'auto', 'auto')}</strong> in vendita</h2>`;
  const status = html`<p class="lot__status">
    ${checkedAt ? html`<span class="lot__checked">Aggiornato il ${formatCheckedAt(checkedAt)}</span>` : ''}
    <span class="open" data-open-status>${hoursSummary(site.hours)}</span>
  </p>`;

  if (ordered.length === 0) {
    return html`<section class="lot" id="elenco" aria-labelledby="elenco-titolo">
  <div class="lot__head">
    ${title}
  </div>
  ${status}
  <p class="lot__none">In questo momento l'elenco è vuoto. Chiamaci al <a href="tel:${site.contact.phone}">${formatPhone(site.contact.phone)}</a>: ti diciamo noi quali auto stanno arrivando.</p>
  <div class="lot__foot">
    <a class="btn" href="${site.listings.sourceUrl}" ${NEW_TAB}>La nostra pagina su AutoScout24${NEW_TAB_NOTE}</a>
  </div>
</section>`;
  }

  return html`<section class="lot" id="elenco" aria-labelledby="elenco-titolo">
  <div class="lot__head">
    ${title}
  </div>
  ${status}
  <div class="controls">
    <label class="sort" data-controls hidden><span class="sort__word">Ordina</span>
      <select data-sort>
        <option value="recenti">Più recenti</option>
        <option value="prezzo-su">Prezzo più basso</option>
        <option value="prezzo-giu">Prezzo più alto</option>
        <option value="km">Meno chilometri</option>
        <option value="numero">Numero</option>
      </select>
    </label>
    <div class="chips" role="group" aria-label="Filtra per classe" data-controls hidden>
      <button type="button" class="chip" data-class="" data-label="" aria-pressed="true">Tutte <span>${ordered.length}</span></button>
      ${chips.map(([label, count]) => html`<button type="button" class="chip" data-class="${slug(label)}" data-label="${label}" aria-pressed="false">${label} <span>${count}</span></button>`)}
    </div>
  </div>
  <p class="lot__count" data-count aria-live="polite" hidden></p>
  <ol class="cars" data-cars>
    ${ordered.map((listing, order) => car(site, listing, order))}
  </ol>
  <p class="lot__none" data-none hidden>Nessuna auto in questa classe, per ora.</p>
  <div class="lot__foot">
    <div class="lot__notes">
      ${site.texts.lotIntro ? html`<p class="lot__intro">${site.texts.lotIntro}</p>` : ''}
      <p class="lot__fine">${site.listings.disclaimer}</p>
    </div>
    <a class="btn" href="${site.listings.sourceUrl}" ${NEW_TAB}>Tutte le auto su AutoScout24${NEW_TAB_NOTE}</a>
  </div>
</section>`;
}

function terms(site) {
  return html`<section class="terms" id="acquisto" aria-labelledby="acquisto-titolo">
  <div class="terms__head">
    <h2 id="acquisto-titolo">Prima di comprare</h2>
    <p class="intro">${site.texts.promisesIntro}</p>
  </div>
  <ul class="promises">
    ${site.promises.map((promise) => html`<li>
      <h3>${promise.title}</h3>
      <p>${promise.text}</p>
    </li>`)}
  </ul>
  ${site.legal.financeDisclaimer ? html`<p class="terms__fine">${site.legal.financeDisclaimer}</p>` : ''}
</section>`;
}

/** The one concrete field: who the people are, then what the workshop does. */
function ground(site) {
  return html`<div class="ground">
  <section class="about" id="chi-siamo" aria-labelledby="chi-siamo-titolo">
    <h2 id="chi-siamo-titolo">${site.about.title}</h2>
    ${site.about.paragraphs.map((paragraph) => html`<p>${paragraph}</p>`)}
    ${site.people.length > 0 ? html`<ul class="people">
      ${site.people.map((person) => html`<li><strong>${person.name}</strong> <span>${person.role}</span></li>`)}
    </ul>` : ''}
  </section>
  <section class="service" id="assistenza" aria-labelledby="assistenza-titolo">
    <h2 id="assistenza-titolo">Assistenza</h2>
    <ul class="services">
      ${site.services.map((item) => html`<li>${item.name}</li>`)}
    </ul>
  </section>
</div>`;
}

function hoursTable(site) {
  return html`<table class="hours">
    <caption class="sr">Orari di apertura</caption>
    <tbody>
      ${DAYS.map((day) => {
        const ranges = site.hours[day] ?? [];
        return html`<tr data-day="${day}">
        <th scope="row">${capitalize(DAY_NAMES[day].long)}</th>
        <td>${ranges.length === 0 ? 'Chiuso' : ranges.map((range) => html`<span>${formatRange(range)}</span>`)}</td>
      </tr>`;
      })}
    </tbody>
  </table>`;
}

function visit(site) {
  const { address, contact } = site;
  const closures = (site.hours.closures ?? []).filter((closure) => closure.date >= new Date().toISOString().slice(0, 10));
  const message = `Ciao, vi scrivo dal sito di ${site.business.name}.`;
  return html`<section class="visit" id="orari" aria-labelledby="orari-titolo">
  <h2 id="orari-titolo">Orari e indirizzo</h2>
  <p class="intro">${site.texts.contactIntro}</p>
  <div class="visit__grid">
    <div class="visit__hours">
      ${hoursTable(site)}
      ${closures.length > 0 ? html`<p class="visit__closures">Chiusure in programma: ${closures.map((closure) => `${formatDate(closure.date)} (${closure.reason})`).join(', ')}.</p>` : ''}
    </div>
    <div class="visit__where">
      <address>
        <span class="visit__street">${address.street}</span>
        <span class="visit__town">${address.postalCode} ${address.city} (${address.province})</span>
      </address>
      <p><a class="btn" href="${address.mapsUrl}" ${NEW_TAB}>Apri in Google Maps${NEW_TAB_NOTE}</a></p>
      <p class="visit__phone"><a href="tel:${contact.phone}"><span class="sr">Chiama il </span>${formatPhone(contact.phone)}</a></p>
      <p><a class="btn btn--go" href="${whatsappUrl(site, message)}" ${NEW_TAB}>Scrivi su WhatsApp${NEW_TAB_NOTE}</a></p>
      ${contact.instagramUrl || contact.facebookUrl || contact.email ? html`<ul class="visit__more">
        ${contact.instagramUrl ? html`<li><a href="${contact.instagramUrl}" ${NEW_TAB}>Instagram${NEW_TAB_NOTE}</a></li>` : ''}
        ${contact.facebookUrl ? html`<li><a href="${contact.facebookUrl}" ${NEW_TAB}>Facebook${NEW_TAB_NOTE}</a></li>` : ''}
        ${contact.email ? html`<li><a href="mailto:${contact.email}">${contact.email}</a></li>` : ''}
      </ul>` : ''}
    </div>
  </div>
</section>`;
}

function structuredData(site, { siteUrl, ogImage }) {
  const { address, contact } = site;
  const sameAs = [contact.instagramUrl, contact.facebookUrl, site.listings.sourceUrl].filter(Boolean);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: site.business.name,
    legalName: site.legal.companyName,
    telephone: contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.postalCode,
      addressLocality: address.city,
      addressRegion: address.province,
      addressCountry: 'IT',
    },
    openingHoursSpecification: DAYS.flatMap((day) => (site.hours[day] ?? []).map((range) => {
      const [opens, closes] = range.split('-');
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${SCHEMA_DAYS[day]}`, opens, closes };
    })),
    sameAs,
  };
  if (Number.isFinite(address.lat) && Number.isFinite(address.lng)) {
    data.geo = { '@type': 'GeoCoordinates', latitude: address.lat, longitude: address.lng };
  }
  if (siteUrl) data.url = `${siteUrl}/`;
  if (ogImage) data.image = ogImage;
  if (site.legal.vatNumber) data.vatID = `IT${site.legal.vatNumber}`;
  if (contact.email) data.email = contact.email;
  return data;
}

function hoursData(site) {
  const hours = {};
  for (const day of DAYS) hours[day] = site.hours[day] ?? [];
  return { hours, closures: (site.hours.closures ?? []).map((closure) => closure.date) };
}

export function renderHome({ site, listings, checkedAt, posts = [], siteUrl = '', assetVersion = 'dev' }) {
  const name = site.business.name;
  const sign = site.business.signName;
  // The words that stand on the real sign are marked, so the name can be set like it.
  const splitName = sign && name.endsWith(sign) && name.length > sign.length
    ? html`${name.slice(0, name.length - sign.length).trim()} <span>${sign}</span>`
    : html`${name}`;
  const photo = site.photos[0];
  const ogImage = siteUrl && photo ? `${siteUrl}/images/${photo.file}` : '';
  // Who you meet there: the last line under the name.
  const note = site.people.length > 0 ? `In sede trovi ${peopleNames(site.people)}.` : '';
  const menu = html`<a href="#elenco">Auto</a>
      <a href="#acquisto">Acquisto</a>
      <a href="#assistenza">Assistenza</a>
      <a href="#orari">Orari<span class="menu__more"> e indirizzo</span></a>`;

  const body = html`<a class="skip" href="#elenco">Vai all'elenco delle auto</a>
${fascia(site, menu, 'Sezioni della pagina', { open: true })}
<div class="${photo ? 'mast mast--photo' : 'mast'}">
  ${photo ? html`<div class="mast__photo">
    <img src="images/${photo.file}" width="${photo.width ?? 1600}" height="${photo.height ?? 1000}" alt="${photo.alt}" decoding="async" fetchpriority="high"${photo.focus ? html` style="--focus: ${photo.focus}"` : ''}>
  </div>` : ''}
  <div class="mast__in">
    <h1 class="sign">${splitName}</h1>
    <p class="mast__lead">${site.business.tagline}</p>
    ${note ? html`<p class="mast__note">${note}</p>` : ''}
  </div>
</div>
<div class="trim"></div>
<main>
${feed(site, posts)}
${lot(site, listings, checkedAt)}
${terms(site)}
${ground(site)}
${visit(site)}
</main>
${footer(site, { homeHref: '#elenco', privacyHref: 'privacy.html' })}
<script type="application/json" id="orari-dati">${jsonForScript(hoursData(site))}</script>`;

  return shell({
    site,
    title: site.seo.title,
    description: site.seo.description,
    body,
    assets: { base: 'assets/', version: assetVersion },
    canonical: siteUrl ? `${siteUrl}/` : '',
    ogImage,
    structuredData: structuredData(site, { siteUrl, ogImage }),
  });
}

/* ---------------------------------------------------------- other pages */

export function renderPrivacy({ site, siteUrl = '', assetVersion = 'dev' }) {
  const { legal, address, contact } = site;
  const body = html`<a class="skip" href="#testo">Vai al testo</a>
${fascia(site, html`<a href="./">Torna alle auto</a>`, 'Navigazione')}
<div class="front front--page">
  <div class="front__sign">
    <h1 class="sign">Privacy</h1>
    <p class="front__lead">Aggiornata il ${formatDate(site.privacy.updated)}</p>
  </div>
</div>
<main class="prose" id="testo">
  <h2>Chi tratta i dati</h2>
  <p>Il titolare del trattamento è ${legal.companyName}, ${address.street}, ${address.postalCode} ${address.city} (${address.province}). Telefono ${formatPhone(contact.phone)}${contact.email ? `, email ${contact.email}` : ''}.</p>
  ${site.privacy.sections.map((section) => html`<h2>${section.title}</h2>
  ${section.paragraphs.map((paragraph) => html`<p>${paragraph}</p>`)}`)}
</main>
${footer(site, { homeHref: './', privacyHref: 'privacy.html' })}`;

  return shell({
    site,
    title: `Privacy | ${site.business.name}`,
    description: `Come ${site.business.name} tratta i dati di chi visita il sito.`,
    body,
    assets: { base: 'assets/', version: assetVersion },
    canonical: siteUrl ? `${siteUrl}/privacy.html` : '',
  });
}

/** `basePath` is absolute ("/" or "/repo/") because a 404 can be shown at any depth. */
export function renderNotFound({ site, basePath = '/', assetVersion = 'dev' }) {
  const body = html`${fascia(site, html`<a href="${basePath}">Torna alle auto</a>`, 'Navigazione')}
<main class="front front--page">
  <div class="front__sign">
    <h1 class="sign">Pagina non trovata</h1>
    <p class="front__lead">Questa pagina non esiste, o non esiste più.</p>
    <p><a class="btn" href="${basePath}#elenco">Vai alle auto in vendita</a></p>
  </div>
</main>
${footer(site, { homeHref: basePath, privacyHref: `${basePath}privacy.html` })}`;

  return shell({
    site,
    title: `Pagina non trovata | ${site.business.name}`,
    description: 'Pagina non trovata.',
    body,
    assets: { base: `${basePath}assets/`, version: assetVersion },
    noindex: true,
  });
}
