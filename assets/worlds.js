/* The five tapestries on the home page: each picture is woven, weft by weft, into the next.
   One rectangle and one small shader; the pictures are short silent loops with a still underneath. */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D a,av,b,bv;uniform vec2 res,ia,ib;uniform float ma,mb,fa,fb,za,zb,t,dir,hasA,cell;
float h(float n){return fract(sin(n*91.7)*4375.5);}
vec2 fit(vec2 uv,vec2 im,float flip,float z){vec2 r=res/im;float s=max(r.x,r.y);vec2 q=(uv-.5)*res/(im*s)/z+.5;if(flip>.5)q.x=1.-q.x;return q;}
vec3 warp(vec2 c){float n=h(c.x);return mix(vec3(.09,.066,.055),vec3(.17,.12,.09),n);}
vec3 A(vec2 uv,vec2 c){if(hasA<.5)return warp(c);vec2 q=fit(uv,ia,fa,za);return mix(texture2D(a,q).rgb,texture2D(av,q).rgb,ma);}
vec3 B(vec2 uv){vec2 q=fit(uv,ib,fb,zb);return mix(texture2D(b,q).rgb,texture2D(bv,q).rgb,mb);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),uv=vec2(gl_FragCoord.x,gl_FragCoord.y)/res;
 vec2 c=floor(px/cell),f=fract(px/cell)-.5;vec2 mid=(c+.5)*cell/res;mid.y=1.-mid.y;
 float rows=res.y/cell,soft=16.,open=9.,front=t*(rows+soft+open)-open;
 float over=mod(c.x+c.y,2.);
 /* one weft: it runs across from alternate sides while the row is being woven */
 float k=clamp((front-c.y)/soft,0.,1.),side=mod(c.y,2.)<.5?uv.x:1.-uv.x;if(dir<0.)side=1.-side;
 float run=k*1.12+(h(c.y)-.5)*.1*k*(1.-k)*4.,laid=t<=0.?0.:t>=1.?1.:step(side,run);
 float thread=over>.5?smoothstep(.5,.34,abs(f.y)):smoothstep(.5,.34,abs(f.x));
 float round_=over>.5?1.-f.y*f.y*1.9:1.-f.x*f.x*1.9;
 vec3 col;
 if(laid>.5){
  float set=clamp((front-c.y-soft*.6)/(rows*.34),0.,1.);if(t>=1.)set=1.;
  float w=(1.-set)*.95+.05;
  col=mix(B(mid),B(uv),max(set,.25));
  col*=mix(1.,mix(.5,1.,thread)*round_*(over>.5?1.06:.93),w);
  float head=smoothstep(.05,0.,abs(side-run))*step(.001,k)*step(k,.985);col+=vec3(1.,.72,.25)*head*.55;
 }else{
  /* the old cloth loosens just ahead of the new one: wefts go first, warps stay */
  float loose=t<=0.?0.:clamp((front+open-c.y)/open,0.,1.);
  col=A(uv,c);float w=.05+loose*.95;if(hasA<.5)w=1.;
  float gapx=smoothstep(.5,.5-.36*w,abs(f.x));
  col*=mix(1.,mix(over>.5?1.:.9,1.,.4)*(1.-f.x*f.x*1.5*w),w);
  col=mix(col,warp(c)*.6,(1.-gapx)*w*.9);
 }
 gl_FragColor=vec4(col,1.);}`;

export function createTapestry(canvas, opts) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl');
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['a', 'av', 'b', 'bv', 'res', 'ia', 'ib', 'ma', 'mb', 'fa', 'fb', 'za', 'zb', 't', 'dir', 'hasA', 'cell']) U[n] = gl.getUniformLocation(pr, n);
  ['a', 'av', 'b', 'bv'].forEach((n, i) => gl.uniform1i(U[n], i)); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([28, 20, 16])); return t; };
  let pics = [], dirty = true, last = -1, W = 0, H = 0;
  function set(list) { /* [{src, flip}] : src without the ending */
    pics.forEach((p) => { if (p.v) { p.v.pause(); p.v.removeAttribute('src'); p.v.load(); } p.dead = true; gl.deleteTexture(p.t); gl.deleteTexture(p.tv); });
    pics = list.map((o) => ({ ...o, t: tex(), tv: tex(), w: 16, h: 10, mix: 0, ok: false })); dirty = true;
  }
  function need(k) { const p = pics[k]; if (!p || p.img) return; p.img = new Image(); p.img.onload = () => { if (p.dead) return; gl.bindTexture(gl.TEXTURE_2D, p.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, p.img); p.w = p.img.naturalWidth; p.h = p.img.naturalHeight; p.ok = true; dirty = true; }; p.img.src = p.src + '.webp'; }
  function film(k, on) {
    const p = pics[k]; if (!p || opts.still) return;
    if (on && !p.v) { const v = p.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = p.src + '.mp4'; const tick = () => { p.fresh = true; if (!p.dead) v.requestVideoFrameCallback(tick); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(tick); else p.always = true; }
    if (p.v && on !== p.on) { p.on = on; if (on) { const q = p.v.play(); if (q) q.catch(() => { p.on = false; p.no = true; }); } else p.v.pause(); }
  }
  function size() { const d = Math.min(opts.lite ? 2 : 1.75, devicePixelRatio || 1), r = canvas.getBoundingClientRect(), w = Math.round(r.width * d), h = Math.round(r.height * d); if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); gl.uniform2f(U.res, W, H); gl.uniform1f(U.cell, Math.max(7, r.width > 820 ? 11 : 7) * d); dirty = true; } }
  /* k = the picture being woven, t = how far it is, on = 0..1 through its stay (a slow push in) */
  function draw(k, t, onA, onB, dt) {
    if (!pics.length || !W) return; const A = pics[k - 1], B = pics[k]; need(k); need(k - 1); if (t > .9) need(k + 1); if (B && !B.ok && t > 0 && A) t = 0;
    pics.forEach((p, i) => film(i, !p.no && ((i === k && t > 0) || (i === k - 1 && t < 1))));
    for (const p of [A, B]) if (p && p.v && p.on && p.v.readyState >= 2 && (p.fresh || p.always)) { gl.bindTexture(gl.TEXTURE_2D, p.tv); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, p.v); p.fresh = false; p.seen = true; dirty = true; }
    for (const p of [A, B]) if (p && p.seen && p.mix < 1) { p.mix = Math.min(1, p.mix + dt * 5); dirty = true; }
    const key = k * 10 + t + onB * .01 + onA * .001; if (key !== last) dirty = true; last = key; if (!dirty) return; dirty = false;
    const E = A || B; [E.t, E.tv, B.t, B.tv].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(U.ia, E.w, E.h); gl.uniform2f(U.ib, B.w, B.h); gl.uniform1f(U.ma, E.mix); gl.uniform1f(U.mb, B.mix); gl.uniform1f(U.fa, E.flip ? 1 : 0); gl.uniform1f(U.fb, B.flip ? 1 : 0);
    gl.uniform1f(U.za, 1 + .045 * onA); gl.uniform1f(U.zb, 1 + .045 * onB); gl.uniform1f(U.t, B.ok ? t : 0); gl.uniform1f(U.dir, opts.dir); gl.uniform1f(U.hasA, A ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { set, size, draw, need, rest: () => pics.forEach((p, i) => film(i, false)), setDir: (d) => { opts.dir = d; dirty = true; }, get state() { return pics.map((p) => ({ ok: p.ok, seen: !!p.seen, on: !!p.on })); } };
}
