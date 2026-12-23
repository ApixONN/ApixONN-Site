/* The comparison page's film: seabed, merchant's cloth, sieves, scale, light, strand.
   Three sets (sea, table, light) plus the strand; a scene change is hidden inside a pearl that fills the frame. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Color, Fog, Group, Mesh, InstancedMesh, Object3D, Vector3, Vector2, Matrix4,
  SphereGeometry, PlaneGeometry, CircleGeometry, LatheGeometry, CylinderGeometry, BoxGeometry, TubeGeometry, BufferGeometry, BufferAttribute, CatmullRomCurve3,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, PointsMaterial, Points, DirectionalLight, HemisphereLight,
  PMREMGenerator, CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide, AdditiveBlending,
} from 'three';
import { TRACK, CHANNELS, SIEVE_X, SCALE_X } from './pearl-track.js';

export const JOBS = ['fin', 'sal', 'stk', 'apr', 'prj', 'hr', 'prt', 'mco', 'pay', 'pty'];
/* moment each job drops onto the sieves, as a fraction of the sieve scene's own clock */
const WHEN = [.00, .03, .06, .09, .12, .28, .31, .34, .53, .75];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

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
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.anisotropy = 4; return t;
}

/* the merchant's window: what every pearl and every piece of brass reflects */
function studio(renderer) {
  const s = new Scene(), pm = new PMREMGenerator(renderer);
  s.add(new Mesh(new SphereGeometry(20, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.10,.045,.035),vec3(.34,.30,.27),smoothstep(-.35,.9,n.y));c+=vec3(.30,.10,.05)*pow(max(0.,-n.y),1.5);gl_FragColor=vec4(c,1.);}' })));
  const panel = (w, h, x, y, z, r, g, b) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(r, g, b), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  for (const i of [-1, 1]) for (const j of [0, 1]) panel(3.1, 3.4, -7 + i * 1.75, 6.2 + j * 3.7, 6, 13, 12, 10.6);
  panel(9, 3, 9, 3, 5, 1.5, 1.15, .85); panel(12, 2, 0, 10, -8, 2.2, 2.3, 2.5);
  const t = pm.fromScene(s, .012, .1, 60).texture; pm.dispose(); return t;
}

