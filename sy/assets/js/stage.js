/* Ringwork Syria: only what really moves is drawn here. The places themselves are ordinary pictures under this layer. */
const SHADERS = (() => {
  /* m: which part of the master picture a pixel of this layer shows */
  const HEAD = `precision highp float;varying vec2 v;uniform vec4 map;uniform float T;uniform sampler2D Nz;
  float n(vec2 q){vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return texture2D(Nz,(i+f+.5)/256.).r;}
  float fb(vec2 q){return n(q)*.55+n(q*2.1+3.7)*.3+n(q*4.3+9.1)*.15;}
  vec2 at(){return map.xy+v*map.zw;}
  `;
  const FS = {
    /* The wheel: four photographs of one sixteenth of a turn. Between them every point is carried along its true circle,
       using how deep it lies on the axle, so the wood stays sharp and the loop closes exactly. */
    wheel: `uniform sampler2D a0,a1,b0,b1,ax,mk;uniform vec4 k;uniform float m,f,th,fade,two;
    const mat3 Mi=mat3(1.252924,-0.4560268,-9.426372e-10,1.121263e-08,3.080646e-08,-0.75,-0.2844417,1.167706,0.5616667);const mat3 P3=mat3(0.8757795,0.256135,0.3420201,0.2133313,0.7037254,0.9396926,2.185569e-08,-1.333333,4.371139e-08);const vec3 P4=vec3(8.400001,14.66934,27.6),E=vec3(-2.673967,-28.39807,-4.5);const float S=8.2;
    vec2 pl(vec3 d,float y){float t=(y-E.y)/d.y;return E.xz+t*d.xz;}
    vec2 pj(vec2 p,float y){vec3 q=P3*vec3(p.x,y,p.y)+P4;return q.xy/q.z;}
    vec2 cr(vec2 u){return vec2(u.x/.56,(u.y-.04)/.96);}
    vec2 back(vec3 d,float a,float layer){float c=cos(a),s=sin(a),y=-.5;vec2 u=vec2(0.);
      for(int i=0;i<3;i++){vec2 p=pl(d,y);u=cr(pj(vec2(p.x*c-p.y*s,p.x*s+p.y*c),y));if(i<2)y=(texture2D(ax,vec2(u.x,(clamp(u.y,.004,.996)+layer)*.25)).r-.5)*2.5;}return u;}
    float leak(vec2 p,float rim,float sd,vec2 z){float r=rim*rim-p.x*p.x;if(r<=0.)return 0.;float z0=sqrt(r),h=z0-p.y;if(h<0.)return 0.;
      float tau=sqrt(h*1.672),e=T-tau,fi=atan(z0,p.x),w=smoothstep(z.x,z.x+.16,fi)*smoothstep(z.y,z.y-.35,fi);if(w<=0.)return 0.;
      float c=(fi+th-tau*.30)*7.64+sd,q=n(vec2(c*2.6,e*1.15+sd)),g=n(vec2(c*13.,e*6.+sd)),g2=n(vec2(c*31.,e*9.+sd));
      return w*smoothstep(.46,.80,q)*(.26+.74*smoothstep(.28,.78,g*.65+g2*.35))*smoothstep(0.,.03,h)*mix(1.,.40,smoothstep(.15,1.5,h));}
    void main(){vec2 u=at();vec3 d=Mi*vec3(u,1.);vec2 p=pl(d,0.)/S;float rr=length(p);vec4 o=vec4(0.);
      float front=texture2D(mk,vec2(u.x,clamp(u.y,.001,.999)*.5)).r,river=texture2D(mk,vec2(u.x,clamp(u.y,.001,.999)*.5+.5)).r;if(u.y<0.||u.y>1.||u.x<0.){front=0.;}
      float wl=-.866+.006*sin(p.x*40.+T*2.)+.010*(n(vec2(p.x*22.,T*1.6))-.5),l0=smoothstep(wl-.004,wl+.006,p.y),open=1.-front;
      if(rr<1.18){vec2 q0=back(d,k.x,k.z),q1=back(d,k.y,k.w);vec4 A=mix(texture2D(a0,q0),texture2D(a1,q1),f),B=two>.5?mix(texture2D(b0,q0),texture2D(b1,q1),f):A*vec4(.62,.42,.40,1.);
        if(q0.x<0.||q0.x>1.||q0.y<0.||q0.y>1.){A=vec4(0.);B=A;}o=mix(A,B,m)*open*l0;}
      vec3 wa=mix(vec3(.93,.96,.97),vec3(1.,.72,.60),m);
      /* the river passes under the wheel: foam that drifts with it */
      float fx=smoothstep(.40,.02,abs(u.x-.17)-.02)*smoothstep(.862,.885,u.y)*smoothstep(1.02,.90,u.y),foam=0.;
      if(fx>.01){float fm=n(vec2(u.x*58.+T*1.1,u.y*330.))*.5+n(vec2(u.x*150.+T*2.1,u.y*760.))*.3+n(vec2(u.x*19.+T*.5,u.y*120.))*.35;foam=smoothstep(.60,.95,fm+fx*.16)*fx*fx*open*river*.44;}
      float bk=0.,ft=0.,sp=0.;if(p.x<.04&&p.x>-1.12&&p.y>-1.){bk=leak(p+vec2(-.03,.02),.905,5.3,vec2(1.95,3.5));ft=leak(p,.90,.7,vec2(1.85,3.45));
        float below=smoothstep(wl-.02,wl+.03,p.y)*open;bk*=below;ft*=below;
        float uh=p.y-wl,lan=smoothstep(-1.04,-.86,p.x)*smoothstep(-.18,-.46,p.x)*open;sp=lan*smoothstep(-.035,.012,uh)*exp(-max(uh,0.)*17.)*(.10+1.25*pow(fb(vec2(p.x*15.-T*.35,uh*11.-T*1.05)),2.)*(.45+.85*n(vec2(p.x*6.,T*1.4))));
        sp+=lan*exp(-max(uh,0.)*11.)*smoothstep(0.,.02,uh)*smoothstep(.86,.98,n(vec2(p.x*170.,uh*120.-T*7.+4.*n(vec2(p.x*30.,2.)))))*.5;}
      float be=clamp(foam+bk*mix(.42,.30,m),0.,1.),fr=clamp(ft*mix(.78,.60,m)+sp*mix(.7,.5,m),0.,.92);
      o=o+vec4(wa*.92,1.)*be*(1.-o.a);o=o*(1.-fr)+vec4(wa,1.)*fr;
      gl_FragColor=o*fade;}`,
    /* the open river: long low waves, drawn in its own perspective */
    river: `uniform sampler2D mk;uniform float m,fade;
    void main(){vec2 u=at();float d=u.y-.752;if(d<=0.){gl_FragColor=vec4(0.);return;}float w=u.y<.995?texture2D(mk,vec2(clamp(u.x,0.,1.),u.y*.5+.5)).r*(1.-texture2D(mk,vec2(clamp(u.x,0.,1.),u.y*.5)).r):1.;
      float z=.26/(d+.012);vec2 q=vec2((u.x-.45)*z*9.,z*7.);float a=n(vec2(q.x*.55+T*.10,q.y*1.0+T*.55)),b=n(vec2(q.x*1.7-T*.22,q.y*2.6+T*.95)),c=n(vec2(q.x*4.1+T*.3,q.y*6.3+T*1.5)),h=a*.45+b*.35+c*.20;
      float far=smoothstep(.0,.05,d),li=smoothstep(.56,.80,h)*far,dk=smoothstep(.46,.26,h)*far,sun=exp(-pow((u.x-.66)/.20,2.));
      float al=li*mix(.13,.07+.30*sun*smoothstep(.62,.84,h),m),ad=dk*.16;vec3 col=mix(vec3(.78,.88,.98),vec3(1.,.60,.34),m);
      gl_FragColor=vec4(col*al,al+ad*(1.-al))*w*fade;}`,
    /* still water: only what the mask calls water is allowed to move */
    ripple: `uniform sampler2D t0,t1,mk;uniform vec4 reg,s;uniform float m,kind,fade;
    float W(vec2 q){return texture2D(mk,q).r;}
    void main(){vec2 u=at(),q=(u-reg.xy)/reg.zw;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){gl_FragColor=vec4(0.);return;}float w=W(q);vec4 o=vec4(0.);
      if(w>.01){vec2 r;if(kind<.5){float d=smoothstep(.55,1.,u.y);r=(vec2(n(vec2(u.x*34.,u.y*110.-T*.9)),n(vec2(u.x*24.,u.y*90.+T*.7)))-.5)*vec2(.0055,.0080)*(.45+d);}
          else{vec2 pc=(u-vec2(.205,.715))/vec2(.145,.042);float rd=length(pc);r=pc*sin(rd*16.-T*4.2)*.0030*smoothstep(1.6,.5,rd)+(vec2(n(u*90.+T),n(u*90.-T))-.5)*.0040;}
        r/=reg.zw;float near=min(W(q+r),W(q+r*1.6));r*=smoothstep(.2,.9,near)*smoothstep(.2,.95,w);vec3 c=mix(texture2D(t0,q+r).rgb,texture2D(t1,q+r).rgb,m);
        if(kind>.5){float ca=n(vec2(u.x*150.+T*.8,u.y*120.-T*.6))*n(vec2(u.x*120.-T*.7,u.y*170.));c+=vec3(1.,.72,.42)*smoothstep(.40,.62,ca)*.30*m;}
        o=vec4(c,1.)*w;}
      if(kind>.5){float jx=abs(u.x-.215),fall=smoothstep(.066,.058,jx)*smoothstep(.030,.050,jx)*smoothstep(.640,.655,u.y)*smoothstep(.715,.69,u.y),h=max(u.y-.640,0.),ta=sqrt(h*26.);
        float a=fall*smoothstep(.55,.90,n(vec2(u.x*900.,(T*1.6-ta)*9.)))*.55;float jt=smoothstep(.004,.001,abs(u.x-.2165))*smoothstep(.588,.60,u.y)*smoothstep(.64,.62,u.y);a+=jt*(.35+.65*n(vec2(3.,u.y*160.-T*14.)))*.6;
        a*=mix(.22,1.,m);o=o*(1.-a)+vec4(mix(vec3(.55,.65,.85),vec3(1.,.86,.66),m),1.)*a;}
      gl_FragColor=o*fade;}`,
    /* the last scene. The picture is lit and has no shadow; this layer works out, for every pixel of the screen, where on the wall or the board it lies and how much of the lamp the piece hides from it.
       Nothing changes its shape: the king is there from the first moment, only soft, because the lamp is wide (r); as g goes from 0 to 1 the lamp narrows and he comes into focus. sd: his outline seen through six sizes of lamp; dk: the scene without the lamp, and under it the pawn itself, which stays lit */
    chess: `uniform sampler2D sd,dk;uniform vec3 C,F,X,Y;uniform float g,on,fade,tall;
    const vec3 O=vec3(-2.5,.5,0.);const vec2 A=vec2(.87462,-.48481);
    vec3 lamp(float t){return vec3(-4.,-4.1,5.2-4.35*t*t*(3.-2.*t));}
    float power(vec3 P,float wall,float t){vec3 L=lamp(t),V=P-L,d=normalize(vec3(-1.4,4.2,1.2+1.2*t)-L);float q=dot(V,V);V/=sqrt(q);return max(mix(-V.z,V.y,wall),0.)/q*smoothstep(.92050,1.,dot(V,d));}
    float past(vec3 P,float t,float r){vec3 L=lamp(t);vec2 N=vec2(-A.y,A.x);float k=dot(O.xy-L.xy,N)/dot(P.xy-L.xy,N);if(k<=0.||k>=1.)return 1.;vec3 Q=mix(L,P,k);
      vec2 q=clamp(vec2((dot(Q.xy-O.xy,A)+1.4)/2.8,(3.5-Q.z)/4.2),vec2(.003,.002),vec2(.997,.998));float m=clamp(log2(max(r*(1.-k)*.5,.0161)/.016),0.,4.999),i=floor(m);
      return 1.-mix(texture2D(sd,vec2((i+q.x)/6.,q.y)).r,texture2D(sd,vec2((i+1.+q.x)/6.,q.y)).r,m-i)*smoothstep(-.02-r*.4,.01,Q.z);}
    void main(){vec2 u=at();u.y/=tall;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(0.);return;}
      vec3 D=F+X*(2.*u.x-1.)+Y*(1.-2.*u.y),P=C+D*((4.2-C.y)/D.y);float wall=1.,mir=1.,t=mix(.87,1.,g),r=.95*pow(.079,g);if(P.z<0.){vec3 B=C-D*(C.z/D.z);wall=0.;mir=past(vec3(P.xy,-P.z),t,r);P=B;}
      float e=power(P,wall,1.),f=e<1e-5?1.:clamp(past(P,t,r)*power(P,wall,t)/e,0.,1.)*mix(1.,mix(.72,1.,mir),1.-wall)*on,a=(1.-pow(f,.6))*(1.-texture2D(dk,vec2(u.x,u.y*.5+.5)).r)*fade;
      gl_FragColor=vec4(texture2D(dk,vec2(u.x,u.y*.5)).rgb*a,a);}`,
    /* the shadow a hanging cloth throws on what is behind it */
    shade: `uniform float eL[9],eR[9],asp;void main(){float y=v.y*8.,a=0.;for(int i=0;i<8;i++){float t=y-float(i);if(t>=0.&&t<=1.){float l=mix(eL[i],eL[i+1],t),r=mix(eR[i],eR[i+1],t),x=v.x*asp;
      float dl=max(l-x,0.),dr=max(x-r,0.);a=.62*(x<(l+r)*.5?exp(-dl*dl*26.)*.9+exp(-dl*3.)*.25:exp(-dr*dr*16.)*.9+exp(-dr*2.2)*.30);}}gl_FragColor=vec4(0.,0.,0.,clamp(a,0.,1.));}`
  };
  return { HEAD, FS };
})();
/* Ringwork Syria: the stage. Every place is a real picture shown at full sharpness; a thin layer above it carries what moves. */
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const A = root.dataset.assets, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fx = $('#fx'), finger = matchMedia('(hover:none) and (pointer:coarse)').matches;

  /* the last of the works is either the gallery of websites (hall.js, sites.js) or the single villa that stood here before it. data-works="phones" on the page asks for the gallery; without it the villa is back, exactly as it was */
  const PHONES = root.dataset.works === 'phones' && !!self.Hall && !!self.SITES?.length; for (const id of PHONES ? ['fay'] : ['hall']) for (const e of $$(`section[data-scene=${id}],[data-shot=${id}],#shades [data-sh=${id}]`)) e.remove();
  if (PHONES) for (const a of $$('.where a')) a.dataset.go = a.dataset.go.replace('fay', 'hall');

  /* ---------- the places ----------
     r: shape of the picture, w: the part of the master picture it shows (x, y, width, height), y: which height stays when the screen is wider,
     sq: what to keep in the middle on a nearly square window (on a wide window narrower than the picture the same point keeps its place, and a picture with a word keeps its word side whole), walk: how far the camera steps in, at: the point it walks towards, whole: on very wide windows show more of the picture and let its dark side run on */
  const L = (y, r = 16 / 9) => ({ r, w: [0, 0, 1, 1], y }), P = (x, y, w, h, keep, r = 16 / 9) => ({ r: w * r / h, w: [x, y, w, h], y: keep });
  const PLACE = {
    wheel: { l: L(.5), p: P(-.02, -.2511, .60, 2.3091, .15), sq: [.31, .31], walk: .035, at: [.31, .52] },
    silk: { l: L(.5), p: P(0, 0, 1, 3.8475, .3), sq: [.36, .36], walk: .045, at: [.36, .5], whole: .6 },
    flat: { l: L(.5, 1.6), p: L(.5, 1170 / 2532), two: true },
    ring: { l: L(.5, 1.6), p: L(.5, 1170 / 2532), two: true },
    chair: { l: L(.5, 1.6), p: L(.5, 1170 / 2532), two: true },
    fay: { l: L(.55), p: P(.575, 0, .26, 1, .5), sq: [.68, .68], walk: .035, at: [.7, .45] },
    hall: { l: L(.5), p: L(.5), sq: [.5, .5], walk: 0, at: [.5, .5] },
    yard: { l: L(.45), p: P(.03, -.234, .60, 2.308, .2), sq: [.32, .32], walk: .03, at: [.4, .45], whole: .6 },
    letter: { l: L(.5), p: L(.5), sq: [.5, .5], walk: 0, at: [.5, .5] },
    chess: { l: L(.62), p: P(0, 0, 1, 3.8475, .3), sq: [.26, .26], walk: .012, at: [.3, .5], whole: .6 }
  };
  const EYE = { l: { C: [-0.40000, -9.40000, 1.90000], F: [0.08301, 0.99608, -0.03058], X: [0.38995, -0.03250, 0.00000], Y: [0.00056, 0.00671, 0.22001] }, p: { C: [-1.55000, -9.60000, 1.75000], F: [0.01114, 0.99362, -0.11221], X: [0.18279, -0.00205, 0.00000], Y: [0.00050, 0.04439, 0.39311] } };      /* the camera that took the last picture, wide and upright: where it stood, where it looked, and half its width and height */
  const DYE = ['#3E0816', '#8C2733', '#6E1423', '#A9414A', '#CDA266'].map(h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)));

  /* ---------- the moving layer ---------- */
  const O = { antialias: true, alpha: true, premultipliedAlpha: true, depth: true, powerPreference: 'high-performance' };
  let gl = fx.getContext('webgl2', O) || fx.getContext('webgl', O); if (!gl) root.classList.add('nogl');
  const VS = 'attribute vec2 a;varying vec2 v;uniform vec4 box;void main(){v=box.xy+a*box.zw;gl_Position=vec4(v.x*2.-1.,1.-v.y*2.,0.,1.);}', prog = {};
  function compile(name, vs, fs, attrs) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getShaderInfoLog(o)); return o; };
    const o = gl.createProgram(); gl.attachShader(o, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(o, sh(gl.FRAGMENT_SHADER, fs)); attrs.forEach((k, i) => gl.bindAttribLocation(o, i, k)); gl.linkProgram(o);
    const u = {}; for (let i = 0, c = gl.getProgramParameter(o, gl.ACTIVE_UNIFORMS); i < c; i++) { const k = gl.getActiveUniform(o, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(o, k); }
    return { o, u };
  }
  const program = n => prog[n] || (prog[n] = compile(n, VS, SHADERS.HEAD + SHADERS.FS[n], ['a']));
  const tex = {}, par = (w, m) => { for (const [k, v] of [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, m], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  let quad, noise, lost = false, gen = 0;
  const initGL = () => {
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, noise); par(gl.REPEAT, gl.LINEAR); const d = new Uint8Array(262144); let z = 12345; for (let i = 0; i < d.length; i++) { z = (z * 1103515245 + 12345) & 0x7fffffff; d[i] = z >> 16; } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  };
  if (gl) initGL(); else $('.still')?.remove();

  /* ---------- where is everything on this screen ---------- */
  const shots = {}; $$('.shot').forEach((el, i) => { const id = el.dataset.shot; shots[id] = { id, i, el, cam: $('.cam', el), pics: $$('.pic', el), lamps: $$('.lamp', el), words: $$('.word', el), sh: $(`[data-sh=${id}]`), s: PLACE[id], t: 0, lit: [0, 0, 0, 0], o: -1 }; });
  { const v = $('#view'); v.append(fx, ...$$('#shades [data-sh]').map(e => { e.classList.add('shade'); return e; }), $('#night')); $('#shades').remove(); }
  const secs = $$('section[data-scene]').map((el, i) => ({ el, i, id: el.dataset.scene, pane: $('.pin', el), shot: shots[el.dataset.scene], stops: el.dataset.stops.split(' ').map(Number), way: el.dataset.way / 100, pace: el.dataset.pace.split(' ').map(Number), look: el.dataset.look.split(' ').map(Number), li: $$('.list li', el), beats: $$('[data-in]', el).map(b => ({ el: b, a: +b.dataset.in, b: +b.dataset.out, st: '' })) }));
  /* the page does not scroll by itself: the hand moves the show directly (see "the hand" below) */
  for (const s of secs) if (s.shot.s.two || s.id === 'fay') { s.stops = [0]; s.el.style.height = s.way * 100 + 2 + 'vh'; }
  for (const s of secs) { const h = s.shot; h.n = s.i; h.el.style.zIndex = s.i * 10; if (h.sh && h.sh.classList.contains('shade')) h.sh.style.zIndex = s.i * 10 + 6; } fx.style.zIndex = 65;
  /* the room of the works (room.js): under the words of the three pieces, over the opening */
  const WORKS = ['flat', 'ring', 'chair'], R = self.Room && !navigator.connection?.saveData ? (() => { const c = document.createElement('canvas'), f = document.createElement('div'); c.id = 'room'; f.className = 'stand'; f.append(c); $('#view').append(f); try { const r = Room(c, A + '/room'); if (r) r.frame = f; else f.remove(); return r; } catch { f.remove(); return null; } })() : null;
  const hall = PHONES ? Hall({ root, R, A, calm, clamp, mix, ss, light: () => lean || !!navigator.connection?.saveData, walk: t => io(0, 1, pace(t)), like: w => like_(w), back: () => { dirty = true; } }) : null;
  let W = 0, H = 0, VH = 0, dpr = 1, kind = 'wide', startTop = 1e9, now = 0, dirty = true, ease = 1;
  /* Every moment has its own stop, its own distance and its own speed, measured from what it asks of the visitor (the words to read, and how long its picture takes to arrive).
     They are written on each section in the page: data-stops (where in its hold each moment rests), data-way (the way to the next place, in hundredths of a screen), data-pace (seconds each passage takes at the least) */
  let marks = [];
  const measure = () => { VH = innerHeight; H = $('#view').clientHeight; startTop = $('#start').offsetTop; marks = [];
    for (const s of secs) { s.top = s.el.offsetTop; s.tail = s.way * H; s.hold = Math.max(1, s.el.offsetHeight - s.tail); s.from = s.i ? s.top - secs[s.i - 1].tail / 2 : 0; s.at = s.stops.map(p => s.top + p * s.hold); s.at.forEach((y, i) => marks.push({ y, t: s.pace[i], s, i, free: s.id === 'silk' && i === s.at.length - 1 })); } marks.push({ y: startTop, t: 0 }); };
  /* the gallery has as many stops as its phones need on this screen: two on a laptop, four on a phone. EX is how many more than the one stop the villa had; everything after it moves on by as much. In show() the places keep their old numbers, whatever EX is */
  let EX = 0; const fit_ = () => { const was = EX, per = hall.per, v = hand.v, rows = hall.layout(W, H, innerHeight, kind, $('header').getBoundingClientRect().bottom), s = secs.find(s => s.id === 'hall'); EX = rows - 1; FREE = 7 + EX; PASS = [...WAYS.slice(0, 5), ...Array.from({ length: EX }, () => kind === 'tall' ? [.62, 1.25] : [.80, 2.2]), ...WAYS.slice(5)];
    s.stops = Array.from({ length: rows }, (_, i) => EX ? i / EX : 0); s.pace = s.stops.map(() => 1); s.el.style.height = (s.way + .6 * EX) * 100 + 2 + 'vh'; measure();
    /* a phone that is turned stays beside the same website */
    if (v > 5 && (was !== EX || per !== hall.per)) { hand.set(v <= 5 + was + .001 ? 5 + clamp(Math.round(Math.min(Math.round(v - 5) * per, hall.n - per) / hall.per), 0, EX) : v - was + EX); scrollTo(0, sy = yOf(hand.v)); hand.put = scrollY; } };
  const leg = (s, i, p) => clamp((p - s.stops[i]) / (s.stops[i + 1] - s.stops[i]));
  function size() {
    const v = $('#view'); W = v.clientWidth; H = v.clientHeight; const asp = W / Math.min(H, innerHeight); kind = asp < .8 ? 'tall' : asp < 1.3 ? 'square' : 'wide'; root.dataset.kind = kind; hall ? fit_() : measure();
    if (booted && gl && tail() !== WM) { const w = tail(), m = 'wheel-mask' + w; if (!hall) water('fay'); water('yard'); dark(); load(m).then(() => { if (tex[m]) { WM = w; dirty = true; } }); }
    const top = $('header').getBoundingClientRect().bottom + 18;
    for (const h of Object.values(shots)) if (!h.s.two) {
      const s = h.s, p = h.p = kind === 'tall' ? s.p : s.l, hh = kind === 'square' && h.id !== 'letter' ? H * .74 : H, w0 = hh * p.r >= W ? hh * p.r : mix(W, hh * p.r, kind === 'wide' ? s.whole || 0 : 0), w = w0, t = w / p.r; h.box = { w, h: t, y: (hh - t) * p.y };
      h.x = i => kind === 'square' ? clamp(W / 2 - s.sq[i] * w, W - w, 0) : w < W ? 0 : (W - w) * (kind === 'wide' ? s.sq[0] : .5); h.box.x = h.x(0); if (h.cam) { h.cam.style.width = w + 'px'; h.cam.style.height = t + 'px'; } h.last = '';
    }
    frame_(top); if (settled && !courts() && !shots.yard.pics[0].on_) place('yard');
    dpr = Math.min(devicePixelRatio || 1, kind === 'tall' ? 2 : 9, Math.sqrt(4.2e6 / (W * H))); const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (gl && (fx.width !== cw || fx.height !== ch)) { fx.width = cw; fx.height = ch; } dirty = true;
    /* words that belong to a point in the picture */
    for (const e of $$('[data-at]')) { const h = shots[e.closest('section').dataset.scene], b = h.box; if (kind === 'tall' || (kind === 'square' && !h.s.two && e.classList.contains('says'))) { for (const k of ['right', 'left', 'top', 'bottom', 'width', 'maxWidth']) e.style[k] = ''; e.style.setProperty('--k', b.w / 1440); continue; }
      let [x, y] = e.dataset.at.split(',').map(Number); if (h.s.two) { const r = Math.max(clamp(W * .05, 20, 84) * .8, W - (b.x + x * b.w)), c = e.style; c.right = r + 'px'; c.left = c.top = 'auto'; c.bottom = Math.max(18, H * .05, H - (b.y + y * b.h)) + 'px'; c.width = 'max-content'; c.maxWidth = Math.max(200, W - r - (b.x + .475 * b.w)) + 'px'; c.setProperty('--k', b.w / 1440); continue; }      /* the works: the sentence lies in the dark beside the stand */
      if (kind === 'square' && !h.s.two) x -= .165; e.style.right = Math.max(clamp(W * .05, 20, 84) * .8, W - (b.x + x * b.w)) + 'px'; e.style.top = b.y + y * b.h + 'px'; e.style.setProperty('--k', b.w / 1440); }
  }
  const M = { x: 0, y: 0, tx: 0, ty: 0 };
  /* the camera: it leans a little with the hand and steps in with the scroll */
  function camera(h, p, dy = 0, more = 1) {
    if (!h.cam) return;
    const s = h.s, b = h.box; if (h.view && kind === 'tall') { const [x, y, z0] = h.view, z = z0 * more; h.c = [x, y + dy * H * .9, b.w * z, b.h * z]; const t = `translate3d(${h.c[0].toFixed(2)}px,${h.c[1].toFixed(2)}px,0) scale(${z.toFixed(5)})`; if (h.last !== t) { h.cam.style.transform = h.last = t; dirty = true; } return; }
    const z = calm ? 1 : (1.012 + s.walk * p) * more, x = b.x + b.w * s.at[0] * (1 - z) - (calm ? 0 : M.x * .0045 * b.w), y = b.y + b.h * s.at[1] * (1 - z) + dy * H - (calm ? 0 : M.y * .003 * b.h); h.c = [x, y, b.w * z, b.h * z];
    const t = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${z.toFixed(5)})`; if (h.last !== t) { h.cam.style.transform = h.last = t; dirty = true; }
  }
  const fade = (h, o) => { o = Math.round(o * 1000) / 1000; if (h.o !== o) { h.el.style.opacity = h.o = o; dirty = true; } }, dim = (e, o) => { o = Math.round(o * 1000) / 1000; if (e.o_ !== o) { if (!o !== !e.o_ || e.o_ === undefined) e.style.visibility = o ? '' : 'hidden'; e.style.opacity = e.o_ = o; dirty = true; } };      /* what cannot be seen takes no memory */
  /* a lamp does not fade in: it catches, falters, and then burns */
  const catches = x => x <= 0 ? 0 : x < .10 ? x * 5.5 : x < .20 ? mix(.55, .10, (x - .1) * 10) : x < .32 ? mix(.10, .78, (x - .2) / .12) : mix(.78, 1, ss(.32, 1, x));

  /* ---------- loading: each place just before it is needed ---------- */
  const jobs = [], gate = $('#load'), rise = window.__gate; let done = 0; const step = n => { done = clamp(done + n); if (rise) rise.p = done; };      /* the name rises as far as the site has arrived */
  const digits = n => root.lang === 'ar' ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n), sleep = ms => new Promise(r => setTimeout(r, ms));
  const bits = async (url, pre, on) => { if (window.createImageBitmap && window.fetch) try { const q = await fetch(url); if (q.ok) { let b; const n = +q.headers.get('content-length'); if (on && n && q.body) { const r = q.body.getReader(), parts = []; for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); on(value.length / n); } b = new Blob(parts, { type: 'image/webp' }); } else b = await q.blob(); return await createImageBitmap(b, { premultiplyAlpha: pre ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); } } catch { } const i = new Image(); i.src = url; await i.decode(); return i; };
  const tick = w => { let f = 0; return d => { const g = Math.min(1, f + d); step((g - f) * w); f = g; }; };
  const put = (im, alpha) => new Promise(ok => jobs.push(() => { const t = gl.createTexture(), f = alpha ? gl.RGBA : gl.RGB; gl.bindTexture(gl.TEXTURE_2D, t); par(gl.CLAMP_TO_EDGE, gl.LINEAR); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!alpha && !(window.ImageBitmap && im instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); im.close && im.close(); ok(t); }));
  const again = (fn, n = 2, ms = 1200) => fn().catch(e => n ? new Promise(r => setTimeout(r, ms)).then(() => again(fn, n - 1, ms * 2)) : Promise.reject(e));
  const load = (k, alpha, on) => { if (!gl || tex[k] !== undefined) return Promise.resolve(); const g = gen; tex[k] = null; return again(() => bits(`${A}/fx/${k}.webp`, alpha, on)).then(i => put(i, alpha)).then(t => { if (g === gen) { tex[k] = t; dirty = true; } }).catch(() => { if (g === gen) delete tex[k]; }); };
  const kick = (e, n) => new Promise(r => setTimeout(r, 1400)).then(() => { for (const s of $$('source', e)) s.srcset = s.srcset; const im = $('img', e); if (im.srcset) im.srcset = im.srcset; im.src = im.src; return wait(im); }).then(() => $('img', e).naturalWidth || !n ? 0 : kick(e, n - 1));
  const wait = i => i.complete && i.naturalWidth ? i.decode().catch(() => { }) : new Promise(r => { i.onload = () => i.decode().then(r, r); i.onerror = r; });
  let lean = false;                                                   /* a weak line: every picture in its lighter size */
  const small = () => kind === 'tall' && W <= 560;                    /* a phone in the hand: the lighter file, half the memory */
  const paint = e => { if (e.on_) return e.on_; const src = $('source', e), im = $('img', e); if (!gl && e.closest('[data-shot=wheel]')) { const k = im.dataset.src.includes('dusk') ? 'dusk' : 'day'; src.dataset.srcset = `${A}/img/still-${k}-p.webp`; im.dataset.srcset = ''; im.dataset.src = `${A}/img/still-${k}-l.webp`; } if (!gl && e.closest('[data-shot=chess]')) { src.dataset.srcset = `${A}/img/chess-still-p.webp`; im.dataset.srcset = ''; im.dataset.src = `${A}/img/chess-still-l.webp`; } if (src) src.srcset = lean || small() && !e.closest('[data-shot=flat],[data-shot=ring],[data-shot=chair]') ? src.dataset.srcset.split(',')[0] : src.dataset.srcset; im.srcset = lean ? (im.dataset.srcset || '').split(',')[0] : im.dataset.srcset || ''; im.src = im.dataset.src; if (!im.complete) im.style.opacity = 0;   /* never a half-drawn picture: it comes up whole, out of its blurred first sight */
    return e.on_ = wait(im).then(() => im.naturalWidth ? 0 : kick(e, 1)).then(() => { if (im.style.opacity) { im.style.transition = 'opacity .5s'; im.style.opacity = 1; } dirty = true; }); };
  /* the courtyard: on a phone it is drawn by the room (one pass, as sharp as the screen, however near the camera goes); everywhere else, or if that cannot be had, it is a picture with its lamps on top */
  const courts = () => kind === 'tall' && !!R && !R.off && !R.lost && !lean && !calm, yardly = async () => { if (courts()) try { await opened; await R.court(); dirty = true; return; } catch { } return place('yard'); };
  const place = id => Promise.all([...shots[id].pics, ...shots[id].lamps, ...shots[id].words].map(paint)).then(() => { shots[id].cam.style.backgroundImage = 'none'; });
  /* sharp after the opening: a picture that opened in its lighter size (a weak line, or a phone in the hand) gets its full size once the visitor rests on its place.
     The full file is fetched aside; the light one stays on screen until the sharp one is whole, and stays for good if it never arrives. Never with data saver on, never on a device that is already struggling */
  const sharpens = () => !navigator.connection?.saveData && ease > .7 && (lean || small() && W * (devicePixelRatio || 1) > 900 && (navigator.deviceMemory || 4) >= 4);
  const full = e => { const pic = $('picture', e), src = $('source', e), im = $('img', e), a = src ? src.dataset.srcset : '', b = im.dataset.srcset || ''; e.full_ = 1; if (!pic || ((!src || src.srcset === a) && im.srcset === b)) return 0;
    const c = pic.cloneNode(true), cs = $('source', c), ci = $('img', c); if (cs) cs.srcset = a; ci.srcset = b; ci.src = im.dataset.src; ci.style.opacity = '';
    return Promise.race([wait(ci).then(() => ci.naturalWidth), new Promise(r => setTimeout(r, 30000, 0))]).then(ok => { if (!ok) return; if (src) src.srcset = a; im.srcset = b; dirty = true; }); };
  async function sharp() { let y = -1, rest = 0;
    for (;;) { await new Promise(r => setTimeout(r, 450)); if (document.hidden || !root.classList.contains('ready') || !sharpens()) continue;
      if (Math.abs(scrollY - y) > 6) { y = scrollY; rest = 0; continue; } if (++rest < 2) continue;                                                   /* about a second of standing still */
      for (const s of [secs[stage], secs[stage + 1]]) { const h = s && s.shot; if (!h || !h.pics) continue;
        for (const e of [...(h.s.two ? [] : h.pics), ...h.lamps]) { if (e.full_ || !e.on_) continue; await full(e); if (Math.abs(scrollY - y) > 6) break; }
        if (Math.abs(scrollY - y) > 6) break; } } }
  const open = async () => { if (open.did) return; open.did = true; step(1); if (rise && !root.classList.contains('again')) { await rise.full; root.classList.add('opening'); rise.out = 1; dirty = true; await Promise.race([rise.through, sleep(9000)]); }      /* the door opens on the first place; its words wait until the visitor is through */
    root.classList.add('ready'); keep.set('rw-open', 1); setTimeout(() => gate?.remove(), rise ? 12000 : 2600); };
  const big = () => shots.wheel.box.w * shots.wheel.p.w[2] ** -1 * .56 * dpr > 1250 ? 'x' : '', tail = () => kind === 'tall' ? '-p' : '-l';
  let day = false, dusk = false, WK = '', WM = '-l', liveAt = 0, booted = false, settled = false;
  const still = $('.still', shots.wheel.el);
  const layers = s => Promise.all([0, 1, 2, 3].map(i => load(`${s}${i}${WK}`, true)));
  const dark = () => load('chess-dark' + tail()), water = id => gl ? Promise.all(['a', 'b', 'm'].map(k => load(`${id}-${k}${tail()}`))) : 0, all = (s, w) => [0, 1, 2, 3].every(i => tex[`${s}${i}${w}`]);
  /* what each place needs: where in the walk it belongs, its share of the opening screen, and how to get it */
  const NEED = {
    wheel: [0, 0, () => first()],
    dusk: [.4, .18, () => wheelDusk()],
    flat: [1, .04, () => first_()], room: [1.1, .04, () => opened || enterRoom()], ring: [2, .035, () => piece_(1)], chair: [3, .035, () => piece_(2)], walks: [3.5, 0, () => walks_()], ...(hall ? { hall: [4, .09, () => hall.kit().then(() => opened || enterRoom()).then(() => hall.ledge())], films: [4.2, .05, () => { const go_ = () => hand.v > .4 ? hall.films() : setTimeout(go_, 600); go_(); }] } : { fay: [4, .09, () => place('fay')], sea: [4.2, .05, () => water('fay')] }), silk: [5, .04, () => place('silk')], cloth: [5.1, .08, () => gl && loadCloth().catch(() => { })], yard: [6, .11, () => yardly()], basin: [6.2, .02, () => water('yard')], letter: [7, .02, () => Promise.all($$('.letter img').map(i => { i.loading = 'eager'; return wait(i); }))], chess: [8, .02, () => Promise.all([place('chess'), load('king'), dark()])],
    still: [99, 0, () => still ? paint(still) : 0]
  };
  /* the whole first screen, before the page opens: its picture, and the wheel alive on it, already drawn once behind the loading screen */
  async function first() {
    const S = (q, n) => q.then(() => step(n * .24)), two = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (!gl) return S(paint(shots.wheel.pics[0]), .86);
    const G = (k, a, w) => { const f = tick(w * .24); return load(k, a, f).then(() => f(1)); };
    await Promise.all([S(paint(shots.wheel.pics[0]), .18), G('wheel-mask' + WM, false, .04), G('wheel-axle', false, .10), ...[0, 1, 2, 3].map(i => G(`day${i}${WK}`, true, .13))]);
    day = all('day', WK) && !!tex['wheel-axle'] && !!tex['wheel-mask' + WM] && !lost;
    if (day) { liveAt = root.classList.contains('ready') ? now : now - 9; root.classList.add('live');   /* after the opening it takes over from its own photograph, in the same position, and only then starts to turn */ dirty = true; await two(); for (const n of ['ripple', 'chess', 'shade']) { try { program(n); } catch { } await two(); } } else if (still) await paint(still);
    step(.04 * .24);
  }
  async function wheelLive() { if (!gl) return; await Promise.all([paint(shots.wheel.pics[0]), load('wheel-mask' + WM), load('wheel-axle'), layers('day')]); day = all('day', WK) && !!tex['wheel-axle'] && !!tex['wheel-mask' + WM] && !lost; if (day) { liveAt = now; root.classList.add('live'); } dirty = true; }
  async function wheelDusk() { await Promise.all([paint(shots.wheel.pics[1]), layers('dusk')]); dusk = all('dusk', WK) && !lost; dirty = true; }
  /* one opening, once, and its length follows the visitor's line. The first files (code, lettering, the photograph of the wheel) are timed as they arrive:
     a line that can bring the living wheel within LIMIT waits for it, and for as much of the rest as fits; a weaker line opens on the photograph, and the wheel comes alive on it later.
     Nobody waits longer than LIMIT, counted from the click. A page that comes back in the same visit (a refresh, the other language) opens at once, where it was */
  const LIMIT = 3000, CLOSE = 600;                                    /* ms: the longest wait, and the time the ring needs to close */
  const rate = () => { try { let bytes = 0, busy = 0, end = 0;         /* bytes per ms while something was really arriving; 0 when the browser does not say */
    for (const e of performance.getEntriesByType('resource').filter(e => e.encodedBodySize > 9000 && e.responseEnd).sort((a, b) => a.responseStart - b.responseStart)) { bytes += e.encodedBodySize; if (e.responseEnd > end) { busy += e.responseEnd - Math.max(end, e.responseStart); end = e.responseEnd; } }
    return busy > 0 ? bytes / busy : bytes ? 1e6 : 0; } catch { return 0; } };
  const keep = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { } } }, spot = 'rw-y-' + root.lang;
  async function boot() {
    try { history.scrollRestoration = 'manual'; } catch { }
    WK = big(); WM = tail(); booted = true; const again_ = root.classList.contains('again'), late = setTimeout(open, 40000), t0 = performance.now(), left = Object.keys(NEED), here = () => locate(scrollY).i, far = k => { const d = NEED[k][0] - here(); return d >= -.01 ? d : .5 - d * 1.5; };
    const next = () => { left.sort((a, b) => far(a) - far(b)); const k = left.shift(); return Promise.resolve(NEED[k][2]()).catch(() => { }).then(() => step(NEED[k][1])); }, work = async () => { while (left.length) { await next(); if (hall) while (hall.hold) await sleep(250);      /* a website is being opened: it gets the whole line */ if (root.classList.contains('ready')) await sleep(kind === 'tall' ? 120 : 40); } }, crew = n => Promise.all(Array.from({ length: n }, work));
    document.fonts.ready.then(() => step(.01));
    const nav = performance.getEntriesByType('navigation')[0]?.type, to_ = location.hash === '#start' ? marks.length - 1 : marks.findIndex(m => m.s && m.s.id === location.hash.slice(1)), at_ = i => { hand.set(i); scrollTo(0, sy = yOf(i)); hand.put = scrollY; };
    if (to_ > 0 && nav !== 'reload') at_(to_);
    if (again_) { open(); const [y, at] = (keep.get(spot) || '0,0').split(',').map(Number); if (y > 40 && !(to_ > 0 && nav !== 'reload') && (nav === 'reload' || nav === 'back_forward' || Date.now() - at < 9000)) at_(Math.round(vOf(y))); if (still && here() === 0) paint(still); await crew(2); }
    else {
      const time = () => Math.max(0, LIMIT - CLOSE - performance.now()), title = $('h1') ? document.fonts.load(`${getComputedStyle($('h1')).fontWeight} 40px ${root.lang === 'ar' ? 'Plex' : 'Hanken'}`, root.lang === 'ar' ? 'أ' : 'A').catch(() => { }) : 0;
      let photo = Promise.resolve(); if (gl && still && here() === 0) { photo = paint(still); await Promise.race([Promise.all([photo, title]), sleep(time())]); step(.10); }
      const line = rate(), saver = !!navigator.connection?.saveData; lean = saver || (line > 0 && line < 450); if (lean) WK = '';   /* 450 bytes a ms: about 3.6 Mbps */
      const wheel = WK ? 1.75e6 : .95e6, makes = !saver && time() > 0 && (!line || wheel / line < time()); let rest;
      if (makes) { rest = Promise.all([next(), document.fonts.ready]).then(() => crew(3)); await Promise.race([rest, sleep(time())]); }
      else { NEED.dusk[0] = 1.5; NEED.cloth[0] = 6.1; rest = photo.then(() => crew(2)); }                 /* the next place before the sunset and the curtain */
      root.dataset.line = makes ? 'full' : 'light'; step(1); await sleep(Math.max(CLOSE, (makes ? 1800 : 1200) - (performance.now() - t0))); clearTimeout(late); open(); await rest;
    }
    clearTimeout(late); settled = true; sharp();
    /* the curtain is drawn a few times where nobody sees it, so that its first real picture is not its slowest */
    if (gl) for (let i = 0; i < 40; i++) jobs.push(() => { if (!cloth || lost || calm) return; gl.viewport(0, 0, 2, 2); cloth.pose(.05 + i * .022, now, W / H); if (i % 5 === 0) { pass('shade', null, {}, q => { gl.uniform1fv(q.eL, cloth.eL); gl.uniform1fv(q.eR, cloth.eR); gl.uniform1f(q.asp, W / H); }); cloth.draw(W / H, DYE); } dirty = true; });
    if (gl) priced();
  }
  const mark = () => { if (root.classList.contains('ready')) keep.set(spot, Math.round(scrollY) + ',' + Date.now()); }; addEventListener('pagehide', mark); document.addEventListener('visibilitychange', mark); setInterval(mark, 2500);

  /* ---------- the one curtain: real cloth, simulated beforehand, lit here ---------- */
  let cloth = null, clothData = null;
  /* silk damask: warm threads one way, copper the other, gold in the pattern */
  const WEAVE = `precision highp float;varying vec3 Q,G;varying vec2 U;varying float ao;uniform sampler2D tile;uniform vec4 cam;uniform vec3 dye[5];
      void main(){vec3 V=normalize(vec3(0.,0.,cam.z)-Q),N=normalize(G);float back=step(dot(N,V),0.);N=mix(N,-N,back);
        vec3 tx=texture2D(tile,U*vec2(15.,4.9)).rgb;float th=tx.b*2.-1.;float fig=mix(tx.r,1.-tx.r,back),gd=tx.g;vec3 X=normalize(vec3(0.,1.,0.)-N*N.y),B=cross(N,X);
        float f=pow(1.-max(dot(N,V),0.),1.5);vec3 b=mix(mix(dye[0],dye[1],f),mix(dye[2],dye[3],f),fig*.86);
        vec3 L1=normalize(vec3(-.75,.55,.62)),L2=normalize(vec3(.92,.18,.30));float d1=max(dot(N,L1),0.),d2=max(dot(N,L2),0.),d3=max(dot(N,normalize(vec3(.1,-.6,.75))),0.);
        vec3 H1=normalize(L1+V),H2=normalize(L2+V);float t1=dot(X,H1),t2=dot(X,H2),b1=dot(B,H1),b2=dot(B,H2),h1=max(dot(N,H1),0.),h2=max(dot(N,H2),0.),ax=mix(.20,.17,fig),ay=mix(.38,.44,fig);
        float s1=exp(-(b1*b1/(ax*ax)+t1*t1/(ay*ay))/(h1*h1+1e-3))*step(0.,dot(N,L1)),s2=exp(-(b2*b2/(ax*ax)+t2*t2/(ay*ay))/(h2*h2+1e-3))*step(0.,dot(N,L2)),o=ao*ao;
        vec3 c=b*(vec3(.09,.08,.11)*(.4+.6*ao)+vec3(1.30,1.04,.78)*d1*o+vec3(.42,.50,.72)*d2*o*.6+vec3(.5,.3,.2)*d3*.22*o);
        s1*=1.+.60*th;s2*=1.+.50*th;c*=1.+.20*th;
        c+=mix(b*1.5+.05,vec3(1.,.84,.64),.42)*(s1*vec3(1.05,.86,.62)+s2*vec3(.50,.62,.90)*.5)*o*mix(.30,.60,fig);
        vec3 g=dye[4]*(.10+.55*d1+1.9*(s1+.45*s2)+.35*f)*o;c=mix(c,g,gd*.92);
        float hem=smoothstep(.022,.018,1.-U.y)+smoothstep(.0085,.0065,U.x)+smoothstep(.0085,.0065,1.-U.x);c=mix(c,dye[4]*(.10+.55*d1+1.3*s1)*o,clamp(hem,0.,1.)*.88);
        c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
  async function loadCloth() {
    if (clothData) return; await new Promise((y, n) => { const s = document.createElement('script'); s.src = `${A}/fx/silk.js`; s.onload = y; s.onerror = n; document.head.append(s); });
    const z = Uint8Array.from(atob(window.__silk), c => c.charCodeAt(0)); delete window.__silk; const raw = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), h = new DataView(raw.buffer);
    const KY = h.getUint16(0, true), ny = h.getUint16(2, true), nx = h.getUint16(4, true), Q = h.getUint16(6, true), lo = [], hi = []; for (let i = 0; i < 3; i++) { lo.push(h.getFloat32(8 + i * 4, true)); hi.push(h.getFloat32(20 + i * 4, true)); }
    const n = KY * ny * nx, at = 32, q = new Int32Array(n * 3); for (let i = 0; i < n * 3; i++) { const z = raw[at + i] | raw[at + n * 3 + i] << 8; q[i] = (z >>> 1) ^ -(z & 1); }
    const S = nx * ny; for (let c = 0; c < 3; c++) for (let k = 0; k < KY; k++) { const b = (c * KY + k) * S;
      for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) q[b + j * nx + i] += q[b + (j - 1) * nx + i]; for (let j = 0; j < ny; j++) for (let i = 1; i < nx; i++) q[b + j * nx + i] += q[b + j * nx + i - 1];
      if (k === 1) for (let i = 0; i < S; i++) q[b + i] += q[b - S + i]; else if (k > 1) for (let i = 0; i < S; i++) q[b + i] += 2 * q[b - S + i] - q[b - 2 * S + i]; }
    const key = new Float32Array(n * 3); for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) key[i * 3 + c] = lo[c] + q[c * n + i] / Q * (hi[c] - lo[c]);
    const im = await again(() => bits(`${A}/fx/damask.webp?v=21`)); clothData = [key, KY, nx, ny, im]; await hang();
  }
  /* the cloth is made ready piece by piece, one in a picture's time, and is there when all of it is */
  const hang = () => new Promise(done => jobs.push(() => { if (lost) return done(); const g = gen, c = (gl.texStorage2D && gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) > 0) ? new Silk(...clothData) : new Cloth(...clothData), n = c.parts || 0; for (let i = 0; i < n; i++) jobs.push(() => { if (g === gen && !lost) c.part(i); }); jobs.push(() => { if (g === gen && !lost) cloth = c; done(); }); }));
  /* the same cloth as below, but every fold is worked out by the graphics chip: the page only says how far the cloth has gone. Its positions at every moment of the fall lie in one picture */
  function Silk(key, KY, nx, ny, im) {
    const NX = nx * 2 - 1, NY = ny * 2 - 1, s = nx * ny * 3, cols = Math.min(KY, Math.floor(4096 / NX)), TW = cols * NX, TH = Math.ceil(KY / cols) * NY, row = new Float32Array(NX * ny * 3), pos = new Float32Array(NX * NY * 4), blur = new Float32Array(NX), EL = new Float32Array(KY * 9).fill(9), ER = new Float32Array(KY * 9).fill(-9), cr = (a, b, c, d) => (9 * (b + c) - a - d) / 16;
    const ij = new Float32Array(NX * NY * 2), idx = new Uint16Array((NX - 1) * (NY - 1) * 6); for (let j = 0, q = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; ij[k * 2] = i; ij[k * 2 + 1] = j; if (i < NX - 1 && j < NY - 1) { idx[q++] = k; idx[q++] = k + NX; idx[q++] = k + 1; idx[q++] = k + 1; idx[q++] = k + NX; idx[q++] = k + NX + 1; } }
    const mk = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }, ba = mk(gl.ARRAY_BUFFER, ij), bi = mk(gl.ELEMENT_ARRAY_BUFFER, idx);
    const tile = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tile); par(gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const keys = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, keys); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, TW, TH); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const pr = compile('silk', `precision highp float;precision highp sampler2D;attribute vec2 a;uniform sampler2D key;uniform vec2 ko[4],ts,N;uniform vec4 cam,kw;uniform float T,drag;varying vec3 Q,G;varying vec2 U;varying float ao;
      vec4 at(vec2 p){p=clamp(p,vec2(0.),N-1.);vec4 r=vec4(0.);for(int i=0;i<4;i++)r+=kw[i]*texture2D(key,(ko[i]+p+.5)*ts);float b=p.y/(N.y-1.);r.z+=.020*b*sin(p.x*.15-T*1.7+p.y*.07)+abs(drag)*.32*b*sin(p.x*.23-T*3.1+p.y*.05);r.x+=.010*b*sin(p.x*.08+T*1.1)+drag*b*b;return r;}
      void main(){vec4 p=at(a);vec3 n=normalize(cross(at(a+vec2(1.,0.)).xyz-at(a-vec2(1.,0.)).xyz,at(a-vec2(0.,1.)).xyz-at(a+vec2(0.,1.)).xyz)+vec3(0.,0.,1e-9));Q=vec3(p.x*cam.x,p.y,p.z);G=normalize(vec3(n.x/cam.x,n.y,n.z));U=a/(N-1.);ao=clamp(.74+p.w*5.4,.20,1.);float w=(cam.z-Q.z)/cam.z;gl_Position=vec4(Q.x/cam.y,Q.y,-Q.z*.2*w,w);}`, WEAVE, ['a']);
    this.parts = KY; this.eL = new Float32Array(9); this.eR = new Float32Array(9); const ko = new Float32Array(8), kw = new Float32Array(4); let k0 = null, T0 = 0, pull = 0, pv = 0, drag = 0;
    this.part = k => { const c = key.subarray(k * s, (k + 1) * s);
      for (let j = 0; j < ny; j++) for (let i = 0; i < NX; i++) for (let d = 0; d < 3; d++) { const h = i >> 1, b = j * nx; row[(j * NX + i) * 3 + d] = i & 1 ? cr(c[(b + Math.max(0, h - 1)) * 3 + d], c[(b + h) * 3 + d], c[(b + h + 1) * 3 + d], c[(b + Math.min(nx - 1, h + 2)) * 3 + d]) : c[(b + h) * 3 + d]; }
      for (let j = 0; j < NY; j++) { const h = j >> 1, r0 = Math.max(0, h - 1) * NX * 3, r1 = h * NX * 3, r2 = Math.min(ny - 1, h + 1) * NX * 3, r3 = Math.min(ny - 1, h + 2) * NX * 3, o = j * NX * 4; for (let i = 0; i < NX; i++) for (let d = 0; d < 3; d++) { const q = i * 3 + d; pos[o + i * 4 + d] = j & 1 ? cr(row[r0 + q], row[r1 + q], row[r2 + q], row[r3 + q]) : row[r1 + q]; }
        const R_ = 6; let z = 0, m = 0; for (let i = 0; i < R_; i++) { z += pos[o + i * 4 + 2]; m++; } for (let i = 0; i < NX; i++) { if (i + R_ < NX) { z += pos[o + (i + R_) * 4 + 2]; m++; } if (i > R_) { z -= pos[o + (i - R_ - 1) * 4 + 2]; m--; } blur[i] = z / m; }
        for (let i = 0; i < NX; i++) { const p = o + i * 4; pos[p + 3] = pos[p + 2] - blur[i]; const w = 3.4 / (3.4 - pos[p + 2]), e = Math.round((1 - pos[p + 1] * w) * 4); if (e >= 0 && e < 9) { const q = pos[p] * w, a = k * 9 + e; if (q < EL[a]) EL[a] = q; if (q > ER[a]) ER[a] = q; } } }
      for (let e = k * 9, f = e + 9; e < f; e++) if (ER[e] < -8 && e > k * 9) { EL[e] = EL[e - 1]; ER[e] = ER[e - 1]; }
      gl.bindTexture(gl.TEXTURE_2D, keys); gl.texSubImage2D(gl.TEXTURE_2D, 0, (k % cols) * NX, Math.floor(k / cols) * NY, NX, NY, gl.RGBA, gl.FLOAT, pos); };
    this.pose = (k, T, asp) => {
      const h = clamp(T - T0, 0, .1), v = k0 === null || !h ? 0 : clamp((k - k0) / h, -1.6, 1.6); k0 = k; T0 = T; if (h) { pv += ((v * .16 - pull) * 38 - pv * 5.5) * h; pull += pv * h; } drag = clamp(pull, -.3, .3) * Math.sin(Math.PI * clamp(k)) ** .5;
      const x = clamp(k * (KY - 1), 0, KY - 1.001), i = Math.floor(x), f = x - i, f2 = f * f, f3 = f2 * f, K = [Math.max(0, i - 1), i, Math.min(KY - 1, i + 1), Math.min(KY - 1, i + 2)]; kw.set([-.5 * f3 + f2 - .5 * f, 1.5 * f3 - 2.5 * f2 + 1, -1.5 * f3 + 2 * f2 + .5 * f, .5 * f3 - .5 * f2]); K.forEach((q, n) => { ko[n * 2] = (q % cols) * NX; ko[n * 2 + 1] = Math.floor(q / cols) * NY; });
      const sx = Math.max(asp / 1.7778, .5); for (let e = 0; e < 9; e++) { let l = 0, r = 0; for (let n = 0; n < 4; n++) { l += kw[n] * EL[K[n] * 9 + e]; r += kw[n] * ER[K[n] * 9 + e]; } const d = drag * (e / 8) ** 2; this.eL[e] = ((l + d) * sx + asp) / 2; this.eR[e] = ((r + d) * sx + asp) / 2; }
    };
    this.draw = (asp, dye) => { const u = pr.u; gl.useProgram(pr.o); gl.uniform4f(u.cam, Math.max(asp / 1.7778, .5), asp, 3.4, 0); gl.uniform3fv(u.dye, dye.flat()); gl.uniform2fv(u.ko, ko); gl.uniform4fv(u.kw, kw); gl.uniform2f(u.ts, 1 / TW, 1 / TH); gl.uniform2f(u.N, NX, NY); gl.uniform1f(u.T, T0 % 3600); gl.uniform1f(u.drag, drag); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, keys); gl.uniform1i(u.key, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tile); gl.uniform1i(u.tile, 0); mesh([[ba, 2]], bi, idx.length); };
  }
  function Cloth(key, KY, nx, ny, im) {
    const NX = nx * 2 - 1, NY = ny * 2 - 1, N = NX * NY, s = nx * ny, c = new Float32Array(s * 3), row = new Float32Array(NX * ny * 3), pos = new Float32Array(N * 3), nor = new Float32Array(N * 4), uv = new Float32Array(N * 2), idx = new Uint16Array((NX - 1) * (NY - 1) * 6), blur = new Float32Array(NX);
    for (let j = 0, q = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; uv[k * 2] = i / (NX - 1); uv[k * 2 + 1] = j / (NY - 1); if (i < NX - 1 && j < NY - 1) { idx[q++] = k; idx[q++] = k + NX; idx[q++] = k + 1; idx[q++] = k + 1; idx[q++] = k + NX; idx[q++] = k + NX + 1; } }
    const mk = (t, d, u) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u); return b; }, bp = mk(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW), bn = mk(gl.ARRAY_BUFFER, nor, gl.DYNAMIC_DRAW), bu = mk(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW), bi = mk(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const tile = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tile); par(gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const pr = compile('cloth', `attribute vec3 a;attribute vec4 n;attribute vec2 t;uniform vec4 cam;varying vec3 Q,G;varying vec2 U;varying float ao;void main(){Q=vec3(a.x*cam.x,a.y,a.z);G=normalize(vec3(n.x/cam.x,n.y,n.z));U=t;ao=n.w;float w=(cam.z-Q.z)/cam.z;gl_Position=vec4(Q.x/cam.y,Q.y,-Q.z*.2*w,w);}`,
      WEAVE, ['a', 'n', 't']);
    this.eL = new Float32Array(9); this.eR = new Float32Array(9);
    const cr = (a, b, c_, d) => (9 * (b + c_) - a - d) / 16;
    let k0 = null, T0 = 0, pull = 0, pv = 0;                          /* the hem hangs back while the hand pulls, and swings through when it stops */
    this.pose = (k, T, asp) => {
      const h = clamp(T - T0, 0, .1), v = k0 === null || !h ? 0 : clamp((k - k0) / h, -1.6, 1.6); k0 = k; T0 = T; if (h) { pv += ((v * .16 - pull) * 38 - pv * 5.5) * h; pull += pv * h; } const drag = clamp(pull, -.3, .3) * Math.sin(Math.PI * clamp(k)) ** .5;
      const x = clamp(k * (KY - 1), 0, KY - 1.001), i = Math.floor(x), f = x - i, a0 = Math.max(0, i - 1) * s * 3, a1 = i * s * 3, a2 = Math.min(KY - 1, i + 1) * s * 3, a3 = Math.min(KY - 1, i + 2) * s * 3, f2 = f * f, f3 = f2 * f, w0 = -.5 * f3 + f2 - .5 * f, w1 = 1.5 * f3 - 2.5 * f2 + 1, w2 = -1.5 * f3 + 2 * f2 + .5 * f, w3 = .5 * f3 - .5 * f2;
      for (let q = 0; q < s * 3; q++) c[q] = key[a0 + q] * w0 + key[a1 + q] * w1 + key[a2 + q] * w2 + key[a3 + q] * w3;
      for (let j = 0; j < ny; j++) for (let i = 0; i < NX; i++) for (let d = 0; d < 3; d++) { const h = i >> 1, b = j * nx; row[(j * NX + i) * 3 + d] = i & 1 ? cr(c[(b + Math.max(0, h - 1)) * 3 + d], c[(b + h) * 3 + d], c[(b + h + 1) * 3 + d], c[(b + Math.min(nx - 1, h + 2)) * 3 + d]) : c[(b + h) * 3 + d]; }
      for (let j = 0; j < NY; j++) { const h = j >> 1, r0 = Math.max(0, h - 1) * NX * 3, r1 = h * NX * 3, r2 = Math.min(ny - 1, h + 1) * NX * 3, r3 = Math.min(ny - 1, h + 2) * NX * 3, o = j * NX * 3, a = j / (NY - 1);
        for (let i = 0; i < NX * 3; i++) pos[o + i] = j & 1 ? cr(row[r0 + i], row[r1 + i], row[r2 + i], row[r3 + i]) : row[r1 + i];
        for (let i = 0; i < NX; i++) { pos[o + i * 3 + 2] += .020 * a * Math.sin(i * .15 - T * 1.7 + j * .07); pos[o + i * 3] += .010 * a * Math.sin(i * .08 + T * 1.1) + drag * a * a; pos[o + i * 3 + 2] += Math.abs(drag) * .32 * a * Math.sin(i * .23 - T * 3.1 + j * .05); } }
      const R_ = 6; this.eL.fill(9); this.eR.fill(-9); const sx = Math.max(asp / 1.7778, .5);
      for (let j = 0; j < NY; j++) { let z = 0, m = 0; const o = j * NX; for (let i = 0; i < R_; i++) { z += pos[(o + i) * 3 + 2]; m++; } for (let i = 0; i < NX; i++) { if (i + R_ < NX) { z += pos[(o + i + R_) * 3 + 2]; m++; } if (i > R_) { z -= pos[(o + i - R_ - 1) * 3 + 2]; m--; } blur[i] = z / m; }
        for (let i = 0; i < NX; i++) { const k = o + i, l = (i ? k - 1 : k) * 3, r = (i < NX - 1 ? k + 1 : k) * 3, t = (j ? k - NX : k) * 3, b = (j < NY - 1 ? k + NX : k) * 3, ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2], bx = pos[t] - pos[b], by = pos[t + 1] - pos[b + 1], bz = pos[t + 2] - pos[b + 2], X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx, L = Math.hypot(X, Y, Z) + 1e-9;
          nor[k * 4] = X / L; nor[k * 4 + 1] = Y / L; nor[k * 4 + 2] = Z / L; nor[k * 4 + 3] = clamp(.74 + (pos[k * 3 + 2] - blur[i]) * 5.4, .20, 1);
          const w = 3.4 / (3.4 - pos[k * 3 + 2]), e = Math.round((1 - pos[k * 3 + 1] * w) * 4); if (e >= 0 && e < 9) { const q = pos[k * 3] * sx * w; if (q < this.eL[e]) this.eL[e] = q; if (q > this.eR[e]) this.eR[e] = q; } } }
      for (let e = 0; e < 9; e++) { if (this.eR[e] < -8) { this.eL[e] = this.eL[e - 1]; this.eR[e] = this.eR[e - 1]; } } for (let e = 0; e < 9; e++) { this.eL[e] += asp; this.eR[e] += asp; this.eL[e] /= 2; this.eR[e] /= 2; }
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
    };
    this.draw = (asp, dye) => { gl.useProgram(pr.o); gl.uniform4f(pr.u.cam, Math.max(asp / 1.7778, .5), asp, 3.4, 0); gl.uniform3fv(pr.u.dye, dye.flat()); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tile); gl.uniform1i(pr.u.tile, 0);
      mesh([[bp, 3], [bn, 4], [bu, 2]], bi, idx.length); };
  }
  const mesh = (at, bi, n) => { at.forEach(([b, s], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 0, 0); }); gl.enable(gl.DEPTH_TEST); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); for (let i = 1; i < at.length; i++) gl.disableVertexAttribArray(i); };

  /* ---------- drawing ---------- */
  let turn = 0, speed = 0, slow = 0, eased = 3, beat = 1 / 60;
  /* the part of each canvas that is drawn on, and the stretch that makes it fill the screen: fx for the water and the silk, the room for the works and the courtyard. SILK and COURT are found out once, at the beginning, by timing this chip */
  let SILK = .8, COURT = .8, fxQ = 1, roomX = 0, late_ = 0; const soft = gl && window.__soft ? window.__soft(gl, true, () => { }) : { begin() { gl.viewport(0, 0, fx.width, fx.height); }, end() { }, reset() { } };
  const on_ = q => { q = q > .96 || !window.__soft ? 1 : Math.round(q * 40) / 40; if (q !== fxQ) { fxQ = q; dirty = true; } soft.begin(q); };
  const inRoom_ = (q, x = roomX) => { q = q > .96 ? 1 : Math.round(q * 40) / 40; R.q = q; if (x === roomX) return; roomX = x; R.canvas.style.transform = x ? `translate3d(${-x}px,0,0)` : ''; };
  const priced = () => { const fit = (ms, most) => ms > 0 ? clamp(Math.sqrt(most / ms), .5, 1) : 1;
    jobs.push(() => { if (!cloth || lost || calm || kind !== 'tall') return; const w = fx.width >> 1, h = fx.height >> 1, f = gl.createFramebuffer(), t = gl.createRenderbuffer(), d = gl.createRenderbuffer(), px = new Uint8Array(4), run = (a, b, n) => { gl.viewport(0, 0, a, b); const t0 = performance.now(); for (let i = 0; i < n; i++) { gl.clear(gl.DEPTH_BUFFER_BIT); cloth.pose(.46 + i * .02, now, W / H); cloth.draw(W / H, DYE); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t0) / n; };
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); for (const [b, k, at] of [[t, gl.RGBA8 || gl.RGBA4, gl.COLOR_ATTACHMENT0], [d, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorage(gl.RENDERBUFFER, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, b); }
      run(w, h, 1); SILK = fit((run(w, h, 5) - run(2, 2, 5)) * 4, 4.5); gl.bindFramebuffer(gl.FRAMEBUFFER, null); for (const b of [t, d]) gl.deleteRenderbuffer(b); gl.deleteFramebuffer(f); dirty = true; });
    if (R) jobs.push(() => { if (courts() && R.courtly) COURT = fit(R.price(), 3.5); }); };
  const STEP = Math.PI / 8;
  function pass(name, h, texs, more, box = [0, 0, 1, 1]) {
    const { o, u } = program(name); gl.useProgram(o); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); if (u.box) gl.uniform4fv(u.box, box); if (u.T) gl.uniform1f(u.T, calm ? 0 : now % 3600);
    if (h && u.map) { const [x, y, w, t] = h.c, q = h.p.w; gl.uniform4f(u.map, q[0] - x / w * q[2], q[1] - y / t * q[3], W / w * q[2], H / t * q[3]); }
    if (u.Nz) { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, noise); gl.uniform1i(u.Nz, 15); }
    let i = 0; for (const k in texs) if (u[k]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[k]); gl.uniform1i(u[k], i++); }
    more && more(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* a rectangle of the master picture, as a part of the screen */
  const part = (h, x0, y0, x1, y1) => { const [x, y, w, t] = h.c, q = h.p.w, f = (u, a, s, o, n) => clamp((o + (u - a) / s * n)), X0 = f(x0, q[0], q[2], x / W, w / W), X1 = f(x1, q[0], q[2], x / W, w / W), Y0 = f(y0, q[1], q[3], y / H, t / H), Y1 = f(y1, q[1], q[3], y / H, t / H); return [X0, Y0, X1 - X0, Y1 - Y0]; };
  const inside = b => b[2] > .001 && b[3] > .001;
  function moving(h, o) {                                            /* returns true while it needs to be drawn again */
    if (o < .004) return false; const id = h.id, f = u => gl.uniform1f(u.fade, id === 'wheel' && !calm ? o * ss(0, .8, now - liveAt) : o);
    if (kind === 'square') { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round(fx.height * fxQ * .26), fx.width, fx.height); }
    if (id === 'wheel' && tex['wheel-mask' + WM]) {
      pass('river', h, { mk: tex['wheel-mask' + WM] }, u => { gl.uniform1f(u.m, h.m); f(u); }, part(h, -9, .752, 9, 9));
      if (day && tex['wheel-axle']) { const a = STEP / 4, t = turn / a, i = Math.floor(t), fr = t - i, x = i & 3, y = (i + 1) & 3, T_ = (s, k) => tex[`${s}${k}${WK}`];
        pass('wheel', h, { a0: T_('day', x), a1: T_('day', y), b0: T_(dusk ? 'dusk' : 'day', x), b1: T_(dusk ? 'dusk' : 'day', y), ax: tex['wheel-axle'], mk: tex['wheel-mask' + WM] }, u => { gl.uniform4f(u.k, fr * a, (fr - 1) * a, x, y); gl.uniform1f(u.m, h.m); gl.uniform1f(u.f, fr); gl.uniform1f(u.th, turn); gl.uniform1f(u.two, dusk ? 1 : 0); f(u); }, part(h, -.07, .04, .60, 1.02)); }
    } else if ((id === 'fay' || id === 'yard') && tex[`${id}-m${tail()}`] && tex[`${id}-b${tail()}`]) { const r = REG[id][kind === 'tall' ? 'p' : 'l'], k = n => tex[`${id}-${n}${tail()}`];
      { const b = part(h, r[0], r[1], r[0] + r[2], r[1] + r[3]); if (id === 'yard' && (!inside(b) || !(h.floor > .003))) { gl.disable(gl.SCISSOR_TEST); return false; } }
      pass('ripple', h, { t0: k('a'), t1: k('b'), mk: k('m') }, u => { gl.uniform4fv(u.reg, r); gl.uniform1f(u.kind, id === 'yard' ? 1 : 0); gl.uniform1f(u.m, id === 'yard' ? h.floor || 0 : h.m); f(u); }, part(h, r[0], r[1], r[0] + r[2], r[1] + r[3]));
    } else if (id === 'chess' && tex.king && tex['chess-dark' + tail()]) { const c = EYE[kind === 'tall' ? 'p' : 'l'], t = h.p.w[3]; pass('chess', h, { sd: tex.king, dk: tex['chess-dark' + tail()] }, u => { for (const k in c) gl.uniform3fv(u[k], c[k]); gl.uniform1f(u.tall, t); gl.uniform1f(u.g, h.g || 0); gl.uniform1f(u.on, ss(0, .42, h.r || 0)); f(u); }, part(h, 0, 0, 1, t)); gl.disable(gl.SCISSOR_TEST); return false; } else { gl.disable(gl.SCISSOR_TEST); return false; }
    gl.disable(gl.SCISSOR_TEST); return !calm;
  }
  const REG = { fay: { l: [0, .60, 1, .40], p: [.575, .60, .26, .40] }, yard: { l: [.02, .57, .42, .43], p: [.03, .57, .41, .43] } };

  /* what a place looks like at this point of the scroll */
  function pose(h, p, dt, live) {
    const id = h.id, go = (v, on, a, b) => calm ? +on : clamp(v + (on ? dt / a : -dt / b));
    if (id === 'wheel') { h.r = go(h.r || 0, !!h.pics[1].on_ && (dusk || !gl), root.classList.contains('ready') ? 1.4 : .01, .1); h.m = ss(.08, .92, leg(secs[0], 0, p)) * h.r; dim(h.pics[1], h.m); }
    else if (id === 'silk') dim(h.pics[1], ss(.05, .92, leg(secs[h.n], 0, p)));
    else if (id === 'chess') { const r = go(h.r || 0, live && !!$('img', h.pics[0]).naturalWidth && (!gl || tex.king !== null && tex['chess-dark' + tail()] !== null), 2.5, .45); h.idle = live && !r ? (h.idle || 0) + dt : r ? h.idle : 0;      /* on a slow line the words do not wait for the picture */ if (r !== h.r) { h.r = r; h.g = ss(.04, 1, r); dirty = true; } }
  }
  const yard = secs.find(s => s.id === 'yard');
  const VIEW = [[1.42, .50, .275], [1.55, .90, .205], [1.62, .86, .300], [1.0, .5, .5]];      /* how near, and where to look: the arch, the lit window, the door between its lanterns, the whole court */
  /* a view, as the place the courtyard's picture then has on the screen: its left, its top, and how large it is. The camera goes from one such place straight to the next, so every stone moves one way only: never down and then up again, as it did when nearness and direction were each followed on their own */
  const aim = (h, v) => { const b = h.box, z = v[0] * 1.012, x = clamp(W * .5 - b.w * v[1] * z, W - b.w * z, 0), y = clamp(H * .335 - b.h * v[2] * z, H - b.h * z, 0); return [x, v[0] < 1.001 ? b.y - (z - 1) * b.h * .3 : y, z]; };
  const night = $('#night');                                          /* between two places the light dips for a moment, and comes up on the next */
  let sy = scrollY, last = 0, cur = null, busy = false, stage = -1;
  const CREAM = '#f6ecdb', DARK = '#090606', LIVE = ['wheel', 'fay', 'yard', 'chess'], tint = cream => { const v = cream ? CREAM : DARK; if (night.c_ !== v) night.style.background = night.c_ = v; }, inked = v => { if (root.dataset.ink !== v) root.dataset.ink = v; };
  function locate(y) {
    let i = 0; while (i < secs.length - 1 && y >= secs[i + 1].top) i++;
    const s = secs[i]; return { i, s, p: clamp((y - s.top) / s.hold), k: i < secs.length - 1 ? clamp((y - s.top - s.hold) / s.tail) : 0 };
  }
  /* where am I: one bar per section, always in sight */
  const groups = $$('.where a').map(a => ({ a, f: $('b', a), n: $('em', a), ids: a.dataset.go.split(' ') })), num = n => root.lang === 'ar' ? '٠١٢٣٤٥٦٧٨٩'[n] : n;
  function where(L_) {
    const at = L_.k > .5 && secs[L_.i + 1] ? secs[L_.i + 1].id : L_.s.id, end = sy > startTop - VH * .55, id = end ? 'start' : at;
    groups.forEach((g, i) => { const a = secs.find(s => s.id === g.ids[0]), n = groups[i + 1] && secs.find(s => s.id === groups[i + 1].ids[0]), to = n ? n.from : startTop, f = clamp((sy - a.from) / (to - a.from)).toFixed(3); if (g.v !== f) g.f.style.transform = `scaleX(${g.v = f})`; });
    const g = groups.find(g => g.ids.includes(id)), w = g.ids.indexOf(id), sub = id === 'yard' ? Math.max(0, L_.s.n_ ?? 0) + 1 : id === 'hall' ? 4 + (L_.s.id === 'hall' ? Math.round(L_.p * EX) : 0) : g.ids.length > 2 ? w + 1 : 0, key = id + sub; if (key === cur) return; cur = key; root.dataset.now = id;
    for (const q of groups) { q.a.classList.toggle('on', q === g); q === g ? q.a.setAttribute('aria-current', 'true') : q.a.removeAttribute('aria-current'); q.n.textContent = q === g && sub ? ` ${num(sub)}/${num(id === 'yard' ? 4 : 4 + EX)}` : ''; } sound.to(id);
  }
  /* ---------- the hand ----------
     The same for a finger, a mouse, a trackpad and the keys.
     The page does not scroll by itself here. A place in the show is one number, v: 0 is the first moment, 1 the second, and what lies between them is the way from one to the other.
     The hand moves v, so everything on the way (the camera that walks to the next piece, the lamp that goes down, the morning that comes up) happens under the hand, forwards and backwards.
     Let go, and it finishes by itself; one hand moves one moment, never two, never half. The browser's own scrolling, snapping and gliding take no part, so nothing can pull against it.
     PASS: for each way, how much of the screen's height the finger travels for all of it, and the seconds it takes at the least */
  let FREE = 7; const WAYS = [[.62, .95], [.80, 2.6], [.86, 3.0], [.86, 3.0], [.84, 2.7], [.72, 1.7], [.62, 1.0], [.84, .5], [.52, .95], [.52, .95], [.52, .95], [.70, 1.6], [.58, 1.0], [.64, 1.15], [.58, .9], [.70, 1.6], [.80, .75]]; let PASS = WAYS;
  const yOf = v => { const i = Math.min(marks.length - 2, Math.floor(v)), a = marks[i], b = marks[i + 1]; return a.y + (b.y - a.y) * (v - i); }, vOf = y => { let i = 0; while (i < marks.length - 2 && y >= marks[i + 1].y) i++; return i + clamp((y - marks[i].y) / (marks[i + 1].y - marks[i].y)); };
  const hand = { v: 0, goal: 0, vel: 0, put: 0, g: null, cut: null, rest: 0, slow: false, hold: false, held: [0, 0, 0],
    set(v) { this.v = this.goal = v; this.vel = 0; this.cut = null; this.put = scrollY; },
    go(i) { if (writing()) document.activeElement.blur(); const a = marks[Math.round(this.v)], b = marks[i]; if (!b) return; if (calm) return this.set(i); if (Math.abs(i - this.v) > 1.6 && !(a.s && a.s === b.s)) this.cut = { to: i, t: 0 }; else { this.goal = i; this.cut = null; this.slow = true; } },
    /* one moment further, or back. A product whose lamp has not come on yet answers with its light first */
    step(d) { const N = marks.length - 1, at = Math.abs(this.v - this.goal) < .02 ? Math.round(this.goal) : null; if (at === null) { if (d !== Math.sign(this.goal - this.v)) this.goal = clamp(d > 0 ? Math.ceil(this.v) : Math.floor(this.v), 0, N); return; } if (d > 0 && waits(at)) { if (marks[at].s) marks[at].s.shot.hurry = true; return; } this.goal = clamp(at + d, 0, N); this.slow = true; } };
  const writing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && document.activeElement.type !== 'radio';
  /* a product is not left before its light has come on: a hand that is already leaving calls the light at once */
  const waits = m => { const s = marks[m]?.s, h = s && s.shot; return !h || calm ? false : h.s.two ? !(h.t >= .9) : s.id === 'chess' ? !(h.g > .5 || h.idle > 1.2) : false; };
  {
    addEventListener('resize', () => { if (hand.v === marks.length - 1) scrollTo(0, startTop); });      /* a keyboard that opens or closes leaves the form where it was */
    const L = { passive: true }, at_ = e => { const t = e.timeStamp, n = performance.now(); return t > 0 && t <= n + 1 && n - t < 2000 ? t : n; }, /* when the finger moved, not when the page heard of it: a busy phone hears late */ busy_ = () => !root.classList.contains('ready') || /menu|trying/.test(root.className);
    addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length > 1 || busy_()) { if (hand.g?.on) release(0); hand.g = null; return; } const f = e.target.closest?.('#start'); hand.slow = false; hand.g = { x: t.clientX, y: t.clientY, on: false, form: f, t0: at_(e), y0: t.clientY, s: [[at_(e), t.clientY]] }; }, L);
    const moved = (e, t) => { const g = hand.g; if (!g || g.dead || e.touches.length > 1) return; let d = g.side ? (g.x - t.clientX) * g.side : g.y - t.clientY;
      if (!g.on) { const dx = g.x - t.clientX; if (Math.hypot(dx, d) < (g.form ? .5 : 7)) return; if (Math.abs(dx) > Math.abs(d) * 1.4) { if (!(hall && EX && Math.round(hand.v) >= 5 && hand.v > 4.99 && hand.v < 5.01 + EX && !g.form)) { g.dead = true; return; } g.side = root.lang === 'ar' ? -1 : 1; }
        if (g.form) { if (g.form.scrollTop > 1 || d > 0 || writing()) { g.dead = true; return; } }
        const v = hand.v, m = Math.round(v), N = marks.length - 1; g.on = true; g.y = t.clientY; g.x = t.clientX; d = 0; hand.cut = null; g.v0 = v; g.rest = Math.abs(v - m) < .006; g.m = m; g.lo = Math.max(0, g.rest ? m - 1 : Math.floor(v)); g.hi = Math.min(N, g.rest ? m + 1 : Math.ceil(v)); g.wait = g.rest && waits(m); g.to = v; if (g.side) { g.lo = Math.max(5, g.lo); g.hi = Math.min(5 + EX, g.hi); g.s = [[at_(e), t.clientX * g.side]]; } }
      if (e.cancelable) e.preventDefault(); g.s.push([at_(e), g.side ? t.clientX * g.side : t.clientY]); if (g.s.length > 12) g.s.shift();
      const c = g.rest ? (d > 0 ? g.m : g.m - 1) : g.lo, f = d / (g.side ? W * .92 : (PASS[Math.max(0, c)] || [.6])[0] * H); g.to = clamp(g.v0 + f, g.lo, g.hi); if (g.wait && f > 0) { g.to = g.m + .05 * (1 - Math.exp(-f * 5)); if (marks[g.m].s) marks[g.m].s.shot.hurry = true; } }; addEventListener('touchmove', e => moved(e, e.touches[0]), { passive: false });
    const release = (vel, whole = 0) => { const g = hand.g; hand.g = null; if (!g || !g.on) return; const to = g.to, m = g.m, free = g.rest ? (to > m ? m : m - 1) === FREE : g.lo === FREE;
      if (free) { const go = Math.abs(vel) > .28 ? vel : Math.abs(whole) > .35 ? whole : 0; if (go && (go > 0 ? to > g.v0 : to < g.v0)) { hand.goal = go > 0 ? FREE + 1 : FREE; return; } } if (free) { let q = clamp(to + vel * 150 / (PASS[FREE][0] * H), FREE, FREE + 1); if (q > FREE + (to > g.v0 ? .84 : .96)) q = FREE + 1; else if (q < FREE + (to < g.v0 ? .16 : .05)) q = FREE; hand.goal = q; return; }      /* the silk stays where it is left */
      if (g.wait && to > m) hand.goal = m; else if (Math.abs(vel) > .22) hand.goal = g.rest ? (vel > 0 ? (to >= m - .002 ? g.hi : m) : (to <= m + .002 ? g.lo : m)) : vel > 0 ? g.hi : g.lo;
      else hand.goal = g.rest ? (to - m > .055 ? g.hi : to - m < -.055 ? g.lo : m) : to - g.lo > .5 ? g.hi : g.lo; };
    addEventListener('touchend', e => { const g = hand.g; if (!g || e.touches.length) return; const n = at_(e), t = e.changedTouches[0], y = g.side ? t.clientX * g.side : t.clientY; if (Math.abs(g.s[g.s.length - 1][1] - y) > 2) moved(e, t);      /* a busy phone may tell only where the finger came down and where it left */
      const S = g.s, gap = n - S[S.length - 1][0], i = Math.min(S.findIndex(q => n - q[0] < 110), S.length - 2), a = S[i]; release(gap < 90 && a ? (a[1] - y) / Math.max(16, n - a[0]) : 0, gap < 150 ? ((g.side ? g.s[0][1] : g.y0) - y) / Math.max(16, n - g.t0) : 0); }, L);
    addEventListener('touchcancel', () => release(0), L);
    /* a mouse or a trackpad: one turn, however strong, asks for one moment; a hand that keeps turning gets the next one a moment after the picture has arrived. The curtain is the exception: there the turn draws the cloth itself, and it stays where it is left */
    let spun = -1e4, peak = 0, way = 0, idle = 0, sum = 0, used = false; const free_ = d => hand.v > FREE && hand.v < FREE + 1 || hand.goal > FREE && hand.goal < FREE + 1 || d > 0 && hand.goal === FREE && Math.abs(hand.v - FREE) < .02 || d < 0 && hand.goal === FREE + 1 && Math.abs(hand.v - FREE - 1) < .02;
    addEventListener('wheel', e => { if (e.ctrlKey || busy_()) return; const N = marks.length - 1, f = e.target.closest?.('#start'), y = e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? H : 1); if (hand.v > N - .01 && f && (y > 0 || f.scrollTop > 1)) return;
      e.preventDefault(); if (!y) return; const t = e.timeStamp, d = Math.sign(y), a = Math.abs(y), fresh = t - spun > 170 || d !== way; if (fresh) { peak = sum = 0; used = false; } sum += a; const tail_ = a < peak * .8; peak = Math.max(peak, a); spun = t; way = d; if (calm) { if (fresh) hand.set(clamp(Math.round(hand.v) + d, 0, N)); return; }
      if (free_(d) && (fresh || hand.drew)) { hand.drew = true; hand.slow = false; hand.goal = clamp(hand.goal + clamp(y, -160, 160) / (H * 1.25), FREE, FREE + 1); clearTimeout(idle); idle = setTimeout(() => { hand.drew = false; if (hand.goal > FREE + (d > 0 ? .84 : .97)) hand.goal = FREE + 1; else if (hand.goal < FREE + (d < 0 ? .16 : .04)) hand.goal = FREE; }, 190); return; }
      if (!used && sum >= 8 || hand.rest > .38 && !tail_ && a >= 30) { used = true; hand.step(d); } }, { passive: false });
    addEventListener('keydown', e => { if (busy_() || writing() || e.altKey || e.ctrlKey || e.metaKey) return; const on_ = e.target.closest?.('a,button,input,label'), k = e.key, d = k === 'ArrowDown' || k === 'PageDown' || k === ' ' && !e.shiftKey && !on_ ? 1 : k === 'ArrowUp' || k === 'PageUp' || k === ' ' && e.shiftKey && !on_ ? -1 : 0, N = marks.length - 1; if (k === 'Home' || k === 'End') { e.preventDefault(); return hand.go(k === 'Home' ? 0 : N); } if (!d || on_ && on_.type === 'radio') return; if (hand.v > N - .01 && (d > 0 || form_.scrollTop > 1)) { e.preventDefault(); form_.scrollBy({ top: d * H * .5, behavior: 'smooth' }); return; } e.preventDefault(); if (!e.repeat || hand.rest > .3) hand.step(d); });
  }
  function advance(dt) {
    const h = hand, N = marks.length - 1; if (h.v > N) h.set(N);
    if (h.cut) { h.cut.t += dt / .28; if (h.cut.t >= 1 && !h.cut.done) { const { to } = h.cut; h.v = h.goal = to; h.vel = 0; h.cut.done = true; h.cut.t = 1; } if (h.cut.t >= 2.6) h.cut = null; }
    if (!h.g?.on && h.v === h.goal && h.rest > .1 && Math.abs(scrollY - h.put) > 6 && !writing()) { h.v = h.goal = Math.round(vOf(scrollY)); h.vel = 0; }      /* the status bar was touched, or a reader moved the page */
    const on = !!h.g?.on, to = on ? h.g.to : h.goal, d = to - h.v; h.rest = d || h.cut ? 0 : h.rest + dt;
    if (calm) h.v = to; else if (d) { const c = clamp(d > 0 ? Math.floor(h.v + 1e-6) : Math.ceil(h.v - 1e-6) - 1, 0, PASS.length - 1), free = c === FREE, R = (free ? (h.slow ? .62 : 5) : 1 / (PASS[c][1] * (on ? .62 : .80))) * Math.max(1, Math.abs(d)), T = on ? (free ? .07 : .09) : free ? .30 : .24;
      const o = 2 / T, x = o * dt, e = 1 / (1 + x + .48 * x * x + .235 * x ** 3), q = clamp(-d, -R * T, R * T), t = (h.vel + o * q) * dt; h.vel = (h.vel - o * t) * e; let r = h.v - q + (q + t) * e; if (d > 0 === r > to) { r = to; h.vel = 0; } h.hold = false; if (d > 0) { const z = stop_(c); if (z && h.v <= z && r > z) { h.hold = true; h.held[c - 1] = (h.held[c - 1] || 0) + dt; r = z; h.vel = 0; } } h.v = r; if (!on && Math.abs(to - r) < .0012) { h.v = to; h.vel = 0; } } else h.vel = 0;
    const y = yOf(h.v), form = h.v > N - 1; if ((form || h.v === h.goal && !on) && (!writing() || h.v !== h.goal || on)) { if (Math.abs(scrollY - y) > .6) scrollTo(0, y); h.put = scrollY; } return y;
  }
  /* what is drawn on the way. u goes from 0 to 1 between two moments; r cuts a part out of it.
     One rule for the whole show: nothing flies and nothing grows. The camera walks, a light goes down and another comes up, and words appear in their own place as if the light passed over them */
  const thread = (() => { const e = document.createElement('div'); e.id = 'thread'; e.innerHTML = '<svg><defs><linearGradient id="silk_"><stop offset="0" stop-color="#8f4a2c"/><stop offset=".35" stop-color="#e9b46c"/><stop offset=".5" stop-color="#fff0d6"/><stop offset=".68" stop-color="#e9b46c"/><stop offset="1" stop-color="#8f4a2c"/></linearGradient></defs><path/><path/></svg>'; $('#view').append(e); return e; })();
  const sm = t => t * t * (3 - 2 * t), vis = (e, o) => { o = Math.round(o * 1000) / 1000; if (e.o_ !== o) { e.style.opacity = e.o_ = o; e.style.visibility = o ? 'visible' : 'hidden'; } };

  /* ---------- the works ----------
     The tower, the ring and the chair stand in one room (room.js). It is drawn anew for every picture the screen shows, so the walk between two of them is as even as the screen itself, forwards and backwards, slow or fast.
     EYES: the lens, upright and wide. Without the room (no graphics chip, data saver, or before it has arrived) the pieces are photographs of it, and change through the dark */
  const EYES = { tall: { K: 5.6 / 2.5, sx: 0, sy: .185, r: 1170 / 2532 }, wide: { K: 1.2, sx: -.075, sy: 0, r: 1.6, g: 4.2 } };
  const io = (a, b, t) => { const x = clamp((t - a) / (b - a)); return .5 * (.5 - .5 * Math.cos(Math.PI * x)) + .5 * x * x * x * (x * (6 * x - 15) + 10); };
  function frame_(top) {
    const tall = kind === 'tall', r = EYES[tall ? 'tall' : 'wide'].r, w = Math.max(W, H * r), t = w / r, x = tall ? (W - w) / 2 : -clamp(.10 * w, 0, w - W), y = -Math.min(Math.max(0, t - H), Math.max(0, tall ? .135 * t - top : mix(.16 * t - top, .238 * t - top - .025 * H, clamp((t / H - 1.15) / .2)))), edge = clamp(W * .05, 20, 84) * .8;
    for (const id of WORKS) { const h = shots[id]; h.box = { w, h: t, x, y }; h.x = () => x; const c = h.cam.style; c.width = w + 'px'; c.height = t + 'px'; c.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; c.setProperty('--wy', Math.max(0, top - .135 * t - y).toFixed(1) + 'px'); c.setProperty('--wx', (tall ? 0 : Math.min(0, W - edge - x - .945 * w)).toFixed(1) + 'px'); }
    if (R) { const q = Math.min(devicePixelRatio || 1, 3, Math.sqrt(4.4e6 / (W * H))), cw = Math.round(W * q), ch = Math.round(H * q); if (R.canvas.width !== cw || R.canvas.height !== ch) { R.canvas.width = cw; R.canvas.height = ch; } drawn = ''; }
  }
  /* getting it: the room and the tower first, then the other pieces, then their views from along the walks */
  /* 'flat' and 'room' wait for the same thing on purpose: on a weak line both loaders are then busy with the room, and nothing less urgent takes its share of the line */
  let opened = null; const first_ = () => Promise.all([...shots.flat.words.map(paint), R ? opened || enterRoom() : place('flat')]); const enterRoom = () => { if (!R) return 0; const go_ = () => Promise.all([R.start(Math.min(W, H) <= 600), R.piece(0)]); return opened = go_().catch(() => sleep(1500).then(go_)).catch(() => { R.off = true; return Promise.all(WORKS.map(place)); }); }, piece_ = i => Promise.all([...shots[WORKS[i]].words.map(paint), R ? R.piece(i).catch(() => place(WORKS[i])) : place(WORKS[i])]);
  const walks_ = async () => { if (!R) return; await opened; if (!R.open) return; R.walks = true; const i = clamp(Math.round(hand.v) - 2, 0, 2); R.near(i, Math.min(2, i + 1), hand.v < 6.5 + EX); return R.fetchAll(); };
  if (R) { R.again = () => { enterRoom().then(yardly).then(() => Promise.all([R.piece(1), R.piece(2)])).then(walks_).then(() => hall && hall.ledge()); };
    R.canvas.addEventListener('webglcontextlost', () => setTimeout(() => { if (R.lost && !shots.yard.pics[0].on_) place('yard'); }, 1500)); }
  /* what the room shows now (null: it is not in use), and the picture that was last made of it */
  let scene = null, drawn = '';
  const set = (m, o) => { scene = { m, o: 1, day: [0, 0], lamp: [0, 0], off: 0, night: 0, windows: 1.1, soft: 0, slide: 1, ...o }; };
  /* the courtyard in the room's canvas. o how much of it is there, x how far the silk still covers it from the left */
  /* a phone keeps up to three copies of a canvas and may show any of them again while nothing is drawn (Safari does). So whatever comes to rest is drawn into all of them, or an old picture flickers through */
  const COPIES = 4, MELT = 16; let court_ = '', stood = 0, more = 0, more_ = 0, hold_ = 0;
  function courtyard(h, o, x) {
    const on = !!h && o > 0 && courts() && R.courtly, f = R && R.frame; if (h && h.gone !== on) { h.gone = on; h.cam.style.display = on ? 'none' : ''; h.o = -1; }
    if (!on) { if (court_) { court_ = ''; drawn = ''; f.style.zIndex = ''; f.style.transform = ''; inRoom_(1, 0); f.x_ = 0; vis(R.canvas, 0); } return false; }
    if (!court_) { f.style.zIndex = secs[h.n].i * 10 + 4; h.came = now; } vis(R.canvas, o); if ((f.x_ || 0) !== x) { f.x_ = x; f.style.transform = x ? `translate3d(${x}px,0,0)` : ''; inRoom_(R.q, x); }
    const [X, Y, w, t] = h.c, q = h.p.w, r = h.s.p.r / (1170 / 2532), map = [-X / w, -Y / t, W / w, H / t], lit = h.burn || [0, 0, 0, 0], key = map.map(v => v.toFixed(5)).join() + lit.map(v => v.toFixed(3)).join() + R.canvas.width; const first = !court_; if (key === court_) { if (R.q < 1 && ++stood > 2) { inRoom_(1); more = COPIES + MELT; } if (more > 0) { more--; R.yard({ map, lit }); if (more > COPIES) R.over((more - COPIES) / MELT); } return true; } stood = 0; more = COPIES; court_ = key; inRoom_(first && x === 0 && o < .01 ? 1 : Math.min(ease, COURT)); R.yard({ map, lit }); return true;
  }
  function develop(on) {
    if (!R) return; const o = on && scene && !R.lost ? scene.o : 0, was = R.canvas.o_; vis(R.canvas, o); if (!o) { drawn = ''; return; }
    const b = shots.flat.box, lean = calm || finger ? null : [M.x * .055, -M.y * .022], z = v => Math.round(v * 5000), key = [scene.m, ...scene.day, ...scene.lamp, scene.off, scene.night, scene.windows, scene.soft, scene.slide, ...(lean || [])].map(z).join(); if (key === drawn && !R.dirty && was) { if (R.q < 1 && ++stood > 2) { inRoom_(1, 0); more = COPIES + MELT; } if (more <= 0) return; more--; } else { inRoom_(key === drawn ? R.q : ease, 0); stood = 0; more = COPIES; } drawn = key;
    const t0 = performance.now(); R.draw({ ...scene, W, H, box: [b.x, b.y, b.w, b.h], eye: EYES[kind === 'tall' ? 'tall' : 'wide'], lean, wide: kind === 'tall' ? 1 : 1.16 }); if (more > COPIES) R.over((more - COPIES) / MELT); R.cost = performance.now() - t0;
  }
  /* the gallery (hall.js) in the same canvas. g: 1 the visitor is in it or leaving it, 2 he is coming in from the chair */
  let hung = false, asked_ = -9; const unhang = () => { hung = false; hall.leave(); drawn = ''; };
  function gallery(g, C, c, u, dt, real) {
    const go = g === 1 && c === 5 && C === 5 + EX ? u : 0, come = g === 2 ? (u - DUSK) / (1 - DUSK) : 1, dark = hand.cut ? (hand.cut.t < 1 ? sm(hand.cut.t) : 1 - sm(clamp((hand.cut.t - 1) / 1.6))) : 0; if (!hung) { hung = true; drawn = ''; hall.again(); }
    if (R && R.halls) { inRoom_(ease, 0); vis(R.canvas, 1 - ss(.46, .56, go)); } else { if (R) vis(R.canvas, 0); if (R && R.open && !R.lost && !R.off && now - asked_ > 2) { asked_ = now; hall.ledge(); } }
    hall.show({ v: g === 2 ? 0 : go ? EX : hand.v - 5, come, go, dark, dt, now, lean: calm || finger ? null : [M.x * .10, -M.y * .03] });
  }
  /* the hand has to feel an answer at once, so half of the camera's soft start is taken out again */
  const pace = (() => { const e = t => .5 * (.5 - .5 * Math.cos(Math.PI * t)) + .5 * t * t * t * (t * (6 * t - 15) + 10), T = [0]; for (let i = 1; i <= 200; i++) { let a = 0, b = 1; for (let k = 0; k < 22; k++) { const m = (a + b) / 2; e(m) < i / 200 ? a = m : b = m; } T.push(b); } return t => { const x = clamp(t) * 200, i = Math.min(199, Math.floor(x)); return mix(t, mix(T[i], T[i + 1], x - i), .5); }; })();
  /* the services: one is open at a time on an upright screen. The list is laid out once, and then only slides into its new place */
  const services = n => { if (yard.n_ === n) return; const li = yard.li, all = [...$$('.svc h2,.svc .aim', yard.pane), ...li], slides = yard.n_ !== undefined && kind === 'tall' && !calm && yard.shot.on, y0 = slides ? all.map(e => e.getBoundingClientRect().top) : null; yard.n_ = n; for (const e of all) if (e.go_) { e.go_.cancel(); e.go_ = null; } li.forEach((x, i) => x.classList.toggle('on', i === n)); if (!slides) return;
    all.map(e => { return e.getBoundingClientRect().top; }).forEach((y, i) => { const d = y0[i] - y; if (Math.abs(d) > .5) all[i].go_ = all[i].animate([{ transform: `translate3d(0,${d.toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 680, easing: 'cubic-bezier(.4,.05,.15,1)', id: 'slide' }); }); };

  /* the words: [what, the way it comes on, from-to of that way, the way it leaves on, from-to]. They come on under a light that passes over them in the direction they are read, and leave by going dark */
  let WORDS = null;
  const words = () => { const p = id => secs.find(s => s.id === id).pane, q = (id, x) => $(x, p(id)), l = $$('.first .ln', p('wheel')), L_ = 'letter', say = $$('.say', p(L_)), S = -1;
    WORDS = [[l[0], S, 0, 1, [0, .26]], [l[1], 0, [.10, .86], 1, [.03, .30]], [q('wheel', '.lead'), 0, [.52, 1], 1, [0, .24]], [q('wheel', '.btn'), 0, [.62, 1], 1, [0, .22]], [q('wheel', '.hint'), S, 0, 0, [0, .24]],
      ...WORKS.map((id, i) => [p(id), i + 1, [.86, .985], i + 2, [0, .20]]),
      ...(hall ? [[q('hall', 'h2'), 4, [.74, .98], 5, [0, .24]], [q('hall', '.lead'), 4, [.82, 1], 5, [0, .22]], [q('hall', '.tag'), 4, [.86, 1], 5, [0, .20]]] : [[q('fay', 'h2'), 4, [.66, .94], 5, [0, .26]], [q('fay', '.lead'), 4, [.72, .98], 5, [0, .25]], [q('fay', '.lead~p:not(.tag)'), 4, [.76, 1], 5, [0, .24]], [q('fay', '.btn'), 4, [.80, 1], 5, [0, .22]], [q('fay', '.tag'), 4, [.84, 1], 5, [0, .20]]]),
      [q('silk', '.t1 h2'), 5, [.62, 1], 6, [0, .34]], [q('silk', '.t2 h2'), 6, [.30, .92], 7, [.02, .16]], [q('silk', '.t2 .lead'), 6, [.56, 1], 7, [.02, .14]],
      [p('yard'), 7, [0, .02], 11, [0, .24]],
      [q(L_, '.who'), 11, [.54, .82], 13, [0, .34]], [$('.hush', say[0]), 11, [.66, .92], 12, [0, .26]], [$('.voice', say[0]), 11, [.74, 1], 12, [0, .32]], [$('.hush', say[1]), 12, [.30, .72], 13, [0, .26]], [$('.voice', say[1]), 12, [.46, 1], 13, [0, .32]],
      [q(L_, '.shake'), 13, [.34, .86], 14, [0, .40]], [q(L_, '.l h2'), 13, [.50, 1], 14, [0, .30]], [q(L_, '.poem'), 14, [.28, .36], 15, [0, .26]],
      [q('chess', 'h2'), 15, [.66, .96], 99], [q('chess', '.lead'), 15, [.74, 1], 99], [q('chess', '.btn'), 15, [.80, 1], 99]
    ].filter(w => w[0]).map(([e, a, r, b, g]) => { e.classList.add('pt'); const box = e.closest('[data-in]'); return { e, a, r, b, g, k: e.classList.contains('hush') ? .66 : e.classList.contains('tag') ? .86 : 1, pass: !/^(IMG|A|BUTTON)$/.test(e.tagName) && !e.matches('.pin,.who,.poem'), box: box && box !== e ? box : null }; });
    for (const w of WORDS) if (w.box) w.box.classList.add('pt'); };
  function say(c, u) {
    if (!WORDS) words(); const lit = new Set(), all = new Set();
    for (const w of WORDS) { if (w.box) all.add(w.box); let o = 0, m = 1;
      if (c === w.a) { m = clamp((u - w.r[0]) / (w.r[1] - w.r[0])); o = w.pass ? ss(0, .22, m) : sm(m); } else if (c === w.b) o = 1 - ss(0, 1, clamp((u - w.g[0]) / (w.g[1] - w.g[0]))); else if (c > w.a && c < w.b) o = 1;
      if (w.pass) { const on = o > 0 && m < 1; if (w.on !== on) w.e.classList.toggle('pass', w.on = on); if (on) w.e.style.setProperty('--m', sm(m).toFixed(3)); }
      vis(w.e, o * w.k); if (o && w.box) lit.add(w.box); }
    for (const b of all) vis(b, lit.has(b) ? 1 : 0);
  }
  const state = (e, v) => { if (e.st_ !== v) e.dataset.st = e.st_ = v; };
  const real_ = i => !!R && R.ready(i), low = (h, x) => { x = x.toFixed(2); if (h.low_ !== x) h.el.style.setProperty('--dusk', h.low_ = x); };      /* the light falling off under the sentence, on short screens */
  /* a piece that is still on its way to the visitor. The walk to it then stops for a moment in its dark part and goes on by itself (see advance): never another kind of transition. After six seconds, or when it cannot come at all, the still pictures take over */
  const IN_ = .44, coming_ = i => !!R && !R.lost && !R.off && !R.ready(i) && (hand.held[i] || 0) < 6, stop_ = c => c === 1 && coming_(0) ? 1.30 : (c === 2 || c === 3) && R && R.ready(c - 2) && coming_(c - 1) ? c + .42 : 0;
  const word = (h, w) => { w = w.toFixed(3); if (h.w_ !== w) { h.words[1].style.setProperty('--w', h.w_ = w); dim(h.words[1], +w ? 1 : 0); } };
  const own = h => { h.own = true; h.k = WORKS.indexOf(h.id); for (const w of h.words) { w.classList.add(w === h.words[1] ? 'lit' : 'ask'); h.cam.append(w); } };
  const inRoom = (h, on) => { if (h.real !== on) { h.real = on; h.el.classList.toggle('open', on); if (on) for (const p of h.pics) dim(p, 0); } };
  /* one of the three works, standing. It is seen by day with its question; then the day goes, the lamp falters and comes up, its shadow comes into focus, and the answer is written. h.t runs from 0 to 1 by itself */
  function stand(h, dt, still) {
    const i = h.k, real = real_(i), T = real ? 3.3 : 2.2, go = (v, on, a) => calm ? +on : clamp(v + (on ? dt / a : 0)); h.read = (h.read || 0) + (still ? dt : 0); h.t = go(h.t, h.hurry || h.read > (h.seen ? .3 : 1.3), h.hurry ? T * .62 : T); if (h.t >= .9) h.seen = true; const t = h.t, day = 1 - ss(0, .15, t), f = clamp((t - .30) / .68); inRoom(h, real);
    if (real) { const l = t < .21 ? 0 : t < .235 ? .45 : t < .262 ? 0 : t < .285 ? .26 : t < .30 ? .03 : .06 + .94 * io(0, .72, f); set(i, { day: [i, day], lamp: [i, l], night: l ? .2 + .8 * l : 0, windows: t >= 1 ? 1.1 : io(.05, 1, f) * 1.1, soft: 3.1 * (1 - ss(0, .66, f)), slide: io(.42, 1, f) }); }
    else { scene = null; dim(h.pics[0], day); dim(h.pics[1], catches((t - .17) / .40)); }
    dim(h.words[0], day); word(h, real ? ss(.66, 1, t) : ss(.50, 1, t)); if (h.w_ > 0) dim(h.words[1], 1); low(h, ss(.60, .85, t));
  }
  /* the way from one work to the next, u from 0 to 1: the camera walks from the lamp-lit A to B in the morning. Coming back from a B that was already lit, its lamp goes down first; and A is always found with its lamp on */
  function walk(A_, B_, u) {
    const i = A_.k, back = B_.t > .3, b = back ? ss(.84, .99, u) : 0; A_.t = 1; A_.seen = true; low(A_, 1 - ss(.04, .30, u)); low(B_, b); word(A_, 1); dim(A_.words[1], 1 - ss(0, .16, u)); dim(A_.words[0], 0); dim(B_.words[0], back ? 0 : ss(.80, .99, u)); if (back) { word(B_, 1); dim(B_.words[1], b); } else word(B_, 0);
    const both = real_(i) && (real_(i + 1) || coming_(i + 1)); inRoom(A_, both); inRoom(B_, both);
    if (both) { const t = pace(u), on = 1 - io(.10, .74, t), d = io(.46, 1, t); set(i + io(0, 1, t), { day: [i + 1, d * (1 - b)], lamp: b ? [i + 1, b] : [i, on], off: b ? 0 : .9 * io(0, .74, t), night: b ? .2 + .8 * b : (.2 + .8 * on) * (1 - d) }); return [1, 1]; }
    const a = 1 - ss(0, .44, u), c = ss(.54, 1, u); scene = null; dim(A_.pics[1], 1); dim(A_.pics[0], 0); dim(B_.pics[0], 1 - b); dim(B_.pics[1], b); return [a, c];
  }
  /* the way in from the opening is the second half of that same walk: the sunset goes, and out of the dark the camera walks along the wall to the tower, as it does to the ring and to the chair. The way out to the villa: a few steps on, into the dark */
  function enter(B_, u) {
    const back = B_.t > .3, b = back ? ss(.84, .99, u) : 0, real = real_(0), t = clamp((u - .30) / .70); inRoom(B_, real); low(B_, b); dim(B_.words[0], back ? 0 : ss(.80, .99, u)); if (back) { word(B_, 1); dim(B_.words[1], b); } else word(B_, 0);
    if (real) { const w = mix(IN_, 1, t), d = io(.46, 1, w), o = ss(.26, .40, u); set(io(0, 1, w) - 1, { o, day: [0, d * (1 - b)], lamp: [0, b], night: b ? .2 + .8 * b : .2 * (1 - d) }); return o; }
    const o = ss(.54, 1, u); scene = null; dim(B_.pics[0], 1 - b); dim(B_.pics[1], b); return o;
  }
  const DUSK = .60;      /* here, in the dark, the room of the three pieces becomes the room of the gallery */
  function leave(A_, u) {
    const real = real_(2), t = clamp(u / .62); A_.t = 1; A_.seen = true; inRoom(A_, real); low(A_, 1 - ss(.04, .30, u)); word(A_, 1); dim(A_.words[1], 1 - ss(0, .16, u)); dim(A_.words[0], 0);
    if (real) { const on = 1 - io(.05, .95, t), o = hall ? 1 : 1 - ss(.54, .64, u); set(2 + .365 * t ** 1.7, { o, lamp: [2, on], off: .9 * io(0, 1, t), night: (.2 + .8 * on) * (hall ? 1 - ss(.34, .58, u) : 1) }); return hall ? +(u < DUSK) : o; }
    const o = 1 - ss(0, .46, u); scene = null; dim(A_.pics[1], 1); dim(A_.pics[0], 0); return o;
  }
  let owner = null, still_ = false, veil_ = 0, back_ = 0; const form_ = $('#start');
  function show(dt, real) {
    if (!marks.length) return; sy = advance(real);
    /* a chip that cannot keep up gets a smaller part of the canvas to draw on, stretched over the screen (see on_). The canvas itself is never given another size on the way: that stopped the picture just as a place had arrived.
       beat: how often this screen asks for a picture. In a phone's battery saver that is 30 times a second, and then 33 ms is not slow */
    beat += clamp(real - beat, -.002, .0004);
    if (settled && !jobs.length && !(R && R.waiting)) { if (hand.v !== hand.goal || hand.g?.on || busy) slow = slow * .96 + (real > beat * 1.45 ? .04 : 0); if (slow > .5 && ease > .62 && now - eased > 2) { ease = Math.max(.62, ease * .82); slow = 0; eased = now; dirty = true; } }
    const v = hand.v, N = marks.length - 1, C = Math.min(N - 1, Math.floor(v + 1e-4)), c = C <= 5 ? C : C < 5 + EX ? 5 : C - EX; let u = v - C; if (u < .0008) u = 0; const A_ = marks[C].s, B_ = u ? marks[C + 1].s : null, a = A_, b = B_ && B_ !== A_ ? B_ : null, L_ = locate(sy), r = (p, q) => clamp((u - p) / (q - p)), cd = Math.min(.12, real);
    where(L_); /* pictures are handed to the graphics chip while nothing moves, or a hand would feel it */ const quiet = root.classList.contains('opening') && !root.classList.contains('ready') ? false : !root.classList.contains('ready') || hand.rest > .12 && !hand.g?.on; if (quiet || hand.v < 1 || hand.hold) { const t = performance.now(); let n = 0; do { if (R && R.waiting) R.pump(); else if (jobs.length) jobs.shift()(); else break; } while (++n < 5 && performance.now() - t < 4); } const k = L_.k, curtain = c === 7 && cloth && !lost && !calm && k > 0 && k < 1, past = C === N - 1 && u >= 1 || v >= N;
    stage = curtain ? (k >= .5 ? b.i : a.i) : b && u > .5 ? b.i : a.i;
    if (R && hand.v === hand.goal) { const i = clamp(a.i - 1, 0, 2), by = v < 6.5 + EX, at = i + (by ? 0 : 3); if (R.at_ !== at) { R.at_ = at; R.near(i, Math.min(2, i + 1), by); } }
    let free_ = !root.classList.contains('ready') || calm ? 99 : hand.rest > .22 ? 1 : 0; const may = (need, up) => need || !up || free_-- > 0;      /* what lies ahead is unpacked one thing at a time, and only while nothing moves */
    for (const s of secs) { const h = s.shot, on = s === a || s === b, near = Math.abs(s.i - a.i) <= 1, kept = on || Math.abs(s.i - a.i) <= 2; if (h.s.two && !h.own) own(h); if (h.kept !== kept && may(on, kept)) { h.kept = kept; h.el.style.display = kept ? '' : 'none'; } if (h.on !== on) { h.on = on; dirty = true; if (!on) { h.hurry = false; if (h.s.two || s.id === 'yard') for (const x of s.beats) state(x.el, 'pre'); if (s.i > a.i) { h.t = h.read = h.top = 0; h.eve = 0; h.view = null; h.r = h.g = 0; h.lit = [0, 0, 0, 0]; } if (h.sh && h.sh.classList.contains('shade')) dim(h.sh, 0); } }
      /* the places next door are kept ready: there already, but too faint to see, so nothing has to be unpacked when the hand moves */
      { const w = on ? 2 : near && settled && !h.s.two ? 1 : 0; if (h.warm !== w && may(w !== 1 || h.warm === 2, true)) { h.warm = w; h.el.style.visibility = w ? 'visible' : 'hidden'; if (w === 1) { h.el.style.opacity = h.o = .004; for (const x of [...h.pics, ...h.lamps]) if (!(x.o_ > .004) && x !== h.pics[0] && !x.classList.contains('still')) dim(x, .004); } else if (!w) h.o = -1; } }
      const show_ = Math.abs(s.i - a.i) <= 1; if (s.near !== show_ && may(on, show_)) { s.near = show_; s.pane.style.display = show_ ? '' : 'none'; } }
    const A = a.shot, B = b && b.shot, op = [1, 1];
    if (v < N - .5 && form_.scrollTop) form_.scrollTop = 0;
    /* the ways: what goes dark and what comes up */
    const early = b && A.s.two && A.t < .9 && u < .07; if (early) stand(A, cd, true), op[1] = 0;      /* a hand that leaves before the lamp has come on: the piece stays, and hurries */
    else if (b && !curtain) { if (c === 1) op[0] = 1 - ss(0, .34, u), op[1] = enter(B, u); else if (c === 2 || c === 3) [op[0], op[1]] = walk(A, B, u); else if (c === 4) op[0] = leave(A, u), op[1] = hall ? +(u >= DUSK) : ss(.56, 1, u); else if (c === 5 && hall) op[0] = u < .56 ? 1 : 0, op[1] = ss(.52, 1, u); else if (c === 7) op[1] = cloth && !calm && k <= 0 ? 0 : sm(u); else op[0] = 1 - ss(0, .42, u), op[1] = ss(.52, 1, u); }
    else if (A.s.two) stand(A, cd, !hand.g?.on && !hand.vel);
    for (const h of [A, B]) if (h) { const z = secs[h.n].i * 10; if (h.z_ !== z) h.el.style.zIndex = h.z_ = z; }
    const lit = (s, first) => { const h = s.shot, p = s === L_.s ? L_.p : first ? 1 : 0;
      if (h.s.two) return;
      if (s.id === 'fay') { if (first) h.read = (h.read || 0) + (u < .1 ? cd : 0); h.eve = calm ? 1 : clamp((h.eve || 0) + (first && h.read > 1.3 ? cd / 2.4 : 0)); h.m = ss(0, 1, h.eve); dim(h.pics[1], h.m); }
      else if (s.id === 'yard') { const n = first ? c - 8 : 0, e = 1 - Math.exp(-cd * 3.4), here = first || k > .95 && c === 7 && !!b, q = first && !b ? sm(u) : 0, V0 = VIEW[here ? n : 0], V1 = VIEW[Math.min(3, (here ? n : 0) + (first && !b ? 1 : 0))], tall = kind === 'tall', P1 = tall && here ? aim(h, V1) : null, to = tall ? (here ? aim(h, V0).map((x, i) => mix(x, P1[i], q)) : aim(h, VIEW[3])) : null, at = first && !b && u > .42 ? n + 1 : n; h.for_ = here ? (h.for_ || 0) + cd : 0;
        /* the camera follows in two soft steps, one behind the other: it sets off gently, arrives gently, and cannot go past the place it is going to. Slowly while the court is entered, close to the hand after that */
        if (!tall) h.view = h.v1 = null; else { const bk = [W, H, h.box.w, h.box.h, h.box.y].join(), g = 1 - Math.exp(-cd * mix(4, 24, ss(.9, 2, h.for_))), near = p => p.every((x, i) => Math.abs(x - to[i]) < (i < 2 ? .02 : 2e-5)); if (calm || h.view && h.bk !== bk) h.view = h.v1 = to; else { const p = h.view || aim(h, VIEW[3]), p1 = h.view && h.v1 || p; h.v1 = p1.map((x, i) => x + (to[i] - x) * g); h.view = p.map((x, i) => x + (h.v1[i] - x) * g); if (near(h.view) && near(h.v1)) h.view = h.v1 = to; } h.bk = bk; }
        h.lit = h.lit.map((x, i) => calm ? +(here && i <= at) : clamp(x + (here && i <= at ? cd / 1.05 : -cd / .45))); h.floor = catches(h.lit[3]); h.glow = (h.glow || [0, 0, 0, 0]).map((x, i) => x + ((at === 3 || i === at || kind !== 'tall' ? 1 : .20) - x) * (calm ? 1 : e));
        h.burn = h.lit.map((x, i) => (i === 3 ? h.floor : catches(x)) * h.glow[i]); if (!h.gone) h.lamps.forEach((x, i) => dim(x, Math.max(.004, h.burn[i]))); services(at); }
      else if (s.id !== 'letter' && s.id !== 'hall') pose(h, p, cd, first || u > .55); };
    lit(a, true); if (b) lit(b, false); if (!A.s.two) camera(A, a === L_.s ? L_.p : 1, 0); if (B && !B.s.two) camera(B, 0); { const w = A.s.two || !!B && B.s.two, g = hall && (A.id === 'hall' ? 1 : B && B.id === 'hall' && u >= DUSK ? 2 : 0); if (g) gallery(g, C, c, u, cd, real); else { if (hung) unhang(); if (w || !court_) develop(w); } }
    fade(A, op[0]); if (B) fade(B, op[1]);
    for (const [h, o] of [[A, op[0]], [B, op[1]]]) if (h && h.sh) dim(h.sh, curtain && h === B ? ss(.62, .95, k) : curtain && h.id === 'silk' ? 1 - ss(.35, .62, k) : o);
    /* the villa goes dark, one thread of its evening light stays, and the silk comes up out of it */
    { const t = c === 5 && b ? ss(.10, .30, u) * (1 - ss(.62, .84, u)) : 0; vis(thread, t); if (t) { const n = 24, g = sm(r(.08, .56)), loose_ = (1 - sm(r(.12, .64))) * .06 * H, p = []; for (let i = 0; i <= n; i++) { const x = i / n; p.push(`${((1 - x) * W).toFixed(1)} ${(H * .46 + (Math.sin(x * 5.2 + now * 1.2 + u * 3) * .7 + Math.sin(x * 11 - now * 1.5) * .3) * loose_ * Math.sin(Math.PI * Math.min(1, x * .9 + .05)) + Math.sin(x * 9 + now * 2) * .8).toFixed(1)}`); } const d = 'M' + p.join('L'); for (const e of thread.querySelectorAll('path')) { e.setAttribute('d', d); e.setAttribute('pathLength', 100); e.style.strokeDashoffset = (100 - g * 100).toFixed(1); } } }
    tint(false); dim(night, hand.cut ? (hand.cut.t < 1 ? sm(hand.cut.t) : 1 - sm(clamp((hand.cut.t - 1) / 1.6))) : 0);
    /* the words */
    if (root.classList.contains('ready')) { say(c, u && !b && c === 5 ? 0 : u); for (const s of [a, b]) if (s) { if (s.shot.s.two) state(s.beats[0].el, s.shot.t >= .80 ? 'in' : 'pre'); else if (s.id === 'yard') for (const x of s.beats) state(x.el, s === a || c === 7 && (curtain ? k > .88 : u > .6) ? 'in' : 'pre'); else if (s.id === 'letter') for (const x of $$('.poem p', s.pane)) state(x, c === 15 || c === 14 && u > .34 ? 'in' : 'pre'); } if (a.id === 'silk' && c < 7) for (const x of yard.beats) state(x.el, 'pre'); }
    const day = h => h.t < .08; inked(c === 1 ? (u > .80 && day(B) ? 'dark' : 'light') : c === 2 || c === 3 ? (b ? u > .80 && day(B) : day(A)) ? 'dark' : 'light' : c === 4 ? (!b && day(A) ? 'dark' : 'light') : c === 11 ? (u > .74 ? 'dark' : 'light') : c > 11 && c < 15 || c === 15 && u < .26 ? 'dark' : 'light');
    /* the curtain uncovers the next place as far as the cloth has gone */
    let x = 0; if (curtain) { cloth.pose(k, now, fx.width / fx.height); let q = clamp((cloth.eL[3] + cloth.eR[3]) / 2 / (W / H)); if (Math.max(...cloth.eL) / (W / H) <= 0) q = 0; if (Math.min(...cloth.eR) / (W / H) >= 1) q = 1; x = Math.round(q * W); }
    if (curtain || yard.shot.x_) { const h = yard.shot; if (!curtain) x = 0; if (h.x_ !== x) { h.x_ = x; h.el.style.transform = x ? `translate3d(${x}px,0,0)` : 'none'; h.el.firstElementChild.style.transform = x ? `translate3d(${-x}px,0,0)` : ''; } }
    /* while the visitor rests on the last words before the silk falls, both canvases are already awake behind it, too faint to see: switched on at the first touch, they cost the first moments of the fall */
    const wakes = c === 7 && k <= 0 && !calm && !lost && !!cloth && (owner === 'silk' || !u && hand.rest > .3);
    { const y = yard.shot, h = A.id === 'yard' ? A : B && B.id === 'yard' ? B : null; if (wakes) { if (!court_) { y.view = y.v1 = kind === 'tall' ? aim(y, VIEW[3]) : null; y.burn = null; camera(y, 0); } courtyard(y, .004, 0); } else courtyard(h, h ? (h === A ? op[0] : op[1]) : 0, curtain && h ? x : 0); }
    if (!gl) return; if (calm) turn = 0; else { speed += ((day && now - liveAt > 1.5 ? .175 : 0) - speed) * (1 - Math.exp(-dt * .9)); turn = (turn + dt * speed) % (Math.PI * 200); }
    /* the moving layer belongs to one place at a time */
    const live = s => s && LIVE.includes(s.id), w = lost || past ? null : curtain ? b : live(a) && op[0] > 0 ? a : live(b) && op[1] > 0 ? b : null;
    if (wakes) { if (owner !== 'silk') { owner = 'silk'; fx.style.visibility = 'visible'; fx.style.opacity = .004; fx.style.zIndex = 65; on_(Math.min(ease, SILK)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); cloth.pose(.03, now, W / H); cloth.draw(W / H, DYE); soft.end(); cloth.pose(0, now, W / H); } return; }
    if (w !== owner) { if (still_ && !curtain) back_ = 3; else if (!back_ || curtain) { fx.style.opacity = ''; back_ = 0; } still_ = false; owner = w; dirty = true; fx.style.visibility = w ? 'visible' : 'hidden'; fx.style.zIndex = w ? (curtain ? 65 : w.i * 10 + 5) : 0; } if (!w) return; if (back_ && !--back_) fx.style.opacity = ''; if (back_) { fx.style.opacity = 0; dirty = true; }
    /* the fountain's water stands still while the courtyard goes dark: nobody sees it move there, and the way to the next place stays free */
    { const s_ = w === a && w.id === 'yard' && !!b && w.shot.for_ > 1.6 && !calm; if (s_) { fx.style.opacity = op[0]; if (!still_) { hold_ = now; more_ = COPIES; } still_ = true; if (more_-- <= 0) return; const t = now; now = hold_; on_(ease); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); moving(w.shot, 1); soft.end(); now = t; return; } if (still_) { still_ = false; fx.style.opacity = back_ ? 0 : ''; dirty = true; } }
    /* two late pictures in a row while the silk falls: it goes on a little softer, at once */
    if (curtain) { late_ = real > beat * 1.6 ? late_ + 1 : 0; if (late_ > 1 && SILK > .45) { SILK = Math.max(.45, SILK * .86); late_ = 0; } }
    if (dirty || busy || curtain) more_ = COPIES; else if (more_-- <= 0) return; if (rise && !root.classList.contains('ready') && !root.classList.contains('opening')) { if (now < veil_) return; veil_ = now + .5; }      /* nobody sees the wheel behind the loading screen: the chip is left to the door */
    dirty = false; on_(curtain ? Math.min(ease, SILK) : ease);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); busy = false;
    if (curtain) { pass('shade', null, {}, q => { gl.uniform1fv(q.eL, cloth.eL); gl.uniform1fv(q.eR, cloth.eR); gl.uniform1f(q.asp, W / H); }); cloth.draw(W / H, DYE); } else busy = moving(w.shot, w.shot.o); soft.end();
  }
  const day_ = () => day;
  function frame(ms) {
    requestAnimationFrame(frame); const real = Math.min(.3, (ms - last) / 1000 || .016), dt = Math.min(.05, real); last = ms; if (document.hidden || root.classList.contains('trying')) return; now += dt;     const e = 1 - Math.exp(-dt * 2.6); M.x += (M.tx - M.x) * e; M.y += (M.ty - M.y) * e; show(dt, real);
  }
  /* ---------- sound: made here, silent until asked ---------- */
  const sound = { on: false, ctx: null, to(id) { if (!this.ctx) return; const t = this.ctx.currentTime, L = { wheel: [.20, 0], silk: [.03, .05], flat: [0, .05], ring: [0, .05], chair: [0, .05], fay: [.09, .03], hall: [0, .05], yard: [.13, .03], letter: [.04, .035], chess: [0, .06], start: [0, .03] }[id] || [0, 0]; this.w.gain.setTargetAtTime(this.on ? L[0] : 0, t, 1.1); this.d.gain.setTargetAtTime(this.on ? L[1] : 0, t, 1.6); },
    toggle() { this.on = !this.on; if (!this.ctx) { const c = this.ctx = new (window.AudioContext || webkitAudioContext)(), len = c.sampleRate * 6, b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = (l + .035 * (Math.random() * 2 - 1)) / 1.02; x[i] = l * 3.2; } for (let i = 0; i < 8000; i++) x[i] = x[i] * i / 8000 + x[len - 8000 + i] * (1 - i / 8000);
        const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 6 - 8000 / c.sampleRate; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 720; f.Q.value = .35; this.w = c.createGain(); this.w.gain.value = 0; s.connect(f).connect(this.w).connect(c.destination); s.start();
        const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .17; lg.gain.value = 260; lf.connect(lg).connect(f.frequency); lf.start(); this.d = c.createGain(); this.d.gain.value = 0; const lp = c.createBiquadFilter(); lp.frequency.value = 420; this.d.connect(lp).connect(c.destination); for (const q of [73.4, 110, 146.8, 220.5]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = q; g.gain.value = .28; o.connect(g).connect(this.d); o.start(); } }
      this.ctx.resume(); this.to(root.dataset.now); return this.on; } };

  let like_ = () => go('start');
  /* ---------- page controls ---------- */
  /* who moves with the keyboard sees where he stands; a finger or a mouse never does */
  addEventListener('keydown', e => { if (e.key === 'Tab') root.classList.add('keys'); }, true); addEventListener('pointerdown', () => root.classList.remove('keys'), true);
  const menu = $('#menu'), btn = $('#menuBtn'); const setMenu = o => { root.classList.toggle('menu', o); btn.setAttribute('aria-expanded', o); menu.inert = !o; if (o) $('a', menu).focus(); };
  btn.onclick = () => setMenu(!root.classList.contains('menu')); addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu')) { setMenu(false); btn.focus(); } });
  const go = id => { const s = secs.find(x => x.id === id); measure(); hand.go(s ? marks.findIndex(m => m.s === s) : marks.length - 1); };
  for (const a of $$('a[href^="#"]')) a.onclick = e => { e.preventDefault(); setMenu(false); go(a.getAttribute('href').slice(1)); };
  /* on a phone one service is open at a time: a touch on a name walks to it */
  secs.find(s => s.id === 'yard').li.forEach((e, i) => e.addEventListener('click', () => { if (kind !== 'tall' || e.classList.contains('on')) return; measure(); hand.go(marks.findIndex(m => m.s === yard) + i); }));
  const snd = $('#sound'); snd.onclick = () => { try { const o = sound.toggle(); snd.setAttribute('aria-pressed', o); } catch { snd.hidden = true; } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { M.tx = e.clientX / innerWidth * 2 - 1; M.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  /* the sample website opens here, inside this page */
  if ($('#tryBtn')) { const box = $('#try'), ifr = $('iframe', box), shut = () => { box.close(); };
  $('#tryBtn').onclick = () => { root.classList.add('trying'); box.showModal(); if (!ifr.src) { ifr.onload = () => box.classList.add('shown'); ifr.src = ifr.dataset.src; } };
  $('#tryClose').onclick = shut; box.addEventListener('close', () => { root.classList.remove('trying'); dirty = true; $('#tryBtn').focus({ preventScroll: true }); }); box.addEventListener('click', e => { if (e.target === box) shut(); }); } else $('#try')?.remove();


  /* the request for a call: three answers, written into one WhatsApp message */
  const call = $('#call'), wa = $('#wa');
  if (call && wa) {
    const note = $('#note'), name = $('#f-project'), L = call.dataset; like_ = w => { call.like_ = w.label; if (w.field) for (const r of call.elements.field) if (r.value === w.field) r.checked = true; put(); go('start'); };      /* he has seen a website of the gallery and wants one like it: the message says which, and his trade is already chosen */
    const put = () => { const d = new FormData(call), row = (l, v) => v ? l + ' ' + v : '';
      wa.href = wa.dataset.to + encodeURIComponent([L.hello, row(L.project, (d.get('project') || '').trim()), row(L.field, d.get('field')), row(L.like || '', call.like_ && L.like ? call.like_ : ''), row(L.time, d.get('time'))].filter(Boolean).join('\n')); };
    for (const n of ['input', 'change']) call.addEventListener(n, () => { put(); if (name.value.trim()) note.textContent = ''; });
    call.addEventListener('submit', e => e.preventDefault()); put();
    addEventListener('resize', () => { if (document.activeElement === name) setTimeout(() => name.scrollIntoView({ block: 'center' }), 60); });      /* a keyboard that opens never hides the box being written in */
    wa.addEventListener('click', e => { put(); if (!name.value.trim()) { e.preventDefault(); note.textContent = L.need; name.focus({ preventScroll: true }); } });
  }

  /* each line of a heading gets its own window to rise through */
  for (const h of $$('.t h2,.l h2')) { const parts = h.querySelector('span') ? [...h.children].map(e => ({ c: e.className, h: e.innerHTML })) : h.innerHTML.split(/<br\s*\/?>/i).map(t => ({ c: '', h: t })); h.innerHTML = parts.map((q, i) => `<span class="ln ${q.c}" style="--i:${i}"><span>${q.h}</span></span>`).join(' '); }
  menu.inert = true; addEventListener('resize', size); addEventListener('load', size); new ResizeObserver(() => { measure(); }).observe(document.body); size(); boot(); requestAnimationFrame(frame);
  if (gl) {
    fx.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; day = dusk = false; cloth = null; root.classList.remove('live'); fx.style.visibility = 'hidden'; fx.on_ = 0; });
    fx.addEventListener('webglcontextrestored', () => { gen++; for (const k in tex) delete tex[k]; for (const k in prog) delete prog[k]; initGL(); soft.reset(); lost = false; dirty = true;
      wheelLive(); wheelDusk(); if (!hall) water('fay'); water('yard'); load('king'); dark(); if (clothData) hang(); });
  }
  window.__stage = { secs, shots, tex, locate, get L() { return locate(sy); }, get sy() { return sy; }, get marks() { return marks; }, get stage() { return stage; }, room: R, get kind() { return kind; }, hall, get EX() { return EX; }, get live() { return day; }, get cloth() { return cloth; }, get jobs() { return jobs.length; }, pump() { if (jobs.length) jobs.shift()(); }, get loaded() { return !!(shots.chess.pics[0].on_) && (!gl || tex.king !== undefined && !Object.values(tex).includes(null)); }, gl, set turn(v) { turn = v; dirty = true; }, get turn() { return turn; }, set speed(v) { speed = v; }, jump(y) { hand.set(vOf(y)); scrollTo(0, y); sy = y; dirty = true; }, hand, get v() { return hand.v; }, now(v) { now = v; dirty = true; },
    get part() { return { SILK, COURT, fx: fxQ, room: R && R.q, ease, beat }; }, paint(id, k) { on_(fxQ); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); now += .016; turn += .003; if (id === 'curtain') { cloth.pose(k, now, fx.width / fx.height); pass('shade', null, {}, u => { gl.uniform1fv(u.eL, cloth.eL); gl.uniform1fv(u.eR, cloth.eR); gl.uniform1f(u.asp, W / H); }); cloth.draw(W / H, DYE); } else { camera(shots[id], k); moving(shots[id], 1); } soft.end(); dirty = true; } };
})();
