/* The projects page's film: a barjeel (Gulf wind tower) is pulled apart into its stones, the stones lie down as a timeline, are carried, set,
   measured against a cord, paid for level by level, and the finished tower catches the first breeze. One world, one camera, nothing is cut. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, InstancedBufferGeometry, InstancedBufferAttribute, Object3D, Vector3, Vector2, Shape, Path, ExtrudeGeometry,
  SphereGeometry, PlaneGeometry, CylinderGeometry, BoxGeometry, LatheGeometry, TorusGeometry, BufferGeometry, BufferAttribute, CatmullRomCurve3, MeshStandardMaterial, MeshDepthMaterial, ShaderMaterial, MeshBasicMaterial,
  DirectionalLight, HemisphereLight, CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, RGBADepthPacking, DoubleSide, BackSide,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TRACK, CHANNELS, H, HALF, LEVELS, BUDGET, NAME, PHASES, BAR_Z, LOADS, ROPE_X } from './barjeel-track.js';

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
const NOISE = 'float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}\n';
/* air: sky above, sky at the horizon, sunlight, shade | sun strength, fill, sun height, sun bearing (degrees), night */
const AIR = [
  [0, '#d9482f', '#ffb487', '#ffe9c8', '#e39a90', 5.2, 1.5, 44, -40, 0],
  [.5, '#e88a5e', '#ffdcae', '#fff3da', '#e2aa94', 5.4, 1.6, 54, -14, 0],
  [.75, '#7fb4c6', '#ffe9d2', '#fff4de', '#c9b7ae', 5.2, 1.7, 50, 6, 0],
  [1, '#2f8fb8', '#cfeeea', '#fff6e2', '#9cc3cb', 5.0, 1.75, 42, 26, 0],
  [1.5, '#9a5fa6', '#ffb79c', '#ffc894', '#b49ac0', 4.4, 1.55, 20, 46, .1],
  [2, '#1a1642', '#b2597f', '#c9b6ff', '#4a4286', 1.5, 1.3, 34, -34, 1],
].map(([t, a, b, c, d, ...r]) => ({ t, a: new Color(a), b: new Color(b), c: new Color(c), d: new Color(d), r }));

