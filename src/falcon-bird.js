/* The falcon, made in code: a lofted body, a separate head that keeps level, and some 340 feathers set on two folding wings and a tail.
   Local frame: +Z is forward, +Y up. One unit is about half a metre. Perched, the origin is between the feet; flying, it is inside the body. */
import {
  Group, Mesh, InstancedMesh, InstancedBufferAttribute, BufferGeometry, BufferAttribute, SphereGeometry, CylinderGeometry, TorusGeometry, LatheGeometry, Vector2, Vector3, Matrix4,
  MeshStandardMaterial, DoubleSide, CatmullRomCurve3, Color,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), D = Math.PI / 180;
const V = (x, y, z) => new Vector3(x, y, z), rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const NOISE = 'float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}\n';

export function createBird() {
  const root = new Group(), mats = [];
  const std = (o) => { const m = new MeshStandardMaterial({ roughness: .8, side: DoubleSide, ...o }); mats.push(m); return m; };
  const mesh = (g, m, p = root) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  /* ---- body: rings along a spine that bends between flying and sitting ---- */
  const FLY = [[-.44, .012, .030, .022], [-.34, .005, .062, .046], [-.20, -.008, .100, .080], [-.03, -.018, .126, .110], [.12, -.010, .130, .118], [.24, .010, .104, .098], [.33, .026, .078, .078], [.39, .034, .060, .064]];
  const SIT = [[-.20, .155, .034, .026], [-.165, .235, .080, .062], [-.105, .345, .122, .108], [-.045, .465, .146, .134], [.000, .580, .142, .130], [.030, .680, .110, .104], [.050, .755, .086, .086], [.062, .815, .064, .068]];
  const RN = 34, RS = 30, bodyG = new BufferGeometry(), pos = new Float32Array((RN + 1) * (RS + 1) * 3), uv = new Float32Array((RN + 1) * (RS + 1) * 2), ix = [];
  for (let i = 0; i <= RN; i++) for (let j = 0; j <= RS; j++) { const k = i * (RS + 1) + j; uv[k * 2] = i / RN; uv[k * 2 + 1] = j / RS; if (i < RN && j < RS) ix.push(k, k + 1, k + RS + 1, k + 1, k + RS + 2, k + RS + 1); }
  bodyG.setAttribute('position', new BufferAttribute(pos, 3)); bodyG.setAttribute('uv', new BufferAttribute(uv, 2)); bodyG.setIndex(ix);
  const bodyM = std({ roughness: .86 }); bodyM.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec2 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=uv;');
    s.fragmentShader = 'varying vec2 vB;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `
      float a=abs(vB.y*2.-1.);float belly=smoothstep(.36,.60,a);
      vec2 g=vec2(vB.y*26.,vB.x*22.);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);float r=ha(id);
      float d=length(vec2((f.x-.5)*1.05,(1.-f.y)*.78));float edge=smoothstep(.40,.54,d)*(1.-smoothstep(.62,.8,d));float under=smoothstep(.78,.5,d);
      vec3 back=mix(vec3(.070,.040,.025),vec3(.125,.075,.045),r);back=mix(back,vec3(.42,.29,.17),edge*.62);back*=.72+.4*under;
      float dw=.19*pow(max(0.,1.-f.y),.7)*smoothstep(0.,.26,f.y);float drop=smoothstep(dw+.05,dw-.03,abs(f.x-.5+.05*(r-.5)))*step(.02,dw);
      vec3 bel=mix(vec3(.93,.86,.73),vec3(.98,.94,.85),r)*(.86+.16*under);bel=mix(bel,vec3(.13,.072,.042),drop*(.55+.45*r)*smoothstep(1.02,.7,vB.x));
      diffuseColor.rgb=mix(back,bel,belly);`);
  };
  const body = mesh(bodyG, bodyM); body.frustumCulled = false;
  function loft(k) {
    const P = FLY.map((a, i) => a.map((v, n) => mix(v, SIT[i][n], k))), at = (t) => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), f = x - i, g = (n) => { const a = P[Math.max(0, i - 1)][n], b = P[i][n], c = P[i + 1][n], d = P[Math.min(P.length - 1, i + 2)][n]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }; return [g(0), g(1), g(2), g(3)]; };
    for (let i = 0; i <= RN; i++) {
      const [z, y, rx, ry] = at(i / RN), p = at(Math.max(0, i / RN - .02)), q = at(Math.min(1, i / RN + .02)); let tz = q[0] - p[0], ty = q[1] - p[1]; const l = Math.hypot(tz, ty) || 1; tz /= l; ty /= l;
      for (let j = 0; j <= RS; j++) { const a = j / RS * Math.PI * 2 - Math.PI, c = Math.cos(a), s = Math.sin(a), n = (i * (RS + 1) + j) * 3, dy = c * ry * (c < 0 ? 1.06 : .94); pos[n] = s * rx; pos[n + 1] = y + dy * tz; pos[n + 2] = z - dy * ty; }
    }
    bodyG.attributes.position.needsUpdate = true; bodyG.computeVertexNormals();
  }

  /* ---- head ---- */
  const head = new Group(); root.add(head);
  const headG = new SphereGeometry(1, 40, 30); { const p = headG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = clamp((z + 1) / 2); p.setXYZ(i, x * .083 * (1 - .20 * f * f), y * (y > 0 ? .072 : .078) * (1 - .22 * f * f), z * .102); } headG.computeVertexNormals(); }
  const headM = std({ roughness: .85 }); headM.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position/vec3(.083,.075,.102);');
    s.fragmentShader = 'varying vec3 vH;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 h=vH;float st=no(vec2(atan(h.x,h.y)*9.,h.z*3.5))*.6+no(vec2(atan(h.x,h.y)*26.,h.z*9.))*.4;
      vec3 cream=vec3(.96,.90,.78),brown=vec3(.10,.056,.033);float crown=smoothstep(.30,.62,h.y+.12*st);float nape=smoothstep(.15,-.45,h.z)*smoothstep(-.35,.15,h.y);
      vec3 c=mix(cream,mix(vec3(.36,.235,.14),brown,smoothstep(.35,.7,st)),clamp(crown*.95+nape,0.,1.));
      float mal=smoothstep(.17,.07,abs(h.z-.40+.22*(h.y+.2)))*smoothstep(.12,-.08,h.y)*smoothstep(-.86,-.5,h.y)*step(.12,abs(h.x));c=mix(c,brown*.8,mal*.92);
      float eyel=smoothstep(.16,.05,abs(h.y-.20))*smoothstep(.55,.2,h.z)*smoothstep(-.7,-.1,h.z);c=mix(c,brown,eyel*.6);diffuseColor.rgb=c*(.9+.16*st);`);
  };
  mesh(headG, headM, head);
  /* beak: a short hook, yellow at the root */
  { const N = 14, M = 14, p = [], col = [], id = [], cy = new Color('#f2b21c'), cb = new Color('#4d5a66'), ck = new Color('#15171b'); for (let i = 0; i <= N; i++) { const t = i / N, a = t * 1.75, cz = .082 + Math.sin(a) * .050, cY = -.004 - (1 - Math.cos(a)) * .036, r = .031 * Math.pow(1 - t, .62) + .0012, tz = Math.cos(a), ty = -Math.sin(a) * .8; for (let j = 0; j <= M; j++) { const b = j / M * Math.PI * 2, u = Math.cos(b), w = Math.sin(b); p.push(w * r * .82, cY + u * r * tz, cz - u * r * ty); const c = t < .22 ? cy : cb.clone().lerp(ck, clamp((t - .22) / .6)); col.push(c.r, c.g, c.b); if (i < N && j < M) { const k = i * (M + 1) + j; id.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); g.setIndex(id); g.computeVertexNormals(); mesh(g, std({ vertexColors: true, roughness: .32 }), head);
    const lower = mesh(new SphereGeometry(1, 14, 10), std({ color: '#d79a1c', roughness: .4 }), head); lower.scale.set(.021, .012, .036); lower.position.set(0, -.030, .078); }
  const eyeM = std({ color: '#0d0806', roughness: .06, metalness: .15, emissive: '#1c0f08' }), ringM = std({ color: '#f4b81e', roughness: .45 }), glintM = std({ color: '#fff', emissive: '#fff', emissiveIntensity: 1.2 }), lidM = std({ color: '#c89a5c', roughness: .7 }), lids = [];
  for (const s of [-1, 1]) {
    const n = V(s * .80, .18, .56).normalize(), e = new Group(); head.add(e); e.position.set(s * .0600, .015, .046); e.lookAt(head.localToWorld(e.position.clone().add(n)));
    const ball = mesh(new SphereGeometry(.0205, 20, 16), eyeM, e); ball.scale.z = .7; const ring = mesh(new TorusGeometry(.0206, .0031, 8, 26), ringM, e); ring.position.z = .003; const gl = mesh(new SphereGeometry(.0042, 8, 6), glintM, e); gl.position.set(-.006 * s, .008, .0125); gl.castShadow = false;
    const lid = mesh(new SphereGeometry(.0222, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), lidM, e); lid.scale.z = .78; lids.push(lid);
  }
  const brows = [];
  /* brow ridge: what makes a falcon look like one */
  for (const s of [-1, 1]) { const b = mesh(new SphereGeometry(1, 16, 12), std({ color: '#80593a', roughness: .95 }), head); b.scale.set(.013, .0055, .031); b.position.set(s * .0540, .0345, .046); b.rotation.set(.22, s * -.46, s * -.30); brows.push(b); }

  /* ---- the hood (burqa), and the plume it is lifted by ---- */
  const hood = new Group(); head.add(hood);
  { const g = new SphereGeometry(1, 48, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = clamp((z + 1) / 2); p.setXYZ(i, x * .098 * (1 - .15 * f * f), y * .092 * (1 - .12 * f * f), z * .114); } g.computeVertexNormals();
    const m = std({ roughness: .5 }); m.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position/vec3(.098,.092,.114);'); s.fragmentShader = 'varying vec3 vH;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 h=vH;float mo=length(vec2(h.x*1.05,h.y+.16));if(h.y<-.66-.20*h.z||(h.z>0.&&mo<.44))discard;float side=length(vec2(h.y-.10,h.z-.30)*vec2(1.,.92));float seam=abs(side-.55);
      vec3 red=vec3(.30,.012,.018),teal=vec3(.006,.10,.11),gold=vec3(.80,.46,.07);vec3 c=side<.55?teal:red;c*=.8+.35*no(h.zy*24.);
      float stitch=smoothstep(.045,.025,seam);c=mix(c,gold,stitch);float ed=smoothstep(.10,.05,min(abs(h.y+.66+.20*h.z),h.z>0.?abs(mo-.44):9.));c=mix(c,gold*.8,ed);
      float star=smoothstep(.02,-.02,length(vec2(h.y-.10,h.z-.30))-.17-.05*cos(atan(h.y-.10,h.z-.30)*8.));c=mix(c,gold,star*step(side,.55));c=mix(c,gold,smoothstep(.05,.03,abs(h.x))*.9);diffuseColor.rgb=c;`); }; mesh(g, m, hood);
    const gold = std({ color: '#e2a52c', metalness: .5, roughness: .35 }); const k = mesh(new SphereGeometry(.016, 14, 10), gold, hood); k.position.y = .092; const plume = []; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .35 + rnd(i) * .5, l = .07 + rnd(i, 2) * .05, c = new CylinderGeometry(.0005, .0045, l, 5).translate(0, l / 2, 0); c.rotateX(r * .55); c.rotateY(a); c.translate(0, .10, 0); plume.push(c); } mesh(mergeGeometries(plume), std({ color: '#f6efe0', roughness: .9 }), hood);
    for (const s of [-1, 1]) { const b = mesh(new CylinderGeometry(.0035, .0035, .13, 6), std({ color: '#3b2417' }), hood); b.position.set(s * .03, -.03, -.135); b.rotation.x = 1.2; b.rotation.z = s * .25; } }

  /* ---- feathers ---- */
  function featherG(pointed) {
    const N = 12, M = 4, p = [], n = [], u = [], id = [];
    for (let i = 0; i <= N; i++) { const s = i / N, w = pointed ? Math.pow(Math.max(0, 1 - Math.pow(s, 2.6)), .62) * mix(.62, 1, Math.min(1, s * 2.6)) : Math.pow(Math.max(0, 1 - Math.pow(s, 5)), .5) * mix(.7, 1, Math.min(1, s * 3)); for (let j = 0; j <= M; j++) { const c = j / M * 2 - 1; p.push(c * w * .5, .16 * s * s * (pointed ? .30 : .12) - .06 * c * c * w * .5, s); n.push(c * .35, 1, 0); u.push(s, c); if (i < N && j < M) { const k = i * (M + 1) + j; id.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); g.setIndex(id); return g;
  }
  /* kind: 0 flight feather, 1 covert above, 2 covert below, 3 tail */
  const fm = std({ roughness: .78 }); fm.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 iK;varying vec2 vF;varying vec3 vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=uv;vK=iK;');
    s.fragmentShader = 'varying vec2 vF;varying vec3 vK;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `
      float s=vF.x,c=vF.y,k=vK.x,r=vK.y,t=vK.z;bool top=gl_FrontFacing;float flight=step(k,.5)+step(2.5,k);
      float edge=smoothstep(.62,.95,abs(c))+smoothstep(.86,.98,s);float barb=.9+.1*sin((s*7.+abs(c)*2.2)*26.);
      vec3 dk=mix(vec3(.075,.043,.027),vec3(.125,.074,.044),r);dk=mix(dk,vec3(.030,.021,.017),t*step(k,.5));
      float bars=smoothstep(.10,.32,sin(s*(k>2.5?30.:26.)+r*2.+abs(c)*1.1));
      vec3 up=dk;if(flight>.5){up=mix(up,vec3(.46,.31,.18),bars*(k>2.5?.55:.42*step(c*(vK.x>9.?-1.:1.),.15))*(1.-t*.55));up=mix(up,vec3(.60,.46,.30),clamp(edge,0.,1.)*.36);}else{up=mix(up,vec3(.46,.32,.19),clamp(edge,0.,1.)*.66);}
      vec3 dn=mix(vec3(.94,.88,.76),vec3(.86,.77,.63),r);
      if(flight>.5){dn=mix(dn,vec3(.26,.165,.10),smoothstep(.0,.4,sin(s*26.+r*2.))*.62);dn=mix(dn,vec3(.06,.04,.03),smoothstep(.78,.98,s)*(.35+.65*t));}
      else{float dr=smoothstep(.34,.12,abs(c))*smoothstep(.25,.5,s)*smoothstep(1.,.86,s);dn=mix(dn,vec3(.15,.085,.05),dr*.85);}
      vec3 col=(k>1.5&&k<2.5)?dn:(top?up:dn);col=mix(col,vec3(.86,.74,.55),smoothstep(.07,.03,abs(c))*flight*(1.-s)*.7);diffuseColor.rgb=col*barb*(.80+.24*smoothstep(0.,.45,s));`);
  };
  const LP = [.40, .44, .485, .535, .59, .645, .695, .735, .75, .70], NS = 12, ROWS = 4, NC = 19, COV = [.090, .118, .150, .205];
  const nPoint = 2 * 10, nRound = 2 * (NS + ROWS * NC * 2) + 12, seeds = (n, f) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(f(i), i * 3); return new InstancedBufferAttribute(a, 3); };
  const gP = featherG(true), gR = featherG(false); gP.setAttribute('iK', seeds(nPoint, (i) => [0, rnd(i % 10, 5), (i % 10) / 9]));
  const RK = []; for (let s = 0; s < 2; s++) { for (let i = 0; i < NS; i++) RK.push([0, rnd(i, 6), .25 - i * .02]); for (const k of [1, 2]) for (let r = 0; r < ROWS; r++) for (let i = 0; i < NC; i++) RK.push([k, rnd(i + r * 31, 7), 0]); } for (let i = 0; i < 12; i++) RK.push([3, rnd(i, 8), .1]); gR.setAttribute('iK', seeds(nRound, (i) => RK[i]));
  const pointed = new InstancedMesh(gP, fm, nPoint), round = new InstancedMesh(gR, fm, nRound); for (const o of [pointed, round]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; root.add(o); }
  /* the arm under the coverts */
  const armM = std({ color: '#8a6a4a', roughness: .9 }), arms = [0, 1].map(() => [0, 1].map(() => mesh(new CylinderGeometry(1, 1, 1, 10).rotateX(Math.PI / 2), armM)));

  /* ---- legs, bells and the leather straps ---- */
  const yel = std({ color: '#f0b01f', roughness: .5 }), blk = std({ color: '#17130f', roughness: .3 }), brassM = std({ color: '#e8b048', metalness: .75, roughness: .28 }), leather = std({ color: '#6b2f1c', roughness: .7 }), thighM = std({ color: '#e9dcc2', roughness: .9 });
  const legs = [-1, 1].map((s) => {
    const g = new Group(), th = mesh(new SphereGeometry(1, 18, 14), thighM), ta = mesh(new CylinderGeometry(.0165, .0150, 1, 12).rotateX(Math.PI / 2), yel); root.add(g); const toes = new Group(); g.add(toes); const ts = [];
    [[-.5, 1], [0, 1.18], [.5, 1], [Math.PI, .8]].forEach(([a, l]) => { const t = new Group(); t.rotation.y = a; toes.add(t); const n = new CatmullRomCurve3([V(0, .012, .008), V(0, .021, .040 * l), V(0, .006, .078 * l)]), q = []; for (let i = 0; i <= 6; i++) { const p = n.getPoint(i / 6), k = new SphereGeometry(.0135 - i * .0008, 10, 8); k.scale(1, .9, 1.15); k.translate(p.x, p.y, p.z); q.push(k); } mesh(mergeGeometries(q), yel, t); const cl = new CylinderGeometry(.0012, .0075, .044, 8).translate(0, .022, 0).rotateX(2.15); cl.translate(0, .008, .080 * l); mesh(cl, blk, t); ts.push(t); });
    const bell = mesh(new SphereGeometry(.021, 16, 12), brassM), cuff = mesh(new CylinderGeometry(.021, .021, .032, 14).rotateX(Math.PI / 2), leather); return { s, g, th, ta, toes, bell, cuff, ts };
  });
  const jess = [-1, 1].map(() => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(13 * 2 * 3), 3)); const id = []; for (let i = 0; i < 12; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(id); const o = mesh(g, leather); o.frustumCulled = false; return o; });

  /* ---- setting the feathers for a pose ---- */
  const m4 = new Matrix4(), dd = V(), nn = V(), ss = V(), pp = V(), qq = V(), R = V(), O = V(), B = V(), N = V(), O2 = V(), N2 = V(), X = V(1, 0, 0);
  const put = (o, i, p, d, n, w, l) => { dd.copy(d).normalize(); ss.crossVectors(n, dd).normalize(); nn.crossVectors(dd, ss); m4.makeBasis(ss.multiplyScalar(w), nn.multiplyScalar(l), dd.multiplyScalar(l)); m4.setPosition(p); o.setMatrixAt(i, m4); };
  const E1 = [.23, .085], W1 = [.47, -.105], H1 = [.665, -.02], E0 = [.030, .20], W0 = [.050, -.055], H0 = [.062, .13];
  /* s: fold 0 open .. 1 shut, sweep 0..1, flap (radians), hand (extra radians past the wrist), sit 0 flying .. 1 perched, fan (tail) 0..1, legs 0 tucked .. 1 forward */
  function pose(s) {
    const k = ease(clamp(s.sit)), f = clamp(s.fold); loft(k); const th = -k * 66 * D;
    let r = 0, pi = 0; const shY = mix(.040, .655, k), shZ = mix(.165, .010, k);
    for (let sd = 0; sd < 2; sd++) {
      const sg = sd ? 1 : -1, roll = -f * mix(52, 66, k) * D, S = V(sg * mix(.075, .112, f * mix(.9, 1, k)), shY + .03 * f * (1 - k), shZ), dih = s.flap * (1 - f), fr = (ang, o, n) => { o.set(Math.cos(ang), Math.sin(ang), 0); n.set(-Math.sin(ang), Math.cos(ang), 0); o.applyAxisAngle(X, th); n.applyAxisAngle(X, th); if (sg < 0) { o.x *= -1; n.x *= -1; } };
      B.set(0, 0, -1).applyAxisAngle(X, th); if (k > 0 && f > .5) B.x = -sg * .05 * k; fr(roll + dih, O, N); fr(roll + dih + s.hand * (1 - f), O2, N2);
      const L = (a, b) => [mix(a[0], b[0], f), mix(a[1], b[1], f)], E = L(E1, E0), W = L(W1, W0), H = L(H1, H0), P = (q, up = 0, hand = false, out = pp) => { const over = q[0] - W[0]; if (!hand || over <= 0) return out.copy(S).addScaledVector(O, q[0]).addScaledVector(B, q[1]).addScaledVector(N, up); return out.copy(S).addScaledVector(O, W[0]).addScaledVector(O2, over).addScaledVector(B, q[1]).addScaledVector(N2, up); };
      const lerp2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], dir = (a, hand) => { const c = Math.cos(a), z = Math.sin(a); return qq.copy(hand ? O2 : O).multiplyScalar(c).addScaledVector(B, z); };
      for (let i = 0; i < 10; i++) { const t = i / 9, a = mix(mix(80, 24 + 26 * s.sweep, Math.pow(t, .85)), mix(93, 88.5, t), f) * D; P(lerp2(lerp2(W, H, t), [mix(-.03, .035, t), .16 + .02 * t], f * f), .004 + .0014 * (f > .5 ? i : -i), true); put(pointed, pi++, pp, dir(a, true), f > .5 ? N : N2, mix(.088, .062, t) * (1 - .1 * f), LP[i]); }
      for (let i = 0; i < NS; i++) { const t = i / (NS - 1), q = t < .72 ? lerp2(W, E, t / .72) : lerp2(E, [0, .06], (t - .72) / .28), a = mix(mix(82, 104, t), mix(92, 95, t), f) * D; P(lerp2(q, [mix(.055, -.085, t), .10 + .05 * (1 - t)], f * f), .006 + .0016 * i * (f > .5 ? 1 : .4)); put(round, r++, pp, dir(a, false), N, .098, mix(.345, .30, t)); }
      for (const face of [1, -1]) for (let row = 0; row < ROWS; row++) for (let i = 0; i < NC; i++) {
        const t = (i + (row % 2) * .5) / NC, hand = t > .66, bone = t < .20 ? lerp2([0, .05], E, t / .20) : t < .66 ? lerp2(E, W, (t - .20) / .46) : lerp2(W, H, (t - .66) / .34), lead = t < .66 ? lerp2([0, -.055], [W[0], W[1] - .012], t / .66) : lerp2([W[0], W[1] - .012], [H[0], H[1] - .008], (t - .66) / .34), q = lerp2(lead, bone, row / (ROWS - 1) * .92);
        const a = mix(t < .66 ? mix(100, 80, t / .66) : mix(80, 34 + 22 * s.sweep, (t - .66) / .34), 91, f) * D, fo = mix(-.105, .072, (row + .5 * (i % 2)) / (ROWS - .5)), up = face * (.030 - row * .0062) * (hand ? mix(1, .45, (t - .66) / .34) : 1) * (face < 0 ? .72 : 1) * (1 - f) + f * (face * .012 + .012 - fo * fo * 5.2 - t * .006), qf = lerp2(q, [fo, mix(-.085, .235, t)], f * f);
        P(qf, up, hand); nn.copy(hand ? N2 : N).addScaledVector(B, -.10 * face * (1 - row / ROWS)).addScaledVector(O, f * fo * 9); if (face < 0) nn.negate(); R.copy(nn); put(round, r++, pp, dir(a, hand).addScaledVector(hand ? N2 : N, -(hand ? .02 : .055) * face), R, mix(hand ? .058 : .068, face < 0 ? .001 : .080, f), mix(COV[row] * (hand ? mix(1, .72, (t - .66) / .34) : 1), .125 + .05 * t, f));
      }
      const ls = P([0, -.030], 0, false, V()).clone(), lw = P([W[0], W[1] + .004], 0, false, V()).clone(), lh = P([H[0], H[1]], 0, true, V()).clone(); segLocal(arms[sd][0], ls, lw, .020, .020); segLocal(arms[sd][1], lw, lh, .012, .013); arms[sd].forEach((o) => { o.visible = f < .5; });
    }
    { const ta = mix(-4, -64, k) * D + s.lift * -.5, base = V(0, mix(.012, .170, k), mix(-.40, -.185, k)); B.set(0, 0, -1).applyAxisAngle(X, ta); N.set(0, 1, 0).applyAxisAngle(X, ta); const sp = mix(3, 13.5, s.fan) * D; for (let i = 0; i < 12; i++) { const c = i - 5.5, a = c * sp * .55; qq.copy(B).multiplyScalar(Math.cos(a)); qq.x += Math.sin(a); pp.copy(base).addScaledVector(N, .010 - Math.abs(c) * .0022); pp.x += c * .0062; put(round, r++, pp, qq, N, .070, .40 - Math.abs(c) * .006); } }
    pointed.instanceMatrix.needsUpdate = round.instanceMatrix.needsUpdate = true;
    /* head */
    head.scale.setScalar(1.13); head.position.set(0, mix(.048, .848, k), mix(.415, .078, k)); head.rotation.set(s.hp || 0, s.hy || 0, s.hr || 0, 'YXZ');
    /* legs */
    legs.forEach((l, i) => {
      const a = V(l.s * .062, mix(-.070, .300, k), mix(-.10, -.050, k)), e = s.legs, tuck = V(l.s * .040, -.062, -.33), out = V(l.s * .075, -.24, .10), foot = tuck.lerp(out, ease(e)).lerp(V(l.s * .062, .008, .010), k), knee = a.clone().lerp(foot, .52); if (k > .5) knee.z -= .012;
      l.th.position.copy(a).lerp(knee, .52); l.th.scale.set(.046, .052, a.distanceTo(knee) * .74); l.th.quaternion.setFromUnitVectors(z1, knee.clone().sub(a).normalize()); segLocal(l.ta, knee, foot, 1, 1); l.g.position.copy(foot); const fl = 1 - k; l.toes.rotation.x = -fl * mix(1.5, .35, e); l.ts.forEach((t, n) => { t.rotation.x = (n === 3 ? .5 : -.1) * fl * (1 - e) * 2; });
      l.bell.position.copy(foot).lerp(knee, .62).add(V(0, 0, -.026)); l.cuff.position.copy(foot).lerp(knee, .40); l.cuff.quaternion.copy(l.ta.quaternion); const vis = k > .02 || e > .02; l.g.visible = l.ta.visible = l.bell.visible = l.cuff.visible = vis; l.th.visible = vis || e > .01;
      const J = jess[i], p = J.geometry.attributes.position, st = l.cuff.position; J.visible = vis; for (let n = 0; n <= 12; n++) { const t = n / 12, x = st.x + l.s * .05 * Math.sin(t * 3) * k, y = st.y - t * mix(.10, .30, k) - .03 * Math.sin(t * 3.14), z = st.z + mix(-.34 * t, .055 * Math.sin(t * 3.0) + .02, k) + (1 - k) * Math.sin(s.t * 11 + t * 7) * .02 * t; p.setXYZ(n * 2, x - .009, y, z); p.setXYZ(n * 2 + 1, x + .009, y, z); } p.needsUpdate = true; J.geometry.computeVertexNormals();
    });
    lids.forEach((l) => { l.rotation.x = mix(-.55, .9, s.blink || 0); });
  }
  const z1 = V(0, 0, 1);
  function segLocal(o, a, b, ra, rb) { o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a), l = d.length(); o.quaternion.setFromUnitVectors(z1, d.normalize()); o.scale.set(ra, rb, l * 1.04); }
  return { root, head, hood, pose, mats, hide(on) { brows.forEach((b) => { b.visible = !on; }); } };
}
