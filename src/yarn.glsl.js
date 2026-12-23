/* Shared GLSL. Everything in the scene is lit by the same small studio:
   one low key light raking across the wool, a soft sky fill, and fibre sheen. */

export const COMMON = /* glsl */ `
precision highp float;
uniform vec3 uBg; uniform float uFog; uniform vec3 uKey; uniform vec3 uKeyCol; uniform vec3 uFill;
uniform vec3 uCam; uniform vec4 uShuttle; uniform float uGrain; uniform float uTime;
float h11(float p){ p = fract(p*.1031); p *= p+33.33; p *= p+p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec3 wool(vec3 col, vec3 n, vec3 v, float ao){
  float d = clamp((dot(n,uKey)+.28)/1.28,0.,1.); d *= d*(1.6-.6*d);
  float sky = .5+.5*n.y;
  float rim = pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 c = col*(uKeyCol*d + uFill*(.35+.65*sky))*ao;
  c += (col*.9+.012)*rim*.6*(uKeyCol*.5+uFill)*ao;           // loose fibres catching light
  return c;
}
vec3 finish(vec3 c, vec3 wp, vec2 frag){
  float d = length(wp-uCam);
  c = mix(c, uBg, 1.-exp(-pow(d*uFog,1.7)));
  c += (h21(frag+fract(uTime)*61.)-.5)*uGrain;
  return c;
}
vec4 outc(vec3 c){ c = max(c,0.); c = c/(1.+max(c-.85,0.)*.7); return vec4(pow(c,vec3(1./2.2)),1.); }
float shuttleShade(vec3 wp){
  vec2 q = (wp.xz-uShuttle.xz)/vec2(1.9,.46); return 1.-uShuttle.w*.62*exp(-dot(q,q)*1.4);
}
`;

/* six dyes across the warp; index i in [0,N) */
export const DYE = /* glsl */ `
uniform vec3 uDye[6]; uniform vec3 uGround; uniform float uBands; uniform float uDir;
vec3 dye(float t, float z){           // t = 0..1 across the loom, in reading order
  float k = clamp(floor(t*6.),0.,5.); vec3 c = uDye[0];
  if(k>.5) c=uDye[1]; if(k>1.5) c=uDye[2]; if(k>2.5) c=uDye[3]; if(k>3.5) c=uDye[4]; if(k>4.5) c=uDye[5];
  float edge = abs(fract(t*6.)-.5);
  if(edge>.462) c = vec3(.012,.009,.008);
  return c;
}
vec3 ground(float t){                 // the headline cloth: one dye with a striped selvedge
  float e = min(t,1.-t); vec3 c = uGround;
  if(e<.03) c = uDye[1]; else if(e<.036) c = uDye[3]; else if(e<.052) c = uDye[1]; else if(e<.06) c = uDye[2]; else if(e<.066) c=uDye[1];
  return c;
}
`;

