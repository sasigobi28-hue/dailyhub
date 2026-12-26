'use strict';
/* Real moving water, drawn by the graphics chip. Used in the tank, on the home tile and in the pour. */
const WATER_GLSL = `
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.3+ns(p*4.3+9.1)*.15;}
/* p.x in units of height, centred; p.y 0 bottom, 1 top */
float surf(float x,float t,float k,float amp){return amp*(sin(x*9.+t*2.1+k)*.5+sin(x*17.-t*2.9+k*2.)*.27+sin(x*5.-t*1.3+k*3.)*.6+(ns(vec2(x*14.+k,t*1.6))-.5)*.5);}
vec4 water(vec2 p,float L,float tilt,float amp,float hit,float hx,float t){
  float ring=hit*.03*sin(abs(p.x-hx)*48.-t*15.)*exp(-abs(p.x-hx)*7.);
  float dip=-hit*.022*exp(-pow((p.x-hx)*24.,2.));
  float fr=L+tilt*p.x+surf(p.x,t,0.,amp)+ring+dip;
  float dp=.045+.012*sin(p.x*3.+t);
  float bk=L+dp+tilt*p.x*.92+surf(p.x*1.15,t,4.,amp*.7)+ring*.5;
  if(p.y>max(fr,bk)+.002)return vec4(0.);
  if(p.y>fr){ /* top face of the water, seen at an angle */
    float v=clamp((p.y-fr)/max(bk-fr,.001),0.,1.);
    float w=fbm(vec2(p.x*22./(1.+v),v*7.-t*1.2)+t*.35);
    vec3 c=mix(vec3(.10,.46,.74),vec3(.62,.87,.97),v*.75);
    c+=pow(w,4.)*1.5; c+=smoothstep(.62,.8,fbm(vec2(p.x*34.,v*16.+t*2.)))*.28;
    c=mix(c,vec3(1.),smoothstep(.12,.0,v)*.55);
    c+=hit*smoothstep(.10,.0,abs(p.x-hx))*.35*fbm(vec2(p.x*60.,t*9.));
    return vec4(c,.95*smoothstep(1.02,.9,v));
  }
  float d=(fr-p.y);
  vec3 c=mix(vec3(.20,.66,.90),vec3(.02,.19,.42),smoothstep(0.,.75,d));
  float ca=pow(1.-abs(2.*fbm(vec2(p.x*9.+sin(d*8.+t)*.25,d*7.-t*.45))-1.),7.);
  c+=ca*.42*exp(-d*3.2)*vec3(.7,1.,1.);
  c+=.12*smoothstep(.55,1.,sin(p.x*16.+d*5.+sin(t*.6)*2.))*exp(-d*2.4);
  c+=smoothstep(.011,.0,d)*.75+smoothstep(.045,.0,d)*.16;
  for(int i=0;i<12;i++){float f=float(i),sp=.05+.09*h1(f+2.),y=fract(h1(f)+t*sp);vec2 q=vec2((h1(f+7.)-.5)*.55+sin(t*2.+f)*.008+hit*(hx-(h1(f+7.)-.5)*.55)*.5,y*fr);float r=.003+.006*h1(f+4.);float e=length(p-q);c+=(smoothstep(r,r*.75,e)-smoothstep(r*.8,r*.4,e)*.7)*.6+smoothstep(r*.4,0.,length(p-q-vec2(-r*.35,r*.35)))*.8;}
  return vec4(c,.94);
}
/* a falling stream: twists, thins, breaks into drops */
vec4 pour(vec2 p,float hx,float top,float bot,float w,float t){
  if(p.y>top||p.y<bot-.01||w<.001)return vec4(0.);
  float s=(top-p.y),v=sqrt(.12+s*2.2),u=s*7.-t*7.5;
  float c=hx+(ns(vec2(u*.55,1.))-.5)*.016*(.3+s*2.)+sin(u*1.3)*.0025;
  float r=w*(.62/ (.55+v*.62))*(1.+.42*(ns(vec2(u*1.7,5.))-.5)+.3*(ns(vec2(u*4.,2.))-.5));
  r*=smoothstep(-.35,.25,ns(vec2(u*1.1,9.))-s*.42);
  float x=(p.x-c)/max(r,.0004);
  vec4 o=vec4(0.);
  if(abs(x)<1.){float n=sqrt(1.-x*x);float tw=ns(vec2(x*2.2+u*.4,u*2.4));
    vec3 q=mix(vec3(.16,.55,.80),vec3(.74,.93,1.),pow(1.-n,1.3));q+=pow(max(0.,1.-abs(x+.38+(tw-.5)*.5)*3.),2.)*.95;q+=smoothstep(.66,.95,tw)*.45;q-=smoothstep(.2,.0,abs(x-.35+(tw-.5)*.6))*.16;
    o=vec4(q,mix(.62,.96,1.-n)+.2*tw);o.a=min(o.a,1.)*smoothstep(1.,.86,abs(x));}
  for(int i=0;i<10;i++){float f=float(i),y=fract(h1(f)+t*(1.2+h1(f+3.)*.7)),yy=top-y*y*(top-bot);vec2 q=vec2(hx+(h1(f+floor(t*1.2+h1(f)))-.5)*.07*y,yy);float rr=w*(.12+.2*h1(f+5.));vec2 e=(p-q)*vec2(1.,.62);float l=length(e);if(l<rr){float n=sqrt(1.-l*l/(rr*rr));vec3 k=mix(vec3(.85,.97,1.),vec3(.2,.6,.85),n)+smoothstep(.5,.0,length(e/rr-vec2(-.35,.35)))*.8;o=mix(o,vec4(k,.9),smoothstep(rr,rr*.8,l));}}
  return o;
}
/* crown and droplets thrown up where it lands */
vec4 splash(vec2 p,float hx,float y0,float hit,float t){
  vec4 o=vec4(0.);if(hit<.02)return o;
  for(int i=0;i<18;i++){float f=float(i),ph=fract(t*(1.3+h1(f)*.8)+h1(f+1.)),sd=floor(t*(1.3+h1(f)*.8)+h1(f+1.));float vx=(h1(f*3.+sd)-.5)*.34,vy=.2+.28*h1(f*5.+sd);vec2 q=vec2(hx+vx*ph,y0+(vy*ph-.52*ph*ph)*hit);float r=(.0035+.0075*h1(f+sd))*(1.-ph*.5)*hit;float l=length(p-q);if(l<r){float n=sqrt(1.-l*l/(r*r));vec3 k=mix(vec3(.9,.98,1.),vec3(.24,.66,.9),n)+smoothstep(.55,.0,length((p-q)/r-vec2(-.35,.35)));o=mix(o,vec4(k,.95),smoothstep(r,r*.75,l));}}
  return o;
}
vec4 over(vec4 a,vec4 b){float x=b.a+a.a*(1.-b.a);return x<.001?vec4(0.):vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/x,x);}
`;
class Tank {
  constructor(cls) {
    const c = this.c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true');
    const g = this.g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); this.ok = !!g;
    this.L = 0; this.to = 0; this.vL = 0; this.a = 0; this.va = 0; this.ta = 0; this.amp = .008; this.hit = 0; this.jet = 0; this.on = false; this.t = Math.random() * 50;
    if (!g) return;
    const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(o)); this.ok = false; } return o; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform float T,L,A,M,H,J,R;' + WATER_GLSL + 'void main(){vec2 p=vec2((u.x-.5)*R,u.y);vec4 c=pour(p,0.,1.01,L-.02,J,T);c=over(c,water(p,L,A,M,H,0.,T));c=over(c,splash(p,0.,L+.01,H,T));gl_FragColor=vec4(c.rgb*c.a,c.a);}'));
    g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const k of 'TLAMHJR') this.u[k] = g.getUniformLocation(p, k);
  }
  start() { if (this.on || !this.ok) return; this.on = true; this.last = performance.now(); const f = (n) => { if (!this.on || !this.c.isConnected) { this.on = false; return; } this.step(Math.min(.034, (n - this.last) / 1000)); this.last = n; if (calm()) { this.on = false; return; } requestAnimationFrame(f); }; requestAnimationFrame(f); }
  stop() { this.on = false; }
  step(dt) {
    this.t += dt; if (calm()) { this.L = this.to; this.a = 0; }
    this.vL += ((this.to - this.L) * 26 - this.vL * 7) * dt; this.L += this.vL * dt;
    this.va += ((this.ta - this.a) * 34 - this.va * 2.6) * dt; this.a += this.va * dt;                 /* sloshes past level and settles */
    this.amp += (.007 + Math.min(.03, Math.abs(this.va) * .02) + this.hit * .008 - this.amp) * Math.min(1, dt * 3);
    this.hit += ((this.jet > .3 ? 1 : 0) - this.hit) * Math.min(1, dt * (this.jet > .3 ? 6 : 2.4));
    this.draw();
  }
  draw() {
    const g = this.g, c = this.c, k = Math.min(1.5, devicePixelRatio || 1), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h);
    const S = this.scale || 1; g.uniform1f(this.u.T, this.t); g.uniform1f(this.u.L, this.L); g.uniform1f(this.u.A, this.a); g.uniform1f(this.u.M, this.amp * S); g.uniform1f(this.u.H, this.hit); g.uniform1f(this.u.J, this.jet * .03); g.uniform1f(this.u.R, w / h); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  fill(ms) { this.jet = 0; const t0 = performance.now(), f = (n) => { const t = (n - t0) / ms; this.jet = t >= 1 ? 0 : Math.min(1, t * 6) * Math.min(1, (1 - t) * 3.2); if (t < 1 && this.on) requestAnimationFrame(f); else this.jet = 0; }; requestAnimationFrame(f); }
}
/* PIN drops: liquid beads that leap from the key, wobble in the box and melt together */
class Drops {
  constructor(n) {
    const c = this.c = document.createElement('canvas'); c.className = 'drops'; c.setAttribute('aria-hidden', 'true'); const g = this.g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true }); this.ok = !!g; this.b = []; this.col = [.17, .58, .86]; this.to = [.17, .58, .86]; if (!g) return;
    const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(o)); this.ok = false; } return o; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec4 B[14];uniform vec3 C;uniform vec2 S;uniform float K,T;
    void main(){vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y)/K;float f=0.;vec2 g=vec2(0.);
    for(int i=0;i<14;i++){float r=B[i].z;if(r<.5)continue;vec2 d=p-B[i].xy;float q=dot(d,d)+1.,a=atan(d.y,d.x),w=r*(1.+B[i].w*.09*sin(a*3.+T*13.));float v=w*w/q;v*=v;f+=v;g+=-4.*v*d/q;}
    if(f<.55){float s=0.;for(int i=0;i<14;i++){float r=B[i].z;if(r<.5)continue;vec2 d=(p-B[i].xy-vec2(3.,r*.55+5.))/vec2(1.,.62);s=max(s,smoothstep(r*1.25,r*.2,length(d)));}gl_FragColor=vec4(0.,0.,0.,s*.34);return;}
    float e=smoothstep(.55,.72,f),q=pow(f/.56,-.25);q=clamp(q,0.,1.);vec2 o=-g/(length(g)+1e-5);vec3 N=vec3(o.x*q,-o.y*q,sqrt(max(0.,1.-q*q)));
    vec3 L=normalize(vec3(-.5,.75,.75));float fr=pow(1.-N.z,2.6),sp=pow(max(0.,dot(reflect(-L,N),vec3(0.,0.,1.))),46.),dn=max(0.,dot(N,normalize(vec3(.4,-.8,.35))));
    vec3 c=mix(C*.30,C*1.02,clamp(.22+.8*dot(N,L),0.,1.));c+=mix(C,vec3(1.),.35)*pow(dn,2.4)*1.25;c+=fr*.5*vec3(.85,.95,1.);c+=sp*1.8;c+=smoothstep(.955,.985,dot(N,normalize(vec3(-.45,.62,.64))))*.75;
    float A=e*mix(.78,.98,fr);gl_FragColor=vec4(c*A,A);}`));
    g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); this.u = {}; for (const k of 'BCSKT') this.u[k] = g.getUniformLocation(p, k); this.n = n;
  }
  add(x, y, tx, ty, r, hit) { const T = .46; this.b.push({ x, y, tx, ty, r: r * .55, tr: r, vx: (tx - x) / T, vy: (ty - y) / T - 1500 * T / 2, vr: 0, fly: T, w: 1, hit, lx: x, ly: y }); this.run(); }
  pop() { const b = [...this.b].reverse().find((q) => !q.out); if (b) { b.out = 1; b.vy = -160; b.vx = (Math.random() - .5) * 90; } this.run(); }
  melt(x, y, r) { this.b.forEach((b) => { b.tx = x; b.ty = y; b.tr = r / Math.sqrt(this.b.length) * 1.06; b.w = 1; b.soft = 1; }); this.run(); }
  spill() { this.b.forEach((b) => { b.out = 1; b.vy = -220 - Math.random() * 160; b.vx = (Math.random() - .5) * 260; }); this.run(); }
  run() { if (this.on || !this.ok) return; this.on = true; let l = performance.now(); const f = (n) => { if (!this.c.isConnected) { this.on = false; return; } const d = Math.min(.03, (n - l) / 1000); l = n; this.step(d); this.draw(n / 1000); if (this.b.length) requestAnimationFrame(f); else this.on = false; }; requestAnimationFrame(f); }
  step(d) {
    const H = this.c.clientHeight; for (let i = 0; i < 3; i++) this.col[i] += (this.to[i] - this.col[i]) * Math.min(1, d * 6);
    for (const b of this.b) { b.lx += (b.x - b.lx) * Math.min(1, d * 16); b.ly += (b.y - b.ly) * Math.min(1, d * 16);
      if (b.out) { b.vy += 1500 * d; b.x += b.vx * d; b.y += b.vy * d; continue; }
      if (b.fly > 0) { b.fly -= d; b.vy += 1500 * d; b.x += b.vx * d; b.y += b.vy * d; b.r += (b.tr - b.r) * Math.min(1, d * 7); if (b.fly <= 0) { b.vx *= .25; b.vy *= .3; b.w = 2.4; b.hit && b.hit(); } continue; }
      const k = b.soft ? 46 : 210, c = b.soft ? 11 : 11; b.vx += ((b.tx - b.x) * k - b.vx * c) * d; b.vy += ((b.ty - b.y) * k - b.vy * c) * d; b.x += b.vx * d; b.y += b.vy * d; b.vr += ((b.tr - b.r) * 170 - b.vr * 9) * d; b.r += b.vr * d; b.w += (.16 - b.w) * Math.min(1, d * 2.6); }
    this.b = this.b.filter((b) => b.y < H + 60);
  }
  draw(t) { const g = this.g, c = this.c, k = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); const a = new Float32Array(56); this.b.slice(0, 7).forEach((b, i) => { a.set([b.x, b.y, b.r, b.w], i * 8); const s = Math.hypot(b.x - b.lx, b.y - b.ly); a.set([b.lx, b.ly, s > 3 ? b.r * .62 : 0, 0], i * 8 + 4); }); g.uniform4fv(this.u.B, a); g.uniform3fv(this.u.C, this.col); g.uniform2f(this.u.S, w, h); g.uniform1f(this.u.K, k); g.uniform1f(this.u.T, t); g.drawArrays(g.TRIANGLES, 0, 3); }
}
