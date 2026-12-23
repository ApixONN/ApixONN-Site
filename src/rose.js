/* The property page's film: a desert rose grows on a Gulf salt flat. Each blade is a home or a shop.
   One world, one camera, one stretch of weather: first light, sun, rain, a mirror of water, night. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, InstancedBufferAttribute, Object3D, Vector2, Vector3, Matrix4, Quaternion, SphereGeometry, PlaneGeometry, LatheGeometry, ShapeGeometry, ExtrudeGeometry, Shape,
  BufferGeometry, BufferAttribute, MeshStandardMaterial, ShaderMaterial, LineSegments, DirectionalLight, HemisphereLight, CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide,
} from 'three';
import { TRACK, CHANNELS, FEATURE, GLASS, SHEET, NAME_Z, BLOCKS, GAP } from './rose-track.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), sstep = (a, b, x) => ease(clamp((x - a) / (b - a)));
const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const back = (t) => { const c = 1.1; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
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
/* the weather: sky above, sky at the horizon, sunlight; its strength, sky fill, sun height and bearing (degrees, 0 = behind the camera), night */
const SKY = [
  [0, '#7f78bd', '#f9c4b4', '#ffbf98', 3.0, 1.25, 10, 148, 0],
  [.12, '#8288cb', '#fbd3c6', '#ffcfa8', 3.7, 1.15, 17, 112, 0],
  [.26, '#7d93d6', '#f7e0e0', '#ffe2c4', 4.0, 1.05, 27, 84, 0],
  [.36, '#8b8dd0', '#fbd9cf', '#ffd6b0', 3.9, .95, 22, 78, 0],
  [.50, '#a58fcb', '#ffd3b2', '#ffc994', 3.8, .95, 22, 64, 0],
  [.60, '#8d7bb4', '#f3bfae', '#ffc09a', 3.4, .9, 26, 74, 0],
  [.67, '#4f4d74', '#a694b4', '#cfc2e0', 1.2, 1.3, 46, 30, 0],
  [.80, '#50368a', '#ff9c8c', '#ffb18e', 2.9, 1.2, 15, 42, .1],
  [.88, '#3a2470', '#e8707c', '#ff9c88', 2.2, 1.1, 14, 42, .3],
  [1, '#0f0726', '#4b2360', '#a99cff', 1.5, .9, 40, 34, 1],
].map(([t, a, b, c, ...r]) => ({ t, a: new Color(a), b: new Color(b), c: new Color(c), r }));
const NOISE = 'float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.54);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}';
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function createRose(canvas, opt) {
  const lite = !!opt.lite, reduced = !!opt.reduced; let dir = opt.dir || 1;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = .9; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(38, 1, .1, 420); scene.fog = new Fog('#f9c4b4', 16, 120);
  /* everything stands in one group, mirrored for right-to-left pages */
  const world = new Group(); scene.add(world);
  const sun = new DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const hemi = new HemisphereLight('#fff', '#d9b3b0', 1); scene.add(hemi);
  const time = { value: 0 }, sky = { uTop: { value: new Color() }, uLow: { value: new Color() }, uSun: { value: new Color() }, uDir: { value: new Vector3(0, 1, 0) }, uNight: { value: 0 }, uTime: time, uFlood: { value: 0 } };
  const mesh = (g, m, cast = true, recv = true, parent = world) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; o.frustumCulled = false; parent.add(o); return o; };

  /* ---- sky, and the same sky upside down where water covers the flat ---- */
  const dome = new Mesh(new SphereGeometry(300, 40, 32), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: sky, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uTop,uLow,uSun,uDir;uniform float uNight,uTime;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float under=step(n.y,0.);n.y=abs(n.y);if(under>.5)n.xz+=(vec2(no(vec2(n.x*40.,n.y*260.-uTime*.5)),no(vec2(n.z*40.,n.y*260.+uTime*.4)))-.5)*.03;float h=n.y;vec3 c=mix(uLow,uTop,pow(smoothstep(-.02,.60,h),.7));float s=max(0.,dot(normalize(n),uDir));
    c+=uSun*(pow(s,6.)*.22+pow(s,50.)*.4)*(1.-uNight*.8);c=mix(c,mix(vec3(1.7,1.4,1.2),vec3(1.1,1.05,1.3),uNight),smoothstep(.9988,.9993,s));
    float cl=no(vec2(n.x/(h+.12)*.8+uTime*.004,n.z/(h+.12)*3.2))*.6+no(vec2(n.x/(h+.12)*2.6,n.z/(h+.12)*8.))*.4;c=mix(c,mix(uLow,uSun,.5)*1.1,smoothstep(.5,.85,cl)*smoothstep(.02,.16,h)*.5*(1.-uNight*.9));
    vec2 g=vec2(atan(n.x,-n.z)*46.,asin(clamp(n.y,-1.,1.))*46.);vec2 id=floor(g);float r=ha(id);vec2 q=fract(g)-.5-(vec2(ha(id+3.),ha(id+7.))-.5)*.6;c+=vec3(.9,.85,1.)*uNight*uNight*step(.86,r)*smoothstep(.10,.0,length(q))*(.5+.5*sin(uTime*(1.+r*2.)+r*90.))*(r-.80)*7.*smoothstep(.02,.25,h);
    c*=1.-under*.14;gl_FragColor=vec4(c,1.);${OUT}}` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  /* ---- the salt flat: many-sided plates with raised white ridges ---- */
  const TS = lite ? 512 : 1024, CELLS = 7, salt = (() => {
    const px = [], F = new Float32Array(TS * TS); for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) px.push([i + .12 + .76 * rnd(i + j * 31, 2), j + .12 + .76 * rnd(i + j * 31, 3), rnd(i + j * 31, 4)]);
    const w = (v) => ((v % CELLS) + CELLS) % CELLS;
    return canvasTex(TS, TS, (c) => {
      const d = c.createImageData(TS, TS);
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        const u = x / TS * CELLS + .10 * Math.sin(y / TS * 6.2832 * 5) + .05 * Math.sin(y / TS * 6.2832 * 13), v = y / TS * CELLS + .10 * Math.sin(x / TS * 6.2832 * 4), ci = Math.floor(u), cj = Math.floor(v); let a = 9, b = 9, id = 0;
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = px[w(ci + i) + w(cj + j) * CELLS], dx = ci + i + p[0] - Math.floor(p[0]) - u, dy = cj + j + p[1] - Math.floor(p[1]) - v, q = Math.sqrt(dx * dx + dy * dy); if (q < a) { b = a; a = q; id = p[2]; } else if (q < b) b = q; }
        const e = b - a, k = Math.exp(-e * 16), g = rnd(x + y * TS), l = 186 + id * 16 + k * 58 + (g - .5) * 16 - Math.exp(-Math.pow((e - .16) * 14, 2)) * 14; d.data.set([l, l * .985, l * .98, 255], (x + y * TS) * 4);
      } c.putImageData(d, 0, 0);
    }, true);
  })(); salt.repeat.set(34, 34);
  const mound = (x, z) => .32 * Math.exp(-(x * x + z * z) / 13) + .015 * Math.sin(x * .9 + z * .6);
  const flatG = new PlaneGeometry(420, 420, 1, 1).rotateX(-Math.PI / 2), nearG = new PlaneGeometry(26, 26, 110, 110).rotateX(-Math.PI / 2); { const p = nearG.attributes.position, uv = nearG.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.max(Math.abs(x), Math.abs(z)); p.setY(i, mound(x, z) * sstep(13, 9, q)); uv.setXY(i, x / 420 + .5, .5 - z / 420); } nearG.computeVertexNormals(); }
  const saltM = new MeshStandardMaterial({ map: salt, bumpMap: salt, bumpScale: 2.6, color: '#f7e9e8', roughness: .92 });
  const flood = (hole) => (s) => {
    s.uniforms.uFlood = sky.uFlood; s.uniforms.uTime = time; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = `varying vec3 vW;uniform float uFlood,uTime;${NOISE}\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      ${hole ? 'if(max(abs(vW.x),abs(vW.z))<12.9)discard;' : ''}
      float wet=uFlood*uFlood*190.-length(vW.xz)+(no(vW.xz*.5)-.5)*5.+(no(vW.xz*2.3)-.5)*1.6-.6;if(uFlood>.002&&wet>0.)discard;diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.55,.66),smoothstep(-3.5,0.,wet)*step(.002,uFlood));
      float far=no(vW.xz*.06);diffuseColor.rgb*=mix(vec3(1.),vec3(.96,.86,.88),far);`);
  };
  const farM = saltM.clone(); farM.onBeforeCompile = flood(true); farM.customProgramCacheKey = () => 'far'; saltM.onBeforeCompile = flood(false); saltM.customProgramCacheKey = () => 'near'; mesh(flatG, farM, false); mesh(nearG, saltM, false);
  const water = mesh(new PlaneGeometry(420, 420).rotateX(-Math.PI / 2), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: sky, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `uniform float uTime,uNight,uFlood;uniform vec3 uTop,uLow,uSun,uDir;varying vec3 w;${NOISE}
    void main(){vec3 v=normalize(cameraPosition-w);float a=no(w.xz*vec2(1.1,3.)+uTime*vec2(.25,.4)),b=no(w.xz*vec2(3.,8.)-uTime*vec2(.3,.5));vec3 n=normalize(vec3((a-.5)*.05,1.,(b-.5)*.07));float g=pow(max(0.,dot(reflect(-uDir,n),v)),160.);
    float line=smoothstep(.70,.95,a*.6+b*.4);float al=.10+line*.10*(1.-uNight*.6);vec3 c=mix(uTop*.55,uLow,.35+.65*line);c+=uSun*g*1.6;gl_FragColor=vec4(c,al+g*.7);${OUT}}` }), false, false); water.position.y = .004; water.renderOrder = 1;

  /* ---- blades ---- */
  function bladeGeo(seg, ring, thick) {
    const p = [], n = [], ix = [], N = (r) => Math.sqrt(Math.max(0, 1 - r * r));
    for (const sd of [1, -1]) {
      const o = p.length / 3; p.push(0, 0, sd * thick); n.push(0, 0, sd);
      for (let j = 1; j <= ring; j++) { const r = Math.pow(j / ring, .72), z = thick * Math.pow(N(r), .8); for (let i = 0; i < seg; i++) { const a = i / seg * 6.28318, c = Math.cos(a), s = Math.sin(a), tilt = r > .97 ? .9 : r * .26; p.push(c * r, s * r, sd * z); const l = Math.hypot(tilt, 1); n.push(c * tilt / l, s * tilt / l, sd / l); } }
      const T = (a, b, c) => (sd > 0 ? ix.push(a, b, c) : ix.push(a, c, b)); for (let i = 0; i < seg; i++) { const q = (i + 1) % seg; T(o, o + 1 + i, o + 1 + q); for (let j = 0; j < ring - 1; j++) { const a = o + 1 + j * seg; T(a + i, a + seg + i, a + seg + q); T(a + i, a + seg + q, a + q); } }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setIndex(ix); return g;
  }
  const bU = { uTime: time, uTown: { value: 0 }, uLet: { value: 0 }, uKey: { value: 0 }, uCrack: { value: 0 }, uHeal: { value: 0 }, uNight: sky.uNight, uSunC: sky.uSun, uSunV: { value: new Vector3() } };
  /* side: 1 = the crystal itself, -1 = its reflection */
  function bladeMat(side) {
    const m = new MeshStandardMaterial({ roughness: .62, color: '#ffffff' }); m.customProgramCacheKey = () => 'blade' + side; m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, bU);
      s.vertexShader = 'attribute vec4 aI;varying vec3 vP;varying vec4 vI;varying float vY;uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        {float an=atan(position.y,position.x),sd=aI.x*6.283;float e=1.+.075*sin(an*3.+sd)+.05*sin(an*5.-sd*2.)+.028*sin(an*11.+sd*3.)+.014*sin(an*23.-sd);transformed.xy*=mix(1.,e,smoothstep(.15,1.,length(position.xy)));vP=transformed;vI=aI;}`)
        .replace('#include <project_vertex>', `#include <project_vertex>
        {vec4 ww=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        ww=instanceMatrix*ww;
        #endif
        vY=(modelMatrix*ww).y;${side < 0 ? 'mvPosition.x+=sin(vY*9.+uTime*1.7)*.018*smoothstep(0.,-1.,vY)+sin(vY*23.-uTime*2.6)*.008;gl_Position=projectionMatrix*mvPosition;' : ''}}`);
      s.fragmentShader = `varying vec3 vP;varying vec4 vI;varying float vY;uniform float uTown,uLet,uKey,uCrack,uHeal,uNight,uTime;uniform vec3 uSunC,uSunV;${NOISE}
      float tri(float x){return abs(fract(x)-.5)*2.;}
      float arch(vec2 q,float w,float h){return q.y<0.?-q.y+max(0.,abs(q.x)-w):(q.y<h?abs(q.x)-w:length(q-vec2(0.,h))-w);}
      float ridge(float x){float f=fract(x);return smoothstep(0.,.70,f)*(1.-smoothstep(.74,1.,f));}
      float relief(vec2 p,float sd){float rr=length(p*vec2(1.,.92)),g=no(p*2.6+sd);return ridge(rr*4.5+g*1.3)*.80+ridge(rr*13.+g*3.+no(p*7.+sd)*.6)*.13+no(p*5.+sd*2.)*.55+no(p*26.+sd)*.12;}
      vec3 bump2(vec3 N,vec3 P,vec2 dh,float k,float fd){vec3 sx=dFdx(P),sy=dFdy(P),R1=cross(sy,N),R2=cross(N,sx);float det=dot(sx,R1)*fd;vec3 g=sign(det)*(dh.x*R1+dh.y*R2);return normalize(abs(det)*N-k*g);}
      vec3 bump(vec3 N,vec3 P,float h,float k,float fd){vec3 sx=dFdx(P),sy=dFdy(P),R1=cross(sy,N),R2=cross(N,sx);float det=dot(sx,R1)*fd;vec3 g=sign(det)*(dFdx(h)*R1+dFdy(h)*R2);return normalize(abs(det)*N-k*g);}
      ` + s.fragmentShader.replace('#include <map_fragment>', `
      if(vY*${side.toFixed(1)}<-.01)discard;
      float r=length(vP.xy),sd=vI.x*37.;float gr=no(vP.xy*3.+sd),fine=no(vP.xy*22.+sd),grain=no(vP.xy*95.+sd);float ring=relief(vP.xy,sd);vec2 dR=vec2(relief(vP.xy+dFdx(vP.xy),sd)-ring,relief(vP.xy+dFdy(vP.xy),sd)-ring);float flatK=1.;
      vec3 col=mix(vec3(.70,.40,.33),vec3(.93,.66,.55),smoothstep(.1,.95,r+gr*.25-.12));col=mix(col,vec3(.97,.82,.74),smoothstep(.80,1.04,r)*.75);col*=.90+.10*ring+.05*fine+.05*(grain-.5);col=mix(col,col*vec3(.92,.86,1.02),vI.x*.6);
      float hgt=0.;vec3 glow=vec3(0.);float feat=step(.5,vI.w);
      float on=feat>.5?uKey:smoothstep(vI.z-.03,vI.z+.03,uLet*1.06-.03);
      if(vI.y>-.5&&vP.z>0.&&uTown>.001){
        vec2 q=vP.xy-vec2(0.,-.20);float shop=step(.5,vI.y);float up=uTown*1.3;
        float d=shop>.5?max(max(-q.y,q.y-.30),abs(q.x)-.34):arch(q,.135,.26);float w1=arch(vP.xy-vec2(-.42,.06),.06,.13),w2=arch(vP.xy-vec2(.42,.06),.06,.13);if(shop<.5)d=min(d,min(w1,w2));else{w1=arch(vP.xy-vec2(-.3,.40),.05,.09);w2=arch(vP.xy-vec2(.3,.40),.05,.09);d=min(d,min(w1,w2));}
        float show=step(vP.y+.25,up);float fr=(1.-smoothstep(.022,.030,d))*show,op=(1.-smoothstep(-.004,.003,d))*show;
        vec3 inside=vec3(.17,.075,.12)*(.7+.6*smoothstep(0.,-.1,d));float bar=smoothstep(.006,.011,abs(q.x))*smoothstep(.006,.011,abs(q.y-.17));if(shop<.5)inside*=mix(.55,1.,bar);
        col=mix(col,vec3(.99,.90,.84),fr);col=mix(col,inside,op);hgt=mix(hgt,1.2,fr);hgt=mix(hgt,-1.2,op);flatK=1.-max(fr,op);
        glow+=op*on*mix(vec3(1.5,.62,.20),vec3(2.0,1.30,.62),smoothstep(.35,-.05,q.y))*(shop>.5?1.:mix(.35,1.,bar))*mix(.95,1.5,uNight);
        glow+=on*vec3(1.,.42,.18)*exp(-max(d,0.)*9.)*(1.-op)*show*mix(.10,.42,uNight);
        if(shop>.5){float aw=step(abs(q.x),.40)*step(.27,q.y)*step(q.y,.37+.02*sin(q.x*50.))*show;col=mix(col,mix(vec3(.30,.10,.26),vec3(.99,.92,.88),step(.5,fract(q.x*8.))),aw);glow*=1.-aw;}
      }
      if(feat>.5&&uCrack>.001&&vP.z>0.){
        float y=vP.y,c0=.27+.34*(no(vec2(y*2.1,3.7))-.5)+.13*(no(vec2(y*7.,9.1))-.5)+.030*(no(vec2(y*24.,1.3))-.5)+y*.10,tip=.98-1.5*uCrack,wd=.013*smoothstep(tip,tip+.8,y)+.0035*step(tip,y);float a=abs(vP.x-c0)-wd;if(y<tip)a=1.;
        float c1=.30+(.28-y)*.95+.16*(no(vec2(y*9.,5.))-.5),b=abs(vP.x-c1)-.010*smoothstep(-.12,.28,y);if(y>.28||y<mix(.28,-.12,smoothstep(.45,1.,uCrack)))b=1.;a=min(a,b);
        float seal=1.-smoothstep(-.02,.02,y-mix(-.62,1.15,uHeal));float line=1.-smoothstep(0.,.006,a),lip=1.-smoothstep(0.,.03,a);
        col=mix(col,vec3(.10,.03,.08),line*(1.-seal));col=mix(col,col*.72,(lip-line)*(1.-seal));hgt=mix(hgt,-2.,line*(1.-seal));
        col=mix(col,vec3(1.,.90,.86),lip*seal);hgt=mix(hgt,1.4,lip*seal);glow+=vec3(1.,.55,.42)*exp(-abs(y-mix(-.62,1.15,uHeal))*16.)*lip*step(.01,uHeal)*step(uHeal,.99)*2.2;
      }
      diffuseColor.rgb*=col${side < 0 ? '*vec3(.80,.72,.88)' : ''};`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bump2(normal,-vViewPosition,dR*flatK,mix(.038,.017,min(1.,uTown*2.)),faceDirection);normal=bump(normal,-vViewPosition,hgt,.020,faceDirection);')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {vec3 V=normalize(vViewPosition);float bk=pow(max(0.,dot(-V,uSunV)*.5+.5),3.);float thin=smoothstep(.45,1.,r);totalEmissiveRadiance+=glow+uSunC*vec3(1.,.50,.36)*bk*(.10+.55*thin)*(1.-uNight*.7);
      float sp=ha(floor(vP.xy*62.)+sd);totalEmissiveRadiance+=uSunC*step(.986,sp)*smoothstep(.42,.12,length(fract(vP.xy*62.)-.5))*smoothstep(.93,1.,sin(sp*900.+dot(V,vec3(31.,47.,13.)))*.5+.5)*1.1;}`);
    }; return m;
  }
  const bladeM = bladeMat(1), mirrorM = bladeMat(-1);
  const UP = new Vector3(0, 1, 0), X = new Vector3(), Y = new Vector3(), Z = new Vector3(), M = new Matrix4(), Q = new Quaternion(), S = new Vector3(), P = new Vector3();
  /* a blade stands at p, faces n, and its own "up" stays up, so doors stand straight */
  const face = (n, roll = 0) => { Z.copy(n).normalize(); X.crossVectors(UP, Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); return new Quaternion().setFromRotationMatrix(M).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), roll)); };
  const big = [], small = []; let id = 0;
  const petal = (a, r, y, sz, lean, twist, door, ord) => { const n = new Vector3(Math.sin(a + twist), lean, Math.cos(a + twist)); big.push({ p: new Vector3(Math.sin(a) * r, y, Math.cos(a) * r), q: face(n, (rnd(id, 5) - .5) * .16), s: [sz * (1 + rnd(id, 6) * .22), sz, sz * 1.15], a, door, ord, i: id++ }); };
  /* the home the page follows */
  petal(Math.atan2(FEATURE.x, FEATURE.z), Math.hypot(FEATURE.x, FEATURE.z), FEATURE.y, .80, .08, -.10, 0, .40); big[0].feature = true;
  [[26, 2.85, .50, .70, .02, .66, .50], [24, 2.55, 1.18, .72, .10, .54, .10], [20, 2.10, 1.86, .72, .20, .42, .06], [15, 1.52, 2.50, .70, .36, .28, 0], [9, .82, 3.05, .66, .55, .10, 0]].forEach(([n, r, y, sz, lean, ord, shops], k) => { for (let i = 0; i < n; i++) {
    const a = ((i + (k % 2) * .5 + (rnd(i, k + 11) - .5) * .45) / n) * 6.2832 - Math.PI, rr = r * (.94 + rnd(i, k + 21) * .13), yy = y * (.92 + rnd(i, k + 31) * .18); if (Math.hypot(Math.sin(a) * rr - FEATURE.x, yy - FEATURE.y) < .74 && Math.cos(a) > 0 && k < 3) continue;
    petal(a, rr, yy, sz * (.86 + rnd(i, k + 41) * .34), lean + (rnd(i, k + 51) - .4) * .2, (rnd(i, k + 61) - .5) * .85, rnd(i, k + 71) < shops ? 1 : 0, ord + rnd(i, k + 81) * .18); } });
  /* blades set edge-on between them: the spiky outline of a real desert rose */
  for (let i = 0; i < 44; i++) { const a = (i + rnd(i, 7) * .6) / 44 * 6.2832 - Math.PI, t = i % 4, r = [2.72, 2.2, 1.45, .45][t], y = [.55, 1.45, 2.35, 3.25][t] + rnd(i, 8) * .3; if (Math.hypot(Math.sin(a) * r - FEATURE.x, y - FEATURE.y) < .95 && Math.cos(a) > 0) continue; const n = new Vector3(Math.cos(a), (rnd(i, 9) - .5) * .9, -Math.sin(a)); big.push({ p: new Vector3(Math.sin(a) * r, y, Math.cos(a) * r), q: face(n, 0), s: [.84 + rnd(i, 10) * .24, .74, .8], a, door: -1, ord: [.6, .46, .3, .02][t] + rnd(i, 12) * .2, i: id++ }); }
  for (let i = 0; i < (lite ? 150 : 300); i++) { const a = rnd(i, 13) * 6.2832 - Math.PI, u = Math.pow(rnd(i, 14), 1.7), r = mix(3.45, .8, u) + (rnd(i, 15) - .5) * .5, y = mix(.12, 3.2, u) + (rnd(i, 16) - .3) * .25; if (Math.abs(a - .18) < .4 && r > 1.9 && y > .5) continue; const n = new Vector3(rnd(i, 17) - .5, rnd(i, 18) - .4, rnd(i, 19) - .5), sz = .14 + Math.pow(rnd(i, 20), 2) * .34; small.push({ p: new Vector3(Math.sin(a) * r, y, Math.cos(a) * r), q: face(n), s: [sz * 1.2, sz, sz * 1.4], a, door: -1, ord: .35 + rnd(i, 22) * .6, i: i + 500 }); }
  const ZONE = Math.PI * 2 / 5; [...big, ...small].forEach((b) => { b.c = clamp(Math.round(b.a / ZONE) + 2, 0, 4); if (b.feature) b.c = 2; });
  const cen = BLOCKS.map((_, c) => { const l = big.filter((b) => b.c === c), v = new Vector3(); l.forEach((b) => v.add(b.p)); v.multiplyScalar(1 / l.length); v.y = 0; return v; }), turn = BLOCKS.map((_, c) => new Quaternion());
  const kit = (list, geo, mat, cast) => { const g = geo.clone(), at = new Float32Array(list.length * 4); list.forEach((b, i) => at.set([rnd(b.i, 91), b.door, b.feature ? 9 : .02 + rnd(b.i, 92) * .96, b.feature ? 1 : 0], i * 4)); g.setAttribute('aI', new InstancedBufferAttribute(at, 4)); const m = new InstancedMesh(g, mat, list.length); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; world.add(m); return m; };
  const hiG = bladeGeo(lite ? 36 : 60, lite ? 4 : 6, .11), loG = bladeGeo(16, 3, .13), rose = [[big, kit(big, hiG, bladeM, true)], [small, kit(small, loG, bladeM, !lite)]], glassy = [[big, kit(big, hiG, mirrorM, false)], [small, kit(small, loG, mirrorM, false)]]; glassy.forEach(([, m]) => { m.scale.y = -1; m.receiveShadow = false; });
  let laid = '';
  function lay(grow, split, cost, mirror) {
    const key = [grow, split, cost, mirror].map((v) => (+v).toFixed(4)).join(); if (key === laid) return; laid = key; const e = ease(split);
    BLOCKS.forEach((_, c) => turn[c].setFromAxisAngle(UP, -(c - 2) * ZONE * e));
    for (const [set, below] of mirror ? [[rose, 0], [glassy, 1]] : [[rose, 0]]) for (const [list, m] of set) { list.forEach((b, i) => {
      const g = clamp((grow * 1.28 - b.ord) / .28), k = g ? Math.max(.0001, back(g)) : .0001, B = BLOCKS[b.c], h = mix(1, B.h, e), hy = h * (below ? mix(1, B.cost, ease(cost)) : 1), f = .35 + .65 * k, rise = mix(.10, 1, ease(clamp(grow * 1.15))), wide = mix(.42, 1, ease(clamp(grow * 1.1)));
      P.copy(b.p).multiplyScalar(f); P.x *= wide; P.z *= wide; P.y = P.y * rise + (1 - rise) * .06; P.x -= cen[b.c].x * e; P.z -= cen[b.c].z * e; P.applyQuaternion(turn[b.c]); P.x += (b.c - 2) * gap() * e; P.y *= hy; Q.copy(turn[b.c]).multiply(b.q); S.set(b.s[0] * k * mix(1, .94, e), b.s[1] * k * (below ? mix(1, .5 + .5 * B.cost, ease(cost)) : 1), b.s[2] * k); M.compose(P, Q, S); m.setMatrixAt(i, M);
    }); m.instanceMatrix.needsUpdate = true; }
  }
  /* small roses scattered over the flat */
  { const far = []; for (let k = 0; k < (lite ? 18 : 34); k++) { const a = rnd(k, 101) * 6.2832, r = 9 + Math.pow(rnd(k, 102), 1.4) * 46, cx = Math.sin(a) * r, cz = Math.cos(a) * r; if (cz > 3 && Math.abs(cx) < 8 + cz * .3) continue; const z = .25 + rnd(k, 103) * .6; for (let i = 0; i < 8; i++) far.push({ p: new Vector3(cx + (rnd(i, k) - .5) * z, .3 * z * rnd(i, k + 1), cz + (rnd(i, k + 2) - .5) * z), n: new Vector3(rnd(i, k + 3) - .5, rnd(i, k + 4) * .5, rnd(i, k + 5) - .5), z: z * (.5 + rnd(i, k + 6) * .5), door: -1, i: k * 9 + i }); }
    const m = kit(far, loG, bladeM, false), m2 = kit(far, loG, mirrorM, false); m2.scale.y = -1; m2.receiveShadow = false; far.forEach((b, i) => { M.compose(b.p, face(b.n), S.set(b.z, b.z, b.z)); m.setMatrixAt(i, M); m2.setMatrixAt(i, M); }); glassy.far = m2; }

  /* ---- people: the crystal turns out to be a building ---- */
  const folk = [[-2.9, 3.4, 0], [-2.65, 3.55, 1], [.25, 4.05, 1], [2.35, 3.6, 0], [2.57, 3.45, 1], [2.25, 3.35, 2], [3.9, 2.4, 0], [-4.2, 2.2, 1], [-.7, 4.2, 0], [4.4, 3.3, 1]], robe = new LatheGeometry([[0, 0], [.055, 0], [.05, .02], [.036, .1], [.034, .145], [.012, .16], [.018, .168], [.024, .185], [.018, .205], [0, .212]].map((a) => new Vector2(...a)), 14);
  const people = new InstancedMesh(robe, new MeshStandardMaterial({ roughness: .9 }), folk.length); people.castShadow = true; people.frustumCulled = false; folk.forEach((f, i) => people.setColorAt(i, new Color(['#ffffff', '#2c1030', '#8d3a4a'][f[2]]))); world.add(people);

  /* ---- twelve cheques ---- */
  const chamfer = (w, h, c) => { const s = new Shape(); s.moveTo(-w + c, -h); s.lineTo(w, -h); s.lineTo(w, h - c); s.lineTo(w - c, h); s.lineTo(-w, h); s.lineTo(-w, -h + c); s.closePath(); return s; };
  const FW = .36, FH = .185, flakeG = new ExtrudeGeometry(chamfer(FW, FH, .05), { depth: .016, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 }), printG = new ShapeGeometry(chamfer(FW, FH, .05)); { const p = printG.attributes.position, u = printG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / FW / 2 + .5, p.getY(i) / FH / 2 + .5); }
  const PALE = new Color('#f9ded6'), GOLD = new Color('#ffb43d'), RED = new Color('#d61f4a'), door = new Vector3(FEATURE.x + .02, FEATURE.y - .08, FEATURE.z + .16);
  const flakes = Array.from({ length: 12 }, (_, i) => { const cv = document.createElement('canvas'); cv.width = 384; cv.height = 192; const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 8; const m = new MeshStandardMaterial({ color: PALE, roughness: .45, emissive: '#ff9d7c', emissiveIntensity: .18 }), g = new Group(), b = mesh(flakeG, m, true, false, g), q = mesh(printG, new MeshStandardMaterial({ map: t, transparent: true, roughness: .6 }), false, false, g); q.position.z = .0235; world.add(g); return { g, m, cv, t, i }; });
  let count = 12, words = { months: 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec'.split(','), returned: 'RETURNED' }, printed = '';
  function print() {
    const k = count + words.months[0] + dir; if (k === printed) return; printed = k;
    flakes.forEach((f) => { if (f.i >= count) return; const c = f.cv.getContext('2d'); c.clearRect(0, 0, 384, 192); c.fillStyle = '#3a1236'; c.font = '700 76px Handjet, "Readex Pro", sans-serif'; const ar = dir < 0; c.textAlign = ar ? 'right' : 'left'; c.direction = ar ? 'rtl' : 'ltr'; c.fillText(`${ar ? '١' : 1} ${words.months[f.i * (12 / count)]}`, ar ? 356 : 28, 84); c.fillRect(ar ? 156 : 28, 112, 200, 5); c.fillRect(ar ? 226 : 28, 138, 130, 5); c.strokeStyle = '#4a3fd0'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); const sx = ar ? 40 : 262; c.moveTo(sx, 150); for (let j = 1; j < 9; j++) c.lineTo(sx + j * 10, 150 - (j % 2 ? 26 + rnd(j, f.i) * 14 : 0)); c.stroke(); f.t.repeat.x = dir; f.t.offset.x = ar ? 1 : 0; f.t.needsUpdate = true; });
  }
  const A = new Vector3(), B = new Vector3();
  function cheques(s) {
    const cols = portrait ? (count === 12 ? 3 : count === 4 ? 2 : 1) : Math.min(4, count), rows = Math.ceil(count / cols), fit = portrait ? clamp(cam.aspect / .72, .6, 1) : 1, big1 = (count === 12 ? 1 : count === 4 ? (portrait ? 1.3 : 1.06) : 1.7) * fit, bad = Math.floor(count * .34), w = .84 * big1, h = .50 * big1;
    flakes.forEach((f) => {
      const i = f.i, live = i < count && s.out > .001; f.g.visible = live; if (!live) return; const out = ease(clamp(s.out * 1.6 - (i / count) * .6)), c = i % cols, r = i / cols | 0; A.set(SHEET.x + (c - (cols - 1) / 2) * w, SHEET.y - (portrait ? .22 : 0) - (r - (rows - 1) / 2) * h, SHEET.z + Math.abs(c - (cols - 1) / 2) * .05);
      let go; if (i === bad) go = clamp((s.chq - .32) / .14) * (1 - ease(s.ret)); else if (i < bad) go = clamp((s.chq * bad / .30 - i)); else go = clamp((s.chq - .55) / .45 * (count - bad - 1) * 1.02 - (i - bad - 1)); const e = ease(clamp(go)), hit = i === bad ? s.ret : 0;
      const away = 1 - out * (1 - e); B.copy(door); P.copy(A).lerp(B, away); P.y += Math.sin(away * Math.PI) * .35; P.z += Math.sin(away * Math.PI) * .28; const float = reduced ? 0 : Math.sin(time.value * 1.1 + i) * .012; f.g.position.set(P.x, P.y + float, P.z); f.g.rotation.set(away * -.5, (rnd(i, 3) - .5) * .14 + Math.sin(away * Math.PI) * 1.4, (rnd(i, 4) - .5) * .05 - hit * .20 * dir * dir); f.g.scale.setScalar(Math.max(.0001, big1 * mix(1, .12, Math.pow(away, 3)) * (away > .995 ? .0001 : 1)));
      f.m.color.copy(PALE).lerp(GOLD, sstep(.02, .35, i === bad ? (hit ? 0 : go) : go)).lerp(RED, sstep(.1, .7, hit)); f.m.emissive.copy(f.m.color); f.m.emissiveIntensity = .20 + .35 * Math.sin(clamp(go) * Math.PI) + hit * .1;
    });
  }

  /* ---- the deposit: water sealed in a clear crystal ---- */
  const HEX = 'float hp(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(-d.y,d.x));}float edge(vec2 p,vec2 s){vec2 a=vec2(0.,-1.)*s,b=vec2(.82,-.72)*s,c=vec2(1.,.56)*s,d=vec2(.18,1.)*s,e=vec2(-.80,.70)*s,f=vec2(-1.,-.60)*s;return min(min(min(hp(p,a,b),hp(p,b,c)),min(hp(p,c,d),hp(p,d,e))),min(hp(p,e,f),hp(p,f,a)));}';
  const hex = (w, h, t) => { const s = new Shape(); s.moveTo(0, -h); s.lineTo(w * .82, -h * .72); s.lineTo(w, h * .56); s.lineTo(w * .18, h); s.lineTo(-w * .80, h * .70); s.lineTo(-w, -h * .60); s.closePath(); return new ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: .07, bevelSize: .07, bevelSegments: 2 }); };
  const vault = new Group(); world.add(vault); const vU = { ...sky, uFill: { value: 0 } }, vV = 'varying vec3 p,w,n;void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}';
  const inner = mesh(hex(.36, .74, .10), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: vU, vertexShader: vV, fragmentShader: `uniform float uFill,uTime,uNight;uniform vec3 uSun,uLow;varying vec3 p,w,n;${NOISE}
    void main(){float lv=mix(-.86,.74,uFill)+sin(p.x*7.+uTime*1.6)*.018+sin(p.x*13.-uTime*2.3+p.z*6.)*.008;float a=smoothstep(.004,-.004,p.y-lv);float t=no(p.xy*vec2(5.,3.)+vec2(uTime*.18,-uTime*.12)),k=pow(1.-abs(t-.5)*2.,5.);
    vec3 c=mix(vec3(.02,.02,.26),vec3(.10,.12,.80),smoothstep(-.8,.7,p.y))+k*vec3(.12,.18,.40);float sf=smoothstep(.05,0.,abs(p.y-lv+.012));c+=sf*vec3(.7,.75,1.);vec2 g=fract(p.xy*vec2(6.,4.)-vec2(0.,uTime*.22))-.5;float bb=smoothstep(.09,.05,length(g*vec2(.67,1.)))*step(.78,ha(floor(p.xy*vec2(6.,4.)-vec2(0.,uTime*.22))));c+=bb*.35;
    gl_FragColor=vec4(c,a*.93+(1.-a)*.05);${OUT}}` }), false, false, vault); inner.position.z = .06; inner.renderOrder = 4;
  const shell = mesh(hex(.5, .92, .22), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: vU, vertexShader: vV, fragmentShader: `uniform float uTime,uNight;uniform vec3 uTop,uLow,uSun,uDir;varying vec3 p,w,n;${NOISE}${HEX}
    void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n+vec3(no(p.xy*vec2(2.,9.))-.5,no(p.xy*7.)-.5,0.)*.16);float f=pow(1.-abs(dot(N,v)),2.2);vec3 rf=reflect(-v,N);vec3 c=mix(uLow,uTop,smoothstep(-.1,.8,rf.y))*1.05;c+=uSun*pow(max(0.,dot(rf,uDir)),40.)*1.4;float veil=smoothstep(.5,.9,no(p.xy*vec2(3.,14.)+3.))*.16;float e=edge(p.xy,vec2(.5,.92));float rim=smoothstep(.055,.0,abs(e-.015))*.75+smoothstep(.014,.0,abs(e-.13))*.55+smoothstep(.13,.0,e)*.30;float low=smoothstep(-.35,-.95,p.y)*.55;gl_FragColor=vec4(mix(c,vec3(1.,.95,.93),clamp(veil+rim*.6,0.,1.)),clamp(.10+f*.75+veil+rim+low,0.,.96));${OUT}}` }), false, false, vault); shell.renderOrder = 5; vault.position.set(GLASS.x, GLASS.y, GLASS.z); vault.rotation.set(-.04, .22, -.10);
  const foot = new InstancedMesh(loG.clone(), bladeM, 11); foot.geometry.setAttribute('aI', new InstancedBufferAttribute(new Float32Array(Array.from({ length: 11 }, (_, i) => [rnd(i, 95), -1, 9, 0]).flat()), 4)); foot.castShadow = foot.receiveShadow = true; foot.frustumCulled = false; world.add(foot);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; M.compose(P.set(GLASS.x + Math.sin(a) * .42, -.02, GLASS.z + .1 + Math.cos(a) * .34), face(new Vector3(Math.sin(a), .5, Math.cos(a))), S.setScalar(.26 + rnd(i, 96) * .16)); foot.setMatrixAt(i, M); }

  /* ---- rain ---- */
  const RN = lite ? 500 : 1100, rp = new Float32Array(RN * 6), rk = new Float32Array(RN * 2); for (let i = 0; i < RN; i++) { const x = (rnd(i, 1) - .5) * 26, y = rnd(i, 2) * 12, z = 13 - rnd(i, 3) * 22; rp.set([x, y, z, x, y, z], i * 6); rk.set([0, 1], i * 2); } const rg = new BufferGeometry(); rg.setAttribute('position', new BufferAttribute(rp, 3)); rg.setAttribute('k', new BufferAttribute(rk, 1)); const rU = { uTime: time, uA: { value: 0 } };
  const rain = new LineSegments(rg, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rU, vertexShader: 'attribute float k;uniform float uTime;varying float a;void main(){vec3 q=position;q.y=mod(q.y-uTime*(13.+fract(q.x*7.)*4.),12.)+k*.42;a=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}', fragmentShader: 'uniform float uA;varying float a;void main(){gl_FragColor=vec4(.93,.90,1.,uA*(.10+.35*(1.-a)));}' })); rain.frustumCulled = false; rain.renderOrder = 8; world.add(rain);

  /* ---- the visitor's name, grown in crystals ---- */
  const NMAX = 1900, nameM = new MeshStandardMaterial({ roughness: .5, color: '#ffd9cc', emissive: '#ff8f78', emissiveIntensity: .55 }), nameG = bladeGeo(8, 2, .3), nameA = new InstancedMesh(nameG, nameM, NMAX), nameB = new InstancedMesh(nameG, nameM.clone(), NMAX), nameGr = new Group(); nameB.material.emissiveIntensity = .30; nameB.material.color.set('#c9a0c0'); nameA.frustumCulled = nameB.frustumCulled = false; nameB.scale.y = -1; nameGr.add(nameA, nameB); nameGr.position.set(0, 0, NAME_Z); world.add(nameGr);
  let cells = [], nameW = 8, named = ''; const nc = document.createElement('canvas'), nx = nc.getContext('2d', { willReadFrequently: true });
  function writeName(s) {
    const t = (s || 'your-company').slice(0, 30), f = 60, st = t.length > 18 ? 4 : 3; nc.width = 1600; nc.height = 88; nx.fillStyle = '#000'; nx.fillRect(0, 0, 1600, 88); nx.fillStyle = '#fff'; nx.font = `700 ${f}px Handjet, "Readex Pro", sans-serif`; nx.textAlign = 'center'; nx.textBaseline = 'alphabetic'; nx.fillText(t, 800, 62); const w = Math.min(1600, nx.measureText(t).width), d = nx.getImageData(0, 0, 1600, 88).data; cells = []; nameW = w / f * 1.5;
    for (let y = 0; y < 88; y += st) for (let x = 800 - w / 2 - 3 | 0; x < 800 + w / 2 + 3; x += st) { let v = 0; for (let j = 0; j < st; j++) for (let i = 0; i < st; i++) v += d[((y + j) * 1600 + x + i) * 4] || 0; if (v / st / st > 110 && cells.length < NMAX) cells.push([(x + st / 2 - 800) / f * 1.5, (79 - y) / f * 1.5, st / f * 1.5, (x - 800 + w / 2) / w]); } named = '';
  }
  function growName(fill) {
    const fit = portrait ? clamp(8.3 * cam.aspect / nameW, .16, 1.1) : clamp(7.8 / nameW, .36, 1.2); nameGr.scale.set(fit, fit, 1); const k = fill.toFixed(3) + '|' + cells.length + nameW + dir; if (k === named) return; named = k; nameA.count = nameB.count = Math.max(1, cells.length);
    cells.forEach(([x, y, z, u], i) => { const uu = u, g = clamp((fill * 1.25 - uu - y * .05) / .12), e = g ? back(g) : 0; M.compose(P.set(x * dir, y, (rnd(i, 2) - .5) * .08), face(new Vector3((rnd(i, 3) - .5) * 1.1, (rnd(i, 4) - .35) * .9, 1), rnd(i, 5) * 3), S.setScalar(Math.max(.0001, z * e * (.50 + rnd(i, 6) * .22)))); nameA.setMatrixAt(i, M); nameB.setMatrixAt(i, M); }); nameA.instanceMatrix.needsUpdate = nameB.instanceMatrix.needsUpdate = true;
  }

  /* ---- track ---- */
  const gap = () => (portrait ? 3.3 : GAP);
  let keys = [], curves = {}, scroll = 0, goal = 0, portrait = false, quality = 1, now = null, shw = 0;
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6) * quality); renderer.setSize(w, h, false); cam.aspect = w / h; return [w, h]; }
  function layout(resolve) {
    const [w, h] = size(); portrait = w / h < .8; named = ''; let prev = {};
    keys = TRACK.map((k) => ({ ...k, ...(portrait && k.tall ? k.tall : {}), y: resolve(k.at[0], k.at[1]) })).map((k) => (portrait && k.at[0] === 'books' && k.pz ? { ...k, pz: k.pz * clamp(.64 / (w / h), .9, 1.4) } : k)).filter((k) => k.y != null);
    keys.forEach((k) => { for (const ch in CHANNELS) if (k[ch] == null) k[ch] = prev[ch] ?? CHANNELS[ch]; prev = k; }); const xs = keys.map((k) => k.y); for (const ch in CHANNELS) curves[ch] = track(xs, keys.map((k) => k[ch]));
  }
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = new Vector3(), white = new Color('#ffffff'), SALTN = new Color('#6a5aa0');
  function pose(s) {
    const W0 = canvas.clientWidth || innerWidth, H0 = canvas.clientHeight || innerHeight; world.scale.x = dir;
    cam.position.set(s.px * dir + mouse.x * s.sway, s.py - mouse.y * s.sway * .3, s.pz); look.set(s.lx * dir + mouse.x * s.sway * .2, s.ly, s.lz); cam.lookAt(look);
    const sq = portrait ? 1 : Math.max(1, 1.62 / cam.aspect); cam.fov = sq > 1 ? Math.atan(Math.tan(s.fov * Math.PI / 360) * sq) * 360 / Math.PI : s.fov; cam.setViewOffset(W0, H0, -s.sh * W0 * dir, -s.sv * H0, W0, H0); cam.updateMatrixWorld();
    let i = 0; while (i < SKY.length - 2 && s.tod > SKY[i + 1].t) i++; const a = SKY[i], b = SKY[i + 1], t = clamp((s.tod - a.t) / (b.t - a.t)), r = a.r.map((v, k) => mix(v, b.r[k], t)), night = r[4];
    sky.uTop.value.copy(a.a).lerp(b.a, t); sky.uLow.value.copy(a.b).lerp(b.b, t); sky.uSun.value.copy(a.c).lerp(b.c, t); sky.uNight.value = night; sky.uFlood.value = s.flood; water.visible = s.flood > .35;
    const el = r[2] * Math.PI / 180, az = r[3] * Math.PI / 180, dirV = sky.uDir.value.set(Math.sin(az) * Math.cos(el) * dir, Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
    sun.position.copy(look).addScaledVector(dirV, 40); sun.target.position.copy(look); sun.target.updateMatrixWorld(); sun.color.copy(sky.uSun.value); sun.intensity = r[0]; bU.uSunV.value.copy(dirV).transformDirection(cam.matrixWorldInverse);
    if (Math.abs(shw - s.shw) > .3) { shw = s.shw; const c = sun.shadow.camera; c.left = c.bottom = -shw; c.right = c.top = shw; c.near = 1; c.far = 90; c.updateProjectionMatrix(); }
    hemi.intensity = r[1] * 1.08; hemi.color.copy(sky.uTop.value).lerp(sky.uLow.value, .5).lerp(white, .3); hemi.groundColor.copy(sky.uLow.value).multiplyScalar(.75); saltM.color.set('#f7e9e8').lerp(SALTN, night); farM.color.copy(saltM.color); scene.fog.color.copy(sky.uLow.value);
    bU.uTown.value = s.town; bU.uLet.value = s.let; bU.uKey.value = Math.max(s.key, s.split); bU.uCrack.value = s.crack * (1 - s.split); bU.uHeal.value = s.heal;
    const mirror = s.flood > .02; glassy.forEach(([, m]) => { m.visible = mirror; }); glassy.far.visible = mirror; lay(s.grow, s.split, s.cost, mirror);
    const ps = s.town * (1 - sstep(.0, .25, s.split)) * (1 - s.flood); people.visible = ps > .01; if (people.visible) { folk.forEach(([x, z, k], j) => { const q = reduced ? 0 : Math.sin(time.value * .12 + j) * .25; M.compose(P.set(x + q, mound(x, z), z), Q.identity(), S.setScalar(ease(clamp(s.town * 1.6 - .5)) * (k === 2 ? .62 : 1) * (1 - sstep(.0, .25, s.split)) + .0001)); people.setMatrixAt(j, M); }); people.instanceMatrix.needsUpdate = true; }
    print(); cheques(s); vault.visible = foot.visible = s.glass > .01; vault.scale.setScalar(Math.max(.001, back(clamp(s.glass)))); vU.uFill.value = s.dep; foot.position.y = (clamp(s.glass) - 1) * .8;
    rU.uA.value = reduced ? 0 : sstep(.05, .25, s.flood) * (1 - sstep(.7, .98, s.flood)); rain.visible = rU.uA.value > .01;
    const nm = s.tod > .9; nameGr.visible = nm; if (nm) growName(s.fill);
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
  writeName('');
  return {
    layout, start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }, seek(y, jump) { goal = y; if (jump) scroll = y; }, active(v) { on = v; }, still(y) { scroll = goal = y; render(y, 0); render(y, 0); },
    async warm() { [water, rain, vault, foot, nameGr, people, glassy.far, ...glassy.map((g) => g[1]), ...flakes.map((f) => f.g)].forEach((o) => { o.visible = true; }); await renderer.compileAsync(scene, cam); }, setDir(d) { dir = d; named = printed = ''; }, writeName, setCount(n) { count = n; }, setWords(w) { words = w; printed = ''; },
    /* where building k stands on screen: its foot (side 0), or the end of its reflection (side 1) */
    blockAt(k, side) { const v = new Vector3((k - 2) * gap() * dir, side ? -3.6 * BLOCKS[k].h * BLOCKS[k].cost : 3.7 * BLOCKS[k].h, 0).project(cam); return { x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight }; },
    get state() { return now; }, get pos() { return scroll; }, get keys() { return keys; }, get portrait() { return portrait; }, get dpr() { return renderer.getPixelRatio(); }, info: renderer.info,
  };
}
