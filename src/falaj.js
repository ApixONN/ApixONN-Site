/* The pricing page's film: a falaj (stone water channel) runs from a spring past one garden per plan. One palm is one person.
   One world, one camera, one day: dawn at the spring, night at the visitor's own channel. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, Object3D, Vector3, SphereGeometry, PlaneGeometry, CylinderGeometry, BoxGeometry, LatheGeometry, Vector2,
  IcosahedronGeometry, BufferGeometry, BufferAttribute, CatmullRomCurve3, MeshStandardMaterial, ShaderMaterial, MeshBasicMaterial, PointsMaterial, Points, DirectionalLight, HemisphereLight,
  CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide, AdditiveBlending, Sphere,
} from 'three';
import { TRACK, CHANNELS, PLOTS, GROVE, SUN_X, NAME_X, END_X } from './falaj-track.js';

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
/* the day: sky above, sky at the horizon, sunlight, its strength, sky fill, sun height and bearing (degrees), stars */
const DAY = [
  [0, '#4a62a0', '#f2a87c', '#ffa368', 2.3, 1.0, 9, -58, .12],
  [.14, '#5a8fc8', '#f6c99a', '#ffc58c', 3.0, 1.15, 20, -50, 0],
  [.35, '#3f8ccb', '#eedcbc', '#ffe6bf', 3.6, 1.3, 40, -36, 0],
  [.52, '#2f7fc6', '#dfe4d6', '#fff3dc', 3.8, 1.35, 60, -14, 0],
  [.70, '#3f79b4', '#f3cd92', '#ffd08a', 3.6, 1.15, 34, 34, 0],
  [.80, '#46609f', '#f8ab62', '#ffb873', 3.0, 1.3, 9.5, 17, 0],
  [.90, '#3a3272', '#e2644a', '#ff9a68', 2.2, 1.25, 4.2, 11, .15],
  [1, '#060c26', '#1b2a5c', '#a9c0ff', 1.9, .95, 48, -28, 1],
].map(([t, a, b, c, ...r]) => ({ t, a: new Color(a), b: new Color(b), c: new Color(c), r }));

