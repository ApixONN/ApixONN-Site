/* The people and payroll page's film: a caravan crosses the desert in one lunar month. Each camel is a person; the rope is their place in the company.
   One world, one camera; the moon grows, wanes and thins out as the page is scrolled, and the caravan walks only as far as you do. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, InstancedBufferAttribute, Object3D, Vector3, SphereGeometry, PlaneGeometry, CylinderGeometry, BoxGeometry, ConeGeometry, LatheGeometry, Vector2,
  IcosahedronGeometry, BufferGeometry, BufferAttribute, Shape, Path, ExtrudeGeometry, MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, ShaderMaterial, MeshBasicMaterial, PointsMaterial, Points, DirectionalLight, HemisphereLight, PointLight,
  CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide, AdditiveBlending, DynamicDrawUsage,
} from 'three';
import { TRACK, CHANNELS, COUNT, GAP, TAIL, JOIN_X, CAMP, PAY_X, GATE_X, CAIRN_X, NAME_X, FIRES } from './caravan-track.js';
import { camel, camelDown, saddle, pack, rider, walker, sitter, sack } from './caravan-figures.js';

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

/* ---- the land ---- */
export const pathZ = (x) => Math.sin(x * .034) * 1.1 * sstep(30, 60, Math.abs(x - PAY_X));
const saw = (u) => { const f = u - Math.floor(u); return f < .72 ? ease(f / .72) * .5 + f / .72 * .5 : 1 - ease((f - .72) / .28); };
function dunes(x, z) {
  const far = 1 + sstep(-30, -120, z) * 1.5, u = (z * .9 + x * .38) / 31 + .42 * Math.sin(x * .023 + z * .012) + .16 * Math.sin(x * .061 - z * .02);
  return saw(u) * 5.4 * far * (.55 + .45 * Math.sin(x * .019 + z * .031 + 1)) + saw((z * .5 - x * .62) / 14 + .5 * Math.sin(z * .07)) * 1.15;
}
const crest = (x) => 2.7 * (1 - sstep(33, 47, x)) + 2.5 * sstep(362, 378, x);
export function H(x, z) {
  const dz = z - pathZ(x), d = Math.abs(dz), cr = crest(x), side = dz < 0 ? sstep(3.5, 26, d) : sstep(5, 34, d) * .14;
  let h = dunes(x, z) * side * mix(1, .55, clamp(cr / 2.5) * sstep(-60, -8, z)) + cr * (d < .9 ? 1 : Math.exp(-(d - .9) / (dz > 0 ? 4.4 : 3)));
  const city = sstep(236, 252, x) * (1 - sstep(304, 318, x)) * sstep(-62, -44, z); h *= 1 - city;
  for (const [fx, fz, fy] of FIRES) { const g = Math.exp(-((x - fx) ** 2 + (z - fz) ** 2) / (30 + fy * 9)); h = mix(h, fy, Math.min(1, g * 1.08)); }
  h += .55 * Math.exp(-((x - CAIRN_X) ** 2 + (z - .2) ** 2) / 14);
  return h + Math.sin(x * .8 + z * .5) * .025;
}

/* the sky: high colour, horizon, glow and its place (height, bearing), key light (colour, strength, height, bearing), fill, moon's place, stars, moon shown.
   Bearings: 0 is straight ahead, positive to the right, 180 is behind the camera. */
const SKY = [
  [0, '#2b2350', '#f0834e', '#ff9b55', -1, -16, '#ffa779', 1.5, 9, -40, 1.05, 21, 23, .35, 1],
  [.1, '#1f1740', '#b14c4a', '#ff7a4a', -4, -12, '#d99a96', 1.0, 22, -50, 1.0, 18, 22, .7, 1],
  [.2, '#130e2b', '#4a2747', '#8a3f55', -8, -10, '#c3b4e6', 1.25, 34, -48, 1.05, 13, 20, 1, 1],
  [.34, '#110d28', '#3b2547', '#5b3560', -9, 0, '#cdc0ee', 1.7, 34, 58, 1.0, 12.5, 24, 1, 1],
  [.5, '#1a1638', '#4d355e', '#77557f', -9, 0, '#dcd2f5', 2.5, 40, 50, 1.15, 12.5, 9, .55, 1],
  [.64, '#120e29', '#3c2646', '#5b3560', -9, 0, '#c9bdec', 1.7, 36, -50, 1.0, 17, 14, .9, 1],
  [.78, '#0b0920', '#2b1c3a', '#472c50', -9, 0, '#b8addf', 1.05, 38, -46, .95, 7, 62, 1.25, 1],
  [.9, '#17132f', '#6b3a52', '#c65f58', -5, 34, '#cfb6d8', 1.25, 30, 48, 1.05, 13, 22, .8, 1],
  [1, '#46508c', '#ffab72', '#ffb56e', 2.5, 47, '#ffc493', 2.4, 15, 62, 1.25, 22, 24, .06, .5],
  [1.1, '#5b86bd', '#f8dcb4', '#ffe0a8', 20, -30, '#ffe6bd', 3.4, 34, -56, 1.35, 40, 40, 0, 0],
  [1.22, '#5b6fa8', '#f6b27c', '#ffb56e', 5, -20, '#ffc493', 2.4, 14, -50, 1.2, 40, 30, 0, 0],
  [1.33, '#221a44', '#c55a49', '#ff8a50', -3, -8, '#dba3a0', 1.1, 20, -44, 1.0, 30, 21, .7, 1],
  [1.4, '#110c29', '#4f2946', '#93445a', -7, -8, '#c3b4e6', 1.3, 34, -46, 1.05, 30, 21, 1, 1],
].map(([t, a, b, g, ge, ga, k, ki, ke, ka, f, me, ma, st, mo]) => ({ t, a: new Color(a), b: new Color(b), g: new Color(g), k: new Color(k), r: [ge, ga, ki, ke, ka, f, me, ma, st, mo] }));
const bearing = (v, el, az) => { const e = el * Math.PI / 180, a = az * Math.PI / 180; return v.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };

/* the she-camel of the old Arab sky */
const NAQA = [[-1.12, -.02], [-.86, .26], [-.42, .34], [-.12, .72], [.18, .36], [.52, .22], [.78, .04], [.93, .42], [1.0, .82], [1.28, .70], [.46, -.22], [.42, -.84], [-.74, -.18], [-.66, -.84]];
const LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [5, 10], [10, 11], [1, 12], [12, 13]], SKYAT = { x: 178.5, y: 30, z: -60, s: 14.5 };

