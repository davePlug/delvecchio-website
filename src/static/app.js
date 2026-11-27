// BROWSER SCRIPT — small enhancements only. The page works without it.
//  1. A local placeholder when a car photo fails to load.
//  2. The grid: blocks of free height are rounded up to whole cells (where
//     the browser cannot do it in CSS), and the switch that puts the grid away.
//  3. The number to call is built when it comes into view; a number that
//     has finished building (that one, or the first car's price, which the
//     stylesheet builds as the page opens) is left as plain strokes.
//  4. "Open now" line and today's row in the hours table.
//  5. Sorting and filtering the car list. The cars already exist in the page:
//     this script only reorders and hides them, and puts the first of them
//     in the first place, on its plane (it never builds them).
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

  /* ----------------------------------------------------------- the grid */

  // A block marked data-snap is as tall as a whole number of cells, so what
  // follows it starts on a line of the grid. New browsers do the sum in CSS
  // (calc-size); for the others it is done here, innermost blocks first.
  const sheet = document.querySelector('.sheet');
  const snapsInCss = typeof CSS !== 'undefined' && CSS.supports('block-size', 'calc-size(auto, round(up, size, 1px))');

  function snapToCells() {
    if (!sheet || snapsInCss) return;
    const cell = parseFloat(getComputedStyle(sheet).backgroundSize);
    if (!(cell >= 4)) return;
    const all = Array.from(document.querySelectorAll('[data-snap]'));
    // Every block is let go before any is measured. A block inside another is
    // stretched by it: were the outer one still held at an older, taller
    // height (the week's hours stand in the status line until the open line
    // replaces them), the inner one would be measured too tall, and each
    // would hold the other up for good.
    for (const block of all) block.style.minHeight = '';
    const levels = new Map();
    for (const block of all) {
      let depth = 0;
      for (let parent = block.parentElement; parent; parent = parent.parentElement) {
        if (parent.hasAttribute('data-snap')) depth += 1;
      }
      if (!levels.has(depth)) levels.set(depth, []);
      levels.get(depth).push(block);
    }
    for (const depth of Array.from(levels.keys()).sort((a, b) => b - a)) {
      const blocks = levels.get(depth);
      // A block is measured at its own height, not at the height a row
      // stretches it to: stretched, it would be rounded up from the room its
      // neighbours leave before they are rounded themselves (the version of
      // the first car, in the row that takes what is left beside the photo),
      // and the whole would end a cell taller than in a browser that does
      // the sum in CSS.
      for (const block of blocks) block.style.alignSelf = 'start';
      const heights = blocks.map((block) => block.getBoundingClientRect().height);
      blocks.forEach((block, index) => {
        block.style.alignSelf = '';
        if (heights[index] > 0) block.style.minHeight = `${Math.ceil((heights[index] - 0.25) / cell) * cell}px`;
      });
    }
  }

  if (sheet && !snapsInCss) {
    let queued = 0;
    const later = () => {
      window.cancelAnimationFrame(queued);
      queued = window.requestAnimationFrame(snapToCells);
    };
    snapToCells();
    window.addEventListener('resize', later);
    window.addEventListener('load', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  }

  // The switch in the foot: the grid is a state of the page, shown or put away.
  const gridSwitch = document.querySelector('[data-grid-switch]');
  const gridButton = gridSwitch ? gridSwitch.querySelector('button') : null;
  if (gridButton) {
    gridButton.addEventListener('click', () => {
      const show = gridButton.getAttribute('aria-pressed') !== 'true';
      gridButton.setAttribute('aria-pressed', String(show));
      if (show) delete document.documentElement.dataset.grid;
      else document.documentElement.dataset.grid = 'off';
    });
    gridSwitch.hidden = false;
  }

  /* ------------------------------------------------------ drawn numbers */

  // A number that has finished building goes back to being plain strokes:
  // once its last digit is done, nothing of the build is left on it.
  for (const drawing of document.querySelectorAll('.num--lead, .num--lost, .num--call, .num--arrive')) {
    drawing.addEventListener('animationend', (event) => {
      const last = drawing.lastElementChild;
      if (!last || !last.contains(event.target)) return;
      drawing.removeAttribute('data-build');
      drawing.setAttribute('data-built', '');
    });
  }

  /* ------------------------------------------------- the number to call */

  // The number at the foot of the page is built, digit by digit, when its
  // plane comes into view: marked a little before it shows (so it is never
  // seen drawn and then undrawn), and set going as it enters. One group of
  // digits starts where the one before it ends.
  const callNumbers = Array.from(document.querySelectorAll('.num--call'));
  // What each car of the list costs is built the same way, as its box comes up the screen.
  const arriving = callNumbers.concat(Array.from(document.querySelectorAll('.num--arrive')));
  if (arriving.length > 0 && 'IntersectionObserver' in window && !reduceMotion.matches) {
    let start = 0;
    for (const drawing of callNumbers) {
      drawing.style.setProperty('--start', `${start}ms`);
      start += Number(drawing.dataset.digits || 0) * 80;
    }
    // "On screen" is measured in pixels from the foot of the screen, never as a
    // share of it: on a very tall screen (or a full-page capture) a share would
    // leave the number waiting below a line it can never cross.
    const onScreen = (drawing) => {
      const box = drawing.getBoundingClientRect();
      return box.top < window.innerHeight - 40 && box.bottom > 0;
    };
    const near = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        near.unobserve(entry.target);
        if (!entry.target.hasAttribute('data-build')) entry.target.setAttribute('data-build', onScreen(entry.target) ? 'run' : '');
      }
    }, { rootMargin: '0px 0px 60% 0px' });
    const arrived = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        arrived.unobserve(entry.target);
        entry.target.setAttribute('data-build', 'run');
      }
    }, { rootMargin: '0px 0px -40px 0px' });
    for (const drawing of arriving) {
      near.observe(drawing);
      arrived.observe(drawing);
    }
  }

  /* ---------------------------------------------------------- open now */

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
      // The mark on today's row says the same as the status line: azure only while the door is open.
      if (isToday) row.dataset.open = String(status.open);
      else delete row.dataset.open;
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
  // The status line may now be shorter or longer than the week's hours it replaced.
  snapToCells();

  /* ------------------------------------------------- sort and filter */

  // The cars stand in two lists: the first one alone, on its plane, and the
  // others further down the page. The order and the classes stand twice in
  // the page and show once (beside the opening lines, or under the first car
  // on a phone): whichever is used, the other is kept the same.
  const firstPlace = document.querySelector('[data-first]');
  const list = document.querySelector('[data-cars]');
  const controls = Array.from(document.querySelectorAll('[data-controls]'));
  const sortSelects = Array.from(document.querySelectorAll('[data-sort]'));
  const chips = Array.from(document.querySelectorAll('.chip'));
  if (!firstPlace || !list || sortSelects.length === 0 || chips.length === 0) return;

  const rows = [...firstPlace.children, ...list.children];
  const countLines = Array.from(document.querySelectorAll('[data-count]'));
  const noneLine = document.querySelector('[data-none]');
  // Where the posts stand between the two lists: the link under the first car
  // that leads to the others, their heading, and under it the order and the
  // class in force with the way back to change them.
  const moreLine = document.querySelector('[data-more]');
  const restTitle = document.querySelector('[data-rest-title]');
  const restState = document.querySelector('[data-rest-state]');
  const restWords = document.querySelector('[data-rest-words]');
  const state = { sort: 'recenti', cls: '', label: '' };
  // The first car of the list stands large on a desk: it is offered a larger photo.
  const FIRST_SIZES = '(min-width: 1024px) 54vw, (min-width: 640px) 88vw, 85vw';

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
    const firstBefore = firstPlace.firstElementChild;

    const sorted = rows.slice().sort(sorters[state.sort] || byOrder);
    let shown = 0;
    for (const row of sorted) {
      row.hidden = state.cls !== '' && row.dataset.class !== state.cls;
      if (!row.hidden) shown += 1;
      if (!row.hidden && shown === 1) {
        const photo = row.querySelector('img[srcset]');
        if (photo && photo.sizes !== FIRST_SIZES) photo.sizes = FIRST_SIZES;
        firstPlace.append(row);
      } else {
        list.append(row);
      }
    }

    if (noneLine) noneLine.hidden = shown > 0;
    for (const line of countLines) {
      line.hidden = state.cls === '';
      line.textContent = state.cls === '' ? '' : `${shown} auto nella classe ${state.label}`;
    }
    describe(shown);
    snapToCells();

    if (!move) return;
    // The entries are re-parked: each one slides from its old cells to its new
    // ones. Only the stretch that crosses the screen is travelled: a car that
    // leaves goes as far as the edge of the screen, one that arrives comes in
    // from that edge, and one that is off the screen at both ends stays put.
    const screenHeight = window.innerHeight;
    const EDGE = 24;
    const seen = (box) => box.bottom > 0 && box.top < screenHeight;
    const firstNow = firstPlace.firstElementChild;
    for (const row of sorted) {
      if (row.hidden) continue;
      // The first place is a window of its own (the stylesheet cuts it at its
      // foot): the car that takes it rises into it from that foot, its plane
      // with it. No car travels across what stands between the two lists.
      if (row === firstNow) {
        if (row === firstBefore) continue;
        const place = firstPlace.getBoundingClientRect();
        const top = place.top - (Math.abs(parseFloat(getComputedStyle(row, '::before').top)) || 0);
        const foot = Math.min(place.bottom, screenHeight);
        const rise = foot - top;
        if (foot <= 0 || rise < 1) continue;
        row.animate(
          [{ transform: `translateY(${rise}px)` }, { transform: 'translateY(0)' }],
          { duration: 460 + Math.min(rise / 6, 260), easing: EASE_OUT },
        );
        continue;
      }
      // The car that gave up the first place turns up among the others as a new one does.
      const from = row === firstBefore ? undefined : before.get(row);
      const to = row.getBoundingClientRect();
      if (from === undefined) {
        row.animate(
          [{ transform: 'translateY(30px)' }, { transform: 'translateY(0)' }],
          { duration: 420, easing: EASE_OUT },
        );
        continue;
      }
      if (!seen(from) && !seen(to)) continue;
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      // How far along its way (0 at the old place, 1 at the new one) the entry
      // is when its top stands at a given height, kept to just off the screen.
      const along = (top) => {
        if (Math.abs(dy) < 1) return top === from.top ? 0 : 1;
        const kept = Math.max(-(to.height + EDGE), Math.min(screenHeight + EDGE, top));
        return (from.top - kept) / dy;
      };
      const start = 1 - along(from.top);
      const end = 1 - along(to.top);
      const travel = Math.hypot(dx, dy) * Math.abs(start - end);
      if (travel < 1) continue;
      // An entry on its way out passes under the ones arriving.
      const layer = seen(to) ? {} : { zIndex: -1 };
      row.animate(
        [
          { transform: `translate(${dx * start}px, ${dy * start}px)`, ...layer },
          { transform: `translate(${dx * end}px, ${dy * end}px)`, ...layer },
        ],
        { duration: 460 + Math.min(travel / 6, 260), easing: EASE_OUT },
      );
    }
  }

  // What is said on the two sides of the posts: how many other cars there
  // are (in the link under the first car and in their heading), and at the
  // others the order and the class in force. A class with one car leaves no
  // other to show: the link and the heading go, and the line says so.
  function describe(shown) {
    const others = Math.max(shown - 1, 0);
    if (moreLine) {
      moreLine.hidden = others === 0;
      const link = moreLine.querySelector('a');
      if (link) link.textContent = others === 1 ? "Vai all'altra auto" : `Vai alle altre ${others} auto`;
    }
    if (restTitle) {
      restTitle.hidden = others === 0;
      restTitle.textContent = others === 1 ? "L'altra auto" : `Le altre ${others} auto`;
    }
    if (restWords) {
      // The order and the classes stand right there: the line speaks only when a class leaves no other car to show.
      restWords.textContent = others === 0 ? `Nessun'altra auto nella classe ${state.label}.` : '';
      if (restState) restState.hidden = others !== 0;
    }
  }

  function order(value, { animate }) {
    state.sort = value;
    for (const select of sortSelects) select.value = value;
    apply({ animate });
  }

  for (const select of sortSelects) {
    select.addEventListener('change', () => order(select.value, { animate: true }));
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      state.cls = chip.dataset.class;
      state.label = chip.dataset.label;
      for (const other of chips) other.setAttribute('aria-pressed', String(other.dataset.class === state.cls));
      apply({ animate: true });
    });
  }


  // The lowest price in the line that counts the cars: instead of jumping to
  // one car, it puts the cheapest first and shows the first place.
  const cheapest = document.querySelector('[data-cheapest]');
  if (cheapest) {
    cheapest.addEventListener('click', (event) => {
      event.preventDefault();
      order('prezzo-su', { animate: true });
      firstPlace.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }

  for (const control of controls) control.hidden = false;
  describe(rows.length);
  snapToCells();
  // A browser may restore a select after a reload: honour what it shows.
  const restored = sortSelects.find((select) => select.value !== state.sort);
  if (restored) order(restored.value, { animate: false });
})();
