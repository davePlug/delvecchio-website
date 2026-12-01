// VALIDATOR for content/site.json — pure functions: no network, no files.
//
// Returns { errors, warnings } in plain Italian. Errors stop the build, so a
// broken edit never replaces the live site. Warnings are things the business
// still has to supply (for example the P.IVA).
//
// Rules for anyone (person or AI) editing this file:
//  - Do not remove a check to make an edit pass: fix the content instead.
//  - No dependencies. Node built-ins only.

export const DAYS = Object.freeze(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);

const TIME_RANGE_RE = /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_RE = /^\+39\d{8,11}$/;
const PLACEHOLDER_RE = /\b(todo|tbd|lorem|ipsum|xxx+|placeholder|da inserire|da definire)\b/i;
const HTML_RE = /<\/?[a-z][^>]*>/i;
const IMAGE_FILE_RE = /^[a-z0-9][a-z0-9-]*\.(jpg|jpeg|png|webp)$/;
const SHARE_FILE_RE = /^[a-z0-9][a-z0-9-]*\.(jpg|jpeg|png)$/; // link previews do not all read WebP
const LOGO_FILE_RE =/^[a-z0-9][a-z0-9-]*\.(svg|png|webp)$/;
const FOCUS_RE = /^(100|\d{1,2})% (100|\d{1,2})%$/;
// The Google score links to the business's reviews on Google: only Google's own addresses.
const GOOGLE_HOSTS = ['www.google.com', 'www.google.it', 'google.com', 'google.it', 'maps.google.com', 'maps.google.it', 'maps.app.goo.gl', 'g.page'];
const REVIEWS_STALE_DAYS = 90;

function isEmpty(value) {
  return value === undefined || value === null || value === '';
}

function isText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

/** Italian VAT number: 11 digits with a check digit. */
export function isValidPartitaIva(value) {
  if (!/^\d{11}$/.test(value)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i += 1) {
    let digit = Number(value[i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return (10 - (sum % 10)) % 10 === Number(value[10]);
}

/** "09:00-13:00" -> [540, 780] (minutes from midnight). */
export function parseRange(range) {
  const match = TIME_RANGE_RE.exec(range);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return end > start ? [start, end] : null;
}

function walkStrings(node, path, visit) {
  if (typeof node === 'string') visit(node, path);
  else if (Array.isArray(node)) node.forEach((item, index) => walkStrings(item, `${path}[${index}]`, visit));
  else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('_')) continue;
      walkStrings(value, path ? `${path}.${key}` : key, visit);
    }
  }
}

/**
 * @param {object} site       parsed content/site.json
 * @param {object} [options]
 * @param {(file: string) => boolean} [options.imageExists] exact-case check for content/images/<file>
 * @param {Date} [options.today] the day the check is made (for the age of the Google score)
 */