export function createCaravan(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(38, 1, .1, 520); scene.fog = new Fog('#000', 30, 170);
  /* everything stands in one group, mirrored for right-to-left pages */
  const world = new Group(); scene.add(world);
  const key = new DirectionalLight('#fff', 2); key.castShadow = true; key.shadow.mapSize.setScalar(lite ? 1024 : 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .05; key.shadow.radius = 3; scene.add(key, key.target);
  const fill = new DirectionalLight('#fff', .4); scene.add(fill, fill.target); const hemi = new HemisphereLight('#fff', '#70404a', 1); scene.add(hemi);
  const fireL = new PointLight('#ff8636', 0, 26, 1.7), lampL = new PointLight('#ffb066', 0, 14, 1.8); world.add(fireL, lampL);
  const time = { value: 0 }, sky = { uTop: { value: new Color() }, uLow: { value: new Color() }, uGlow: { value: new Color() }, uDir: { value: new Vector3() }, uMoon: { value: new Vector3() }, uDay: { value: 1 }, uStars: { value: 0 }, uShow: { value: 1 }, uFlip: { value: 1 }, uTime: time };
  const mesh = (g, m, cast = true, recv = true, parent = world) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; parent.add(o); return o; };
  const NOISE = 'float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}';

  /* ---- sky, stars and the moon in its true phase ---- */
  const dome = new Mesh(new SphereGeometry(400, 48, 28), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: sky, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uTop,uLow,uGlow,uDir,uMoon;uniform float uDay,uStars,uShow,uFlip,uTime;varying vec3 d;${NOISE}
    float field(vec3 n,float s,float cut,float size){vec2 g=vec2(atan(n.x,-n.z)*s*max(.25,cos(asin(n.y))),asin(clamp(n.y,-1.,1.))*s);vec2 id=floor(g);float r=ha(id);vec2 q=fract(g)-.5-(vec2(ha(id+3.),ha(id+7.))-.5)*.7;float tw=.62+.38*sin(uTime*(.7+r*2.4)+r*90.);return step(cut,r)*smoothstep(size,.0,length(q))*tw*(.35+.65*ha(id+11.));}
    void main(){vec3 n=normalize(d);n.x*=uFlip;float h=max(0.,n.y);vec3 c=mix(uLow,uTop,pow(smoothstep(-.02,.55,h),.58));float s=max(0.,dot(n,uDir));c+=uGlow*(pow(s,5.)*.34+pow(s,40.)*.4)*(1.-smoothstep(.0,.55,h)*.6);
    vec3 band=normalize(vec3(.55,.62,.56));float mw=dot(n,band);float hz=smoothstep(.03,.3,h);vec2 cp=vec2(atan(n.x,-n.z),n.y);mat2 rt=mat2(.8,.6,-.6,.8);vec2 c1=rt*cp*5.,c2=rt*rt*cp*11.,c3=rt*rt*rt*cp*23.,c4=rt*c3*2.1;cp+=.05*vec2(no(c2+9.),no(c2+31.));float cl=no(rt*cp*5.)*.36+no(rt*rt*cp*11.+3.)*.28+no(rt*rt*rt*cp*23.+7.)*.2+no(c4)*.16;c+=vec3(.42,.33,.52)*exp(-mw*mw*30.)*smoothstep(.2,.9,cl)*.24*uStars*uStars*hz;
    float st=field(n,52.,.80,.085)*1.5+field(n,96.,.72,.12)*.8+field(n,20.,.92,.042)*2.6;c+=vec3(1.,.93,.84)*st*uStars*hz*(1.+exp(-mw*mw*20.));
    if(uShow>0.){vec3 r=normalize(cross(vec3(0.,1.,0.),uMoon)),u=cross(uMoon,r);float R=.031;vec2 p=vec2(-dot(n,r),dot(n,u))/R;float l=length(p),front=step(0.,dot(n,uMoon));float a=uDay/29.53*6.28318;float t=uDay<15.?-.62:.62;p=mat2(cos(t),-sin(t),sin(t),cos(t))*p;
      float lit=.5-.5*cos(a);c+=vec3(.95,.86,.80)*front*uShow*(exp(-l*.55)*.20+exp(-l*.16)*.08)*(.35+lit);
      if(l<1.02&&front>0.){vec3 m=vec3(p,sqrt(max(0.,1.-l*l)));float e=smoothstep(-.03,.12,dot(m,vec3(sin(a),0.,-cos(a))));float ma=no(p*2.3+4.)*.6+no(p*5.+9.)*.4;vec3 sf=vec3(1.35,1.24,1.08)*(.74+.42*smoothstep(.3,.7,ma));vec3 ds=mix(c,vec3(.30,.27,.36),.13);c=mix(c,mix(ds,sf,e),smoothstep(1.02,.96,l)*uShow);}}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  /* ---- sand ---- */
  const ripple = canvasTex(512, 512, (c, w, h) => { const d = c.createImageData(w, h), T = Math.PI * 2; for (let i = 0; i < w * h; i++) { const x = i % w / w, y = (i / w | 0) / h, v = Math.sin(T * (y * 18 + Math.sin(T * x) * .8 + Math.sin(T * (x * 3 + y)) * .2 + Math.sin(T * (x * 2 - y * 2)) * .12)) * .5 + .5, k = 90 + v * v * 105 + rnd(i) * 40; d.data.set([k, k, k, 255], i * 4); } c.putImageData(d, 0, 0); });
  const sandM = new MeshStandardMaterial({ vertexColors: true, roughness: .96, bumpMap: ripple, bumpScale: .85, side: DoubleSide }); sandM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=perturbNormalArb(-vViewPosition,normal,dHdxy_fwd()*smoothstep(34.,5.,length(vViewPosition)),faceDirection);'); };
  const cA = new Color('#d49a72'), cB = new Color('#b8755a'), cq = new Color();
  function land(x0, x1, z0, z1, step, drop) {
    const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), P = new Float32Array((nx + 1) * (nz + 1) * 3), N = new Float32Array(P.length), C = new Float32Array(P.length), U = new Float32Array((nx + 1) * (nz + 1) * 2), I = new Uint32Array(nx * nz * 6), e = Math.max(.25, step * .5); let k = 0, q = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { const x = mix(x0, x1, i / nx), z = mix(z0, z1, j / nz), y = H(x, z), a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), l = Math.hypot(a, 2 * e, b); P.set([x, y - drop, z], k * 3); N.set([a / l, 2 * e / l, b / l], k * 3); cq.copy(cA).lerp(cB, clamp(.45 + .4 * Math.sin(x * .11 + z * .17 + Math.sin(z * .23) * 2) + a / l * .5)); C.set([cq.r, cq.g, cq.b], k * 3); U.set([x / 5.2, z / 5.2], k * 2); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.set([a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2], q); q += 6; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('color', new BufferAttribute(C, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(new BufferAttribute(I, 1)); return mesh(g, sandM, false);
  }
  const ST = lite ? .75 : .45; for (let x = -75; x < 465; x += 60) { land(x, x + 60, -46, 30, ST, 0); } for (let x = -195; x < 585; x += 130) land(x, x + 130, -190, -43, lite ? 3.4 : 2.4, .12);
  for (const x of [-195, 465]) land(x, x + 120, -46, 30, 2.4, 0);

  /* ---- skins that walk ---- */
  const uGait = { value: 1 }, uRim = { value: new Color() };
  const WALK = `attribute vec2 aStep;uniform float uGait;
    void walk(inout vec3 p,inout vec3 n){float amp=aStep.y*uGait;float legs=smoothstep(1.34,1.02,p.y)*step(-1.0,p.x)*step(p.x,.8);if(p.x<-.93)legs=0.;
    if(legs>0.){float f=step(0.,p.x),sd=step(0.,p.z);float ph=aStep.x+sd*3.14159-(1.-f)*.75;float sw=sin(ph)*.34*amp;float lift=pow(max(0.,cos(ph)),1.4)*amp;
      vec2 kn=mix(vec2(-.775,.64),vec2(.53,.59),f),hp=mix(vec2(-.6,1.36),vec2(.55,1.36),f);float kb=mix(-.62,.95,f)*lift;float kw=smoothstep(.70,.50,p.y);
      float a=-kb*kw;vec2 q=p.xy-kn;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;p.xy=q+kn;n.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xy;
      a=sw*legs;q=p.xy-hp;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;p.xy=q+hp;n.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xy;}
    float nk=smoothstep(.72,1.35,p.x)*smoothstep(1.0,1.2,p.y);if(nk>0.){float a=(sin(aStep.x*2.+.6)*.055*amp+sin(uTime*.55+aStep.x*3.+p.z)*.022)*nk;vec2 q=p.xy-vec2(.8,1.4);p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q+vec2(.8,1.4);p.z+=sin(uTime*.37+aStep.x*5.)*.05*nk*nk;}
    float tl=smoothstep(-.95,-1.03,p.x)*smoothstep(1.62,1.1,p.y);p.z+=sin(uTime*1.7+aStep.x*4.)*.07*tl;}
`;
  const FLAT = 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;';
  function hide(walks, o = {}) {   // skin or cloth: soft normals from both sides, and a thin line of moonlight on the upper edges
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: .88, side: DoubleSide, ...o });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uGait, uTime: time, uRim }); if (walks) s.vertexShader = 'uniform float uTime;\n' + WALK + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 wp=position;vec3 objectNormal=vec3(normal);walk(wp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=wp;');
      s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', FLAT).replace('#include <opaque_fragment>', 'float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=uRim*rm*(.25+.75*clamp((viewMatrix*vec4(0.,1.,0.,0.)).y*normal.y,0.,1.))*(.4+diffuseColor.rgb);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'hide' + !!walks; return m;
  }
  const walkM = hide(true), clothM = hide(false), walkD = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }); walkD.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uGait, uTime: time }); s.vertexShader = 'uniform float uTime;\n' + WALK + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=vec3(position);vec3 nn=vec3(0.,1.,0.);walk(transformed,nn);'); };
  const q1 = lite ? .046 : .032, q2 = lite ? .042 : .030, tmp = new Object3D(), one = new Object3D(); tmp.rotation.order = one.rotation.order = 'YZX';
  const inst = (g, m, n, cast = true) => { const o = new InstancedMesh(g, m, n); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; o.instanceMatrix.setUsage(DynamicDrawUsage); world.add(o); return o; };
  const N = COUNT + 2, NEW = COUNT, LONE = COUNT + 1, stepA = new InstancedBufferAttribute(new Float32Array(N * 2), 2); stepA.setUsage(DynamicDrawUsage);
  const camelG = camel(q1); camelG.setAttribute('aStep', stepA); const herd = inst(camelG, walkM, N); herd.customDepthMaterial = walkD;
  /* who rides, who carries: 0..7 the caravan, 8 the one who joins on day one, 9 the one who leaves after years */
  const wear = [
    { g: saddle(q2, '#7a1f2b', '#e8c48a'), on: [0, 3] }, { g: saddle(q2, '#e9d9bd', '#8a2f2a'), on: [2, 5, 9] }, { g: saddle(q2, '#4a2a4f', '#e0a25c'), on: [7] }, { g: saddle(q2, '#e8642c', '#ffe2b0'), on: [8] },
    { g: pack(q2, '#caa06c', '#8a3b2c'), on: [1, 6] }, { g: pack(q2, '#8f5a3c', '#d9b98c'), on: [4, 9] },
    { g: rider(q2, '#ead9c0', '#8f2230'), on: [0], up: 2.14 }, { g: rider(q2, '#5c3550', '#f0e2c8'), on: [2, 7], up: 2.14 }, { g: rider(q2, '#c9702f', '#f4ead6'), on: [3], up: 2.14 }, { g: rider(q2, '#36304f', '#e4cfa6'), on: [5], up: 2.14 },
  ].map((w) => ({ ...w, m: inst(w.g, clothM, w.on.length) }));
  const walkers = [walker(q2, '#efe2cb', '#7a1f2b'), walker(q2, '#e8642c', '#f7ecd6'), walker(q2, '#4a2a4f', '#ecd9b4')];
  const guide = inst(walkers[0], clothM, 1), friend = inst(walkers[1], clothM, 1), leaver = inst(walkers[2], clothM, 1), keepers = inst(walkers[0], clothM, FIRES.length);
  const seat = []; for (let i = 0; i < N; i++) seat.push({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0 });
  function putCamel(i, x, z, yaw, amp, phase = 0) {
    const f = H(x + .55, z), b = H(x - .65, z), ph = (x / 1.62 + phase) * 6.2832, bob = Math.abs(Math.sin(ph)) * .035 * amp * uGait.value, s = seat[i]; s.x = x; s.y = (f + b) / 2 - .015 - bob; s.z = z; s.yaw = yaw; s.pitch = Math.atan2(f - b, 1.2) + Math.sin(ph * 2) * .012 * amp * uGait.value;
    one.position.set(s.x, s.y, s.z); one.rotation.set(Math.sin(ph) * .02 * amp * uGait.value, yaw, s.pitch); one.scale.setScalar(.96 + rnd(i, 3) * .09); one.updateMatrix(); herd.setMatrixAt(i, one.matrix); stepA.setXY(i, ph, amp);
    for (const w of wear) w.on.forEach((c, k) => { if (c !== i) return; if (w.up) { tmp.position.set(-.06, w.up, 0); tmp.rotation.set(0, 0, Math.sin(ph * 2 + 1) * .05 * amp * uGait.value); tmp.scale.setScalar(1); tmp.updateMatrix(); tmp.matrix.premultiply(one.matrix); w.m.setMatrixAt(k, tmp.matrix); } else w.m.setMatrixAt(k, one.matrix); });
  }
  const putWalker = (m, i, x, z, yaw, s = 1, bob = 0) => { tmp.position.set(x, H(x, z) - .02 + Math.abs(Math.sin(bob)) * .03, z); tmp.rotation.set(Math.sin(bob) * .025, yaw, 0); tmp.scale.setScalar(s); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); m.instanceMatrix.needsUpdate = true; };
  const local = (i, x, y, z) => { const s = seat[i], c = Math.cos(s.pitch), n = Math.sin(s.pitch), X = x * c - y * n, Y = x * n + y * c, cy = Math.cos(s.yaw), sy = Math.sin(s.yaw); return [s.x + X * cy + z * sy, s.y + Y, s.z - X * sy + z * cy]; };

  /* ---- the rope that ties each camel to the one before it ---- */
  const RS = 14, RK = 5, ropeN = COUNT + 1, ropeP = new BufferAttribute(new Float32Array(ropeN * (RS + 1) * RK * 3), 3), ropeNo = new BufferAttribute(new Float32Array(ropeN * (RS + 1) * RK * 3), 3), ropeC = new Float32Array(ropeN * (RS + 1) * RK * 3), ropeI = []; ropeP.setUsage(DynamicDrawUsage); ropeNo.setUsage(DynamicDrawUsage);
  const rA = new Color('#e9cf9f'), rB = new Color('#ff7a2e'); for (let r = 0; r < ropeN; r++) for (let j = 0; j <= RS; j++) for (let k = 0; k < RK; k++) { const v = (r * (RS + 1) + j) * RK + k, c = r === ropeN - 1 ? rB : rA, t = (j + k) % 2 ? .78 : 1; ropeC.set([c.r * t, c.g * t, c.b * t], v * 3); if (j < RS) { const a = v, b = (r * (RS + 1) + j) * RK + (k + 1) % RK; ropeI.push(a, a + RK, b, b, a + RK, b + RK); } }
  const ropeG = new BufferGeometry(); ropeG.setAttribute('position', ropeP); ropeG.setAttribute('normal', ropeNo); ropeG.setAttribute('color', new BufferAttribute(ropeC, 3)); ropeG.setIndex(ropeI); const ropes = mesh(ropeG, clothM, true, false); ropes.frustumCulled = false;
  function putRope(r, a, b, sag, grow, w = .019) {
    for (let j = 0; j <= RS; j++) { const t = j / RS * grow, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t) - sag * 4 * t * (1 - t), z = mix(a[2], b[2], t); for (let k = 0; k < RK; k++) { const q = k / RK * 6.2832, v = (r * (RS + 1) + j) * RK + k, ny = Math.cos(q), nz = Math.sin(q), R = grow > .001 ? w : 0; ropeP.setXYZ(v, x, y + ny * R, z + nz * R); ropeNo.setXYZ(v, 0, ny, nz); } }
  }

  /* ---- lamps: one for each person ---- */
  const dot = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.16, 'rgba(255,255,255,.62)'); r.addColorStop(.45, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const lampG = new LatheGeometry([[0, .15], [.03, .15], [.035, .115], [.075, .09], [.08, .07], [.058, .06], [.066, -.06], [.09, -.075], [.09, -.1], [0, -.1]].map((a) => new Vector2(...a)), 8), lampOn = (n) => { const o = inst(lampG, new MeshBasicMaterial({ side: DoubleSide }), n, false), off = new Color('#2a1720'), hot = new Color('#ffb45e').multiplyScalar(1.6), c = new Color(); o.receiveShadow = false; for (let i = 0; i < n; i++) o.setColorAt(i, off); return { o, light(i, v) { o.setColorAt(i, c.copy(off).lerp(hot, v)); o.instanceColor.needsUpdate = true; } }; };
  function glows(n, size, col, soft = .42) {   // round soft lights, each with its own strength
    const g = new BufferGeometry(), p = new BufferAttribute(new Float32Array(n * 3), 3), a = new BufferAttribute(new Float32Array(n), 1); g.setAttribute('position', p); g.setAttribute('aOn', a); const u = { uSoft: { value: soft }, uCol: { value: new Color(col) }, uSize: { value: size }, uH: { value: 800 }, uTime: time };
    const o = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u, vertexShader: 'attribute float aOn;uniform float uSize,uH,uTime;varying float o;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float f=.92+.08*sin(uTime*7.+position.x*3.)*sin(uTime*4.3+position.x);o=aOn*f;gl_PointSize=uSize*uH*projectionMatrix[1][1]*.5/max(.5,-v.z)*(.7+.3*aOn);if(aOn<=.004)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'uniform vec3 uCol;uniform float uSoft;varying float o;void main(){float r=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(uCol*(pow(r,2.6)*uSoft+pow(r,9.)*1.5+pow(r,24.)*2.)*o,1.);}' })); o.frustumCulled = false; world.add(o);
    return { set(i, x, y, z, s) { p.setXYZ(i, x, y, z); a.setX(i, s); }, done() { p.needsUpdate = a.needsUpdate = true; }, u };
  }
  const carry = lampOn(COUNT + 2), carryG = glows(COUNT + 2, 1.7, '#ff9a48'), poolG = new PlaneGeometry(5.6, 5.6).rotateX(-Math.PI / 2), pools = inst(poolG, new MeshBasicMaterial({ map: dot, color: '#ff8a3a', transparent: true, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, fog: false }), COUNT + 2, false); pools.receiveShadow = false;

  /* ---- tracks in the sand, there once the camel has passed ---- */
  const pad = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 60, 6, 64, 64, 60); g.addColorStop(0, 'rgba(38,16,22,.95)'); g.addColorStop(.55, 'rgba(38,16,22,.80)'); g.addColorStop(.7, 'rgba(38,16,22,.18)'); g.addColorStop(1, 'rgba(38,16,22,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,226,190,.5)'; c.lineWidth = 7; c.filter = 'blur(3px)'; c.beginPath(); c.arc(64, 66, 44, .3, 2.8); c.stroke(); c.filter = 'none'; c.fillStyle = 'rgba(10,3,8,.55)'; c.fillRect(74, 34, 5, 54); }, true); pad.generateMipmaps = true;
  const trail = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 88; i++) { const x = 53 + i * .78 + k * .27 + rnd(i, k + 5) * .12; trail.push([x, pathZ(x) + (i % 2 ? .2 : -.2) + (rnd(i, k + 9) - .5) * .2, .34 + rnd(i, k) * .05]); } for (let i = 0; i < 130; i++) { const x = 53 + i * .52; trail.push([x, pathZ(x) + 1.05 + (i % 2 ? .1 : -.1) + (rnd(i, 21) - .5) * .05, .19]); } trail.sort((a, b) => a[0] - b[0]);
  const prints = inst(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: pad, transparent: true, depthWrite: false, opacity: .72, polygonOffset: true, polygonOffsetFactor: -3, side: DoubleSide }), trail.length, false); prints.receiveShadow = false; trail.forEach(([x, z, s], i) => { one.position.set(x, H(x, z) + .012, z); one.rotation.set(-(H(x, z - .2) - H(x, z + .2)) * -2.5, 0, (H(x + .2, z) - H(x - .2, z)) * 2.5); one.scale.set(s * .95, 1, s * .72); one.updateMatrix(); prints.setMatrixAt(i, one.matrix); });

  /* ---- fire ---- */
  const flames = [], coneG = new PlaneGeometry(1, 1.7, 1, 1).translate(0, .85, 0), logM = new MeshStandardMaterial({ color: '#2c1a14', roughness: 1, emissive: '#ff4a10', emissiveIntensity: .0 });
  function fire(x, z, s) {
    const y = H(x, z), u = { uTime: time, uOn: { value: 0 }, uSeed: { value: x } }, m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uOn,uSeed;varying vec2 u;${NOISE}
      void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float t=uTime*1.7+uSeed;float n=no(vec2(p.x*2.6+uSeed,p.y*2.6-t*1.5))*.65+no(vec2(p.x*6.,p.y*6.-t*2.8))*.35;p.x+=(n-.5)*.75*p.y;float w=mix(.62,.04,pow(p.y,.8))*(.75+.5*n);float b=smoothstep(w,w*.25,abs(p.x))*smoothstep(0.,.08,p.y)*smoothstep(1.,.35,p.y+(n-.5)*.7);b*=uOn;vec3 c=mix(vec3(.9,.13,.02),vec3(1.,.55,.12),smoothstep(.1,.6,b));c=mix(c,vec3(1.,.92,.62),smoothstep(.55,1.,b*(1.2-p.y)));gl_FragColor=vec4(c*b*1.5,1.);
      #include <colorspace_fragment>
      }` }), o = mesh(coneG, m, false, false); o.position.set(x, y + .06 * s, z); o.scale.setScalar(s); o.renderOrder = 3;
    for (let i = 0; i < 5; i++) { const l = mesh(new CylinderGeometry(.05, .06, .8, 7), logM); l.position.set(x, y + .12 * s, z); l.rotation.set(1.1, i * 1.257, 0, 'YXZ'); l.scale.setScalar(s); l.translateY(-.12 * s); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, r = mesh(rockG, rockM); r.position.set(x + Math.cos(a) * .58 * s, y + .05, z + Math.sin(a) * .5 * s); r.scale.setScalar((.12 + rnd(i, 3) * .05) * s); }
    const f = { x, y, z, s, o, u: u.uOn }; flames.push(f); return f;
  }
  const rockG = new IcosahedronGeometry(1, 4); { const p = rockG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .16 * Math.sin(x * 3.7 + y * 2.3) + .12 * Math.sin(z * 4.3 + x * 2.1 + 1) + .04 * Math.sin(y * 11 + x * 5); p.setXYZ(i, x * k, y * k, z * k); } rockG.computeVertexNormals(); }
  const rockM = new MeshStandardMaterial({ color: '#8a5a48', roughness: 1, side: DoubleSide });
  const FA = [CAMP.x - 1.1, CAMP.z + 1.7], hearth = fire(...FA, .92), beacons = FIRES.map(([x, z], i) => fire(x, z, [1.5, 2.2, 3.2, 4.8][i])), fireG = glows(6, 9, '#ff6a24'), ember = glows(24, .9, '#ffb25e');
  FIRES.forEach(([x, z], i) => { const s = 1 + i * .14; putWalker(keepers, i, x - [1.5, 2.1, 2.9, 4.2][i], z + .5, .2, s); });

  /* ---- the camp: a goat-hair tent, two camels at rest, and a line of seven lamps, one for each day of a week off ---- */
  const DAYS = Array.from({ length: 7 }, (_, i) => [CAMP.x - 3.0 + i * 1.06, 0, CAMP.z + .8]), wire = (x) => 2.95 - .34 * Math.sin(Math.PI * clamp((x - DAYS[0][0] + .7) / (DAYS[6][0] - DAYS[0][0] + 1.4)));
  {
    const W = 5.6, dp = 3.2, cx = CAMP.x + 3.4, cz = CAMP.z - 2.0, nx = 44, nz = 22, p = [], c = [], ix = [], q = new Color(), poles = [[-1.9, 2.1], [0, 2.35], [1.9, 2.1]], stripe = new Color('#d8c4a2'), hair = new Color('#2a1a1d'), y0 = H(cx, cz);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / nz, x = (u - .5) * W, z = (v - .5) * dp; let y = 1.18 + (v < .5 ? -1.15 * Math.pow(1 - v * 2, 1.3) : .32 * Math.pow(v * 2 - 1, 2)); for (const [px, ph] of poles) y += (ph - 1.2) * Math.exp(-Math.hypot((x - px) * 1.15, z * .95) * 1.5); y -= .8 * Math.pow(Math.abs(u - .5) * 2, 5); p.push(cx + x * (1 + .05 * v), y0 + Math.max(.02, y), cz + z); q.copy(hair); const s = Math.abs((v * 9) % 1 - .5); if ((v > .78 && v < .84) || (v > .90 && v < .94)) q.copy(stripe); else q.multiplyScalar(.85 + s * .5); c.push(q.r, q.g, q.b); if (i < nx && j < nz) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(ix); g.computeVertexNormals(); mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 1, side: DoubleSide }));
    const wood = new MeshStandardMaterial({ color: '#6b452c', roughness: .9, side: DoubleSide }); for (const [px, ph] of [...poles.map(([a, b]) => [a, b - .1]), [-2.6, 1.35], [-.9, 1.4], [.9, 1.4], [2.6, 1.35]]) { const f = ph < 1.6, o = mesh(new CylinderGeometry(.035, .045, ph, 8), wood); o.position.set(cx + px, y0 + ph / 2, cz + (f ? dp / 2 - .05 : 0)); }
    const mat = mesh(new BoxGeometry(4.4, .03, 2), new MeshStandardMaterial({ color: '#7a1f2b', roughness: 1, side: DoubleSide }), false); mat.position.set(cx, y0 + .04, cz + .3); for (let i = 0; i < 4; i++) { const b = mesh(sack(.05, ['#caa06c', '#8a3b2c', '#5c3550', '#d9b98c'][i]), clothM); b.position.set(cx - 1.6 + i * 1.05, y0 + .28, cz - .5); b.rotation.y = i; }
    for (const e of [0, 6]) { const s = e ? 1 : -1, x = DAYS[e][0] + s * .7, o = mesh(new CylinderGeometry(.035, .05, 3, 8), wood); o.position.set(x, H(x, CAMP.z + .8) + 1.5, CAMP.z + .8); }
    const L = 40, wp = []; for (let i = 0; i <= L; i++) { const x = mix(DAYS[0][0] - .7, DAYS[6][0] + .7, i / L); wp.push(new Vector3(x, H(CAMP.x, CAMP.z) + wire(x), CAMP.z + .8)); } wp.slice(1).forEach((b, i) => { const a = wp[i], o = mesh(new CylinderGeometry(.011, .011, a.distanceTo(b) * 1.02, 5), wood, false, false); o.position.copy(a).add(b).multiplyScalar(.5); o.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; });
    const down = camelDown(q1), rest = new InstancedMesh(down, hide(false), 2); rest.castShadow = rest.receiveShadow = true; rest.frustumCulled = false; [[CAMP.x - 3.4, CAMP.z - 1.7, -.35], [CAMP.x - .7, CAMP.z - 2.6, .3]].forEach(([x, z, r], i) => { one.position.set(x, H(x, z) - .02, z); one.rotation.set(0, r, 0); one.scale.setScalar(1); one.updateMatrix(); rest.setMatrixAt(i, one.matrix); }); world.add(rest);
    [[sitter(q2, '#ead9c0', '#8f2230'), -2.15, .5, -.25], [sitter(q2, '#5c3550', '#f0e2c8'), .15, .55, 3.3], [sitter(q2, '#c9702f', '#f4ead6'), -.95, -.95, -1.35]].forEach(([g, x, z, r]) => { const o = mesh(g, clothM); o.position.set(CAMP.x + x, H(CAMP.x + x, CAMP.z + 1.2 + z) - .02, CAMP.z + 1.2 + z); o.rotation.y = r; });
  }
  DAYS.forEach((d) => { d[1] = H(CAMP.x, CAMP.z) + wire(d[0]) - .26; }); const weekL = lampOn(7), weekG = glows(7, 2.3, '#ffa24a'); DAYS.forEach(([x, y, z], i) => { one.position.set(x, y, z); one.rotation.set(0, i, 0); one.scale.setScalar(1.75); one.updateMatrix(); weekL.o.setMatrixAt(i, one.matrix); });
  /* which days a week off takes: 3 is a public holiday, 5 and 6 the weekend */
  const RULES = { work: [1, 1, 0, 1, 1, 0, 0], hol: [1, 1, 1, 1, 1, 0, 0], calx: [1, 1, 0, 1, 1, 1, 1], cal: [1, 1, 1, 1, 1, 1, 1] }, week = [1, 1, 0, 1, 1, 0, 0]; let rule = 'work';

  /* ---- the stars that everyone steers by ---- */
  const starAt = NAQA.map(([u, v]) => [SKYAT.x + u * SKYAT.s, SKYAT.y + v * SKYAT.s, SKYAT.z]), starG = glows(NAQA.length, 5.4, '#ffe9c4', .22), lineU = { uP: { value: 0 } };
  { const p = [], t = [], ix = []; LINES.forEach(([a, b], i) => { const A = starAt[a], B = starAt[b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = -dy / l * .075, ny = dx / l * .075, k = p.length / 3, s = 1.1 / l; for (const [e, o] of [[s, 1], [s, -1], [1 - s, 1], [1 - s, -1]]) { p.push(A[0] + dx * e + nx * o, A[1] + dy * e + ny * o, A[2]); t.push((i + e) / LINES.length); } ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }); const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('t', new BufferAttribute(new Float32Array(t), 1)); g.setIndex(ix);
    const o = mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: lineU, vertexShader: 'attribute float t;varying float v;void main(){v=t;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uP;varying float v;void main(){float a=smoothstep(v,v+.03,uP*1.05);gl_FragColor=vec4(vec3(1.,.72,.42)*a*.62,1.);}' }), false, false); o.frustumCulled = false; }

  /* ---- the load: what goes into a payslip, and what comes off ---- */
  const LOAD = [['#d8a55c', 1.3, [-.36, 1.62, .55]], ['#e6c48c', 1.06, [.32, 1.60, .54]], ['#c9702f', .92, [-.08, 2.46, .02]], ['#7a3a5e', .66, [1.2, .2, 1.75]], ['#7a3a5e', .66, [1.98, .2, 1.75]], ['#7a3a5e', .66, [2.76, .2, 1.75]]].map(([c, s, at]) => ({ s, at, o: mesh(sack(.03, c), clothM), k: 1, want: 1, p: [0, 0, 0] }));
  let landCode = 'JO'; const LAND = { JO: [1, 1, 1, 1, 1, 1], SA: [1, 1, 1, 1, 1, 0], QA: [1, 1, 1, 1, 0, 0] };

  /* ---- the city at the end of the month ---- */
  const cityU = { value: 0 }, mud = canvasTex(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const y = (i / w | 0) / h, v = 196 + 30 * (1 - y) + (rnd(i) - .5) * 26 + 9 * Math.sin(y * 44 + Math.sin(i % w / 19) * .8); d.data.set([v, v * .97, v * .94, 255], i * 4); } c.putImageData(d, 0, 0); for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? 'rgba(90,40,30,.10)' : 'rgba(255,236,206,.14)'; c.beginPath(); c.ellipse(rnd(i, 2) * w, rnd(i, 3) * h, 8 + rnd(i, 4) * 26, 3 + rnd(i, 5) * 9, rnd(i, 6) * 3, 0, 7); c.fill(); } }, true), plaster = new MeshStandardMaterial({ map: mud, color: '#bd8565', roughness: 1, side: DoubleSide }), box = new BoxGeometry(1, 1, 1);
  const town = [], kids = world.children.length; {
    /* the gate is part of the outline, not a hole: a hole that touches the edge is dropped */
    const sh = new Shape(); sh.moveTo(-9.5, 0); sh.lineTo(-2.05, 0); sh.lineTo(-2.05, 3); sh.quadraticCurveTo(-1.95, 4.4, 0, 5); sh.quadraticCurveTo(1.95, 4.4, 2.05, 3); sh.lineTo(2.05, 0); sh.lineTo(40, 0); sh.lineTo(40, 5.8); sh.lineTo(-9.5, 5.8); sh.closePath();
    const w = mesh(new ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false, curveSegments: 14 }).rotateY(Math.PI / 2), plaster); w.position.set(GATE_X, -.1, pathZ(GATE_X)); 
    const hs = [], teeth = [], win = [], tri = (x, y, z, s) => teeth.push([x, y, z, s]); for (let z = -39.5; z <= 9.4; z += .95) tri(GATE_X + .65, 5.7, z, 1);
    const tower = (x, z, a, h) => { hs.push([x, z, a, h, a]); for (let k = -1; k <= 1; k++) { tri(x - a / 2 + .2, h - .1, z + k * a * .36, .95); tri(x + k * a * .36, h - .1, z + a / 2 - .2, .95); } win.push([x - a / 2 - .03, h - 1.7, z, 0, .7], [x, h - 1.7, z + a / 2 + .03, 1, .7]); };
    tower(GATE_X + .6, pathZ(GATE_X) - 3.5, 2.9, 8.4); tower(GATE_X + .6, pathZ(GATE_X) + 3.5, 2.9, 8.4); tower(GATE_X + .6, -21, 3.2, 9.4); tower(GATE_X + .6, 9.6, 2.9, 7.4); 
    for (let i = 0; i < (lite ? 46 : 74); i++) { const x = GATE_X + 5 + rnd(i, 2) * 40, z = -40 + rnd(i, 3) * 50; if (Math.abs(z - pathZ(x)) < 3.9 + rnd(i, 5) * 1.5 || (x > GATE_X + 14 && z > 2) || x > GATE_X + 29 || z > 5) continue; const a = 3.4 + rnd(i, 4) * 3.4, b = 3.4 + rnd(i, 5) * 3, h = 4 + rnd(i, 6) * 5 + (x - GATE_X) * .16; hs.push([x, z, a, h, b]); for (let k = 0; k < Math.floor(b / .95); k++) tri(x - a / 2 + .15, h - .08, z - b / 2 + .5 + k * .95, .72); for (let k = 0; k < Math.floor(a / .95); k++) tri(x - a / 2 + .5 + k * .95, h - .08, z + b / 2 - .15, .72); for (let f = 0; f < 3; f++) for (let k = 0; k < 3; k++) { const y = h - 1.3 - f * 1.9; if (y < 1.5) continue; if (rnd(i * 9 + f * 3 + k, 7) > .3) win.push([x - a / 2 - .03, y, z - b / 2 + (k + .5) * b / 3, 0, .5]); if (rnd(i * 9 + f * 3 + k, 8) > .35) win.push([x - a / 2 + (k + .5) * a / 3, y, z + b / 2 + .03, 1, .5]); } }
    const hm = inst(box, plaster, hs.length); hs.forEach(([x, z, a, h, b], i) => { one.position.set(x, h / 2 - .2, z); one.rotation.set(0, 0, 0); one.scale.set(a, h, b); one.updateMatrix(); hm.setMatrixAt(i, one.matrix); });
    const tm = inst(new ConeGeometry(.46, .85, 4).rotateY(Math.PI / 4), plaster, teeth.length); teeth.forEach(([x, y, z, s], i) => { one.position.set(x, y + .4 * s, z); one.rotation.set(0, 0, 0); one.scale.setScalar(s); one.updateMatrix(); tm.setMatrixAt(i, one.matrix); });
    const mi = mesh(new CylinderGeometry(.8, 1.25, 15, 20), plaster); mi.position.set(GATE_X + 20, 7, -17); const ring = mesh(new CylinderGeometry(1.35, 1.0, .7, 20), plaster); ring.position.set(GATE_X + 20, 14.6, -17); const top = mesh(new CylinderGeometry(.5, .6, 2, 16), plaster); top.position.set(GATE_X + 20, 15.8, -17); const cap = mesh(new SphereGeometry(.58, 18, 12), plaster); cap.position.set(GATE_X + 20, 16.9, -17); for (let k = 0; k < 5; k++) win.push([GATE_X + 20 - 1.0, 3 + k * 2.4, -17, 0, .45]);
    const on = new Float32Array(win.length), wg = new PlaneGeometry(1, 1.5), wm = new ShaderMaterial({ side: DoubleSide, uniforms: { uCity: cityU, uTime: time, uLow: sky.uLow }, vertexShader: 'attribute float aAt;varying float a;varying vec2 u;void main(){a=aAt;u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uCity,uTime;uniform vec3 uLow;varying float a;varying vec2 u;void main(){vec2 p=vec2(abs(u.x-.5)*2.,u.y);if(p.x>1.-pow(max(0.,p.y-.45)/.55,1.6))discard;float o=smoothstep(a,a+.05,uCity);vec3 c=mix(vec3(.07,.03,.05),vec3(1.,.58,.20)*(1.25-.5*p.x)*(.94+.06*sin(uTime*5.+a*60.)),o);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
    const ws = inst(wg, wm, win.length, false); win.forEach(([x, y, z, f, s], i) => { one.position.set(x, y, z); one.rotation.set(0, f ? 0 : -Math.PI / 2, 0); one.scale.setScalar(s); one.updateMatrix(); ws.setMatrixAt(i, one.matrix); on[i] = rnd(i, 13) * .92; }); wg.setAttribute('aAt', new InstancedBufferAttribute(on, 1)); town.push(...world.children.slice(kids));
  }

  /* ---- a cairn: one stone for each year of service ---- */
  const slabG = new SphereGeometry(1, 28, 14); { const p = slabG.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, z), a = Math.atan2(z, x), k = (1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5)) * Math.pow(r, .45) / Math.max(r, 1e-4); p.setXYZ(i, x * k, Math.sign(y) * Math.pow(Math.abs(y), .7) * (1 + .06 * Math.sin(x * 4 + z * 3)), z * k); } slabG.computeVertexNormals(); }
  const MAXY = 20, stoneA = inst(slabG, new MeshStandardMaterial({ color: '#ffffff', roughness: .95, side: DoubleSide }), MAXY), y0 = H(CAIRN_X, .2), stones = []; { let y = y0 - .06; for (let i = 0; i < MAXY; i++) { const w = mix(.98, .27, Math.pow(i / (MAXY - 1), .75)), h = mix(.135, .072, i / MAXY); y += h; stones.push([CAIRN_X + (rnd(i, 4) - .5) * .13, y, .2 + (rnd(i, 5) - .5) * .11, w, h, rnd(i, 6) * 6]); y += h * .8; stoneA.setColorAt(i, new Color(i < 5 ? '#a8573a' : '#d9b48e').multiplyScalar(.88 + rnd(i, 7) * .2)); } } let years = 8, haveY = 8;
  for (let i = 0; i < 34; i++) { const a = rnd(i, 1) * 6.28, r = 1.1 + rnd(i, 2) * 5, x = CAIRN_X + Math.cos(a) * r, z = .2 + Math.sin(a) * r * .7, o = mesh(rockG, rockM), s = .05 + rnd(i, 3) ** 2 * .22; o.position.set(x, H(x, z) + s * .3, z); o.scale.set(s, s * .7, s); o.rotation.y = i; }

  /* ---- the visitor's name, gathered out of the stars ---- */
  const NMAX = lite ? 900 : 1500, nameG = glows(NMAX, .72, '#ffe3b8', .12), NC = document.createElement('canvas'); NC.width = 1200; NC.height = 150; let nameP = [], nameWide = 50, nameK = '';
  function writeName(s) {
    const c = NC.getContext('2d', { willReadFrequently: true }), txt = (s || 'your-company').slice(0, 30); let f = 128; const set = () => { c.font = `600 ${f}px Handjet, "Readex Pro", sans-serif`; }; c.setTransform(1, 0, 0, 1, 0, 0); set(); const m = c.measureText(txt).width; if (m > 1160) { f *= 1160 / m; set(); } c.clearRect(0, 0, 1200, 150); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 600, 80); nameWide = c.measureText(txt).width / 1200;
    const d = c.getImageData(0, 0, 1200, 150).data; let st = 3, p; do { p = []; for (let y = 0; y < 150; y += st) for (let x = 0; x < 1200; x += st) if (d[(y * 1200 + x) * 4 + 3] > 120) p.push([(x / 1200 - .5), (.5 - y / 150) * .125]); st++; } while (p.length > NMAX); nameP = p; nameK = '';
  }

  /* ---- sand carried by the wind ---- */
  const MO = lite ? 260 : 620, motes = new Points(new BufferGeometry(), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: time, uX: { value: 0 }, uCol: { value: new Color() }, uA: { value: .5 }, uH: { value: 800 } }, vertexShader: 'attribute vec4 s;uniform float uTime,uX,uH;varying float a;void main(){vec3 p=position;p.x=uX+mod(s.x*70.+uTime*(1.6+s.y*3.2)-uX,70.)-35.;p.y+=sin(uTime*(.6+s.w)+s.x*40.)*.12;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uH*.012*(1.+s.z)/max(1.,-v.z),1.,5.);a=(.25+.75*s.z)*smoothstep(.6,3.,-v.z);}', fragmentShader: 'uniform vec3 uCol;uniform float uA;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol,smoothstep(.5,.1,r)*a*uA);\n#include <colorspace_fragment>\n}' })); { const p = new Float32Array(MO * 3), s = new Float32Array(MO * 4); for (let i = 0; i < MO; i++) { const z = -10 + rnd(i, 3) * 24; p.set([0, .1 + rnd(i, 2) ** 2 * 3.4, z], i * 3); s.set([rnd(i, 5), rnd(i, 6), rnd(i, 7), rnd(i, 8)], i * 4); } motes.geometry.setAttribute('position', new BufferAttribute(p, 3)); motes.geometry.setAttribute('s', new BufferAttribute(s, 4)); motes.frustumCulled = false; world.add(motes); }

  /* ---- track ---- */
  let keys = [], curves = {}, scroll = 0, goal = 0, portrait = false, quality = 1, now = null, shw = 0, heroEnd = 1, drift = 0, lastLead = null;
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, r = Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6) * quality; renderer.setPixelRatio(r); renderer.setSize(w, h, false); cam.aspect = w / h; for (const g of [carryG, fireG, ember, weekG, starG, nameG]) g.u.uH.value = h * r; motes.material.uniforms.uH.value = h * r; return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; let prev = {};
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null); heroEnd = resolve('hero', 1) || 1;
    keys.forEach((k) => { for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; }); const xs = keys.map((k) => k.y); for (const ch in CHANNELS) curves[ch] = track(xs, keys.map((k) => k[ch])); nameK = '';
  }
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = new Vector3(), v3 = new Vector3(), white = new Color('#fff'), moonish = new Color('#cfc3f2');
  const near = (x, r) => Math.abs(now.lx - x) < r;
  function pose(s, dt) {
    now = s; const W0 = canvas.clientWidth || innerWidth, H0 = canvas.clientHeight || innerHeight, still = reduced || !dt, follow = (a, b, k) => (still ? b : a + (b - a) * (1 - Math.exp(-dt * k))); world.scale.x = dir;
    const cy = Math.max(s.py, H(s.px, s.pz) + .75); cam.position.set(s.px * dir + mouse.x * s.sway, cy - mouse.y * s.sway * .35, s.pz); look.set(s.lx * dir + mouse.x * s.sway * .2, s.ly, s.lz); cam.lookAt(look);
    const sq = portrait ? 1 : Math.max(1, 1.62 / cam.aspect); cam.fov = sq > 1 ? Math.atan(Math.tan(s.fov * Math.PI / 360) * sq) * 360 / Math.PI : s.fov; cam.setViewOffset(W0, H0, -s.sh * W0 * dir, -s.sv * H0, W0, H0); cam.updateMatrixWorld();
    /* light and sky */
    let i = 0; while (i < SKY.length - 2 && s.tod > SKY[i + 1].t) i++; const a = SKY[i], b = SKY[i + 1], t = clamp((s.tod - a.t) / (b.t - a.t)), [ge, ga, ki, ke, ka, fi, me, ma, st, mo] = a.r.map((v, k) => mix(v, b.r[k], t));
    sky.uTop.value.copy(a.a).lerp(b.a, t); sky.uLow.value.copy(a.b).lerp(b.b, t); sky.uGlow.value.copy(a.g).lerp(b.g, t); bearing(sky.uDir.value, ge, ga); bearing(sky.uMoon.value, me, ma); sky.uDay.value = s.day; sky.uStars.value = st; sky.uShow.value = mo; sky.uFlip.value = dir;
    bearing(v3, ke, ka); key.position.set(look.x + v3.x * 45 * dir, look.y + v3.y * 45, s.lz * .3 + v3.z * 45); key.target.position.set(look.x, look.y * .3, s.lz * .3); key.target.updateMatrixWorld(); key.color.copy(a.k).lerp(b.k, t); key.intensity = ki; if (Math.abs(shw - s.shw) > .4) { shw = s.shw; const c = key.shadow.camera; c.left = c.bottom = -shw; c.right = c.top = shw; c.near = 1; c.far = 110; c.updateProjectionMatrix(); }
    fill.position.set(look.x - 14 * dir, 9, s.lz + 26); fill.target.position.copy(key.target.position); fill.target.updateMatrixWorld(); fill.color.copy(sky.uTop.value).lerp(moonish, .6); fill.intensity = .42 + .3 * (1 - st);
    hemi.intensity = fi * 1.5; hemi.color.copy(sky.uTop.value).lerp(sky.uLow.value, .4).lerp(white, .22); hemi.groundColor.copy(sky.uLow.value).multiplyScalar(.55); uRim.value.copy(key.color).lerp(sky.uLow.value, .35).multiplyScalar(ki * .42);
    scene.fog.color.copy(sky.uLow.value); scene.fog.near = s.fn; scene.fog.far = s.ff; dome.position.set(cam.position.x, 0, cam.position.z); motes.material.uniforms.uX.value = s.lx; motes.material.uniforms.uCol.value.copy(sky.uLow.value).lerp(key.color, .5); motes.material.uniforms.uA.value = .4;
    /* the caravan: it goes as far as the page has been scrolled, plus a few steps by itself at the very start */
    drift = still ? 4 : 7 * (1 - Math.exp(-time.value / 7)); const lead = s.lead + drift * (1 - sstep(.1, .9, scroll / heroEnd)), pace = dt ? Math.abs(lead - (lastLead ?? lead)) / dt : 0; uGait.value = still ? 1 : follow(uGait.value, sstep(.05, .6, pace), 4); lastLead = lead;
    const tail = Math.max(JOIN_X, lead - TAIL), lone = CAIRN_X + 1.6 + (Math.max(1, s.cairn) - 1) * 4 + (s.tod > 1.05 ? (s.tod - 1.09) * 90 : 0);
    for (let k = 0; k <= COUNT; k++) { const x = k < COUNT ? lead - k * GAP + (rnd(k, 5) - .5) * .5 : tail, z = pathZ(x), yaw = -Math.atan(pathZ(x + .5) - pathZ(x - .5)); putCamel(k, x, z, yaw, k < COUNT || lead - TAIL > JOIN_X ? 1 : 0, rnd(k, 6)); }
    putCamel(LONE, lone, -6.5, .12, 1); herd.instanceMatrix.needsUpdate = stepA.needsUpdate = true; wear.forEach((w) => { w.m.instanceMatrix.needsUpdate = true; });
    const gx = lead + 3.1; putWalker(guide, 0, gx, pathZ(gx), 0, 1.04, gx * 4); const fx = tail + 2.3; putWalker(friend, 0, fx, pathZ(fx) - .32, tail > JOIN_X ? 0 : .25, 1, tail > JOIN_X ? fx * 4 : 0); putWalker(leaver, 0, lone + 2.5, -6.3, .1, 1, lone * 4);
    for (let k = 1; k < COUNT; k++) putRope(k - 1, local(k - 1, -.72, 1.82, 0), local(k, 1.86, 1.93, 0), .3, 1); const tie = clamp((lead - TAIL - JOIN_X + 2.6) / 2.4); putRope(COUNT - 1, local(COUNT - 1, -.72, 1.82, 0), local(NEW, 1.86, 1.93, 0), mix(.05, .34, tie), ease(tie), .03); const g0 = [gx + .3, H(gx, pathZ(gx)) + 1.3, pathZ(gx) + .2]; putRope(COUNT, g0, local(0, 1.86, 1.93, 0), .22, 1); ropeP.needsUpdate = ropeNo.needsUpdate = true;
    /* lamps they carry */
    let lit = 0; for (let k = 0; k <= COUNT + 1; k++) { const on = ease(clamp(s.lamps - k * .9)), p = k === COUNT + 1 ? [gx + .36, g0[1] - .02, g0[2] - .4] : k === NEW ? [fx + .36, H(fx, pathZ(fx)) + 1.2, pathZ(fx) - .52] : local(k, .66, 1.92, .42); lit += on; one.position.set(...p); one.rotation.set(0, k, Math.sin(time.value * 1.3 + k) * .08); one.scale.setScalar(1.15); one.updateMatrix(); carry.o.setMatrixAt(k, one.matrix); carryG.set(k, ...p, on); carry.light(k, on); const px = p[0], pz = p[2] + .1; one.position.set(px, H(px, pz) + .03, pz); one.rotation.set(0, 0, (H(px + 1, pz) - H(px - 1, pz)) / 2); one.scale.setScalar(Math.max(.001, on)); one.updateMatrix(); pools.setMatrixAt(k, one.matrix); } carry.o.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true; carry.o.visible = s.lamps > .01 || near(NAME_X, 60); pools.visible = lit > .01; pools.material.opacity = .32 * (1 - sstep(.95, 1.05, s.tod) * (1 - sstep(1.2, 1.33, s.tod))); carryG.done();
    /* tracks */
    let c = 0; while (c < trail.length && trail[c][0] < tail - .4) c++; prints.count = near(74, 40) ? c : 0; prints.visible = prints.count > 0; prints.material.color.copy(white).lerp(sky.uLow.value, .25);
    /* fires */
    const yaw = (f) => Math.atan2(cam.position.x * dir - f.x, cam.position.z - f.z); flames.forEach((f) => { f.o.rotation.y = yaw(f); }); const hOn = near(CAMP.x, 45) ? 1 : 0; hearth.u.value = hOn; hearth.o.visible = !!hOn; fireG.set(0, hearth.x, hearth.y + .55, hearth.z, hOn * .55); let f1 = null;
    beacons.forEach((f, k) => { const on = ease(clamp(s.fires - k)); f.u.value = on; f.o.visible = on > .01; fireG.set(k + 1, f.x, f.y + f.s * .7, f.z, on * (.42 + k * .10)); if (on > .02) f1 = k ? f1 : f; }); fireG.set(5, 0, -9, 0, 0); fireG.done();
    const fl = still ? 1 : .88 + .12 * Math.sin(time.value * 9) * Math.sin(time.value * 5.3 + 1); if (hOn) { fireL.position.set(hearth.x, hearth.y + .85, hearth.z + .15); fireL.intensity = 11 * fl; } else if (f1 && near(f1.x, 45)) { fireL.position.set(f1.x, f1.y + 1.6, f1.z + 1.2); fireL.intensity = 60 * fl * f1.u.value; } else fireL.intensity = 0;
    /* a spark carries the answer from one fire to the next */
    for (let k = 0; k < 24; k++) { const early = s.tod < .66, leg = Math.floor(clamp(s.fires - .55, 0, 2.99)), u = clamp((s.fires - .55 - leg) * 1.7 - k * .018), A = beacons[leg], B = beacons[leg + 1], go = early && s.fires > .55 && s.fires < 3.6 && u > 0 && u < 1; ember.set(k, mix(A.x, B.x, u), mix(A.y + A.s, B.y + B.s * .6, u) + Math.sin(Math.PI * u) * 5, mix(A.z, B.z, u), go ? (1 - k / 24) * .9 : 0); } ember.done();
    const inPay = near(PAY_X, 9), inCairn = s.tod > 1.05 && s.tod < 1.2; if (inPay || near(JOIN_X + 3, 10)) { lampL.position.set(fx + (inPay ? .2 : -.4), H(fx, 0) + 1.75, inPay ? 1.6 : 1.9); lampL.intensity = inPay ? 13 * fl : 5; } else if (s.lamps > 0 && !inCairn) { const p = local(4, .7, 1.95, 1); lampL.position.set(...p); lampL.intensity = 9 * fl * clamp(s.lamps - 4); } else lampL.intensity = 0;
    /* the week off */
    RULES[rule].forEach((w, k) => { week[k] = follow(week[k], w, 7); weekG.set(k, ...DAYS[k], hOn * week[k]); weekL.light(k, week[k]); }); weekG.done(); weekL.o.visible = !!hOn;
    /* stars */
    const sp = s.stars, sv = near(SKYAT.x, 26) ? 1 : 0; starAt.forEach((p, k) => { starG.set(k, ...p, sv * clamp(sp * 1.6 - k * .035) * (.5 + .22 * (k % 3))); }); starG.done(); lineU.uP.value = sv * clamp((sp - .12) / .88);
    /* the load */
    LOAD.forEach((L, k) => { L.k = follow(L.k, LAND[landCode][k], 6); const q = clamp(s.load - k), v = inPay ? 1 : 0, base = local(NEW, 0, 0, 0); let p; if (k < 3) { const e = 1 - Math.pow(1 - q, 3); const to = local(NEW, ...L.at); p = [to[0], to[1] + (1 - e) * 3.4, to[2] + (1 - e) * .5]; L.o.scale.setScalar(Math.max(.001, L.s * sstep(0, .25, q) * v)); } else { const e = ease(q), from = local(NEW, -.05, 1.95, .75), to = [base[0] + L.at[0], H(base[0] + L.at[0], L.at[2]) + L.at[1], L.at[2]]; p = [mix(from[0], to[0], e), mix(from[1], to[1], e) + Math.sin(Math.PI * e) * .75, mix(from[2], to[2], e)]; L.o.scale.setScalar(Math.max(.001, L.s * sstep(0, .2, q) * L.k * v)); } L.p = p; L.o.position.set(...p); L.o.rotation.set(0, (1 - q) * 2 + k * .6, 0); L.o.visible = L.o.scale.x > .01; });
    /* city, cairn, name */
    cityU.value = s.city * 1.05; town.forEach((o) => { o.visible = now.lx > 196; }); haveY = follow(haveY, years, 5); if (near(CAIRN_X, 40)) { stones.forEach(([x, y, z, w, h, r], k) => { const q = clamp(haveY - k), e = q ? back(q) : 0; one.position.set(x, y + (1 - q) * 1.2, z); one.rotation.set(0, r, 0); one.scale.set(Math.max(.001, w * .62 * Math.min(1, e)), Math.max(.001, h * 1.05 * e), Math.max(.001, w * .55 * Math.min(1, e))); one.updateMatrix(); stoneA.setMatrixAt(k, one.matrix); }); stoneA.instanceMatrix.needsUpdate = true; }
    const nOn = near(NAME_X, 40) ? 1 : 0, nk = nOn ? s.name.toFixed(3) + portrait + nameP.length : '-'; if (nk !== nameK || (nOn && !still && s.name > 0 && s.name < 1)) { nameK = nk; const wide = (portrait ? 23 : 54) / Math.max(nameWide, portrait ? .3 : .52), cyN = portrait ? 25 : 23.5; for (let k = 0; k < NMAX; k++) { const p = nameP[k]; if (!p || !nOn) { nameG.set(k, 0, -50, 0, 0); continue; } const q = ease(clamp(s.name * 1.7 - rnd(k, 3) * .7)), sx = NAME_X + (rnd(k, 1) - .5) * 110, sy = 8 + rnd(k, 2) * 42; nameG.set(k, mix(sx, NAME_X + p[0] * wide * dir, q), mix(sy, cyN + p[1] * wide, q), -30, mix(.12, (.75 + .6 * rnd(k, 4)) * (portrait ? 1 : 1.35), q) * clamp(s.name * 8 + .1)); } nameG.done(); }
  }
  function render(y, dt) {
    if (!keys.length) return; time.value += reduced ? 0 : dt; mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    const s = {}; for (const k in curves) s[k] = curves[k](y); pose(s, dt); renderer.render(scene, cam);
  }
  let raf = 0, on = true, last = 0, slow = 0;
  function frameLoop(t) {
    raf = requestAnimationFrame(frameLoop); if (!on) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016), real = (t - last) / 1000; last = t;
    scroll += (goal - scroll) * (reduced ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - scroll) < .3) scroll = goal; render(scroll, dt);
    if (real > .030) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .55) { quality -= .15; slow = 0; size(); }
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  writeName('');
  /* places the page can pin a label to */
  const up = (p, d) => [p[0], p[1] + d, p[2]], ground = (x, z, d) => [x, H(x, z) + d, z];
  const ANCHOR = {
    in: () => ground(66.6, pathZ(66.6) + .6, .12), late: () => ground(70.4, pathZ(70.4) - .9, .12), out: () => ground(76.5, pathZ(76.5) + 1.2, .12),
    hol: () => up(DAYS[2], -.42), wk: () => [(DAYS[5][0] + DAYS[6][0]) / 2, DAYS[5][1] - .42, DAYS[5][2]],
    f0: () => up([beacons[0].x, beacons[0].y, beacons[0].z], -.5), f1: () => up([beacons[1].x, beacons[1].y, beacons[1].z], -.7), f2: () => up([beacons[2].x, beacons[2].y, beacons[2].z], -1), f3: () => up([beacons[3].x, beacons[3].y, beacons[3].z], -1.5),
    s0: () => up(starAt[3], 2.6), s1: () => up(starAt[8], 2.6), s2: () => up(starAt[0], -2.4), s3: () => up(starAt[11], -2.3), s4: () => up(starAt[13], -1.2),
    p0: () => up(LOAD[0].p, -.62), p1: () => up(LOAD[1].p, -.55), p2: () => up(LOAD[2].p, .52), m0: () => up(LOAD[3].p, .46), m1: () => up(LOAD[4].p, .46), m2: () => up(LOAD[5].p, .46), new: () => local(NEW, -.1, 2.6, 0),
  };
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0); render(y, 0); },
    async warm() { await renderer.compileAsync(scene, cam); }, setDir(d) { dir = d; nameK = ''; }, writeName, setRest(r) { rule = r; }, setLand(c) { landCode = c; }, setYears(n) { years = n; },
    at(id) { const p = ANCHOR[id](), v = v3.set(p[0] * dir, p[1], p[2]).project(cam); return { x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight, on: v.z < 1 }; },
    get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); }, info: renderer.info,
  };
}
