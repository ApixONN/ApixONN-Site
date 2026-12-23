/* The clients and sales page's film: a falcon is unhooded, spots a far camp, reads it from above, circles closer, dives, waits for a yes in mid-air, comes back to the glove, and flies again the next morning. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Color, Fog, Group, Mesh, InstancedMesh, Object3D, Vector2, Vector3, SphereGeometry, PlaneGeometry, CylinderGeometry, BoxGeometry, LatheGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, CapsuleGeometry, BufferGeometry, BufferAttribute,
  MeshStandardMaterial, ShaderMaterial, MeshBasicMaterial, LineSegments, DirectionalLight, HemisphereLight, CanvasTexture, FramebufferTexture, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide, Shape, ExtrudeGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createBird, NOISE } from './falcon-bird.js';
import { createLand, CAMP, PLACES } from './falcon-land.js';
import { TRACK, CHANNELS, GLOVE, AXIS, TURNS, TOP, LOW, GATE, STAGE, SIGHT } from './falcon-track.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), sstep = (a, b, x) => ease(clamp((x - a) / (b - a))), RAD = Math.PI / 180;
const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, V = (x, y, z) => new Vector3(x, y, z);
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
/* air: sky above, sky at the horizon, sunlight, light from the ground | sun strength, fill, sun height, sun bearing, night */
const AIR = [
  [0, '#2f88b8', '#dcecee', '#ffefd2', '#cdb88c', 4.5, 1.35, 32, -132, 0],
  [1, '#1f7dab', '#e2f1ec', '#fff7e6', '#d8c499', 4.7, 1.5, 50, -122, 0],
  [1.6, '#2a6a90', '#f6cfa2', '#ffcf8c', '#a08f6c', 3.0, 1.15, 10, -40, .1],
  [1.82, '#143f63', '#a98fa4', '#c9b6cc', '#4d5a70', 1.4, .95, 16, -48, .6],
  [2, '#04182c', '#2f6f8c', '#a9cfe8', '#24415a', 1.1, .95, 36, -60, 1],
  [2.18, '#16466a', '#b79bab', '#d8bfc9', '#4d5a70', 1.4, 1.0, 14, -100, .6],
  [2.4, '#2a7397', '#f9d2ae', '#ffd9a6', '#9c8b6c', 3.0, 1.15, 12, -112, .12],
  [3, '#3a94bf', '#f2f0e2', '#ffefcf', '#cfba8f', 4.5, 1.35, 30, -128, 0],
].map(([t, a, b, c, d, ...r]) => ({ t, a: new Color(a), b: new Color(b), c: new Color(c), d: new Color(d), r }));

