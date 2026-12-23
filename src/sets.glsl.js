/* Three more sets off the same yarn: the creel (stock), the tower (property), the knot (control),
   and the wipe that weaves one set over another. */
const HASH = /* glsl */ `float hh(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }`;

/* ---------- creel: spools on two walls, a thread from each ---------- */
const SPOT = /* glsl */ `
attribute float aI; uniform float uCols,uRows,uArr,uOut; ${HASH}
float side(){ return mod(aI,2.)*2.-1.; } float ix(){ return floor(aI*.5); }
float col(){ return floor(ix()/uRows); } float row(){ return mod(ix(),uRows); }
float arrive(){ float d=col()/uCols*.75+hh(aI+2.)*.35; return clamp((uArr*1.5-d)/.38,0.,1.); }
float leave(){ float h=hh(aI*1.7+11.); if(h>.2) return 0.; return clamp((uOut*1.5-h*3.6-.1)/.65,0.,1.); }
vec3 base(){ return vec3(side()*2.75,.34+row()*.60,-.5-col()*.66); }`;
export const SPOOL_V = /* glsl */ `
${SPOT}
varying vec3 vN,vW,vT; varying float vU,vA,vI,vH;
vec2 prof(float u){                    // x along the pin, y radius
  if(u<.06) return vec2(0.,u/.06*.255);
  if(u<.80) return vec2((u-.06)/.74*.44,mix(.255,.165,(u-.06)/.74));
  if(u<.86) return vec2(.44,mix(.165,.06,(u-.80)/.06));
  if(u<.96) return vec2(mix(.44,.56,(u-.86)/.10),.06);
  return vec2(.56,mix(.06,0.,(u-.96)/.04)); }
void main(){
  float u=position.y,ang=position.x,sd=side(),e=arrive(),o=leave(); float ez=1.-pow(1.-e,3.);
  ang+=(1.-ez)*9.+o*14.;
  vec2 p=prof(u),q=prof(min(u+.004,1.)); vec2 t=normalize(q-p+1e-6); vec2 nn=vec2(-t.y,t.x);
  vec3 ax=normalize(vec3(-sd,.16,0.)),up=vec3(0,1,0)-ax*ax.y; up=normalize(up); vec3 bi=cross(ax,up);
  vec3 rd=cos(ang)*up+sin(ang)*bi; float sc=smoothstep(0.,.12,e);
  vec3 c=base(); c+=vec3(-sd*(1.-ez)*1.2,(1.-ez)*5.,(1.-ez)*1.5);
  float oz=o*o*(3.-2.*o); c+=vec3(-sd*2.0*smoothstep(0.,.45,o),.5*sin(o*3.14),-oz*20.);
  vec3 w=c+(ax*p.x+rd*p.y)*sc;
  vN=normalize(ax*nn.x+rd*nn.y); vT=cross(ax,rd); vW=w; vU=u; vA=ang; vI=aI; vH=hh(aI+31.);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
export const SPOOL_F = /* glsl */ `
varying vec3 vN,vW,vT; varying float vU,vA,vI,vH;
vec3 yarnOf(float h){ float k=floor(h*6.); return k<1.?uDye[0]:k<2.?uDye[2]:k<3.?uDye[3]:k<4.?uDye[4]:k<5.?uDye[5]:uDye[0]; }
void main(){
  vec3 n=normalize(vN),v=normalize(uCam-vW); vec3 c;
  if(vU<.84){
    float cross1=sin(vU*150.+vA*2.),cross2=sin(vU*150.-vA*2.); float w=mix(cross1,cross2,step(0.,sin(vA*1.+vU*9.)));
    float px=fwidth(vU*150.); float det=1.-smoothstep(1.,3.,px);
    n=normalize(n+vT*w*.38*det); float fib=vn(vec2(vU*340.,vA*9.+vI));
    c=wool(yarnOf(vH)*(.72+.5*fib),n,v,mix(.85,.62+.38*w,det));
  } else { float g=vn(vec2(vA*3.,vU*90.)); c=mix(vec3(.42,.20,.075),vec3(.20,.075,.025),g)*(uKeyCol*clamp(dot(n,uKey)*.8+.2,0.,1.)+uFill); }
  gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy));
}`;
export const LEAD_V = /* glsl */ `
${SPOT}
uniform float uR,uEnd; varying vec3 vN,vT,vW; varying float vA,vS,vI,vH,vCut;
vec3 path(float u){
  float sd=side(); vec3 a=base()+vec3(-sd*.57,.09,0.); vec3 b=vec3(sd*(.55+row()*.20),1.35+(col()/uCols-.5)*1.7+(row()-2.5)*.08,uEnd);
  float ex=1.-pow(1.-u,4.); vec3 p=vec3(mix(a.x,b.x,ex),mix(a.y,b.y,u*u*(3.-2.*u)),mix(a.z,b.z,u));
  p.y-=sin(u*3.14159)*(.16+.16*hh(aI+7.)); p.y+=.012*sin(uTime*(2.+hh(aI)*2.)+p.z*.8+aI); return p; }
