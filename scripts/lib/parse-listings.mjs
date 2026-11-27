// PARSER for the AutoScout24 dealer page — pure functions: no network, no files.
//
// Rules for anyone (person or AI) editing this file:
//  - Never loosen a guard to "make the sync pass". A failing guard means the
//    source page changed: fix the mapping and add a test that proves it.
//  - Everything read from the page is untrusted text. Never build HTML here.
//  - No dependencies. Node built-ins only.

export const AUTOSCOUT_ORIGIN = 'https://www.autoscout24.it';
export const MAX_PAGES = 10;

const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IMAGE_BASE_RE = /^https:\/\/prod\.pictures\.autoscout24\.net\/listing-images\/[A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/;
const IMAGE_SIZE_SUFFIX_RE = /\/\d{2,4}x\d{2,4}\.(?:webp|jpg)$/;

/** Sizes the photo CDN is known to serve (width x height, 4:3). */
export const IMAGE_SIZES = Object.freeze(['250x188', '480x360', '800x600', '1280x960']);

export class ListingsError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ListingsError';
    this.code = code;
  }
}

/** The one place that turns a stored photo base into a URL. */
export function imageUrl(base, size) {
  if (!IMAGE_SIZES.includes(size)) throw new Error(`Formato foto non previsto: ${size}`);
  return `${base}/${size}.webp`;
}

function cleanText(value, max = 160) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function positiveInt(value) {
  return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
}

function imageBase(url) {
  if (url === null || url === undefined || url === '') return null;
  const base = String(url).replace(IMAGE_SIZE_SUFFIX_RE, '');
  if (!IMAGE_BASE_RE.test(base)) {
    throw new ListingsError('IMAGE_SHAPE', `Indirizzo foto in un formato non previsto: ${cleanText(url, 120)}`);
  }
  return base;
}

/** Pulls `props.pageProps` out of the page HTML. */
export function extractPageProps(html) {
  if (typeof html !== 'string' || html.trim() === '') {
    throw new ListingsError('EMPTY_PAGE', 'La pagina di AutoScout24 è arrivata vuota.');
  }
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) {
    throw new ListingsError('NO_DATA_BLOCK', 'La pagina non contiene il blocco dati atteso (__NEXT_DATA__): AutoScout24 ha cambiato pagina oppure ha bloccato la richiesta.');
  }
  let data;
  try {
    data = JSON.parse(match[1]);
  } catch {
    throw new ListingsError('BAD_JSON', 'Il blocco dati della pagina non è JSON valido.');
  }
  const props = data?.props?.pageProps;
  if (!props || typeof props !== 'object') {
    throw new ListingsError('NO_PAGE_PROPS', 'Il blocco dati non ha la struttura attesa (props.pageProps).');
  }
  return props;
}

/** Maps one raw AutoScout24 listing to the slim record the site uses. */
export function mapListing(raw) {
  if (!raw || typeof raw !== 'object') throw new ListingsError('LISTING_SHAPE', 'Annuncio senza dati.');
  const id = cleanText(raw.id);
  if (!ID_RE.test(id)) throw new ListingsError('LISTING_SHAPE', `Annuncio con identificativo non valido: "${id}"`);

  const path = cleanText(raw.url, 400);
  if (!path.startsWith('/annunci/') || /[\s"'<>\\]/.test(path)) {
    throw new ListingsError('LISTING_SHAPE', `Annuncio ${id}: indirizzo non valido "${path}"`);
  }

  const vehicle = raw.vehicle ?? {};
  const make = cleanText(vehicle.make);
  if (!make) throw new ListingsError('LISTING_SHAPE', `Annuncio ${id}: manca la marca.`);

  const registeredRaw = cleanText(vehicle.firstRegistrationDate?.raw);
  const registered = /^\d{4}-\d{2}/.test(registeredRaw) ? registeredRaw.slice(0, 7) : null;

  const images = Array.isArray(raw.images) ? raw.images : [];

  return {
    id,
    url: AUTOSCOUT_ORIGIN + path,
    make,
    model: cleanText(vehicle.model),
    version: cleanText(vehicle.modelVersionInput),
    price: positiveInt(raw.prices?.public?.priceRaw),
    priceText: cleanText(raw.prices?.public?.price, 40) || null,
    km: positiveInt(vehicle.mileageInKm?.raw),
    registered,
    powerHp: positiveInt(vehicle.powerInHp?.raw),
    powerKw: positiveInt(vehicle.powerInKw?.raw),
    fuel: cleanText(vehicle.fuelCategory?.formatted, 60) || null,
    gearbox: cleanText(vehicle.transmissionType?.formatted, 60) || null,
    body: cleanText(vehicle.bodyType?.formatted, 60) || null,
    offerType: cleanText(Array.isArray(vehicle.offerType) ? vehicle.offerType[0] : vehicle.offerType, 40) || null,
    image: imageBase(images[0]),
  };
}

/** Parses one page of the dealer listing. */
export function parseDealerPage(html) {
  const props = extractPageProps(html);
  if (!Array.isArray(props.listings)) {
    throw new ListingsError('NO_LISTINGS', 'Il blocco dati non contiene l\'elenco delle auto (listings).');
  }
  if (!Number.isInteger(props.numberOfResults) || props.numberOfResults < 0) {
    throw new ListingsError('NO_TOTAL', 'Il blocco dati non dichiara quante auto ci sono (numberOfResults).');
  }
  return {
    slug: cleanText(props.slug ?? props.dealerInfoPage?.slug),
    total: props.numberOfResults,
    listings: props.listings.map(mapListing),
  };
}

/**
 * Joins the parsed pages into one list and applies the guards.
 * Throws rather than return a partial or doubtful list.
 */
export function mergePages(pages, { expectedSlug } = {}) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new ListingsError('NO_PAGES', 'Nessuna pagina letta.');
  }
  const total = pages[0].total;
  for (const page of pages) {
    if (expectedSlug && page.slug !== expectedSlug) {
      throw new ListingsError('WRONG_DEALER', `La pagina letta è del concessionario "${page.slug}", non di "${expectedSlug}".`);
    }
    if (page.total !== total) {
      throw new ListingsError('TOTAL_CHANGED', 'Il numero di auto è cambiato durante la lettura: riprovare al prossimo giro.');
    }
  }
  const byId = new Map();
  for (const page of pages) for (const listing of page.listings) byId.set(listing.id, listing);
  if (byId.size !== total) {
    throw new ListingsError('COUNT_MISMATCH', `AutoScout24 dichiara ${total} auto ma ne sono state lette ${byId.size}.`);
  }
  const listings = [...byId.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return { total, listings };
}