export function createBarjeel(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = .92; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(38, 1, .08, 620); scene.fog = new Fog('#ffd2a6', 34, 190);
  /* everything stands in one group, mirrored for right-to-left pages */
  const world = new Group(); scene.add(world);
  const sun = new DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; sun.shadow.radius = 2.5; scene.add(sun, sun.target);
  const hemi = new HemisphereLight('#fff', '#a8683c', 1); scene.add(hemi);
  const time = { value: 0 }, sky = { uTop: { value: new Color() }, uLow: { value: new Color() }, uSun: { value: new Color() }, uDir: { value: new Vector3(0, 1, 0) }, uNight: { value: 0 }, uTime: time };
  const U = { uTime: time, uPlas: { value: 1 }, uExp: { value: 0 }, uPlan: { value: 0 }, uBuild: { value: 0 }, uGhost: { value: 0 }, uGold: { value: 0 }, uCore: { value: 1 }, uWind: { value: 0 } };
  const mesh = (g, m, cast = true, recv = true, parent = world) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; parent.add(o); return o; };
  const box = new BoxGeometry(1, 1, 1), tmp = new Object3D(), V = (x, y, z) => new Vector3(x, y, z);

  /* ---- sky, with the sun's heat in it ---- */
  const dome = new Mesh(new SphereGeometry(500, 40, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: sky, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uTop,uLow,uSun,uDir;uniform float uNight,uTime;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(uLow,uTop,pow(smoothstep(.0,.8,h),.85));float s=max(0.,dot(n,uDir));
    c+=uSun*(pow(s,6.)*.22+pow(s,40.)*.4)*(1.-uNight*.85);float disc=smoothstep(.9988,.9992,s);c=mix(c,mix(vec3(1.7,1.5,1.2),vec3(1.15,1.12,1.25),uNight),disc);
    float cl=no(vec2(n.x/(h+.2)*1.1+uTime*.006,n.z/(h+.2)*2.6))*.6+no(vec2(n.x/(h+.2)*2.6+uTime*.01,n.z/(h+.2)*6.))*.4;c=mix(c,mix(uLow,vec3(1.),.4),smoothstep(.58,.9,cl)*smoothstep(.04,.3,h)*.4*(1.-uNight*.8));
    vec2 g=vec2(atan(n.x,-n.z)*46.,asin(clamp(n.y,-1.,1.))*46.);vec2 id=floor(g);float r=ha(id);vec2 q=fract(g)-.5-(vec2(ha(id+3.),ha(id+7.))-.5)*.6;c+=vec3(.9,.88,1.)*uNight*step(.88,r)*smoothstep(.10,.0,length(q))*(.5+.5*sin(uTime*(1.+r*2.)+r*90.))*(r-.80)*6.*smoothstep(.1,.4,h);
    gl_FragColor=vec4(c,1.);
    
    #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  /* ---- lime plaster, coloured by where it is in the world, and laid on (or taken off) up to a height ---- */
  function lime(col, cut) {
    const m = new MeshStandardMaterial({ color: col, roughness: .93, side: DoubleSide });
    const common = (s) => { s.uniforms.uCut = cut || { value: 9 }; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      vW=(modelMatrix*q).xyz; }`); s.fragmentShader = 'varying vec3 vW;uniform float uCut;\n' + NOISE + s.fragmentShader; };
    const drop = cut ? 'if(vW.y>uCut*14.2+(no(vW.xz*1.3+vW.y*.8)-.5)*.9*step(uCut,.995)*step(.005,uCut)-.01)discard;' : '';
    m.onBeforeCompile = (s) => { common(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      ${drop} float n1=no(vec2(vW.x+vW.z,vW.y)*1.1),n2=no(vec2(vW.x-vW.z,vW.y*1.2)*6.),n3=no(vec2(vW.x+vW.z*1.3,vW.y*.35)*9.);diffuseColor.rgb*=.86+.17*n1+.07*n2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.74,.68),smoothstep(1.3,.0,vW.y)*.42*n1+smoothstep(.62,.95,n3)*.12);`); };
    if (cut) { m.userData.depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }); m.userData.depth.onBeforeCompile = (s) => { common(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${drop}`); }; }
    return m;
  }

  /* ---- the tower's walls: outline, wind slots, the arch below ---- */
  const DOOR = 1.0, DY = 2.05, DA = 1.15, SW = .3, S0 = 7.65, S1 = 10.75, SA = .55;
  const inHole = (front, u, y) => { const arch = (w, y0, a) => (y < y0 ? w : w * Math.sqrt(Math.max(0, 1 - ((y - y0) / a) ** 2))); if (front && y < DY + DA && Math.abs(u) < arch(DOOR, DY, DA)) return true; return y > S0 && y < S1 + SA && [-1, 0, 1].some((c) => Math.abs(u - c) < arch(SW, S1, SA)); };
  const archHole = (c, w, y0, y1, a) => { const p = new Path(); p.moveTo(c - w, y0); p.lineTo(c - w, y1); p.quadraticCurveTo(c - w * .96, y1 + a * .62, c, y1 + a); p.quadraticCurveTo(c + w * .96, y1 + a * .62, c + w, y1); p.lineTo(c + w, y0); p.closePath(); return p; };
  function wallGeo(hw, front) {
    const s = new Shape(); s.moveTo(-hw, 0); if (front) { s.lineTo(-DOOR, 0); s.lineTo(-DOOR, DY); s.quadraticCurveTo(-DOOR * .98, DY + DA * .66, 0, DY + DA); s.quadraticCurveTo(DOOR * .98, DY + DA * .66, DOOR, DY); s.lineTo(DOOR, 0); } s.lineTo(hw, 0); s.lineTo(hw, H);
    /* stepped merlons */
    const n = front || hw > 1.7 ? 5 : 3, w = hw * 2 / n; for (let i = 0; i < n; i++) { const x = hw - i * w, st = [[.14, 0], [.14, .28], [.28, .28], [.28, .55], [.5, .78], [.72, .55], [.72, .28], [.86, .28], [.86, 0]]; st.forEach(([a, y]) => s.lineTo(x - a * w, H + y)); } s.lineTo(-hw, H); s.closePath();
    [-1, 0, 1].forEach((c) => s.holes.push(archHole(c, SW, S0, S1, SA)));
    return new ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: lite ? 8 : 14 });
  }
  const strip = (g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; };
  const at = (g, x, y, z, ry = 0) => strip(g.rotateY(ry).translate(x, y, z)), bx = (w, h, d, x, y, z, ry = 0) => at(new BoxGeometry(w, h, d), x, y, z, ry);
  /* raised frame with blind arches on the lower shaft, and small panels under the slots */
  const relief = (hw) => { const s = new Shape(); s.moveTo(-hw, 3.95); s.lineTo(hw, 3.95); s.lineTo(hw, 6.75); s.lineTo(-hw, 6.75); s.closePath(); [-1, 0, 1].forEach((c) => s.holes.push(archHole(c * hw * .62, hw * .24, 4.2, 5.75, .55))); return new ExtrudeGeometry(s, { depth: .09, bevelEnabled: false, curveSegments: 10 }); };
  const shell = mergeGeometries([
    at(wallGeo(HALF, true), 0, 0, 1.5), at(wallGeo(HALF), 0, 0, -1.5, Math.PI), at(wallGeo(1.5), 1.5, 0, 0, Math.PI / 2), at(wallGeo(1.5), -1.5, 0, 0, -Math.PI / 2),
    ...[0, 1, 2, 3].flatMap((k) => { const a = k * Math.PI / 2, p = (g) => strip(g.rotateY(a)); return [
      p(relief(1.72).translate(0, 0, 2)), ...[[7.02, .16, .13], [7.24, .1, .07], [11.62, .1, .07], [12.5, .14, .12], [12.7, .09, .2]].map(([y, h, o]) => p(new BoxGeometry(4 + o * 2, h, o * 2).translate(0, y, 2))),
      ...[-1.5, -.5, .5, 1.5].map((x) => p(new CylinderGeometry(.085, .085, 3.95, 10).translate(x, 9.36, 2.02))), ...[-1.35, -.45, .45, 1.35].map((x) => p(new BoxGeometry(.55, .55, .06).translate(x, 12.08, 2.02))) ]; }),
  ].map((g) => { g.computeVertexNormals(); return g; }));
  const plasU = U.uPlas, plaster = lime('#fff3e2', plasU), solid = lime('#fbe9d6'); const tower = mesh(shell, plaster); tower.customDepthMaterial = plaster.userData.depth;
  /* the X of walls inside, which sends the wind down */
  const coreM = lime('#f6dfca', U.uCore), blade = mergeGeometries([bx(4.1, 9.6, .14, 0, 7.9, 0, Math.PI / 4), bx(4.1, 9.6, .14, 0, 7.9, 0, -Math.PI / 4)]), core = mesh(blade, coreM); core.customDepthMaterial = coreM.userData.depth;
  /* pierced gypsum screens low in the slots */
  const latticeT = canvasTex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#000'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 32 + i * 64, y = 32 + j * 64; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r = k % 2 ? 13 : 25; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); c.beginPath(); c.arc(x + 32, y + 32, 7, 0, 7); c.fill(); } });
  const screenG = mergeGeometries([0, 1, 2, 3].flatMap((k) => [-1, 0, 1].map((x) => new PlaneGeometry(.62, 1.05).translate(x, S0 + .5, 1.86).rotateY(k * Math.PI / 2)))), screens = mesh(screenG, new MeshStandardMaterial({ color: '#fff6e8', alphaMap: latticeT, alphaTest: .5, roughness: .8, side: DoubleSide }));

  /* ---- stones ---- */
  const L = .665, C = .325, D = .40, rows = Math.round(H / C), list = [];
  for (let r = 0; r < rows; r++) for (let f = 0; f < 4; f++) {
    const hw = f % 2 ? 1.55 : 1.96, a = f * Math.PI / 2, y = (r + .5) * C; let u = -hw; const first = (r % 2) ? L * .5 : L; let k = 0;
    while (u < hw - .06) { const w = Math.min(k ? L : first, hw - u); if (hw - u - w < .14) { const w2 = hw - u; if (!inHole(f === 0, u + w2 / 2, y)) push(u + w2 / 2, w2); break; } if (!inHole(f === 0, u + w / 2, y)) push(u + w / 2, w); u += w; k++; }
    function push(x, w) { const z = 1.755; list.push({ x: Math.cos(a) * x + Math.sin(a) * z, y, z: -Math.sin(a) * x + Math.cos(a) * z, a: a > Math.PI ? a - Math.PI * 2 : a, w: w / L, ox: Math.sin(a), oz: Math.cos(a), key: y + ((f + x / 4 + .5) / 4) * C }); }
  }
  list.sort((p, q) => p.key - q.key); const N = list.length, ends = [];
  { /* where each stone lies on the timeline: one bar per phase */
    const per = PHASES.map(() => 0); list.forEach((b) => { let k = PHASES.length - 1; while (b.y < PHASES[k].y) k--; b.k = k; b.n = per[k]++; });
    list.forEach((b, i) => { const c = Math.floor(b.n / 12), q = b.n % 12; b.px = PHASES[b.k].x + (c + .5) * L * .77; b.py = .14 + Math.floor(q / 4) * C * .76; b.pz = BAR_Z(b.k) + (q % 4 - 1.5) * D * .8; b.ord = i / (N - 1); });
    per.forEach((n, k) => { ends[k] = PHASES[k].x + Math.ceil(n / 12) * L * .77; });
  }
  const stoneG = (() => { const g = new BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, nn = g.attributes.normal, h = [L / 2 - .008, C / 2 - .008, D / 2], r = .028; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((c, k) => (Math.abs(c) > .4 ? Math.sign(c) * h[k] : Math.sign(c) * (h[k] - r))), q = v.map((c, k) => clamp(c, -(h[k] - r), h[k] - r)), d = v.map((c, k) => c - q[k]), l = Math.hypot(...d) || 1; p.setXYZ(i, q[0] + d[0] / l * r, q[1] + d[1] / l * r, q[2] + d[2] / l * r); nn.setXYZ(i, d[0] / l, d[1] / l, d[2] / l); } g.deleteAttribute('uv'); return g; })();
  const bricksG = new InstancedBufferGeometry(); bricksG.index = stoneG.index; bricksG.setAttribute('position', stoneG.attributes.position); bricksG.setAttribute('normal', stoneG.attributes.normal); bricksG.instanceCount = N;
  const ia = (n, s, f) => { const a = new Float32Array(N * s); list.forEach((b, i) => a.set(f(b, i), i * s)); bricksG.setAttribute(n, new InstancedBufferAttribute(a, s)); };
  ia('iHome', 3, (b) => [b.x, b.y, b.z]); ia('iPlan', 3, (b) => [b.px, b.py, b.pz]); ia('iA', 4, (b, i) => [b.ord, rnd(i), b.a, b.w]); ia('iOut', 3, (b) => [b.ox, b.k, b.oz]);
  const BRICK = `attribute vec3 iHome,iPlan,iOut;attribute vec4 iA;uniform float uExp,uPlan,uBuild,uPlas,uTime,uGhost;varying vec3 vK;varying vec3 vL;
    float e3(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}
    mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
    void stone(out vec3 P,out mat3 R,out vec3 S){float od=iA.x,sd=iA.y;vec3 o=vec3(iOut.x,0.,iOut.z);float ex=e3(uExp*1.5-(1.-od)*.5);
      vec3 a=iHome+ex*(o*(1.25+sd*.35)+vec3(0.,iOut.y*1.05+.4+sin(uTime*.8+iOut.y*1.7)*.07,0.));float pl=e3(uPlan*1.75-(1.-od)*.4-sd*.35);
      P=mix(a,iPlan,pl);P.y+=sin(3.14159*pl)*(1.+2.6*sd);float yaw=iA.z*(1.-pl),tum=sin(3.14159*pl)*(sd-.5)*7.;float sc=mix(1.,.76,pl);
      float bt=clamp((uBuild*1.15-od)/.15,0.,1.),up=e3(bt/.5),st=e3((bt-.74)/.26);vec3 hov=iHome+o*(1.35+sd*.5)+vec3(0.,.3+sin(uTime*1.7+sd*40.)*.05,0.);
      vec3 fl=mix(P,hov,up);fl+=(o*2.4+vec3(0.,1.6+sd,0.))*sin(3.14159*up)*step(.0001,up);P=mix(fl,iHome,st);yaw=mix(yaw,iA.z,up);tum+=sin(3.14159*up)*(sd-.5)*5.;sc=mix(sc,1.,up);
      float home=(1.-ex)*(1.-step(.001,uPlan))+step(1.,bt);sc*=1.-step(.5,home)*step(iHome.y+.75,uPlas*14.2);
      #ifdef GHOST
      P=iHome;yaw=iA.z;tum=0.;sc=.97*step(uBuild*1.0,od)*step(od,uGhost)*step(.01,uGhost);
      #endif
      R=rY(yaw)*rX(tum);S=vec3(sc*mix(iA.w,1.,pl*(1.-up)),sc,sc);vK=vec3(sd,bt,od);vL=position+iHome*3.;}\n`;
  const uni = (s) => Object.assign(s.uniforms, U);
  const brickM = new MeshStandardMaterial({ roughness: .9, side: DoubleSide }); brickM.onBeforeCompile = (s) => {
    uni(s); s.vertexShader = BRICK + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 bP,bS;mat3 bR;stone(bP,bR,bS);vec3 objectNormal=bR*normal;').replace('#include <begin_vertex>', 'vec3 transformed=bR*(position*bS)+bP;');
    s.fragmentShader = `uniform float uGold,uTime;varying vec3 vK,vL;${NOISE}` + s.fragmentShader.replace('#include <color_fragment>', `float q=no(vL.xy*9.+vL.z*5.)*.6+no(vL.zy*23.+vL.x*9.)*.4;vec3 cb=mix(vec3(.80,.49,.35),vec3(.93,.72,.55),smoothstep(.1,.9,vK.x));cb=mix(cb,vec3(.95,.60,.50),step(.8,fract(vK.x*7.3))*.6);cb*=.72+.42*q;
      float gd=smoothstep(uGold,uGold-.02,vK.z)*step(.01,uGold)*step(.99,vK.y);cb=mix(cb,vec3(.98,.56,.16)*(.7+.45*q),gd);float wait=step(.02,vK.y)*(1.-smoothstep(.74,.95,vK.y));cb=mix(cb,vec3(1.,.86,.80),wait*.5);diffuseColor.rgb=cb;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.32,gd);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.45,.05)*gd*(.10+.5*smoothstep(.05,.0,abs(uGold-vK.z)));');
  };
  const bricks = mesh(bricksG, brickM); bricks.frustumCulled = false; bricks.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }); bricks.customDepthMaterial.onBeforeCompile = (s) => { uni(s); s.vertexShader = BRICK + s.vertexShader.replace('#include <begin_vertex>', 'vec3 bP,bS;mat3 bR;stone(bP,bR,bS);vec3 transformed=bR*(position*bS)+bP;'); };
  const ghostM = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, defines: { GHOST: 1 }, uniforms: U, vertexShader: BRICK + 'varying vec3 vP;void main(){vec3 bP,bS;mat3 bR;stone(bP,bR,bS);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(bR*(position*bS)+bP,1.);}',
    fragmentShader: `varying vec3 vP,vK,vL;void main(){vec3 a=abs(vP)/vec3(${(L / 2).toFixed(4)},${(C / 2).toFixed(4)},${(D / 2).toFixed(4)});float e1=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));float e=smoothstep(.80,.93,e1);gl_FragColor=vec4(mix(vec3(.75,.16,.33),vec3(.55,.02,.2),e),mix(.2,.95,e));
    #include <colorspace_fragment>
    }` }); const ghosts = mesh(bricksG, ghostM, false, false); ghosts.frustumCulled = false; ghosts.renderOrder = 3;

  /* ---- ground: warm sand, and flagstones in the yard with the timeline's weeks drawn on them ---- */
  const groundM = new MeshStandardMaterial({ color: '#efc9a4', roughness: 1 }); groundM.onBeforeCompile = (s) => { uni(s); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW=position+vec3(0.,0.,60.);');
    s.fragmentShader = `varying vec3 vW;uniform float uPlan,uBuild;${NOISE}` + s.fragmentShader.replace('#include <color_fragment>', `vec2 g=vW.xz;float n=no(g*.35)*.6+no(g*2.1)*.4;vec3 c=diffuseColor.rgb*(.86+.2*n);float yard=smoothstep(.3,-.3,max(abs(g.x)-16.6,max(-6.-g.y,g.y-24.3))+(no(g*2.)-.5)*.5);
      vec2 t=vec2(g.x+step(1.,mod(floor(g.y/1.1),2.))*.8,g.y)/vec2(1.6,1.1);vec2 id=floor(t),f=abs(fract(t)-.5);float jo=smoothstep(.47,.495,max(f.x+.008*sin(g.y*9.),f.y+.008*sin(g.x*8.)));vec3 st=mix(vec3(.80,.62,.50),vec3(.93,.79,.66),ha(id+2.))*(.88+.2*no(g*5.));c=mix(c,mix(st,vec3(.52,.33,.27),jo*.7),yard);
      float w=1.-smoothstep(.02,.05,abs(fract((g.x+9.2)/2.3+.5)-.5)*2.3);float in1=step(abs(g.x-.4),11.4)*step(5.2,g.y)*step(g.y,17.2);float on=smoothstep(.45,.9,uPlan)*(1.-smoothstep(.05,.2,uBuild));c=mix(c,vec3(1.,.98,.94),w*in1*on*.85);diffuseColor.rgb=c;`); };
  const ground = mesh(new PlaneGeometry(520, 420).rotateX(-Math.PI / 2), groundM, false); ground.position.z = 60;
  const sea = mesh(new PlaneGeometry(900, 240).rotateX(-Math.PI / 2), new ShaderMaterial({ uniforms: sky, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `uniform vec3 uTop,uLow,uSun;uniform float uTime,uNight;varying vec3 w;${NOISE}
    void main(){float n=no(vec2(w.x*.12,w.z*.6+uTime*.5));vec3 c=mix(mix(vec3(.05,.42,.50),uTop,.35),uLow,smoothstep(-90.,-260.,w.z)*.75+.12);c+=uSun*smoothstep(.72,.95,n)*.22*(1.-uNight*.7);c=mix(c,vec3(1.,.97,.9),smoothstep(-79.4,-78.6,w.z+n*1.2)*.7*(1.-uNight*.7));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }), false, false); sea.position.set(0, .06, -198.5);

  /* ---- timeline marks: a brass diamond where each phase ends, a cord from one phase to the next, today's line ---- */
  const brass = new MeshStandardMaterial({ color: '#f0a63a', roughness: .3, metalness: .55, side: DoubleSide, emissive: '#7a3c00', emissiveIntensity: .35 }), pink = new MeshStandardMaterial({ color: '#c2185b', roughness: .7, side: DoubleSide, emissive: '#c2185b', emissiveIntensity: .25 }), wood = new MeshStandardMaterial({ color: '#7a4a30', roughness: .85, side: DoubleSide });
  const gems = ends.map((x, k) => { const o = mesh(new CylinderGeometry(.42, .42, .2, 4), brass); o.position.set(x + .55, .5, BAR_Z(k)); o.userData.t = k; return o; });
  const seg = (a, b, r, m) => { const d = b.clone().sub(a), o = mesh(new CylinderGeometry(r, r, 1, 8), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); o.scale.y = d.length(); return o; };
  const links = new Group(); world.add(links); ends.slice(0, -1).forEach((x, k) => { const z = BAR_Z(k), n = BAR_Z(k + 1), x2 = PHASES[k + 1].x - .35, y = .12, pts = [V(x + .55, y, z), V(x + .55, y, z + 1.12), V(x2, y, z + 1.12), V(x2, y, n), V(PHASES[k + 1].x, y, n)]; for (let i = 0; i < 4; i++) links.attach(seg(pts[i], pts[i + 1], .05, wood)); });
  const today = mesh(box, pink); today.scale.set(.09, .09, 12.2); today.position.set(0, 1.0, 11.2);

  /* ---- who carries what: five baskets on one beam ---- */
  const rig = new Group(); world.add(rig); const RY = 5.5, log = (a, b, r) => { const o = seg(a, b, r, wood); rig.attach(o); return o; };
  log(V(5.9, RY, 1.5), V(16.3, RY + .05, 1.5), .13); [[6.4], [15.8]].forEach(([x]) => { log(V(x, 0, .1), V(x, RY + .5, 1.7), .1); log(V(x, 0, 2.9), V(x, RY + .5, 1.3), .1); log(V(x, 1.7, .55), V(x, 1.7, 2.45), .06); });
  const weave = canvasTex(256, 128, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { const v = (x + y) % 2; c.fillStyle = v ? '#d8a868' : '#a87440'; c.fillRect(x * 16, y * 16, 16, 16); c.fillStyle = 'rgba(60,25,10,.45)'; if (v) c.fillRect(x * 16, y * 16 + 13, 16, 3); else c.fillRect(x * 16 + 13, y * 16, 3, 16); } }, true); weave.repeat.set(2, 1);
  const baskets = LOADS.map((l, i) => { const g = new Group(); rig.add(g); const m = new MeshStandardMaterial({ map: weave, bumpMap: weave, bumpScale: 1.5, roughness: .9, side: DoubleSide }), b = mesh(new LatheGeometry([[0, 0], [.40, 0], [.50, .1], [.60, .42], [.64, .66], [.60, .66], [.55, .42], [.4, .12], [0, .08]].map((a) => new Vector2(...a)), 28), m, true, true, g), rim = mesh(new TorusGeometry(.62, .045, 8, 28).rotateX(Math.PI / 2), wood, true, true, g); rim.position.y = .66;
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5, o = seg(V(Math.cos(a) * .6, .66, Math.sin(a) * .6), V(0, 1.75, 0), .018, wood); g.attach(o); } const rope = mesh(new CylinderGeometry(.028, .028, 1, 6).translate(0, .5, 0), wood, true, true, g); rope.position.y = 1.75; return { g, m, rope }; });
  const loadM = new MeshStandardMaterial({ color: '#e2ab86', roughness: .9, side: DoubleSide }), PER = 8, loads = new InstancedMesh(stoneG, loadM, 5 * 14); loads.castShadow = loads.receiveShadow = true; loads.frustumCulled = false; rig.add(loads);
  const RED = new Color('#d12a3c'), WHITE = new Color('#ffffff'), basketY = LOADS.map(() => 0);
  function crew(pass) {
    const slot = (i, k, y) => { const a = k * 2.4 + i, r = k % 4 === 3 ? .08 : .27, lay = Math.floor(k / 4); return [ROPE_X(i) + Math.cos(a) * r, y + .44 + lay * .25, 1.5 + Math.sin(a) * r, a]; };
    const p = LOADS.map(([a, b]) => mix(a, b, ease(clamp(pass)))); LOADS.forEach((_, i) => { const y = 3.35 - p[i] * 2.25 + Math.sin(time.value * 1.1 + i * 1.9) * .025, b = baskets[i]; basketY[i] = y; b.g.position.set(ROPE_X(i), y, 1.5); b.g.rotation.z = Math.sin(time.value * .9 + i * 2) * .02; b.rope.scale.y = RY - y - 1.75; b.m.color.copy(WHITE).lerp(RED, sstep(.98, 1.18, p[i]) * .85); });
    let n = 0; LOADS.forEach(([a, b], i) => { const c0 = Math.round(a * PER), c1 = Math.round(b * PER), keep = Math.min(c0, c1); for (let k = 0; k < keep; k++) put(...slot(i, k, basketY[i]), 0); });
    /* the extra stones cross from the full basket to the free one */
    const move = Math.round(LOADS[1][0] * PER) - Math.round(LOADS[1][1] * PER), f0 = Math.round(LOADS[3][0] * PER); for (let k = 0; k < move; k++) { const t = ease(clamp(pass * 1.7 - k * .22)), A = slot(1, Math.round(LOADS[1][1] * PER) + k, basketY[1]), B = slot(3, f0 + k, basketY[3]); put(mix(A[0], B[0], t), mix(A[1], B[1], t) + Math.sin(Math.PI * t) * 1.5, mix(A[2], B[2], t) + Math.sin(Math.PI * t) * 1.5, mix(A[3], B[3], t), t); }
    function put(x, y, z, a, t) { tmp.position.set(x, y, z); tmp.rotation.set(Math.sin(Math.PI * t) * 1.5, a, .12 * Math.sin(a * 5)); tmp.scale.setScalar(.62); tmp.updateMatrix(); loads.setMatrixAt(n++, tmp.matrix); }
    loads.count = n; loads.instanceMatrix.needsUpdate = true;
  }

  /* ---- the budget: a cord tied round four poles ---- */
  const cordG = new Group(); world.add(cordG); const PO = 3.15; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z]) => cordG.attach(seg(V(x * PO, 0, z * PO), V(x * PO, BUDGET + 1.3, z * PO), .07, wood)));
  const tie = new Group(); cordG.add(tie); const cordM = pink.clone(); [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]].forEach(([a, b, c, d]) => tie.attach(seg(V(a * PO, 0, b * PO), V(c * PO, 0, d * PO), .05, cordM))); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z]) => { const k = mesh(new SphereGeometry(.13, 12, 10), cordM, true, true, tie); k.position.set(x * PO, 0, z * PO); });

  /* ---- palm beams that go through the walls, planks on them, coins on the planks ---- */
  const beamM = wood.clone(); beamM.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvB=(instanceMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vB;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(max(abs(vB.x),abs(vB.z))<1.62)discard;'); };
  const beamG = new CylinderGeometry(.075, .085, 6.0, 10).rotateZ(Math.PI / 2), beams = new InstancedMesh(beamG, beamM, LEVELS.length * 8); beams.castShadow = beams.receiveShadow = true; beams.frustumCulled = false; world.add(beams);
  const planks = LEVELS.slice(0, 3).map((y) => { const o = mesh(box, new MeshStandardMaterial({ color: '#a8693f', roughness: .85, side: DoubleSide })); o.position.set(0, y + .27, 2.62); return o; });
  const coinG = new CylinderGeometry(.24, .24, .075, 26), PILES = [3, 5, 7], STACK = 5, coinN = PILES.reduce((a, b) => a + b, 0) * STACK, coins = new InstancedMesh(coinG, brass, coinN); coins.castShadow = coins.receiveShadow = true; coins.frustumCulled = false; world.add(coins);
  let beamKey = '', coinKey = '';
  function timber(b, plank) {
    const key = b.toFixed(3) + plank.toFixed(2); if (key === beamKey) return; beamKey = key; let n = 0;
    LEVELS.forEach((y, l) => { for (let k = 0; k < 8; k++) { const ax = k < 4, t = clamp((b - l) * 1.5 - (k % 4) * .12), e = t < 1 ? 1 - Math.pow(1 - t, 3) : 1, o = [-1.5, -.5, .5, 1.5][k % 4], s = (1 - e) * -11; tmp.position.set(ax ? s : o, y + (ax ? 0 : .17), ax ? o : -s); tmp.rotation.set(0, ax ? 0 : Math.PI / 2, 0); tmp.scale.setScalar(t > 0 ? 1 : 0); tmp.updateMatrix(); beams.setMatrixAt(n++, tmp.matrix); } });
    beams.instanceMatrix.needsUpdate = true; planks.forEach((o, l) => { const t = clamp((b - l) * 1.5 - .5) * plank; o.scale.set(Math.max(.001, 4.3 * ease(t)), .07, .85); o.visible = t > .001; });
  }
  function pay(c, off) {
    const key = c.toFixed(3) + off.toFixed(3); if (key === coinKey) return; coinKey = key; let n = 0;
    PILES.forEach((m, l) => { for (let p = 0; p < m; p++) for (let k = 0; k < STACK; k++) { const i = n, t = clamp((c - l - .28) * 2.2 - (p / m) * .5 - k * .07), e = t * t, y = LEVELS[l] + .345 + k * .077; tmp.position.set((p - (m - 1) / 2) * .57 + (rnd(i) - .5) * .05, y + (1 - e) * 5, 2.66 + (rnd(i, 2) - .5) * .05); tmp.rotation.set((1 - e) * 5 * (rnd(i, 3) - .3), i, 0); tmp.scale.setScalar(t > 0 ? off : 0); tmp.updateMatrix(); coins.setMatrixAt(n++, tmp.matrix); } }); coins.instanceMatrix.needsUpdate = true; coins.visible = c > .2 && off > .01;
  }

  /* ---- the old town: flat roofs, more wind towers, yard walls ---- */
  const houses = [], wins = [], doors = [], towers = []; const house = (x, z, w, h, d) => { houses.push([x, h / 2, z, w, h, d]); [[w + .16, .5, .22, 0, d / 2], [w + .16, .5, .22, 0, -d / 2], [.22, .5, d, w / 2, 0], [.22, .5, d, -w / 2, 0]].forEach(([a, b, c, ox, oz]) => houses.push([x + ox, h + .2, z + oz, a, b, c]));
    [1, -1].forEach((s) => { const n = Math.floor(w / 1.7); for (let i = 0; i < n; i++) if (rnd(x * 3 + i, z) > .25) wins.push([x + (i - (n - 1) / 2) * 1.6, h * .62, z + s * d / 2, .5, .95, .12]); }); if (rnd(x, z + 4) > .4) doors.push([x + (rnd(x, 5) - .5) * w * .4, 1.05, z + d / 2, 1.1, 2.1, .14], [x - (rnd(x, 6) - .5) * w * .4, 1.05, z - d / 2, 1.1, 2.1, .14]); };
  let q = 0; for (let gz = -44; gz <= 108; gz += 11) for (let gx = -78; gx <= 78; gx += 11.5) { q++; const x = gx + (rnd(q) - .5) * 4, z = gz + (rnd(q, 2) - .5) * 3.5; if (Math.abs(x) < 24 && z > -13 && z < 33) continue; if (lite && (Math.abs(x) > 62 || z > 96)) continue; const w = 6 + rnd(q, 3) * 4.4, d = 5.4 + rnd(q, 4) * 3.4, h = 3 + rnd(q, 5) * 3.2; house(x, z, w, h, d); if (rnd(q, 6) > .55) house(x + (rnd(q, 7) - .5) * w * .4, z, w * .5, h + 1.8 + rnd(q, 8) * 1.5, d * .6); if (rnd(q, 9) > (z > 30 ? .5 : .74)) towers.push([x + w * .3, z - d * .2, .5 + rnd(q, 10) * .42]); }
  /* the visitor's own wall, further along the shore */
  for (let i = 0; i < 26; i++) { const x = 90 + (i % 13 - 6) * 9.5 + (rnd(i, 41) - .5) * 4, z = -13 - Math.floor(i / 13) * 13 - rnd(i, 42) * 4, w = 6 + rnd(i, 43) * 4, h = 3 + rnd(i, 44) * 3; if (x < 84 && z > -20) continue; house(x, z, w, h, 6); if (rnd(i, 45) > .42) towers.push([x + 1.5, z - .5, .55 + rnd(i, 46) * .4]); } towers.push([79.5, -8, .82], [101.5, -10, .95]);
  [[-16.8, 9, .5, 2.6, 31], [16.8, 9, .5, 2.6, 31], [-10, 24.6, 14, 2.6, .5], [10, 24.6, 14, 2.6, .5], [0, -6.2, 34, 2.6, .5]].forEach(([x, z, w, h, d]) => { houses.push([x, h / 2, z, w, h, d], [x, h + .08, z, w + .2, .16, d + .2]); });
  const inst = (geo, mat, rowsIn, cast = true) => { const m = new InstancedMesh(geo, mat, rowsIn.length); rowsIn.forEach(([x, y, z, a, b, c], i) => { tmp.position.set(x, y, z); tmp.rotation.set(0, 0, 0); tmp.scale.set(a, b, c); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; world.add(m); return m; };
  const front = [], both = (geo, mat, rowsIn, cast) => { const f = (q) => q[2] > 23 && q[0] < 60; const a = inst(geo, mat, rowsIn.filter((q) => !f(q)), cast), b = inst(geo, mat, rowsIn.filter(f), cast); front.push(b); return [a, b]; };
  const holeM = new MeshStandardMaterial({ color: '#4a2630', roughness: 1, emissive: '#ffa64a', emissiveIntensity: 0, side: DoubleSide }), doorM = new MeshStandardMaterial({ color: '#1f7f8c', roughness: .7, side: DoubleSide }); both(box, solid, houses); both(box, holeM, wins, false); both(box, doorM, doors, false);
  const farG = lite ? mergeGeometries([bx(4, 13.4, 4, 0, 6.7, 0)]) : shell, farT = both(farG, solid, towers.map(([x, z, s]) => [x, 0, z, s, s, s]), !lite); both(box, holeM, lite ? towers.flatMap(([x, z, s]) => [-1, 0, 1].flatMap((k) => [1, -1].map((f) => [x + k * s, 9.2 * s, z + f * 2 * s, .55 * s, 3.4 * s, .1]))) : towers.map(([x, z, s]) => [x, 7 * s, z, 2.6 * s, 11 * s, 2.6 * s]), false);

  /* ---- bougainvillea: the wind shows in it ---- */
  const blobs = [], bush = (x, y, z, r, n) => { for (let i = 0; i < (lite ? n * .5 : n); i++) { const a = rnd(i, x) * 6.283, b = Math.acos(rnd(i, z) * 2 - 1), k = r * Math.pow(rnd(i, y + 3), .38); blobs.push([x + Math.sin(b) * Math.cos(a) * k, y + Math.cos(b) * k * .72, z + Math.sin(b) * Math.sin(a) * k, rnd(i, 7) > .3 ? 1 : 0]); } };
  const tree = [-6.4, 20.4]; bush(tree[0], 3.7, tree[1], 1.7, 700); bush(tree[0] + 1.6, 3.2, tree[1] - .3, 1.25, 420); bush(tree[0] - 1.5, 3.1, tree[1] + .4, 1.3, 420); bush(tree[0] + .3, 4.6, tree[1], 1.1, 300);
  [[8.5, 2.7, 24.2, 1.5, 420], [11, 2.5, 24.2, 1.3, 300], [6.3, 2.8, 24.3, 1.0, 200], [-16.3, 2.6, 3, 1.3, 260], [-16.4, 2.4, 5, 1.1, 200], [16.4, 2.6, 16, 1.4, 260], [83.4, 5.0, .6, 1.4, 420], [82.2, 4.0, .7, 1.2, 300], [97.0, 5.1, .6, 1.2, 320], [98, 4.2, .7, 1.1, 240]].forEach((a) => bush(...a));
  [[[0, 0, 0], [.15, 1.4, 0]], [[.15, 1.4, 0], [1.2, 2.9, -.2]], [[.15, 1.4, 0], [-1.1, 2.8, .3]], [[.15, 1.4, 0], [.2, 3.6, 0]]].forEach(([a, b]) => front.push(seg(V(tree[0] + a[0], a[1], tree[1] + a[2]), V(tree[0] + b[0], b[1], tree[1] + b[2]), .11, wood)));
  const petalG = (() => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-.5, 0, 0, 0, .12, -.42, .5, 0, 0, 0, .12, .42]), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array([-.3, 1, 0, 0, 1, -.3, .3, 1, 0, 0, 1, .3]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
  const petalM = new MeshStandardMaterial({ roughness: .75, side: DoubleSide, emissive: '#ffffff', emissiveIntensity: 0 }); petalM.onBeforeCompile = (s) => { uni(s); s.vertexShader = 'uniform float uTime,uWind;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    mvPosition=instanceMatrix*mvPosition;float fz=mvPosition.x*.7+mvPosition.z;mvPosition.x+=sin(uTime*(1.+uWind*2.)+fz)*(.015+.10*uWind);mvPosition.z+=(sin(uTime*(1.3+uWind*2.4)+fz*1.7)*.09+.12)*uWind;mvPosition.y+=sin(uTime*3.+fz*3.)*.04*uWind;
    #endif
    mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`); };
  const petalC = ['#d81e6b', '#e8488a', '#b8165a', '#f06a9c'].map((c) => new Color(c)), leafC = ['#3f6b3a', '#5a8a48'].map((c) => new Color(c));
  const plant = (part) => { const m = new InstancedMesh(petalG, petalM, part.length); part.forEach(([x, y, z, f], i) => { tmp.position.set(x, y, z); tmp.rotation.set(rnd(i, 3) * 6, rnd(i, 4) * 6, rnd(i, 5) * 6); tmp.scale.setScalar((.24 + rnd(i, 6) * .16) * (lite ? 1.35 : 1)); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); m.setColorAt(i, f ? petalC[i % 4] : leafC[i % 2]); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; world.add(m); return m; };
  const inFront = (q) => q[2] > 17.8 && q[0] < 12 + 4 && q[0] > -14; plant(blobs.filter((q) => !inFront(q))); front.push(plant(blobs.filter(inFront)));

  /* ---- the wind: ribbons in at the top, down the shaft, out through the arch ---- */
  const lanes = Array.from({ length: lite ? 12 : 22 }, (_, i) => { const a = rnd(i, 51) - .5, b = rnd(i, 52) - .5, c = [-1, 0, 1][i % 3], side = i % 5 === 4 ? (i % 2 ? 1 : -1) : 0;
    return new CatmullRomCurve3(side ? [V(a * 30 - 8, 13 + b * 5, -46), V(a * 12, 11 + b * 3, -20), V(side * (3.4 + rnd(i, 53)), 9 + b * 4, -4), V(side * (3.6 + rnd(i, 54)), 8 + b * 3, 4), V(side * 6 + a * 6, 6 + b * 2, 18), V(side * 10 + a * 10, 8, 44)]
      : [V(a * 34 - 10, 13 + b * 6, -48), V(a * 13 - 2, 11.4 + b * 3.4, -22), V(c + a * 1.2, 10 + b * 1.2, -6), V(c * .98, 9.6 + b * .8, -2.3), V(c * .42 + a * .3, 8.5, -1.15 + b * .3), V(a * .9, 5.4, -1.0 + b * .4), V(a * .9, 2.7, -.7 + b * .4), V(a * 1.0, 1.35 + b * .5, .6), V(a * 1.4, 1.3 + b * .7, 2.6), V(a * 7, 1.5 + b, 8), V(a * 17, 2.2 + rnd(i, 55) * 1.6, 17), V(a * 25, 4.4 + rnd(i, 56) * 2, 30), V(a * 40, 9, 52)], false, 'centripetal'); });
  const ribU = { uTime: time, uWind: U.uWind }, ribM = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: ribU, vertexShader: 'attribute vec3 sv;varying vec3 u;varying float vd;void main(){u=sv;vec4 q=modelViewMatrix*vec4(position,1.);vd=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: `uniform float uTime,uWind;varying vec3 u;varying float vd;void main(){float f=fract(u.x*2.2-uTime*.16+u.z);float a=smoothstep(.0,.5,f)*smoothstep(1.,.86,f);a*=smoothstep(1.,.2,abs(u.y))*smoothstep(uWind*1.12,uWind*1.12-.12,u.x)*smoothstep(0.,.05,u.x)*smoothstep(1.,.9,u.x);a*=smoothstep(.5,3.2,vd);if(a<.01)discard;gl_FragColor=vec4(vec3(.96,1.,1.),a*.85);
    #include <colorspace_fragment>
    }` });
  { const p = [], sv = [], ix = [], M = 150; lanes.forEach((c, i) => { const pts = c.getSpacedPoints(M), w = .035 + rnd(i, 57) * .06, o = p.length / 3; pts.forEach((v, k) => { const t = c.getTangentAt(k / M), s = V(Math.sin(i * 2.1), Math.cos(i * 2.1) * .8, .2).cross(t).normalize(); for (const e of [-1, 1]) { p.push(v.x + s.x * w * e, v.y + s.y * w * e, v.z + s.z * w * e); sv.push(k / M, e, rnd(i, 58)); } if (k < M) { const b = o + k * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }); }); const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('sv', new BufferAttribute(new Float32Array(sv), 3)); g.setIndex(ix); const o = mesh(g, ribM, false, false); o.frustumCulled = false; o.renderOrder = 4; }
  const FL = lite ? 110 : 260, flyM = new MeshStandardMaterial({ roughness: .7, side: DoubleSide }), fly = new InstancedMesh(petalG, flyM, FL); for (let i = 0; i < FL; i++) fly.setColorAt(i, petalC[i % 4]); fly.frustumCulled = false; fly.castShadow = true; world.add(fly); const lanePts = lanes.map((c) => c.getSpacedPoints(120)), pv = new Vector3();
  function blow(w) {
    fly.visible = w > .02; if (!fly.visible) return;
    for (let i = 0; i < FL; i++) { const l = lanePts[i % lanePts.length], u = (rnd(i, 61) + time.value * (.035 + rnd(i, 62) * .03)) % 1, f = u * 119, k = Math.floor(f); pv.copy(l[k]).lerp(l[k + 1], f - k); const j = .22 + .5 * sstep(.62, .8, u); tmp.position.set(pv.x + Math.sin(time.value * 1.7 + i) * j, pv.y + Math.cos(time.value * 2.1 + i * 2) * j, pv.z); const s = u < w * 1.12 ? .13 + rnd(i, 63) * .1 : 0; tmp.rotation.set(time.value * (1 + rnd(i, 64) * 2) + i, i * 2 + time.value, i); const nr = Math.hypot(tmp.position.x - now.px, tmp.position.y - now.py, tmp.position.z - now.pz); tmp.scale.setScalar(s * mix(.12, 1, sstep(.4, 4, nr)) * sstep(0, .04, u) * (1 - sstep(.95, 1, u))); tmp.updateMatrix(); fly.setMatrixAt(i, tmp.matrix); } fly.instanceMatrix.needsUpdate = true;
  }

  /* ---- the visitor's name, cut through a gypsum screen with a lamp behind it ---- */
  const NC = document.createElement('canvas'); NC.width = 2048; NC.height = 512; const nameT = new CanvasTexture(NC); nameT.colorSpace = NoColorSpace; nameT.anisotropy = 8;
  const nameU = { ...sky, uMap: { value: nameT }, uFlip: { value: 1 } }, [NX, NY, NZ] = NAME;
  const nameP = mesh(new PlaneGeometry(12, 3), new ShaderMaterial({ side: DoubleSide, uniforms: nameU, vertexShader: 'uniform float uFlip;varying vec2 u;varying vec3 w;void main(){u=vec2(uFlip>0.?uv.x:1.-uv.x,uv.y);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `uniform sampler2D uMap;uniform float uTime,uNight;uniform vec3 uTop,uLow,uSun;varying vec2 u;varying vec3 w;${NOISE}
    void main(){vec2 e=vec2(.0016,.0064);float m=texture2D(uMap,u).r;float sx=texture2D(uMap,u+vec2(e.x,0.)).r-texture2D(uMap,u-vec2(e.x,0.)).r,sy=texture2D(uMap,u+vec2(0.,e.y)).r-texture2D(uMap,u-vec2(0.,e.y)).r;float isN=texture2D(uMap,u).g;
    vec3 pl=mix(vec3(.93,.84,.78),vec3(.46,.36,.56),uNight)*(.86+.2*no(w.xy*3.));pl*=1.+clamp(sx*.6+sy*.8,-.5,.7);float fl=.92+.08*sin(uTime*7.+sin(uTime*3.1)*2.);float d=length((u-.5)*vec2(1.,.8));vec3 li=mix(vec3(1.9,1.02,.36),vec3(1.2,.42,.16),smoothstep(.0,.6,d))*fl;li=mix(li*.62,li*1.35,isN);
    vec3 c=mix(pl,li,smoothstep(.4,.6,m));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }), false, false); const plate = new Group(); plate.position.set(NX, NY, NZ + .27); world.add(plate); plate.add(nameP);
  { const wl = [[NX, 2.7, NZ, 17, 5.4, .5], [NX, 5.5, NZ, 17.3, .2, .8]]; wl.forEach(([x, y, z, a, b, c]) => { const o = mesh(box, solid); o.position.set(x, y, z); o.scale.set(a, b, c); }); for (let i = 0; i < 9; i++) for (const [s, h] of [[1.1, .3], [.6, .6]]) { const o = mesh(box, solid); o.position.set(NX + (i - 4) * 1.95, 5.6 + h / 2, NZ); o.scale.set(s, h, .5); }
    [[12.5, .22, 0, 1.6], [12.5, .22, 0, -1.6], [.22, 3.4, 6.14, 0], [.22, 3.4, -6.14, 0]].forEach(([a, b, x, y]) => { const o = mesh(box, solid, true, true, plate); o.position.set(x, y, .03); o.scale.set(a, b, .3); }); }
  let name = '';
  function writeName(s) {
    name = (s || 'your-company').slice(0, 30); const c = NC.getContext('2d'), w = NC.width, h = NC.height; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#f00';
    const S = 85.33; for (let i = 0; i < 24; i++) for (let j = 0; j < 6; j++) { const x = (i + .5) * S, y = (j + .5) * S; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + Math.PI / 8, r = k % 2 ? 15 : 29; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); c.beginPath(); c.arc(x + S / 2, y + S / 2, 8, 0, 7); c.fill(); }
    let f = 300; c.font = `600 ${f}px Handjet, "Readex Pro", sans-serif`; const m = c.measureText(name).width; if (m > w * .9) f *= w * .9 / m; c.font = `600 ${f}px Handjet, "Readex Pro", sans-serif`; const tw = c.measureText(name).width; c.textAlign = 'center'; c.textBaseline = 'middle';
    const bw = Math.min(w, Math.max(5 * S, Math.ceil((tw + 70) / S / 2) * 2 * S)), bh = f > 190 ? 4 : 2; c.fillStyle = '#000'; c.fillRect((w - bw) / 2, h / 2 - bh / 2 * S, bw, bh * S); c.fillStyle = '#ff0'; c.fillText(name, w / 2, h / 2 + f * .05); nameT.needsUpdate = true;
  }

  /* ---- track ---- */
  let keys = [], curves = {}, scroll = 0, goal = 0, portrait = false, quality = 1, now = null, shw = 0;
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6) * quality); renderer.setSize(w, h, false); cam.aspect = w / h; return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; let prev = {};
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).filter((k) => k.y != null);
    keys.forEach((k) => { for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; }); const xs = keys.map((k) => k.y); for (const ch in CHANNELS) curves[ch] = track(xs, keys.map((k) => k[ch]));
  }
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = new Vector3(), LIME = new Color('#fbe9d6'), LIMEN = new Color('#7f78b8');
  function pose(s) {
    const W0 = canvas.clientWidth || innerWidth, H0 = canvas.clientHeight || innerHeight; world.scale.x = dir;
    cam.position.set(s.px * dir + mouse.x * s.sway, s.py - mouse.y * s.sway * .4, s.pz); look.set(s.lx * dir + mouse.x * s.sway * .2, s.ly, s.lz); cam.lookAt(look);
    const sq = portrait ? 1 : Math.max(1, 1.62 / cam.aspect); cam.fov = sq > 1 ? Math.atan(Math.tan(s.fov * Math.PI / 360) * sq) * 360 / Math.PI : s.fov; cam.setViewOffset(W0, H0, -s.sh * W0 * dir, -s.sv * H0, W0, H0); cam.updateMatrixWorld();
    let i = 0; while (i < AIR.length - 2 && s.air > AIR[i + 1].t) i++; const a = AIR[i], b = AIR[i + 1], t = clamp((s.air - a.t) / (b.t - a.t)), r = a.r.map((v, k) => mix(v, b.r[k], t)), night = r[4];
    sky.uTop.value.copy(a.a).lerp(b.a, t); sky.uLow.value.copy(a.b).lerp(b.b, t); sky.uSun.value.copy(a.c).lerp(b.c, t); sky.uNight.value = night; const el = r[2] * Math.PI / 180, az = r[3] * Math.PI / 180, far = s.px > 45 || s.lz > 30 ? 60 : 40;
    sky.uDir.value.set(Math.sin(az) * Math.cos(el) * dir, Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize(); sun.position.set(look.x + (Math.sin(az) - (1 - Math.abs(s.side)) * .8) * Math.cos(el) * far * dir, Math.sin(el) * far + look.y * .5, look.z + .72 * s.side * Math.cos(az) * Math.cos(el) * far); sun.target.position.set(look.x, look.y * .5, look.z); sun.target.updateMatrixWorld(); sun.color.copy(sky.uSun.value); sun.intensity = r[0];
    if (Math.abs(shw - s.shw) > .4) { shw = s.shw; const c = sun.shadow.camera; c.left = c.bottom = -shw; c.right = c.top = shw; c.near = 1; c.far = 120; c.updateProjectionMatrix(); }
    hemi.intensity = r[1] * 1.3; hemi.color.copy(sky.uTop.value).lerp(sky.uLow.value, .7).lerp(WHITE, .35); hemi.groundColor.copy(a.d).lerp(b.d, t); solid.color.copy(LIME).lerp(LIMEN, night * .5); scene.fog.color.copy(sky.uLow.value); scene.fog.near = s.fn; scene.fog.far = s.ff; dome.position.set(cam.position.x, 0, cam.position.z); holeM.emissiveIntensity = night * 1.8;
    /* the tower's state */
    U.uPlas.value = s.plas; U.uExp.value = s.exp; U.uPlan.value = s.plan; U.uBuild.value = s.build; U.uGhost.value = s.ghost; U.uGold.value = s.gold; U.uWind.value = s.wind; const near = s.px < 45, apart = s.exp > .01 || s.plan > .01;
    const done = !apart || s.build > .99; U.uCore.value = Math.max(s.plas, apart ? Math.max(0, s.build * H - .5) / 14.2 : 1 - s.exp * 20); core.visible = near && U.uCore.value > .24; tower.visible = near && s.plas > .004; bricks.visible = near && s.plas < .995; ghosts.visible = near && s.ghost > s.build + .005; screens.visible = near && s.plas > .62 && done;
    timber(s.beams, s.coins > .05 || (s.build > .5 && s.plas < .05) ? 1 : 0); pay(s.coins, clamp(1 - s.plas * 4)); planks.forEach((o) => { if (s.plas > .25) o.visible = false; }); beams.visible = near;
    const pl = sstep(.75, 1, s.plan) * (1 - sstep(.0, .08, s.build)); gems.forEach((o, k) => { const v = sstep(.7 + k * .05, .8 + k * .05, s.plan) * (1 - sstep(0, .08, s.build)); o.visible = v > .01; o.scale.setScalar(Math.max(.01, back(v))); o.rotation.y = time.value * .6 + k; o.position.y = .62 + Math.sin(time.value * 1.4 + k) * .06; }); links.visible = pl > .5; today.visible = pl > .02; today.scale.z = 12.2 * Math.max(.01, pl); today.position.x = mix(-9.2, 1.4, pl) + Math.sin(time.value * .4) * .1;
    rig.visible = near && s.plan > .6 && s.build < .62; if (rig.visible) crew(s.pass);
    cordG.visible = s.cord > .01 && near; if (cordG.visible) { const c = ease(clamp(s.cord)); cordG.position.y = (c - 1) * 11; tie.position.y = BUDGET; tie.scale.setScalar(1); }
    const turned = s.side < .97 || !near; front.forEach((o) => { o.visible = turned; }); blow(near ? s.wind : 0); nameU.uFlip.value = dir; plate.visible = !near; plate.scale.setScalar(portrait ? .5 : 1);
  }
  function render(y, dt) {
    if (!keys.length) return; time.value += reduced ? 0 : dt; mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    const s = {}; for (const k in curves) s[k] = curves[k](y); now = s; pose(s); renderer.render(scene, cam);
  }
  let raf = 0, on = true, last = 0, slow = 0;
  function frameLoop(t) {
    raf = requestAnimationFrame(frameLoop); if (!on) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016), real = (t - last) / 1000; last = t;
    scroll += (goal - scroll) * (reduced ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - scroll) < .3) scroll = goal; render(scroll, dt);
    if (real > .030) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .55) { quality -= .15; slow = 0; size(); }
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  writeName(''); if (reduced) time.value = 7;
  const pv2 = new Vector3();
  /* places in the world that labels on the page are tied to */
  const PINS = { ...Object.fromEntries(PHASES.map((p, k) => ['p' + k, () => [(p.x + ends[k]) / 2, 1.0, BAR_Z(k)]])), ...Object.fromEntries(LOADS.map((_, k) => ['b' + k, () => [ROPE_X(k), basketY[k] - .1, 1.5]])),
    spent: () => [PO, now.build * H * .55, PO], ordered: () => [PO, (now.build + now.ghost) / 2 * H, PO], budget: () => [PO, BUDGET, PO], ...Object.fromEntries([0, 1, 2].map((k) => ['m' + k, () => [2.3, LEVELS[k] + .5, 2.8]])) };
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0); render(y, 0); },
    async warm() { const v = [ghosts, rig, cordG, plate, tower, bricks, screens, fly]; v.forEach((o) => { o.visible = true; }); await renderer.compileAsync(scene, cam);
      /* draw one frame of each scene now, so nothing has to be loaded in the middle of a scroll */
      for (const k of keys.filter((q, i) => i % 3 === 0 || q.at[0] === 'claim')) { render(k.y, 0); await new Promise((r) => setTimeout(r)); } }, setDir(d) { dir = d; }, writeName,
    pin(n) { const [x, y, z] = PINS[n](); pv2.set(x * dir, y, z).project(cam); return { x: (pv2.x * .5 + .5) * canvas.clientWidth, y: (-pv2.y * .5 + .5) * canvas.clientHeight }; },
    get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); }, info: renderer.info, stones: N,
  };
}
