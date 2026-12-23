/* The Inland Sea in the south of Qatar, on a cold bright morning: pale sand, tidal channels, a client's camp, and the ridge where the falconer stands. */
import {
  Group, Mesh, InstancedMesh, Object3D, Vector2, Vector3, Color, BufferGeometry, BufferAttribute, PlaneGeometry, SphereGeometry, CylinderGeometry, BoxGeometry, LatheGeometry, TorusGeometry, ConeGeometry,
  MeshStandardMaterial, ShaderMaterial, DoubleSide, BackSide, WebGLRenderTarget, HalfFloatType, LinearFilter, ClampToEdgeWrapping, RGBAFormat, Scene, OrthographicCamera, CatmullRomCurve3, TubeGeometry, Shape, ExtrudeGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NOISE } from './falcon-bird.js';
const V = (x, y, z) => new Vector3(x, y, z), rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const RIDGE = 12, CAMP = [-46, 3, -340], SPAN = 1900, MID = [0, -330];
/* the camp's places: tents, and the tracks between them. x, z from the big tent */
export const PLACES = { contacts: [15, 9], deals: [-17, 6], projects: [14, -14], invoices: [-15, -13] };

export function createLand(renderer, world, U, lite) {
  const mesh = (g, m, p = world, cast = true) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
  const std = (o) => new MeshStandardMaterial({ roughness: .9, side: DoubleSide, ...o });

  /* ---- height of the land, worked out once and kept in a texture ---- */
  const S = lite ? 1024 : 2048, rt = (n) => new WebGLRenderTarget(n, n, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, depthBuffer: false });
  const H = `${NOISE}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;w*=.5;}return a;}
    float land(vec2 p){vec2 w=vec2(fb(p*.0052+3.),fb(p*.0052+41.))-.5;vec2 q=p+w*150.;float n=fb(q*.0048+9.);
      float r=abs(fb(q*.0078+20.)-.5);float r2=abs(fb(q*.021+60.)-.5);float ch=smoothstep(0.,.085,r),c2=smoothstep(0.,.07,r2);
      float h=(n-.43)*30.;h=h*.55+2.6;h=mix(-7.5,h,ch);h-=(1.-c2)*2.6*smoothstep(-3.,2.,h)*(1.-smoothstep(4.,8.,h));
      float du=fb(p*.012+vec2(5.,90.));h+=smoothstep(3.,9.,h)*(1.-abs(2.*du-1.))*7.;h+=smoothstep(80.,330.,p.y)*(8.+16.*(1.-abs(2.*no(p*.011+w)-1.)));
      float sea=smoothstep(-640.,-900.,p.y+w.x*260.);h=mix(h,-9.,sea);
      vec2 c=p-vec2(${CAMP[0]}.,${CAMP[2]}.);float dc=length(c*vec2(.92,1.))+w.y*22.;h=mix(${CAMP[1]}.,h,smoothstep(34.,62.,dc));
      /* the falconer's ridge: high at the middle, falling to a wide channel in front */
      float cut=smoothstep(-34.,-78.,p.y)*smoothstep(-190.,-120.,p.y)*smoothstep(150.,60.,abs(p.x+w.x*60.));h=mix(h,-5.5,cut*.92);
      float dr=length(p*vec2(.62,1.)-vec2(4.,9.));float rg=${RIDGE}.-smoothstep(9.,44.,dr)*9.+(no(p*.09)-.5)*1.2*smoothstep(6.,20.,dr);h=mix(rg,h,smoothstep(20.,64.,dr));return h;}`;
  const quad = new Mesh(new PlaneGeometry(2, 2)), qs = new Scene(), qc = new OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(quad); quad.frustumCulled = false;
  const T = rt(S); quad.material = new ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;${H}
    void main(){vec2 p=(u-.5)*${SPAN}.+vec2(${MID[0]}.,${MID[1]}.);float e=${(SPAN / S).toFixed(3)};float h=land(p);gl_FragColor=vec4(h,(land(p+vec2(e,0.))-h)/e,(land(p+vec2(0.,e))-h)/e,fb(p*.03));}`, depthTest: false });
  renderer.setRenderTarget(T); renderer.render(qs, qc); renderer.setRenderTarget(null); quad.material.dispose();
  const LU = { ...U, uMap: { value: T.texture }, uSea: { value: new Color('#1b8f9b') }, uTrack: { value: 0 }, uDir: { value: 1 } };

  /* rings of ground, close together near the falconer and near the camp */
  const NA = lite ? 160 : 240, NR = lite ? 120 : 190, p = [], id = []; for (let i = 0; i <= NR; i++) { const r = 1500 * Math.pow(i / NR, 2.6) + i * .12; for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i < NR) { const k = i * NA + j, n = i * NA + (j + 1) % NA; id.push(k, n, k + NA, n, n + NA, k + NA); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(p.map((_, i) => (i % 3 === 1 ? 1 : 0))), 3)); g.setIndex(id);
  const m = new MeshStandardMaterial({ roughness: 1, side: DoubleSide }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, LU); const UV = `(p-vec2(${MID[0]}.,${MID[1]}.))/${SPAN}.+.5`;
    s.vertexShader = 'uniform sampler2D uMap;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec2 p=position.xz;vec4 tx=texture2D(uMap,${UV});vec3 transformed=vec3(p.x,max(tx.x,0.),p.y);vP=transformed;`);
    const seg = Object.values(PLACES).map(([x, z], i) => `tr=min(tr,seg(c,vec2(${x.toFixed(1)},${z.toFixed(1)}),uTrack*1.5-${(i * .12).toFixed(2)}));`).join('');
    s.fragmentShader = `uniform sampler2D uMap;uniform float uTime,uTrack,uDir,uNight;uniform vec3 uLow,uTop,uSun,uSea,uSunD;varying vec3 vP;${NOISE}
      float seg(vec2 p,vec2 b,float k){k=clamp(k,0.,1.);if(k<=0.)return 9.;vec2 n=normalize(vec2(-b.y,b.x));float t=clamp(dot(p,b)/dot(b,b),0.,1.);vec2 q=p-b*t;float w=dot(p,n)+sin(t*7.+b.x)*.8*sin(3.14159*t);return (t>k||t<=.13||t>.86)?9.:abs(abs(w)-.34);}
      float wetK;vec3 landN;\n` + s.fragmentShader.replace('#include <color_fragment>', `
      vec2 p=vP.xz;vec4 tx=texture2D(uMap,${UV});float h=tx.x;float far=length(cameraPosition-vP*vec3(uDir,1.,1.));vec2 gr=tx.yz;
      float n1=tx.w,n2=no(p*.35),n3=no(p*2.3);float cl=1.-smoothstep(80.,20.,far);
      /* wind ripples, only where you are close enough to see them */
      float ph=(p.x*.55+p.y*.95+1.5*no(p*.22)+.5*n3)*4.2;float rip=sin(ph),rk=smoothstep(130.,14.,far)*smoothstep(.8,2.4,h);gr+=vec2(.55,.95)*cos(ph)*.13*rk;
      vec3 sand=mix(vec3(.78,.61,.38),vec3(.91,.78,.57),smoothstep(.25,.7,n1));sand=mix(sand,vec3(.96,.87,.70),smoothstep(5.,12.,h)*.55);sand*=.93+.10*n2+.05*(n3-.5);sand*=1.+rip*.035*rk;
      sand=mix(sand,vec3(.66,.60,.43),smoothstep(.62,.8,no(p*.05+30.))*smoothstep(1.,3.,h)*smoothstep(9.,5.,h)*.35);
      vec2 c=p-vec2(${CAMP[0]}.,${CAMP[2]}.);float tr=9.;if(uTrack>0.){${seg}}sand*=1.-.55*smoothstep(.34,.12,tr);
      float edge=h+(n2-.5)*.28;float wet=smoothstep(1.1,.1,edge);sand=mix(sand,vec3(.50,.40,.27),wet*.72);sand=mix(sand,vec3(1.,.97,.9),smoothstep(.16,.02,abs(edge-1.15))*.35);
      float dp=max(0.,-h);vec3 sh=vec3(.46,.80,.70),md=uSea,dq=vec3(.012,.16,.25);vec3 wat=mix(sh,md,smoothstep(.0,2.4,dp));wat=mix(wat,dq,smoothstep(2.2,8.5,dp));wat=mix(wat,wat*vec3(.62,.86,.74),smoothstep(.52,.75,n1)*smoothstep(.4,2.,dp)*.6);
      float shore=smoothstep(.30,.0,abs(dp-.22-.12*sin(uTime*.8+n1*30.)))*step(.001,dp);wat=mix(wat,vec3(1.),shore*.5);wetK=step(h,0.);
      vec2 wv=vec2(no(p*.9+uTime*.5)-no(p*.9+uTime*.5+vec2(.3,0.)),no(p*.9-uTime*.4)-no(p*.9-uTime*.4+vec2(0.,.3)))*.55*smoothstep(260.,20.,far)+(vec2(no(p*.12+uTime*.12),no(p*.12-uTime*.1+9.))-.5)*.05;
      landN=normalize(mix(vec3(-gr.x,1.,-gr.y),vec3(wv.x,1.,wv.y),wetK));vec3 cc=mix(sand,wat,wetK);
      float cs=no(p*.0065+uTime*.012)*.62+no(p*.016+uTime*.02)*.38;cc*=1.-smoothstep(.54,.68,cs)*.34*(1.-uNight)*smoothstep(26.,90.,length(p));diffuseColor.rgb=cc;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(1.,.34,wetK);')
      .replace('#include <normal_fragment_begin>', 'vec3 wn=landN;wn.x*=uDir;vec3 normal=normalize((viewMatrix*vec4(wn,0.)).xyz);vec3 nonPerturbedNormal=normal;').replace('#include <normal_fragment_maps>', '')
      .replace('#include <emissivemap_fragment>', `vec3 vd=normalize(cameraPosition-vP*vec3(uDir,1.,1.));float fr=pow(1.-max(0.,dot(vd,wn)),4.);vec3 rf=reflect(-vd,wn);float gl=pow(max(0.,dot(rf,uSunD)),140.);totalEmissiveRadiance+=wetK*(mix(uTop,uLow,.55)*fr*.62+uSun*gl*1.5);`);
  };
  const ground = mesh(g, m, world, false); ground.frustumCulled = false;

  /* ---- clouds you fly past ---- */
  const CN = lite ? 16 : 30, cg = new PlaneGeometry(1, 1), cm = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...LU, uShow: { value: 1 } }, vertexShader: `varying vec2 u;varying float vs,vd;void main(){u=uv;vec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vs=instanceMatrix[3][0]+instanceMatrix[3][2];float s=length(instanceMatrix[0].xyz);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),q=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec4 w=vec4(c.xyz+(r*position.x*1.7+q*position.y)*s,1.);vec4 v=viewMatrix*w;vd=-(viewMatrix*c).z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float uTime,uShow,uNight;uniform vec3 uLow,uSun,uTop;varying vec2 u;varying float vs,vd;${NOISE}float f3(vec2 p){return no(p)*.55+no(p*2.1+3.)*.28+no(p*4.3+9.)*.17;}
    void main(){vec2 q=u-.5;float b=smoothstep(.0,.16,u.y)*(1.-smoothstep(.18,.5,length(q*vec2(1.,1.25+.3*step(0.,q.y)))));float n=f3(u*vec2(5.,3.6)+vs+uTime*.02);float a=smoothstep(.30,.72,b*1.05+(n-.5)*.95);a*=smoothstep(9.,42.,vd)*smoothstep(620.,380.,vd)*.92*uShow;if(a<.01)discard;
    float lt=smoothstep(-.32,.30,q.y+(n-.5)*.5);vec3 c=mix(mix(uLow,uTop,.38)*.86,vec3(1.,.985,.95),lt);c=mix(c,uTop*1.5+.1,uNight*.75);gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    }` }), clouds = new InstancedMesh(cg, cm, CN), o = new Object3D();
  for (let i = 0; i < CN; i++) { const near = i % 3 === 0, a = rnd(i, 3) * 6.283, r = near ? 60 + rnd(i, 4) * 90 : 130 + rnd(i, 4) * 330; o.position.set(Math.cos(a) * r * .9, (near ? 34 : 48) + rnd(i, 5) * 52, -150 + Math.sin(a) * r); if (Math.hypot(o.position.x, o.position.z + 14) < 58) o.position.x += 90; if (Math.hypot(o.position.x - CAMP[0], o.position.z - CAMP[2]) < 70) o.position.x += 120; o.scale.setScalar(24 + rnd(i, 6) * 34); o.updateMatrix(); clouds.setMatrixAt(i, o.matrix); } clouds.frustumCulled = false; clouds.renderOrder = 5; world.add(clouds);

  /* ---- the camp: one long black tent, white ones around it, people, a flag, a small tower going up ---- */
  const camp = new Group(); camp.position.set(...CAMP); world.add(camp);
  const cloth = std({ side: DoubleSide }); cloth.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=position;'); s.fragmentShader = 'varying vec3 vT;\n' + s.fragmentShader.replace('#include <color_fragment>', 'float z=vT.z;float st=step(.42,abs(z))*step(abs(z),.60)+step(1.5,abs(z))*step(abs(z),1.78)+step(2.7,abs(z))*step(abs(z),2.86);float zg=step(.5,fract(vT.x*1.4+abs(z)*3.))*step(.95,abs(z))*step(abs(z),1.2);diffuseColor.rgb=mix(vec3(.022,.018,.017),vec3(.86,.80,.68),st);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.03,.03),zg);'); };
  function tentG(L, W, H2, poles) { const N = 26, M = 18, P = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M * 2 - 1, k = Math.abs(Math.sin(u * Math.PI * poles)), ridge = H2 * (.72 + .28 * k) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * .92 + .04))), .22), y = ridge * Math.pow(1 - Math.pow(Math.abs(v), 1.25), .9); P.push((u - .5) * L, Math.max(.02, y), v * W * .5); if (i < N && j < M) { const a = i * (M + 1) + j; I.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  mesh(tentG(12, 6.6, 2.6, 4), cloth, camp); const ropeM = std({ color: '#b79a6a' }), ropes = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const c = new CylinderGeometry(.03, .03, 2.7, 5).rotateX(Math.PI / 2 - .2 * 1); c.scale(1, 1, 1); c.translate(-5.6 + i * 1.4, .28, s * 4.4); ropes.push(c); } mesh(mergeGeometries(ropes), ropeM, camp);
  const white = std({ color: '#f6f0e2' }); white.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=position;'); s.fragmentShader = 'varying vec3 vT;\n' + s.fragmentShader.replace('#include <color_fragment>', 'float q=abs(vT.x);float st=step(.36,fract(q*.9))*step(fract(q*.9),.50);float hm=step(1.52,abs(vT.z));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.27,.30),max(st,hm)*.92);'); }; const zz = 0, wt = tentG(4.6, 3.6, 2.3, 1), spots = [[15, 9, .4], [19.5, 5.5, 1.3], [-17, 6, -.5], [-15, -13, .8], [-19.5, -9, 1.9], [21, 13, .2]]; spots.forEach(([x, z, a]) => { const t = mesh(wt, white, camp); t.position.set(x, 0, z); t.rotation.y = a; });
  const rug = std({ color: '#7d1022' }), rg = mesh(new BoxGeometry(5, .06, 3), rug, camp); rg.position.set(10, .06, 5.6); rg.rotation.y = .5;
  /* people: robes and headcloths, no faces */
  const robeG = new LatheGeometry([[0, 0], [.34, 0], [.30, .5], [.25, 1.1], [.27, 1.5], [.10, 1.62], [0, 1.62]].map((a) => new Vector2(...a)), 12), headG = mergeGeometries([new SphereGeometry(.17, 10, 8).translate(0, 1.78, 0).toNonIndexed(), new ConeGeometry(.27, .5, 10, 1, true).translate(0, 1.66, .04).toNonIndexed()]);
  const PP = [[13, 6.4], [13.9, 5.3], [12.2, 5.1], [11.6, 6.9], [-14.6, 4.6], [-13.8, 6.2], [2, 5.2], [3.1, 4.9], [-12, -11.5], [11.4, -12]], robe = new InstancedMesh(robeG, std({ color: '#fbf7ec' }), PP.length), hd = new InstancedMesh(headG, std({ color: '#ffffff' }), PP.length); PP.forEach(([x, z], i) => { o.position.set(x, 0, z); o.rotation.set(0, i * 1.7, 0); o.scale.setScalar(1.15 + rnd(i, 9) * .12); o.updateMatrix(); robe.setMatrixAt(i, o.matrix); hd.setMatrixAt(i, o.matrix); robe.setColorAt(i, new Color(['#fbf7ec', '#20303a', '#fbf7ec', '#7a5236', '#fbf7ec', '#d9c7a4'][i % 6])); hd.setColorAt(i, new Color(['#ffffff', '#c33a35', '#f7f3ea'][i % 3])); }); for (const q of [robe, hd]) { q.castShadow = true; q.frustumCulled = false; camp.add(q); }
  /* the project: walls going up; the invoices: chests; the deal: a pennant */
  const wall = std({ color: '#e9d3a8' }), wood = std({ color: '#6b452c' }), blocks = [[0, .9, 0, 3.4, 1.8, 3.4], [0, 2.4, -.9, 3.0, 1.4, 1.4], [-3.2, .5, 1, 2.4, 1, 2.2]]; blocks.forEach(([x, y, z, a, b, c]) => { const q = mesh(new BoxGeometry(a, b, c), wall, camp); q.position.set(14 + x, y, -14 + z); }); for (let i = 0; i < 8; i++) { const q = mesh(new CylinderGeometry(.06, .06, 4.2, 6), wood, camp); q.position.set(14 + (i % 4 - 1.5) * 1.25, 2.1, -14 + (i < 4 ? 2.0 : -2.0)); }
  for (let i = 0; i < 5; i++) { const q = mesh(new BoxGeometry(1.1, .72, .7), i % 2 ? wood : std({ color: '#8d2a22' }), camp); q.position.set(-12.6 + (i % 3) * 1.4, .36 + (i > 2 ? .72 : 0), -10.2 + (i > 2 ? .2 : 0)); q.rotation.y = i * .2; }
  const flagU = { uTime: U.uTime }, flagM = std({ color: '#0f6f78' }); flagM.onBeforeCompile = (s) => { Object.assign(s.uniforms, flagU); s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=sin(position.x*2.6-uTime*5.)*.18*position.x*.5;transformed.y-=position.x*position.x*.03;'); };
  const pole = mesh(new CylinderGeometry(.07, .09, 6.4, 8), wood, camp); pole.position.set(-14.4, 3.2, 3.4); const flag = mesh(new PlaneGeometry(3, 1.5, 18, 4).translate(1.5, 0, 0), flagM, camp); flag.position.set(-14.4, 5.6, 3.4);

  /* camps further off, for the clients who come back */
  const more = new Group(); world.add(more); const MORE = [[-150, 5, -250, .3], [118, 5, -236, 1.0], [-96, 5, -150, 2.0], [60, 5, -330, .2], [170, 5, -360, .8], [-215, 6, -380, .1]];
  const lampM = std({ color: '#ffd27a', emissive: '#ffb04a', emissiveIntensity: 0 });

  return { ground, clouds, cloudU: cm.uniforms, camp, LU, more, MORE, white, wt, cloth, lampM, big: tentG(12, 6.6, 2.6, 4), tentG, height: null, flagM, wood, std, mesh, T };
}