/**
 * Gives every car a short number the customer can quote on the phone.
 * A car keeps its number for as long as it is on the lot; a new car takes the
 * lowest free one. Returns new records (the input is not modified).
 */
export function assignNumbers(listings, previousListings = []) {
  const known = new Map();
  for (const old of previousListings) {
    if (Number.isInteger(old?.number) && old.number > 0) known.set(old.id, old.number);
  }
  const used = new Set();
  const numbered = listings.map((listing) => {
    const number = known.get(listing.id);
    if (number !== undefined && !used.has(number)) {
      used.add(number);
      return { number, ...listing };
    }
    return { number: null, ...listing };
  });
  let next = 1;
  for (const listing of numbered) {
    if (listing.number !== null) continue;
    while (used.has(next)) next += 1;
    listing.number = next;
    used.add(next);
  }
  return numbered;
}

/** Checks a stored listings file (data/listings.json). Returns a list of problems. */
export function validateListingsFile(file) {
  const problems = [];
  if (!file || typeof file !== 'object') return ['Il file degli annunci non è un oggetto JSON.'];
  if (!Array.isArray(file.listings)) return ['Il file degli annunci non contiene "listings".'];
  if (file.count !== file.listings.length) problems.push(`"count" (${file.count}) non corrisponde al numero di auto (${file.listings.length}).`);
  if (typeof file.checkedAt !== 'string' || Number.isNaN(Date.parse(file.checkedAt))) problems.push('"checkedAt" non è una data valida.');
  const seen = new Set();
  const numbers = new Set();
  for (const [index, listing] of file.listings.entries()) {
    const where = `auto n. ${index + 1}`;
    if (!ID_RE.test(listing?.id ?? '')) { problems.push(`${where}: "id" non valido.`); continue; }
    if (seen.has(listing.id)) problems.push(`${where}: "id" ripetuto.`);
    seen.add(listing.id);
    if (!(Number.isInteger(listing.number) && listing.number > 0)) problems.push(`${where}: manca il numero ("number").`);
    else if (numbers.has(listing.number)) problems.push(`${where}: numero ${listing.number} ripetuto.`);
    numbers.add(listing.number);
    if (typeof listing.url !== 'string' || !listing.url.startsWith(`${AUTOSCOUT_ORIGIN}/annunci/`)) problems.push(`${where}: "url" non punta a un annuncio AutoScout24.`);
    if (typeof listing.make !== 'string' || listing.make === '') problems.push(`${where}: manca "make".`);
    if (listing.image !== null && !IMAGE_BASE_RE.test(listing.image ?? '')) problems.push(`${where}: "image" non è una foto AutoScout24.`);
    for (const key of ['price', 'km', 'powerHp', 'powerKw']) {
      if (listing[key] !== null && !(Number.isInteger(listing[key]) && listing[key] > 0)) problems.push(`${where}: "${key}" deve essere un numero intero o null.`);
    }
  }
  return problems;
}