export function createFalaj(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = .92; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(38, 1, .1, 420); scene.fog = new Fog('#f2a87c', 14, 90);
  /* everything stands in one group, mirrored for right-to-left pages (materials are double sided so nothing turns inside out) */
  const world = new Group(); scene.add(world);
  const sun = new DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const hemi = new HemisphereLight('#fff', '#a8683c', 1); scene.add(hemi);
  const time = { value: 0 }, sky = { uTop: { value: new Color() }, uLow: { value: new Color() }, uSun: { value: new Color() }, uDir: { value: new Vector3(0, 1, 0) }, uNight: { value: 0 }, uTime: time };
  const mesh = (g, m, cast = true, recv = true, parent = world) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; parent.add(o); return o; };
  const NOISE = 'float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}';

  /* ---- sky ---- */
  const dome = new Mesh(new SphereGeometry(300, 40, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: sky, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uTop,uLow,uSun,uDir;uniform float uNight,uTime;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(uLow,uTop,pow(smoothstep(-.02,.62,h),.62));float s=max(0.,dot(n,uDir));
    c+=uSun*(pow(s,7.)*.20+pow(s,60.)*.35)*(1.-uNight*.8);float disc=smoothstep(.99935,.9996,s);c=mix(c,mix(vec3(1.6,1.35,1.),vec3(1.15,1.2,1.3),uNight),disc);
    float cl=no(vec2(n.x/(h+.16)*1.3+uTime*.004,n.z/(h+.16)*3.6))*.6+no(vec2(n.x/(h+.16)*3.1,n.z/(h+.16)*8.))*.4;c=mix(c,mix(uLow,uSun,.45)*1.08,smoothstep(.56,.86,cl)*smoothstep(.03,.2,h)*.34*(1.-uNight*.9));
    vec2 g=vec2(atan(n.x,-n.z)*46.,asin(clamp(n.y,-1.,1.))*46.);vec2 id=floor(g);float r=ha(id);vec2 q=fract(g)-.5-(vec2(ha(id+3.),ha(id+7.))-.5)*.6;c+=vec3(.8,.88,1.)*uNight*step(.86,r)*smoothstep(.10,.0,length(q))*(.5+.5*sin(uTime*(1.+r*2.)+r*90.))*(r-.80)*7.*smoothstep(.02,.25,h);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  /* ---- far mountains, three layers of haze ---- */
  const ridges = [[-150, 46, .34, '#6f5a78', 3], [-112, 27, .56, '#7d5148', 9], [-84, 13, .76, '#8f5330', 21]].map(([z, amp, k, col, seed]) => {
    const p = [], ix = [], N = 520, X0 = -170, X1 = 350; for (let i = 0; i <= N; i++) { const x = mix(X0, X1, i / N); let h = 0, a = 1, f = .022; for (let o = 0; o < 5; o++) { h += (1 - Math.abs(Math.sin(x * f + seed * (o + 1.3) + .6 * Math.sin(x * f * .37 + seed)))) * a; a *= .48; f *= 2.13; } const y = Math.max(.6, amp * (.10 + h * .62) * (.72 + .3 * Math.sin(x * .013 + seed))); p.push(x, -3, z, x, y, z - 4 * rnd(i, seed)); if (i < N) { const b = i * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); const m = new MeshBasicMaterial({ fog: false, side: DoubleSide }), o = mesh(g, m, false, false); o.frustumCulled = false; return { m, k, rock: new Color(col) };
  });

  /* ---- sand ---- */
  const PATH = new CatmullRomCurve3([[-10, -44], [-5, -36], [-9.5, -27], [-3.5, -19], [-5.5, -12], [-.5, -6.2], [1.2, -2], [6, 1.6], [13, 2.1], [21, 1.5], [30, 2.1], [40, 1.7], [50, 2.2], [62, 1.6], [76, 2.1], [92, 1.6], [106, 2.1], [118, 1.8], [132, 1.5], [146, 2.0], [160, 2.6], [170, 4.0], [180, 4.2], [END_X, 3.4]].map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal');
  const SEG = lite ? 620 : 900, pts = PATH.getSpacedPoints(SEG), LEN = PATH.getLength(), S0 = (() => { let b = 0; pts.forEach((p, i) => { if (p.x < 6) b = i; }); return b / SEG * LEN; })();
  const sAtX = (x) => { let b = SEG; for (let i = Math.floor(S0 / LEN * SEG); i <= SEG; i++) if (pts[i].x >= x) { b = i; break; } return b / SEG * LEN; };
  const flat = (x, z) => { let d = 1; const zone = (cx, hx, z0, z1) => { const q = Math.max(Math.abs(x - cx) - hx, z0 - z, z - z1, 0); d = Math.min(d, sstep(0, 9, q)); }; zone(100, 110, -7, 8); PLOTS.forEach((p) => zone(p.x, p.cols * p.gap / 2 + 1, -p.rows * p.gap - 2, 6)); zone(GROVE.x, 12, -16, 6); zone(-5, 7, -46, 8); return d; };
  const H = (x, z) => { const f = flat(x, z), n = Math.sin(x * .11 + Math.sin(z * .09) * 1.6) * .5 + .5, r = Math.sin(x * .05 - z * .13 + 1.4) * .5 + .5; return f * (n * n * 2.4 + r * 1.9) * sstep(46, 12, z) + Math.sin(x * .7 + z * .4) * .03; };
  const sandG = new PlaneGeometry(330, 110, lite ? 330 : 560, lite ? 100 : 170).rotateX(-Math.PI / 2); { const p = sandG.attributes.position, c = new Float32Array(p.count * 3), A = new Color('#d8a672'), B = new Color('#c48c58'), q = new Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 85, z = p.getZ(i) - 32; p.setXYZ(i, x, H(x, z), z); q.copy(A).lerp(B, .5 + .5 * Math.sin(x * .13 + z * .21 + Math.sin(z * .3) * 2)); c.set([q.r, q.g, q.b], i * 3); } sandG.setAttribute('color', new BufferAttribute(c, 3)); sandG.computeVertexNormals(); }
  const ripple = canvasTex(512, 512, (c, w, h) => { const d = c.createImageData(w, h), T = Math.PI * 2; for (let i = 0; i < w * h; i++) { const x = i % w / w, y = (i / w | 0) / h, v = Math.sin(T * (y * 16 + Math.sin(T * x) * .7 + Math.sin(T * (x * 3 + y)) * .18)) * .5 + .5, g = rnd(i); const k = 90 + v * 95 + g * 46; d.data.set([k, k, k, 255], i * 4); } c.putImageData(d, 0, 0); }); ripple.repeat.set(66, 22);
  const sandM = new MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: ripple, bumpScale: 1.5, side: DoubleSide }); mesh(sandG, sandM, false).frustumCulled = false;

  /* ---- plaster: the channel, garden walls, houses ---- */
  const plasterT = canvasTex(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 205 + (rnd(i) - .5) * 38; d.data.set([v, v * .985, v * .96, 255], i * 4); } c.putImageData(d, 0, 0); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(120,70,40,.10)' : 'rgba(255,246,226,.16)'; const x = rnd(i, 2) * w, y = rnd(i, 3) * h; c.beginPath(); c.ellipse(x, y, 6 + rnd(i, 4) * 22, 2 + rnd(i, 5) * 7, rnd(i, 6) * 3, 0, 7); c.fill(); } }, true);
  const plaster = new MeshStandardMaterial({ map: plasterT, color: '#e8c196', roughness: .95, side: DoubleSide, bumpMap: plasterT, bumpScale: 1.2 });
  const frame = (list, i) => { const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [-(b.z - a.z) / l, (b.x - a.x) / l]; };
  /* sweep a cross-section [offset, height] along a line of points */
  function sweep(list, prof, vStep) {
    const p = [], uv = [], ix = [], w = prof.length; let s = 0; list.forEach((q, i) => { if (i) s += q.distanceTo(list[i - 1]); const [nx, nz] = frame(list, i), wob = Math.sin(s * 1.9) * .012 + Math.sin(s * 5.3) * .008; prof.forEach(([o, y], k) => { p.push(q.x + nx * (o + Math.sign(o) * wob), y > .05 ? y + wob : y, q.z + nz * (o + Math.sign(o) * wob)); uv.push(k * .3, s * vStep); }); });
    for (let i = 0; i < list.length - 1; i++) for (let k = 0; k < w - 1; k++) { const a = i * w + k; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const wall = (w, h) => [[-w - .36, -.05], [-w - .26, h * .85], [-w - .2, h], [-w - .04, h], [-w, h * .9], [-w, .02]], both = (w, h) => [wall(w, h), wall(w, h).map(([a, b]) => [-a, b])];
  const waterU = { ...sky, uFlow: { value: 0 }, uLen: { value: LEN } }, flows = [];
  const waterM = (own) => new ShaderMaterial({ side: DoubleSide, uniforms: { ...waterU, uFlow: own || waterU.uFlow }, vertexShader: 'attribute vec2 sv;varying vec2 u;varying vec3 w;void main(){u=sv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `uniform float uTime,uFlow,uNight;uniform vec3 uTop,uLow,uSun,uDir;varying vec2 u;varying vec3 w;${NOISE}
    void main(){float e=uFlow-u.x+(no(vec2(u.y*5.,uTime*2.))-.5)*.5-abs(u.y)*abs(u.y)*.5;if(e<0.)discard;float t=uTime*1.6;
    float a=no(vec2(u.x*1.1-t*.8,u.y*3.4+sin(u.x*.8)*.5)),b=no(vec2(u.x*2.6-t*1.5+7.,u.y*8.+sin(u.x*1.3-t*.4)));vec3 n=normalize(vec3((a-.5)*.16+(b-.5)*.12,1.,(b-.5)*.20+(a-.5)*.10));vec3 v=normalize(cameraPosition-w);
    float f=.10+.90*pow(1.-max(0.,dot(n,v)),3.2);vec3 deep=mix(vec3(.010,.175,.185),vec3(.004,.05,.09),uNight),sk=mix(uLow,uTop,smoothstep(.1,.75,reflect(-v,n).y));vec3 c=mix(deep*(.8+.5*a),sk,f*.55);
    float g=pow(max(0.,dot(reflect(-uDir,n),v)),90.);c+=uSun*g*1.5;c+=mix(vec3(.05,.32,.30),vec3(.02,.22,.32),uNight)*pow(b,3.)*.55;float ed=smoothstep(.72,1.,abs(u.y)+(a-.5)*.2);c=mix(c,vec3(.78,.88,.84)*mix(1.,.2,uNight),ed*.34);
    float fr=smoothstep(1.3,.0,e)*(.55+.45*b);c=mix(c,vec3(.94,.97,.95)*mix(1.,.35,uNight),fr*.85);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  function ribbon(list, w, y, s0, mat) {
    const p = [], sv = [], ix = []; let s = s0; list.forEach((q, i) => { if (i) s += q.distanceTo(list[i - 1]); const [nx, nz] = frame(list, i); for (const k of [-1, 0, 1]) { p.push(q.x + nx * w * k, y, q.z + nz * w * k); sv.push(s, k); } if (i) { const a = (i - 1) * 3; for (const k of [0, 1]) ix.push(a + k, a + k + 1, a + k + 3, a + k + 1, a + k + 4, a + k + 3); } });
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('sv', new BufferAttribute(new Float32Array(sv), 2)); g.setIndex(ix); const o = mesh(g, mat, false, false); o.frustumCulled = false; return o;
  }
  const W = .46, CH = .34, WY = .2; both(W, CH).forEach((pr) => { mesh(sweep(pts, pr, .3), plaster).frustumCulled = false; });
  mesh(sweep(pts, [[-W, .03], [W, .03]], .3), new MeshStandardMaterial({ color: '#8d5f3a', roughness: 1, side: DoubleSide }), false).frustumCulled = false; ribbon(pts, W, WY, 0, waterM());

  /* ---- palms ---- */
  function palmGeometry(hi) {
    const p = [], n = [], c = [], ix = [], q = new Color(), push = (x, y, z, nx, ny, nz, col, k = 1) => { const l = Math.hypot(nx, ny, nz) || 1; p.push(x, y, z); n.push(nx / l, ny / l, nz / l); c.push(col.r * k, col.g * k, col.b * k); return p.length / 3 - 1; };
    const T = 2.25, bend = (t) => Math.sin(t * 1.5) * .13, bark = new Color('#7a5230'), barkD = new Color('#4f331f'), RN = hi ? 9 : 6, YN = hi ? 30 : 10;
    for (let j = 0; j <= YN; j++) for (let k = 0; k <= RN; k++) { const t = j / YN, a = k / RN * 6.2832, r = (.135 - .045 * t + (t < .08 ? .05 * (1 - t / .08) : 0)) * (j % 2 ? 1.09 : .95); push(Math.cos(a) * r + bend(t), t * T, Math.sin(a) * r, Math.cos(a), j % 2 ? .5 : -.4, Math.sin(a), j % 2 ? bark : barkD); if (j < YN && k < RN) { const b = j * (RN + 1) + k; ix.push(b, b + RN + 1, b + 1, b + 1, b + RN + 1, b + RN + 2); } }
    const cx = bend(1), F = hi ? 26 : 18, L = hi ? 22 : 11, g0 = new Color('#27501f'), g1 = new Color('#6f9a3c'), dry = new Color('#a48a4a');
    for (let f = 0; f < F; f++) {
      const ring = f / F, az = f * 2.39996 + rnd(f, 8) * .3, up = mix(1.25, -.30, Math.pow(ring, .8)), len = mix(.95, 1.36, Math.sin(ring * 3.1)) * (.94 + rnd(f, 9) * .14), droop = mix(.5, .95, ring), ca = Math.cos(az), sa = Math.sin(az);
      const pt = (u) => { const o = len * (Math.cos(up) * u + .12 * u * (1 - u)), y = len * (Math.sin(up) * u - droop * u * u * .85); return [o, T + .02 + y]; };
      for (let i = 1; i <= L; i++) {
        const u = i / L, [o, y] = pt(u), [o2, y2] = pt(Math.min(1.04, u + (hi ? .035 : .085))), l = .46 * Math.pow(Math.sin(Math.PI * clamp(.10 + .86 * u)), .75) * len, sag = .10 + .18 * u; q.copy(g0).lerp(g1, u * .7 + rnd(f, 4) * .25); if (ring > .92) q.lerp(dry, .6);
        for (const sd of [-1, 1]) { const tx = o + l * .62, ty = y - l * sag + .05, tz = sd * l * .74, P = (a, b, z) => [cx + ca * a - sa * z, b, sa * a + ca * z], A = P(o, y, 0), B = P(o2, y2, sd * .006), C = P(tx, ty, tz), nn = [ca * .45, 1, sa * .45]; const a = push(...A, ...nn, q, .72), b = push(...B, ...nn, q, .8), d = push(...C, ca * .7 - sa * sd * .3, .8, sa * .7 + ca * sd * .3, q, 1.18); ix.push(a, b, d); }
        if (i < L) { const [o3, y3] = pt(u + 1 / L); const m = new Color('#8a8a45'), a = push(cx + ca * o - sa * .014, y, sa * o + ca * .014, 0, 1, 0, m), b = push(cx + ca * o + sa * .014, y, sa * o - ca * .014, 0, 1, 0, m), d = push(cx + ca * o3, y3, sa * o3, 0, 1, 0, m); ix.push(a, b, d); }
      }
    }
    const date = new Color('#d9731c'), dD = new Color('#a8480f'), dG = new SphereGeometry(1, hi ? 7 : 5, hi ? 6 : 4); for (let k = 0; k < (hi ? 11 : 5); k++) { const a = k * 2.4 + .4, rr = .17 + rnd(k, 2) * .10, bx = cx + Math.cos(a) * rr, bz = Math.sin(a) * rr, by = T - .16 - rnd(k) * .16, off = p.length / 3, P = dG.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); push(bx + x * (hi ? .052 : .08), by + y * (hi ? .115 : .15), bz + z * (hi ? .052 : .08), x, y, z, rnd(i, k) > .5 ? date : dD); } for (let i = 0; i < dG.index.count; i++) ix.push(dG.index.getX(i) + off); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(ix); return g;
  }
  const palmHi = palmGeometry(!lite), palmLo = palmGeometry(false);
  const palmM = new MeshStandardMaterial({ vertexColors: true, roughness: .72, side: DoubleSide, emissive: new Color('#3d5a1c'), emissiveIntensity: .16 }); palmM.onBeforeCompile = (s) => {
    s.uniforms.uTime = time; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.9+instanceMatrix[3].z*1.3;float hh=smoothstep(.4,2.6,position.y);float ou=length(position.xz);transformed.x+=(sin(uTime*.9+ph)*.05+sin(uTime*2.3+ph*2.+position.z*3.)*.018*ou)*hh;transformed.y+=sin(uTime*1.9+ph+position.x*4.)*.022*ou*hh;\n#endif');
    /* leaves are lit from both sides: keep the soft crown normals */
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  const tmp = new Object3D(), white = new Color('#ffffff');
  const palms = (n, geo) => { const m = new InstancedMesh(geo, palmM, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, white); world.add(m); return m; };
  const place = (m, i, x, z, s, seed) => { tmp.position.set(x, 0, z); tmp.rotation.set((rnd(seed, 5) - .5) * .1, rnd(seed, 6) * 6.28, (rnd(seed, 7) - .5) * .1); tmp.scale.setScalar(Math.max(.0001, s)); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); };

  /* ---- gardens ---- */
  const soil = new MeshStandardMaterial({ color: '#6b4226', roughness: 1, side: DoubleSide, bumpMap: plasterT, bumpScale: 3 }), green = new MeshStandardMaterial({ color: '#4d6b2c', roughness: 1, side: DoubleSide });
  function garden(cx, cols, rows, gap, wallH) {
    const w = cols * gap + .5, d = rows * gap + .3, z1 = -.05, z0 = z1 - d, bed = mesh(new BoxGeometry(w, .1, d), soil, false); bed.position.set(cx, .035, (z0 + z1) / 2);
    const V = (x, z) => new Vector3(x, 0, z), line = (a, b) => { const n = Math.max(2, Math.ceil(a.distanceTo(b) / .6)); return Array.from({ length: n + 1 }, (_, i) => a.clone().lerp(b, i / n)); }, wl = [[-.17, -.02], [-.13, wallH], [.13, wallH], [.17, -.02]];
    const L = V(cx - w / 2, 0), R = V(cx + w / 2, 0); [[V(cx - w / 2, z1), V(cx - w / 2, z0)], [V(cx - w / 2, z0), V(cx + w / 2, z0)], [V(cx + w / 2, z0), V(cx + w / 2, z1)], [V(cx - w / 2, z1), V(cx - .5, z1)], [V(cx + .5, z1), V(cx + w / 2, z1)]].forEach(([a, b]) => mesh(sweep(line(a, b), wl, .3), plaster));
    /* the garden's own branch: through the gate, then up between the rows */
    const i0 = pts.findIndex((p) => p.x >= cx && p.z > 0), own = { value: 0 }, mat = waterM(own), gate = line(V(cx, pts[i0].z - W + .02), V(cx, z1 - .1)); both(.2, CH * .8).forEach((pr) => mesh(sweep(gate, pr, .3), plaster)); ribbon(gate, .2, WY - .01, 0, mat); const g0 = gate[0].distanceTo(gate[gate.length - 1]);
    for (let r = 0; r < rows; r++) { const z = z1 - .22 - r * gap; ribbon(line(V(cx, z), V(cx - w / 2 + .3, z)), .1, .095, g0 + r * gap, mat); ribbon(line(V(cx, z), V(cx + w / 2 - .3, z)), .1, .095, g0 + r * gap, mat); if (r) ribbon(line(V(cx, z + gap), V(cx, z)), .1, .094, g0 + (r - 1) * gap, mat); }
    const spots = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) spots.push([cx + (c - (cols - 1) / 2) * gap + (rnd(r * 31 + c, 2) - .5) * .16, z1 - .22 - gap * .5 - r * gap + (rnd(r * 31 + c, 3) - .5) * .14]);
    /* low crops between the palms */
    const tuftN = Math.min(lite ? 160 : 420, cols * rows * 16), tufts = new InstancedMesh(tuftG, green, tuftN); for (let i = 0; i < tuftN; i++) { tmp.position.set(cx + (rnd(i, 11) - .5) * (w - .6), .07, z1 - .4 - rnd(i, 12) * (d - .7)); tmp.rotation.set(0, rnd(i, 13) * 6, 0); tmp.scale.setScalar(.7 + rnd(i, 14) * .9); tmp.updateMatrix(); tufts.setMatrixAt(i, tmp.matrix); } tufts.receiveShadow = true; tufts.computeBoundingSphere(); world.add(tufts);
    return { cx, s: sAtX(cx), own, spots, w, d, reach: g0 + rows * gap + w / 2, g0, gap, cols, tufts };
  }
  const tuftG = (() => { const p = [], n = [], ix = []; for (let k = 0; k < 7; k++) { const a = k * .9, x = Math.cos(a), z = Math.sin(a), b = p.length / 3; p.push(x * .015 - z * .012, 0, z * .015 + x * .012, x * .015 + z * .012, 0, z * .015 - x * .012, x * .09, .12 + rnd(k) * .06, z * .09); for (let q = 0; q < 3; q++) n.push(x * .3, .95, z * .3); ix.push(b, b + 1, b + 2); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setIndex(ix); return g; })();
  const plots = PLOTS.map((p, k) => { const g = garden(p.x, p.cols, p.rows, p.gap, k === 3 ? .5 : .42); g.m = palms(g.spots.length, k === 3 && lite ? palmLo : palmHi); g.grown = -1; return g; });
  const grove = garden(GROVE.x, GROVE.cols, GROVE.rows, GROVE.gap, .42); grove.m = palms(grove.spots.length, lite ? palmLo : palmHi); let want = 50, have = 0, inc = 25, shown = '';
  /* count of palms standing: each rises when the water reaches it */
  function grow(g, front, lim = 1e9) {
    const key2 = front.toFixed(2); if (g.grown === key2) return; g.grown = key2; g.own.value = clamp(front, 0, 99);
    g.spots.forEach(([x, z], i) => { const row = i / g.cols | 0, at = g.g0 + row * g.gap + Math.abs(x - g.cx), t = clamp((front - at) / 1.6); place(g.m, i, x, z, t ? back(t) * (.86 + rnd(i, 21) * .26) : 0, i + g.cx); }); g.m.instanceMatrix.needsUpdate = true;
  }
  const incC = new Color('#ffffff'), extC = new Color('#ffc24a').multiplyScalar(2.3);
  function growGrove(dt, front) {
    grove.own.value = clamp(front, 0, 99); have = reduced || !dt ? want : have + (want - have) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(want - have) < .02) have = want;
    const k = have.toFixed(2) + inc + '|' + Math.min(front, 40).toFixed(1); if (k === shown) return; shown = k;
    grove.spots.forEach(([x, z], i) => { const row = i / grove.cols | 0, at = grove.g0 + row * grove.gap + Math.abs(x - grove.cx) * .3, t = Math.min(clamp(have - i), clamp((front - at) / 1.6)); place(grove.m, i, x, z, t ? back(t) * (.74 + rnd(i, 21) * .16) : 0, i + 900); grove.m.setColorAt(i, i < inc ? incC : extC); }); grove.m.instanceMatrix.needsUpdate = true; grove.m.instanceColor.needsUpdate = true;
  }

  /* ---- a village, a watchtower, wild palms and rocks along the way ---- */
  const box = new BoxGeometry(1, 1, 1), hole = new MeshStandardMaterial({ color: '#2a170d', roughness: 1, emissive: '#ff9a3c', emissiveIntensity: 0, side: DoubleSide }), blue = new MeshStandardMaterial({ color: '#4643cf', roughness: .6, side: DoubleSide });
  function house(x, z, w, h, d, r, k) { const g = new Group(); g.position.set(x, H(x, z) - .1, z); g.rotation.y = r; world.add(g); const b = mesh(box, plaster, true, true, g); b.scale.set(w, h, d); b.position.y = h / 2; for (const [sx, sz, lx, lz] of [[w + .1, .16, 0, d / 2], [w + .1, .16, 0, -d / 2], [.16, d + .1, w / 2, 0], [.16, d + .1, -w / 2, 0]]) { const q = mesh(box, plaster, true, true, g); q.scale.set(sx, .3, sz); q.position.set(lx, h + .1, lz); }
    const door = mesh(box, blue, false, true, g); door.scale.set(.62, 1.15, .06); door.position.set((rnd(k, 3) - .5) * w * .5, .6, d / 2 + .02); for (let i = 0; i < Math.floor(w / 1.1); i++) { const q = mesh(box, hole, false, false, g); q.scale.set(.2, .34, .05); q.position.set(-w / 2 + .6 + i * 1.05, h - .62, d / 2 + .015); } }
  [[3.6, -15, 3.4, 2.7, 2.6, -.2], [7.6, -17, 2.7, 3.6, 2.6, .1], [11.2, -15.5, 3.2, 2.3, 2.6, -.1], [5.6, -20.5, 4, 4.3, 3, .1], [10, -21.5, 3.4, 3.2, 3, 0], [57, -17, 3.2, 2.6, 2.6, .2], [60.4, -19.5, 3, 3.6, 2.8, 0], [99, -15, 3.4, 2.8, 2.6, -.2], [137, -13, 3.2, 2.6, 2.6, .2], [133.6, -15.5, 2.8, 3.6, 2.6, .1], [156, -14, 3.6, 2.8, 2.8, -.2], [159.6, -16.5, 3, 3.8, 2.8, 0]].forEach((a, i) => house(...a, i));
  const tower = (x, z, s) => { const y = H(x, z), a = mesh(new CylinderGeometry(1.25, 1.75, 6.2, 28), plaster); a.position.set(x, y + 3.1 * s, z); a.scale.setScalar(s); const b = mesh(new CylinderGeometry(1.42, 1.32, .5, 28), plaster); b.position.set(x, y + 6.2 * s, z); b.scale.setScalar(s); for (let i = 0; i < 10; i++) { const q = i / 10 * 6.283, m = mesh(box, plaster); m.scale.set(.42 * s, .5 * s, .26 * s); m.position.set(x + Math.sin(q) * 1.3 * s, y + 6.65 * s, z + Math.cos(q) * 1.3 * s); m.rotation.y = q; } for (let i = 0; i < 3; i++) { const h = mesh(box, hole, false, false); h.scale.set(.22, .5, .3); h.position.set(x + (i - 1) * .6, y + (3 + i * .7) * s, z + 1.42 * s); } }; tower(14.8, -23, 1.15); tower(152, -20, 1.1);
  const wild = [[-7.5, -5.5], [-8.6, -7.4], [-6.8, -8.8], [3.6, -8.6], [5, -10.4], [1.8, -12.5], [-9.5, -14], [-1.4, -22], [1, -25], [-12, -21], [8.4, -12.6], [20.6, -7], [21.6, -9], [37, -9], [38.4, -7.4], [36.6, -11.5], [56, -8], [57.8, -10.4], [100.5, -8], [102, -10.5], [135, -8.4], [139, -9.8], [153.6, -7.6], [155.4, -9.4], [165.5, -5], [167, -7.6], [186.4, -4.6], [184.8, -7.4], [170.6, -9.4], [181, -10], [163.8, 1.2], [188.6, 1.4]];
  const wildM = palms(wild.length, palmHi); wild.forEach(([x, z], i) => { place(wildM, i, x, z, 1 + rnd(i, 31) * .5, i + 400); tmp.position.y = H(x, z); tmp.updateMatrix(); wildM.setMatrixAt(i, tmp.matrix); });
  const rockG = new IcosahedronGeometry(1, 5); { const p = rockG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .22 * Math.sin(x * 4.1 + y * 2.3) + .16 * Math.sin(z * 5.3 + x * 2.1 + 1) + .07 * Math.sin(y * 13 + x * 5) + .05 * Math.sin(x * 17 + z * 11); p.setXYZ(i, x * k, y * k, z * k); } rockG.computeVertexNormals(); }
  const rocks = new InstancedMesh(rockG, new MeshStandardMaterial({ color: '#9a6238', roughness: 1, flatShading: true, side: DoubleSide }), 90); rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; for (let i = 0; i < 90; i++) { const near = i < 26, x = near ? -10 + (rnd(i) - .5) * 17 : rnd(i) * 200 - 8, z = near ? -47 - rnd(i, 2) * 8 : (rnd(i, 3) > .35 ? -12 - rnd(i, 2) * 26 : 5.4 + rnd(i, 2) * 4), s = near ? 2.4 + rnd(i, 4) * 4.4 : .12 + Math.pow(rnd(i, 4), 3) * 1.2; tmp.position.set(x, H(x, z) + s * .15, z); tmp.rotation.set(rnd(i, 5) * 3, rnd(i, 6) * 6, 0); tmp.scale.set(s, s * (near ? 1.25 : .7), s); tmp.updateMatrix(); rocks.setMatrixAt(i, tmp.matrix); } world.add(rocks);

  /* ---- the sundial: a post whose shadow crosses five stones; paying yearly takes one away ---- */
  const slab = mesh(new CylinderGeometry(4.0, 4.15, .16, 64), plaster, false); slab.position.set(SUN_X, .06, -1.9); slab.scale.z = .56;
  const post = mesh(new CylinderGeometry(.05, .085, 2.7, 12), new MeshStandardMaterial({ color: '#5b3b22', roughness: .9, side: DoubleSide })); post.position.set(SUN_X, 1.4, -3.0); const knob = mesh(new SphereGeometry(.13, 20, 14), blue); knob.position.set(SUN_X, 2.8, -3.0);
  const stoneG = new LatheGeometry([[0, -.3], [.40, -.29], [.52, -.2], [.55, 0], [.50, .2], [.36, .3], [0, .315]].map((a) => new Vector2(...a)), 40), stones = Array.from({ length: 5 }, (_, i) => { const m = new MeshStandardMaterial({ color: i === 4 ? '#f0a02c' : '#fbf1df', roughness: .7, side: DoubleSide, transparent: i === 4 }), o = mesh(stoneG, m), a = (i - 2) * .50; o.position.set(SUN_X + (i - 2) * 1.42, .42, -2.3 + Math.cos(a) * 1.25); o.rotation.y = i; return o; });

  /* ---- the visitor's name, dug as a channel ---- */
  const NC = document.createElement('canvas'); NC.width = 2048; NC.height = 256; const nameT = new CanvasTexture(NC); nameT.colorSpace = NoColorSpace; nameT.anisotropy = 8; const nameU = { ...sky, uMap: { value: nameT }, uFill: { value: 0 }, uFlip: { value: 1 } }; let name = 'your-company', nameW = 12;
  const nameP = mesh(new PlaneGeometry(16, 2).rotateX(-Math.PI / 2), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: nameU, vertexShader: 'uniform float uFlip;varying vec2 u;varying vec3 w;void main(){u=vec2(uFlip>0.?uv.x:1.-uv.x,uv.y);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `uniform sampler2D uMap;uniform float uFill,uTime,uNight;uniform vec3 uTop,uLow,uSun;varying vec2 u;varying vec3 w;${NOISE}
    void main(){vec4 m=texture2D(uMap,u);float e=.0022;float gx=texture2D(uMap,u+vec2(e,0.)).g-texture2D(uMap,u-vec2(e,0.)).g,gy=texture2D(uMap,u+vec2(0.,e*8.)).g-texture2D(uMap,u-vec2(0.,e*8.)).g;
    float l=.50+clamp((gx*.7-gy*.9)*1.6,-.42,.6);vec3 rim=vec3(.60,.42,.32)*l*(uSun*.55+.35);vec3 c=rim;float a=smoothstep(.05,.5,m.g);float dug=smoothstep(.45,.6,m.r);c=mix(c,vec3(.07,.045,.05),dug);
    float t=uTime*.9;float n=no(w.xz*vec2(3.2,5.)+vec2(-t,t*.3)),b=no(w.xz*vec2(7.,9.)+vec2(-t*1.6,0.));float fr=uFill*1.12-.04+(n-.5)*.03-u.x;float on=dug*smoothstep(0.,.012,fr);
    vec3 wa=mix(vec3(.02,.33,.42),vec3(.18,.85,.86),n*.55+pow(b,3.)*.7);wa+=vec3(.7,.95,1.)*pow(b,7.)*1.4;wa=mix(vec3(.95,1.,1.),wa,smoothstep(0.,.035,fr));c=mix(c,wa,on);gl_FragColor=vec4(c,max(a,dug));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }), false, false); nameP.position.set(NAME_X, .07, .4); nameP.renderOrder = 2;
  function writeName(s) {
    name = (s || 'your-company').slice(0, 30); const c = NC.getContext('2d'), w = NC.width, h = NC.height; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); let f = 190; c.font = `600 ${f}px Handjet, "Readex Pro", sans-serif`; const m = c.measureText(name).width; if (m > w * .94) f *= w * .94 / m; c.font = `600 ${f}px Handjet, "Readex Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    nameW = c.measureText(name).width / w * 16; c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.filter = 'blur(5px)'; c.strokeStyle = '#0f0'; c.lineWidth = 17; c.strokeText(name, w / 2, h / 2 + 6); c.filter = 'none'; c.fillStyle = '#f00'; c.fillText(name, w / 2, h / 2 + 6); nameT.needsUpdate = true;
  }

  /* ---- lanterns for the night, dust for the day ---- */
  const dot = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const cloud = (list, size, col) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(list.flat()), 3)); const o = new Points(g, new PointsMaterial({ size, map: dot, color: col, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false })); o.frustumCulled = false; world.add(o); return o; };
  const lampAt = []; for (let i = 0; i < 26; i++) { const x = 162 + i * 1.12; lampAt.push([x, .3, i % 2 ? 2.3 : -1.6 + Math.sin(i) * .1]); } wild.forEach(([x, z], i) => { if (x > 160) lampAt.push([x + .4, H(x, z) + .5 + rnd(i) * .3, z + .5]); }); const lamps = cloud(lampAt, 2.6, '#ff8a30'), cores = cloud(lampAt, .34, '#ffe2ae'), motes = cloud(Array.from({ length: lite ? 200 : 460 }, (_, i) => [rnd(i) * 200 - 8, .4 + rnd(i, 2) * 4.5, -9 + rnd(i, 3) * 15]), .05, '#ffe3b0');

  /* ---- track ---- */
  let keys = [], curves = {}, scroll = 0, goal = 0, portrait = false, quality = 1, now = null, shw = 0;
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6) * quality); renderer.setSize(w, h, false); cam.aspect = w / h; return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; let prev = {};
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null);
    keys.forEach((k) => { for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; }); const xs = keys.map((k) => k.y); for (const ch in CHANNELS) curves[ch] = track(xs, keys.map((k) => k[ch]));
  }
  const NIGHT = new Color('#1a2348'), SANDN = new Color('#5a78c8'), PLN = new Color('#7d8fd0');
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = new Vector3(), rock = new Color(); let fifthOverride = null, fifth = 0;
  function pose(s, dt) {
    const W0 = canvas.clientWidth || innerWidth, H0 = canvas.clientHeight || innerHeight; world.scale.x = dir;
    cam.position.set(s.px * dir + mouse.x * s.sway, s.py - mouse.y * s.sway * .4, s.pz); look.set(s.lx * dir + mouse.x * s.sway * .2, s.ly, s.lz); cam.lookAt(look);
    const sq = portrait ? 1 : Math.max(1, 1.62 / cam.aspect); cam.fov = sq > 1 ? Math.atan(Math.tan(s.fov * Math.PI / 360) * sq) * 360 / Math.PI : s.fov; cam.setViewOffset(W0, H0, -s.sh * W0 * dir, -s.sv * H0, W0, H0); cam.updateMatrixWorld();
    /* time of day */
    let i = 0; while (i < DAY.length - 2 && s.tod > DAY[i + 1].t) i++; const a = DAY[i], b = DAY[i + 1], t = clamp((s.tod - a.t) / (b.t - a.t)), r = a.r.map((v, k) => mix(v, b.r[k], t)), night = r[4];
    sky.uTop.value.copy(a.a).lerp(b.a, t); sky.uLow.value.copy(a.b).lerp(b.b, t); sky.uSun.value.copy(a.c).lerp(b.c, t); sky.uNight.value = night;
    /* between sunset and night the sun goes down on one side and the moon comes up on the other */
    const dip = i === DAY.length - 2 ? Math.sin(Math.PI * t) : 0, el = r[2] * (1 - dip) * Math.PI / 180 + .02, az = r[3] * Math.PI / 180; sky.uDir.value.set(Math.sin(az) * Math.cos(el) * dir, Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    /* the light falls from the front half of the sky so faces and shadows read; the disc itself stays over the mountains */
    const L = 40, dusk = sstep(.72, .765, s.tod) * (1 - sstep(.92, .97, s.tod)), la = mix(az, mix(-1.0, 1.0, clamp((s.tod - .77) / .10)), dusk); sun.position.set(look.x + Math.sin(la) * Math.cos(el) * L * dir, look.y + Math.max(Math.sin(el), mix(.17, .36, dusk)) * L, look.z + mix(.42, -.62, dusk) * Math.cos(la) * Math.cos(el) * L); sun.target.position.copy(look); sun.target.updateMatrixWorld(); sun.color.copy(sky.uSun.value); sun.intensity = r[0] * (1 - dip * .8);
    if (Math.abs(shw - s.shw) > .4) { shw = s.shw; const c = sun.shadow.camera; c.left = c.bottom = -shw; c.right = c.top = shw; c.near = 1; c.far = 90; c.updateProjectionMatrix(); }
    hemi.intensity = r[1] * 1.25; hemi.color.copy(sky.uTop.value).lerp(sky.uLow.value, .55).lerp(white, .25); hemi.groundColor.set('#a8683c').lerp(NIGHT, night); sandM.color.set('#ffffff').lerp(SANDN, night); plaster.color.set('#e8c196').lerp(PLN, night);
    scene.fog.color.copy(sky.uLow.value); scene.fog.near = s.fn; scene.fog.far = s.ff; ridges.forEach((q) => q.m.color.copy(rock.copy(q.rock).multiplyScalar(mix(1, .16, night))).lerp(sky.uLow.value, 1 - q.k)); dome.position.set(cam.position.x, 0, cam.position.z);
    hole.emissiveIntensity = night * 1.6; palmM.emissiveIntensity = .16 * (1 - night * .8); lamps.material.opacity = night * .85; cores.material.opacity = night; motes.material.opacity = (1 - night) * .5; motes.position.x = Math.sin(time.value * .1) * .4;
    /* water and what it reaches */
    const f = s.flow <= 0 ? S0 * (1 + s.flow) * (reduced || !dt ? 1 : ease(Math.min(1, time.value / 4))) : S0 + s.flow * 1.012; waterU.uFlow.value = f; plots.forEach((g) => { const near = Math.abs(g.cx - s.lx) < 46; g.m.visible = near; g.tufts.visible = near; if (near) grow(g, Math.max(0, f - g.s) * 5); });
    const gn = Math.abs(grove.cx - s.lx) < 40; grove.m.visible = grove.tufts.visible = gn; if (gn) growGrove(dt, Math.max(0, f - grove.s + 5) * 4);
    const want5 = fifthOverride == null ? s.fifth : fifthOverride; fifth = dt && !reduced ? fifth + (want5 - fifth) * (1 - Math.exp(-dt * 5)) : want5; const st = stones[4]; st.position.y = .42 + ease(fifth) * 1.6 + (reduced ? 0 : Math.sin(time.value * 1.6) * .04 * sstep(0, .3, fifth)); st.material.opacity = 1 - sstep(.42, 1, fifth); st.castShadow = fifth < .5; st.visible = fifth < .99; st.rotation.y = 4 + fifth * 2.2;
    nameU.uFill.value = s.fill; nameU.uFlip.value = dir; nameP.visible = Math.abs(s.lx - NAME_X) < 30; const fit = portrait ? clamp(5.4 / nameW, .25, 1.2) : clamp(11 / nameW, .5, 1.5); nameP.scale.set(fit, 1, fit * (portrait ? 1.15 : 1));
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
  writeName('');
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0); render(y, 0); },
    async warm() { plots.forEach((g) => { g.m.visible = true; }); await renderer.compileAsync(scene, cam); }, setDir(d) { dir = d; }, writeName, load(n, included) { want = Math.min(n, grove.spots.length); inc = included; shown = ''; }, setFifth(v) { fifthOverride = v; },
    project(x, y, z) { const v = new Vector3(x * dir, y, z).project(cam); return { x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight }; },
    plotAt(i) { const g = plots[i]; return [g.cx, i === 3 ? 4.3 : 3.75, i === 3 ? -8 : -g.d / 2]; }, stoneAt(i) { const p = stones[i].position; return [p.x, p.y, p.z]; },
    get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); }, info: renderer.info,
  };
}
