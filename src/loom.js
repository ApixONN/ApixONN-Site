/* The loom. One continuous machine, real geometry, one camera on a scroll-driven track.
   Axes: x across the cloth, z toward the weaver, y up. Unit = ten threads. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, ShaderMaterial, BufferGeometry, InstancedBufferGeometry, BufferAttribute,
  InstancedBufferAttribute, Mesh, PlaneGeometry, BoxGeometry, TorusGeometry, CylinderGeometry, Color, Vector2, Vector3, Vector4, CanvasTexture,
  LinearSRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, RepeatWrapping, DoubleSide, Group, NoColorSpace,
} from 'three';
import { COMMON, DYE, WARP_V, WARP_F, PATCH_V, PATCH_F, CLOTH_V, CLOTH_F, HARD_V, HARD_F, TRAIL_V, TRAIL_F } from './yarn.glsl.js';
import { words, bands, chart, blank, events, COLS, ROWS } from './patterns.js';
import { TRACK, CHANNELS } from './track.js';
import { creel, tower, knot, people, banner, wipe } from './sets.js';

const N = COLS, PITCH = .1, W = N * PITCH, L = ROWS * PITCH, H = 8.6;
const lin = (h) => { const c = new Color(h); return new Vector3(c.r, c.g, c.b); };
export const YARN = { madder: '#a5121b', black: '#120d0b', saffron: '#e8990c', bone: '#e6dfd0', green: '#46592c', clay: '#c4613c', indigo: '#4a49d8', night: '#1d194c' };

/* monotone cubic: glides through keys, never overshoots, rests where two keys agree */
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

function tube(radial, segs) {           // position.x = angle, position.y = 0..1 along
  const g = new InstancedBufferGeometry(), p = [], ix = [];
  for (let s = 0; s <= segs; s++) for (let r = 0; r <= radial; r++) p.push(r / radial * Math.PI * 2, s / segs, 0);
  const k = radial + 1;
  for (let s = 0; s < segs; s++) for (let r = 0; r < radial; r++) { const a = s * k + r; ix.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g;
}
const inst = (g, name, arr) => { g.setAttribute(name, new InstancedBufferAttribute(new Float32Array(arr), 1)); return g; };
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));

