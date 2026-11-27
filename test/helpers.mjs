// Test helpers: build pages shaped like the real AutoScout24 dealer page
// (same field names and nesting), with invented values.

let counter = 0;

export function makeId() {
  counter += 1;
  return `00000000-0000-4000-8000-${String(counter).padStart(12, '0')}`;
}

export function makeRawListing(overrides = {}) {
  const id = overrides.id ?? makeId();
  return {
    id,
    images: [
      `https://prod.pictures.autoscout24.net/listing-images/${id}_aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.jpg/250x188.webp`,
    ],
    prices: { public: { price: '€ 11.900', priceRaw: 11900 }, dealer: { price: '€ 11.900', priceRaw: 11900 } },
    url: `/annunci/jeep-renegade-diesel-bianco-${id}`,
    vehicle: {
      make: 'Jeep',
      model: 'Renegade',
      modelVersionInput: 'Renegade 2.0 Mjt 4WD',
      mileageInKm: { formatted: '54.000 km', raw: 54000 },
      firstRegistrationDate: { formatted: '04/2016', raw: '2016-04-01' },
      powerInHp: { formatted: '120 CV', raw: 120 },
      powerInKw: { formatted: '88 kW', raw: 88 },
      fuelCategory: { formatted: 'Diesel', raw: 'D' },
      transmissionType: { formatted: 'Manuale', raw: 'Manual' },
      bodyType: { formatted: 'SUV/Fuoristrada/Pick-up' },
      offerType: ['Usato'],
    },
    ...overrides,
  };
}

export function makePage({ listings = [], total = listings.length, slug = 'scuderia-del-vecchio', pageProps } = {}) {
  const props = pageProps ?? { slug, numberOfResults: total, listings };
  const data = { props: { pageProps: props }, page: '/listings' };
  return `<!DOCTYPE html><html lang="it"><head><title>Veicoli</title></head><body><div id="__next"></div>`
    + `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script></body></html>`;
}

export function makeSite(overrides = {}) {
  return {
    business: { name: 'Scuderia Del Vecchio', signName: 'Del Vecchio', city: 'Catanzaro', tagline: 'Auto usate a Catanzaro.' },
    texts: { lotIntro: 'Ogni auto ha il suo numero.', promisesIntro: 'Controlla tutto.', contactIntro: 'Passa a trovarci.' },
    contact: { phone: '+393345973246', whatsapp: '+393345973246', email: '', instagramUrl: '', facebookUrl: '' },
    address: { street: 'Viale De Filippis', postalCode: '88100', city: 'Catanzaro', province: 'CZ', lat: 38.9, lng: 16.58, mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Catanzaro' },
    hours: {
      monday: ['09:00-13:00', '15:30-19:30'], tuesday: ['09:00-13:00', '15:30-19:30'], wednesday: ['09:00-13:00', '15:30-19:30'],
      thursday: ['09:00-13:00', '15:30-19:30'], friday: ['09:00-13:00', '15:30-19:30'], saturday: ['09:30-12:30'], sunday: [], closures: [],
    },
    people: [{ name: 'Luigi Del Vecchio', role: 'Vendita' }],
    promises: [{ title: 'Permuta', text: 'Puoi dare in permuta la tua auto.' }],
    services: [{ name: 'Officina' }],
    about: { title: 'Chi siamo', paragraphs: ['Vendiamo auto usate a Catanzaro.'] },
    listings: { sourceUrl: 'https://www.autoscout24.it/concessionari/scuderia-del-vecchio', dealerSlug: 'scuderia-del-vecchio', disclaimer: 'Prezzi indicativi.' },
    legal: { companyName: 'Scuderia Del Vecchio S.a.s.', vatNumber: '', taxCode: '', rea: '', registeredOffice: '', pec: '', financeDisclaimer: '' },
    seo: { title: 'Scuderia Del Vecchio', description: 'Auto usate a Catanzaro.' },
    photos: [{ file: 'sede.jpg', alt: 'La sede' }],
    privacy: { updated: '2026-11-22', sections: [{ title: 'Niente cookie', paragraphs: ['Questo sito non usa cookie.'] }] },
    ...overrides,
  };
}
