// Formatting helpers (Italian). Pure functions, no business facts in here.

export const DAYS = Object.freeze(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);

export const DAY_NAMES = Object.freeze({
  monday: { long: 'lunedì', short: 'lun' },
  tuesday: { long: 'martedì', short: 'mar' },
  wednesday: { long: 'mercoledì', short: 'mer' },
  thursday: { long: 'giovedì', short: 'gio' },
  friday: { long: 'venerdì', short: 'ven' },
  saturday: { long: 'sabato', short: 'sab' },
  sunday: { long: 'domenica', short: 'dom' },
});

/** schema.org day names, in the same order as DAYS. */
export const SCHEMA_DAYS = Object.freeze({
  monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday',
  friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
});

export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 54000 -> "54.000" */
export function groupThousands(value) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** 4.8 -> "4,8"; 5 -> "5,0" (a score out of 5, always with its one decimal) */
export function formatRating(value) {
  return Number(value).toFixed(1).replace('.', ',');
}

/** "+393345973246" -> "334 597 3246" */
export function formatPhone(e164) {
  const national = String(e164).replace(/^\+39/, '');
  if (/^3\d{9}$/.test(national)) return `${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
  return national;
}

/** "+393345973246" -> "393345973246" (the form wa.me wants) */
export function whatsappDigits(e164) {
  return String(e164).replace(/\D/g, '');
}

/** "09:00" -> "9:00" */
export function formatTime(time) {
  return time.replace(/^0/, '');
}

/** "09:00-13:00" -> "9:00–13:00" */
export function formatRange(range) {
  const [start, end] = range.split('-');
  return `${formatTime(start)}–${formatTime(end)}`;
}

export function formatRanges(ranges) {
  return ranges.length === 0 ? 'chiuso' : ranges.map(formatRange).join(' e ');
}

/** Groups consecutive days that share the same hours: [{ days, label, ranges }] */
export function groupHours(hours) {
  const groups = [];
  for (const day of DAYS) {
    const ranges = hours[day] ?? [];
    const key = ranges.join('|');
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.days.push(day);
    else groups.push({ key, days: [day], ranges });
  }
  return groups.map(({ days, ranges }) => {
    const first = DAY_NAMES[days[0]].short;
    const label = days.length === 1 ? first : `${first}–${DAY_NAMES[days[days.length - 1]].short}`;
    return { days, label, ranges };
  });
}

/** "Lun–ven 9:00–13:00 e 15:30–19:30 · sab 9:30–12:30 · dom chiuso" */
export function hoursSummary(hours) {
  return groupHours(hours)
    .map((group, index) => `${index === 0 ? capitalize(group.label) : group.label} ${formatRanges(group.ranges)}`)
    .join(' · ');
}

export function formatPrice(listing) {
  if (listing.priceText) return listing.priceText;
  if (listing.price) return `€ ${groupThousands(listing.price)}`;
  return 'Prezzo su richiesta';
}

export function formatKm(km) {
  return km ? `${groupThousands(km)} km` : 'km non indicati';
}

export function formatYear(listing) {
  if (listing.registered) return listing.registered.slice(0, 4);
  return listing.offerType === 'Nuovo' ? 'Nuova' : 'Anno non indicato';
}

const BODY_LABELS = {
  'SUV/Fuoristrada/Pick-up': 'SUV e pick-up',
  'Furgoni/Van': 'Furgoni',
  'City car': 'City car',
};

export function bodyLabel(body) {
  if (!body) return 'Altro';
  return BODY_LABELS[body] ?? body;
}

export function carName(listing) {
  return [listing.make, listing.model].filter(Boolean).join(' ');
}

/** ISO date -> "22/11 alle 20:33" in Italian time. Short on purpose: it must fit one typed line on a 360px phone. */
export function formatCheckedAt(iso) {
  const parts = new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('day')}/${get('month')} alle ${get('hour')}:${get('minute')}`;
}

/** "2026-11-22" -> "22 novembre 2026" */
export function formatDate(isoDate) {
  return new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(`${isoDate}T12:00:00Z`));
}

/** Default order of the list: newest registration first, then dearer first, then number. */
export function sortNewestFirst(listings) {
  return [...listings].sort((a, b) => (
    (b.registered ?? '').localeCompare(a.registered ?? '')
    || (b.price ?? 0) - (a.price ?? 0)
    || a.number - b.number
  ));
}