export function createLoom(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced;
  let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
  if (!renderer.capabilities.isWebGL2) throw new Error('webgl2');
  renderer.outputColorSpace = LinearSRGBColorSpace;          // the shaders write finished colour themselves
  const scene = new Scene(), cam = new PerspectiveCamera(40, 1, .02, 260);

  /* ---- shared studio ---- */
  const S = {
    uBg: { value: lin('#d9d2c4') }, uFog: { value: .01 }, uKey: { value: new Vector3(-.55, .62, -.56).normalize() }, uKeyCol: { value: new Vector3(1.9, 1.74, 1.5) },
    uFill: { value: new Vector3(.32, .30, .28) }, uCam: { value: new Vector3() }, uShuttle: { value: new Vector4(0, 0, 0, 0) }, uGrain: { value: .012 }, uTime: { value: 0 },
    uDye: { value: ['madder', 'black', 'saffron', 'bone', 'green', 'clay'].map((k) => lin(YARN[k])) }, uGround: { value: lin(YARN.madder) },
    uBands: { value: 0 }, uDir: { value: dir }, uN: { value: N }, uPitch: { value: PITCH }, uFellZ: { value: L }, uShed: { value: 0 }, uSlack: { value: 0 }, uPly: { value: 7 }, uH: { value: H }, uReed: { value: 1 }, uSteel: { value: 1 }, uBeat: { value: 0 },
  };
  const mat = (vs, fs, u = {}, o = {}) => new ShaderMaterial({ vertexShader: `${COMMON}${vs}`.replace('precision highp float;', 'precision highp float;\n'), fragmentShader: `${COMMON}${DYE}${fs}`, uniforms: Object.assign({}, S, u), ...o });
  const add = (m, parent = scene) => { m.frustumCulled = false; parent.add(m); return m; };
  const loom = new Group(); scene.add(loom);

  /* ---- warp ---- */
  const wg = inst(inst(tube(lite ? 5 : 7, lite ? 170 : 300), 'aI', range(N)), 'aP', range(N, (i) => i % 2)); wg.instanceCount = N;
  add(new Mesh(wg, mat(WARP_V, WARP_F, { uR: { value: .040 }, uFar: { value: -78 }, uReedZ: { value: 0 }, uMute: { value: 0 } })), loom);

  /* ---- cloth ---- */
  const tex = (cv) => { const t = new CanvasTexture(cv); t.colorSpace = NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; t.generateMipmaps = true; return t; };
  const inks = (a, b, c) => ({ value: [lin(a), lin(b), lin(c), lin(c)] });
  function cloth(w, l, sx, sz, z0, u) {
    const g = new PlaneGeometry(w, l, sx, sz); g.rotateX(-Math.PI / 2); g.translate(0, 0, z0 + l / 2);
    return mat(CLOTH_V, CLOTH_F, Object.assign({ uFold: { value: 0 }, uClothY: { value: 0 }, uBreath: { value: 1 }, uDirV: { value: 1 }, uPat: { value: null }, uPatSize: { value: new Vector2(COLS, ROWS) }, uPatRep: { value: new Vector2(1, 1) }, uBandZ: { value: 0 }, uSweep: { value: 99 }, uSweepDir: { value: 1 }, uPlain: { value: 0 }, uInk: inks(YARN.bone, YARN.saffron, YARN.indigo) }, u), { side: DoubleSide, userData: { g } });
  }
  const cA = cloth(W, L, 90, 60, 0, {}); add(new Mesh(cA.userData.g, cA), loom);
  const dunes = new Group(); scene.add(dunes);
  const cB = cloth(120, 90, lite ? 170 : 300, lite ? 130 : 230, -62, { uFold: { value: 1 }, uFellZ: { value: -999 }, uPlain: { value: 1 }, uGround: { value: lin(YARN.madder) }, uBands: { value: 0 }, uInk: inks(YARN.bone, YARN.saffron, YARN.black), uShuttle: { value: new Vector4(0, 0, 0, 0) } });
  add(new Mesh(cB.userData.g, cB), dunes);

  /* ---- reed, heddles, shafts ---- */
  const hard = (g, count, step, z, mode, mt) => { const i = new InstancedBufferGeometry(); i.index = g.index; i.setAttribute('position', g.getAttribute('position')); i.setAttribute('normal', g.getAttribute('normal')); inst(i, 'aI', range(count)); i.instanceCount = count;
    return add(new Mesh(i, mat(HARD_V, HARD_F, { uMode: { value: mode }, uZ: z, uStep: { value: step }, uMat: { value: mt }, uYarn: { value: lin(YARN.indigo) } }, { defines: { INST: 1 }, side: DoubleSide })), loom); };
  const reedZ = { value: -6.4 }, hedZ = { value: -H };
  hard(new BoxGeometry(.018, 5.6, .16, 1, 1, 1), N + 1, 1, reedZ, 0, 1);
  const rod = new CylinderGeometry(.009, .009, 4.2, 5, 1, true); const rodU = rod.clone().translate(0, 2.17, 0), rodD = rod.clone().translate(0, -2.17, 0);
  hard(rodU, N, 1, hedZ, 1, 1); hard(rodD, N, 1, hedZ, 1, 1);
  const eye = new TorusGeometry(.066, .013, 5, 12); eye.scale(.8, 1.5, 1); hard(eye, N, 1, hedZ, 1, 1);
  const solid = (g, mt, y) => new Mesh(g, mat(HARD_V, HARD_F, { uMat: { value: mt }, uYarn: { value: lin(YARN.indigo) } }, y));
  const bars = []; for (const sy of [-1, 1]) { const b = add(solid(new BoxGeometry(W + 1.4, .34, .34), 0), loom); b.position.set(0, sy * 2.95, reedZ.value); b.userData.y = sy * 2.95; bars.push(b); const s = add(solid(new BoxGeometry(W + 1.4, .22, .7), 0), loom); s.position.set(0, sy * 5.9, hedZ.value); s.userData.y = sy * 5.9; bars.push(s); }

  /* ---- shuttle ---- */
  const shuttle = new Group(); loom.add(shuttle); shuttle.visible = false;
  fetch(opt.asset || 'assets/shuttle.bin').then((r) => r.arrayBuffer()).then((buf) => {
    const u = new Uint32Array(buf, 0, 1); let o = 4; const al = (x) => (x + 3) & ~3;
    for (let p = 0; p < u[0]; p++) {
      const [mt, nv, ni] = new Uint32Array(buf, o, 3); o += 12;
      const P = Float32Array.from(new Int16Array(buf, o, nv * 3), (v) => v / 32767 * 2); o = al(o + nv * 6);
      const M = Float32Array.from(new Int8Array(buf, o, nv * 3), (v) => v / 127); o = al(o + nv * 3);
      const I = new Uint16Array(buf, o, ni); o = al(o + ni * 2);
      const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(M, 3)); g.setIndex(new BufferAttribute(I, 1));
      add(solid(g, mt), shuttle);
    }
  }).catch(() => {});
  const trail = mat(TRAIL_V, TRAIL_F, { uX0: { value: -W / 2 - 3 }, uX1: { value: 0 }, uR: { value: .034 }, uTY: { value: 0 }, uTZ: { value: 0 }, uTaut: { value: 1 }, uEntry: { value: lin(YARN.indigo) } });
  const tg = tube(16, lite ? 300 : 600); tg.instanceCount = 1; const trailMesh = add(new Mesh(tg, trail), loom);

  /* ---- macro patch: threads you can count ---- */
  const PW = lite ? 15 : 22, PF = lite ? 14 : 20; const pi = [], pk = [];
  for (let i = -PW; i <= PW; i++) { pi.push(i); pk.push(0); } for (let i = -PF; i <= PF; i++) { pi.push(i); pk.push(1); }
  const pg = inst(inst(inst(tube(lite ? 14 : 22, lite ? 260 : 460), 'aI', pi), 'aK', pk), 'aP', pi); pg.instanceCount = pi.length;
  const patchM = mat(PATCH_V, PATCH_F, { uR: { value: .036 }, uPitch: { value: .16 }, uSpan: { value: PW * .16 }, uOpen: { value: 0 }, uDraw: { value: 0 }, uHero: { value: 0 }, uDr: { value: lin(YARN.saffron) }, uCr: { value: lin(YARN.bone) }, uWeft: { value: lin(YARN.madder) }, uEntry: { value: lin(YARN.indigo) } });
  const patch = add(new Mesh(pg, patchM)); patch.visible = false;

  /* ---- the other sets ---- */
  const kit = { scene, mat, add, tube, inst, solid, cloth, lite, ink: lin(YARN.indigo), renderer, inks, lin, cols: COLS, rows: ROWS };
  const setC = creel(kit), setT = tower(kit), setK = knot(kit), setP = people(kit), setB = banner(kit), over = wipe(kit);

  /* ---- patterns ---- */
  const T = {}; let portrait = false;
  const store = (k, p) => { if (T[k]) T[k].t.dispose(); T[k] = { ...p, t: tex(p.cv) }; };
  let head = opt.headline, nameText = 'your-company';
  function compose() {
    const ar = dir < 0; const v = head[portrait ? 'tall' : 'wide'];
    store('head', words(v, { width: portrait ? (ar ? 64 : 74) : ar ? 92 : 122, top: portrait ? 14 : ar ? 26 : 22, bottom: portrait ? 40 : 34, max: portrait ? 34 : 60, ar }));
    store('chart', chart(opt.months, { ar, span: portrait ? 78 : 118 }));
    if (!T.bands) { store('bands', bands()); store('blank', blank()); cB.uniforms.uPat.value = T.bands.t; cB.uniforms.uPatSize.value.set(220, 120); setC.floor.uniforms.uPat.value = T.bands.t; setC.floor.uniforms.uPatSize.value.set(220, 120); setB.rest.forEach((m) => { m.uniforms.uPat.value = T.bands.t; m.uniforms.uPatSize.value.set(220, 120); }); }
    store('events', events(opt.events, ar));
    store('mark', words(['ApixONN'], { width: 176, top: 30, bottom: 34, max: 70 })); setB.main.uniforms.uPat.value = T.mark.t;
    weaveName(nameText);
  }
  /* on a narrow cloth a long name breaks at the hyphen nearest its middle */
  const split = (s) => { if (!portrait || s.length < 9) return [s]; const c = [...s].map((ch, i) => (ch === '-' ? i : -1)).filter((i) => i > 0 && i < s.length - 1); if (!c.length) return [s]; const m = c.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; return [s.slice(0, m + 1), s.slice(m + 1)]; };
  function weaveName(s) { nameText = s || 'your-company'; store('name', words(split(nameText), { width: portrait ? 50 : 92, top: portrait ? 30 : 40, bottom: 40, max: 40, weight: 600 })); }

  /* ---- track ---- */
  let keys = [], segs = [], vh = 800, scroll = 0, cur = null;
  function layout(resolve) {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; const wasP = portrait; portrait = w / h < .8;
    const cap = lite ? 1.5 : 1.75; dpr = Math.min(devicePixelRatio || 1, cap) * quality; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h;
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null);
    let prev = {}; segs = [];
    keys.forEach((k) => {
      const c = lin(k.bg || prev.bg || '#d9d2c4'), fresh = !!k.set; k.bg = k.bg || prev.bg; k.set = k.set || prev.set; k.pat = k.pat || prev.pat; k.br = c.x; k.bgG = c.y; k.bb = c.z;
      for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k;
      if (fresh) segs.push({ set: k.set, pat: k.pat, jump: !!k.jump, cut: k.jump ? k.y : resolve(k.at[0], 0), keys: [] }); segs[segs.length - 1].keys.push(k);
    });
    vh = h; segs.forEach((g) => { const xs = g.keys.map((k) => k.y); g.curves = {}; [...Object.keys(CHANNELS), 'br', 'bgG', 'bb'].forEach((ch) => { g.curves[ch] = track(xs, g.keys.map((k) => k[ch])); }); });
    if (wasP !== portrait || !T.head) compose();
  }
  let dpr = 1, quality = 1;

  /* ---- first cloth: the shuttle weaves the headline ---- */
  const PASSES = 9, PASS = reduced ? 0 : .40; let introT = reduced ? 99 : 3 * PASS - .35;   /* the first passes would hide behind the label */
  const introDone = () => introT >= PASSES * PASS;

  const target = new Vector3(), up = new Vector3(), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = 0, time = 0, slow = 0, frames = 0;
  const enc = (c) => Math.pow(c / (1 + Math.max(c - .85, 0) * .7), 1 / 2.2), clear = new Color();
  const at = (g, y) => { const s = {}; for (const k in g.curves) s[k] = g.curves[k](y); s.set = g.set; s.pat = g.pat; return s; };

  /* dress the stage for one set at one moment */
  function pose(s, y, dt, first) {
    const px = s.px * dir + mouse.x * s.sway, py = s.py - mouse.y * s.sway * .5;
    cam.position.set(px, py, s.pz); target.set(s.lx * dir + mouse.x * s.sway * .25, s.ly, s.lz);
    up.set(Math.sin(s.roll * dir), Math.cos(s.roll), 0); cam.up.copy(up); cam.lookAt(target);
    cam.fov = s.pat === 'events' && s.set === 'loom' && !portrait && cam.aspect < 1.7 ? 2 * Math.atan(Math.tan(s.fov * Math.PI / 360) * 1.7 / cam.aspect) * 180 / Math.PI : s.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    S.uCam.value.copy(cam.position); S.uBg.value.set(s.br, s.bgG, s.bb); S.uFog.value = s.fog; S.uDir.value = dir;
    S.uKey.value.set(s.kx * dir, s.ky, s.kz).normalize(); S.uKeyCol.value.set(1.9, 1.74, 1.5).multiplyScalar(s.key); S.uFill.value.set(.32, .30, .28).multiplyScalar(s.fill);
    renderer.setClearColor(clear.setRGB(enc(s.br), enc(s.bgG), enc(s.bb), LinearSRGBColorSpace), 1);

    const is = (n) => s.set === n;
    loom.visible = is('loom'); patch.visible = is('macro'); dunes.visible = is('dunes') || is('tower'); setC.g.visible = is('creel'); setT.g.visible = is('tower'); setK.g.visible = is('knot'); setP.g.visible = is('people'); setB.g.visible = is('banner');
    S.uSlack.value = s.slack; S.uShed.value = s.shed; S.uBands.value = s.bands; S.uBeat.value = s.beat; S.uReed.value = s.reed; bars.forEach((b) => { b.position.y = b.userData.y + (1 - s.reed) * 14; });
    cA.uniforms.uBreath.value = s.breath; if (T[s.pat]) cA.uniforms.uPat.value = T[s.pat].t;
    cB.uniforms.uFold.value = s.fold; cB.uniforms.uClothY.value = s.cy;
    S.uGround.value.copy(s.pat === 'name' ? BLACK : MADDER);
    setC.u.uArr.value = s.arr; setC.u.uOut.value = s.out; if (is('tower')) setT.set(s.rise, s.lease); setK.u.uTight.value = s.tight; setK.u.uRun.value = s.run; setK.u.uDirV2.value = dir; setP.u.uPull.value = s.pull; setP.u.uDrop.value = s.drop; setB.wind.value = s.wind;

    /* shuttle */
    let sx = s.sx * dir, sz = s.sz, sy = s.sy, vis = s.sv, trailFrom = -(W / 2 + 6) * dir;
    S.uFellZ.value = s.fell; cA.uniforms.uBandZ.value = 0;
    if (!introDone() && first) {
      introT += Math.min(dt, .05); if (y > innerHeight * .25) introT += dt * 6;
      const it = Math.max(3 * PASS, introT), p = Math.min(PASSES - 1, Math.floor(it / PASS)), f = Math.min(1, it / PASS - p), d = (p % 2 ? -1 : 1) * dir, band = L / PASSES;
      const e = f * f * (3 - 2 * f), X = (portrait ? 7 : W / 2 + 2.4); S.uFellZ.value = L - band * p; cA.uniforms.uBandZ.value = band;
      sx = (-X + 2 * X * e) * d; cA.uniforms.uSweep.value = sx * d - .2; cA.uniforms.uSweepDir.value = d; sz = S.uFellZ.value - band * .5; sy = .17; vis = 1; trailFrom = -X * 1.6 * d;
      if (introDone()) { S.uFellZ.value = 0; cA.uniforms.uBandZ.value = 0; }
    }
    shuttle.visible = vis > .02; shuttle.position.set(sx, sy + Math.sin(time * 9) * .006 * vis, sz); shuttle.rotation.set(Math.sin(time * 2.3) * .02, s.sr * dir, 0); shuttle.scale.setScalar(s.ss);
    S.uShuttle.value.set(sx, sy, sz, loom.visible ? vis * .9 : 0);
    trailMesh.visible = vis > .02; trail.uniforms.uX0.value = trailFrom; trail.uniforms.uX1.value = sx; trail.uniforms.uTY.value = sy + .05; trail.uniforms.uTZ.value = sz;
    patchM.uniforms.uOpen.value = s.open; patchM.uniforms.uDraw.value = s.draw * 2.2 - 1.1;
  }
  const BLACK = lin(YARN.black), MADDER = lin(YARN.madder), LEADIN = .32, LEADOUT = .50;   // wipe length either side of a cut, in screens
  function render(y, dt, plain) {
    if (!segs.length) return;
    time += dt; S.uTime.value = reduced ? 0 : time;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    let i = 0; segs.forEach((g, k) => { if (y >= g.cut - .5) i = k; });
    let from = -1, p = 0; if (!plain) for (const k of [i, i + 1]) { const g = segs[k]; if (!k || !g || g.jump) continue; const q = (y - g.cut) / vh; if (q > -LEADIN && q < LEADOUT) { from = k - 1; p = (q + LEADIN) / (LEADIN + LEADOUT); i = k; } }
    if (from >= 0) { pose(at(segs[from], y), y, 0, from === 0); const rt = over.target(); renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); }
    cur = at(segs[i], y); pose(cur, y, dt, i === 0); renderer.render(scene, cam);
    if (from >= 0) over.draw(p);
    frames++;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!on) { last = t; return; }
    const dt = Math.min(.1, (t - last) / 1000 || .016); last = t;
    scroll += (goal - scroll) * (reduced ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - scroll) < .3) scroll = goal;
    render(scroll, dt);
    /* if the machine struggles, spend fewer pixels rather than drop frames */
    if (dt > .030) slow++; else slow = Math.max(0, slow - .5);
    if (slow > 45 && quality > .55) { quality -= .15; slow = 0; const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.75) * quality); renderer.setSize(w, h, false); }
  }
  /* build every set before it is needed, so none of them hitches on its first frame */
  let warm = 0;
  function warmUp() {
    if (warm >= segs.length) return;
    if (introDone() && Math.abs(goal - scroll) < 2) {
      const g = segs[warm++], rt = over.target();
      pose(at(g, g.keys[0].y), g.keys[0].y, 0, false);
      rt.viewport.set(0, 0, 8, 8); renderer.setRenderTarget(rt); renderer.render(scene, cam);
      renderer.setRenderTarget(null); rt.viewport.set(0, 0, rt.width, rt.height);
      if (warm === segs.length) over.draw(1);
      render(scroll, 0);
    }
    setTimeout(warmUp, 90);
  }
  if (!reduced) { scene.traverse((o) => { o.visible = true; }); renderer.compileAsync(scene, cam).then(warmUp, () => {}); }
  let raf = 0, on = true, goal = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, seek(y, jump) { goal = y; if (jump) scroll = y; },
    active(v) { on = v; }, weaveName, setLang(d, h) { dir = d; head = h || head; compose(); }, skipIntro() { introT = 99; }, still(y) { introT = 99; scroll = goal = y; render(y, 0, true); render(y, 0, true); },
    get state() { return cur; }, get pos() { return scroll; }, keyY: (i) => keys[i] && keys[i].y, get keys() { return keys; }, project(x, y, z) { const v = new Vector3(x * dir, y, z).project(cam); return { x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight, front: v.z < 1 }; }, get introDone() { return introDone(); }, info: () => renderer.info.render, get dpr() { return renderer.getPixelRatio(); },
  };
}
