import { InstancedBufferGeometry, BufferGeometry, BufferAttribute, Mesh, PlaneGeometry, BoxGeometry, Group, DoubleSide, ShaderMaterial, WebGLRenderTarget, Vector2, Vector3, Vector4, Scene, Camera } from 'three';
import { SPOOL_V, SPOOL_F, LEAD_V, LEAD_F, TOWER_V, TOWER_F, PANE_V, PANE_F, ROPE_V, ROPE_F, WIPE_V, WIPE_F, BOB_V, BOB_F, LINE_V, LINE_F, FLAG_V } from './sets.glsl.js';
import { CLOTH_F } from './yarn.glsl.js';

const flat = (n) => Array.from({ length: n }, (_, i) => i);

export function creel({ scene, mat, add, tube, inst, solid, cloth, lite, ink, inks }) {
  const g = new Group(); scene.add(g); const cols = lite ? 22 : 34, rows = 6, n = cols * rows * 2;
  const u = { uCols: { value: cols }, uRows: { value: rows }, uArr: { value: 0 }, uOut: { value: 0 }, uR: { value: .011 }, uEnd: { value: -(cols * .66 + 10) }, uEntry: { value: ink } };
  const sg = inst(tube(lite ? 12 : 20, lite ? 18 : 26), 'aI', flat(n)); sg.instanceCount = n; add(new Mesh(sg, mat(SPOOL_V, SPOOL_F, u, { side: DoubleSide })), g);
  const lg = inst(tube(5, lite ? 40 : 70), 'aI', flat(n)); lg.instanceCount = n; add(new Mesh(lg, mat(LEAD_V, LEAD_F, u)), g);
  const len = cols * .66 + 1.2;
  for (const s of [-1, 1]) {
    for (let r = 0; r <= rows; r++) { const b = add(solid(new BoxGeometry(.09, .07, len), 0), g); b.position.set(s * 2.86, .04 + r * .6, -len / 2 + .5); }
    for (let k = 0; k * 3.3 < len; k++) { const b = add(solid(new BoxGeometry(.13, rows * .6 + .5, .13), 0), g); b.position.set(s * 2.95, rows * .3, .45 - k * 3.3); }
  }
  const floor = cloth(9, 60, 40, 80, -56, { uPlain: { value: 1 }, uFellZ: { value: -999 }, uClothY: { value: -.05 }, uBreath: { value: .5 }, uInk: inks('#e6dfd0', '#e8990c', '#17110e') }); add(new Mesh(floor.userData.g, floor), g);
  return { g, u, floor };
}

export function tower({ scene, mat, add, tube, inst, solid, lite, ink }) {
  const g = new Group(); scene.add(g); const F = 18; const ai = [], ak = []; for (let i = 0; i < 32; i++) { ai.push(i); ak.push(0); } for (let j = 0; j <= F; j++) { ai.push(j); ak.push(1); }
  const u = { uW: { value: 1.25 }, uFl: { value: .36 }, uFloors: { value: F }, uRise: { value: 0 }, uLease: { value: 0 }, uR: { value: .034 }, uEntry: { value: ink } };
  const tg = inst(inst(tube(lite ? 6 : 9, lite ? 150 : 260), 'aI', ai), 'aK', ak); tg.instanceCount = ai.length; const tm = mat(TOWER_V, TOWER_F, u);
  const q = new PlaneGeometry(1, 1), pg = new InstancedBufferGeometry(); pg.index = q.index; pg.setAttribute('position', q.getAttribute('position')); inst(inst(pg, 'aI', flat(32 * F)), 'aK', flat(32 * F).map(() => 0)); pg.instanceCount = 32 * F;
  const pm = mat(PANE_V, PANE_F, u, { side: DoubleSide }); const cores = [];
  const SITES = [[0, 0, 1, 1], [-5.4, -7, 1.1, .72], [5.8, -9, 1.25, .92], [2.6, -17, 1.5, 1.1], [-9.5, -18, 1.6, .95], [12, -20, 1.5, .8]];
  SITES.slice(0, lite ? 4 : 6).forEach(([x, z, s, h]) => {
    const t = new Group(); t.position.set(x, -1.5, z); t.scale.set(s, s * h, s); g.add(t);
    add(new Mesh(tg, tm), t); add(new Mesh(pg, pm), t); const c = add(solid(new BoxGeometry(2.24, 1, 2.24).translate(0, .5, 0), 3), t); cores.push(c);
  });
  return { g, u, set(rise, lease) { u.uRise.value = rise; u.uLease.value = lease; const h = Math.max(.01, rise * F * .36 - .02); cores.forEach((c) => { c.scale.y = h; }); } };
}

