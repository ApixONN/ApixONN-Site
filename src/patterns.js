/* What gets woven. Each function draws a small map — one pixel per crossing of
   warp and weft — that the cloth shader turns into yarn. r = bone, g = saffron, b = third yarn. */
export const COLS = 220, ROWS = 140;

function sheet(c = COLS, r = ROWS) {
  const cv = document.createElement('canvas'); cv.width = c; cv.height = r;
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000'; x.fillRect(0, 0, c, r); return [cv, x];
}
const FACE = '"Readex Pro", "Segoe UI", Arial, sans-serif';

/** Lines of text, as large as the visible width allows, centred on the loom. */
export function words(lines, { width, top = 8, bottom = 8, lead = 1.02, ar = false, weight = 700, max = 70, color = '#f00', rows = ROWS, center = COLS / 2 }) {
  const [cv, x] = sheet(COLS, rows);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.direction = ar ? 'rtl' : 'ltr';
  let size = max;
  const fits = (s) => { x.font = `${weight} ${s}px ${FACE}`; return lines.every((l) => x.measureText(l).width <= width) && s * lead * lines.length * (ar ? 1.25 : .86) <= rows - top - bottom; };
  while (size > 6 && !fits(size)) size -= .5;
  x.font = `${weight} ${size}px ${FACE}`;
  const step = size * lead * (ar ? 1.22 : .92), cap = size * (ar ? .78 : .72);
  const block = cap + step * (lines.length - 1);
  let y = top + (rows - top - bottom - block) / 2 + cap;
  x.fillStyle = color;
  lines.forEach((l) => { x.fillText(l, center, y); y += step; });
  return { cv, size, topRow: y - step * lines.length - cap, bottomRow: y - step };
}

/** Our own banding of steps, teeth and lozenges, in the grammar of a warp-faced strip. */
export function bands(c = 220, r = 120) {
  const [cv, x] = sheet(c, r); const im = x.getImageData(0, 0, c, r), d = im.data;
  const put = (i, j, k) => { const o = (j * c + i) * 4; d[o] = d[o + 1] = d[o + 2] = 0; if (k) d[o + k - 1] = 255; };
  const tri = (v, p) => Math.abs(((v % p) + p) % p - p / 2);
  for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
    let k = 0; const b = j % 60;
    if (b < 2) k = 1; else if (b < 5) k = 3; else if (b < 7) k = 1;
    else if (b < 23) { const h = b - 7; k = tri(i, 20) * 1.6 > h ? 1 : 0; if (k && tri(i, 20) * 1.6 - 5 > h) k = 3; }
    else if (b < 25) k = 1; else if (b < 27) k = 2;
    else if (b < 47) { const e = tri(i, 22) + Math.abs(b - 36.5) * 1.05; k = e < 3 ? 2 : e < 5.5 ? 3 : e < 8 ? 1 : (e > 13.2 ? 2 : 0); }
    else if (b < 49) k = 2; else if (b < 51) k = 1;
    else if (b < 57) k = (Math.floor(i / 3) + Math.floor((b - 51) / 3)) % 2 ? 1 : 3;
    else k = 0;
    put(i, j, k);
  }
  x.putImageData(im, 0, 0); return { cv };
}

/** Seven months of the sample company, as bars: bone = billed, saffron = cost. */
export function chart(data, { ar = false, span = 150 } = {}) {
  const [cv, x] = sheet(); const n = data.length, base = 98, H = 78; const left = (COLS - span) / 2, w = span / n;
  const top = Math.max(...data.map((d) => d.a)); x.textAlign = 'center';
  data.forEach((d, q) => {
    const i = ar ? n - 1 - q : q; const cx = Math.round(left + w * i); const bw = Math.floor(w * .36);
    const ha = Math.round(H * d.a / top), hb = Math.round(H * d.b / top); const g = ar ? [bw + 1, 0] : [0, bw + 1];
    x.fillStyle = '#f00'; x.fillRect(cx + 2 + g[0], base - ha, bw, ha);
    x.fillStyle = '#0f0'; for (let s = 0; s < hb; s++) for (let t = 0; t < bw; t++) if ((s + t) % 4 !== 3) x.fillRect(cx + 2 + g[1] + t, base - 1 - s, 1, 1);
  });
  x.fillStyle = '#f00'; x.fillRect(left - 4, base + 2, span + 8, 2);
  for (let i = 0; i < span + 8; i += 4) x.fillRect(left - 4 + i, base + 6, 2, 2);
  return { cv };
}
export const blank = () => ({ cv: sheet()[0] });

/** What each event touches: a blue weft per event, with a lozenge in every department it crosses. */
export const EVENT_ROWS = [118, 88, 58, 28];
export function events(list, ar) {
  const [cv, x] = sheet(); const bw = COLS / 6;
  list.forEach((on, e) => {
    const y = EVENT_ROWS[e]; const hit = [0, 1, 2, 3, 4, 5].map((k) => on.includes(ar ? 5 - k : k));
    for (let i = 0; i < COLS; i++) { const k = Math.min(5, Math.floor(i / bw)); if (hit[k] || i % 6 < 2) { x.fillStyle = '#00f'; x.fillRect(i, y - (hit[k] ? 1 : 0), 1, hit[k] ? 3 : 1); } }
    hit.forEach((h, k) => { if (!h) return; const cx = Math.round(bw * (k + .5)); for (let j = -9; j <= 9; j++) { const w = 13 - Math.abs(j) * 1.45; if (w <= 0) continue; const c = Math.abs(j) < 9 && w > 4 ? 3 : 0; x.fillStyle = '#f00'; x.fillRect(cx - w, y + j, w * 2, 1); if (c) { x.fillStyle = '#00f'; x.fillRect(cx - w + c, y + j, (w - c) * 2, 1); } } });
  });
  return { cv };
}
