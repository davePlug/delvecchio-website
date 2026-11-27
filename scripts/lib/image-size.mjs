// IMAGE HEADERS — pure functions: what kind of picture a file is and how big,
// read from its first bytes. No dependencies. Node built-ins only.

/** "jpg", "png" or "webp", from the file's own signature; null for anything else. */
export function imageType(buffer) {
  if (buffer.length > 24 && buffer.readUInt32BE(0) === 0x89504e47) return 'png';
  if (buffer.length > 4 && buffer[0] === 0xff && buffer[1] === 0xd8) return 'jpg';
  if (buffer.length > 30 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Pixel size of a JPEG, PNG or WebP, read from the file header. */
export function imageSize(buffer) {
  if (buffer.length > 24 && buffer.readUInt32BE(0) === 0x89504e47) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (buffer.length > 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) { offset += 1; continue; }
      const marker = buffer[offset + 1];
      const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isFrame) return { width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5) };
      offset += 2 + buffer.readUInt16BE(offset + 2);
    }
  }
  if (buffer.length > 30 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buffer.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    if (kind === 'VP8 ') return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') {
      const bits = buffer.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
  }
  return null;
}

/**
 * Width and height of an SVG drawing, from the viewBox of its first <svg> tag
 * (or, without one, from its width and height). Null when it states neither.
 */
export function svgSize(text) {
  const tag = /<svg\b[^>]*>/i.exec(text)?.[0];
  if (!tag) return null;
  const box = /\sviewBox\s*=\s*["']\s*-?[\d.]+[\s,]+-?[\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i.exec(tag);
  const side = (name) => Number(new RegExp(`\\s${name}\\s*=\\s*["']([\\d.]+)(?:px)?["']`, 'i').exec(tag)?.[1]);
  const width = box ? Number(box[1]) : side('width');
  const height = box ? Number(box[2]) : side('height');
  return width > 0 && height > 0 ? { width, height } : null;
}

/**
 * What makes an SVG more than a plain drawing, in plain Italian: code, pages
 * embedded in it, anything fetched from another file or site. A logo must be
 * shapes and colours only; an empty list means it is.
 */
export function svgProblems(text) {
  const problems = [];
  if (!/<svg\b/i.test(text)) problems.push('non è un file SVG');
  if (/<script\b/i.test(text)) problems.push('contiene uno <script>');
  if (/\son[a-z]+\s*=/i.test(text)) problems.push('contiene un gestore di eventi (onload, onclick...)');
  if (/<(foreignObject|iframe|embed|object|image|use)\b/i.test(text)) problems.push('contiene immagini o contenuti incorporati');
  if (/(?:href|src)\s*=\s*["']\s*(?!#)[^"'\s]/i.test(text) || /url\(\s*["']?\s*(?!#)[^)\s]/i.test(text) || /@import/i.test(text)) {
    problems.push('carica qualcosa da un altro file o da un altro sito');
  }
  return problems;
}
