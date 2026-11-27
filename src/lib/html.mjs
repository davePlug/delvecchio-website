// Auto-escaping HTML templates. Every value placed in a template is escaped
// unless it is itself the result of `html` (or an array of such results).
//
// Text from content/site.json and from AutoScout24 is untrusted: always pass
// it as a plain value, never through `trusted()`.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

class SafeHtml {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

function renderValue(value) {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(renderValue).join('');
  return escapeHtml(value);
}

/** Tagged template: html`<p>${text}</p>` */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) out += renderValue(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}

/** Only for markup written in this repository (never for content or scraped text). */
export function trusted(markup) {
  return new SafeHtml(String(markup));
}

/** JSON for a <script type="application/ld+json"> block, safe against "</script>". */
export function jsonForScript(data) {
  const lineSeparators = new RegExp(`[${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`, 'g');
  const json = JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(lineSeparators, (char) => `\\u${char.charCodeAt(0).toString(16)}`);
  return new SafeHtml(json);
}
