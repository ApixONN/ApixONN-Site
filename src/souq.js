/* The stock page's film: a covered Gulf souq wakes up, and the same 42 coffee pots are followed from request to sale.
   One world, one camera, one morning. Every number on the slates adds up; change one and the others follow from LAY and COST. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, Object3D, Vector2, Vector3, Matrix4, Euler, Quaternion, SphereGeometry, PlaneGeometry, CylinderGeometry, BoxGeometry, ConeGeometry, LatheGeometry, TubeGeometry,
  ExtrudeGeometry, Shape, BufferGeometry, BufferAttribute, CatmullRomCurve3, MeshStandardMaterial, ShaderMaterial, MeshBasicMaterial, PointsMaterial, Points, DirectionalLight, HemisphereLight, PointLight, PMREMGenerator,
  CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide, AdditiveBlending,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TRACK, CHANNELS } from './souq-track.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), sstep = (a, b, x) => ease(clamp((x - a) / (b - a)));
const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const back = (t) => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function track(xs, ys) {
  const n = xs.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / Math.max(1e-6, xs[i + 1] - xs[i]);
  m[0] = 0; m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return (x) => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = Math.max(1e-6, xs[i + 1] - xs[i]), t = (x - xs[i]) / h, a = t * t * (3 - 2 * t);
    return ys[i] * (1 - a) + ys[i + 1] * a + h * m[i] * t * (1 - t) * (1 - t) - h * m[i + 1] * t * t * (1 - t);
  };
}
function canvasTex(w, h, draw, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.anisotropy = 8; return t;
}
/* the morning: sky above, sky at the horizon, sunlight, fill from above, fill from below, stars */
const DAY = [
  [0, '#070a22', '#1c2350', '#8fa6ff', '#5468b4', '#3a2433', 1],
  [.24, '#1a2358', '#6a4a78', '#a9a2ec', '#6f74b8', '#4a2c34', .8],
  [.44, '#3f6099', '#ffab73', '#ffb27a', '#b9a4b8', '#7a4a36', .1],
  [.60, '#4f8cc4', '#ffd3a0', '#ffd0a0', '#cfc6cc', '#96603f', 0],
  [1, '#3388cf', '#e6ecec', '#fff0d6', '#dfe6ee', '#b07a50', 0],
].map(([t, a, b, c, d, e, s]) => ({ t, a: new Color(a), b: new Color(b), c: new Color(c), d: new Color(d), e: new Color(e), s }));
const WORDS = {
  en: { free: 'IN THE STORE', budget: 'BUDGET', approval: 'APPROVAL', in: 'IN STOCK', refused: 'REFUSED', dented: 'dented', ordered: 'ORDERED', received: 'RECEIVED', billed: 'BILLED', average: 'AVERAGE COST', freight: 'freight', main: 'MAIN STORE', second: 'SECOND STORE', books: 'BOOKS', shelf: 'SHELF', inv: 'INVOICE', pots: '6 coffee pots', sent: 'SENT', q: 'QAR ' },
  ar: { free: 'في المستودع', budget: 'الموازنة', approval: 'الموافقة', in: 'في المخزون', refused: 'مرفوض', dented: 'مبعوج', ordered: 'المطلوب', received: 'المستلم', billed: 'المفوتر', average: 'متوسط التكلفة', freight: 'شحن', main: 'المستودع الرئيسي', second: 'المستودع الثاني', books: 'الدفاتر', shelf: 'الرف', inv: 'فاتورة', pots: '6 دلال قهوة', sent: 'أُرسلت', q: 'ر.ق ' },
};
const COST = { old: 60, fresh: 80, avg: 75, landed: 80 };   // 10 x 60 + 30 x 80 = 3,000 / 40 = 75; plus 200 freight = 80

