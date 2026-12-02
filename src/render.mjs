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
//    hides these cars, and puts the first of them in the first place; it
//    never builds them.
//  - A number set large (`numerals`) is hidden from screen readers: the same
//    number always stands beside it as text, with the words it needs.

import { html, jsonForScript, trusted } from './lib/html.mjs';
import { numerals } from './lib/numerals.mjs';
import { imageUrl } from '../scripts/lib/parse-listings.mjs';
import {
  DAYS, DAY_NAMES, SCHEMA_DAYS, bodyLabel, capitalize, carName, formatCheckedAt, formatDate,
  formatPhone, formatPrice, formatRange, formatYear, groupThousands, hoursSummary, sortNewestFirst, whatsappDigits,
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

/** A name set so that a compound such as "Mercedes-Benz" is never broken at its hyphen. */
function unbroken(name) {
  return name.split(' ').map((word, index) => html`${index > 0 ? ' ' : ''}${word.includes('-') ? html`<span class="nb">${word}</span>` : word}`);
}

/** The digits of a phone number in groups a large number can break between: "334 597 3246" stays, a long run is cut in fours. */
function digitGroups(phone) {
  return formatPhone(phone).split(/\s+/).flatMap((group) => group.replace(/\D/g, '').match(/\d{1,4}/g) ?? []);
}

/** A price a large figure can show: a whole number of euro above zero. */
function hasPrice(listing) {
  return Number.isInteger(listing.price) && listing.price > 0;
}

/** The digits of a price as they are set large, in groups of three: 36900 -> "36 900". */
function priceDigits(price) {
  return groupThousands(price).replace(/\./g, ' ');
}

/* ------------------------------------------------------------------ shell */

function shell({ site, title, description, body, assets, canonical, ogImage, ogImageMeta, structuredData, noindex }) {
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
<meta name="theme-color" content="#ffffff">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website">
<meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="${site.business.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
${canonical ? html`<meta property="og:url" content="${canonical}">` : ''}
${ogImage ? html`<meta property="og:image" content="${ogImage}">` : ''}
${ogImage && ogImageMeta?.width && ogImageMeta?.height ? html`<meta property="og:image:width" content="${ogImageMeta.width}">
<meta property="og:image:height" content="${ogImageMeta.height}">` : ''}
${ogImage && ogImageMeta?.alt ? html`<meta property="og:image:alt" content="${ogImageMeta.alt}">` : ''}
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="preload" href="${base}fonts/archivo-variable-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}site.css?v=${version}">
<script src="${base}app.js?v=${version}" defer></script>
${structuredData ? html`<script type="application/ld+json">${jsonForScript(structuredData)}</script>` : ''}
</head>
<body>
${body}
</body>
</html>
`.toString();
}

/** The two drawn signs of the bar: a handset and a square speech balloon, in one stroke, in the colour of their words. */
const ICON_CALL = trusted('<svg class="reach__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>');
const ICON_WRITE = trusted('<svg class="reach__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 4h18v13H10l-5 4v-4H3z"/><path d="M7 9h10M7 13h6"/></svg>');

/**
 * Call and WhatsApp. They stand twice in the page and show once: in the top
 * row on a desk (`top`), in a bar fixed to the bottom of a phone (`bar`).
 * In the bar each is a sign and two lines: the small one says what to do,
 * the large one with what (the number, WhatsApp).
 */
function reach(site, place) {
  const phone = site.contact.phone;
  const message = `Ciao, vi scrivo dal sito di ${site.business.name}.`;
  if (place === 'bar') {
    return html`<div class="reach reach--bar" role="group" aria-label="Contatti">
    <a class="reach__call" href="tel:${phone}">${ICON_CALL}<span class="reach__words"><span class="reach__small">Chiama</span> <span class="reach__big">${formatPhone(phone)}</span></span></a>
    <a class="reach__wa" href="${whatsappUrl(site, message)}" ${NEW_TAB}>${ICON_WRITE}<span class="reach__words"><span class="reach__small">Scrivici su</span> <span class="reach__big">WhatsApp</span></span>${NEW_TAB_NOTE}</a>
  </div>`;
  }
  return html`<div class="reach reach--${place}" role="group" aria-label="Contatti">
    <a class="reach__call" href="tel:${phone}"><span class="reach__verb">Chiama</span> <span>${formatPhone(phone)}</span></a>
    <a class="reach__wa" href="${whatsappUrl(site, message)}" ${NEW_TAB}>WhatsApp${NEW_TAB_NOTE}</a>
  </div>`;
}

/** The name: the words that stand on the real sign are marked, so they can carry the weight. */
function businessName(site) {
  const name = site.business.name;
  const sign = site.business.signName;
  return sign && name.endsWith(sign) && name.length > sign.length
    ? html`${name.slice(0, name.length - sign.length).trim()} <span>${sign}</span>`
    : html`${name}`;
}

/**
 * The top of every page: the menu, the mark with the name beside it, Call and
 * WhatsApp. On the home page the name is the page's title; elsewhere the mark
 * and the name lead back to the home page (`homeHref`).
 */
function top(site, { menu, label, homeHref = '', imagesBase = 'images/' }) {
  const mark = site.logo
    ? html`<img class="brand__mark" src="${imagesBase}${site.logo.file}" width="${site.logo.width}" height="${site.logo.height}" alt="">`
    : '';
  // Who you meet there: the last line beside the mark.
  const note = site.people.length > 0 ? `In sede trovi ${peopleNames(site.people)}.` : '';
  const lines = html`<p class="brand__lead">${site.business.tagline}</p>
      ${note ? html`<p class="brand__note">${note}</p>` : ''}`;
  const brand = homeHref
    ? html`<div class="brand">
    ${mark ? html`<a class="brand__home" href="${homeHref}" tabindex="-1" aria-hidden="true">${mark}</a>` : ''}
    <div class="brand__text">
      <p class="brand__name"><a href="${homeHref}">${businessName(site)}</a></p>
      ${lines}
    </div>
  </div>`
    : html`<div class="brand">
    ${mark}
    <div class="brand__text">
      <h1 class="brand__name">${businessName(site)}</h1>
      ${lines}
    </div>
  </div>`;
  return html`<header class="top" data-snap>
  <nav class="menu" aria-label="${label}">
    ${menu}
  </nav>
  ${brand}
  ${reach(site, 'top')}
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
  return html`<footer class="foot" data-snap>
  <ul class="foot__legal">
    ${lines.map((line) => html`<li>${line}</li>`)}
  </ul>
  <p class="foot__links"><a href="${homeHref}">Auto in vendita</a> <a href="${privacyHref}">Privacy</a></p>
</footer>`;
}

/** Everything a page shows stands on one sheet of ruled paper; the bar with Call and WhatsApp is fixed outside it. */
function sheet(site, content) {
  return html`<div class="page"><div class="sheet">
${content}
</div></div>
${reach(site, 'bar')}`;
}

/* ------------------------------------------------------------------- home */

/**
 * One car. `lead` is the car that stands large on its plane; `eager` asks for
 * its photo at once; `anchor` gives it its address (#auto-N), which a car has
 * once in the page even when it stands twice.
 */
function car(site, listing, order, { lead = order === 0, eager = order < 2, anchor = true } = {}) {
  const name = carName(listing);
  const price = formatPrice(listing);
  const message = `Ciao, vi scrivo dal sito per la n. ${listing.number}: ${name} (${price}). È ancora disponibile?`;
  const first = lead;
  // The first car stands large on a desk: it is offered a larger photo, and
  // on a phone it is the largest image of the first screen, so it is fetched
  // first. The photo's alt names the car for image search; screen readers
  // never meet it twice, since the link around the photo is hidden from them.
  // No real car name holds "=": dropping it keeps a hostile name from reading
  // as an event handler inside the tag, which the page check refuses.
  const photoAlt = name.replace(/=/g, ' ');
  const photo = listing.image
    ? html`<img src="${imageUrl(listing.image, '480x360')}"
        srcset="${imageUrl(listing.image, '250x188')} 250w, ${imageUrl(listing.image, '480x360')} 480w, ${imageUrl(listing.image, '800x600')} 800w, ${imageUrl(listing.image, '1280x960')} 1280w"
        sizes="${first ? '(min-width: 1024px) 54vw, (min-width: 640px) 88vw, 85vw' : '(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 85vw'}"
        width="480" height="360" alt="${photoAlt}" decoding="async" referrerpolicy="no-referrer"
        loading="${eager ? 'eager' : 'lazy'}"${first ? html` fetchpriority="high"` : ''} data-fallback="assets/foto-in-arrivo.svg">`
    : html`<img src="assets/foto-in-arrivo.svg" width="480" height="360" alt="">`;
  // What a car costs is the number set large on it, the euro sign after it;
  // the same price stands beside it as text for screen readers. A car with
  // no price says so in words.
  const cost = hasPrice(listing)
    ? html`<p class="car__price" data-snap><span class="sr">Prezzo ${price}</span>${numerals(priceDigits(listing.price), { className: 'num num--price' })}<span class="car__euro" aria-hidden="true">€</span></p>`
    : html`<p class="car__price car__price--words" data-snap>${listing.priceText ? html`<span class="sr">Prezzo </span>` : ''}${price}</p>`;
  return html`<li class="car"${anchor ? html` id="auto-${listing.number}"` : ''} data-number="${listing.number}" data-order="${order}"
      data-price="${listing.price ?? ''}" data-class="${slug(bodyLabel(listing.body))}">
    <a class="car__photo" href="${listing.url}" ${NEW_TAB} tabindex="-1" aria-hidden="true">${photo}</a>
    <div class="car__text">
      <div class="car__head" data-snap>
        <h3 class="car__name"><a href="${listing.url}" ${NEW_TAB}>${unbroken(name)}<span class="sr">, scheda su AutoScout24</span>${NEW_TAB_NOTE}</a></h3>
        <p class="car__ref"><span class="sr">Numero ${listing.number}</span><span aria-hidden="true">N. ${listing.number}</span></p>
      </div>
      ${cost}
      <dl class="car__facts" data-snap>
        <div><dt>Anno</dt><dd>${formatYear(listing)}</dd></div>
        <div><dt>Alimentazione</dt><dd>${listing.fuel ?? 'alimentazione non indicata'}</dd></div>
      </dl>
      ${listing.version ? html`<p class="car__version" data-snap>${listing.version}</p>` : ''}
    </div>
    <p class="car__actions">
      <a class="car__wa" href="${whatsappUrl(site, message)}" ${NEW_TAB}>Scrivi su WhatsApp<span class="sr"> per la numero ${listing.number}, ${name}</span>${NEW_TAB_NOTE}</a>
      <a class="car__more" href="${listing.url}" ${NEW_TAB} tabindex="-1" aria-hidden="true">Scheda su AutoScout24</a>
    </p>
  </li>`;
}

/**
 * What goes with the head of the list: the line that says what the cars'
 * numbers are for, the order and the classes, the line that counts a class.
 * With the Instagram posts in the page they stand once, over the other cars
 * (`rest`). With none they stand twice and show once: beside the opening
 * lines from a tablet up (`head`), under the first car on a phone (`under`),
 * where above it they would push that car off the first screen.
 * The classes and the order are one table of equal cells at every width
 * (two across on a phone): the order is the cell after the last class.
 * With one car alone there is nothing to sort or filter (`chips` is empty).
 */
function tools(site, chips, total, place) {
  const intro = site.texts.lotIntro;
  if (!intro && chips.length === 0) return '';
  const sort = html`<label class="sort" data-controls hidden><span class="sort__word">Ordina</span>
        <select data-sort>
          <option value="recenti">Più recenti</option>
          <option value="prezzo-su">Prezzo più basso</option>
          <option value="prezzo-giu">Prezzo più alto</option>
          <option value="numero">Numero</option>
        </select>
      </label>`;
  const classes = html`<div class="chips" role="group" aria-label="Filtra per classe" data-controls hidden>
        <button type="button" class="chip" data-class="" data-label="" aria-pressed="true">Tutte <span>${total}</span></button>
        ${chips.map(([label, count]) => html`<button type="button" class="chip" data-class="${slug(label)}" data-label="${label}" aria-pressed="false">${label} <span>${count}</span></button>`)}
      </div>`;
  return html`<div class="tools tools--${place}">
    ${intro ? html`<p class="lot__intro" data-snap>${intro}</p>` : ''}
    ${chips.length > 0 ? html`<div class="controls">
      ${classes}
      ${sort}
    </div>
    <p class="lot__count" data-count data-snap aria-live="polite" hidden></p>` : ''}
  </div>`;
}

// One five-pointed star, 10 units wide, its top point on the top edge: the
// points of its outline, worked out once. Square corners, like everything here.
const STAR = (() => {
  const outer = 10 / (2 * Math.sin((72 * Math.PI) / 180));
  const inner = outer * 0.42;
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = ((-90 + i * 36) * Math.PI) / 180;
    points.push(`${(5 + radius * Math.cos(angle)).toFixed(2)} ${(outer + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return { height: outer * (1 + Math.cos((36 * Math.PI) / 180)), points: points.join(' ') };
})();
const STAR_STEP = 12.5; // a star and the gap after it

/**
 * Five stars, filled as far as the score goes (4.7: four whole, the fifth to
 * 7 tenths of its width). A picture: the score stands beside it as text.
 */
function stars(rating) {
  const whole = Math.floor(rating);
  const filled = whole * STAR_STEP + (rating - whole) * 10;
  const width = 4 * STAR_STEP + 10;
  const height = Number(STAR.height.toFixed(2));
  const shapes = [0, 1, 2, 3, 4].map((i) => html`<polygon transform="translate(${i * STAR_STEP} 0)" points="${STAR.points}"/>`);
  return html`<svg class="score__stars" viewBox="-0.5 -0.5 ${width + 1} ${height + 1}" aria-hidden="true" focusable="false">
      <clipPath id="score-filled"><rect x="-0.5" y="-0.5" width="${(filled + 0.5).toFixed(2)}" height="${height + 1}"/></clipPath>
      <g class="score__empty">${shapes}</g>
      <g class="score__full" clip-path="url(#score-filled)">${shapes}</g>
    </svg>`;
}

/**
 * The Google score, as a stamp pressed on the sheet a little crooked: the
 * score set large, five stars and how many reviews. It is a
 * link to the reviews on Google. Copied by hand into `reviews` in the content
 * file; with no score there is no stamp.
 */
function score(site) {
  const reviews = site.reviews;
  if (!reviews || typeof reviews.rating !== 'number') return '';
  const [whole, tenth] = reviews.rating.toFixed(1).split('.');
  const said = `${whole},${tenth}`;
  const howMany = reviews.count === 1 ? '1 recensione' : `${reviews.count} recensioni`;
  return html`<p class="score" data-snap>
        <a class="score__stamp" href="${reviews.url}" ${NEW_TAB}>
          <span class="sr">${said} su 5 su Google, ${howMany}</span>
          <span class="num num--score" aria-hidden="true">${said}</span>
          <span class="score__side" aria-hidden="true">${stars(reviews.rating)}<span class="score__count">${howMany} su Google</span></span>${NEW_TAB_NOTE}
        </a>
      </p>`;
}

/**
 * The cars. The list opens on a sentence of the business's own
 * (`texts.lotTitle`), then on how many cars there are and between which
 * prices: a line of type, and the heading of the list. With no sentence that
 * line is the opening line. The first car stands alone on its plane, straight
 * under them; the others follow in a list of their own. `between` is what
 * stands after the first car and before the others (the Instagram posts):
 * when there is something, the top car stays fixed and the whole list, that
 * car again among them, opens under a heading of its own, with a link under
 * the top car that leads to it.
 */
function lot(site, listings, checkedAt, between = '') {
  const ordered = sortNewestFirst(listings);
  const classes = new Map();
  for (const listing of ordered) {
    const label = bodyLabel(listing.body);
    classes.set(label, (classes.get(label) ?? 0) + 1);
  }
  const [first, ...others] = ordered;
  const chips = others.length === 0 ? [] : [...classes.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'it'));
  // The count says "for sale", not "today": when the refresh fails the last
  // good list stays up, and the time of the last check beside it tells the truth.
  // With it, the lowest and the highest price of the list, read from the cars themselves.
  const prices = ordered.filter(hasPrice).map((listing) => listing.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  // The lowest price is the way to the cheapest car: a plain link to it, which
  // the small script turns into "lowest price first".
  const cheapest = ordered.filter(hasPrice).sort((a, b) => a.price - b.price || a.number - b.number)[0];
  const range = prices.length > 1 && low < high
    ? html`, <a href="#auto-${cheapest.number}" data-cheapest>da € ${groupThousands(low)}</a> a € ${groupThousands(high)}`
    : '';
  // With the posts between the first car and the others, the order and the
  // classes stand once, with the others they govern (the owner, 2026-11-27):
  // the opening lines then have the whole width to themselves.
  const split = Boolean(between) && others.length > 0;
  // The list is then about two screens down: the count itself leads to it.
  const counted = `${ordered.length} auto in vendita`;
  const total = ordered.length === 0
    ? 'Auto in vendita'
    : html`${split ? html`<a href="#altre-auto-titolo">${counted}</a>` : counted}${range}`;
  // The sentence speaks of cars and their prices: an empty list does not open on it.
  const say = ordered.length === 0 ? '' : site.texts.lotTitle;
  const title = html`${score(site)}
      ${say ? html`<p class="lot__say">${say}</p>` : ''}
      <h2 class="lot__total${say ? '' : ' lot__total--lead'}" id="elenco-titolo">${total}</h2>
      <p class="lot__status">
        ${checkedAt ? html`<span class="lot__checked">Aggiornato il ${formatCheckedAt(checkedAt)}</span>` : ''}
        <span class="open" data-open-status>${hoursSummary(site.hours)}</span>
      </p>`;

  if (ordered.length === 0) {
    return html`<section class="lot lot--empty" id="elenco" aria-labelledby="elenco-titolo">
  <div class="lot__head" data-snap>
    <div class="lot__title" data-snap>
      ${title}
    </div>
  </div>
  <p class="lot__none" data-snap>In questo momento l'elenco è vuoto. Chiamaci al <a href="tel:${site.contact.phone}">${formatPhone(site.contact.phone)}</a>: ti diciamo noi quali auto stanno arrivando.</p>
  <div class="lot__foot" data-snap>
    <a class="btn" href="${site.listings.sourceUrl}" ${NEW_TAB}>La nostra pagina su AutoScout24${NEW_TAB_NOTE}</a>
  </div>
</section>
${between}`;
  }

  const opening = html`<div class="lot__head${split ? ' lot__head--wide' : ''}" data-snap>
    <div class="lot__title" data-snap>
      ${title}
    </div>
    ${split ? '' : tools(site, chips, ordered.length, 'head')}
  </div>
  <ol class="cars cars--first" ${split ? 'data-fixed' : 'data-first'}>
    ${car(site, first, 0, { anchor: !split })}
  </ol>
  ${split ? '' : tools(site, chips, ordered.length, 'under')}`;
  // With the posts between, the list after them holds every car, the top one
  // again among them (the owner, 2026-11-28: far from the others it confused);
  // its photos wait until the list is reached.
  const listed = split
    ? ordered.map((listing, index) => car(site, listing, index, { lead: false, eager: false }))
    : others.map((listing, index) => car(site, listing, index + 1));
  const rest = others.length === 0 ? '' : html`<ol class="cars" data-cars>
    ${listed}
  </ol>
  <p class="lot__none" data-none data-snap hidden>Nessuna auto in questa classe, per ora.</p>`;
  const closing = html`<div class="lot__foot" data-snap>
    <p class="lot__fine" data-snap>${site.listings.disclaimer}</p>
    <a class="btn" href="${site.listings.sourceUrl}" ${NEW_TAB}>Tutte le auto su AutoScout24${NEW_TAB_NOTE}</a>
  </div>`;

  // With nothing between them, or no other cars, the list is one section.
  if (!split) {
    return html`<section class="lot" id="elenco" aria-labelledby="elenco-titolo">
  ${opening}
  ${rest}
  ${closing}
</section>
${between}`;
  }

  // The posts stand between the top car and the list. The top car stays put:
  // it is the newest, whatever the list below is sorted or filtered by. Under
  // it a button leads to the whole list and says how many cars it holds; the
  // list opens under a heading that says the same, with the order and the
  // classes straight under it.
  const howMany = `Tutte le ${ordered.length} auto`;
  const goThere = `Vedi tutte le ${ordered.length} auto`;
  return html`<section class="lot lot--split" id="elenco" aria-labelledby="elenco-titolo">
  ${opening}
  <p class="lot__more" data-more><a class="btn btn--paper" href="#altre-auto-titolo">${goThere}</a></p>
</section>
${between}
<section class="rest" aria-labelledby="altre-auto-titolo">
  <div class="rest__head" data-snap>
    <h2 id="altre-auto-titolo" data-rest-title>${howMany}</h2>
  </div>
  ${tools(site, chips, ordered.length, 'rest')}
  <p class="intro rest__state" data-rest-state data-snap hidden><span data-rest-words></span></p>
  ${rest}
  ${closing}
</section>`;
}

/** One Instagram post: its photo in a 4:5 rectangle of whole cells, which is the link, then the day. What was written under it is the link's name. */
function post(site, item) {
  const day = formatDate(item.date);
  const what = item.kind === 'video' ? 'video' : item.kind === 'album' ? 'album di foto' : 'foto';
  // The photo says whose post it is, what kind and which day, for image search
  // and as the start of the link's name; what was written under the post
  // follows it. "=" is dropped for the reason given at `car`.
  const alt = `${site.business.name}, ${what} su Instagram del ${day}`.replace(/=/g, ' ');
  return html`<li class="post" data-snap>
    <a class="post__photo" href="${item.url}" ${NEW_TAB}><img src="instagram/${item.image}" width="${item.width}" height="${item.height}" alt="${alt}" loading="lazy" decoding="async">${item.caption ? html`<span class="sr">: ${item.caption}</span>` : ''}${NEW_TAB_NOTE}</a>
    <p class="post__date">${item.kind === 'video' ? 'Video, ' : ''}<time datetime="${item.date}">${day}</time></p>
  </li>`;
}

/**
 * What the business shows of itself on Instagram: the latest posts, from the
 * site's own copies of the photos (nothing is loaded from Instagram).
 * With no posts, or no profile address, the section is not there at all.
 * It stands after the first car of the list and before the others (see `lot`).
 */
function feed(site, posts) {
  const profile = site.contact.instagramUrl;
  if (!profile || !Array.isArray(posts) || posts.length === 0) return '';
  // The profile's name, read from its address: it stands in the button, so the visitor knows where it leads.
  const name = profile.replace(/[/?#]+$/, '').split('/').pop() || '';
  const handle = /^[\w.]+$/.test(name) && !name.includes('instagram.com') ? name : '';
  return html`<section class="feed" id="instagram" aria-labelledby="instagram-titolo">
  <div class="feed__head" data-snap>
    <h2 id="instagram-titolo">${site.texts.instagramTitle || 'Su Instagram'}</h2>
    ${site.texts.instagramIntro ? html`<p class="intro">${site.texts.instagramIntro}</p>` : ''}
  </div>
  <ol class="posts">
    ${posts.map((item) => post(site, item))}
  </ol>
  <p class="feed__foot" data-snap><a class="btn btn--paper feed__follow" href="${profile}" ${NEW_TAB}>Seguici su Instagram${handle ? html` <span class="feed__handle">@${handle}</span>` : ''}${NEW_TAB_NOTE}</a></p>
</section>`;
}

function terms(site) {
  return html`<section class="terms" id="acquisto" aria-labelledby="acquisto-titolo">
  <div class="terms__head" data-snap>
    <h2 id="acquisto-titolo">Prima di comprare</h2>
    <p class="intro">${site.texts.promisesIntro}</p>
  </div>
  <ul class="promises">
    ${site.promises.map((promise) => html`<li data-snap>
      <h3>${promise.title}</h3>
      <p>${promise.text}</p>
    </li>`)}
  </ul>
  ${site.legal.financeDisclaimer ? html`<p class="terms__fine" data-snap>${site.legal.financeDisclaimer}</p>` : ''}
</section>`;
}

/**
 * Who the people are: a few lines, the photograph of the place, their names
 * ruled under it. Then what the workshop does.
 * --focus is the point of the photo that must stay in view when the screen cuts it.
 */
function house(site, photo) {
  return html`<div class="house">
  <section class="about" id="chi-siamo" aria-labelledby="chi-siamo-titolo">
    <div class="about__text" data-snap>
      <h2 id="chi-siamo-titolo">${site.about.title}</h2>
      ${site.about.paragraphs.map((paragraph) => html`<p>${paragraph}</p>`)}
    </div>
    ${photo ? html`<figure class="place">
      <img src="images/${photo.file}" width="${photo.width ?? 1600}" height="${photo.height ?? 1000}" alt="${photo.alt}" loading="lazy" decoding="async"${photo.focus ? html` style="--focus: ${photo.focus}"` : ''}>
    </figure>` : ''}
    ${site.people.length > 0 ? html`<ul class="people">
      ${site.people.map((person) => html`<li><strong>${person.name}</strong> <span>${person.role}</span></li>`)}
    </ul>` : ''}
  </section>
  <section class="service" id="assistenza" aria-labelledby="assistenza-titolo">
    <h2 id="assistenza-titolo" data-snap>Assistenza</h2>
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
  <div class="visit__head" data-snap>
    <h2 id="orari-titolo">Orari e indirizzo</h2>
    <p class="intro">${site.texts.contactIntro}</p>
  </div>
  <div class="visit__hours" data-snap>
    ${hoursTable(site)}
    ${closures.length > 0 ? html`<p class="visit__closures">Chiusure in programma: ${closures.map((closure) => `${formatDate(closure.date)} (${closure.reason})`).join(', ')}.</p>` : ''}
  </div>
  <div class="visit__where" data-snap>
    <address data-snap>
      <span class="visit__street">${address.street}</span>
      <span class="visit__town">${address.postalCode} ${address.city} (${address.province})</span>
    </address>
    <p><a class="btn" href="${address.mapsUrl}" ${NEW_TAB}>Apri in Google Maps${NEW_TAB_NOTE}</a></p>
  </div>
  <div class="call" data-snap>
    <p class="call__number" data-snap><a href="tel:${contact.phone}"><span class="sr">Chiama il ${formatPhone(contact.phone)}</span>${digitGroups(contact.phone).map((group) => numerals(group, { className: 'num num--call' }))}</a></p>
    <p class="call__write" data-snap><a class="btn btn--paper" href="${whatsappUrl(site, message)}" ${NEW_TAB}>Scrivi su WhatsApp${NEW_TAB_NOTE}</a></p>
    ${contact.instagramUrl || contact.facebookUrl || contact.email ? html`<ul class="call__more">
      ${contact.instagramUrl ? html`<li><a href="${contact.instagramUrl}" ${NEW_TAB}>Instagram${NEW_TAB_NOTE}</a></li>` : ''}
      ${contact.facebookUrl ? html`<li><a href="${contact.facebookUrl}" ${NEW_TAB}>Facebook${NEW_TAB_NOTE}</a></li>` : ''}
      ${contact.email ? html`<li><a href="mailto:${contact.email}">${contact.email}</a></li>` : ''}
    </ul>` : ''}
  </div>
</section>`;
}

function structuredData(site, { siteUrl, ogImage, listings = [] }) {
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
  if (address.mapsUrl) data.hasMap = address.mapsUrl;
  if (siteUrl) data.url = `${siteUrl}/`;
  if (ogImage) data.image = ogImage;
  if (siteUrl && site.logo) data.logo = `${siteUrl}/images/${site.logo.file}`;
  if (site.legal.vatNumber) data.vatID = `IT${site.legal.vatNumber}`;
  if (contact.email) data.email = contact.email;
  // Between which prices the cars on sale run, read from the cars as the line at the top of the list is.
  const prices = listings.filter(hasPrice).map((listing) => listing.price);
  if (prices.length > 0) {
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    data.priceRange = low < high ? `€ ${groupThousands(low)} – € ${groupThousands(high)}` : `€ ${groupThousands(low)}`;
  }
  return data;
}

function hoursData(site) {
  const hours = {};
  for (const day of DAYS) hours[day] = site.hours[day] ?? [];
  return { hours, closures: (site.hours.closures ?? []).map((closure) => closure.date) };
}

export function renderHome({ site, listings, checkedAt, posts = [], siteUrl = '', assetVersion = 'dev' }) {
  const photo = site.photos[0];
  // A shared link shows the photo's light copy when there is one.
  const ogImage = siteUrl && photo ? `${siteUrl}/images/${photo.share || photo.file}` : '';
  // Its measures, read from the file the link shows, and what it shows.
  const ogImageMeta = photo
    ? { width: photo.share ? photo.shareWidth : photo.width, height: photo.share ? photo.shareHeight : photo.height, alt: photo.alt }
    : null;
  const menu = html`<a href="#elenco">Auto</a>
    <a href="#acquisto">Acquisto</a>
    <a href="#assistenza">Assistenza</a>
    <a href="#orari">Orari<span class="menu__more"> e indirizzo</span></a>`;

  const body = html`<a class="skip" href="#elenco">Vai all'elenco delle auto</a>
${sheet(site, html`${top(site, { menu, label: 'Sezioni della pagina' })}
<main>
${lot(site, listings, checkedAt, feed(site, posts))}
${terms(site)}
${house(site, photo)}
${visit(site)}
</main>
${footer(site, { homeHref: '#elenco', privacyHref: 'privacy.html' })}`)}
<script type="application/json" id="orari-dati">${jsonForScript(hoursData(site))}</script>`;

  return shell({
    site,
    title: site.seo.title,
    description: site.seo.description,
    body,
    assets: { base: 'assets/', version: assetVersion },
    canonical: siteUrl ? `${siteUrl}/` : '',
    ogImage,
    ogImageMeta,
    structuredData: structuredData(site, { siteUrl, ogImage, listings }),
  });
}

/* ---------------------------------------------------------- other pages */

export function renderPrivacy({ site, siteUrl = '', assetVersion = 'dev' }) {
  const { legal, address, contact } = site;
  const body = html`<a class="skip" href="#testo">Vai al testo</a>
${sheet(site, html`${top(site, { menu: html`<a href="./">Torna alle auto</a>`, label: 'Navigazione', homeHref: './' })}
<main class="doc" id="testo">
  <div class="doc__head" data-snap>
    <h1>Privacy</h1>
    <p class="intro">Aggiornata il ${formatDate(site.privacy.updated)}</p>
  </div>
  <div class="prose" data-snap>
    <h2>Chi tratta i dati</h2>
    <p>Il titolare del trattamento è ${legal.companyName}, ${address.street}, ${address.postalCode} ${address.city} (${address.province}). Telefono ${formatPhone(contact.phone)}${contact.email ? `, email ${contact.email}` : ''}.</p>
    ${site.privacy.sections.map((section) => html`<h2>${section.title}</h2>
    ${section.paragraphs.map((paragraph) => html`<p>${paragraph}</p>`)}`)}
  </div>
</main>
${footer(site, { homeHref: './', privacyHref: 'privacy.html' })}`)}`;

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
  const body = html`${sheet(site, html`${top(site, { menu: html`<a href="${basePath}">Torna alle auto</a>`, label: 'Navigazione', homeHref: basePath, imagesBase: `${basePath}images/` })}
<main class="doc doc--lost">
  <p class="lost">${numerals(404, { className: 'num num--lost' })}</p>
  <div class="doc__head" data-snap>
    <h1>Pagina non trovata</h1>
    <p class="intro">Questa pagina non esiste, o non esiste più.</p>
    <p><a class="btn btn--ink" href="${basePath}#elenco">Vai alle auto in vendita</a></p>
  </div>
</main>
${footer(site, { homeHref: basePath, privacyHref: `${basePath}privacy.html` })}`)}`;

  return shell({
    site,
    title: `Pagina non trovata | ${site.business.name}`,
    description: 'Pagina non trovata.',
    body,
    assets: { base: `${basePath}assets/`, version: assetVersion },
    noindex: true,
  });
}
