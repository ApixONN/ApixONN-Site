/* Camels, riders and loads, modelled as smooth solids and turned into meshes when the page starts (no model files to download).
   Everything faces +x, y is up, feet at 0, metres. */
import { BufferGeometry, BufferAttribute, Color } from 'three';

const { min, max, sqrt, abs, hypot } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* smooth union of parts; a part is a function of x, y, z giving a distance */
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const ball = (cx, cy, cz, rx, ry = rx, rz = rx) => { const m = min(rx, ry, rz); return (x, y, z) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, l = sqrt(a * a + b * b + c * c), g = sqrt(a * a / (rx * rx) + b * b / (ry * ry) + c * c / (rz * rz)); return g < 1e-6 ? -m : l * (l - 1) / g; }; };
const limb = (a, b, ra, rb) => { const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, dd = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, t = clamp((px * dx + py * dy + pz * dz) / dd); return hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); }; };
const both = (f) => { const l = f(1), r = f(-1); return [l, r]; };
const join = (parts, k) => (x, y, z) => { let d = 9; for (const p of parts) d = smin(d, p(x, y, z), k); return d; };

/* surface nets: one vertex per crossed cell, so the skin comes out even and smooth */
export function skin(sdf, lo, hi, h, paint) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, S = new Float32Array(nx * ny * nz).fill(9), at = (i, j, k) => i + nx * (j + ny * k);
  /* coarse pass first: skip blocks far from the surface */
  const B = 4; for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = sdf(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h); if (abs(c) > h * B * 1.35) { if (c < 0) for (let c2 = k; c2 < min(nz, k + B); c2++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) S[at(a, b, c2)] = -9; continue; }
    for (let c2 = k; c2 < min(nz, k + B); c2++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) S[at(a, b, c2)] = sdf(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
  }
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], C = [], I = [], col = new Color(), e = h * .5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0, n = 0, x = 0, y = 0, z = 0; const g = []; for (let c = 0; c < 8; c++) { const v = S[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; g.push(v); if (v < 0) mask |= 1 << c; } if (mask === 0 || mask === 255) continue;
    for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) { const d = c | b; if (d === c) continue; if ((g[c] < 0) === (g[d] < 0)) continue; const t = g[c] / (g[c] - g[d]); x += (c & 1) + (b === 1 ? t : 0); y += (c >> 1 & 1) + (b === 2 ? t : 0); z += (c >> 2) + (b === 4 ? t : 0); n++; }
    x = lo[0] + (i + x / n) * h; y = lo[1] + (j + y / n) * h; z = lo[2] + (k + z / n) * h;
    let a = sdf(x + e, y, z) - sdf(x - e, y, z), b = sdf(x, y + e, z) - sdf(x, y - e, z), c = sdf(x, y, z + e) - sdf(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    V[at(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(a, b, c); paint(col, x, y, z, a, b, c); C.push(col.r, col.g, col.b);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = S[at(i, j, k)] < 0;
    if (s !== S[at(i + 1, j, k)] < 0) quad(V[at(i, j - 1, k - 1)], V[at(i, j, k - 1)], V[at(i, j - 1, k)], V[at(i, j, k)], !s);
    if (s !== S[at(i, j + 1, k)] < 0) quad(V[at(i - 1, j, k - 1)], V[at(i - 1, j, k)], V[at(i, j, k - 1)], V[at(i, j, k)], !s);
    if (s !== S[at(i, j, k + 1)] < 0) quad(V[at(i - 1, j - 1, k)], V[at(i, j - 1, k)], V[at(i - 1, j, k)], V[at(i, j, k)], !s);
  }
  const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); G.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); G.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); G.setIndex(I); return G;
}