void main(){ float u=position.y,ang=position.x; vec3 p=path(u),q=path(u+.002); vec3 T=normalize(q-p),N1=normalize(cross(T,vec3(.02,1,0))),B=cross(T,N1);
  vec3 n=cos(ang)*N1+sin(ang)*B; float grow=clamp((arrive()-.85)/.15,0.,1.); vCut=u-(grow*grow*1.1)+step(.02,leave())*(leave()*3.);
  vec3 w=p+n*uR; vN=n;vT=T;vA=ang;vS=p.z;vI=aI;vH=hh(aI+31.);vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
export const LEAD_F = /* glsl */ `
uniform vec3 uEntry; uniform float uPly; varying vec3 vN,vT,vW; varying float vA,vS,vI,vH,vCut;
vec3 yarnOf(float h){ float k=floor(h*6.); return k<1.?uDye[0]:k<2.?uDye[2]:k<3.?uDye[3]:k<4.?uDye[4]:k<5.?uDye[5]:uDye[0]; }
void main(){ if(vCut>0.) discard; float ph=vS*uPly*1.6+vA; vec3 n=normalize(vN);
  vec3 y=abs(vI-41.)<.5||abs(vI-54.)<.5?uEntry:yarnOf(vH);
  vec3 c=wool(y*(.7+.5*vn(vec2(ph*6.,vS*5.))),n,normalize(uCam-vW),.7+.3*cos(ph*2.)); gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy)); }`;

/* ---------- tower: uprights and floors, woven; leases light the windows ---------- */
const PLAN = /* glsl */ `
attribute float aI; attribute float aK; uniform float uW,uFl,uFloors,uRise,uLease,uR; ${HASH}
void plan(float s,out vec3 p,out vec3 n){  // s in 0..4 round a square with eased corners
  float k=floor(mod(s,4.)),f=fract(s)*2.-1.; vec2 q=k<1.?vec2(f,1.):k<2.?vec2(1.,-f):k<3.?vec2(-f,-1.):vec2(-1.,f);
  vec2 a=abs(q); float l=pow(pow(a.x,9.)+pow(a.y,9.),1./9.); p=vec3(q.x/l*uW,0.,q.y/l*uW);
  n=normalize(vec3(sign(q.x)*pow(a.x,8.),0.,sign(q.y)*pow(a.y,8.))); }
float seed(){ return modelMatrix[3].x*3.7+modelMatrix[3].z*1.3+9.; }`;
export const TOWER_V = /* glsl */ `
${PLAN}
varying vec3 vN,vT,vW; varying float vA,vS,vK,vI,vCut,vSeed;
vec3 path(float t){ vec3 p,n; float amp=uR*1.05;
  if(aK<.5){ plan(aI/8.,p,n); p+=n*amp*cos(3.14159*(t/uFl+aI)); p.y=t; return p; }
  plan(t,p,n); p-=n*amp*cos(3.14159*(t*8.+aI)); p.y=aI*uFl; return p; }
void main(){ float u=position.y,ang=position.x; float t=aK<.5?u*uFl*uFloors*1.03:u*4.;
  vec3 p=path(t),q=path(t+.004); vec3 T=normalize(q-p); vec3 up=aK<.5?vec3(1,0,.01):vec3(0,1,0); vec3 B=normalize(cross(T,up)),N1=cross(B,T);
  vec3 n=cos(ang)*N1+sin(ang)*B; vec3 w=(modelMatrix*vec4(p+n*uR,1.)).xyz;
  float top=uRise*uFloors; vCut=aK<.5?t/uFl-top-.8-1.6*hh(aI+seed()):u-(top-aI);
  vN=n;vT=T;vA=ang;vS=t;vK=aK;vI=aI;vW=w;vSeed=seed(); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
export const TOWER_F = /* glsl */ `
uniform vec3 uEntry; uniform float uPly,uLease,uFloors; varying vec3 vN,vT,vW; varying float vA,vS,vK,vI,vCut,vSeed;
void main(){ if(vCut>0.) discard; float ph=vS*uPly*1.4+vA; vec3 n=normalize(vN),T=normalize(vT),B=cross(T,n);
  n=normalize(n+(T*.5+B*.3)*sin(ph*2.)*.45); float k=mod(floor(vSeed*1.7),3.);
  vec3 ring=k<1.?uDye[0]:k<2.?uDye[5]:uDye[4]; vec3 y=vK<.5?uDye[3]:ring; float lit=step(.5,vK)*(1.-smoothstep(.35,.6,abs(vI-uLease*uFloors))); y=mix(y,uEntry*1.3,lit*step(.01,uLease));
  float fib=vn(vec2(ph*7.+vI*13.,vS*20.)); vec3 c=wool(y*(.7+.5*fib),n,normalize(uCam-vW),(.6+.4*cos(ph*2.))*smoothstep(-2.4,.6,vW.y)); gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy)); }`;
export const PANE_V = /* glsl */ `
${PLAN}
varying vec2 vP; varying vec3 vW; varying float vLit,vR; 
void main(){ float cell=mod(aI,32.),fl=floor(aI/32.); vec3 p,n; plan((cell+.5)/8.,p,n); vec3 tx=normalize(vec3(n.z,0.,-n.x)); float h=hh(aI*1.31+seed()*17.);
  float up=step(fl+1.,uRise*uFloors); vP=position.xy; vR=h;
  float on=(uLease*1.25-fl/uFloors*.55-h*.62)*9.; vLit=clamp(on,0.,1.)*step(h,.93);
  vec3 q=p-n*.055+tx*position.x*uW*2./8.*.86+vec3(0,(fl+.5+position.y*.80)*uFl,0); vec3 w=(modelMatrix*vec4(q,1.)).xyz; vW=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.)*up; }`;
export const PANE_F = /* glsl */ `
varying vec2 vP; varying vec3 vW; varying float vLit,vR;
void main(){ vec2 q=vP; float cur=smoothstep(.0,.03,abs(q.x-(vR-.5)*.5)-.02); vec3 warm=mix(vec3(1.25,.50,.10),vec3(1.5,.86,.36),smoothstep(-.5,.4,q.y+(vR-.5)*.4));
  float room=.62+.38*vn(vec2(q.x*5.+vR*30.,q.y*3.)); vec3 dark=vec3(.020,.012,.011)+uBg*.10*smoothstep(-.5,.5,q.y);
  vec3 c=mix(dark,warm*room*(.55+.45*cur),vLit); vec3 f=finish(c,vW,gl_FragCoord.xy); gl_FragColor=outc(mix(f,c,vLit*.35)); }`;

/* ---------- knot: two ropes, drawn from both sides ---------- */
export const ROPE_V = /* glsl */ `
attribute vec3 aC0,aC1,aT0,aT1; attribute vec2 aL; uniform float uTight,uR; varying vec3 vN,vT,vW; varying float vA,vS,vK;
void main(){ float ang=position.x; vec3 c=mix(aC0,aC1,uTight),T=normalize(mix(aT0,aT1,uTight)); float d=uDirV2;
  c.y+=.03*sin(uTime*.8+c.x)*(1.-uTight); vec3 B=normalize(cross(T,vec3(.03,.05,1.))),N1=cross(B,T); vec3 n=cos(ang)*N1+sin(ang)*B;
  float ply=pow(abs(cos((aL.x*3.6+ang)*1.5)),.7); vec3 p=c+n*uR*(.86+.14*ply); p.x*=d; n.x*=d; T.x*=d;
  vN=n;vT=T;vA=ang;vS=aL.x;vK=aL.y;vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`.replace('uniform float uTight', 'uniform float uDirV2,uTight');
export const ROPE_F = /* glsl */ `
uniform vec3 uEntry; uniform float uRun,uDirV2; varying vec3 vN,vT,vW; varying float vA,vS,vK;
void main(){ float ph=(vS*3.6+vA)*1.5; float s=sin(ph),k=cos(ph); vec3 n=normalize(vN),T=normalize(vT),B=normalize(cross(T,n));
  n=normalize(n+(T*.75+B*.45*uDirV2)*s*k*.95); float strand=vS*34.-vA*3.; n=normalize(n+T*sin(strand*2.)*.16);
  float fib=vn(vec2(strand*2.,vA*14.))*.55+vn(vec2(vS*160.,vA*40.))*.45; vec3 y=mix(uDye[2],uDye[3],vK);
  float ply=mod(floor(ph/3.14159+.5),3.); float run=step(ply,.5)*step(vK<.5?vS/16.:1.+vS/16.,uRun*2.); y=mix(y,uEntry*1.15,run);
  float ao=.30+.70*pow(abs(k),.6); ao*=.55+.45*smoothstep(-.42,.22,vW.z+.1*n.z);
  vec3 c=wool(y*(.66+.62*fib),n,normalize(uCam-vW),ao); gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy)); }`;

/* ---------- the wipe: the next set is woven over this one, blue thread first ---------- */
export const WIPE_V = /* glsl */ `varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export const WIPE_F = /* glsl */ `
precision highp float; uniform sampler2D uFrom; uniform float uP,uCell; uniform vec2 uRes; uniform vec3 uInk; varying vec2 vU;
float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
void main(){
  vec2 px=vU*uRes; float rows=ceil(uRes.y/uCell); float r=floor(px.y/uCell),fy=fract(px.y/uCell)-.5; float lag=rows*.42;
  float t=clamp((uP*(rows+lag)-r)/lag,0.,1.); float e=t*t*(3.-2.*t); float d=mod(r,2.);
  float x=d<.5?vU.x:1.-vU.x; float head=e*1.12-.06+(h1(r)-.5)*.02*step(.001,t)*step(t,.999);
  float c=floor(px.x/uCell),fx=fract(px.x/uCell)-.5; float over=mod(c+r,2.);
  float round_=sqrt(max(0.,1.-pow(abs(fy)*2.04,2.)));
  if(x>head||t<=0.){                                    // not woven yet
    vec3 a=texture2D(uFrom,vU).rgb; float sh=smoothstep(.05,0.,x-head)*step(.001,t); gl_FragColor=vec4(a*(1.-.35*sh),1.); return; }
  float behind=head-x; float yarn=smoothstep(.30,.22,behind)*(1.-smoothstep(.90,1.,t));
  float dive=over<.5?1.:smoothstep(.5,.2,abs(fx))*0.+.0;       // the thread goes under every other warp
  float tw=.78+.22*sin(px.x/uCell*7.+fy*5.);
  if(yarn>.5&&(over>.5||abs(fx)>.34)) { gl_FragColor=vec4(uInk*(.35+.75*round_)*tw,1.); return; }
  float relief=(1.-smoothstep(.45,1.,t))*(over>.5?1.-round_:1.-sqrt(max(0.,1.-pow(abs(fx)*2.04,2.))));
  gl_FragColor=vec4(0.,0.,0.,clamp(relief*.8,0.,.8)); }`;