export function validateContent(site, { imageExists, today = new Date() } = {}) {
  const errors = [];
  const warnings = [];
  const need = (condition, message) => { if (!condition) errors.push(message); };

  if (!site || typeof site !== 'object' || Array.isArray(site)) {
    return { errors: ['content/site.json deve contenere un oggetto JSON.'], warnings };
  }

  for (const key of ['business', 'texts', 'contact', 'address', 'hours', 'people', 'promises', 'services', 'about', 'listings', 'legal', 'seo', 'photos', 'privacy']) {
    need(site[key] !== undefined, `Manca la sezione "${key}". Se hai incollato solo una parte del file, rimetti tutte le sezioni.`);
  }
  if (errors.length > 0) return { errors, warnings };

  // Text hygiene everywhere.
  walkStrings(site, '', (text, path) => {
    if (HTML_RE.test(text)) errors.push(`"${path}" contiene codice HTML: qui va solo testo semplice.`);
    if (PLACEHOLDER_RE.test(text)) errors.push(`"${path}" contiene un testo provvisorio ("${text.slice(0, 40)}"): scrivi il testo vero oppure lascia la voce vuota.`);
  });

  // Business
  need(isText(site.business.name), '"business.name" (nome dell\'attività) è obbligatorio.');
  need(isText(site.business.city), '"business.city" è obbligatorio.');
  need(isText(site.business.tagline), '"business.tagline" è obbligatorio.');
  // The logo is optional: a drawing in content/images. What is inside the file is checked by the build.
  const logo = site.business.logo;
  if (logo !== undefined && logo !== '') {
    if (typeof logo !== 'string' || !LOGO_FILE_RE.test(logo)) {
      errors.push('"business.logo": è il nome del file del logo nella cartella content/images. Usa solo lettere minuscole, numeri e trattini, con estensione .svg, .png o .webp (per esempio "logo.svg"). Oppure lascialo vuoto.');
    } else if (imageExists && !imageExists(logo)) {
      errors.push(`"business.logo": non trovo "${logo}" nella cartella content/images (controlla anche maiuscole e minuscole).`);
    }
  }

  for (const key of ['lotIntro', 'promisesIntro', 'contactIntro']) need(isText(site.texts[key]), `"texts.${key}" è obbligatorio.`);
  // The sentence that opens the car list is optional (with none, the line that counts the cars opens it).
  // So are both lines of the Instagram section (an empty title falls back to a plain one).
  for (const [key, max] of [['lotTitle', 90], ['instagramTitle', 60], ['instagramIntro', 160]]) {
    const value = site.texts[key];
    if (value !== undefined && value !== '') need(typeof value === 'string' && value.length <= max, `"texts.${key}" deve essere un testo di al massimo ${max} caratteri, oppure vuoto.`);
  }

  // Contact
  need(PHONE_RE.test(site.contact.phone ?? ''), '"contact.phone" va scritto con prefisso e senza spazi, per esempio "+393331234567".');
  if (site.contact.whatsapp !== undefined && site.contact.whatsapp !== '') {
    need(PHONE_RE.test(site.contact.whatsapp), '"contact.whatsapp" va scritto come il telefono, per esempio "+393331234567", oppure lasciato vuoto.');
  }
  for (const key of ['instagramUrl', 'facebookUrl']) {
    const value = site.contact[key];
    if (value !== undefined && value !== '') need(/^https:\/\/[^\s"'<>]+$/.test(value), `"contact.${key}" deve essere un indirizzo che inizia con https://, oppure vuoto.`);
  }
  if (site.contact.email) need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.contact.email), '"contact.email" non sembra un indirizzo email.');

  // Address
  for (const key of ['street', 'postalCode', 'city', 'province']) need(isText(site.address[key]), `"address.${key}" è obbligatorio.`);
  need(/^\d{5}$/.test(site.address.postalCode ?? ''), '"address.postalCode" deve avere 5 cifre.');
  need(/^https:\/\/[^\s"'<>]+$/.test(site.address.mapsUrl ?? ''), '"address.mapsUrl" deve essere un indirizzo https:// (link a Google Maps).');
  for (const key of ['lat', 'lng']) {
    if (site.address[key] !== undefined && site.address[key] !== null) need(Number.isFinite(site.address[key]), `"address.${key}" deve essere un numero.`);
  }

  // Hours
  for (const day of DAYS) {
    const ranges = site.hours[day];
    if (!Array.isArray(ranges)) { errors.push(`"hours.${day}" deve essere una lista di fasce orarie (vuota = chiuso).`); continue; }
    let previousEnd = -1;
    for (const range of ranges) {
      const parsed = typeof range === 'string' ? parseRange(range) : null;
      if (!parsed) { errors.push(`"hours.${day}": la fascia "${range}" va scritta così: "09:00-13:00".`); continue; }
      if (parsed[0] < previousEnd) errors.push(`"hours.${day}": le fasce orarie si sovrappongono o non sono in ordine.`);
      previousEnd = parsed[1];
    }
  }
  if (site.hours.closures !== undefined) {
    need(Array.isArray(site.hours.closures), '"hours.closures" deve essere una lista.');
    for (const [index, closure] of (Array.isArray(site.hours.closures) ? site.hours.closures : []).entries()) {
      need(DATE_RE.test(closure?.date ?? '') && !Number.isNaN(Date.parse(closure.date)), `"hours.closures[${index}].date" va scritta così: "2026-12-25".`);
      need(isText(closure?.reason), `"hours.closures[${index}].reason" è obbligatorio (per esempio "Natale").`);
    }
  }

  // Lists of things
  need(Array.isArray(site.people), '"people" deve essere una lista.');
  for (const [index, person] of (Array.isArray(site.people) ? site.people : []).entries()) {
    need(isText(person?.name), `"people[${index}].name" è obbligatorio.`);
    need(isText(person?.role), `"people[${index}].role" è obbligatorio.`);
  }
  need(Array.isArray(site.promises) && site.promises.length > 0, '"promises" deve contenere almeno una voce.');
  for (const [index, promise] of (Array.isArray(site.promises) ? site.promises : []).entries()) {
    need(isText(promise?.title), `"promises[${index}].title" è obbligatorio.`);
    need(isText(promise?.text), `"promises[${index}].text" è obbligatorio.`);
  }
  need(Array.isArray(site.services) && site.services.length > 0, '"services" deve contenere almeno un servizio.');
  for (const [index, service] of (Array.isArray(site.services) ? site.services : []).entries()) {
    need(isText(service?.name), `"services[${index}].name" è obbligatorio.`);
  }
  need(isText(site.about.title), '"about.title" è obbligatorio.');
  need(Array.isArray(site.about.paragraphs) && site.about.paragraphs.every(isText), '"about.paragraphs" deve essere una lista di paragrafi di testo.');

  // Listings source
  need(/^https:\/\/www\.autoscout24\.it\/concessionari\/[a-z0-9-]+$/.test(site.listings.sourceUrl ?? ''), '"listings.sourceUrl" deve essere la pagina AutoScout24 del concessionario.');
  need(isText(site.listings.dealerSlug) && (site.listings.sourceUrl ?? '').endsWith(`/${site.listings.dealerSlug}`), '"listings.dealerSlug" deve corrispondere alla fine di "listings.sourceUrl".');
  need(isText(site.listings.disclaimer), '"listings.disclaimer" è obbligatorio.');

  // Legal
  need(isText(site.legal.companyName), '"legal.companyName" (ragione sociale) è obbligatorio.');
  if (isText(site.legal.vatNumber)) {
    need(isValidPartitaIva(site.legal.vatNumber), '"legal.vatNumber": la Partita IVA deve avere 11 cifre e la cifra di controllo corretta. Ricontrolla i numeri.');
  } else {
    warnings.push('Manca la Partita IVA ("legal.vatNumber"): per legge deve comparire nella home page prima di pubblicare il sito.');
  }
  if (!isText(site.legal.registeredOffice)) warnings.push('Manca la sede legale ("legal.registeredOffice").');
  if (site.legal.pec) need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.legal.pec), '"legal.pec" non sembra un indirizzo email.');

  // SEO
  need(isText(site.seo.title) && site.seo.title.length <= 70, '"seo.title" è obbligatorio e non deve superare 70 caratteri.');
  need(isText(site.seo.description) && site.seo.description.length <= 170, '"seo.description" è obbligatoria e non deve superare 170 caratteri.');

  // Photos
  need(Array.isArray(site.photos), '"photos" deve essere una lista.');
  for (const [index, photo] of (Array.isArray(site.photos) ? site.photos : []).entries()) {
    const file = photo?.file ?? '';
    if (/\.hei[cf]$/i.test(file)) { errors.push(`"photos[${index}].file": il formato HEIC dell'iPhone non funziona sul web. Converti la foto in JPG (su Mac: sips -s format jpeg foto.heic --out foto.jpg).`); continue; }
    if (!IMAGE_FILE_RE.test(file)) { errors.push(`"photos[${index}].file": usa solo lettere minuscole, numeri e trattini, con estensione .jpg, .png o .webp (per esempio "sede-esterno.jpg").`); continue; }
    need(isText(photo.alt), `"photos[${index}].alt" è obbligatorio: descrivi in poche parole cosa si vede nella foto.`);
    if (photo.focus !== undefined && photo.focus !== '') {
      need(typeof photo.focus === 'string' && FOCUS_RE.test(photo.focus), `"photos[${index}].focus" dice quale punto della foto resta in vista quando lo schermo la taglia: due percentuali, da sinistra e dall'alto, per esempio "50% 0%". Oppure lascialo vuoto.`);
    }
    if (imageExists && !imageExists(file)) errors.push(`"photos[${index}].file": non trovo "${file}" nella cartella content/images (controlla anche maiuscole e minuscole).`);
    // A lighter copy of the photo, shown when the site's link is shared (WhatsApp, Facebook). Optional.
    if (photo.share !== undefined && photo.share !== '') {
      if (typeof photo.share !== 'string' || !SHARE_FILE_RE.test(photo.share)) {
        errors.push(`"photos[${index}].share": è la copia leggera della foto per le anteprime dei link. Usa solo lettere minuscole, numeri e trattini, con estensione .jpg o .png (per esempio "sede-condivisione.jpg"). Oppure lascialo vuoto.`);
      } else if (imageExists && !imageExists(photo.share)) {
        errors.push(`"photos[${index}].share": non trovo "${photo.share}" nella cartella content/images (controlla anche maiuscole e minuscole).`);
      }
    }
  }

  // Privacy page
  need(DATE_RE.test(site.privacy.updated ?? '') && !Number.isNaN(Date.parse(site.privacy.updated)), '"privacy.updated" va scritta così: "2026-11-22".');
  need(Array.isArray(site.privacy.sections) && site.privacy.sections.length > 0, '"privacy.sections" deve contenere almeno una sezione.');
  for (const [index, section] of (Array.isArray(site.privacy.sections) ? site.privacy.sections : []).entries()) {
    need(isText(section?.title), `"privacy.sections[${index}].title" è obbligatorio.`);
    need(Array.isArray(section?.paragraphs) && section.paragraphs.length > 0 && section.paragraphs.every(isText), `"privacy.sections[${index}].paragraphs" deve essere una lista di paragrafi di testo.`);
  }

  // The Google score: optional, written by hand from what Google shows. With
  // the score and the count empty nothing is shown. Too old is a warning, not
  // an error: the scheduled car update runs this same check and must not stop.
  const reviews = site.reviews;
  if (reviews !== undefined && reviews !== null) {
    if (typeof reviews !== 'object' || Array.isArray(reviews)) {
      errors.push('"reviews" deve essere una sezione con "rating", "count", "url" e "checkedOn".');
    } else if (!isEmpty(reviews.rating) || !isEmpty(reviews.count)) {
      const { rating, count, url, checkedOn } = reviews;
      if (typeof rating === 'string' && rating.trim() !== '') {
        errors.push(`"reviews.rating": scrivi il voto come numero, con il punto e senza virgolette, per esempio 4.8 (non "${rating.slice(0, 10)}").`);
      } else {
        need(typeof rating === 'number' && rating >= 1 && rating <= 5 && Math.abs(rating * 10 - Math.round(rating * 10)) < 1e-9,
          '"reviews.rating" è il voto medio su Google: un numero da 1 a 5 con al massimo un decimale, scritto con il punto (per esempio 4.8).');
      }
      need(Number.isInteger(count) && count >= 1,
        '"reviews.count" è il numero di recensioni su Google: un numero intero, senza punti e senza virgolette (per esempio 63).');
      let host = '';
      if (typeof url === 'string' && /^https:\/\/[^\s"'<>]+$/.test(url)) {
        try { host = new URL(url).hostname; } catch { host = ''; }
      }
      need(GOOGLE_HOSTS.includes(host),
        '"reviews.url" è il link alle recensioni su Google: deve iniziare con https:// ed essere un indirizzo di Google (google.com, google.it, maps.app.goo.gl o g.page).');
      if (!DATE_RE.test(checkedOn ?? '') || Number.isNaN(Date.parse(checkedOn))) {
        errors.push('"reviews.checkedOn" è il giorno in cui hai letto voto e recensioni su Google, scritto così: "2026-12-01".');
      } else {
        const day = today.toISOString().slice(0, 10);
        need(checkedOn <= day, `"reviews.checkedOn": la data ${checkedOn} è nel futuro.`);
        const age = (Date.parse(day) - Date.parse(checkedOn)) / 86_400_000;
        if (age > REVIEWS_STALE_DAYS) {
          warnings.push(`Il voto di Google ("reviews") è stato letto il ${checkedOn}, più di ${REVIEWS_STALE_DAYS} giorni fa: ricontrollalo su Google e aggiorna voto, numero di recensioni e data.`);
        }
      }
    }
  }

  // Things still to confirm with the business.
  if (Array.isArray(site._toConfirm)) {
    for (const item of site._toConfirm) if (isText(item)) warnings.push(`Da confermare con l'attività: ${item}`);
  }

  return { errors, warnings };
}