export function createSouq(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1, lang = dir < 0 ? 'ar' : 'en';
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(42, 1, .1, 420); scene.fog = new Fog('#1c2350', 8, 60);
  /* everything stands in one group, mirrored for right-to-left pages; signs are mirrored back so they stay readable */
  const world = new Group(); scene.add(world); const zone = {}; for (const k of 'ACDE') { zone[k] = new Group(); world.add(zone[k]); }
  const sun = new DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const hemi = new HemisphereLight('#fff', '#a8683c', 1); scene.add(hemi);
  const LN = lite ? 3 : 5, bulbs = Array.from({ length: LN }, () => { const l = new PointLight('#ffb069', 0, 9, 1.5); scene.add(l); return l; });
  const time = { value: 0 }, V3 = (...a) => new Vector3(...a);

  /* ---- surfaces ---- */
  const speck = (c, w, h, base, amp, tint = [1, 1, 1]) => { const d = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = base + (rnd(i) - .5) * amp; d.data.set([v * tint[0], v * tint[1], v * tint[2], 255], i * 4); } c.putImageData(d, 0, 0); };
  const plasterT = canvasTex(512, 512, (c, w, h) => { speck(c, w, h, 214, 26, [1, .985, .96]); for (let i = 0; i < 420; i++) { c.fillStyle = i % 3 ? 'rgba(112,64,40,.07)' : 'rgba(255,248,230,.15)'; c.beginPath(); c.ellipse(rnd(i, 2) * w, rnd(i, 3) * h, 8 + rnd(i, 4) * 46, 3 + rnd(i, 5) * 13, rnd(i, 6) * .8 - .4, 0, 7); c.fill(); } }, true);
  const woodT = canvasTex(512, 256, (c, w, h) => { speck(c, w, h, 196, 22, [1, .97, .93]); for (let i = 0; i < 150; i++) { const y = rnd(i) * h; c.strokeStyle = `rgba(${i % 2 ? '58,30,16' : '255,230,196'},${.08 + rnd(i, 2) * .2})`; c.lineWidth = .6 + rnd(i, 3) * 2.2; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x / w * 6.283 + i) * 2.4); c.stroke(); } }, true);
  const paveT = canvasTex(1024, 1024, (c, w, h) => { speck(c, w, h, 70, 14); let y = 0, r = 0; const R = [150, 118, 176, 132, 160, 124, 164]; R.forEach((rh, k) => { let x = -rnd(k, 9) * 90; r++; const y1 = k === R.length - 1 ? h : y + rh; while (x < w) { const pw = 120 + rnd(r * 13 + x, 3) * 130, v = 150 + rnd(r * 7 + x, 5) * 62; for (const ox of [0, w]) { c.fillStyle = `rgb(${v},${v * .93},${v * .84})`; c.beginPath(); c.roundRect(x + 4 + (ox ? -w : 0), y + 4, pw - 8, y1 - y - 8, 9); c.fill(); } x += pw; } y = y1; }); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(40,20,12,.10)' : 'rgba(255,246,224,.10)'; c.beginPath(); c.ellipse(rnd(i, 12) * w, rnd(i, 13) * h, 2 + rnd(i, 14) * 18, 1 + rnd(i, 15) * 7, rnd(i, 16) * 3, 0, 7); c.fill(); } }, true);
  const std = (o) => new MeshStandardMaterial({ roughness: .9, vertexColors: true, ...o });
  const M = { plaster: std({ map: plasterT, bumpMap: plasterT, bumpScale: 1.4 }), wood: std({ map: woodT, bumpMap: woodT, bumpScale: 1.2, roughness: .74 }), matt: std({ roughness: .88 }), brass: std({ metalness: .92, roughness: .3 }) };
  const pave = (w, h) => { const m = new MeshStandardMaterial({ map: paveT.clone(), bumpMap: paveT.clone(), bumpScale: 2.2, color: '#c9a98a', roughness: .82 }); m.map.repeat.set(w / 5, h / 5); m.bumpMap.repeat.set(w / 5, h / 5); return m; };

  /* ---- a small builder: gathers pieces per zone and material, then merges them into single meshes ---- */
  const bins = {}, tm = new Matrix4(), q0 = new Quaternion(), e0 = new Euler(), v0 = new Vector3(), s0 = new Vector3(), I = new Matrix4(), cc = new Color();
  const at = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => new Matrix4().compose(v0.set(x, y, z).clone(), q0.setFromEuler(e0.set(rx, ry, rz, 'YXZ')).clone(), s0.set(sx, sy, sz).clone());
  function put(z, mat, geo, m, col, base = I) {
    const g = geo.clone(), P = g.attributes.position, N = g.attributes.normal, n = P.count, uv = new Float32Array(n * 2), c = new Float32Array(n * 3); tm.multiplyMatrices(base, m); s0.setFromMatrixScale(tm); if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, L = [(b.max.x - b.min.x) * s0.x, (b.max.y - b.min.y) * s0.y, (b.max.z - b.min.z) * s0.z], S = [s0.x, s0.y, s0.z], off = rnd(tm.elements[12] * 3.1 + tm.elements[14] * 7.7 + tm.elements[13]) * 5;
    for (let i = 0; i < n; i++) { const p = [P.getX(i) * S[0], P.getY(i) * S[1], P.getZ(i) * S[2]], a = [Math.abs(N.getX(i)), Math.abs(N.getY(i)), Math.abs(N.getZ(i))], k = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2; let u = k === 0 ? 2 : 0, w = k === 1 ? 2 : 1; if (mat === 'wood' && L[w] > L[u]) [u, w] = [w, u]; uv[i * 2] = p[u] * (mat === 'wood' ? .5 : .28) + off; uv[i * 2 + 1] = p[w] * (mat === 'wood' ? 1.6 : .28) + off * .37; }
    g.setAttribute('uv', new BufferAttribute(uv, 2)); g.applyMatrix4(tm); cc.set(col || '#ffffff'); const Q = g.attributes.position;
    for (let i = 0; i < n; i++) { const k = mat === 'plaster' ? mix(.62, 1, clamp(Q.getY(i) / 1.1)) : 1; c[i * 3] = cc.r * k; c[i * 3 + 1] = cc.g * k; c[i * 3 + 2] = cc.b * k; } g.setAttribute('color', new BufferAttribute(c, 3));
    if (!g.index) { const ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new BufferAttribute(ix, 1)); } for (const k in g.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    (bins[z + mat] ||= { z, mat, list: [] }).list.push(g);
  }
  const flush = () => { for (const k in bins) { const { z, mat, list } = bins[k], o = new Mesh(mergeGeometries(list), M[mat]); o.castShadow = o.receiveShadow = true; zone[z].add(o); list.forEach((g) => g.dispose()); delete bins[k]; } };
  const mesh = (g, m, parent, cast = true, recv = true) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; parent.add(o); return o; };
  const plain = (color, o = {}) => new MeshStandardMaterial({ color, roughness: .8, ...o });

  /* ---- shapes ---- */
  const box = new BoxGeometry(1, 1, 1), cyl = new CylinderGeometry(1, 1, 1, 14), ball = new SphereGeometry(1, 18, 12), lathe = (p, n = 20) => new LatheGeometry(p.map((a) => new Vector2(...a)), n);
  const sack = lathe([[0, 0], [.24, .01], [.29, .10], [.30, .24], [.27, .38], [.30, .43], [.325, .45], [.30, .47], [.26, .44], [0, .43]]), heap = new ConeGeometry(.27, .26, 22, 4), jar = lathe([[0, 0], [.12, .01], [.2, .14], [.23, .3], [.19, .45], [.09, .54], [.085, .6], [.12, .64], [.1, .65], [0, .6]]), basket = lathe([[0, 0], [.2, .0], [.24, .06], [.28, .2], [.31, .3], [.29, .31], [.25, .2], [0, .16]]);
  /* a wall with pointed openings that reach the ground */
  function archWall(w, h, open, t = .34) {
    const s = new Shape(); s.moveTo(-w / 2, 0); open.forEach(({ x, w: ow, h: oh, y = 0 }) => { const l = x - ow / 2, r = x + ow / 2, sp = y + oh * .66, tp = y + oh; if (!y) { s.lineTo(l, 0); s.lineTo(l, sp); s.quadraticCurveTo(l + ow * .02, mix(sp, tp, .82), x, tp); s.quadraticCurveTo(r - ow * .02, mix(sp, tp, .82), r, sp); s.lineTo(r, 0); } }); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    return new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -t);
  }
  /* the coffee pot (dallah): body, beak, handle, lid */
  function potGeometry(hi) {
    const n = hi ? 34 : 14, body = lathe([[0, 0], [.105, 0], [.112, .012], [.098, .026], [.108, .04], [.134, .085], [.142, .125], [.132, .17], [.1, .215], [.07, .25], [.058, .278], [.062, .292], [.056, .3], [.064, .325], [.086, .358], [.094, .366], [.09, .374], [.072, .392], [.044, .414], [.02, .428], [.012, .44], [.02, .452], [.014, .468], [0, .474]].filter((_, i) => hi || i % 2 === 0 || i > 21), n);
    const horn = (pts, r0, r1, flat, k = hi ? 16 : 7, m = hi ? 12 : 6) => { const c = new CatmullRomCurve3(pts.map((p) => V3(...p))), g = new TubeGeometry(c, k, 1, m, false), P = g.attributes.position; for (let i = 0; i <= k; i++) { const o = c.getPointAt(i / k), r = mix(r0, r1, Math.pow(i / k, .8)); for (let j = 0; j <= m; j++) { const a = i * (m + 1) + j; P.setXYZ(a, o.x + (P.getX(a) - o.x) * r, o.y + (P.getY(a) - o.y) * r, o.z + (P.getZ(a) - o.z) * r * flat); } } g.computeVertexNormals(); return g; };
    const g = mergeGeometries([body, horn([[.05, .24, 0], [.11, .268, 0], [.165, .318, 0], [.196, .366, 0], [.224, .372, 0], [.238, .35, 0]], .05, .007, .62), horn([[-.075, .355, 0], [-.135, .365, 0], [-.182, .318, 0], [-.18, .24, 0], [-.15, .165, 0], [-.122, .15, 0]], .014, .011, 1)].map((x) => { for (const k in x.attributes) if (!['position', 'normal'].includes(k)) x.deleteAttribute(k); return x; })); g.computeBoundingBox(); return g;
  }
  const potHi = potGeometry(!lite), potLo = potGeometry(false);

  /* ---- signs: painted or chalked, always readable ---- */
  const signs = [], font = (px, w = 600) => `${w} ${px}px Handjet, "Readex Pro", sans-serif`;
  function sign(parent, x, y, z, ry, w, h, { bg = '#2b2523', edge = '#5c3a22', rx = 0, rope = false, k = 220, flat = false } = {}) {
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    const g = new Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, 0, 'YXZ'); parent.add(g); if (!flat) { const f = mesh(box, plain(edge), g); f.scale.set(w + .1, h + .1, .05); f.position.z = -.03; }
    if (rope) for (const s of [-1, 1]) { const r = mesh(cyl, plain('#8a6a44'), g, false); r.scale.set(.012, rope, .012); r.position.set(s * w * .36, h / 2 + rope / 2, -.03); }
    const m = mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ map: t, roughness: .85, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .35, side: flat ? DoubleSide : 0 }), g, flat, true); let key = null;
    const o = { g, m, draw(k2, f) { const kk = lang + k2; if (kk === key) return; key = kk; const x2 = c.getContext('2d'); x2.setTransform(1, 0, 0, 1, 0, 0); x2.fillStyle = bg; x2.fillRect(0, 0, c.width, c.height); x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.direction = lang === 'ar' ? 'rtl' : 'ltr'; f(x2, c.width, c.height, WORDS[lang]); t.needsUpdate = true; } }; signs.push(o); return o;
  }
  const line = (c, s, x, y, px, col, max = 1e9) => { c.font = font(px); const m = c.measureText(s).width; if (m > max) c.font = font(px * max / m); c.fillStyle = col; c.fillText(s, x, y); };
  const tally = (o, label, num, col = '#fff3d9') => o.draw(label + num, (c, w, h, t) => { line(c, t[label], w / 2, h * .24, h * .27, '#f4b83a', w * .9); line(c, String(num), w / 2, h * .66, h * .62, col, w * .9); });

  /* ---- shops ---- */
  const lampAt = [], SPICE = ['#d9a11f', '#a63a1c', '#6f8f3a', '#c9571d', '#7a4a24', '#e2c268', '#8f1f4a'], CLOTH = ['#9c1f56', '#e0a02a', '#1f6f70', '#f0e2c4', '#c4502a', '#3a3f9c', '#5f7a3c'], WALL = ['#d9a777', '#d2a06f', '#dfb184', '#cf9a6c'];
  function goods(z, base, type, seed, w) {
    const P = (m, g, a, c) => put(z, m, g, a, c, base), hw = w / 2 - .32;
    for (let r = 0; r < 3; r++) P('wood', box, at(0, .95 + r * .62, -1.45, w - .1, .045, .42), '#8a5a34');
    if (type === 0) for (let i = 0; i < 4; i++) { const x = mix(-hw, hw, i / 3), k = .92 + rnd(seed + i) * .2; P('matt', sack, at(x, .02, .34 + rnd(seed, i) * .1, k), '#cdb48a'); P('matt', heap, at(x, .02 + .55 * k, .34 + rnd(seed, i) * .1, k), SPICE[(seed + i * 2) % 7]); P('matt', sack, at(x + .1, .12, -.6, .95), '#c2a67a'); P('matt', heap, at(x + .1, .64, -.6, .95), SPICE[(seed + i + 3) % 7]); }
    if (type === 1) for (let i = 0; i < 9; i++) P('matt', cyl, at(mix(-hw, hw, i / 8), .72, -.3 - rnd(seed, i) * .2, .085, 1.35, .085, 0, -.12), CLOTH[(seed + i) % 7]);
    if (type === 2) for (let i = 0; i < 5; i++) P('matt', i % 2 ? jar : basket, at(mix(-hw, hw, i / 4), .02, .3 + rnd(seed, i) * .15, 1.0 + rnd(seed, i + 3) * .35), i % 2 ? '#b0623a' : '#c79a56');
    if (type === 3) { P('wood', box, at(0, .4, .12, w - .5, .8, .5), '#75482a'); for (let i = 0; i < 6; i++) P('brass', potLo, at(mix(-hw + .1, hw - .1, i / 5), .8, .12, .8 + rnd(seed, i) * .3, undefined, undefined, rnd(seed, i) * 6), '#c98a3a'); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = mix(-hw + .05, hw - .05, i / 5), y = .975 + r * .62, k = seed * 7 + r * 11 + i; if (rnd(k, 4) < .14) continue; if (type === 1 || (type === 0 && r === 2)) for (let j = 0; j < 3; j++) P('matt', box, at(x, y + .06 + j * .115, -1.44, .3, .105, .3, (rnd(k, j) - .5) * .12), CLOTH[(k + j) % 7]); else if (type === 3) P('brass', potLo, at(x, y, -1.44, .7 + rnd(k) * .3, undefined, undefined, rnd(k) * 6), i % 2 ? '#b9773a' : '#cfa352'); else P('matt', rnd(k, 5) > .5 ? jar : basket, at(x, y, -1.44, .52 + rnd(k) * .2), ['#b0623a', '#8f4a2c', '#c79a56', '#6d8a86'][k % 4]); }
  }
  function room(z, base, w, h = 3.1, d = 1.75, col = '#a87850') { const P = (a, c = col) => put(z, 'plaster', box, a, c, base); P(at(0, h / 2, -d, w + .3, h, .1), '#7d5638'); for (const q of [-1, 1]) P(at(q * (w / 2 + .1), h / 2, -d / 2 - .18, .1, h, d - .34)); P(at(0, h, -d / 2 - .18, w + .3, .1, d - .34)); P(at(0, .0, -d / 2 - .1, w + .2, .12, d), '#8a6446'); }
  const poles = (z, base, w, y) => { const n = Math.floor(w / .55); for (let i = 0; i <= n; i++) put(z, 'wood', cyl, at(-w / 2 + .2 + i * (w - .4) / n, y, .16, .055, .5, .055, 0, Math.PI / 2), '#6b4326', base); };

  /* shutters and awnings move, so they are instanced */
  const leafG = (() => { const p = [box.clone().scale(1, 1, .05).translate(.5, .5, 0)]; for (const y of [.14, .5, .86]) p.push(box.clone().scale(.94, .055, .085).translate(.5, y, 0)); for (const x of [.04, .5, .96]) p.push(box.clone().scale(.05, .98, .075).translate(x, .5, 0)); return mergeGeometries(p); })();
  const leaves = [], awn = [], stripe = (a, b) => canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } }, true);
  const awnG = (() => { const N = 16, p = [], uv = [], ix = []; for (let i = 0; i <= N; i++) { const x = i / N - .5; [[0, 0], [.5, .06], [1, 0], [1, -1]].forEach(([d, s], k) => { p.push(x, k === 3 ? -.42 - .10 * Math.abs(Math.sin(i / N * Math.PI * 8)) : -d * .36 - s, d); uv.push(i / N, k / 3); }); if (i < N) for (let k = 0; k < 3; k++) { const a = i * 4 + k; ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  const AWN = [['#9c1f56', '#fff0d2'], ['#e0a02a', '#fff0d2'], ['#1f6f70', '#f6e6c4'], ['#c4502a', '#fff0d2']];
  function shop(z, x, zz, ry, w, type, seed, wake, { oh = 2.75, awning = true, doors = true, lamp = true } = {}) { const b = at(x, 0, zz, 1, 1, 1, ry); room(z, b, w); if (type >= 0) goods(z, b, type, seed, w); if (doors) for (const s of [-1, 1]) leaves.push({ z, b, w: w / 2, h: oh * .8, s, wake, seed }); if (awning) awn.push({ z, b, w: w + .5, y: oh + .22, k: seed % 4, wake }); if (lamp) { const p = V3(.0, 3.0, 1.05).applyMatrix4(b); lampAt.push({ z, p, wake }); } }

  /* ==== lane A: the covered lane, before sunrise ==== */
  const HW = 2.6, BAY = 3.2, ASK = 7;
  for (const s of [-1, 1]) { const ry = s < 0 ? Math.PI / 2 : -Math.PI / 2; for (let i = 0; i < 12; i++) { const z = 8 - i * BAY, seed = i * 2 + (s > 0 ? 1 : 0), stall = s > 0 && i === ASK, ow = stall ? 2.7 : 2.3, b = at(s * HW, 0, z, 1, 1, 1, ry); put('A', 'plaster', archWall(BAY, 4.7, [{ x: 0, w: ow, h: 2.75 }]), I, WALL[seed % 4], b); poles('A', b, BAY, 4.15); shop('A', s * HW, z, ry, ow, stall ? -1 : [0, 1, 3, 2][(seed * 3 + i) % 4], seed, (i + .5) / 12, { doors: !stall, awning: !stall && i % 3 !== 1 }); } }
  { const f = mesh(new PlaneGeometry(5.6, 46).rotateX(-Math.PI / 2), pave(5.6, 46), zone.A, false); f.position.set(0, .005, -10); for (let i = 0; i < 62; i++) { const z = 9.6 - i * .64; put('A', 'wood', box, at(0, 4.78 + (rnd(i) - .5) * .04, z, 5.7, .07, rnd(i, 3) > .84 ? .2 : .44, (rnd(i, 2) - .5) * .02), '#7a4d2c'); if (i % 5 === 0) put('A', 'wood', cyl, at(0, 4.62, z, .085, 5.6, .085, 0, 0, Math.PI / 2), '#5d3a21'); } }
  /* the stall that already has ten pots */
  const STALL = [HW + .95, 8 - ASK * BAY]; { const b = at(HW, 0, STALL[1], 1, 1, 1, -Math.PI / 2); for (const y of [.77, 1.42]) put('A', 'wood', box, at(0, y, -.95, 2.6, .06, .5), '#9a6a40', b); put('A', 'wood', box, at(0, .37, -.95, 2.4, .74, .4), '#6b4326', b); }
  const slAsk = sign(zone.A, HW + .62, 2.27, STALL[1], -Math.PI / 2, 1.3, .52);
  /* crates, sacks and the cat's first seat in the lane */
  [[-1.75, 3.6, .3], [-1.9, 3.1, .9], [1.9, -1.4, .2], [-1.95, -8.4, .5], [1.8, -20.6, .1], [-1.8, -24.2, .6]].forEach(([x, z, r], i) => { put('A', 'wood', box, at(x, .25, z, .62, .5, .5, r), '#96683f'); if (i % 2) put('A', 'matt', basket, at(x, .5, z, .8), '#c79a56'); });

  /* ==== the gate: two bars, budget and approval ==== */
  const GZ = -30; put('A', 'plaster', archWall(5.7, 5.4, [{ x: 0, w: 3.5, h: 4.35 }], .6), at(0, 0, GZ), '#d9a777'); put('C', 'plaster', archWall(18.6, 6.4, [{ x: 0, w: 3.5, h: 4.35 }], .3), at(0, 0, GZ - .6, 1, 1, 1, Math.PI), '#dfb184');
  const gateW = plain('#3f46b4', { map: woodT, roughness: .62 }), gates = [-1, 1].map((s) => { const g = new Group(); g.position.set(s * 1.76, 0, GZ - .32); zone.A.add(g); const p = mesh(box, gateW, g); p.scale.set(1.74, 4.3, .1); p.position.set(-s * .87, 2.15, 0); for (const y of [.5, 1.35, 2.2, 3.05, 3.9]) { const b = mesh(box, gateW, g); b.scale.set(1.68, .1, .17); b.position.set(-s * .87, y, 0); for (let i = 0; i < 6; i++) { const n = mesh(ball, plain('#d9a146', { metalness: .8, roughness: .35 }), g, false); n.scale.setScalar(.034); n.position.set(-s * (.18 + i * .28), y, .1); } } for (const y of [1.32, 2.42]) { const k = mesh(box, plain('#2a2422', { metalness: .6, roughness: .5 }), g); k.scale.set(.12, .5, .34); k.position.set(-s * .46, y - .06, .2); } return { g, s }; });
  for (const s of [-1, 1]) put('A', 'plaster', box, at(s * 2.78, 2.7, GZ + .55, .36, 5.4, 1.4), '#d2a06f');
  const barM = plain('#ffffff', { map: woodT, color: '#a8743f' }), bars = [1.32, 2.42].map((y, i) => { const g = new Group(); g.position.set(0, y, GZ - .08); zone.A.add(g); const b = mesh(box, barM, g); b.scale.set(4.0, .34, .2); const t = sign(g, 0, 0, .115, 0, 2.2, .3, { bg: '#f4b83a', edge: '#5c3a22' }); return { g, t, y, i }; });
  const dot = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const crackM = new MeshBasicMaterial({ color: '#ffb070', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false, side: DoubleSide }), crack = mesh(new PlaneGeometry(1, 4.2), crackM, zone.A, false, false); crack.position.set(0, 2.1, GZ - .2);

  /* ==== the courtyard: goods arrive ==== */
  const CZ1 = -52; for (const s of [-1, 1]) { const b = at(s * 9.2, 0, (GZ - .9 + CZ1) / 2, 1, 1, 1, -s * Math.PI / 2); put('C', 'plaster', archWall(21.2, 5.6, []), I, s < 0 ? '#d2a06f' : '#dfb184', b); poles('C', b, 21, 4.9); if (s < 0) for (let i = 0; i < 5; i++) { const zz = GZ - 3.2 - i * 3.9; shop('C', -9.15, zz, Math.PI / 2, 2.3, [0, 2, 1, 3, 0][i], 40 + i, -1, { doors: false, lamp: i % 2 === 0 }); } }
  put('C', 'plaster', archWall(18.6, 6.0, [{ x: 0, w: 3.4, h: 3.9 }]), at(0, 0, CZ1), '#dfb184'); poles('C', at(0, 0, CZ1), 18, 5.2);
  { const f = mesh(new PlaneGeometry(18.6, 24.5).rotateX(-Math.PI / 2), pave(18.6, 24.5), zone.C, false); f.position.set(0, .0, -42.6); const f2 = mesh(new PlaneGeometry(4, 4).rotateX(-Math.PI / 2), pave(4, 4), zone.C, false); f2.position.set(0, .003, -53.6); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const b = at(s * (4 + i * 3.2), 0, CZ1); shop('C', s * (4 + i * 3.2), CZ1 + .02, 0, 2.2, (i + (s > 0 ? 2 : 0)) % 4, 50 + i * 2 + s, -1, { doors: false, lamp: false }); } }
  /* roofs behind the walls, so the town goes on */
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, r = 30 + rnd(i) * 26, x = 16 + Math.cos(a) * r * 1.6, z = -52 + Math.sin(a) * r, h = 5 + rnd(i, 2) * 5.5, w = 5 + rnd(i, 3) * 6; if (z > -34 && Math.abs(x) < 9 || (z > -57 && x > 8 && x < 62)) continue; put('C', 'plaster', box, at(x, h / 2, z, w, h, w * .8), WALL[i % 4]); put('C', 'plaster', box, at(x, h + .2, z, w + .2, .4, w * .8 + .2), WALL[(i + 1) % 4]); }
  const CART = [2.9, -44.0], TABLE = [2.35, -40.6], MAT = [3.35, -38.75];
  { const c = at(CART[0], 0, CART[1], 1, 1, 1, .12), P = (g, a, k = '#8f5f36') => put('C', 'wood', g, a, k, c); P(box, at(0, .82, 0, 2.9, .09, 1.55)); for (const s of [-1, 1]) { P(box, at(0, .96, s * .78, 2.9, .22, .05), '#a8743f'); P(box, at(s * 1.45, .96, 0, .05, .22, 1.55), '#a8743f'); P(box, at(-2.1, .84, s * .5, 1.5, .07, .07)); } put('C', 'matt', box, at(0, 1.03, .812, 2.4, .05, .012), '#4643cf', c);
    const T = at(TABLE[0], 0, TABLE[1]), Q = (a, k = '#9a6a40') => put('C', 'wood', box, a, k, T); Q(at(0, .78, 0, 3.5, .07, 1.25)); for (const x of [-1.5, 1.5]) for (const z of [-.45, .45]) Q(at(x, .39, z, .09, .78, .09), '#6b4326'); put('C', 'matt', box, at(MAT[0], .012, MAT[1], 1.25, .025, .95, -.15), '#9c1f56'); put('C', 'matt', box, at(MAT[0], .016, MAT[1], 1.05, .025, .75, -.15), '#e6d2a6'); put('C', 'wood', box, at(-3.1, .42, -50.9, 2.9, .08, .6), '#9a6a40'); for (const x of [-4.3, -1.9]) put('C', 'wood', box, at(x, .2, -50.9, .1, .4, .5), '#6b4326'); }
  const wheels = [-1, 1].map((s) => { const g = new Group(); g.position.set(CART[0] + .35, .56, CART[1] + s * .92); g.rotation.y = .12; zone.C.add(g); const rim = new CylinderGeometry(.56, .56, .08, 28, 1, true).rotateX(Math.PI / 2), w = plain('#6b4326', { side: DoubleSide }); mesh(rim, w, g); mesh(rim, w, g).scale.setScalar(.9); for (let i = 0; i < 5; i++) { const q = mesh(box, w, g); q.scale.set(1.1, .055, .05); q.rotation.z = i * Math.PI / 5; } return g; });
  const slIn = sign(zone.C, TABLE[0] + 2.65, 1.75, TABLE[1] - .3, -.22, 1.35, .7), slNo = sign(zone.C, MAT[0] + .9, .36, MAT[1] - .62, -.2, .95, .56, { rx: -.2 }); { put('C', 'wood', box, at(TABLE[0] + 2.15, .8, TABLE[1] - .45, .06, 1.6, .06), '#6b4326'); put('C', 'wood', box, at(TABLE[0] + 3.15, .8, TABLE[1] - .25, .06, 1.6, .06), '#6b4326'); }

  /* ---- three tally boards: ordered, received, billed ---- */
  const BX = 9.0, BZ = -46.4, boards = ['ordered', 'received', 'billed'].map((k, r) => { const y = 3.22 - r * 1.0; const g = new Group(); g.position.set(BX, y, BZ); g.rotation.y = -Math.PI / 2; zone.C.add(g); const b = mesh(box, plain('#8f5f36', { map: woodT }), g); b.scale.set(5.6, .84, .12); const s = sign(g, -1.98, 0, .075, 0, 1.42, .68, { bg: r === 2 ? '#9c1f56' : '#2b2523' }); return { k, y, g, s }; });
  const pegG = new CylinderGeometry(.055, .07, .2, 14).rotateX(Math.PI / 2).translate(0, 0, .1), pegs = new InstancedMesh(pegG, plain('#ffffff', { metalness: .75, roughness: .32 }), 96), holes = new InstancedMesh(new CylinderGeometry(.075, .075, .02, 14).rotateX(Math.PI / 2), plain('#24130f'), 96); pegs.frustumCulled = holes.frustumCulled = false; pegs.castShadow = true; zone.C.add(pegs, holes);
  const pegAt = (r, n) => { const c = n % 16, l = Math.floor(n / 16); return [BX - .065, 3.22 - r + .17 - l * .34, BZ - 1.02 + c * .238]; }, tmp = new Object3D();
  for (let r = 0; r < 3; r++) for (let n = 0; n < 32; n++) { const [x, y, z] = pegAt(r, n); tmp.position.set(x, y, z); tmp.rotation.set(0, -Math.PI / 2, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); holes.setMatrixAt(r * 32 + n, tmp.matrix); pegs.setColorAt(r * 32 + n, cc.set(r === 2 && n > 29 ? '#ff5a4a' : '#e7ae48')); }

  /* ==== the domed hall: one cost for every pot ==== */
  const HZ = -62, AP = 7.2, SIDE = 2 * AP * Math.tan(Math.PI / 8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a) * AP, z = HZ + Math.cos(a) * AP, open = i === 0 || i === 2; put('D', 'plaster', archWall(SIDE + .1, 5.0, [{ x: 0, w: 3.0, h: 3.8 }]), at(x, 0, z, 1, 1, 1, a + Math.PI), '#d9a777'); if (!open) { const b = at(x, 0, z, 1, 1, 1, a + Math.PI); put('D', 'plaster', box, at(0, 2, -.75, 3.4, 4.2, .1), '#a87850', b); if (i !== 4) goods('D', at(x, 0, z, 1, 1, .5, a + Math.PI), [0, 3, 1, 2][i % 4], 70 + i, 2.6); } }
  for (const s of [-1, 1]) put('C', 'plaster', box, at(s * 1.9, 2.4, -53.6, .3, 4.8, 3), '#cf9a6c'); put('C', 'plaster', box, at(0, 4.3, -53.6, 4, .3, 3), '#cf9a6c');
  { const f = mesh(new PlaneGeometry(17, 17).rotateX(-Math.PI / 2), pave(17, 17), zone.D, false); f.position.set(0, .002, HZ);
    const T = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#000'; for (let r = 0; r < 6; r++) { const n = 16; for (let i = 0; i < n; i++) { const x = (i + (r % 2) * .5) / n * w, y = 40 + r * 66, R = 11 + r * 1.2, sx = 1 / Math.max(.32, Math.sin((y / h) * Math.PI / 2)); for (const ox of [0, w]) { c.save(); c.translate(x - ox, y); c.scale(sx, 1); c.beginPath(); for (let k = 0; k < 16; k++) { const q = k / 16 * 6.283, rr = k % 2 ? R * .52 : R; c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); } c.fill(); c.restore(); } } } });
    const D = new MeshStandardMaterial({ color: '#c79568', alphaMap: T, alphaTest: .5, side: DoubleSide, roughness: .95 }), d = mesh(new SphereGeometry(8.0, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), D, zone.D); d.position.set(0, 4.8, HZ); d.scale.y = .72; put('D', 'plaster', new CylinderGeometry(7.95, 7.95, .3, 40, 1, true), at(0, 4.85, HZ), '#dfb184'); }
  const plinthG = lathe([[0, 0], [.2, 0], [.2, .04], [.165, .07], [.15, .5], [.165, .93], [.2, .96], [.2, 1], [0, 1]], 18), plinths = new InstancedMesh(plinthG, plain('#ffffff', { map: woodT, roughness: .7 }), 40); plinths.castShadow = plinths.receiveShadow = true; plinths.frustumCulled = false; zone.D.add(plinths);
  const PX = (j) => (j % 10 - 4.5) * .57, PZ = (j) => HZ + 1.55 - Math.floor(j / 10) * .74; for (let j = 0; j < 40; j++) plinths.setColorAt(j, cc.set(j < 10 ? '#8f1f4a' : '#c9893f'));
  const cordM = plain('#4643cf', { roughness: .6, emissive: '#4643cf', emissiveIntensity: .35 }), cord = new Group(); zone.D.add(cord); { const X = 3.0, Z0 = HZ + 2.05, Z1 = HZ - 1.15; for (const [a, b] of [[[-X, Z0], [X, Z0]], [[X, Z0], [X, Z1]], [[X, Z1], [-X, Z1]], [[-X, Z1], [-X, Z0]]]) { const c = mesh(cyl, cordM, cord, false), l = Math.hypot(b[0] - a[0], b[1] - a[1]); c.scale.set(.026, l, .026); c.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); c.rotation.set(Math.PI / 2, 0, Math.atan2(a[0] - b[0], b[1] - a[1]), 'YXZ'); if (Math.abs(a[1] - b[1]) < .01) c.rotation.set(0, 0, Math.PI / 2); } for (const x of [-X, X]) for (const z of [Z0, Z1]) put('D', 'wood', cyl, at(x, 1.05, z, .05, 2.1, .05), '#6b4326'); }
  const slCost = sign(zone.D, 0, 3.12, HZ - 1.9, 0, 3.7, 1.0, { rope: 3.2 });
  /* light falling from the holes in the dome */
  const shaftM = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { uK: { value: 0 } }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float uK;varying float h;varying vec3 n,v;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(vec3(1.,.82,.55)*uK*e*smoothstep(0.,.25,h)*(.25+.75*h),1.);}' });
  const shafts = new InstancedMesh(new CylinderGeometry(.085, .15, 1, 10, 1, true).translate(0, -.5, 0), shaftM, 15); shafts.frustumCulled = false; zone.D.add(shafts);

  /* ==== the store yard and the shopfront ==== */
  const EZ = -70, MAIN = 22, SEC = 28.6, SHOP = 46; { const L = 9, R = 64, mid = (L + R) / 2, small = [13.4, 34.2, 37.6, 41.0, 51.2, 54.6, 58], open = [...small.map((x) => ({ x: x - mid, w: 2.3, h: 2.75 })), { x: MAIN - mid, w: 5.3, h: 3.55 }, { x: SEC - mid, w: 2.7, h: 3.55 }, { x: SHOP - mid, w: 4.4, h: 3.1 }].sort((a, b) => a.x - b.x);
    put('E', 'plaster', archWall(R - L, 6.0, open), at(mid, 0, EZ), '#dfb184'); poles('E', at(mid, 0, EZ), R - L, 5.35); put('E', 'plaster', archWall(22, 6.0, [{ x: 0, w: 3.4, h: 3.9 }]), at(9, 0, HZ, 1, 1, 1, Math.PI / 2), '#cf9a6c'); small.forEach((x, i) => shop('E', x, EZ + .02, 0, 2.3, [2, 0, 1, 3, 0, 2, 1][i], 80 + i, -1, { doors: false, lamp: i % 2 === 1 })); room('E', at(MAIN, 0, EZ), 5.3, 3.6, 1.7); room('E', at(SEC, 0, EZ), 2.7, 3.6, 1.7);
    const f = mesh(new PlaneGeometry(58, 26).rotateX(-Math.PI / 2), pave(58, 26), zone.E, false); f.position.set(37, .004, -58.5); room('E', at(SHOP, 0, EZ), 4.4, 3.2, 1.75); goods('E', at(SHOP, 0, EZ), 3, 91, 4.4); awn.push({ z: 'E', b: at(SHOP, 0, EZ), w: 5.2, y: 3.3, k: 0, wake: -1 });
    [[-2.9, 0], [-3.5, 1], [2.9, 0], [3.5, 1]].forEach(([x, k], i) => { put('E', 'matt', sack, at(SHOP + x, 0, EZ + .5 + k * .35, 1.25), '#cdb48a'); put('E', 'matt', heap, at(SHOP + x, .69, EZ + .5 + k * .35, 1.25), SPICE[i]); }); [[MAIN - 3.2, .5], [31.6, .6], [36, .9], [49.8, 1.2], [16.6, .7]].forEach(([x, z], i) => { put('E', 'wood', box, at(x, .28, EZ + z, .7, .56, .56, i * .4), '#96683f'); put('E', 'matt', i % 2 ? basket : jar, at(x, .56, EZ + z, .9), i % 2 ? '#c79a56' : '#b0623a'); }); }
  /* shade cloths across the yard */
  const sailG = (() => { const g = new PlaneGeometry(1, 1, 10, 8).rotateX(Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, -.55 * (1 - Math.pow(P.getZ(i) * 2, 2)) + .12 * Math.sin(P.getX(i) * 9)); g.computeVertexNormals(); return g; })(); [[12, 0], [17, 3], [34.5, 1], [39.5, 2], [51.8, 1], [57, 0]].forEach(([x, c], i) => { const o = mesh(sailG, plain(['#9c1f56', '#e0a02a', '#1f6f70', '#fff0d2'][c], { side: DoubleSide }), zone.E); o.position.set(x, 6.4 + (i % 2) * .4, EZ + 3.4); o.scale.set(3.4, 1, 7.4); });
  const CW = .47, RH = .69, shelfX = (c) => MAIN + (c - 4.5) * CW, shelfY = (r) => 2.62 - r * RH, SZ = EZ - .55;
  for (let r = 0; r < 4; r++) { put('E', 'wood', box, at(MAIN, shelfY(r) - .03, SZ, 4.95, .06, .56), '#9a6a40'); put('E', 'wood', box, at(SEC, shelfY(r) - .03, SZ, 2.2, .06, .56), '#9a6a40'); } for (const x of [MAIN - 2.48, MAIN + 2.48, SEC - 1.1, SEC + 1.1]) put('E', 'wood', box, at(x, 1.55, SZ, .07, 3.1, .56), '#6b4326');
  const slMain = sign(zone.E, MAIN, 4.22, EZ + .1, 0, 2.7, .98), slSec = sign(zone.E, SEC, 4.22, EZ + .1, 0, 2.5, .98), tags = [[MAIN - 1.9, 'A-01'], [SEC - .72, 'B-07']].map(([x, s]) => { const t = sign(zone.E, x, shelfY(0) - .12, SZ + .33, 0, .62, .25, { bg: '#f4b83a', k: 320 }); return { t, s }; });
  const rope = mesh(cyl, plain('#8a6a44'), zone.E, false); rope.scale.set(.018, SEC - MAIN + 1, .018); rope.rotation.z = Math.PI / 2; rope.position.set((MAIN + SEC) / 2, 3.42, EZ + 1.0); const trays = [0, 1, 2].map(() => { const g = new Group(); zone.E.add(g); const t = mesh(cyl, plain('#c79a56'), g); t.scale.set(.44, .05, .44); for (let i = 0; i < 3; i++) { const l = mesh(cyl, plain('#6b4326'), g, false); l.scale.set(.008, 1.0, .008); l.position.set(Math.cos(i * 2.09) * .2, .5, Math.sin(i * 2.09) * .2); l.rotation.set(Math.sin(i * 2.09) * -.42, 0, Math.cos(i * 2.09) * .42); } return g; });
  /* the sale: a crate with a blue ribbon, and the invoice that sets it off */
  const CR = [24.75, EZ + 2.0]; { const b = at(CR[0], 0, CR[1], 1, 1, 1, -.1), P = (a, c = '#a8743f') => put('E', 'wood', box, a, c, b); P(at(0, .36, 0, 1.5, .72, 1.0), '#6b4326'); P(at(0, .77, 0, 1.3, .05, .86)); for (const s of [-1, 1]) { P(at(0, .94, s * .42, 1.3, .3, .04)); P(at(s * .64, .94, 0, .04, .3, .86)); } put('E', 'matt', box, at(0, .94, .445, 1.31, .07, .01), '#4643cf', b); put('E', 'matt', box, at(.3, .94, .447, .07, .3, .01), '#4643cf', b); }
  const slBooks = sign(zone.E, MAIN - 3.3, 2.5, EZ + .1, 0, 1.12, .92), inv = sign(zone.E, 0, 0, 0, 0, .95, 1.25, { bg: '#fff8e8', flat: true, k: 300 }); { const P = inv.m.geometry = new PlaneGeometry(.95, 1.25, 8, 10); const p = P.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .09 * Math.sin(p.getY(i) * 3.4) + .05 * Math.cos(p.getX(i) * 4)); P.computeVertexNormals(); }
  /* the visitor's own shop sign */
  const NC = document.createElement('canvas'); NC.width = 2048; NC.height = 320; const nameT = new CanvasTexture(NC); nameT.colorSpace = SRGBColorSpace; nameT.anisotropy = 8; const nameG = new Group(); nameG.position.set(SHOP, 4.38, EZ + .3); nameG.rotation.x = .06; zone.E.add(nameG); { const b = mesh(box, plain('#5c3a22', { map: woodT }), nameG); b.scale.set(6.7, 1.2, .1); b.position.z = -.06; mesh(new PlaneGeometry(6.4, 1.0), new MeshStandardMaterial({ map: nameT, roughness: .7, emissive: '#fff', emissiveMap: nameT, emissiveIntensity: .25 }), nameG, false); }
  function writeName(s) {
    const n = (s || 'your-company').slice(0, 30), c = NC.getContext('2d'), w = NC.width, h = NC.height; c.fillStyle = '#7c1645'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4b83a'; c.lineWidth = 7; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 2; c.strokeRect(34, 34, w - 68, h - 68); for (const x of [92, w - 92]) { c.save(); c.translate(x, h / 2); c.fillStyle = '#f4b83a'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(0, -24, 8, 20, 0, 0, 7); c.fill(); } c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 250; c.font = font(f, 700); const m = c.measureText(n).width; if (m > w * .82) f *= w * .82 / m; c.font = font(f, 700); c.fillStyle = '#3c0a22'; c.fillText(n, w / 2 + 7, h / 2 + 17); c.fillStyle = '#ffe9bd'; c.fillText(n, w / 2, h / 2 + 10); nameT.needsUpdate = true;
  }
  lampAt.push({ z: 'E', p: V3(MAIN - 4.9, 3.2, EZ + .7), wake: -1 }, { z: 'E', p: V3(25.4, 3.3, EZ + .7), wake: -1 }, { z: 'E', p: V3(SHOP - 2.9, 3.1, EZ + .9), wake: -1 }, { z: 'E', p: V3(SHOP + 2.9, 3.1, EZ + .9), wake: -1 }, { z: 'A', p: V3(-1.95, 3.3, GZ + 2.7), wake: .97 }, { z: 'A', p: V3(1.95, 3.3, GZ + 2.7), wake: .99 }, ...[0, 1, 2, 3].map((i) => ({ z: 'D', p: V3(i % 2 ? 4.4 : -4.4, 3.2, HZ + (i < 2 ? -3.6 : 3.4)), wake: -1 })));
  flush();

  /* ---- shutters, awnings and lamps ---- */
  const per = (list) => { const o = {}; list.forEach((q) => { (o[q.z + (q.k ?? '')] ||= []).push(q); }); return Object.values(o); };
  const leafM = plain('#ffffff', { map: woodT, roughness: .68 }), LEAF = ['#4146ae', '#7a4a2a', '#2f6f6c', '#8a5a34'], leafSets = per(leaves).map((l) => { const m = new InstancedMesh(leafG, leafM, l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; l.forEach((q, i) => m.setColorAt(i, cc.set(LEAF[q.seed % 4]))); zone[l[0].z].add(m); return { l, m }; });
  const awnMs = AWN.map(([a, b]) => new MeshStandardMaterial({ map: stripe(a, b), side: DoubleSide, roughness: .9, emissive: '#ffffff', emissiveIntensity: .10 })), awnSets = per(awn).map((l) => { const m = new InstancedMesh(awnG, awnMs[l[0].k], l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.material.emissiveMap = m.material.map; zone[l[0].z].add(m); return { l, m }; });
  const lampG = lathe([[0, .34], [.02, .33], [.03, .26], [.11, .2], [.13, .17], [.1, .15], [.145, .02], [.1, -.13], [.06, -.17], [.02, -.24], [0, -.25]], 8), glassG = lathe([[0, .15], [.092, .145], [.135, .02], [.09, -.125], [0, -.13]], 8), hangG = new CylinderGeometry(.008, .008, 1, 5).translate(0, .5, 0);
  const cage = new InstancedMesh(lampG, plain('#b98236', { metalness: .85, roughness: .38, wireframe: false }), lampAt.length), glass = new InstancedMesh(glassG.scale(1.09, 1.0, 1.09), new MeshBasicMaterial({ color: '#fff' }), lampAt.length), hang = new InstancedMesh(hangG, plain('#3a2a20'), lampAt.length); [cage, glass, hang].forEach((m) => { m.frustumCulled = false; world.add(m); }); lampAt.forEach((l, i) => { tmp.position.copy(l.p); tmp.rotation.set(0, rnd(i) * 3, 0); tmp.scale.setScalar(1.15); tmp.updateMatrix(); cage.setMatrixAt(i, tmp.matrix); glass.setMatrixAt(i, tmp.matrix); tmp.position.y += .36; tmp.scale.set(1, 1.2, 1); tmp.updateMatrix(); hang.setMatrixAt(i, tmp.matrix); glass.setColorAt(i, cc.set('#201510')); });
  const glowG = new BufferGeometry(), glowC = new Float32Array(lampAt.length * 3); glowG.setAttribute('position', new BufferAttribute(new Float32Array(lampAt.flatMap((l) => l.p.toArray())), 3)); glowG.setAttribute('color', new BufferAttribute(glowC, 3)); const glow = new Points(glowG, new PointsMaterial({ size: 2.1, map: dot, vertexColors: true, transparent: true, opacity: .5, depthWrite: false, blending: AdditiveBlending, fog: false })); glow.frustumCulled = false; world.add(glow);
  const moteG = new BufferGeometry(), moteN = lite ? 220 : 520; moteG.setAttribute('position', new BufferAttribute(new Float32Array(Array.from({ length: moteN }, (_, i) => i < moteN * .4 ? [(rnd(i) - .5) * 5, .3 + rnd(i, 2) * 4, 8 - rnd(i, 3) * 38] : i < moteN * .7 ? [(rnd(i) - .5) * 14, .3 + rnd(i, 2) * 5, -31 - rnd(i, 3) * 37] : [10 + rnd(i) * 46, .3 + rnd(i, 2) * 4.5, -69 + rnd(i, 3) * 11]).flat()), 3)); const motes = new Points(moteG, new PointsMaterial({ size: .035, map: dot, color: '#ffdca0', transparent: true, opacity: .5, depthWrite: false, blending: AdditiveBlending })); motes.frustumCulled = false; world.add(motes);

  /* ---- sky ---- */
  const skyU = { uTop: { value: new Color() }, uLow: { value: new Color() }, uSun: { value: new Color() }, uDir: { value: V3(0, 1, 0) }, uStar: { value: 1 }, uTime: time };
  const dome = new Mesh(new SphereGeometry(200, 32, 20), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uTop,uLow,uSun,uDir;uniform float uStar,uTime;varying vec3 d;float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}
    void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(uLow,uTop,pow(smoothstep(.0,.75,h),.95));float s=max(0.,dot(n,uDir));c+=uSun*(pow(s,8.)*.22+pow(s,90.)*.6)*(1.-uStar);
    vec2 g=vec2(atan(n.x,-n.z)*40.,asin(clamp(n.y,-1.,1.))*40.),id=floor(g);float r=ha(id);vec2 q=fract(g)-.5;c+=vec3(.8,.88,1.)*uStar*step(.86,r)*smoothstep(.1,.0,length(q))*(.6+.4*sin(uTime*(1.+r)+r*90.))*(r-.8)*6.;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  /* ---- something for the brass to reflect ---- */
  { const s = new Scene(), b = (c, k, x, y, z, w, h, d) => { const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); }; s.background = new Color('#2a170f'); b('#ffcf8f', 9, 0, 9, 2, 7, .5, 5); b('#ffb060', 7, -9, 3, 3, .5, 5, 3); b('#ffe2b8', 6, 9, 4, 5, .5, 7, 2); b('#7c4a2a', 1, 0, -6, 0, 30, .5, 30); b('#5f79c8', 2.4, 0, 4, -10, 14, 4, .5); b('#ffd9a0', 5, 3, 3, 10, 2, 5, .5); const pm = new PMREMGenerator(renderer), env = pm.fromScene(s, .03).texture; pm.dispose(); M.brass.envMap = pegs.material.envMap = cage.material.envMap = env; var brassEnv = env; }

  /* ==== the pots: one set, carried through the whole story ====
     0-9 were already in the store, 10-39 are the good ones from the order, 40-41 arrive dented. */
  const FALL = 13, SOLD = [20, 21, 22, 23, 24, 25], potM = new MeshStandardMaterial({ metalness: .95, roughness: .26, envMap: brassEnv, envMapIntensity: 1 }), pots = new InstancedMesh(potHi, potM, 42); pots.castShadow = pots.receiveShadow = true; pots.frustumCulled = false; world.add(pots); for (let i = 0; i < 42; i++) pots.setColorAt(i, cc.set(i < 10 ? '#c4824a' : '#eab54e'));
  const costOf = (j, lev) => lev <= 1 ? mix(j < 10 ? COST.old : COST.fresh, COST.avg, ease(lev)) : mix(COST.avg, COST.landed, ease(lev - 1)), PH = (j, lev) => costOf(j, lev) * .0185;
  let levNow = 0; const cartQ = Math.cos(.12), cartS = Math.sin(.12);
  const cartP = (n) => { const x = (n % 8 - 3.5) * .335, z = (Math.floor(n / 8) - 1.5) * .35; return [CART[0] + x * cartQ + z * cartS, .865, CART[1] - x * cartS + z * cartQ, .98]; };
  const mainP = (i) => [shelfX(i % 10), shelfY(Math.floor(i / 10)), SZ, 1], secP = (i) => [SEC + (i % 10 - 8) * .62, shelfY(Math.floor(i / 10)), SZ, 1];
  const matP = (i) => [MAT[0] + (i - 40.5) * .52, .145, MAT[1] + .1, 1.08];
  const LAY = [
    (i) => i < 10 ? [STALL[0], i < 5 ? 1.45 : .80, STALL[1] + (i % 5 - 2) * .46, 1.12] : cartP(i - 10),
    (i) => i < 10 ? [-3.1 + (i % 5 - 2) * .5, .46, -50.9 + (i < 5 ? -.13 : .16), 1] : i < 40 ? [TABLE[0] + ((i - 10) % 10 - 4.5) * .335, .815, TABLE[1] + (Math.floor((i - 10) / 10) - 1) * .38, 1.08] : matP(i),
    (i) => i < 40 ? [PX(i), PH(i, levNow), PZ(i), 1.0] : matP(i),
    (i) => i < 40 ? mainP(i) : matP(i),
    (i) => i < 40 ? (i % 10 > 6 ? secP(i) : mainP(i)) : matP(i),
    (i) => i === FALL ? [shelfX(3) + .1, .14, EZ + .75, 1] : LAY[4](i),
    (i) => { const k = SOLD.indexOf(i); return k < 0 ? LAY[5](i) : [CR[0] + (k % 3 - 1) * .36, .8, CR[1] + (k < 3 ? -.17 : .19), .98]; },
  ];
  const ORD = [(i) => i < 10 ? 0 : (41 - i) / 31, (i) => i < 10 ? rnd(i) * .5 : (i - 10) / 30, (i) => (i % 10) / 10 * .7 + Math.floor(i / 10) * .1, (i) => ((i % 10 - 7) * 4 + Math.floor(i / 10)) / 12, () => 0, (i) => SOLD.indexOf(i) / 6], ARC = [.75, .5, .3, 0, 0, .9], VIA = [null, [0, 2.3, -52.6], [9, 2.4, HZ - .4], null, null, null], SPREAD = [.75, .55, .5, .72, 0, .55], OLDHUE = new Color('#c4824a');
  const spin = (i) => (rnd(i, 9) - .5) * .5, P0 = [], P1 = [];
  function potPose(go) {
    const k = Math.min(5, Math.floor(go)), u = go - k;
    for (let i = 0; i < 42; i++) {
      const a = LAY[k](i), b = LAY[k + 1](i), o = ORD[k](i), sp = SPREAD[k], t0 = clamp((u - Math.max(0, o) * sp) / (1 - sp)), t = ease(t0), same = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < .001; let x, y, z, rx = 0, rz = 0, ry = spin(i), s = mix(a[3], b[3], t), sy = 1, sz = 1;
      if (same) [x, y, z] = a;
      else if (k === 3) { const ra = .16, rb = .84, X = EZ + 1.0, Y = 2.42, n = i % 10 - 7, g = Math.floor(i / 10), ox = (g % 2 - .5) * .34, oz = (g > 1 ? .5 : -.5) * .34; if (t0 < ra) { const q = ease(t0 / ra), xx = MAIN + 1.6; x = mix(a[0], xx + ox, q); y = mix(a[1], Y, q) + Math.sin(q * Math.PI) * .2; z = mix(a[2], X + oz, q); } else if (t0 > rb) { const q = ease((t0 - rb) / (1 - rb)), xx = SEC - .4; x = mix(xx + ox, b[0], q); y = mix(Y, b[1], q) + Math.sin(q * Math.PI) * .2; z = mix(X + oz, b[2], q); } else { x = mix(MAIN + 1.6, SEC - .4, ease((t0 - ra) / (rb - ra))) + ox; y = Y; z = X + oz; } }
      else if (k === 4) { const p = clamp(u / .42), q = clamp((u - .42) / .5), f = q * q; x = a[0] + .1 * f; z = mix(a[2], a[2] + .5, ease(p)) + (b[2] - a[2] - .5) * q; y = mix(a[1], b[1], f) + (q > .0 && q < 1 ? 0 : 0); rx = ease(p) * .35 * (1 - q); rz = -q * 1.5; if (q >= 1) y = b[1] + Math.abs(Math.sin((u - .92) / .08 * Math.PI)) * .12 * (1 - (u - .92) / .08); }
      else if (VIA[k]) { const v = VIA[k], j = [(rnd(i, 3) - .5) * 1.7, (rnd(i, 4) - .5) * 1.2, 0], c = [0, 1, 2].map((n) => 2 * (v[n] + j[n]) - (a[n] + b[n]) / 2), m = (n) => (1 - t) * (1 - t) * a[n] + 2 * t * (1 - t) * c[n] + t * t * b[n]; x = m(0); y = m(1); z = m(2); const w = Math.sin(t * Math.PI); rz = Math.sin(t * 6.283 + i) * .35 * w; ry += t * 6.283; rx = w * .3 * Math.sin(i); }
      else { x = mix(a[0], b[0], t); z = mix(a[2], b[2], t); y = mix(a[1], b[1], t) + Math.sin(t * Math.PI) * ARC[k]; rz = Math.sin(t * Math.PI) * .25; ry += t * 6.283; }
      if (i === FALL && go >= 5) { rz = -1.5; y = .14; }
      if (i > 39) { const d = go >= 1 ? 1 : t; sy = 1 - .16 * 1; sz = .78; rz += (i === 40 ? 1.56 : -1.56) * d; ry += (i - 40.5) * .8; }
      tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz, 'YXZ'); tmp.scale.set(s, s * sy, s * sz); tmp.updateMatrix(); pots.setMatrixAt(i, tmp.matrix);
    }
    pots.instanceMatrix.needsUpdate = true;
  }

  /* ---- the cat ---- */
  const cat = new Group(), fur = plain('#cf7a2c', { roughness: .95 }), cream = plain('#fbe6c4', { roughness: .95 }), dark = plain('#2a1710'), eye = plain('#9fd06a', { emissive: '#6fa03a', emissiveIntensity: .5, roughness: .2 }); world.add(cat);
  const cb = mesh(lathe([[0, 0], [.13, .005], [.155, .06], [.15, .13], [.118, .22], [.085, .29], [.06, .33], [0, .35]], 24), fur, cat); cb.scale.set(.92, 1, 1.12); const chest = mesh(ball, cream, cat); chest.scale.set(.07, .12, .06); chest.position.set(0, .19, .088); for (const s of [-1, 1]) { const l = mesh(cyl, fur, cat); l.scale.set(.028, .2, .03); l.position.set(s * .05, .1, .125); const p = mesh(ball, cream, cat); p.scale.set(.036, .024, .05); p.position.set(s * .05, .022, .145); const h = mesh(ball, fur, cat); h.scale.set(.06, .075, .1); h.position.set(s * .11, .07, .02); }
  const head = new Group(); head.position.set(0, .375, .045); cat.add(head); const hd = mesh(ball, fur, head); hd.scale.set(.098, .083, .088); for (const s of [-1, 1]) { const e = mesh(new ConeGeometry(.036, .078, 4), fur, head); e.position.set(s * .058, .083, -.005); e.rotation.z = -s * .28; const ei = mesh(new ConeGeometry(.02, .05, 4), cream, head, false); ei.position.set(s * .056, .08, .012); ei.rotation.z = -s * .28; const y = mesh(ball, eye, head, false); y.scale.set(.017, .019, .01); y.position.set(s * .038, .012, .079); const pu = mesh(ball, dark, head, false); pu.scale.set(.006, .016, .006); pu.position.set(s * .038, .012, .087); const ck = mesh(ball, cream, head, false); ck.scale.set(.026, .02, .024); ck.position.set(s * .018, -.026, .078); } { const n = mesh(ball, plain('#b5485a'), head, false); n.scale.set(.011, .008, .008); n.position.set(0, -.008, .096); for (let i = 0; i < 3; i++) { const st = mesh(box, dark, head, false); st.scale.set(.01, .035, .012); st.position.set((i - 1) * .026, .073, .036); st.rotation.x = -.6; } }
  const tail = new Group(); tail.position.set(.1, .035, -.09); cat.add(tail); mesh(new TubeGeometry(new CatmullRomCurve3([V3(0, 0, 0), V3(.12, 0, .03), V3(.2, .01, .13), V3(.19, .05, .23), V3(.13, .1, .27)]), 18, .024, 8), fur, tail);
  const CATS = [[-1.88, .52, 3.62, .7, 1.25], [1.75, .52, -20.6, -.7, 1.2], [1.35, 0, -38.9, .35, 1.35], [2.55, 0, -59.2, -.3, 1.35]];

  /* ---- pigeons in the courtyard ---- */
  const BN = 22, birdB = new InstancedMesh(ball, plain('#7f8796'), BN), wingG = (() => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, .09, 0, 0, -.09, .3, 0, -.07, 0, 0, .09, .3, 0, -.07, .22, 0, .05]), 3)); g.computeVertexNormals(); return g; })(), birdW = new InstancedMesh(wingG, plain('#c9ccd4', { side: DoubleSide }), BN * 2); birdB.frustumCulled = birdW.frustumCulled = false; birdB.castShadow = birdW.castShadow = true; zone.C.add(birdB, birdW);
  function flock(p) {
    const T = time.value; for (let i = 0; i < BN; i++) { const t = clamp(p * 1.5 - rnd(i) * .5), e = t * t, a = rnd(i, 2) * 6.283, gx = -2.4 + (rnd(i, 3) - .5) * 5.5, gz = -36.5 - rnd(i, 4) * 6; const x = gx + (Math.cos(a) * 3 + 2) * t + Math.sin(t * 5 + i) * .8 * t, y = .1 + e * (8 + rnd(i, 5) * 5), z = gz - t * (7 + rnd(i, 6) * 6), head2 = mix(a, Math.PI + .3 * Math.sin(i), Math.min(1, t * 4)), fl = t > .001 && t < 1 ? Math.sin(T * 26 + i * 2) * .9 : 0, on = t < 1 ? 1 : 0;
      tmp.position.set(x, y + (t ? 0 : Math.abs(Math.sin(T * 1.5 + i)) * .01), z); tmp.rotation.set(t ? -.2 : 0, head2, 0, 'YXZ'); tmp.scale.set(.07 * on, .065 * on, .15 * on); tmp.updateMatrix(); birdB.setMatrixAt(i, tmp.matrix); for (const s of [0, 1]) { tmp.rotation.set(0, head2, 0, 'YXZ'); tmp.scale.set((s ? -1 : 1) * on * (t ? 1 : .28), on, on); tmp.rotateZ((s ? -1 : 1) * fl); tmp.updateMatrix(); birdW.setMatrixAt(i * 2 + s, tmp.matrix); } }
    birdB.instanceMatrix.needsUpdate = birdW.instanceMatrix.needsUpdate = true;
  }

  /* ---- track ---- */
  let keys = [], curves = {}, scroll = 0, goal = 0, portrait = false, quality = 1, now = null, shw = 0;
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6) * quality); renderer.setSize(w, h, false); cam.aspect = w / h; return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; let prev = {};
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null);
    keys.forEach((k) => { for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; }); const xs = keys.map((k) => k.y); for (const ch in CHANNELS) curves[ch] = track(xs, keys.map((k) => k[ch]));
  }
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = V3(), ray = V3(), LIT = new Color('#ffab4e'), OFF = new Color('#1c130f'), DN = new Color('#e9c79a'); let wakeKey = '', lampKey = '';
  function pose(s, dt) {
    const W0 = canvas.clientWidth || innerWidth, H0 = canvas.clientHeight || innerHeight, T = time.value; world.scale.x = dir;
    cam.position.set(s.px * dir + mouse.x * s.sway, s.py - mouse.y * s.sway * .4, s.pz); look.set(s.lx * dir + mouse.x * s.sway * .2, s.ly, s.lz); cam.lookAt(look);
    const sq = portrait ? 1 : Math.max(1, 1.62 / cam.aspect); cam.fov = sq > 1 ? Math.atan(Math.tan(s.fov * Math.PI / 360) * sq) * 360 / Math.PI : s.fov; cam.setViewOffset(W0, H0, -s.sh * W0 * dir, -s.sv * H0, W0, H0); cam.updateMatrixWorld();
    zone.A.visible = s.pz > -39; zone.C.visible = s.pz < -26 || s.gate > 0; zone.D.visible = s.pz < -23 && s.px < 20; zone.E.visible = s.pz < -47 && s.px > -.5;
    /* light */
    let i = 0; while (i < DAY.length - 2 && s.day > DAY[i + 1].t) i++; const a = DAY[i], b = DAY[i + 1], t = clamp((s.day - a.t) / (b.t - a.t)), el = s.el * Math.PI / 180, az = s.az * Math.PI / 180;
    skyU.uTop.value.copy(a.a).lerp(b.a, t); skyU.uLow.value.copy(a.b).lerp(b.b, t); skyU.uSun.value.copy(a.c).lerp(b.c, t); skyU.uStar.value = mix(a.s, b.s, t); hemi.color.copy(a.d).lerp(b.d, t); hemi.groundColor.copy(a.e).lerp(b.e, t); hemi.intensity = s.amb * 1.35;
    ray.set(Math.sin(az) * Math.cos(el) * dir, Math.sin(el), Math.cos(az) * Math.cos(el)); skyU.uDir.value.copy(ray).normalize(); sun.position.copy(look).addScaledVector(ray, 40); sun.target.position.copy(look); sun.target.updateMatrixWorld(); sun.color.copy(skyU.uSun.value); sun.intensity = s.sun;
    if (Math.abs(shw - s.shw) > .3) { shw = s.shw; const c = sun.shadow.camera; c.left = c.bottom = -shw; c.right = c.top = shw; c.near = 1; c.far = 90; c.updateProjectionMatrix(); }
    scene.fog.color.copy(skyU.uLow.value).multiplyScalar(mix(.32, 1, sstep(.2, .6, s.day))); scene.fog.near = s.fn; scene.fog.far = mix(s.ff * .75, s.ff * 1.6, s.day); dome.position.set(cam.position.x, 0, cam.position.z); potM.envMapIntensity = M.brass.envMapIntensity = pegs.material.envMapIntensity = mix(.5, 1.05, sstep(.1, .7, s.day)); motes.material.opacity = .5; motes.position.x = Math.sin(T * .12) * .3; motes.position.y = Math.sin(T * .17) * .15;
    /* lamps come on one after another, then shutters fold back and awnings roll out */
    const lit = mix(1, .42, sstep(.55, .95, s.day)), on = (l) => l.wake < 0 ? 1 : sstep(0, .05, s.wake - l.wake * .82), key = s.wake.toFixed(3) + lit.toFixed(2);
    if (key !== lampKey) { lampKey = key; lampAt.forEach((l, k) => { const o = on(l) * lit, z = l.z === 'A' ? zone.A.visible : 1; glass.setColorAt(k, cc.copy(OFF).lerp(LIT, o).multiplyScalar(1 + o * .75)); glowC[k * 3] = o * z; glowC[k * 3 + 1] = .50 * o * z; glowC[k * 3 + 2] = .16 * o * z; }); glass.instanceColor.needsUpdate = true; glowG.attributes.color.needsUpdate = true; }
    const near = lampAt.map((l, k) => ({ l, k, d: Math.hypot(l.p.x - mix(s.px, s.lx, .4), l.p.z - mix(s.pz, s.lz, .4)) })).filter((q) => zone[q.l.z].visible).sort((p, q) => p.d - q.d); const edge = near[LN] ? near[LN].d : 99; bulbs.forEach((u, k) => { const q = near[k]; if (!q) { u.intensity = 0; return; } u.position.set(q.l.p.x * dir, q.l.p.y - .2, q.l.p.z); u.intensity = on(q.l) * lit * 11.5 * clamp((edge - q.d) / 1.6) * (reduced ? 1 : .94 + .06 * Math.sin(T * 7 + q.k * 3)); });
    const wk = s.wake.toFixed(3); if (wk !== wakeKey) { wakeKey = wk; for (const { l, m } of leafSets) { l.forEach((q, n) => { const o = q.wake < 0 ? 1 : back(clamp((s.wake - q.wake * .82 - .05) / .13)) * (q.wake * .82 + .05 < s.wake ? 1 : 0), ang = o * 1.95; tm.copy(q.b).multiply(at(q.s * q.w, .06, .02, q.s < 0 ? q.w : -q.w, q.h, 1, -q.s * -ang * -1)); m.setMatrixAt(n, tm); }); m.instanceMatrix.needsUpdate = true; } }
    awnSets.forEach(({ l, m }) => { l.forEach((q, n) => { const o = q.wake < 0 ? 1 : ease(clamp((s.wake - q.wake * .82 - .1) / .14)); tm.copy(q.b).multiply(at(0, q.y, .02, q.w, mix(.12, 1, o), mix(.05, 1.15, o) + Math.sin(T * 1.3 + n) * .012)); m.setMatrixAt(n, tm); }); m.instanceMatrix.needsUpdate = true; });
    /* the gate */
    bars.forEach((r) => { const v = ease(r.i ? s.bar2 : s.bar1); r.g.position.x = (r.i ? 1 : -1) * v * 4.6; r.g.position.y = r.y + Math.sin(Math.min(1, v * 3) * Math.PI / 2) * .3; r.g.position.z = GZ - .08 + v * .35; r.g.visible = v < .98; }); const go = ease(s.gate); gates.forEach(({ g, s: k }) => { g.rotation.y = k * go * 1.75 * -1 * -1; }); crackM.opacity = s.pz > GZ ? .9 * sstep(.2, .34, s.day) * (1 - go) * .7 : 0; crack.scale.x = .05 + go; crack.visible = go < .5;
    /* the goods */
    levNow = s.lev; potPose(s.go); pots.visible = true; if (zone.C.visible) flock(s.bird); const roll = clamp((s.pz + 24) / -12); wheels.forEach((w) => { w.rotation.z = roll * 2; });
    if (zone.C.visible) { for (let r = 0; r < 3; r++) for (let n = 0; n < 32; n++) { const [x, y, z] = pegAt(r, n), u = clamp((s.peg - r) * 34 - n, 0, 1), miss = r === 1 && n > 29, out = r === 2 && n > 29 ? clamp(s.peg - 3) : 0, f = out ? clamp((out - (n - 30) * .2) / .7) : 0; tmp.position.set(x - (1 - ease(u)) * .5 - f * .55, y - f * f * (y - .1), z + f * (n - 30.5) * .5); tmp.rotation.set(f * 4, -Math.PI / 2, f * 3); tmp.scale.setScalar(miss || !u ? .0001 : 1); tmp.updateMatrix(); pegs.setMatrixAt(r * 32 + n, tmp.matrix); } pegs.instanceMatrix.needsUpdate = true; }
    if (zone.D.visible) { for (let j = 0; j < 40; j++) { tmp.position.set(PX(j), 0, PZ(j)); tmp.rotation.set(0, 0, 0); tmp.scale.set(1.05, PH(j, s.lev), 1.05); tmp.updateMatrix(); plinths.setMatrixAt(j, tmp.matrix); } plinths.instanceMatrix.needsUpdate = true; const c = clamp(s.lev * 1.6 - .5); cord.position.y = PH(20, Math.max(1, s.lev)) + .03; cord.scale.setScalar(1); cord.visible = c > .02; cordM.opacity = c; shaftM.uniforms.uK.value = .20 * sstep(.7, .78, s.day) * (s.sun / 3.2);
      for (let k = 0; k < 15; k++) { const g = k * 2.4, r = 1 + (k % 5) * 1.25, x = Math.cos(g) * r, z = HZ + Math.sin(g) * r; v0.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); q0.setFromUnitVectors(s0.set(0, -1, 0), v0); tm.compose(v0.set(x, 9.6 - r * .22, z), q0, s0.set(1 + rnd(k), 11, 1 + rnd(k))); shafts.setMatrixAt(k, tm); } shafts.instanceMatrix.needsUpdate = true; }
    /* slates: the numbers come from the pots */
    const inTable = Math.round(clamp(s.go) * 30), moved = clamp(s.go - 3), gone = Math.round(moved * 12), sold = Math.round(clamp((s.go - 5.1) / .9) * 6);
    if (zone.A.visible) { tally(slAsk, 'free', 10); bars.forEach((r) => r.t.draw('b', (c, w, h, t2) => line(c, r.i ? t2.approval : t2.budget, w / 2, h * .54, h * .95, '#24130f', w * .9))); }
    if (zone.C.visible) { tally(slIn, 'in', inTable); tally(slNo, 'refused', s.go > .1 ? 2 : 0, '#ff9b86'); boards.forEach((q, r) => { const n = r === 1 ? 30 : 32, v = Math.round(clamp(s.peg - r) * n) - (r === 2 ? Math.round(clamp((s.peg - 3) * 1.4) * 2) : 0); tally(q.s, q.k, v); }); }
    if (zone.D.visible) { const v = s.lev, st = v < .5 ? 0 : v < 1.35 ? 1 : 2; slCost.draw('c' + st, (c, w, h, t2) => { const n = lang === 'ar'; if (!st) { line(c, `10 × ${COST.old}`, w * (n ? .74 : .26), h * .54, h * .56, '#ff9db4', w * .42); line(c, `30 × ${COST.fresh}`, w * (n ? .26 : .74), h * .54, h * .56, '#ffd27a', w * .42); } else { line(c, t2.average, w / 2, h * .2, h * .24, '#f4b83a', w * .9); line(c, `${t2.q}${st === 1 ? COST.avg : COST.landed}`, w / 2, h * .6, h * .56, '#fff3d9'); } }); }
    if (zone.E.visible) { const fall = s.go >= 4.5 ? 1 : 0; tally(slMain, 'main', 40 - gone - fall - sold); tally(slSec, 'second', gone); tags.forEach((g) => g.t.draw(g.s, (c, w, h) => line(c, g.s, w / 2, h * .54, h * .86, '#24130f'))); slBooks.g.visible = s.book > .01; slBooks.g.scale.setScalar(Math.max(.001, back(clamp(s.book)))); { const bk = s.book > 1.5 ? 27 : 28; slBooks.draw('k' + bk + fall, (c, w, h, t2) => { const ar = lang === 'ar', L = ar ? w * .93 : w * .07, E = ar ? w * .07 : w * .93; [[t2.books, bk, bk === 27 ? '#fff3d9' : '#ffb39f'], [t2.shelf, 28 - fall, '#fff3d9']].forEach(([a, b, k], i) => { const y = h * (.3 + i * .44); c.textAlign = ar ? 'right' : 'left'; line(c, a, L, y, h * .25, '#f4b83a'); c.textAlign = ar ? 'left' : 'right'; line(c, String(b), E, y, h * .42, k); }); }); }
      trays.forEach((g, n) => { const o = n * 4 / 12 * SPREAD[3], e = (n * 4 + 3) / 12 * SPREAD[3], l = 1 - SPREAD[3], u = clamp((moved - (o + e) / 2) / l), x = u <= .16 ? 0 : u >= .84 ? 1 : ease((u - .16) / .68); g.position.set(mix(MAIN + 1.6, SEC - .4, x), 2.39, EZ + 1.0); g.visible = moved > 0 && moved < .995 && u > 0 && u < 1; });
      const bp = s.bill, up = ease(clamp(bp * 2)), fly = clamp(bp * 2 - 1); inv.g.visible = bp > .01 && bp < .995; inv.g.position.set(24.05 + fly * fly * 5, mix(1.0, 2.12, up) + Math.sin(fly * 2.4) * 1.2 + fly * 2.2, EZ + 1.5 + fly * 4); inv.g.rotation.set(-.1 - fly * .8, .1 + fly * .9 * (reduced ? 1 : 1), fly * -.7 + Math.sin(T * 2) * .03, 'YXZ'); inv.g.scale.setScalar(Math.max(.001, up)); inv.draw(bp > .42 ? 's' : 'd', (c, w, h, t2) => { line(c, t2.inv, w / 2, h * .16, h * .15, '#7c1645'); c.fillStyle = '#24130f'; c.fillRect(w * .1, h * .27, w * .8, 4); line(c, t2.pots, w / 2, h * .42, h * .115, '#24130f', w * .84); c.fillStyle = 'rgba(36,19,15,.28)'; for (let k = 0; k < 2; k++) c.fillRect(w * .1, h * (.55 + k * .07), w * (k ? .5 : .8), 5); if (bp > .42) { c.save(); c.translate(w * .5, h * .81); c.rotate(-.1); c.strokeStyle = '#3a37c4'; c.lineWidth = 9; c.strokeRect(-w * .34, -h * .09, w * .68, h * .18); line(c, t2.sent, 0, h * .008, h * .15, '#3a37c4', w * .62); c.restore(); } }); }
    /* the cat keeps turning up */
    const atShelf = zone.E.visible && s.px < 36, spot = s.pz > -11 ? 0 : s.pz > -33 ? 1 : s.pz > -53 ? 2 : zone.E.visible ? -1 : 3, c0 = spot >= 0 ? CATS[spot] : atShelf ? [shelfX(3), shelfY(1), mix(SZ - .42, SZ + .02, ease(clamp(s.cat * 1.5))), 0, 1.12] : [SHOP + 4.55, 0, EZ + 2.2, -.5, 1.7]; cat.visible = !(atShelf && s.cat < .01); cat.position.set(c0[0], c0[1], c0[2]); cat.rotation.y = c0[3]; cat.scale.setScalar(c0[4]); head.rotation.set(mouse.y * .25 + (atShelf ? .5 * Math.sin(clamp(s.cat) * Math.PI) : 0), mouse.x * .6 * dir + (reduced ? 0 : Math.sin(T * .5) * .16), reduced ? 0 : Math.sin(T * .37) * .06); tail.rotation.y = reduced ? 0 : Math.sin(T * 1.7) * .22;
  }
  function render(y, dt) {
    if (!keys.length) return; time.value += reduced ? 0 : dt; mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    const s = {}; for (const k in curves) s[k] = curves[k](y); now = s; pose(s, dt); renderer.render(scene, cam);
  }
  let raf = 0, on = true, last = 0, slow = 0;
  function frameLoop(t) {
    raf = requestAnimationFrame(frameLoop); if (!on) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016), real = (t - last) / 1000; last = t;
    scroll += (goal - scroll) * (reduced ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - scroll) < .3) scroll = goal; render(scroll, dt);
    if (real > .030) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .55) { quality -= .15; slow = 0; size(); }
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const face = () => { signs.forEach((o) => { o.m.scale.x = dir; }); nameG.scale.x = dir; }; face(); writeName('');
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0); render(y, 0); },
    async warm() { for (const k in zone) zone[k].visible = true; inv.g.visible = true; await renderer.compileAsync(scene, cam); }, setDir(d) { dir = d; lang = d < 0 ? 'ar' : 'en'; face(); }, writeName,
    get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); }, info: renderer.info,
  };
}