/* ---- the camel (a dromedary) ---- */
const trunk = [
  ball(-.02, 1.47, 0, .84, .40, .335), ball(.50, 1.44, 0, .42, .43, .30), ball(-.62, 1.47, 0, .36, .36, .30), ball(.05, 1.22, 0, .5, .2, .25),
  ball(-.10, 1.88, 0, .40, .30, .19), ball(-.08, 2.05, 0, .20, .19, .12),
  limb([.70, 1.50, 0], [1.05, 1.30, 0], .25, .175), limb([1.05, 1.30, 0], [1.36, 1.47, 0], .172, .135), limb([1.36, 1.47, 0], [1.50, 1.82, 0], .132, .105), limb([1.50, 1.82, 0], [1.53, 2.05, 0], .104, .098),
  ball(1.57, 2.12, 0, .155, .115, .10), limb([1.60, 2.11, 0], [1.88, 2.02, 0], .094, .066), ball(1.92, 1.985, 0, .078, .062, .062),
  ...both((s) => ball(1.62, 2.165, s * .072, .05, .032, .03)),
];
const extras = [...both((s) => limb([1.49, 2.19, s * .075], [1.45, 2.285, s * .115], .026, .012)), limb([-.94, 1.62, 0], [-1.045, 1.32, 0], .045, .028), limb([-1.045, 1.32, 0], [-1.03, 1.02, 0], .028, .042)];
const standing = both((s) => [
  limb([.55, 1.40, s * .17], [.50, 1.02, s * .195], .175, .098), limb([.50, 1.02, s * .195], [.53, .60, s * .175], .094, .062), ball(.535, .585, s * .175, .074, .085, .072), limb([.53, .56, s * .175], [.505, .13, s * .17], .052, .043), ball(.545, .052, s * .17, .135, .058, .098),
  limb([-.62, 1.42, s * .15], [-.50, 1.02, s * .20], .21, .125), limb([-.50, 1.02, s * .20], [-.775, .655, s * .175], .115, .062), ball(-.785, .64, s * .175, .066, .078, .06), limb([-.78, .62, s * .175], [-.70, .13, s * .17], .052, .042), ball(-.66, .052, s * .17, .128, .058, .095),
]).flat();
/* resting: the body comes down by D and the legs fold under it */
const D = .93, folded = both((s) => [
  limb([.55, .52, s * .2], [.74, .19, s * .26], .17, .1), limb([.74, .16, s * .27], [.26, .07, s * .25], .085, .06), limb([-.60, .52, s * .2], [-.22, .30, s * .33], .22, .13), limb([-.22, .27, s * .33], [-.80, .10, s * .34], .11, .07), limb([-.80, .08, s * .34], [-.34, .06, s * .38], .062, .055),
]).flat();
const tan = new Color('#b98a56'), dark = new Color('#7c5532'), pale = new Color('#d9b582'), ink = new Color('#1c1210');
const coat = (drop) => (c, x, y, z, nx, ny) => {
  const Y = y + drop; c.copy(tan).lerp(pale, clamp(.5 - ny * .5) * .55).lerp(dark, .85 * sst(1.93, 2.12, Y) * (x < .5 ? 1 : 0)); if (x > .7 && x < 1.5) c.lerp(dark, .35 * sst(-.2, -.9, ny)); c.lerp(dark, .28 * sst(.8, .2, Y));
  if (hypot(x - 1.655, Y - 2.165) < .03 && abs(z) > .07) c.copy(ink); if (x > 1.93 && Y < 2.0) c.lerp(dark, .6); if (x < -1 && Y < 1.12) c.copy(dark); const v = .94 + .12 * Math.abs(Math.sin(x * 31 + y * 17) * Math.sin(z * 43 + y * 29)); c.multiplyScalar(v);
};
const body = join([...trunk], .16), stand = join(standing, .05), tail = join(extras, .02), fold = join(folded, .07);
export const camelSdf = (x, y, z) => smin(smin(body(x, y, z), stand(x, y, z), .09), tail(x, y, z), .03);
export const camel = (h) => skin(camelSdf, [-1.16, -.04, -.42], [2.06, 2.34, .42], h, coat(0));
export const camelDown = (h) => skin((x, y, z) => smin(smin(body(x, y + D, z), fold(x, y, z), .09), tail(x, y + D, z), .03), [-1.16, -.04, -.5], [2.06, 1.42, .5], h, coat(D));