/* ---------- people: a bobbin for everyone, each on its own thread ---------- */
const HANG = /* glsl */ `
attribute float aI; uniform float uPull,uDrop; ${HASH}
vec3 spot(){ float a=aI*2.39996,r=.9+sqrt(aI)*.80; return vec3(cos(a)*r*1.3,-.2+3.0*hh(aI+3.),sin(a)*r-3.); }
vec3 swing(vec3 p,float len){ float a=.055*sin(uTime*(.7+.5*hh(aI))+aI*1.7)+.03*sin(uTime*1.3+aI),b=.05*sin(uTime*(.6+.4*hh(aI+8.))+aI); return p+vec3(a*len,0.,b*len); }
float tug(){ return smoothstep(0.,.25,uPull*1.6-hh(aI+21.)*1.2)*(1.-smoothstep(.25,.6,uPull*1.6-hh(aI+21.)*1.2)); }
float fall(){ float t=clamp(uDrop*1.5-hh(aI+5.)*.5,0.,1.); return 1.-pow(1.-t,3.); }`;
export const BOB_V = /* glsl */ `
${HANG}
varying vec3 vN,vW,vT; varying float vU,vA,vI,vH;
float rad(float u){ return u<.04?u/.04*.10:u<.42?.135-.02*cos(u*30.):u<.47?.05:u<.55?.085:u<.60?.05:u<.92?.05+.075*sin((u-.60)/.32*2.2):mix(.09,.0,(u-.92)/.08); }
void main(){ float u=position.y,ang=position.x+uTime*(hh(aI+4.)-.5)*.8; vec3 b=spot(); b.y+=(1.-fall())*9.+tug()*.55; float h=1.05;
  float r=rad(u),dr=(rad(min(u+.01,1.))-r)/(.01*h); vec3 rd=vec3(cos(ang),0.,sin(ang));
  vec3 w=swing(b+vec3(0.,-u*h,0.)+rd*r,1.6+u); vN=normalize(rd+vec3(0.,dr,0.)); vT=vec3(-rd.z,0.,rd.x); vW=w;vU=u;vA=ang;vI=aI;vH=hh(aI+31.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
export const BOB_F = /* glsl */ `
uniform vec3 uEntry; varying vec3 vN,vW,vT; varying float vU,vA,vI,vH;
void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW),c; float k=floor(vH*5.); vec3 y=k<1.?uDye[0]:k<2.?uDye[2]:k<3.?uDye[3]:k<4.?uDye[4]:uDye[5];
  if(vU<.43&&vU>.03){ float w=sin(vU*260.+vA); float det=1.-smoothstep(1.,3.,fwidth(vU*260.)); n=normalize(n+vec3(0,1,0)*w*.45*det); c=wool(y*(.75+.45*vn(vec2(vU*300.,vA*8.))),n,v,mix(.85,.65+.35*w,det)); }
  else { float g=vn(vec2(vA*4.,vU*26.+vI))*.7+vn(vec2(vA*18.,vU*60.))*.3; vec3 w=mix(vec3(.46,.23,.09),vec3(.20,.075,.025),g); vec3 r=reflect(-v,n); c=w*(uKeyCol*clamp(dot(n,uKey)*.85+.15,0.,1.)+uFill)+uKeyCol*pow(clamp(dot(r,uKey),0.,1.),30.)*.25; }
  gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy)); }`;
export const LINE_V = /* glsl */ `
${HANG}
uniform float uR; varying vec3 vN,vW; varying float vS,vA,vI,vTug;
void main(){ float u=position.y,ang=position.x; vec3 b=spot(); b.y+=(1.-fall())*9.+tug()*.55; float y=mix(b.y-.05,15.,u); vec3 n=vec3(cos(ang),0.,sin(ang));
  vec3 p=vec3(b.x,y,b.z); p=swing(p,1.6*(1.-u)); vN=n;vS=y;vA=ang;vI=aI;vTug=tug(); vW=p+n*uR; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
export const LINE_F = /* glsl */ `
uniform vec3 uEntry; varying vec3 vN,vW; varying float vS,vA,vI,vTug;
void main(){ float ph=vS*22.+vA; vec3 y=mix(uDye[3]*.9,uEntry*1.3,smoothstep(.05,.4,vTug)); vec3 c=wool(y,normalize(vN),normalize(uCam-vW),.7+.3*cos(ph*2.)); gl_FragColor=outc(finish(c,vW,gl_FragCoord.xy)); }`;

/* ---------- banner: cloth hung from a pole in moving air ---------- */
export const FLAG_V = /* glsl */ `
uniform float uWind,uTall,uLift; varying vec3 vW,vNg,vTx,vTz; varying vec2 vUvC;
vec3 hang(vec2 p){ float d=p.y/uTall; float a=uWind*d;
  float z=a*(.95*sin(p.x*.42-uTime*1.25+d*1.6)+.42*sin(p.x*.93-uTime*2.1+d*3.)+.12*sin(p.x*2.1-uTime*3.3)); return vec3(p.x+a*.18*sin(p.x*.5-uTime),uLift-p.y+.10*a*sin(p.x*.6-uTime*1.4),z); }
void main(){ vec2 p=position.xz; float e=.05; vec3 a=hang(p),b=hang(p+vec2(e,0)),c=hang(p+vec2(0,e)); vTx=normalize(b-a); vTz=normalize(c-a); vNg=normalize(cross(vTz,vTx));
  vec4 w=modelMatrix*vec4(a,1.); vW=w.xyz; vUvC=p; gl_Position=projectionMatrix*viewMatrix*w; }`;