/* ---------- warp threads (tubes) ---------- */
export const WARP_V = /* glsl */ `
attribute float aI; attribute float aP;
uniform float uN,uPitch,uR,uFellZ,uFar,uSlack,uShed,uH,uReedZ,uBeat;
varying vec3 vN,vT,vW; varying float vA,vS,vI,vRnd;
float hh(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float shedShape(float z){             // opens from the fell to the heddles, closes behind them
  float a = clamp(-z/uH,0.,1.), b = 1.-smoothstep(-uH-1.,-uH-16.,z);
  return a*b;
}
vec3 path(float z){
  float par = mod(aI,2.)*2.-1.;
  vec3 p = vec3((aI-uN*.5+.5)*uPitch, 0., z);
  p.y += par*uShed*shedShape(z) - .012;
  float s = uSlack*smoothstep(-.6,-9.,z);
  float a=hh(aI+3.)*6.283,b=hh(aI+17.)*6.283,c=hh(aI+41.)*6.283,f=.7+.9*hh(aI+77.);
  float t=uTime*.16;
  p.x += s*(2.6*sin(z*.17*f+a+t)+1.3*sin(z*.41*f+b-t*1.3)+.35*sin(z*1.3+c));
  p.y += s*(1.9*sin(z*.19*f+b+t*.8)+1.2*sin(z*.47*f+c+t)+.3*sin(z*1.5+a)-.4+3.*(hh(aI+9.)-.35));
  p.z += s*1.6*sin(z*.33+c);
  p.y += (1.-uSlack)*(1.-uShed*.2)*.006*sin(uTime*22.+aI*1.7)*uBeat*exp(z*.2);   // the string still ringing
  return p;
}
void main(){
  float u = position.y; float ang = position.x;
  float z = mix(uFellZ, uFar, u*u*.55+u*.45);
  vec3 p = path(z), q = path(z-.05);
  vec3 T = normalize(q-p), N1 = normalize(cross(T,vec3(1.,.02,.01))), B = cross(T,N1);
  N1 = normalize(cross(B,T));
  vec3 n = cos(ang)*N1+sin(ang)*B;
  float fat = 1.+.10*sin(z*3.+aI)+.06*sin(z*11.+aI*2.);
  vec3 w = p + n*uR*fat;
  vN=n; vT=T; vA=ang; vS=z; vI=aI; vRnd=hh(aI+5.); vW=w;
  gl_Position = projectionMatrix*viewMatrix*vec4(w,1.);
}`;

export const WARP_F = /* glsl */ `
uniform float uN,uPitch,uPly,uMute;
varying vec3 vN,vT,vW; varying float vA,vS,vI,vRnd;
void main(){
  float dist = length(vW-uCam);
  float px = fwidth(vS*uPly);
  float det = 1.-smoothstep(.5,2.2,px);
  float ph = vS*uPly + vA*1.0;                      // two plies wound round each other
  vec3 n = normalize(vN); vec3 T = normalize(vT); vec3 B = cross(T,n);
  float r = cos(ph*2.);
  n = normalize(n + det*(T*.55+B*.30)*sin(ph*2.)*.55);
  float fib = vn(vec2(ph*7.+vRnd*40., vS*3.+vA*1.6))*.5+vn(vec2(ph*19.,vS*9.))*.5;
  float t = (vI+.5)/uN; if(uDir<0.) t = 1.-t;
  vec3 col = mix(ground(t), dye(t,vS), uBands);
  col *= .82+.36*vRnd; col *= mix(1., .72+.56*fib, det);
  float ao = mix(1., .62+.38*smoothstep(-1.,.6,r), det);
  ao *= .55+.45*smoothstep(-1.2,.7,n.y);
  ao *= shuttleShade(vW);
  vec3 v = normalize(uCam-vW);
  vec3 c = wool(col,n,v,ao);
  gl_FragColor = outc(finish(c,vW,gl_FragCoord.xy));
}`;