/* ---- cloth over the back: a layer just outside the skin ---- */
const trunkOnly = (x, y, z) => body(x, y, z);
export function saddle(h, base, edge) {
  const A = new Color(base), E = new Color(edge), ring = (x) => abs(x + .08) - .47; const f = (x, y, z) => { const d = trunkOnly(x, y, z) - .035; return max(d, ring(x), 1.33 + .05 * Math.sin(x * 9) - y, -d - .075); };
  return skin(f, [-.64, 1.2, -.5], [.48, 2.36, .5], h, (c, x, y) => { c.copy(A); const q = abs(x + .08); if (q > .39 || y < 1.42) c.copy(E); else if ((q > .29 && q < .32) || (y > 1.52 && y < 1.555)) c.lerp(E, .8); });
}
/* sacks and a roll, for the camels that carry goods */
export function pack(h, a, b) {
  const A = new Color(a), B = new Color(b), parts = [...both((s) => ball(-.26, 1.62, s * .47, .33, .37, .2)), ...both((s) => ball(.24, 1.60, s * .46, .28, .34, .19)), limb([-.42, 2.24, 0], [.26, 2.24, 0], .15, .15), limb([-.10, 2.02, -.3], [-.10, 2.02, .3], .09, .09)], f = join(parts, .06);
  return skin(f, [-.72, 1.16, -.74], [.66, 2.46, .74], h, (c, x, y, z) => { c.copy(y > 2.09 ? B : A); const r = abs(Math.sin(x * 6.4 + 1.2)); if (r < .09 || (abs(y - 1.66) < .018 && abs(z) > .4)) c.multiplyScalar(.45); });
}
/* ---- people, in long robes ---- */
const cloth = (robe, scarf, top) => { const R = new Color(robe), S = new Color(scarf), F = new Color('#8a5a3c'), K = new Color('#15100f'); return (c, x, y, z) => { c.copy(R); if (y > top - .36) c.copy(S); if (y > top - .145 && y < top - .02 && x > .055 && abs(z) < .075) c.copy(F); if (abs(y - top + .035) < .021) c.copy(K); const f = Math.sin(Math.atan2(z, x) * 9 + y * 4); if (y < top - .36) c.multiplyScalar(.9 + f * .1); }; };
export function rider(h, robe, scarf) {   // origin at the saddle
  const f = join([limb([-.04, .02, 0], [.0, .48, 0], .20, .135), ball(-.02, .0, 0, .25, .15, .24), ball(.0, .52, 0, .13, .1, .19), ball(.03, .755, 0, .098, .115, .092), limb([-.03, .74, 0], [-.05, .50, 0], .115, .15),
    ...both((s) => limb([.02, .0, s * .17], [.40, -.16, s * .22], .115, .075)), ...both((s) => limb([.40, -.16, s * .22], [.36, -.50, s * .24], .072, .05)), ...both((s) => limb([.0, .50, s * .17], [.13, .24, s * .23], .066, .052)), limb([.13, .24, .23], [.38, .20, .08], .05, .036), limb([.13, .24, -.23], [.38, .20, -.08], .05, .036)], .05);
  return skin(f, [-.4, -.62, -.36], [.56, .94, .36], h, cloth(robe, scarf, .87));
}
export function walker(h, robe, scarf) {   // standing, right hand raised to hold a light or a rope
  const f0 = join([limb([0, .10, 0], [0, 1.30, 0], .235, .135), ball(0, 1.36, 0, .13, .11, .2), ball(.025, 1.595, 0, .098, .118, .092), limb([-.03, 1.60, 0], [-.05, 1.33, 0], .115, .155), limb([0, 1.36, .18], [.04, 1.06, .235], .068, .054), limb([.04, 1.06, .235], [.1, .84, .2], .05, .038), limb([0, 1.36, -.18], [.12, 1.16, -.24], .068, .054), limb([.12, 1.16, -.24], [.36, 1.27, -.2], .05, .038)], .06);
  const f = (x, y, z) => max(f0(x, y, z) + (y < 1.1 ? Math.sin(Math.atan2(z, x) * 7) * .012 * (1.1 - y) : 0), .015 - y); return skin(f, [-.36, -.03, -.36], [.46, 1.76, .36], h, cloth(robe, scarf, 1.71));
}
export function sitter(h, robe, scarf) {   // cross-legged by the fire
  const f = join([limb([0, .16, 0], [.03, .60, 0], .20, .135), ball(.12, .12, 0, .36, .13, .38), ball(.03, .64, 0, .13, .1, .19), ball(.06, .875, 0, .098, .115, .092), limb([0, .87, 0], [-.02, .62, 0], .115, .15), ...both((s) => limb([.03, .62, s * .17], [.16, .34, s * .25], .066, .052)), ...both((s) => limb([.16, .34, s * .25], [.36, .32, s * .08], .05, .038))], .06);
  return skin((x, y, z) => max(f(x, y, z), .01 - y), [-.34, -.03, -.46], [.56, 1.06, .46], h, cloth(robe, scarf, .99));
}
/* one sack, for the pay scene */
export const sack = (h, col) => { const A = new Color(col); return skin(join([ball(0, 0, 0, .33, .25, .22), ball(.0, .22, 0, .10, .10, .09), ball(0, .32, 0, .13, .05, .11)], .07), [-.42, -.32, -.32], [.42, .44, .32], h, (c, x, y, z) => { c.copy(A); if (abs(y - .235) < .025) c.multiplyScalar(.4); c.multiplyScalar(.92 + .1 * Math.sin(x * 14 + z * 9)); }); };