export function createPearl(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(36, 1, .05, 120); scene.background = new Color('#062a30'); scene.fog = new Fog('#062a30', 6, 30);
  scene.environment = studio(renderer);
  const key = new DirectionalLight('#fff1dc', 2.6); key.castShadow = true; key.shadow.mapSize.setScalar(lite ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .03;
  const sc = key.shadow.camera; sc.left = sc.bottom = -7.5; sc.right = sc.top = 7.5; sc.near = 1; sc.far = 34; scene.add(key, key.target);
  const hemi = new HemisphereLight('#ffe9d2', '#3a0c10', .35); scene.add(hemi);
  const time = { value: 0 }, sets = { sea: new Group(), table: new Group(), light: new Group(), strand: new Group() }; Object.values(sets).forEach((g) => scene.add(g));
  const mesh = (g, m, parent, cast = true, recv = true) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; parent.add(o); return o; };

  /* ---- materials ---- */
  const nacre = (o = {}) => Object.assign(new MeshPhysicalMaterial({ color: '#d9cdc6', roughness: .3, metalness: .32, clearcoat: 1, clearcoatRoughness: .05, iridescence: 1, iridescenceIOR: 1.9, ...o }), { iridescenceThicknessMinimum: 330, iridescenceThicknessMaximum: 330 });
  const pearlM = nacre();
  const hammer = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = rnd(i) * w, y = rnd(i, 2) * h, r = 7 + rnd(i, 3) * 9; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, 'rgba(60,60,60,.5)'); g.addColorStop(1, 'rgba(150,150,150,0)'); c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } });
  hammer.repeat.set(6, 2);
  const brass = new MeshStandardMaterial({ color: '#c8963c', metalness: 1, roughness: .27, bumpMap: hammer, bumpScale: .7, side: DoubleSide }), brassP = new MeshStandardMaterial({ color: '#d2a24a', metalness: 1, roughness: .2 });
  const cordM = new MeshStandardMaterial({ color: '#4a49d8', roughness: .75 }), silk = new MeshStandardMaterial({ color: '#d9c9a6', roughness: .8 });
  const ball = new SphereGeometry(1, lite ? 24 : 36, lite ? 16 : 24), ballHi = new SphereGeometry(1, 96, 64);

  /* ================= sea ================= */
  const oyster = new Group(); sets.sea.add(oyster);
  const shellPt = (u, a, top) => {                                   // u: hinge to lip, a: fan angle
    const len = (1.62 + .24 * Math.cos(a) + .07 * Math.sin(a * 5 + (top ? 1 : 0)) + .035 * Math.sin(a * 13)) * u, side = Math.sin(a) * len * .92, fwd = Math.cos(a) * len;
    const dome = Math.sin(Math.pow(u, .62) * Math.PI) * (top ? .30 : .46) + (1 - u) * .05 + .045 * Math.sin(a * 6 + 1) * u * u;
    return [side, dome, fwd];
  };
  function shell(top, inner) {
    const U = lite ? 70 : 120, A = lite ? 90 : 150, p = [], uv = [], col = [], ix = [], s = top ? 1 : -1;
    for (let i = 0; i <= U; i++) for (let k = 0; k <= A; k++) {
      const u = i / U, a = (k / A - .5) * 3.5; let [x, y, z] = shellPt(u, a, top);
      if (inner) y -= .05 * Math.sin(u * Math.PI); else { const st = u * 15 + Math.sin(a * 4) * .35 + Math.sin(a * 11) * .14, f = st - Math.floor(st); y += .012 + (f * f * .075 + .03 + .02 * Math.sin(a * 24 + u * 9)) * Math.sin(Math.min(1, (1 - u) * 9) * Math.PI / 2); }
      p.push(x, y * s, z); uv.push(u, k / A); { const q = u * 1.5 + Math.sin(a * 1.7 + u * 3) * .32 + Math.sin(a * 5) * .05, e = Math.pow(u, 1.4) * .5; col.push(...[.02, .36, .68].map((o) => .80 + e * (.5 * Math.cos(6.283 * (q + o)) - .08))); }
    }
    const w = A + 1; for (let i = 0; i < U; i++) for (let k = 0; k < A; k++) { const a = i * w + k; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); if (inner) g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const rock = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5d5a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = ['rgba(28,38,34,.35)', 'rgba(150,140,110,.22)', 'rgba(70,96,84,.28)', 'rgba(110,70,70,.18)'][i % 4]; const x = rnd(i) * w, y = rnd(i, 4) * h; c.fillRect(x, y, 3 + rnd(i, 5) * 10, 8 + rnd(i, 6) * 46); } }, true);
  const shellOut = new MeshStandardMaterial({ map: rock, roughness: .92, side: DoubleSide }), shellIn = nacre({ color: '#ffffff', vertexColors: true, roughness: .3, metalness: 0, emissive: new Color('#5d7f86'), emissiveIntensity: .3, side: DoubleSide, clearcoatRoughness: .2, bumpMap: hammer, bumpScale: .25 });
  const lower = new Group(), upper = new Group(); mesh(shell(false, false), shellOut, lower); mesh(shell(false, true), shellIn, lower, false); mesh(shell(true, false), shellOut, upper); mesh(shell(true, true), shellIn, upper, false); oyster.add(lower, upper); oyster.position.set(0, .42, -.6);
  const seaPearl = mesh(ballHi, nacre(), sets.sea); seaPearl.scale.setScalar(.34);
  const bedU = { uTime: time, uDir: { value: dir }, uBg: { value: new Color('#062a30') } };
  const bed = new Mesh(new PlaneGeometry(60, 50, lite ? 120 : 200, lite ? 100 : 160).rotateX(-Math.PI / 2), new ShaderMaterial({ uniforms: bedU, vertexShader: `varying vec3 w;varying vec3 n;
    float h(vec2 p){return .16*sin(p.x*.9+sin(p.y*.7)*1.4)+.10*sin(p.y*1.7+p.x*.5)+.028*sin(p.x*7.+sin(p.y*3.)*2.5)+.35*smoothstep(4.,18.,length(p))*sin(p.x*.31+1.)*sin(p.y*.27);}
    void main(){vec3 p=position;float e=.05;p.y=h(p.xz);n=normalize(vec3(h(p.xz-vec2(e,0.))-h(p.xz+vec2(e,0.)),2.*e,h(p.xz-vec2(0.,e))-h(p.xz+vec2(0.,e))));w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float uTime,uDir;uniform vec3 uBg;varying vec3 w;varying vec3 n;
    float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}
    float ca(vec2 p){float t=uTime*.55;vec2 q=p;float c=0.;for(int i=0;i<4;i++){float k=float(i)+1.;q+=vec2(sin(q.y*1.3+t*(.7+.1*k))*.5,cos(q.x*1.4-t*.6)*.5);c+=1./(6.+90.*abs(sin(q.x*1.1+q.y*.6)*cos(q.y*1.2-q.x*.3)));}return c;}
    void main(){float l=max(0.,dot(normalize(n),normalize(vec3(-.3,1.,.45))));vec3 s=mix(vec3(.035,.10,.10),vec3(.15,.23,.19),l*l);s*=mix(.55,1.,smoothstep(-3.4,-.4,w.x*uDir));s*=.85+.3*ha(floor(w.xz*60.));s+=vec3(.20,.50,.44)*ca(w.xz*1.15)*mix(.55,1.35,smoothstep(-3.2,.2,w.x*uDir));
    float ao=smoothstep(.2,2.1,length((w.xz-vec2(0.,.35))*vec2(1.,1.05)));s*=mix(.28,1.,ao);float d=distance(w,cameraPosition);gl_FragColor=vec4(mix(s,uBg,smoothstep(5.,21.,d)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sets.sea.add(bed);
  const rays = new Mesh(new PlaneGeometry(26, 15), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: time, uA: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uTime,uA;varying vec2 u;void main(){vec2 p=vec2((u.x-.42)/(1.45-u.y),u.y);float r=0.;for(int i=0;i<4;i++){float k=float(i)+1.;r+=pow(.5+.5*sin(p.x*(9.+7.*k)+uTime*(.10+.05*k)*(mod(k,2.)*2.-1.)+k*2.),5.);}float e=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x);gl_FragColor=vec4(vec3(.32,.72,.66)*r*.16*pow(u.y,1.6)*e*uA,1.);}' })); rays.position.set(0, 6, -5); sets.sea.add(rays); const rays2 = new Mesh(rays.geometry, rays.material); rays2.position.set(0, 2.5, -9); rays2.scale.set(1.5, 1.2, 1); sets.strand.add(rays2);
  const motes = (n, sp, size, col, parent, y0 = 0) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(rnd(i) - .5) * sp, y0 + rnd(i, 2) * sp * .55, (rnd(i, 3) - .5) * sp], i * 3); const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); const dot = canvasTex(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }); const o = new Points(g, new PointsMaterial({ size, map: dot, color: col, transparent: true, opacity: .55, depthWrite: false, blending: AdditiveBlending })); parent.add(o); return o; };
  motes(lite ? 80 : 160, 16, .05, '#9fe0d2', sets.strand, -4); const plankton = motes(lite ? 160 : 340, 13, .045, '#9fe0d2', sets.sea);
  /* the diver's rope, the same blue cord that ends as the strand */
  const ropeC = new CatmullRomCurve3([[2.7, 12, -2.2], [2.55, 6, -2], [2.75, 2.6, -1.7], [2.5, .5, -1.3], [1.95, .12, -.35], [2.5, .08, .6], [3.4, .1, .4], [3.1, .06, -.5]].map((a) => new Vector3(...a)));
  const around = new Group(); sets.sea.add(around); mesh(new TubeGeometry(ropeC, 160, .045, 8), cordM, around); const lead = mesh(new SphereGeometry(.3, 24, 16), new MeshStandardMaterial({ color: '#51605c', roughness: .7 }), around); lead.position.set(2.42, .42, -1.2); lead.scale.set(.8, 1.15, .8);
  for (let i = 0; i < 26; i++) { const s = mesh(new SphereGeometry(1, 9, 7), new MeshStandardMaterial({ color: ['#33443e', '#4a4b3f', '#2b3b3a'][i % 3], roughness: 1 }), around); const a = rnd(i) * 6.28, r = 3 + rnd(i, 2) * 7; s.position.set(Math.cos(a) * r, .02, -Math.abs(Math.sin(a) * r) - 1.6); const k = .12 + rnd(i, 3) * .42; s.scale.set(k * 1.3, k * .7, k); s.rotation.y = a; }

  /* ================= table ================= */
  const foldY = (x, z) => { const e = clamp((Math.abs(z) - 3.4) / 5), n = Math.sin(x * .8 + z * .9 + Math.sin(z * .6) * 1.2) * .5 + Math.sin(x * 1.7 - z * .55 + 2) * .3; return n * (.05 + .55 * e * e) + e * .25; };
  const weave = canvasTex(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, v = 118 + ((x + y) % 4 < 2 ? 16 : -14) + rnd(i) * 40; d.data.set([v, v, v, 255], i * 4); } c.putImageData(d, 0, 0); }); weave.repeat.set(56, 26);
  const clothG = new PlaneGeometry(78, 34, lite ? 280 : 440, lite ? 120 : 190).rotateX(-Math.PI / 2); { const p = clothG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, foldY(p.getX(i) + 16, p.getZ(i))); clothG.computeVertexNormals(); }
  const cloth = mesh(clothG, new MeshPhysicalMaterial({ color: '#5e0610', roughness: .95, sheen: .55, sheenColor: new Color('#c02233'), sheenRoughness: .5, bumpMap: weave, bumpScale: .9, envMapIntensity: .4 }), sets.table, false);
  cloth.position.x = 16;

  /* the lot: six pearls, one per system */
  const lot = new InstancedMesh(ballHi, pearlM, 6); lot.castShadow = lot.receiveShadow = true; lot.frustumCulled = false; sets.table.add(lot);
  const lotAt = (i) => (portrait ? [(i % 2 ? 1 : -1) * .95 + (i / 2 | 0) * .1 - .1, ((i / 2 | 0) - 1) * 1.55] : [(i - 2.5) * 1.5, [.35, -.35, .2, -.25, .4, -.1][i]]);
  /* a merchant's agate weights lie beside them */
  const agateT = canvasTex(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const x = i % w / w * 6.283, y = (i / w | 0) / h, v = Math.sin(x) * 1.6 + Math.sin(x * 2 + 1) * .7 + y * 7 + Math.sin(y * 9 + x) * .6, b = Math.pow(.5 + .5 * Math.sin(v * 3.1), 9), k = .5 + .5 * Math.sin(v * 1.3); d.data.set([mix(58, 126, k) + b * 105, mix(22, 52, k) + b * 105, mix(14, 24, k) + b * 88, 255], i * 4); } c.putImageData(d, 0, 0); }, true);
  const agate = new MeshPhysicalMaterial({ map: agateT, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  const stoneG = new LatheGeometry(Array.from({ length: 19 }, (_, i) => { const a = (i / 18 - .5) * Math.PI, e = .62; return new Vector2(Math.pow(Math.max(0, Math.cos(a)), e) * .86, Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .8) * .5); }), lite ? 24 : 36);
  [[4.6, -2.2, .42], [5.5, -1.75, .3], [5.05, -1.35, .2], [-5.2, -2.4, .34], [-5.9, -1.9, .22]].forEach(([x, z, s], i) => { const o = mesh(stoneG, agate, sets.table); o.scale.setScalar(s); o.position.set(x, foldY(x, z) + s * .5, z); o.rotation.y = i; });

  /* the sieves */
  const slot = (j) => { const row = j < 3 ? 0 : j < 7 ? 1 : 2, c = row === 1 ? j - 3 : row ? j - 7 : j, n = row === 1 ? 4 : 3; return [(c - (n - 1) / 2) * .46, (row - 1) * .43]; };
  const HOLE = .148;
  const holesT = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.fillStyle = '#000'; const P = (v) => (v / 2 + .5) * w; const big = JOBS.map((_, j) => slot(j)); big.forEach(([x, z]) => { c.beginPath(); c.arc(P(x), P(z), HOLE * w / 2, 0, 7); c.fill(); });
    for (let r = -14; r <= 14; r++) for (let q = -14; q <= 14; q++) { const x = (q + (r & 1) * .5) * .084, z = r * .073; if (Math.hypot(x, z) > .92 || big.some(([a, b]) => Math.hypot(a - x, b - z) < HOLE + .045)) continue; c.beginPath(); c.arc(P(x), P(z), .017 * w / 2, 0, 7); c.fill(); } });
  const plateG = new CircleGeometry(1, 64).rotateX(-Math.PI / 2); { const p = plateG.attributes.position, u = plateG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2 + .5, .5 - p.getZ(i) / 2); }
  const plateM = new MeshStandardMaterial({ color: '#cf9f49', metalness: 1, roughness: .33, alphaMap: holesT, alphaTest: .5, side: DoubleSide });
  const wallG = new LatheGeometry([[.965, 0], [1, 0], [1.03, .06], [1.035, .3], [1.055, .4], [1.085, .43], [1.085, .47], [1.045, .48], [1.01, .45], [1.0, .3], [.985, .05], [.965, 0]].map((a) => new Vector2(...a)), lite ? 48 : 84);
  const sieves = opt.grades.map(() => { const g = new Group(); mesh(wallG, brass, g); mesh(plateG, plateM, g); sets.table.add(g); return g; });
  const NP = 60, jobs = new InstancedMesh(ball, nacre(), NP); jobs.castShadow = jobs.receiveShadow = true; jobs.frustumCulled = false; sets.table.add(jobs);
  const WHITE = new Color('#ffffff'), BLUE = new Color('#5a58f0'), PINK = new Color('#ffd9c8'), tint = new Color();
  const sieveAt = (i) => (portrait ? [(SIEVE_X + (i % 2 ? 1.58 : -1.58)) * dir, ((i / 2 | 0) - 1) * 2.95] : [(SIEVE_X + ((i % 3) - 1) * 2.9) * dir, (i < 3 ? -1 : 1) * 1.98 - .25]);
  const HY = 1.0, tmp = new Object3D();
  let counts = [];
  function sift(s) {
    counts = opt.grades.map(() => 0);
    opt.grades.forEach((gr, i) => {
      const [cx, cz] = sieveAt(i); let shake = 0, out = 0;
      JOBS.forEach((_, j) => {
        const g = gr[j], p = (s - WHEN[j] - i * .006 - rnd(i * 10 + j) * .012) / .075, [ox, oz] = slot(j), r = g === 2 ? .186 : g === 1 ? .158 : .13;
        const seat = HY + (g === 2 ? Math.sqrt(r * r - HOLE * HOLE) : g === 1 ? .012 : .10);
        let x = cx + ox * dir, y = seat, z = cz + oz, k = out; if (!g) out++;
        if (p < 1) { const q = clamp(p); y = mix(5.2, seat, q * q); if (p <= 0) y = 60; }
        else if (g < 2) {
          const b = clamp((p - 1) / .5); if (p < 1.6) y = seat + Math.abs(Math.sin(b * 9)) * .1 * (1 - b);
          if (!g) { const f = clamp((p - 1.55) / .45), o = ease(clamp((p - 1.95) / 1.0)); y = mix(y, r + foldY(x * dir, z) + .01, f * f); const tx = cx + (k - 1.0) * .36 * dir, tz = cz + (portrait ? 1.42 : 1.5) + (k % 2) * .06; x = mix(x, tx, o); z = mix(z, tz, o); if (o > 0) y = r + foldY(x * dir, z) + .01; }
        } else if (p < 1.8) y = seat + Math.abs(Math.sin((p - 1) * 8)) * .16 * (1.8 - p);
        if (p > .9 && p < 2.1) shake = Math.max(shake, Math.sin((p - .9) / 1.2 * Math.PI));
        if (p >= 1 && g === 2) counts[i]++;
        tmp.position.set(x, y, z); tmp.scale.setScalar(p <= 0 ? .0001 : r); tmp.rotation.set(p * 1.5, i + j, 0); tmp.updateMatrix(); jobs.setMatrixAt(i * 10 + j, tmp.matrix);
        const hot = j >= 8 ? clamp(p * 4) * (1 - clamp((s - WHEN[j] - .19) / .03)) : 0; jobs.setColorAt(i * 10 + j, tint.copy(g === 1 ? PINK : WHITE).lerp(BLUE, hot));
      });
      const a = reduced ? 0 : shake * .022; sieves[i].position.set(cx + Math.sin(time.value * 46 + i) * a, HY + Math.sin(time.value * 1.1 + i) * .008, cz + Math.cos(time.value * 39 + i) * a * .6);
    });
    jobs.instanceMatrix.needsUpdate = true; if (jobs.instanceColor) jobs.instanceColor.needsUpdate = true;
  }

  /* the scale */
  const scale = new Group(); sets.table.add(scale); const SPAN = 1.75;
  mesh(new LatheGeometry([[0, 0], [.95, 0], [1.0, .06], [.93, .14], [.55, .2], [.3, .34], [.16, .5], [.1, .8], [.085, 1.7], [.13, 1.78], [.085, 1.86], [.075, 3.2], [.12, 3.27], [.16, 3.36], [.1, 3.46], [.05, 3.6], [.07, 3.68], [0, 3.76]].map((a) => new Vector2(...a)), 56), brassP, scale);
  const beam = new Group(); beam.position.y = 3.36; scale.add(beam);
  for (const s of [-1, 1]) { const b = mesh(new CylinderGeometry(.03, .075, SPAN, 16).rotateZ(-s * Math.PI / 2), brassP, beam); b.position.x = s * SPAN / 2; const e = mesh(ball, brassP, beam); e.scale.setScalar(.075); e.position.x = s * SPAN; }
  const ptr = mesh(new CylinderGeometry(.008, .03, .62, 10), brassP, beam); ptr.position.y = -.36; const hub = mesh(new CylinderGeometry(.15, .15, .2, 28).rotateX(Math.PI / 2), brassP, beam);
  const panG = new LatheGeometry([[0, 0], [.4, .02], [.7, .09], [.87, .2], [.9, .23], [.875, .245], [.68, .12], [.4, .05], [0, .03]].map((a) => new Vector2(...a)), 56), HANG = 2.05;
  const pans = [-1, 1].map(() => { const g = new Group(); const p = mesh(panG, brass, g); p.position.y = -HANG; for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5, A = new Vector3(0, 0, 0), B = new Vector3(Math.cos(a) * .87, -HANG + .23, Math.sin(a) * .87), c = mesh(new CylinderGeometry(.011, .011, A.distanceTo(B), 6), silk, g); c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), B.clone().sub(A).normalize()); } scale.add(g); return g; });
  const NS = 24, stones = [0, 1].map(() => { const m = new InstancedMesh(stoneG, agate, NS); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scale.add(m); return m; });
  const spot = (k) => { const l = Math.floor(k / 7), q = k % 7, a = q * 1.047 + l * .5; return q === 6 ? [0, l, 0] : [Math.cos(a) * .41, l, Math.sin(a) * .41]; };
  let load = { a: 5, b: 18, tilt: .5 }, cur = { a: 5, b: 18, tilt: 0 };
  function weigh(dt, amt) {
    const k = reduced || !dt ? 1 : 1 - Math.exp(-dt * 3.4); cur.a = mix(cur.a, load.a, k); cur.b = mix(cur.b, load.b, k); cur.v = (cur.v || 0); const want = load.tilt * amt;
    if (reduced || !dt) { cur.tilt = want; cur.v = 0; } else { cur.v += ((want - cur.tilt) * 26 - cur.v * 4.6) * dt; cur.tilt += cur.v * dt; }
    const t = clamp(cur.tilt, -.36, .36) * dir; beam.rotation.z = t;
    pans.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(Math.cos(t) * SPAN * s, 3.36 + Math.sin(t) * SPAN * s, 0); const mine = (i === 0) === (dir > 0), n = (mine ? cur.a : cur.b) * clamp(amt * 1.4), m = stones[i];
      for (let q = 0; q < NS; q++) { const f = clamp(n - q), [x, l, z] = spot(q); tmp.position.set(g.position.x + x, g.position.y - HANG + .15 + l * .2 + (1 - f) * 1.1, z); tmp.scale.setScalar(f <= 0 ? .0001 : .225 * Math.min(1, f * 3)); tmp.scale.y *= .86; tmp.rotation.set(0, q * 1.7, 0); tmp.updateMatrix(); m.setMatrixAt(q, tmp.matrix); } m.instanceMatrix.needsUpdate = true; });
  }

  /* ================= light ================= */
  const lamp = { uTime: time, uRing: { value: 0 }, uLit: { value: 1 } };
  const big = new Mesh(new SphereGeometry(1, 128, 96), new ShaderMaterial({ uniforms: lamp, vertexShader: 'varying vec3 n;varying vec3 v;varying vec3 o;void main(){vec4 p=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);o=position;v=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uTime,uRing,uLit;varying vec3 n;varying vec3 v;varying vec3 o;
    float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 N=normalize(n),V=normalize(v);float c=max(0.,dot(N,V)),d=sqrt(max(0.,1.-c*c));float w=d+(ns(o*2.3)-.5)*.055+(ns(o*7.)-.5)*.012;
    float lines=.5+.5*sin(w*330.+ns(o*3.)*3.);
    vec3 deep=vec3(.50,.10,.07),mid=vec3(1.05,.42,.20),pale=vec3(1.5,1.08,.74);vec3 col=mix(mix(pale,mid,smoothstep(.0,.6,w)),deep,smoothstep(.5,.93,w));col*=.93+.10*lines;col*=.82+.36*ns(o*1.7+3.);
    float L=clamp((.86-w)/.2,0.,3.999);float id=floor(L);float seam=smoothstep(.10,.0,fract(L))*step(w,.86);col+=vec3(1.,.55,.28)*seam*.55;
    float on=1.-smoothstep(.0,.55,abs(id-(uRing-1.)));float any=smoothstep(.2,.8,uRing);float inside=step(w,.87);col*=mix(1.,mix(.26,1.5,on),any*inside);col*=mix(1.,.5,any*(1.-inside));
    float irr=pow(1.-c,3.);col+=irr*vec3(1.5,.62,.28)*1.1;vec3 ir=.5+.5*cos(6.283*(vec3(0.,.33,.67)+d*2.+ns(o*1.5)*.6));col+=(ir-.5)*smoothstep(.35,.95,d)*.05;
    vec3 R=reflect(-V,N);vec3 wx=normalize(vec3(-.55,.55,.63)),ux=normalize(cross(vec3(0.,1.,0.),wx)),vx=cross(wx,ux);vec2 q=vec2(dot(R,ux),dot(R,vx));float pn=smoothstep(.20,.17,abs(q.x))*smoothstep(.25,.22,abs(q.y))*smoothstep(.012,.03,abs(q.x))*smoothstep(.012,.03,abs(q.y))*step(0.,dot(R,wx));col+=pn*vec3(1.,.93,.84)*.42;
    gl_FragColor=vec4(col*uLit,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sets.light.add(big);
  const glow = new Mesh(new PlaneGeometry(16, 16), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: time }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uTime;varying vec2 u;void main(){float r=length(u);float f=.96+.04*sin(uTime*7.)*sin(uTime*3.1);float g=exp(-r*5.2)*2.3+exp(-r*2.1)*.35;g*=smoothstep(1.,.55,r);gl_FragColor=vec4(vec3(1.,.56,.24)*g*f,1.);}' })); glow.position.set(0, 0, -2.2); sets.light.add(glow);
  const dust = motes(lite ? 90 : 200, 9, .035, '#ffbf80', sets.light, -2.4);

  /* ================= strand ================= */
  const BEADS = 46, GAP = .86, strandM = new InstancedMesh(lite ? ball : ballHi, nacre(), BEADS); strandM.castShadow = true; strandM.frustumCulled = false; sets.strand.add(strandM);
  const sag = (x) => .0085 * x * x, cordPts = []; for (let i = 0; i <= 60; i++) { const x = (i / 60 - .5) * 48; cordPts.push(new Vector3(x, sag(x), 0)); }
  mesh(new TubeGeometry(new CatmullRomCurve3(cordPts), 240, .06, 8), cordM, sets.strand);
  const letC = document.createElement('canvas'); letC.width = 2048; letC.height = 512; const letT = new CanvasTexture(letC); letT.colorSpace = SRGBColorSpace; letT.anisotropy = 4;
  const letG = new BufferGeometry(), LN = 30; { const p = [], u = [], ix = []; for (let i = 0; i < LN; i++) { p.push(-.33, -.33, 0, .33, -.33, 0, .33, .33, 0, -.33, .33, 0); const c = i % 16, r = i / 16 | 0, U = c / 16, V = 1 - r / 4; u.push(U, V - .25, U + 1 / 16, V - .25, U + 1 / 16, V, U, V); ix.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4)); } letG.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); letG.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); letG.setIndex(ix); }
  const letters = new Mesh(letG, new MeshBasicMaterial({ map: letT, transparent: true, depthWrite: false, toneMapped: false })); letters.frustumCulled = false; letters.renderOrder = 3; sets.strand.add(letters);
  let name = 'your-company', slide = 0;
  function writeName(s) {
    name = (s || 'your-company').slice(0, LN); const c = letC.getContext('2d'); c.clearRect(0, 0, 2048, 512); c.fillStyle = '#25233f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 100px "Readex Pro", system-ui, sans-serif';
    [...name].forEach((ch, i) => c.fillText(ch, (i % 16) * 128 + 64, (i / 16 | 0) * 128 + 66)); letT.needsUpdate = true;
  }
  function string(s) {
    const n = name.length, first = -(n - 1) / 2, half = BEADS / 2 | 0, pos = letG.attributes.position;
    for (let i = 0; i < BEADS; i++) {                                 // beads run in from both ends and close up in the middle
      const base = (i - half) + (n % 2 ? 0 : .5), out = Math.sign(base || 1) * (1 - ease(clamp(s * 1.6 - Math.abs(base) * .035))) * 24, x = base * GAP + out, r = Math.abs(base) <= -first + .01 ? .425 : .36 + .03 * Math.sin(i * 2.3);
      tmp.position.set(x, sag(x), 0); tmp.scale.setScalar(r); tmp.rotation.set(x, i, 0); tmp.updateMatrix(); strandM.setMatrixAt(i, tmp.matrix);
      const k = Math.round(base - first); if (Math.abs(base) <= -first + .01 && k >= 0 && k < LN) for (let q = 0; q < 4; q++) pos.setXYZ(k * 4 + q, x + (q === 1 || q === 2 ? .31 : -.31), sag(x) + (q > 1 ? .31 : -.31), .43);
    }
    for (let k = n; k < LN; k++) for (let q = 0; q < 4; q++) pos.setXYZ(k * 4 + q, 0, -99, 0);
    pos.needsUpdate = true; strandM.instanceMatrix.needsUpdate = true;
  }

  /* ---- the cut: a pearl's skin filling the frame ---- */
  const veil = { uP: { value: 0 }, uTime: time, uAsp: { value: 1 } }, veilS = new Scene(), veilC = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veilM = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: veil, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform float uP,uTime,uAsp;varying vec2 u;void main(){vec2 p=u*vec2(uAsp,1.);float R=length(vec2(uAsp,1.))*1.08;float q=abs(uP);float r=length(p);float rad=R*q;if(r>rad)discard;float d=r/max(rad,.001);float c=sqrt(max(0.,1.-d*d));
    vec3 a=vec3(.93,.90,.86),b=vec3(.80,.70,.68);vec3 col=mix(b,a,smoothstep(0.,.9,c));vec3 ir=.5+.5*cos(6.283*(vec3(.02,.35,.66)+d*1.1+sin(p.x*1.4+uTime*.3)*.08+p.y*.12));col*=.80+.20*c;col+=(ir-.5)*(.035+.20*pow(1.-c,2.));
    float s=smoothstep(.42,.0,length((p/max(rad,.001)-vec2(-.34,.42))*vec2(1.,1.2)));col+=s*.07;float al=smoothstep(1.,.985,d);gl_FragColor=vec4(col,al);}` })); veilS.add(veilM);

  /* ---- track ---- */
  let keys = [], segs = [], vh = 800, scroll = 0, goal = 0, portrait = false, quality = 1, now = null;
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6) * quality); renderer.setSize(w, h, false); cam.aspect = w / h; veil.uAsp.value = w / h; return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; vh = h; let prev = {}; segs = [];
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null);
    keys.forEach((k) => { const fresh = !!k.set; k.set = k.set || prev.set; k.bg = k.bg || prev.bg; const c = new Color(k.bg); k.br = c.r; k.bgG = c.g; k.bb = c.b; for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; if (fresh) segs.push({ set: k.set, jump: !!k.jump, cut: k.jump ? k.y : resolve(k.at[0], 0), keys: [] }); segs[segs.length - 1].keys.push(k); });
    segs.forEach((g) => { const xs = g.keys.map((k) => k.y); g.curves = {}; [...Object.keys(CHANNELS), 'br', 'bgG', 'bb'].forEach((ch) => { g.curves[ch] = track(xs, g.keys.map((k) => k[ch])); }); });
    for (let i = 0; i < 6; i++) lotY[i] = 0;
  }
  const lotY = [], at = (g, y) => { const s = { set: g.set }; for (const k in g.curves) s[k] = g.curves[k](y); return s; };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = new Vector3();
  let camLen = 12;
  function pose(s, dt) {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    for (const k in sets) sets[k].visible = s.set === k;
    scene.background.setRGB(s.br, s.bgG, s.bb); scene.fog.color.copy(scene.background); scene.fog.near = s.fn; scene.fog.far = s.ff; bedU.uBg.value.copy(scene.background);
    let pz = s.pz; if (s.set === 'strand') { camLen = mix(camLen, clamp(name.length + 3.2, 11, 26), dt ? 1 - Math.exp(-dt * 4) : 1); pz = Math.max(portrait ? 7.5 : 8.5, camLen * GAP / 2 / Math.tan(s.fov * Math.PI / 360) / cam.aspect); }
    cam.position.set(s.px * dir + mouse.x * s.sway, s.py - mouse.y * s.sway * .5, pz); look.set(s.lx * dir + mouse.x * s.sway * .2, s.ly, s.lz); cam.lookAt(look); /* squarer screens keep the same width of picture */ const sq = portrait || s.set === 'strand' ? 1 : Math.max(1, 1.62 / cam.aspect); cam.fov = sq > 1 ? Math.atan(Math.tan(s.fov * Math.PI / 360) * sq) * 360 / Math.PI : s.fov;
    cam.setViewOffset(W, H, -s.sh * W * dir, -s.sv * H, W, H); cam.updateMatrixWorld();
    key.target.position.copy(look); key.position.set(look.x + s.kx * dir, look.y + s.ky, look.z + s.kz); key.target.updateMatrixWorld(); key.intensity = s.key; hemi.intensity = s.hemi; scene.environmentIntensity = s.env;
    key.color.set(s.set === 'sea' ? '#bff3e2' : '#fff1dc');

    if (s.set === 'sea') {
      around.scale.x = dir;
      const o = s.open, br = reduced ? 0 : Math.sin(time.value * .8) * .012; upper.rotation.x = -(o + br) * 1.05 - .02; lower.rotation.x = .02; oyster.rotation.set(-.05, -.28 * dir, .04);
      seaPearl.position.set(.02, .42 - .02 + s.lift, .34 + s.lift * .05); seaPearl.rotation.y = time.value * .1; plankton.position.y = Math.sin(time.value * .2) * .3; plankton.rotation.y = time.value * .01; rays.quaternion.copy(cam.quaternion); rays.position.set(cam.position.x, cam.position.y + 3, cam.position.z - 14);
    } else if (s.set === 'table') {
      for (let i = 0; i < 6; i++) { const [x, z] = lotAt(i), q = clamp(s.lot * 6 - i * .7), f = i === 2 && !portrait || i === 2 ? 1 : q, r = .46, b = f < 1 ? 0 : 0, y = foldY(x, z) + r - .03 + (1 - f * f) * 7 + b; tmp.position.set(x * dir, i === 2 ? foldY(x, z) + r - .03 : y, z); tmp.scale.setScalar(i === 2 || q > 0 ? r : .0001); tmp.rotation.set(0, i, 0); tmp.updateMatrix(); lot.setMatrixAt(i, tmp.matrix); lotY[i] = i === 2 ? 1 : q; } lot.instanceMatrix.needsUpdate = true;
      sift(s.sift); scale.position.set(SCALE_X * dir, foldY(SCALE_X, 0) - .02, 0); cloth.position.x = 16 * dir; cloth.scale.x = dir; weigh(dt, s.weigh);
    } else if (s.set === 'light') { lamp.uRing.value = s.ring; big.rotation.y = time.value * .05 + s.ring * .25; dust.rotation.y = time.value * .015; glow.scale.setScalar(1 + s.ring * .03); }
    else { slide = s.str; string(slide); }
  }
  const IN = .34;                                                     // half-length of a cut, in screens
  function render(y, dt, plain) {
    if (!segs.length) return; time.value += reduced ? 0 : dt;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    let i = 0; segs.forEach((g, k) => { if (y >= g.cut - .5) i = k; }); now = at(segs[i], y); pose(now, dt); renderer.render(scene, cam);
    let p = 0; if (!plain) segs.forEach((g, k) => { if (!k || g.jump) return; const q = Math.abs(y - g.cut) / vh; if (q < IN) p = Math.max(p, ease(1 - q / IN) * 1.0); });
    if (p > .001) { veil.uP.value = Math.min(1, p * 1.12); renderer.autoClear = false; renderer.render(veilS, veilC); renderer.autoClear = true; }
  }
  let raf = 0, on = true, last = 0, slow = 0;
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!on) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016), real = (t - last) / 1000; last = t;
    scroll += (goal - scroll) * (reduced ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - scroll) < .3) scroll = goal; render(scroll, dt);
    if (real > .030) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .55) { quality -= .15; slow = 0; size(); }
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  writeName('');
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0, true); render(y, 0, true); },
    async warm() { for (const k in sets) { for (const q in sets) sets[q].visible = q === k; await renderer.compileAsync(scene, cam); } }, setDir(d) { dir = d; bedU.uDir.value = d; }, writeName, load(v) { load = v; },
    project(x, y, z) { const v = new Vector3(x * dir, y, z).project(cam); return { x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight }; },
    lotAt(i) { const [x, z] = lotAt(i); return [x, .95, z, lotY[i]]; }, sieveAt(i) { const [x, z] = sieveAt(i); return [x * dir, HY + .48, z - 1.06]; }, panAt(mine) { const g = pans[(mine ? 0 : 1) ^ (dir < 0 ? 1 : 0)]; return [(SCALE_X * dir + g.position.x) * dir, g.position.y - HANG, .95]; },
    get counts() { return counts; }, get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); },
  };
}
