// BROWSER SCRIPT — small enhancements only. The page works without it.
//  1. "Open now" line and today's row in the hours table.
//  2. Sorting and filtering the car list. The cars already exist in the page:
//     this script only reorders and hides them (never builds them).
//  3. A local placeholder when a car photo fails to load.
// No dependencies, no network requests, no cookies, no storage.

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';

  /* ---------------------------------------------------- photo fallback */

  function usePlaceholder(img) {
    if (!(img instanceof HTMLImageElement) || !img.dataset.fallback || img.dataset.failed) return;
    img.dataset.failed = 'true';
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = img.dataset.fallback;
  }
  document.addEventListener('error', (event) => usePlaceholder(event.target), true);
  for (const img of document.querySelectorAll('img[data-fallback]')) {
    if (img.complete && img.naturalWidth === 0) usePlaceholder(img);
  }

  /* ---------------------------------------------------------- open now */

  const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const DAY_LABELS = {
    monday: 'lunedì', tuesday: 'martedì', wednesday: 'mercoledì', thursday: 'giovedì',
    friday: 'venerdì', saturday: 'sabato', sunday: 'domenica',
  };

  function readHours() {
    const node = document.getElementById('orari-dati');
    if (!node) return null;
    try {
      return JSON.parse(node.textContent);
    } catch {
      return null;
    }
  }

  /** The date, weekday and minute of the day in Italy, whatever the visitor's clock zone. */
  function romeTime(date) {
    const parts = {};
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Rome', weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    for (const part of formatter.formatToParts(date)) parts[part.type] = part.value;
    return {
      day: parts.weekday.toLowerCase(),
      date: `${parts.year}-${parts.month}-${parts.day}`,
      minutes: Number(parts.hour) * 60 + Number(parts.minute),
    };
  }

  function toMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  function showTime(time) {
    return time.replace(/^0/, '');
  }

  function rangesFor(data, when) {
    if (data.closures.includes(when.date)) return [];
    return (data.hours[when.day] || []).map((range) => range.split('-'));
  }

  function openStatus(data, now) {
    const today = romeTime(now);
    const todayRanges = rangesFor(data, today);
    for (const [start, end] of todayRanges) {
      if (today.minutes >= toMinutes(start) && today.minutes < toMinutes(end)) {
        return { open: true, text: `Aperto fino alle ${showTime(end)}`, today };
      }
    }
    const later = todayRanges.find(([start]) => toMinutes(start) > today.minutes);
    if (later) {
      const reopening = todayRanges.some(([, end]) => toMinutes(end) <= today.minutes);
      return { open: false, text: `Chiuso. ${reopening ? 'Riapre' : 'Apre'} alle ${showTime(later[0])}`, today };
    }
    for (let offset = 1; offset <= 8; offset += 1) {
      const when = romeTime(new Date(now.getTime() + offset * 86_400_000));
      const ranges = rangesFor(data, when);
      if (ranges.length > 0) {
        const dayLabel = offset === 1 ? 'domani' : DAY_LABELS[when.day];
        return { open: false, text: `Chiuso. Apre ${dayLabel} alle ${showTime(ranges[0][0])}`, today };
      }
    }
    return null;
  }

  const hours = readHours();
  const statusLine = document.querySelector('[data-open-status]');

  function refreshHours() {
    if (!hours) return;
    let status;
    try {
      status = openStatus(hours, new Date());
    } catch {
      return; // keep the printed weekly hours
    }
    if (!status) return;
    if (statusLine) {
      statusLine.textContent = status.text;
      statusLine.dataset.open = String(status.open);
    }
    for (const row of document.querySelectorAll('.hours tr[data-day]')) {
      const isToday = row.dataset.day === status.today.day;
      row.toggleAttribute('data-today', isToday);
      const heading = row.querySelector('th');
      if (heading) {
        const note = heading.querySelector('.sr');
        if (isToday && !note) {
          const marker = document.createElement('span');
          marker.className = 'sr';
          marker.textContent = ' (oggi)';
          heading.append(marker);
        }
        if (!isToday && note) note.remove();
      }
    }
  }

  refreshHours();
  if (hours) window.setInterval(refreshHours, 60_000);

  /* ------------------------------------------------- sort and filter */

  const list = document.querySelector('[data-cars]');
  const controls = Array.from(document.querySelectorAll('[data-controls]'));
  const sortSelect = document.querySelector('[data-sort]');
  const chips = Array.from(document.querySelectorAll('.chip'));
  if (!list || !sortSelect || chips.length === 0) return;

  const rows = Array.from(list.children);
  const countLine = document.querySelector('[data-count]');
  const noneLine = document.querySelector('[data-none]');
  const state = { sort: 'recenti', cls: '', label: '' };

  const number = (row, key, missing) => (row.dataset[key] === '' ? missing : Number(row.dataset[key]));
  const byOrder = (a, b) => Number(a.dataset.order) - Number(b.dataset.order);
  const sorters = {
    recenti: byOrder,
    'prezzo-su': (a, b) => number(a, 'price', Infinity) - number(b, 'price', Infinity) || byOrder(a, b),
    'prezzo-giu': (a, b) => number(b, 'price', -Infinity) - number(a, 'price', -Infinity) || byOrder(a, b),
    km: (a, b) => number(a, 'km', Infinity) - number(b, 'km', Infinity) || byOrder(a, b),
    numero: (a, b) => Number(a.dataset.number) - Number(b.dataset.number),
  };

  function apply({ animate }) {
    const move = animate && !reduceMotion.matches && typeof list.animate === 'function';
    const before = new Map();
    if (move) for (const row of rows) if (!row.hidden) before.set(row, row.getBoundingClientRect());

    const sorted = rows.slice().sort(sorters[state.sort] || byOrder);
    let shown = 0;
    for (const row of sorted) {
      row.hidden = state.cls !== '' && row.dataset.class !== state.cls;
      if (!row.hidden) shown += 1;
      list.append(row);
    }

    if (noneLine) noneLine.hidden = shown > 0;
    if (countLine) {
      countLine.hidden = state.cls === '';
      countLine.textContent = state.cls === '' ? '' : `${shown} auto nella classe ${state.label}`;
    }

    if (!move) return;
    // The forecourt is re-parked: each car slides from its old place to its new one.
    const reach = Math.max(window.innerHeight, window.innerWidth) * 1.2;
    const within = (value) => Math.max(-reach, Math.min(reach, value));
    for (const row of sorted) {
      if (row.hidden) continue;
      const from = before.get(row);
      const to = row.getBoundingClientRect();
      if (from === undefined) {
        row.animate(
          [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 420, easing: EASE_OUT },
        );
        continue;
      }
      const dx = within(from.left - to.left);
      const dy = within(from.top - to.top);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      row.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 460 + Math.min(Math.hypot(dx, dy) / 6, 260), easing: EASE_OUT },
      );
    }
  }

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    apply({ animate: true });
  });

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      state.cls = chip.dataset.class;
      state.label = chip.dataset.label;
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      apply({ animate: true });
    });
  }

  for (const control of controls) control.hidden = false;
  // A browser may restore the select after a reload: honour what it shows.
  if (sortSelect.value !== state.sort) {
    state.sort = sortSelect.value;
    apply({ animate: false });
  }
})();