/* ---------- macro weave: real over/under tubes ---------- */
export const PATCH_V = /* glsl */ `
attribute float aI; attribute float aP; attribute float aK;   // aK 0 warp, 1 weft
uniform float uPitch,uR,uSpan,uOpen,uDraw,uHero;
varying vec3 vN,vT,vW; varying float vA,vS,vI,vK,vHide;
vec3 path(float s){
  float amp = uR*(1.03+uOpen);
  float sg = (mod(aI,2.)*2.-1.);
  float wv = cos(3.14159265*s/uPitch)*sg; 
  if(aK<.5) return vec3(aI*uPitch, wv*amp, s);
  return vec3(s, -wv*amp*1.02, aI*uPitch);
}
void main(){
  float s = (position.y-.5)*2.*uSpan; float ang=position.x;
  vec3 p=path(s), q=path(s+.004);
  vec3 T=normalize(q-p); vec3 up = aK<.5?vec3(1,0,0):vec3(0,0,1);
  vec3 B=normalize(cross(T,up)); vec3 N1=cross(B,T);
  vec3 n=cos(ang)*N1+sin(ang)*B;
  vec3 l=p+cos(ang)*N1*uR+sin(ang)*B*uR*1.95; n=normalize(cos(ang)*N1*1.95+sin(ang)*B); vec3 w=(modelMatrix*vec4(l,1.)).xyz;
  vN=n; vT=T; vA=ang; vS=s; vI=aI; vK=aK; vW=w;
  vHide = (aK>.5 && abs(aI-uHero)<.5) ? s/uSpan : -2.;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
export const PATCH_F = /* glsl */ `
uniform float uPly,uDraw; uniform vec3 uDr,uCr,uWeft,uEntry; uniform float uHero;
varying vec3 vN,vT,vW; varying float vA,vS,vI,vK,vHide;
void main(){
  if(vHide>-1.5 && vHide*uDir>uDraw) discard;
  float ph=vS*uPly*2.+vA; vec3 n=normalize(vN),T=normalize(vT),B=cross(T,n);
  n=normalize(n+(T*.55+B*.3)*sin(ph*2.)*.55);
  float fib=vn(vec2(ph*7.+vI*13.,vS*8.+vA*1.6))*.45+vn(vec2(ph*23.,vS*40.))*.55;
  float hero = step(.5,vK)*(1.-step(.5,abs(vI-uHero)));
  vec3 col = vK<.5 ? (mod(vI,2.)<.5?uDr:uCr) : mix(uWeft,uEntry,hero);
  col*=.70+.6*fib;
  float ao=(.55+.45*smoothstep(-1.,.6,cos(ph*2.)))*smoothstep(-1.1,.75,n.y+vW.y*4.);
  vec3 c=wool(col,n,normalize(uCam-vW),ao);
  gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy));
}`;

/* ---------- cloth: woven per pixel from a pattern map ---------- */
export const CLOTH_V = /* glsl */ `
uniform float uFold,uClothY,uBreath,uDirV;
varying vec3 vW,vNg,vTx,vTz; varying vec2 vUvC;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float hgt(vec2 p){
  float y = uBreath*(.05*sin(p.x*.55+uTime*.5)+.045*sin(p.y*.7-uTime*.42+p.x*.2));
  vec2 q = vec2(p.x*uDirV,p.y);
  float warp = n2(q*.10+3.)*5.;
  float d = n2(vec2(q.x*.085+warp*.22, q.y*.17-uTime*.012))*4.6;
  float r = 1.-abs(n2(vec2(q.x*.13+q.y*.06+warp*.2,q.y*.20))*2.-1.); d += r*r*1.9;   // slip-face ridges
  d += .22*sin(q.y*1.5+q.x*.5+warp*2.)*n2(q*.3);
  return y + uFold*(d-2.6);
}
void main(){
  vec2 p = position.xz; float e=.06;
  float y=hgt(p), yx=hgt(p+vec2(e,0)), yz=hgt(p+vec2(0,e));
  vTx=normalize(vec3(e,yx-y,0)); vTz=normalize(vec3(0,yz-y,e)); vNg=normalize(cross(vTz,vTx));
  vec3 w=vec3(p.x,y+uClothY,p.y); vW=w; vUvC=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
export const CLOTH_F = /* glsl */ `
uniform sampler2D uPat; uniform vec2 uPatSize; uniform vec2 uPatRep; uniform float uPitch,uN,uFellZ,uBandZ,uSweep,uSweepDir,uPlain;
uniform vec3 uInk[4];
varying vec3 vW,vNg,vTx,vTz; varying vec2 vUvC;
vec3 inkCol(vec4 m, vec3 base){ vec3 c=base; c=mix(c,uInk[0],m.r); c=mix(c,uInk[1],m.g); c=mix(c,uInk[2],m.b); return c; }
vec4 pat(vec2 c){ return texture2D(uPat,(mod(c,uPatSize)+.5)/uPatSize); }
void main(){
  // everything past the fell is not woven yet; the live band follows the shuttle
  if(vUvC.y<uFellZ-uBandZ) discard;
  if(vUvC.y<uFellZ && vUvC.x*uSweepDir>uSweep) discard;
  vec2 g=vec2(vUvC.x/uPitch+uN*.5, vUvC.y/uPitch);
  vec2 cell=floor(g), f=fract(g)-.5;
  vec2 w=fwidth(g); float px=max(w.x,w.y);
  float det=1.-smoothstep(.22,.62,px);
  float t=cell.x/uN; if(uDir<0.) t=1.-t; t=fract(t);
  vec3 warpC=mix(ground(t),dye(t,0.),uBands);
  vec4 m=pat(cell); float ink=step(.5,max(m.r,max(m.g,m.b)));
  float chk=mod(cell.x+cell.y,2.);
  float weftOver=max(ink,chk);
  float a=weftOver>.5?f.x:f.y, c=weftOver>.5?f.y:f.x;
  vec3 dirA=weftOver>.5?vTx:vTz, dirC=weftOver>.5?vTz:vTx;
  // long floats of the pattern yarn only dive under where the figure ends, or at a tie-down
  float bend=1.;
  if(ink>.5){ vec4 l=pat(cell+vec2(-1,0)), r=pat(cell+vec2(1,0));
    float tie=step(mod(cell.x+cell.y*2.,5.),.5);
    float nb=a<0.?max(l.r,max(l.g,l.b)):max(r.r,max(r.g,r.b));
    bend=mix(1.,.12,step(.5,nb)); bend=max(bend,tie*.55); }
  float hC=sqrt(max(0.,1.-pow(abs(c)*2.*.98,2.)));
  vec3 n=normalize(vNg*max(hC,.18)+dirC*c*1.55+dirA*a*1.3*bend*abs(a)*2.);
  float along=(weftOver>.5?g.x:g.y);
  float ph=along*6.283*1.25+c*3.4;
  n=normalize(n+(dirA*.6+dirC*.35)*sin(ph)*.42);
  float fib=vn(vec2(ph*3.1,c*9.+along*2.))*.5+vn(vec2(along*31.,c*22.+cell.x))*.5;
  vec3 base=chk>.5?warpC*.66:warpC;
  vec3 col=inkCol(step(.5,m),base);
  col*=.80+.32*h21(weftOver>.5?vec2(cell.y,3.):vec2(cell.x,9.));
  col*=.74+.52*fib;
  float ao=mix(.30,1.,hC)*(1.-.45*bend*smoothstep(.2,.5,abs(a)))*(.72+.28*cos(ph));
  // far away: average the weave, keep the drape
  vec4 mf=texture2D(uPat,g/uPatSize);
  vec3 farC=inkCol(smoothstep(.25,.75,mf),warpC*.80);
  col=mix(farC*.80,col,det); n=normalize(mix(vNg,n,det)); ao=mix(.86,ao,det);
  float slub=.88+.24*vn(vec2(g.y*.7,g.x*.02))*1.; col*=slub;
  ao*=shuttleShade(vW)*(1.-.35*exp(-max(vUvC.y-uFellZ,0.)*2.5)*(1.-uPlain));
  vec3 cc=wool(col,n,normalize(uCam-vW),ao);
  gl_FragColor=outc(finish(cc,vW,gl_FragCoord.xy));
}`;

/* ---------- steel, wood ---------- */
export const HARD_V = /* glsl */ `
attribute float aI; uniform float uMode,uN,uPitch,uShed,uH,uZ,uStep,uReed; varying vec3 vN,vW,vL;
void main(){
  vec3 p=position; vec3 n=normal;
#ifdef INST
  p.x+=(aI*uStep-uN*.5+.5)*uPitch + (uMode<.5?uPitch*.5:0.);
  if(uMode>.5){ float par=mod(aI,2.)*2.-1.; p.y+=par*uShed; p.z+=par*.16; }
  p.z+=uZ; p.y+=(1.-uReed)*(13.+uMode*4.+1.5*sin(aI*.05)); vec3 w=p;
#else
  vec3 w=(modelMatrix*vec4(p,1.)).xyz; n=normalize(mat3(modelMatrix)*n);
#endif
  vN=n; vW=w; vL=position; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
export const HARD_F = /* glsl */ `
uniform float uMat,uSteel; uniform vec3 uYarn; varying vec3 vN,vW,vL;
void main(){
  vec3 n=normalize(vN),v=normalize(uCam-vW),r=reflect(-v,n); vec3 c;
  if(uMat>2.5){ c=vec3(.012,.008,.007); } else if(uMat>1.5){                                      // thread on the bobbin
    float ph=vL.x*150.; n=normalize(n+vec3(.5*sin(ph),0,0)); c=wool(uYarn*(.7+.5*vn(vec2(ph,vL.y*60.))),n,v,.6+.4*cos(ph)*.5+.2);
  } else if(uMat>.5){                                // brushed steel: a studio softbox and a warm floor
    float br=vn(vec2(vL.y*3.,vL.x*140.+vL.z*90.));
    float box=smoothstep(.25,.75,dot(r,uKey)+(br-.5)*.25); float flr=smoothstep(.1,-.7,r.y);
    c=vec3(.030,.028,.027)+uKeyCol*box*(.10+.20*br)+uBg*(.10+.22*flr)+.10*br*uFill; c*=uSteel;
    c*=.6+.4*smoothstep(-.6,.5,n.y+.4);
  } else {                                           // oiled wood, grain running with the hull
    float g=vn(vec2(vL.x*2.2,vL.y*26.+vL.z*22.+vn(vL.xy*3.)*3.)); float g2=vn(vec2(vL.x*9.,vL.y*120.+vL.z*90.));
    vec3 w=mix(vec3(.36,.135,.045),vec3(.115,.035,.012),smoothstep(.35,.75,g)*.8+g2*.25);
    float d=clamp(dot(n,uKey)*.85+.15,0.,1.); float sp=pow(clamp(dot(r,uKey),0.,1.),26.);
    c=w*(uKeyCol*d*1.15+uFill*(.6+.4*n.y))+uKeyCol*sp*.38+uBg*pow(1.-clamp(dot(n,v),0.,1.),4.)*.25;
  }
  gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy));
}`;

/* the travelling weft: one indigo thread behind the shuttle */
export const TRAIL_V = /* glsl */ `
uniform float uX0,uX1,uR,uTY,uTZ,uTaut; varying vec3 vN,vW,vT; varying float vA,vS;
vec3 path(float u){ float x=mix(uX0,uX1,u); float l=abs(uX1-uX0); float s=u*(1.-u)*4.*uTaut;
  return vec3(x, uTY+s*(.05*sin(x*2.1+uTime)-.05)+.02*sin(x*5.), uTZ+s*.22*sin(x*.9+1.)+(1.-smoothstep(0.,.9,abs(uX1-x)))*0.); }
void main(){ float u=position.y,ang=position.x; u=1.-pow(1.-u,1.6);
  vec3 p=path(u),q=path(u+.0015); vec3 T=normalize(q-p+vec3(1e-6,0,0)),N1=normalize(cross(T,vec3(0,0,1))),B=cross(T,N1);
  vec3 n=cos(ang)*N1+sin(ang)*B; vec3 w=p+n*uR; vN=n;vW=w;vT=T;vA=ang;vS=p.x; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
export const TRAIL_F = /* glsl */ `
uniform vec3 uEntry; uniform float uPly; varying vec3 vN,vW,vT; varying float vA,vS;
void main(){ float ph=vS*uPly+vA; vec3 n=normalize(vN),T=normalize(vT),B=cross(T,n);
  n=normalize(n+(T*.55+B*.3)*sin(ph*2.)*.5);
  float fib=vn(vec2(ph*7.,vS*6.)); vec3 c=wool(uEntry*(.75+.5*fib),n,normalize(uCam-vW),.62+.38*cos(ph*2.));
  gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy)); }`;