export function createFalcon(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = .86; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.autoClear = false;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, .05, 2600), cam2 = new PerspectiveCamera(30, 1, .5, 2600); scene.fog = new Fog('#fff', 100, 700);
  const world = new Group(); scene.add(world);   /* mirrored for right-to-left pages */
  const sun = new DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.radius = 2.5; scene.add(sun, sun.target);
  const hemi = new HemisphereLight('#fff', '#a8683c', 1); scene.add(hemi);
  const time = { value: 0 }, U = { uTop: { value: new Color() }, uLow: { value: new Color() }, uSun: { value: new Color() }, uSunD: { value: V(0, 1, 0) }, uNight: { value: 0 }, uTime: time };
  const std = (o) => new MeshStandardMaterial({ roughness: .85, side: DoubleSide, ...o });
  const mesh = (g, m, p = world, cast = true) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
  const tmp = new Object3D(), Y = V(0, 1, 0), Z = V(0, 0, 1);

  /* ---- sky ---- */
  const dome = new Mesh(new SphereGeometry(2000, 40, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uTop,uLow,uSun,uSunD;uniform float uNight,uTime;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(uLow,uTop,pow(smoothstep(.0,.62,h),.72));float s=max(0.,dot(n,uSunD));c+=uSun*(pow(s,8.)*.16+pow(s,60.)*.35)*(1.-uNight*.9);c=mix(c,vec3(1.5,1.4,1.2),smoothstep(.9988,.9993,s)*(1.-uNight));
    vec2 q=vec2(n.x,n.z)/(h+.16);float ci=no(q*vec2(1.1,3.4)+uTime*.004)*.55+no(q*vec2(2.6,8.)+uTime*.006)*.3+no(q*vec2(6.,17.))*.15;c=mix(c,vec3(1.),smoothstep(.50,.86,ci)*smoothstep(.05,.35,h)*.42*(1.-uNight*.8));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  const land = createLand(renderer, world, U, lite), bird = createBird(); const nest = new Group(); world.add(nest); nest.add(bird.root); nest.rotation.order = 'YXZ';

  /* ---- the falconer, seen from behind: cloak, headcloth, the glove on the left arm, the lure in the right hand ---- */
  const man = new Group(); man.position.set(1.95, 12.0, .15); world.add(man);
  const weave = (col, k) => { const m = std({ color: col, roughness: .95 }); m.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position;'); s.fragmentShader = 'varying vec3 vC;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `float a=atan(vC.x,vC.z);${k}diffuseColor.rgb*=.80+.26*no(vec2(a*11.,vC.y*.7))+.05*no(vC.xy*60.);`); }; m.customProgramCacheKey = () => 'weave' + k; return m; };
  const cloak = weave('#4a2f1e', 'float gd=smoothstep(.055,.03,abs(abs(a)-2.95))*step(.2,vC.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.47,.12),gd);'), linen = weave('#f5f0e4', ''), scarf = weave('#f8f5ec', 'vec2 ck=abs(fract(vec2(a*7.,vC.y*9.))-.5);float rd=step(.30,max(ck.x,ck.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.035,.04),rd*.85);');
  { const g = new LatheGeometry([[.70, 0], [.72, .05], [.66, .5], [.60, 1.2], [.57, 1.9], [.55, 2.35], [.47, 2.62], [.26, 2.80], [.13, 2.88]].map((a) => new Vector2(...a)), 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), f = 1 + .055 * Math.sin(a * 9 + y) * (1 - y / 3); p.setXYZ(i, x * f, y, z * f * .72); } g.computeVertexNormals(); mesh(g, cloak, man); }
  mesh(new SphereGeometry(.25, 24, 18), std({ color: '#a8744f' }), man).position.set(0, 3.08, 0);
  { const g = new LatheGeometry([[0, 3.40], [.16, 3.38], [.27, 3.24], [.295, 3.08], [.33, 2.92], [.44, 2.76], [.56, 2.56], [.62, 2.34], [.64, 2.16]].map((a) => new Vector2(...a)), 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = clamp((3.05 - y) / .7), f = 1 + .045 * Math.sin(a * 7) * k; p.setXYZ(i, x * f, y, z * f * mix(1, .86, k)); } g.computeVertexNormals(); mesh(g, scarf, man); for (const y of [3.235, 3.285]) { const t = mesh(new TorusGeometry(.262 - (y - 3.23) * .5, .026, 10, 40).rotateX(Math.PI / 2), std({ color: '#0e0d0d' }), man); t.position.y = y; } }
  const limb = (a, b, ra, rb, m, p = man) => { const d = b.clone().sub(a), o = mesh(new CylinderGeometry(rb, ra, d.length(), 22, 1, true), m, p); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(Y, d.normalize()); return o; };
  /* left arm: from his shoulder out to the glove under the bird */
  { const sh = V(-.42, 2.55, 0), el = V(-1.02, 2.06, .02), wr = V(-1.50, 2.36, -.10); limb(sh, el, .20, .19, cloak); mesh(new SphereGeometry(.195, 18, 14), cloak, man).position.copy(el); limb(el, wr, .19, .25, linen); }
  const hideM = std({ color: '#8a4b26', roughness: .72 }); hideM.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position;'); s.fragmentShader = 'varying vec3 vC;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=.72+.34*no(vC.xy*16.+vC.z*9.)+.14*no(vC.zy*60.);'); };
  { const wr = V(-1.44, 2.33, -.09), pa = V(-1.86, 2.44, -.14); limb(wr, pa, .245, .135, hideM); const fist = mesh(new SphereGeometry(1, 28, 20), hideM, man); fist.scale.set(.215, .150, .160); fist.position.set(-1.98, 2.475, -.15); for (let i = 0; i < 4; i++) { const f = mesh(new CapsuleGeometry(.050, .13, 6, 14), hideM, man); f.position.set(-2.12 + i * .012, 2.475 - .015 * i, -.045 - i * .068); f.rotation.set(0, 0, 1.25); f.position.x += .03; } const th = mesh(new CapsuleGeometry(.050, .16, 6, 14), hideM, man); th.position.set(-1.96, 2.56, -.005); th.rotation.set(.25, .1, 1.35);
    const st = mesh(new TorusGeometry(.246, .012, 8, 40), std({ color: '#e2a52c', roughness: .5 }), man); st.position.copy(wr); st.quaternion.setFromUnitVectors(Z, pa.clone().sub(wr).normalize()); const fr = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; fr.push(new BoxGeometry(.13, .018, .005).rotateX(a).translate(-1.38, 2.32 + Math.cos(a) * .25, -.085 + Math.sin(a) * .25)); } mesh(mergeGeometries(fr), hideM, man); }
  /* right arm and the lure: two old wings and a red pad on a cord. Never a live thing. */
  const HAND = V(1.12, 2.95, -.42); { const sh = V(.42, 2.55, 0), el = V(.86, 2.30, -.28); limb(sh, el, .20, .19, cloak); mesh(new SphereGeometry(.19, 18, 14), cloak, man).position.copy(el); limb(el, HAND, .18, .16, linen); mesh(new SphereGeometry(.085, 16, 12), std({ color: '#a8744f' }), man).position.copy(HAND); }
  const lure = new Group(); man.add(lure); { const pad = mesh(new SphereGeometry(1, 18, 14), std({ color: '#c4161c', roughness: .6 }), lure); pad.scale.set(.10, .20, .07); const fe = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const l = .34 - i * .022, g = new PlaneGeometry(.075, l, 1, 5).translate(0, -l / 2, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const t = -p.getY(k) / l; p.setX(k, p.getX(k) * Math.sqrt(Math.max(0, 1 - t ** 5))); p.setZ(k, t * t * .05); } g.rotateZ(s * (.10 + i * .15)); g.translate(s * .06, -.02, i * .008); fe.push(g); } mesh(mergeGeometries(fe), std({ color: '#f1e7d3' }), lure); }
  const cord = mesh(new CylinderGeometry(.011, .011, 1, 6).translate(0, .5, 0), std({ color: '#3b2417' }), man);

  /* the hand that takes the hood off */
  const hand = new Group(); bird.head.add(hand); { const sk = std({ color: '#b17f58', roughness: .7 }), palm = mesh(new SphereGeometry(1, 20, 16), sk, hand); palm.scale.set(.060, .050, .040); palm.position.set(.075, .125, .0); [[-.018, .0], [0, .010], [.018, .006], [.032, -.006]].forEach(([z, d], i) => { const f = mesh(new CapsuleGeometry(.0125, .058, 6, 12), sk, hand); f.position.set(.026 - d * .3, .108 - i * .006, z); f.rotation.z = 1.05; }); const t = mesh(new CapsuleGeometry(.0135, .048, 6, 12), sk, hand); t.position.set(.020, .070, .016); t.rotation.z = 2.05; limb(V(.10, .14, 0), V(.62, .46, -.06), .036, .044, sk, hand); limb(V(.20, .20, -.012), V(.90, .64, -.10), .098, .16, linen, hand); }

  /* ---- the spiral it draws while it circles ---- */
  const LAPS = 420, spin = (t) => { const a = t * TURNS * Math.PI * 2, r = mix(9.2, 3.4, t); return [AXIS[0] + Math.cos(a) * r, mix(TOP, LOW, t), AXIS[2] + Math.sin(a) * r]; };
  const trailU = { ...U, uK: { value: 0 } }, trailM = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: trailU, vertexShader: 'attribute vec2 sv;varying vec2 u;void main(){u=sv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uK,uTime;varying vec2 u;void main(){if(u.x>uK)discard;float a=smoothstep(1.,.55,abs(u.y));float st=floor(u.x*4.)/3.;vec3 c=mix(vec3(1.),vec3(1.,.66,.05),smoothstep(0.,1.,st));a*=mix(.62,1.,st)*smoothstep(uK,uK-.012,u.x);gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    }` });
  { const p = [], sv = [], ix = []; for (let i = 0; i <= LAPS; i++) { const t = i / LAPS, [x, y, z] = spin(t), a = t * TURNS * Math.PI * 2, w = .05 + .035 * Math.floor(t * 4) + .02; for (const e of [-1, 1]) { p.push(x + Math.cos(a) * w * e * .5, y - .16 + w * e, z + Math.sin(a) * w * e * .5); sv.push(t, e); } if (i < LAPS) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('sv', new BufferAttribute(new Float32Array(sv), 2)); g.setIndex(ix); const o = mesh(g, trailM, world, false); o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 6; trailU.o = o; }

  /* ---- speed: streaks of air, and what hangs still when time stops ---- */
  const SN = lite ? 120 : 220, streakU = { ...U, uRush: { value: 0 }, uFall: { value: 0 }, uC: { value: V(0, 0, 0) }, uStill: { value: 0 } }, streaks = (() => { const p = [], e = []; for (let i = 0; i < SN; i++) { const a = rnd(i, 71) * 6.283, r = .9 + Math.pow(rnd(i, 72), .7) * 7; for (const k of [0, 1]) { p.push(Math.cos(a) * r, rnd(i, 73), Math.sin(a) * r); e.push(k, rnd(i, 74)); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('e', new BufferAttribute(new Float32Array(e), 2));
    const o = new LineSegments(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: streakU, vertexShader: 'attribute vec2 e;uniform float uFall,uRush;uniform vec3 uC;varying float a;void main(){float y=fract(position.y+uFall*(.6+.5*e.y))*22.-11.;vec3 q=uC+vec3(position.x,y+e.x*(.12+uRush*2.6*(.5+e.y)),position.z);a=(1.-e.x*.85)*smoothstep(11.,7.,abs(y));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}', fragmentShader: 'uniform float uRush,uStill;varying float a;void main(){gl_FragColor=vec4(vec3(1.),a*min(1.,uRush*.7+uStill*.8));}' })); o.frustumCulled = false; o.renderOrder = 7; world.add(o); return o; })();
  const downG = new PlaneGeometry(.05, .15, 2, 6), downP = downG.attributes.position; for (let i = 0; i < downP.count; i++) { const t = downP.getY(i) / .15 + .5; downP.setX(i, downP.getX(i) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 3)))); downP.setZ(i, Math.abs(downP.getX(i)) * .5 + t * t * .03); } downG.computeVertexNormals(); const FL = 16, down = new InstancedMesh(downG, std({ color: '#efe3cb' }), FL); down.frustumCulled = false; world.add(down);

  /* ---- the approval: a ring with a shutter. Red while it is shut, sea green when somebody has said yes ---- */
  const gateU = { uOpen: { value: 0 }, uTime: time }, gate = new Group(); gate.position.set(AXIS[0], GATE - 1.35, AXIS[2]); world.add(gate);
  const iris = mesh(new PlaneGeometry(3.3, 3.3).rotateX(-Math.PI / 2), new ShaderMaterial({ side: DoubleSide, transparent: true, uniforms: gateU, vertexShader: 'varying vec2 u;void main(){u=(uv-.5)*3.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uOpen,uTime;varying vec2 u;void main(){float r=length(u);if(r>1.52)discard;float n=9.,an=atan(u.y,u.x)+uOpen*1.5+r*.55,s=6.28318/n,k=floor(an/s),f=an-k*s-s*.5;float ap=uOpen*1.42;float poly=r*cos(f)/cos(s*.5);if(poly<ap)discard;
      float line=smoothstep(.035,.012,abs(abs(f)-s*.5)*r);float sh=.70+.30*(f/s+.5);vec3 c=mix(vec3(.60,.018,.035),vec3(.0,.30,.27),smoothstep(.05,.35,uOpen))*sh;c=mix(c,vec3(1.,.86,.72),line*.55+smoothstep(.05,.01,abs(poly-ap))*step(.02,ap)*.8);gl_FragColor=vec4(c,.94);
      #include <colorspace_fragment>
      }` }), gate, false), rimM = std({ color: '#c4161c', roughness: .35, metalness: .3, emissive: '#7a0a10', emissiveIntensity: .5 }), rim = mesh(new TorusGeometry(1.56, .065, 14, 80).rotateX(Math.PI / 2), rimM, gate); iris.receiveShadow = false; const RED = new Color('#d0181f'), SEA = new Color('#12a08f');

  /* ---- on the horizon, the two places the work goes next: a dhow for Finance, a wind tower for Projects ---- */
  const wood = std({ color: '#5a3520' }), sail = std({ color: '#fbf3df' }), lime = std({ color: '#fff3e0' });
  const dhow = new Group(); dhow.position.set(-17, -.1, -92); dhow.rotation.y = .28; dhow.scale.setScalar(1.25); world.add(dhow);
  { const N = 22, M = 10, P = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M * 2 - 1, b = 1.7 * Math.pow(Math.sin(Math.PI * Math.min(1, .10 + u * .90)), .6), top = 1.1 + 1.9 * Math.pow(Math.abs(u - .42) * 1.7, 2.2), a = Math.abs(v); P.push((u - .5) * 13 + (u > .85 ? (u - .85) * 7 * a : 0), mix(-.5, top, Math.pow(a, 1.6)), Math.sign(v) * b * Math.pow(a, .55)); if (i < N && j < M) { const k = i * (M + 1) + j; I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); mesh(g, wood, dhow); limb(V(.6, .4, 0), V(1.1, 8.2, 0), .14, .09, wood, dhow); limb(V(-4.6, 9.8, .1), V(5.2, 2.4, .1), .07, .09, wood, dhow); const s = new BufferGeometry(), SP = [], SI = [], K = 12; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const u = i / K, v = j / K, a = V(-4.6, 9.8, 0).lerp(V(5.2, 2.4, 0), u), c = V(-4.0, 1.6, 0).lerp(V(5.2, 2.4, 0), u); a.lerp(c, v); SP.push(a.x, a.y, .1 + Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * 1.5); if (i < K && j < K) { const k = i * (K + 1) + j; SI.push(k, k + 1, k + K + 1, k + 1, k + K + 2, k + K + 1); } } s.setAttribute('position', new BufferAttribute(new Float32Array(SP), 3)); s.setIndex(SI); s.computeVertexNormals(); mesh(s, sail, dhow); }
  const tower = new Group(); tower.position.set(23, 0, -66); tower.rotation.y = .5; tower.scale.setScalar(1.05); world.add(tower);
  { const s = new Shape(); s.moveTo(-2, 0); s.lineTo(2, 0); s.lineTo(2, 13); for (let i = 0; i < 5; i++) { const x = 2 - i * .8; [[.1, 0], [.1, .5], [.3, .5], [.3, .8], [.5, .8], [.5, .5], [.7, .5], [.7, 0]].forEach(([a, y]) => s.lineTo(x - a, 13 + y)); } s.lineTo(-2, 13); s.closePath(); for (const c of [-1, 0, 1]) { const h = new Shape(); h.moveTo(c - .3, 7.6); h.lineTo(c - .3, 10.7); h.quadraticCurveTo(c, 11.7, c + .3, 10.7); h.lineTo(c + .3, 7.6); h.closePath(); s.holes.push(h); } const g = new ExtrudeGeometry(s, { depth: .4, bevelEnabled: false }).translate(0, 0, 1.6); mesh(mergeGeometries([0, 1, 2, 3].map((k) => g.clone().rotateY(k * Math.PI / 2))), lime, tower); mesh(new BoxGeometry(3.4, 7, 3.4), lime, tower).position.y = 3.5; const bm = []; for (const y of [3.6, 6.6, 12]) for (const x of [-1.2, 0, 1.2]) { bm.push(new CylinderGeometry(.07, .07, 5.8, 8).rotateX(Math.PI / 2).translate(x, y, 0)); bm.push(new CylinderGeometry(.07, .07, 5.8, 8).rotateZ(Math.PI / 2).translate(0, y + .2, x)); } mesh(mergeGeometries(bm), wood, tower); [[5.5, 3.2, 0, 6, 6.4, 5], [-5.8, 2.4, -1, 6, 4.8, 5]].forEach(([x, y, z, a, b, c]) => mesh(new BoxGeometry(a, b, c), lime, tower).position.set(x, y - 1, z)); const isl = mesh(new SphereGeometry(1, 48, 24), std({ color: '#ead7b2', roughness: 1 }), tower); isl.scale.set(17, 1.5, 12); isl.position.y = -.9; }

  /* camps that come back into view the next morning */
  const tents = land.MORE.map(([x, y, z, a]) => { const g = new Group(); g.position.set(x, y, z); g.rotation.y = a; land.more.add(g); const b = mesh(land.big, land.cloth, g); b.scale.setScalar(1.5); [[13, 5], [-12, 7], [10, -9]].forEach(([p, q], i) => { const t = mesh(land.wt, land.white, g); t.scale.setScalar(1.5); t.position.set(p, 0, q); t.rotation.y = i * 1.3; }); const f = mesh(new PlaneGeometry(3, 1.5, 18, 4).translate(1.5, 0, 0), land.flagM, g); f.scale.setScalar(2.2); f.position.set(9, 12.5, 0); const pl = mesh(new CylinderGeometry(.14, .16, 14.5, 8), land.wood, g); pl.position.set(9, 7.2, 0); return g; });

  /* lamps in the camps after sunset */
  const lampG = new SphereGeometry(.42, 10, 8), lamp = (x, y, z, p) => { const o = mesh(lampG, land.lampM, p, false); o.position.set(x, y, z); }; [[0, 1.6, 3.9], [-4, 1.4, 3.7], [4, 1.4, 3.7], [14, 1.6, 6.6], [-15, 1.6, 4], [-13, 1.6, -10], [12, 2, -11.6]].forEach((q) => lamp(...q, land.camp)); for (const x of [-1.05, 0, 1.05]) lamp(x, 9, 1.4, tower); lamp(6, 3, 2.7, tower); lamp(4.6, 3, 2.7, tower); lamp(-2, 2.6, .9, dhow);

  /* ---- the visitor's name, engraved on the falcon's leg ring ---- */
  const NC = document.createElement('canvas'); NC.width = 2048; NC.height = 416; const nameT = new CanvasTexture(NC); nameT.colorSpace = NoColorSpace; nameT.anisotropy = 8;
  const SX = STAGE[0], SY = STAGE[1], SZ = STAGE[2], macro = new Group(); macro.position.set(SX, SY, SZ); world.add(macro); const ringU = { ...U, uMap: { value: nameT }, uFlip: { value: 1 } };
  { const legM = std({ color: '#f0ab17', roughness: .42 }); legM.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position;'); s.fragmentShader = 'varying vec3 vC;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', 'float a=atan(vC.x,vC.z);float fr=smoothstep(.98,.90,abs(a));float r1=vC.y*.82+.10*cos(a*2.);vec2 f1=vec2(.5+a*.28,fract(r1));float k1=smoothstep(.0,.10,f1.y)*smoothstep(1.,.965,f1.y);float r2=vC.y*1.9;float o2=.5*mod(floor(r2),2.);vec2 f2=vec2(fract(a*4.6+o2),fract(r2));float k2=smoothstep(.56,.44,length((f2-.5)*vec2(1.,.92)));float sc=mix(k2,k1,fr);diffuseColor.rgb*=mix(vec3(.55,.40,.26),vec3(1.05),sc)*(.86+.22*no(vC.xy*vec2(2.,7.))+.06*no(vC.xy*40.));diffuseColor.rgb*=1.+fr*.20*(f1.y-.5);'); };
    mesh(new CylinderGeometry(1.92, 2.02, 9, 72, 24), legM, macro).position.y = 1.2; const cuffM = hideM; const cu = mesh(new CylinderGeometry(2.30, 2.34, 1.5, 72, 1, true), cuffM, macro); cu.position.y = 3.05; for (const y of [2.42, 3.68]) { const t = mesh(new TorusGeometry(2.33, .045, 8, 90).rotateX(Math.PI / 2), std({ color: '#e9b04a' }), macro); t.position.y = y; }
    const strap = mesh(new BoxGeometry(.75, 5.2, .1), cuffM, macro); strap.position.set(3.05, .8, .5); strap.rotation.z = .22; const bl = mesh(new SphereGeometry(.62, 28, 20), std({ color: '#e8b048', metalness: .6, roughness: .3, emissive: '#6b4300', emissiveIntensity: .35 }), macro); bl.position.set(-2.95, 2.5, .5);
    const toeM = std({ color: '#eeb01f', roughness: .45 }); toeM.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position;'); s.fragmentShader = 'varying vec3 vC;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', 'float rr=fract(length(vC.xz)*1.7);diffuseColor.rgb*=mix(vec3(.62,.47,.28),vec3(1.04),smoothstep(0.,.10,rr)*smoothstep(1.,.95,rr))*(.88+.2*no(vC.xz*5.));'); };
    const gl = mesh(new SphereGeometry(1, 48, 32), hideM, macro); gl.scale.set(9, 3.4, 6); gl.position.set(0, -5.9, -1); for (const [a, l] of [[-.75, 1], [0, 1.15], [.75, 1]]) { const f = []; for (let i = 0; i < 26; i++) { const t = i / 25; f.push(new SphereGeometry(.90 - t * .30, 18, 14).scale(1, .82, 1.1).translate(Math.sin(a) * (1.2 + t * 4.2 * l), -2.35 + Math.sin(t * 2.6) * .55 - t * .55, Math.cos(a) * (1.2 + t * 4.2 * l))); } mesh(mergeGeometries(f), toeM, macro); const e = 1.2 + 4.2 * l, cl = new CatmullRomCurve3([[0, -2.75], [.75, -2.6], [1.35, -3.0], [1.6, -3.8]].map(([d, y]) => V(Math.sin(a) * (e + d), y, Math.cos(a) * (e + d)))), tg = new TubeGeometry(cl, 24, 1, 16), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const u = Math.floor(i / 17) / 24, c = cl.getPoint(u), q = .42 * Math.pow(1 - u, .7) + .015; tp.setXYZ(i, c.x + (tp.getX(i) - c.x) * q, c.y + (tp.getY(i) - c.y) * q, c.z + (tp.getZ(i) - c.z) * q); } tg.computeVertexNormals(); mesh(tg, std({ color: '#16130f', roughness: .28 }), macro); }
    const rg = new CylinderGeometry(2.42, 2.42, 1.62, 120, 1, true, -Math.PI / 2, Math.PI), rb = new CylinderGeometry(2.42, 2.42, 1.62, 60, 1, true, Math.PI / 2, Math.PI); const metal = (front) => new ShaderMaterial({ side: DoubleSide, uniforms: ringU, vertexShader: 'uniform float uFlip;varying vec2 u;varying vec3 n,w;void main(){u=vec2(uFlip>0.?uv.x:1.-uv.x,uv.y);n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `uniform sampler2D uMap;uniform vec3 uTop,uLow,uSun,uSunD;varying vec2 u;varying vec3 n,w;${NOISE}
      void main(){vec2 e=vec2(.0011,.0050);float m=${front ? 'texture2D(uMap,u).r' : '0.'};float gx=${front ? 'texture2D(uMap,u+vec2(e.x,0.)).r-texture2D(uMap,u-vec2(e.x,0.)).r' : '0.'},gy=${front ? 'texture2D(uMap,u+vec2(0.,e.y)).r-texture2D(uMap,u-vec2(0.,e.y)).r' : '0.'};vec3 N=normalize(n);vec3 T=normalize(cross(vec3(0.,1.,0.),N));N=normalize(N+T*gx*.75+vec3(0.,1.,0.)*gy*.75+.05*(no(vec2(u.x*6.,u.y*190.))-.5));
      vec3 v=normalize(cameraPosition-w),r=reflect(-v,N);float y=r.y*.5+.5;vec3 env=mix(vec3(.30,.17,.06),uLow,smoothstep(.36,.56,y));env=mix(env,uTop*.9+.05,smoothstep(.62,.95,y));float sp=pow(max(0.,dot(r,uSunD)),26.);float di=.35+.65*max(0.,dot(N,uSunD));vec3 c=vec3(1.,.72,.26)*(env*.62+di*.42)+vec3(1.,.9,.6)*sp*1.3;
      float ed=smoothstep(.055,.02,min(u.y,1.-u.y));c*=1.-ed*.4;c=mix(c,vec3(.075,.035,.010),m*.93);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }); mesh(rg, metal(true), macro, false); mesh(rb, metal(false), macro, false); for (const y of [-.81, .81]) { const t = mesh(new TorusGeometry(2.42, .05, 10, 110).rotateX(Math.PI / 2), std({ color: '#f2b640', roughness: .3, metalness: .3 }), macro); t.position.y = y; } }
  function writeName(s) {
    const name = (s || 'your-company').slice(0, 30), c = NC.getContext('2d'), w = NC.width, h = NC.height; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = '#f00'; c.lineWidth = 7; for (const y of [44, h - 44]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const max = w * .60; let f = 270; const F = () => { c.font = `600 ${f}px Handjet, "Readex Pro", sans-serif`; }; F(); const m = c.measureText(name).width; if (m > max) { f *= max / m; F(); } const tw = c.measureText(name).width; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + f * .05); for (const s1 of [-1, 1]) for (let k = 0; k < 3; k++) { const x = w / 2 + s1 * (tw / 2 + 90 + k * 74); c.save(); c.translate(x, h / 2); c.rotate(Math.PI / 4); c.fillRect(-17, -17, 34, 34); c.restore(); } nameT.needsUpdate = true;
  }

  /* ---- the falcon's sight: a second view of the same land, seen through a circle ---- */
  let shot = null; const lensU = { uMap: { value: null }, uRes: { value: new Vector2(1, 1) }, uC: { value: new Vector2(.5, .5) }, uR: { value: 0 }, uZ: { value: 1 }, uDim: { value: 0 }, uTime: time }, lensS = new Scene(), lensC = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  { const q = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: lensU, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D uMap;uniform vec2 uRes,uC;uniform float uR,uZ,uDim,uTime;void main(){vec2 p=gl_FragCoord.xy-uC*uRes;float d=length(p);float px=uRes.y/900.;if(d>uR+3.5*px){float a=uDim*(.30+.25*smoothstep(uR*2.6,uR,d));gl_FragColor=vec4(.015,.09,.12,a);return;}
      float k=d/uR;vec2 q=p*(1.+.10*pow(k,5.)*uDim)*uZ;vec2 uv=.5+q/uRes;vec2 ab=normalize(p+.01)*pow(k,6.)*3.5*px*uDim/uRes;vec3 c=vec3(texture2D(uMap,uv+ab).r,texture2D(uMap,uv).g,texture2D(uMap,uv-ab).b);c*=1.-.34*pow(k,9.)*uDim;float an=atan(p.y,p.x);float tick=step(abs(mod(an+.7854,1.5708)-.7854),.012)*smoothstep(uR-26.*px,uR-25.*px,d);float ring=smoothstep(uR-3.2*px,uR-2.*px,d);c=mix(c,vec3(1.,.74,.06),max(ring,tick)*uDim);gl_FragColor=vec4(c,1.);}` })); q.frustumCulled = false; lensS.add(q); }

  /* ---- track ---- */
  let keys = [], curves = {}, scroll = 0, goal = 0, portrait = false, quality = 1, now = null, shw = 0, wing = 0, fall = 0; const B = V(0, 0, 0), look = V(0, 0, 0), eye = V(0, 0, 0), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.35 : 1.6) * quality); renderer.setSize(w, h, false); cam.aspect = cam2.aspect = w / h; if (shot) { shot.dispose(); shot = null; } return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; let prev = {};
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null);
    keys.forEach((k) => { for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; }); const xs = keys.map((k) => k.y); for (const ch in CHANNELS) curves[ch] = track(xs, keys.map((k) => k[ch]));
  }
  function aim(c, px, py, pz, lx, ly, lz, fov, sh, sv) {
    const W0 = canvas.clientWidth || innerWidth, H0 = canvas.clientHeight || innerHeight; c.position.set(px * dir, py, pz); look.set(lx * dir, ly, lz); c.lookAt(look);
    const sq = portrait ? 1 : Math.max(1, 1.6 / c.aspect); c.fov = sq > 1 ? Math.atan(Math.tan(fov * RAD / 2) * sq) / RAD * 2 : fov; c.setViewOffset(W0, H0, -sh * W0 * dir, -sv * H0, W0, H0); c.updateMatrixWorld();
  }
  function pose(s, dt) {
    world.scale.x = dir; land.LU.uDir.value = dir; ringU.uFlip.value = dir; const t = time.value, k = clamp(s.ang), a = k * TURNS * Math.PI * 2;
    /* the bird */
    const live = 1 - s.still, sway = (1 - s.sit) * live, r = s.rad; B.set(s.bx + Math.cos(a) * r + Math.sin(t * .7) * .10 * sway, s.by + Math.sin(t * 1.1) * .07 * sway, s.bz + Math.sin(a) * r);
    wing += dt * mix(7, 12.5, clamp(s.beat)) * live; const up = Math.sin(wing), b = s.beat, breathe = Math.sin(t * 1.7) * .006 * s.sit;
    nest.position.copy(B); nest.rotation.set(-s.pit * RAD * (1 - s.sit), s.yw * RAD - a, s.rol * RAD * (1 - s.sit)); nest.scale.setScalar(1 + breathe);
    const h = 1 - s.hood, start = sstep(.0, .34, h), off = sstep(.42, 1, h), twitch = (i) => { const q = Math.floor(t * .8 + i), f = sstep(0, .10, (t * .8 + i) % 1); return mix(rnd(q, i + 1) - .5, rnd(q + 1, i + 1) - .5, f); }, free = s.sit * sstep(.8, 1, h);
    bird.pose({ fold: clamp(s.fold + b * .22 * Math.max(0, up) * (1 - s.fold)), sweep: .35 + s.fold * .6 + b * .25 * Math.max(0, up), flap: .10 + b * .72 * up + Math.sin(t * .9) * .025 * live, hand: -.10 + b * .55 * Math.sin(wing - 1.15), sit: s.sit, legs: s.legs, fan: s.fan, lift: s.lift, t, hy: s.hy + free * twitch(0) * .5 + (1 - s.sit) * Math.sin(t * .6) * .12 * live, hp: s.hp + free * twitch(3) * .16, hr: free * twitch(5) * .25, blink: Math.max(1 - sstep(.40, .56, h), free * sstep(.96, .985, Math.sin(t * 1.3 + Math.sin(t * .7) * 2))) });
    bird.hood.visible = hand.visible = h < .995; bird.hide(h < .62); if (hand.visible) { const ox = off * 1.15, oy = off * .95 + Math.sin(off * Math.PI) * .10; bird.hood.position.set(ox, oy, off * .10); bird.hood.rotation.set(0, off * .5, -off * .5); hand.position.set(ox + (1 - start) * .75, .055 + oy + (1 - start) * .55, off * .10); }
    /* the camera */
    const q = s.rel, mx = mouse.x * s.sway, my = mouse.y * s.sway * .5; eye.set(s.cx + B.x * q + mx, s.cy + B.y * q - my, s.cz + B.z * q); aim(cam, eye.x, eye.y, eye.z, s.lx + B.x * q + mx * .2, s.ly + B.y * q, s.lz + B.z * q, s.fov, s.sh, s.sv); const cx = look.x, cy = look.y, cz = look.z;
    /* the light */
    let i = 0; while (i < AIR.length - 2 && s.air > AIR[i + 1].t) i++; const A = AIR[i], C = AIR[i + 1], f = clamp((s.air - A.t) / (C.t - A.t)), v = A.r.map((x, n) => mix(x, C.r[n], f)), night = v[4]; U.uTop.value.copy(A.a).lerp(C.a, f); U.uLow.value.copy(A.b).lerp(C.b, f); U.uSun.value.copy(A.c).lerp(C.c, f); U.uNight.value = night; land.lampM.emissiveIntensity = sstep(.3, 1, night) * 5; land.lampM.visible = night > .02; const el = v[2] * RAD, az = v[3] * RAD; U.uSunD.value.set(Math.sin(az) * Math.cos(el) * dir, Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    const far = Math.max(12, s.shw * 3); sun.target.position.set(cx, cy, cz); if (s.shw < 6 && s.sit < .5) sun.target.position.set(B.x * dir, B.y, B.z); sun.position.copy(sun.target.position).addScaledVector(U.uSunD.value, far); sun.target.updateMatrixWorld(); sun.color.copy(U.uSun.value); sun.intensity = v[0]; sun.shadow.normalBias = s.shw < 6 ? .006 : .05;
    if (Math.abs(shw - s.shw) > .02 * s.shw) { shw = s.shw; const c = sun.shadow.camera; c.left = c.bottom = -shw; c.right = c.top = shw; c.near = .5; c.far = far * 2.4; c.updateProjectionMatrix(); }
    hemi.intensity = v[1] * 1.25; hemi.color.copy(U.uTop.value).lerp(U.uLow.value, .75).lerp(WHITE, .3); hemi.groundColor.copy(A.d).lerp(C.d, f); scene.fog.color.copy(U.uLow.value); scene.fog.near = s.fn; scene.fog.far = s.ff; dome.position.set(cam.position.x, cam.position.y * .92, cam.position.z);
    /* everything else */
    const macroOn = s.cx > 400; macro.visible = macroOn; nest.visible = !macroOn; man.visible = !macroOn; land.LU.uTrack.value = s.track; trailU.uK.value = s.trail * k; trailU.o.visible = s.trail > .01 && k > .001;
    const ls = s.lure, sw = t * 5.2; lure.visible = cord.visible = ls > .01; if (ls > .01) { const rr = 1.55 * ls; lure.position.set(HAND.x + .25 + Math.cos(sw) * rr * .5, HAND.y + Math.sin(sw) * rr, HAND.z - .2 - Math.cos(sw) * rr); const d = lure.position.clone().sub(HAND); cord.position.copy(HAND); cord.scale.y = d.length(); cord.quaternion.setFromUnitVectors(Y, d.clone().normalize()); lure.quaternion.setFromUnitVectors(Y, d.negate().normalize()); lure.scale.setScalar(1.3 * Math.min(1, ls * 2)); }
    fall += dt * (s.rush * 2.2) * live; streakU.uFall.value = fall; streakU.uRush.value = s.rush * live; streakU.uStill.value = s.still; streakU.uC.value.copy(B); streaks.visible = s.rush > .01 || s.still > .01;
    gate.visible = s.gate > .01; const go = clamp(s.gate - 1); gate.scale.setScalar(Math.max(.001, ease(clamp(s.gate)))); gateU.uOpen.value = ease(go); rimM.color.copy(RED).lerp(SEA, sstep(.05, .4, go)); rimM.emissive.copy(rimM.color); rim.rotation.y = t * .2;
    down.visible = s.still > .01; if (down.visible) { for (let n = 0; n < FL; n++) { const a2 = rnd(n, 81) * 6.283, r2 = .55 + rnd(n, 82) * 1.5; tmp.position.set(s.bx + Math.cos(a2) * r2, GATE + .2 + rnd(n, 83) * 2.8 + Math.sin(t * 2 + n) * .03, s.bz + Math.sin(a2) * r2); tmp.rotation.set(n + t * .4, n * 2.1, n * 1.3 + t * .3); tmp.scale.setScalar(s.still * (.6 + rnd(n, 84) * .8)); tmp.updateMatrix(); down.setMatrixAt(n, tmp.matrix); } down.instanceMatrix.needsUpdate = true; }
    const tn = ease(clamp(s.town)); dhow.visible = tower.visible = tn > .001 && !macroOn; dhow.position.x = mix(-74, portrait ? -9 : 1, 1 - Math.pow(1 - tn, 2)); tower.position.x = portrait ? 11 : 23; tower.position.y = -19 * (1 - sstep(.1, 1, tn)); dhow.position.y = -.15 + Math.sin(t * .9) * .12; dhow.rotation.z = Math.sin(t * .7) * .02; tents.forEach((g, n) => { const e = clamp(s.more * 1.9 - n * .16), z = e <= 0 ? 0 : 1 + 2.2 * Math.pow(e - 1, 3) + 1.2 * Math.pow(e - 1, 2); g.visible = e > 0; g.scale.setScalar(Math.max(.001, z)); }); land.clouds.visible = !macroOn;
  }
  const WHITE = new Color('#fff');
  function draw(s) {
    const L = s.lens, W0 = renderer.domElement.width, H0 = renderer.domElement.height;
    if (L > .002 && L < .999) {
      const g = ease(clamp((L - .42) / .56)), A = SIGHT.far, C = portrait ? SIGHT.nearTall : SIGHT.near, p = A.map((v, i) => mix(v, C[i], g)); if (!shot) { shot = new FramebufferTexture(W0, H0); lensU.uMap.value = shot; lensU.uRes.value.set(W0, H0); }
      const nv = nest.visible; nest.visible = false; const fn = scene.fog.near, ff = scene.fog.far; scene.fog.near = mix(fn, 300, .8); scene.fog.far = mix(ff, 1100, .5); aim(cam2, ...p); dome.position.set(cam2.position.x, cam2.position.y * .92, cam2.position.z); const sp = sun.position.clone(), st = sun.target.position.clone(), c = sun.shadow.camera, old = c.right; sun.target.position.set(CAMP[0] * dir, CAMP[1], CAMP[2]); sun.position.copy(sun.target.position).addScaledVector(U.uSunD.value, 90); sun.target.updateMatrixWorld(); c.left = c.bottom = -30; c.right = c.top = 30; c.far = 220; c.updateProjectionMatrix();
      renderer.clear(); renderer.render(scene, cam2); renderer.copyFramebufferToTexture(shot); c.left = c.bottom = -old; c.right = c.top = old; c.far = Math.max(12, shw * 3) * 2.4; c.updateProjectionMatrix(); sun.position.copy(sp); sun.target.position.copy(st); sun.target.updateMatrixWorld(); nest.visible = nv; scene.fog.near = fn; scene.fog.far = ff; dome.position.set(cam.position.x, cam.position.y * .92, cam.position.z);
      const v = V(CAMP[0] * dir, CAMP[1] + 1, CAMP[2]).project(cam), e = ease(clamp((L - .45) / .5)), small = clamp(L / .32), base = Math.min(W0, H0) * (portrait ? .36 : .27), full = Math.hypot(W0, H0) * .56; lensU.uC.value.set(mix(clamp(v.x * .5 + .5, Math.min(.5, base / W0 + .04), Math.max(.5, .96 - base / W0)) + mouse.x * .015, .5, e), mix(clamp(v.y * .5 + .5, .2, .8) - mouse.y * .015, .5, e)); lensU.uR.value = Math.max(1, mix(base * (small < 1 ? 1 + 1.7 * Math.pow(small - 1, 3) + .7 * Math.pow(small - 1, 2) : 1), full, e * e)); lensU.uZ.value = mix(.95, 1, e); lensU.uDim.value = Math.min(1, small * 1.5) * (1 - sstep(.8, 1, e));
      renderer.clear(); renderer.render(scene, cam); renderer.render(lensS, lensC);
    } else { renderer.clear(); renderer.render(scene, cam); }
  }
  function render(y, dt) {
    if (!keys.length) return; mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    const s = {}; for (const k in curves) s[k] = curves[k](y); now = s; const d = reduced ? 0 : dt * (1 - .96 * s.still); time.value += d; pose(s, d); draw(s);
  }
  let raf = 0, on = true, last = 0, slow = 0;
  function frameLoop(t) {
    raf = requestAnimationFrame(frameLoop); if (!on) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016), real = (t - last) / 1000; last = t;
    scroll += (goal - scroll) * (reduced ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - scroll) < .3) scroll = goal; render(scroll, dt);
    if (real > .030) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .55) { quality -= .15; slow = 0; size(); }
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  writeName(''); if (reduced) { time.value = 7; wing = 1.1; }
  /* places in the world that labels on the page are tied to */
  const pv = V(0, 0, 0), turn = (n) => { const p = spin((n + .25) / TURNS); return [p[0], p[1], p[2]]; }, spot = (n, y) => [CAMP[0] + PLACES[n][0], CAMP[1] + y, CAMP[2] + PLACES[n][1]];
  /* the point on the ring furthest to the right of the picture, so its label never covers the falcon */
  const rimAt = (o) => { const a = Math.atan2(cam.position.x * dir - AXIS[0], cam.position.z - AXIS[2]) + Math.PI * .5 - o; return [AXIS[0] + Math.sin(a) * 1.62, GATE - 1.35, AXIS[2] + Math.cos(a) * 1.62]; };
  const PINS = { s0: () => turn(0), s1: () => turn(1), s2: () => turn(2), s3: () => turn(3), client: () => [CAMP[0], CAMP[1] + 2.8, CAMP[2]], contacts: () => [CAMP[0] + 13, CAMP[1] + 2, CAMP[2] + 5.6], deals: () => [CAMP[0] - 14.4, CAMP[1] + 6, CAMP[2] + 3.4], projects: () => spot('projects', 3.6), invoices: () => [CAMP[0] - 11.4, CAMP[1] + 1.6, CAMP[2] - 10], bird: () => [B.x, B.y + .55, B.z], gateA: () => rimAt(portrait ? -1.3 : -.62), gateB: () => rimAt(portrait ? -1.3 : -.62), dhow: () => [dhow.position.x, 13, -92], tower: () => [tower.position.x, 15, -66] };
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0); render(y, 0); },
    async warm() { const v = [gate, streaks, down, macro, trailU.o, lure, cord]; v.forEach((o) => { o.visible = true; }); await renderer.compileAsync(scene, cam);
      /* draw one frame of each scene now, so nothing has to be loaded in the middle of a scroll */
      for (const k of keys.filter((q, i) => i % 2 === 0 || q.at[0] === 'claim')) { render(k.y, 0); await new Promise((r) => setTimeout(r)); } }, setDir(d) { dir = d; }, writeName,
    pin(n) { const [x, y, z] = PINS[n](); pv.set(x * dir, y, z).project(cam); return { x: (pv.x * .5 + .5) * canvas.clientWidth, y: (-pv.y * .5 + .5) * canvas.clientHeight }; },
    get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); }, info: renderer.info,
  };
}