function catmull(P, n) {
  const out = [], m = P.length - 1; const f = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i <= n; i++) { const x = i / n * m, k = Math.min(m - 1, Math.floor(x)), t = x - k; const A = P[Math.max(0, k - 1)], B = P[k], C = P[k + 1], D = P[Math.min(m, k + 2)]; out.push([0, 1, 2].map((j) => f(A[j], B[j], C[j], D[j], t))); }
  return out;
}
export function knot({ scene, mat, add, lite, ink }) {
  const g = new Group(); scene.add(g);
  /* one leg of a reef knot; the other leg and the other rope are its reflections */
  const leg = (sx, sy, sz) => [[-10, .95, .1], [-6, .74, .02], [-3.4, .46, -.05], [-1.7, .29, -.16], [-.80, .25, -.25], [-.30, .38, -.02], [0, .52, .20], [.36, .66, .06], [.70, .56, -.18], [.86, .28, -.25]].map(([x, y, z]) => { const far = Math.min(1, Math.max(0, (-x - 1.2) / 5)); return [x < -1.7 ? x - 1.7 * (sx - 1) : x * sx, y * (sy + (1 - sy) * far), z * (sz + (1 - sz) * far)]; });
  const rope = (sx, sy, sz, k) => { const a = leg(sx, sy, sz); const P = [...a, [.90 * sx, 0, -.25 * sz], ...a.slice().reverse().map(([x, y, z]) => [x, -y, z])]; return k ? P.map(([x, y, z]) => [-x, y, -z]) : P; };
  const N = lite ? 360 : 620, R = lite ? 16 : 26; const pos = [], c0 = [], c1 = [], t0 = [], t1 = [], al = [], ix = [];
  for (let k = 0; k < 2; k++) {
    const A = catmull(rope(1.95, 2.0, 1.7, k), N), B = catmull(rope(1, 1, 1, k), N); let len = 0; const off = pos.length / 3;
    const tan = (Q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N, i + 1)], d = b.map((v, j) => v - a[j]), l = Math.hypot(...d) || 1; return d.map((v) => v / l); };
    for (let i = 0; i <= N; i++) {
      if (i) len += Math.hypot(...B[i].map((v, j) => v - B[i - 1][j])); const ta = tan(A, i), tb = tan(B, i);
      for (let r = 0; r <= R; r++) { pos.push(r / R * Math.PI * 2, 0, 0); c0.push(...A[i]); c1.push(...B[i]); t0.push(...ta); t1.push(...tb); al.push(len, k); }
      if (i < N) for (let r = 0; r < R; r++) { const a = off + i * (R + 1) + r; ix.push(a, a + 1, a + R + 1, a + 1, a + R + 2, a + R + 1); }
    }
  }
  const G = new BufferGeometry(); const S = (n, a, s) => G.setAttribute(n, new BufferAttribute(new Float32Array(a), s)); S('position', pos, 3); S('aC0', c0, 3); S('aC1', c1, 3); S('aT0', t0, 3); S('aT1', t1, 3); S('aL', al, 2); G.setIndex(ix);
  const u = { uTight: { value: 0 }, uR: { value: .20 }, uEntry: { value: ink }, uRun: { value: 0 }, uDirV2: { value: 1 } }; add(new Mesh(G, mat(ROPE_V, ROPE_F, u, { side: DoubleSide })), g);
  return { g, u };
}

export function wipe({ renderer, lite, ink }) {
  const u = { uFrom: { value: null }, uP: { value: 0 }, uCell: { value: 20 }, uRes: { value: new Vector2(1, 1) }, uInk: { value: new Vector3(...ink.toArray().map((v) => Math.pow(v, 1 / 2.2))) } };
  const m = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: WIPE_V, fragmentShader: WIPE_F, uniforms: u, transparent: true, depthTest: false, depthWrite: false })); m.frustumCulled = false;
  const sc = new Scene(); sc.add(m); const cam = new Camera(); let rt = null; const size = new Vector2();
  return {
    target() { renderer.getDrawingBufferSize(size); if (!rt) { rt = new WebGLRenderTarget(size.x, size.y, { samples: lite ? 2 : 4 }); rt.texture.generateMipmaps = false; } else if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y); return rt; },
    draw(p) { u.uFrom.value = rt.texture; u.uP.value = p; u.uRes.value.copy(size); u.uCell.value = Math.max(12, Math.round(size.y / (lite ? 44 : 46))); renderer.autoClear = false; renderer.render(sc, cam); renderer.autoClear = true; },
  };
}

export function people({ scene, mat, add, tube, inst, lite, ink }) {
  const g = new Group(); scene.add(g); const n = lite ? 110 : 230; const u = { uPull: { value: 0 }, uDrop: { value: 0 }, uR: { value: .012 }, uEntry: { value: ink } };
  const b = inst(tube(lite ? 14 : 22, lite ? 40 : 64), 'aI', flat(n)); b.instanceCount = n; add(new Mesh(b, mat(BOB_V, BOB_F, u, { side: DoubleSide })), g);
  const l = inst(tube(5, 24), 'aI', flat(n)); l.instanceCount = n; add(new Mesh(l, mat(LINE_V, LINE_F, u)), g);
  return { g, u };
}

export function banner({ scene, mat, add, solid, lite, inks, lin, cols, rows }) {
  const g = new Group(); scene.add(g); const W = cols * .1, H = rows * .1; const wind = { value: 1 }; const all = [];
  const hang = (dye, x, y, z, s) => {
    const p = new PlaneGeometry(W, H, lite ? 110 : 200, lite ? 60 : 110); p.rotateX(-Math.PI / 2); p.translate(0, 0, H / 2);
    const m = mat(FLAG_V, CLOTH_F, { uWind: wind, uTall: { value: H }, uLift: { value: 0 }, uPat: { value: null }, uPatSize: { value: new Vector2(cols, rows) }, uBandZ: { value: 0 }, uFellZ: { value: -999 }, uSweep: { value: 99 }, uSweepDir: { value: 1 }, uPlain: { value: 1 }, uBands: { value: 0 }, uGround: { value: lin(dye) }, uInk: inks('#e6dfd0', '#e8990c', '#17110e'), uShuttle: { value: new Vector4(0, 0, 0, 0) } }, { side: DoubleSide });
    const h = new Group(); h.position.set(x, y, z); h.scale.setScalar(s); g.add(h); add(new Mesh(p, m), h); const pole = add(solid(new BoxGeometry(W + 2.4, .34, .34), 0), h); pole.position.y = .1; all.push(m); return m;
  };
  const main = hang('#a5121b', 0, 7.4, 0, 1);
  const rest = [['#46592c', -21, 9.5, -16, 1], ['#c4613c', 22, 10.5, -19, 1.05], ['#17110e', 5, 15, -34, 1.2]].map((a) => hang(...a));
  return { g, main, rest, wind };
}
