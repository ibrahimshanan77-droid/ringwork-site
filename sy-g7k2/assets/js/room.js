/* a softer picture for a chip that cannot keep up: it is drawn small beside the canvas and laid over the whole of it in the same stroke. The canvas and its place on the page never change, so the two can never be seen apart (an iPhone shows a stretched canvas a moment before or after its new picture) */
window.__soft = (gl, deep, back) => { let W = 0, H = 0, f, t, d, p, b, u, on = false; const cv = gl.canvas;
  return { reset() { W = 0; p = null; },
    begin(q) { on = q < 1; if (!on) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); return; }
      if (W !== cv.width || H !== cv.height) { if (W) { gl.deleteTexture(t); gl.deleteFramebuffer(f); if (d) gl.deleteRenderbuffer(d); } W = cv.width; H = cv.height; t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (deep) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } }
      if (!p) { p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;uniform vec2 s;varying vec2 u;void main(){u=a*s;gl_Position=vec4(a*2.-1.,0.,1.);}'], [gl.FRAGMENT_SHADER, 'precision mediump float;varying highp vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=texture2D(t,u)*k;}']]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); u = { s: gl.getUniformLocation(p, 's'), t: gl.getUniformLocation(p, 't'), k: gl.getUniformLocation(p, 'k') }; b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); back(); }
      this.w = Math.round(W * q); this.h = Math.round(H * q); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, this.w, this.h); },
    end() { if (!on) return; on = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); this.lay(1); },
    /* the small picture once more, thinly, over the sharp one: so that it melts into it */
    over(k) { if (!p || !W || !this.w || on) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.lay(k); },
    lay(k) { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u.t, 0); gl.uniform1f(u.k, k); gl.uniform2f(u.s, (this.w - .5) / W, (this.h - .5) / H); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); back(); } }; };
/* Ringwork Syria: the room of the works.
   The tower, the ring and the chair stand in one room. Its light was worked out once, in 3D, and is kept here in parts: the morning, the lamp, and what is left of the night.
   This file puts the room together again for every picture the screen shows, so the camera can stand anywhere and the lamps can burn at any strength. Nothing has to be opened while a hand is moving.

   Sizes are in the room's own unit. x runs along the wall (the pieces stand at 0, G and 2G; G is 3.7, a little more on wide screens, so that the next stand waits outside the picture), y into the wall (the wall is y = 0), z up (the top of a stand is z = 0) */
window.Room = (canvas, base) => {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const STEP = 3.7, YP = -1.3, FAR = 5.6, NAME = ['tower', 'ring', 'chair'], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  /* each lamp has its own colour, and its own strength on the wall and on the stand */
  const LAMP = [[1, .47, .19], [1, .66, .42], [1, .40, .15]], ON_WALL = [1, 1, 1.02], ON_STAND = [.62, 1.05, 1.25], SECOND = 1.17 * .405;

  /* ---------- drawing ---------- */
  const HEAD = `#version 300 es
  precision highp float;precision highp sampler3D;
  uniform sampler3D film;uniform float seed;in vec3 w;out vec4 o;
  /* the look of the film: Blender's own view of light, as a cube of colours */
  vec3 look(vec3 c){vec3 u=clamp((log2(max(c,vec3(1.8e-4)))+12.5)/17.,0.,1.);return texture(film,(u*31.+.5)/32.).rgb;}
  float grain(){return fract(52.9829189*fract(dot(gl_FragCoord.xy+seed,vec2(.06711056,.00583715))))-.5;}
  vec3 dec(vec3 c,float k){return pow(c,vec3(2.2))*k;}
  vec2 inbox(vec2 p,vec4 b){return vec2((p.x-b.x)/(b.y-b.x),(b.w-p.y)/(b.w-b.z));}
  vec3 shown(vec3 c){return look(c)+grain()*(2.2/255.);}
  `;
  const FS = {
    /* the wall: the morning, or a lamp's pool with the shadows cut out of it, times the plaster */
    wall: `uniform sampler2D D,L,N,P,S0,S1;uniform vec4 bD,bL,bN,bS;uniform vec3 lamp;uniform vec4 at;uniform float day,night,soft,two,slide,wide;
    /* a shadow under a lamp that is still wide: softer, but in its own place and size */
    const vec2 SZ=vec2(2464.,924.);
    float shadeOf(sampler2D S,vec2 u){vec2 a=dFdx(u)*SZ,b=dFdy(u)*SZ;float l=max(max(0.,.5*log2(max(max(dot(a,a),dot(b,b)),1e-6))),soft-1.2);if(u.y<-.02||u.x<-.01)return 1.;if(soft<.02||u.y>1.)return textureLod(S,u,l).r;float r=(exp2(soft)-1.)*1.35,s=textureLod(S,u,l).r*1.2,w=1.2;
      for(int i=0;i<14;i++){float f=float(i),d=sqrt((f+.7)/14.),g=exp(-1.6*d*d),t=f*2.39996;s+=textureLod(S,u+vec2(cos(t),sin(t))*d*r/SZ,l).r*g;w+=g;}return s/w;}
    void main(){vec2 p=w.xz,d=vec2(p.x-at.x,p.y),l=vec2(p.x-at.y,p.y),q=vec2((l.x-1.-at.z)/wide+1.,l.y);
      vec3 c=texture(D,inbox(d,bD)).rgb*day+texture(N,inbox(vec2(p.x-at.w,p.y),bN)).rgb*night;
      if(lamp.r>0.){vec2 u=inbox(l,bS),v=inbox(vec2(l.x-slide,l.y),bS);float s0=shadeOf(S0,u),s=u.x<0.?1.:s0;if(two>.5){float s1=shadeOf(S1,v);if(v.x>0.)s=min(s,s1);}c+=texture(L,inbox(q,bL)).rgb*lamp*s;}
      c*=1.+(texture(P,p*.5147).r-.5)*.625;o=vec4(shown(c),1.);}`,
    /* one side of a stand */
    face: `uniform sampler2D D,L,N;uniform vec3 k,lamp;uniform vec4 bD,bL,bN,ax;uniform float day,night;uniform vec2 px;
    void main(){vec2 p=vec2(dot(w.xy-px,ax.xy),ax.z>.5?w.y-px.y:w.z);vec3 c=dec(texture(D,inbox(p,bD)).rgb,k.x)*day+texture(N,inbox(p,bN)).rgb*night;vec2 l=inbox(p,bL);if(l.y<=1.)c+=dec(texture(L,l).rgb,k.y)*lamp;o=vec4(shown(c),1.);}`,
    /* a piece: up to three photographs of it, taken from the nearest points of the walk, each laid where it was taken from */
    piece: `uniform sampler2D c0,c1,c2,a0,a1,a2,T;uniform vec4 m[9],cell[3];uniform vec3 k,sh,g,lod;uniform float win,x0;
    vec3 at(int i){vec4 p=vec4(w.x-x0,w.yz,1.);return vec3(dot(m[i*3],p),dot(m[i*3+1],p),dot(m[i*3+2],p));}
    void one(int i,sampler2D C,sampler2D A,inout vec3 s,inout float a){if(sh[i]<=0.)return;vec3 q=at(i);vec2 u=q.xy/q.z;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return;u=cell[i].xy+u*cell[i].zw;float al=textureLod(A,u,lod[i]).r*sh[i];s+=dec(textureLod(C,u,lod[i]).rgb,k[i])*g[i]*al;a+=al;}
    void main(){vec3 s=vec3(0.);float a=0.;one(0,c0,a0,s,a);
      if(win>=0.){vec3 q=at(1);vec2 u=q.xy/q.z;if(u.x>=0.&&u.y>=0.&&u.x<=1.&&u.y<=1.){float al=textureLod(a1,u,lod.y).r*sh[1],t=textureLod(T,u,0.).r,e=t>.003?smoothstep(0.,.05,win-t):smoothstep(0.,1.1,win);s+=mix(dec(textureLod(c1,u,lod.y).rgb,k[1]),dec(textureLod(c2,u,lod.y).rgb,k[2]),e)*g[1]*al;a+=al;}}
      else{one(1,c1,a1,s,a);one(2,c2,a2,s,a);}
      if(a<.002)discard;o=vec4(shown(s/a)*a,a);}`
  };
  const VS = `#version 300 es
  in vec3 p;uniform mat4 V;out vec3 w;void main(){w=p;gl_Position=V*vec4(p,1.);}`;
  /* the courtyard of the services, on a phone: one picture of the night, one of the same place with every lamp burning, and four soft shapes that say where each lamp's light falls.
     All of it is put together in one pass, at the screen's own sharpness, instead of five large pictures lying on top of each other */
  FS.court = `uniform sampler2D D,B,M,P;uniform vec4 map,lit;
    void main(){vec2 u=map.xy+w.xy*map.zw;vec3 c=texture(D,u).rgb,l=texture(B,u).rgb;vec4 m=texture(M,u)*lit;
      c=mix(c,l,m.x);
      if(lit.y>.002){vec3 b=l*1.55;b=clamp(mix(vec3(dot(b,vec3(.213,.715,.072))),b,1.15),0.,1.);c=mix(c,b,m.y);
        /* the window's warmth on the stones near it */
        vec2 q=u/vec2(1.,.40047),k=max(1.-vec2(dot(q-vec2(.86,.47),q-vec2(.86,.47))/.09,dot(q-vec2(.18,.76),q-vec2(.18,.76))/.0576),0.);c*=1.+vec3(1.,.64,.30)*(k.x*k.x+k.y*k.y*.84)*lit.y;}
      c=mix(c,min(l*1.25,1.),m.z);c=mix(c,l,m.w);
      /* the stone keeps its grain when the camera comes near */
      c*=1.+(texture(P,u*vec2(3.1,6.7)).r-.5)*1.5*step(.02,u.y);
      o=vec4(c+grain()*(1.6/255.),1.);}`;
  /* the gallery (hall.js): one long ledge of the same limestone, with the wall behind it. Nothing of it is a picture: for every pixel of the screen this works out where on the wall or the stone it lies, and how much of each light arrives there.
     The lamps are the lamps of the 3D room, in numbers (they were laid over its pictures and fit to within a few hundredths). The light of a screen on the stone in front of it follows its film.
     Units as above, only z = 0 is the top of the ledge and y = 0 the middle of the phones. ph: is there a phone (x), light on its left and right edge (y, z), how far the light has climbed it (w); g: three bands of light of each screen, from its foot to its head */
  const LATER = { hall: `uniform sampler2D S,P;uniform vec4 at,eye,pool;uniform vec2 set,beam,fall,shine;uniform vec3 cL,cK,cA,cR;uniform vec4 ph[8];uniform vec3 g[24];
    const float T=.104,YW=1.55,YF=-.62,YB=.62,GY=.066,FR=484./752.,TF=490./752.,TB=624./752.,TH=128./752.;const vec3 AX=vec3(.06220,.63894,-.76673),KD=vec3(.58390,.49190,-.64583),PLASTER=vec3(.46,.355,.265);
    float lamp(vec2 p,float X){vec3 v=vec3((p.x-X)/beam.x+.45,5.65,p.y-beam.y-8.2);float r=dot(v,v),q=sqrt(r),c=dot(v,AX)/q;return 227.97*c*smoothstep(.97630,1.,c)*v.y/(r*q);}
    float pools(vec2 p){float l=0.;if(pool.y>.001)l+=lamp(p,pool.x)*pool.y;if(pool.w>.001)l+=lamp(p,pool.z)*pool.w;return l;}
    float side(vec3 p,bool top){vec3 v=p-vec3(set.x-3.1,-3.4,3.4);float r=dot(v,v),q=sqrt(r);return 15.2*max(dot(v,KD),0.)/q*(top?-v.z:v.y)/(q*r);}
    float rr(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
    float G(float a,float l,float r,float z){float q=sqrt(a*a+z*z);return a/q*(atan(r/q)-atan(l/q))*.159155;}
    vec4 there(float j){int i=int(floor(j-set.y+.5));return i<0||i>7?vec4(0.):ph[i];}
    /* which of the four blocks this is, turned round or not, and where on it */
    vec3 stone(float x,float v,vec2 d){float b=x/eye.w,j=floor(b+.5),m=mod(j,8.),t=m>3.5?-1.:1.;return pow(textureGrad(S,vec2((mod(m,4.)+.5+(b-j)*t)*.25,v),vec2(d.x*t,0.),vec2(0.,d.y)).rgb,vec3(2.2));}
    void main(){vec2 q=vec2(at.x+w.x*at.z,at.y-w.y*at.w),px=vec2(abs(dFdx(w.x))*at.z,abs(dFdy(w.y))*at.w),k=(q-eye.xy)/eye.z;float D=eye.z,J=eye.w,D0=D+T*.5,y=q.y<eye.y?D*eye.y/(eye.y-q.y)-D0:1e5,low=mix(1.,.10,smoothstep(fall.x,fall.y,q.y));vec3 c;
      if(y>YB){vec2 p=eye.xy+k*(D0+YW);c=PLASTER*(1.+(texture(P,p*.5147).r-.5)*.625)*pools(p)*cL+vec3(.0064,.0078,.0106)*cA;}
      else if(y<YF){float d=D0+YF;vec2 p=eye.xy+k*d;vec3 s=stone(p.x,clamp(-p.y/1.2,.002,.998)*FR,vec2(px.x*d/D/J*.25,px.y*d/D/1.2*FR));c=s*(side(vec3(p.x,YF,p.y),false)*cK+vec3(.0225,.0303,.0436)*cA)*low;}
      else{float d=D0+y,x=eye.x+k.x*d,j=floor(x/J+.5),a=-T*.5-y;vec2 dg=vec2(px.x*d/D/J*.25,px.y*d*d/(D*eye.y)/.554*TH);bool fore=y<-GY,hind=y>GY;
        vec3 s=stone(x,fore?TF+(-GY-y)/.554*TH:hind?TB+(YB-y)/.554*TH:.02,dg);float open_=1.,dark=1.;
        /* what the stone mirrors, faintly and blurred: the light of the screens, and the wall between two phones */
        vec2 m=vec2(x+a*k.x,a*eye.y/d);float far=(YW-y),blur=.03+.32*max(a,0.);vec3 glow=vec3(0.),mir=vec3(0.);
        for(float i=-1.;i<1.5;i++){vec4 h=there(j+i);if(h.x<.5)continue;float X=(j+i)*J;int n=int(floor(j+i-set.y+.5))*3;
          if(fore){open_*=1.-(1.-smoothstep(-blur,blur,rr(m-vec2(X,.981),vec2(.491,1.011),.152)));float l=X-.446-x,r=X+.446-x,A=G(a,l,r,.049),B=G(a,l,r,.55),C=G(a,l,r,1.2),E=G(a,l,r,1.98);glow+=(A-B)*g[n]+(B-C)*g[n+1]+(C-E)*g[n+2];mir+=g[n]*(1.-smoothstep(-blur,blur,rr(m-vec2(X,1.015),vec2(.446,.966),.107)));}
          else{float z=abs(x-1.19*y-X);dark*=smoothstep(-.06-.3*max(y,0.),.06+.3*max(y,0.),z-.491);}}
        float wall=pools(vec2(x+far*k.x,far*eye.y/d));float key=side(vec3(x,y,0.),true);vec3 back=PLASTER*wall*cL*mix(vec3(1.),s*1.9,.5);
        if(fore)c=s*(key*cK+vec3(.0110,.0140,.0190)*cA+3.45*glow)+3.45*shine.x*mir+back*(.012+shine.y*open_)*2.2;
        else if(hind)c=s*(key*cK*dark+vec3(.0110,.0140,.0190)*cA)+back*(.17+.35*y/YB)*2.2;
        else{float u=(y+GY)/(2.*GY);c=vec3(.50,.40,.30)*(key*cK*dark*mix(.10,.72,u*u)+vec3(.006)*cA)+back*.10*u;}
        c*=low;}
      /* the side of a phone that can be seen from here */
      {float j=floor(q.x/J+.5);vec4 h=there(j);if(h.x>.5&&q.y>-.004){vec2 o=vec2(j*J,.981),H=vec2(.491,1.011);float f=rr(q-o,H,.152),b=rr(eye.xy+k*(D+T)-o,H,.152),e=max(px.x,px.y);
        if(f>-e*2.&&b<e){float t=clamp(f/max(f-b,1e-4),0.,1.),r=q.x>o.x?h.z:h.y,u=q.y/2.,l=smoothstep(h.w+.01,h.w-.22,u)+1.7*exp(-pow((u-h.w+.07)/.055,2.))*step(h.w,1.24)*step(.001,h.w);
          c=mix(c,cR*r*l*(.16+.55*exp(-pow((t-.12)/.16,2.))+.75*smoothstep(.55,1.,t))*(.35+.65*smoothstep(0.,.5,u))+vec3(.010,.007,.005)*cA,smoothstep(e,-e*.2,b));}}}
      o=vec4(shown(c),1.);}` };
  const prog = {}; let buf, lost = false;
  const compile = n => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('room ' + n + ': ' + gl.getShaderInfoLog(x)); return x; }, o = gl.createProgram(); gl.attachShader(o, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(o, sh(gl.FRAGMENT_SHADER, HEAD + FS[n])); gl.bindAttribLocation(o, 0, 'p'); gl.linkProgram(o); return prog[n] = known(o); };
  const known = o => { const u = {}; for (let i = 0, c = gl.getProgramParameter(o, gl.ACTIVE_UNIFORMS), s = 0; i < c; i++) { const a = gl.getActiveUniform(o, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(o, k); if (a.type === gl.SAMPLER_2D || a.type === gl.SAMPLER_3D) { (o.units ||= {})[k] = s++; } } return { o, u, units: o.units, set: false }; };
  /* a program that is not needed at the opening: the browser builds it aside, and it is taken over when it is ready */
  const aside = gl.getExtension('KHR_parallel_shader_compile'), later = async n => { if (prog[n]) return; let o, parts;
    await put(() => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }; o = gl.createProgram(); parts = [sh(gl.VERTEX_SHADER, VS), sh(gl.FRAGMENT_SHADER, HEAD + LATER[n])]; for (const x of parts) gl.attachShader(o, x); gl.bindAttribLocation(o, 0, 'p'); gl.linkProgram(o); });
    if (aside) for (let i = 0; i < 400 && !lost && !gl.getProgramParameter(o, aside.COMPLETION_STATUS_KHR); i++) await new Promise(r => setTimeout(r, 25));
    await put(() => { if (!gl.getProgramParameter(o, gl.LINK_STATUS)) throw new Error('room ' + n + ': ' + parts.map(x => gl.getShaderInfoLog(x)).join(' ') + gl.getProgramInfoLog(o)); prog[n] = known(o); }); };
  const soft = window.__soft(gl, false, () => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); });
  const init = () => { soft.reset(); for (const k in prog) delete prog[k]; buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); for (const n in FS) compile(n); };
  init();

  /* ---------- what the room is made of ---------- */
  let info = null; const tex = {}, asked = {}, queue = [];
  const sampler = (wrap, min) => { for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  /* pictures are opened away from the page's own thread, so opening one never costs a frame */
  const worker = (() => { try { const src = `onmessage=async e=>{const{id,file}=e.data;try{const b=await createImageBitmap(file,{premultiplyAlpha:'none',colorSpaceConversion:'none'});postMessage({id,b},[b])}catch(x){postMessage({id,x:String(x)})}}`, w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.wait = new Map(); w.onmessage = e => { const f = w.wait.get(e.data.id); w.wait.delete(e.data.id); e.data.b ? f.ok(e.data.b) : f.no(e.data.x); }; w.onerror = () => { w.dead = true; for (const f of w.wait.values()) f.no('worker'); w.wait.clear(); }; return w; } catch { return null; } })();
  let count = 0;
  const plain = async url => { const i = new Image(); i.src = url; await i.decode(); return i; };
  const files = {}, file = url => files[url] || (files[url] = fetch(url).then(r => r.ok ? r.blob() : Promise.reject(r.status)).catch(e => { delete files[url]; throw e; }));      /* what has arrived once is never asked for again */
  const picture = url => worker && !worker.dead ? file(url).then(f => new Promise((ok, no) => { const id = ++count; worker.wait.set(id, { ok, no }); worker.postMessage({ id, file: f }); })).catch(() => plain(url)) : plain(url);
  /* a texture is handed to the graphics chip in its own turn: one job at a time, when the page says so (see pump) */
  const put = job => new Promise((ok, no) => queue.push(() => { try { ok(job()); } catch (e) { no(e); } }));
  /* a big sheet is handed over in strips, one in a picture's time: a quick second swipe must not run into it */
  const STRIP = 256, sheet = async (k, im, o) => { const w = im.width, h = im.height, f = o.grey ? gl.RED : gl.RGBA, t = await put(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); sampler(gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, o.mips ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1, o.grey ? gl.R8 : gl.RGBA8, w, h); return t; }); let off = false;
    for (let y = 0; y < h && !off; y += STRIP) await put(() => { if (o.drop && o.drop()) { off = true; return; } gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(STRIP, h - y), f, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); });
    im.close?.(); if (off) { gl.deleteTexture(t); delete asked[k]; return; } if (o.mips) await put(() => { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }); tex[k] = t; changed = true; };
  const load = (k, url, o = {}) => asked[k] || (asked[k] = picture(url).then(im => o.drop && im.close ? sheet(k, im, o) : put(() => { if (o.drop && o.drop()) { im.close?.(); delete asked[k]; return; }
    const t = gl.createTexture(), one = o.grey; gl.bindTexture(gl.TEXTURE_2D, t); sampler(o.mirror ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE, o.mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, one ? gl.R8 : gl.RGB8, one ? gl.RED : gl.RGB, gl.UNSIGNED_BYTE, im); if (o.mips) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso && o.aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); } im.close?.(); tex[k] = t; changed = true; })).catch(e => { delete asked[k]; throw e; }));
  const half = (() => { const f = new Float32Array(1), i = new Int32Array(f.buffer); return v => { f[0] = v; const x = i[0], e = (x >> 23 & 255) - 112; return e <= 0 ? 0 : e > 30 ? 0x7bff : e << 10 | x >> 13 & 1023; }; })();
  /* smooth light comes in sixteen bits (the upper half of the picture is the high byte), or a wall this even would show steps */
  const light = (k, url) => asked[k] || (asked[k] = plain(url).then(im => { const c = document.createElement('canvas'), W = c.width = im.naturalWidth, H = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H).data, h = H / 2, s = info.tex[k].k, out = new Uint16Array(W * h * 4), hi = W * h * 4; for (let i = 0; i < hi; i += 4) { for (let j = 0; j < 3; j++) { const v = (d[i + j] * 256 + d[i + hi + j]) / 65535; out[i + j] = half(v * v * s); } out[i + 3] = 0x3c00; } c.width = 0;
    return put(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); sampler(gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, h, 0, gl.RGBA, gl.HALF_FLOAT, out); tex[k] = t; changed = true; }); }));
  /* the four shapes of light lie side by side in one grey picture; here they become the four channels of one small texture, so that a single look finds them all */
  const shapes = url => plain(url).then(im => { const c = document.createElement('canvas'), W = c.width = im.naturalWidth, H = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true }), w = W / 2, h = H / 2; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H).data, o = new Uint8Array(w * h * 4); for (let y = 0, q = 0; y < h; y++) for (let z = 0; z < w; z++) { const i = (y * W + z) * 4, j = i + h * W * 4; o[q++] = d[i]; o[q++] = d[i + w * 4]; o[q++] = d[j]; o[q++] = d[j + w * 4]; } c.width = 0;
    return put(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); sampler(gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); tex['court-m'] = t; changed = true; }); }).catch(e => { delete asked['court-m']; throw e; });
  const cube = () => asked.film || (asked.film = plain(`${base}/lut.png`).then(im => { const c = document.createElement('canvas'); c.width = 1024; c.height = 32; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 1024, 32).data, o = new Uint8Array(32 * 32 * 32 * 3); for (let b = 0, q = 0; b < 32; b++) for (let g = 0; g < 32; g++) for (let r = 0; r < 32; r++) { const i = (g * 1024 + b * 32 + r) * 4; o[q++] = d[i]; o[q++] = d[i + 1]; o[q++] = d[i + 2]; }
    return put(() => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_3D, k, v); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB8, 32, 32, 32, 0, gl.RGB, gl.UNSIGNED_BYTE, o); tex.film = t; changed = true; }); }));

  let size = 'l', changed = true, Q = 1; const wide = () => Math.round(canvas.width * Q), high = () => Math.round(canvas.height * Q);
  const ROOM = () => Promise.all([cube(), light('wall-d', `${base}/wall-d.png`), light('wall-l', `${base}/wall-l.png`), light('wall-n', `${base}/wall-n.png`), light('front-n', `${base}/front-n.png`), load('wall-t', `${base}/wall-t.webp`, { grey: true, mips: true, mirror: true, aniso: true }), ...['front', 'right', 'left'].flatMap(f => ['d', 'l'].map(k => load(`${f}-${k}`, `${base}/${f}-${k}.webp`, { mips: true, aniso: true })))]);
  const SHADOW = [['sh-0'], ['sh-1', 'sh-1b'], ['sh-2']];
  const PIECE = i => Promise.all([...SHADOW[i].map(k => load(k, `${base}/${k}.webp`, { grey: true, mips: true })), ...['d', 'l'].map(k => load(`top${i}-${k}`, `${base}/top${i}-${k}.webp`, { mips: true, aniso: true })), ...['d', 'ln', ...(i ? [] : ['lo'])].map(k => load(`${NAME[i]}-${k}`, `${base}/${NAME[i]}-${k}-${size}.webp`, { mips: true })), load(`${NAME[i]}-m`, `${base}/${NAME[i]}-m-${size}.webp`, { grey: true, mips: true }), i ? 0 : load('tower-t', `${base}/tower-t-${size}.webp`, { grey: true })]);
  /* the views of a piece from along the walk: 'ds' as one comes to it in the morning, 'lns' as one leaves it by lamplight. All of them are kept while the visitor is among the works or next to them; a small phone keeps those of the walks on both sides of him */
  let near = [0, 1], by = true, turn = 0; const roomy = !(navigator.deviceMemory < 4), wanted = (i, k) => by && roomy || (k === 'ds' ? i === near[0] || i === near[1] : i === near[0] || i === near[0] - 1);
  const VIEWS = (i, k) => { const n = `${NAME[i]}-${k}`, u = `${base}/${n}-${size}`, drop = () => !wanted(i, k); return Promise.all([load(n, `${u}.webp`, { drop }), load(n + '-m', `${u}-m.webp`, { grey: true, drop })]).catch(() => { }); };
  const has = (...k) => k.every(x => tex[x]);
  const self = {
    canvas, get lost() { return lost; }, get waiting() { return queue.length; }, get dirty() { return changed; },
    /* one picture is handed over; called by the page when nobody is moving anything */
    pump() { const j = queue.shift(); if (j && !lost) j(); return !!j; },
    async start(small) { size = small ? 'p' : 'l'; info = info || await (await fetch(`${base}/room.json`)).json(); await ROOM(); self.open = true; },
    /* every walk's file, one after the other, so that none is waited for later */
    async fetchAll() { for (const [i, k] of [[0, 'ds'], [0, 'lns'], [1, 'ds'], [1, 'lns'], [2, 'ds'], [2, 'lns']]) for (const m of ['', '-m']) try { await file(`${base}/${NAME[i]}-${k}-${size}${m}.webp`); } catch { } },
    piece: i => PIECE(i), get keys() { return Object.keys(tex); },
    near(a, b, close = true) { near = [a, b]; by = close; for (let i = 0; i < 3; i++) for (const k of ['ds', 'lns']) { const n = `${NAME[i]}-${k}`; if (!wanted(i, k)) for (const q of [n, n + '-m']) if (tex[q]) { gl.deleteTexture(tex[q]); delete tex[q]; delete asked[q]; } }
      if (!self.open || !self.walks) return; const mine = ++turn, far = ([i, k]) => Math.abs(i - a) * 2 + (i < a ? .5 : 0) + (k === 'ds' ? 0 : i === a ? 1 : 1.2);      /* the nearest first */
      (async () => { for (const [i, k] of [0, 1, 2].flatMap(i => [[i, 'ds'], [i, 'lns']]).filter(x => wanted(...x)).sort((x, y) => far(x) - far(y))) { if (mine !== turn) return; await VIEWS(i, k); } })(); },
    ready: i => !!self.open && !lost && has(`top${i}-d`, `top${i}-l`, `${NAME[i]}-d`, `${NAME[i]}-ln`, `${NAME[i]}-m`, ...SHADOW[i], ...(i ? [] : ['tower-lo', 'tower-t'])),
    /* the way from piece i to the next can be walked as soon as both stand there. Without the views from along the walk the piece is shown as it is photographed at rest: the same walk, only without the turn of its sides */
    /* the courtyard: asked for once, handed over in strips, drawn once out of sight so that its first real picture is not its slowest */
    async court() { if (!self.open) throw 0; const n = roomy ? 'p' : 's', o = { drop: () => false }; await Promise.all([load('court-d', `${base}/court-d-${n}.webp`, o), load('court-l', `${base}/court-l-${n}.webp`, o), asked['court-m'] || (asked['court-m'] = shapes(`${base}/court-m.webp`))]);
      await put(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 8, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); yard({ map: [0, 0, 1, 1], lit: [1, 1, 1, 1] }, 8, 8); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t); }); },
    get courtly() { return !lost && has('court-d', 'court-l', 'court-m'); }, over: k => soft.over(k), yard: s => { soft.begin(Q); const r = yard(s, wide(), high()); soft.end(); return r; },
    /* how much of the canvas is drawn on, 0 to 1. Changing this costs nothing; changing the canvas itself would stop the picture for a moment */
    get q() { return Q; }, set q(x) { Q = x; }, 
    /* what one courtyard costs this graphics chip at full size, in ms: drawn out of sight, a few times over */
    price() { if (!self.courtly) return 0; const w = canvas.width >> 1, h = canvas.height >> 1, f = gl.createFramebuffer(), t = gl.createRenderbuffer(), px = new Uint8Array(4), s = { map: [0, 0, 1, 1], lit: [1, 1, 1, 1] }, run = (a, b, n) => { const t0 = performance.now(); for (let i = 0; i < n; i++) yard(s, a, b); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t0) / n; };
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, t); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, t); run(w, h, 1); const c = (run(w, h, 6) - run(2, 2, 6)) * 4; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteRenderbuffer(t); changed = true; return c; },
    /* the gallery's stone and its program, asked for once */
    async ledge() { if (!self.open) throw 0; await Promise.all([load('stone', `${base}/stone.webp`, { mips: true, aniso: true }), later('hall')]); await put(() => { }); }, get halls() { return !lost && !!prog.hall && has('stone', 'wall-t', 'film'); }, hall,
    walkable: i => self.ready(i) && self.ready(i + 1), full: i => has(`${NAME[i]}-lns`, `${NAME[i]}-lns-m`, `${NAME[i + 1]}-ds`, `${NAME[i + 1]}-ds-m`),
    draw
  };

  /* ---------- one picture ----------
     s: W, H the screen; box where the picture's frame lies on it; eye the lens (K how near, sx sy where the middle is, r the frame's shape); m where the camera stands along the wall (0, 1, 2 at the pieces);
     lean a small step to the side; day [which piece, how much]; lamp [which piece, how much]; off how far the pool has followed; night; windows 0 to 1.1; soft how wide the lamp still is; slide the second ring, 0 to 1; wide how broad the pool */
  const V = new Float32Array(16), quad = new Float32Array(18), M9 = new Float32Array(36), CELL = new Float32Array(12);
  function use(n) { const p = prog[n]; gl.useProgram(p.o); if (!p.set) { p.set = true; for (const k in p.units) gl.uniform1i(p.u[k], p.units[k]); } gl.uniformMatrix4fv(p.u.V, false, V); gl.uniform1f(p.u.seed, seed); bind(p, 'film', tex.film, gl.TEXTURE_3D); return p; }
  const bind = (p, k, t, kind = gl.TEXTURE_2D) => { if (p.units[k] === undefined) return; gl.activeTexture(gl.TEXTURE0 + p.units[k]); gl.bindTexture(kind, t); };
  const rect = (a, b, c, d) => { quad.set(a, 0); quad.set(b, 3); quad.set(c, 6); quad.set(c, 9); quad.set(b, 12); quad.set(d, 15); gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, 6); };
  const box4 = (l, k) => gl.uniform4fv(l, info.tex[k].box); let seed = 0, fine = 0, G = STEP;
  function draw(s) {
    if (lost || !self.open) return false; changed = false; G = s.eye.g || STEP; seed = s.still ? 0 : (seed + 1.618) % 64;
    const u = s.m - Math.floor(s.m + 1e-9), a = -3.2 * Math.sin(2 * Math.PI * u) * Math.PI / 180, cx = G * s.m + .675 + (s.lean ? s.lean[0] : 0), cy = YP - FAR - Math.sin(Math.PI * u) * .75, cz = .62 + .10 * Math.sin(Math.PI * u) + (s.lean ? s.lean[1] : 0), rx = Math.cos(a), ry = Math.sin(a), fx = -Math.sin(a), fy = Math.cos(a), [bx, by, bw, bh] = s.box, { K, sx, sy, r } = s.eye;
    /* across: frame = .5 + sx + K·X/D, down: frame = .5 - (K·Y/D + sy)·r. Then onto the screen, then to -1..1 */
    fine = Math.max(0, Math.log2((size === 'p' ? 600 : 1000) * FAR / (K * bw * wide() / s.W)) - .35); const ax = 2 * bw / s.W, ox = 2 * (bx + (.5 + sx) * bw) / s.W - 1, ay = 2 * bh / s.H, oy = 1 - 2 * (by + (.5 - sy * r) * bh) / s.H, tx = -(cx * rx + cy * ry), tf = -(cx * fx + cy * fy);
    V.set([ax * K * rx + ox * fx, oy * fx, 0, fx, ax * K * ry + ox * fy, oy * fy, 0, fy, 0, ay * K * r, 0, 0, ax * K * tx + ox * tf, -ay * K * r * cz + oy * tf, 0, tf]);
    soft.begin(Q); gl.disable(gl.BLEND);
    const [di, d] = s.day, [li, l] = s.lamp, n = s.night, sh = SHADOW[li];
    { const p = use('wall'), q = p.u; bind(p, 'D', tex['wall-d']); bind(p, 'L', tex['wall-l']); bind(p, 'N', tex['wall-n']); bind(p, 'P', tex['wall-t']); bind(p, 'S0', tex[sh[0]]); bind(p, 'S1', tex[sh[1] || sh[0]]); box4(q.bD, 'wall-d'); box4(q.bL, 'wall-l'); box4(q.bN, 'wall-n'); box4(q.bS, 'sh');
      const g = l * ON_WALL[li]; gl.uniform3f(q.lamp, LAMP[li][0] * g, LAMP[li][1] * g, LAMP[li][2] * g); gl.uniform4f(q.at, di * G, li * G, s.off || 0, s.m * G); gl.uniform1f(q.day, d); gl.uniform1f(q.night, n); gl.uniform1f(q.soft, s.soft || 0); gl.uniform1f(q.two, sh[1] ? 1 : 0); gl.uniform1f(q.slide, SECOND * ((s.slide ?? 1) - 1)); gl.uniform1f(q.wide, s.wide || 1);
      const c = s.m * G; rect([c - 9, 0, 6], [c + 9, 0, 6], [c - 9, 0, -7], [c + 9, 0, -7]); }
    const seen = [0, 1, 2].filter(i => Math.abs(s.m - i) <= 1.12).sort((p, q) => Math.abs(q - s.m) - Math.abs(p - s.m));
    for (const i of seen) { const x = i * G, day = i === di ? d : 0, g = i === li ? l * ON_STAND[i] : 0, own = tex[`top${i}-d`];
      { const p = use('face'), q = p.u; bind(p, 'N', tex['front-n']); box4(q.bN, 'front-n'); gl.uniform1f(q.day, day); gl.uniform1f(q.night, n); gl.uniform3f(q.lamp, LAMP[i][0] * g, LAMP[i][1] * g, LAMP[i][2] * g); gl.uniform2f(q.px, x, YP);
        const face = (k, ax_, A, B, C, D) => { bind(p, 'D', tex[k + '-d']); bind(p, 'L', tex[k + '-l']); box4(q.bD, k + '-d'); box4(q.bL, k + '-l'); gl.uniform3f(q.k, info.tex[k + '-d'].k, info.tex[k + '-l'].k, 0); gl.uniform4f(q.ax, ...ax_, 0); rect(A, B, C, D); };
        const y0 = YP - .5, y1 = YP + .5, zb = -3.4; if (cx > x + .5) face('right', [0, 1, 0], [x + .5, y0, 0], [x + .5, y1, 0], [x + .5, y0, zb], [x + .5, y1, zb]); if (cx < x - .5) face('left', [0, -1, 0], [x - .5, y1, 0], [x - .5, y0, 0], [x - .5, y1, zb], [x - .5, y0, zb]);
        if (own && tex[`top${i}-l`]) face('top' + i, [1, 0, 1], [x - .5, y1, 0], [x + .5, y1, 0], [x - .5, y0, 0], [x + .5, y0, 0]); face('front', [1, 0, 0], [x - .5, y0, 0], [x + .5, y0, 0], [x - .5, y0, zb], [x + .5, y0, zb]); }
      if (self.ready(i)) piece(i, (s.m - i) * G / STEP, day, i === li ? l : 0, n, s.windows ?? 1.1); }
    soft.end(); return true;
  }
  /* s: map which part of the picture the screen shows (x, y, width, height), lit how strongly each of the four lamps burns */
  const FLAT = new Float32Array([2, 0, 0, 0, 0, -2, 0, 0, 0, 0, 1, 0, -1, 1, 0, 1]);
  let plainly = null;                                                 /* the grain is only grain: it needs none of the care a slanted wall needs */
  function yard(s, w, h) { if (!self.courtly) return false; changed = false; gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); V.set(FLAT); const p = use('court'); bind(p, 'D', tex['court-d']); bind(p, 'B', tex['court-l']); bind(p, 'M', tex['court-m']); bind(p, 'P', tex['wall-t']); gl.bindSampler(p.units.P, plainly ||= (() => { const s = gl.createSampler(); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.samplerParameteri(s, k, v); return s; })()); gl.uniform4fv(p.u.map, s.map); gl.uniform4fv(p.u.lit, s.lit); rect([0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]); gl.bindSampler(p.units.P, null); return true; }
  /* s: X0, Z1, w, h what the screen shows of the phones' own plane; eye [x, z, how far, from phone to phone]; pool two lamps [x, strength, x, strength]; beam how broad and how high they stand; key where the side light stands, first the phone the lists begin with,
     ph, g see the shader; room, rim how strongly the room and the metal are lit; fall where the light leaves the stone's front; shine how much the stone mirrors [screens, wall] */
  function hall(s) { if (lost || !self.halls) return false; changed = false; seed = (seed + 1.618) % 64; soft.begin(Q); gl.disable(gl.BLEND); V.set(FLAT); const p = use('hall'), u = p.u, r = s.room; bind(p, 'S', tex.stone); bind(p, 'P', tex['wall-t']);
    gl.uniform4f(u.at, s.X0, s.Z1, s.w, s.h); gl.uniform4fv(u.eye, s.eye); gl.uniform4fv(u.pool, s.pool); gl.uniform2fv(u.beam, s.beam); gl.uniform2f(u.set, s.key, s.first); gl.uniform2fv(u.fall, s.fall); gl.uniform2fv(u.shine, s.shine);
    gl.uniform3f(u.cL, .68 * r, .68 * .49 * r, .68 * .215 * r); gl.uniform3f(u.cK, .5 * r, .3 * r, .17 * r); gl.uniform3f(u.cA, .55 * r, .55 * r, .55 * r); gl.uniform3f(u.cR, s.rim, .64 * s.rim, .36 * s.rim); gl.uniform4fv(u.ph, s.ph); gl.uniform3fv(u.g, s.g);
    rect([0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]); soft.end(); return true; }
  /* which photographs of a piece belong to this point of the walk: [picture, its cut-out, matrix, cell, light kept in it, how strong, share] */
  function views(i, q, day, lamp, n) {
    const N = NAME[i], one = [0, 0, 1, 1], R = info.view[N + '_rest'].m[0], Dk = info.tex[N + '-d'].k, Lk = info.tex[N + '-ln'].k, low = .045 * n, rest = { D: [tex[N + '-d'], tex[N + '-m'], R, one, Dk], L: [tex[N + '-ln'], tex[N + '-m'], R, one, Lk] };
    const side = (k, t) => { const v = info.view[`${N}-${k}-${size}`], c = tex[`${N}-${k}`], a = tex[`${N}-${k}-m`]; if (!v || !c || !a) return null; const Q = v.q, up = k === 'lns', last = Q.length - 1; let j = 0; while (j < last && Q[j + 1] <= t) j++; const V_ = z => [c, a, v.m[z], [...v.cell[z], ...v.size], info.tex[`${N}-${k}`].k];
      if (up) { if (t < Q[0]) return [[rest.L, 1 - t / Q[0]], [V_(0), t / Q[0]]]; if (t >= Q[last]) return [[V_(last), 1]]; } else { if (t <= Q[0]) return [[V_(0), 1]]; if (t >= Q[last]) return [[V_(last), 1 - (t - Q[last]) / -Q[last]], [rest.D, (t - Q[last]) / -Q[last]]]; }
      const f = (t - Q[j]) / (Q[j + 1] - Q[j]); return [[V_(j), 1 - f], [V_(j + 1), f]]; };
    if (q > .0005) { const v = side('lns', q) || [[rest.L, 1]]; return v.map(([p, w]) => [...p, lamp + low + day * .8, w]); }
    if (q < -.0005) { const v = side('ds', q) || [[rest.D, 1]], g = lamp > 0 ? [[...rest.L, lamp * 2, .5]] : [], z = lamp > 0 ? .5 : 1; return [...v.map(([p, w]) => [...p, (day + low) / z, w * z]), ...g]; }
    return day > 0 && lamp > 0 ? [[...rest.D, day * 2, .5], [...rest.L, lamp * 2, .5]] : day > 0 || lamp <= 0 ? [[...rest.D, day + low, 1]] : [[...rest.L, lamp + low * .2, 1]];
  }
  const EDGE = [[-.60, .60, -.05, 1.46], [-.64, .64, -.05, 1.32], [-.78, .78, -.05, 1.02]];
  function piece(i, q, day, lamp, n, win) {
    const p = use('piece'), u = p.u, x = i * G, burns = i === 0 && Math.abs(q) <= .0005 && lamp > 0 && win < 1.1, v = burns ? [[...views(0, 0, 1, 0, 0)[0].slice(0, 5), 0, 0]] : views(i, q, day, lamp, n); gl.enable(gl.BLEND); const K = [0, 0, 0], S_ = [0, 0, 0], g = [0, 0, 0];
    if (burns) { const R = info.view.tower_rest.m[0]; bind(p, 'c0', v[0][0]); bind(p, 'a0', v[0][1]); bind(p, 'c1', tex['tower-lo']); bind(p, 'a1', tex['tower-m']); bind(p, 'c2', tex['tower-ln']); bind(p, 'a2', tex['tower-m']); bind(p, 'T', tex['tower-t']); for (let j = 0; j < 3; j++) { for (let r = 0; r < 3; r++) M9.set(R[r], (j * 3 + r) * 4); CELL.set([0, 0, 1, 1], j * 4); } K[1] = info.tex['tower-lo'].k; K[2] = info.tex['tower-ln'].k; S_[1] = 1; g[1] = lamp + .045 * n * .2; }
    else for (let j = 0; j < 3; j++) { const e = v[Math.min(j, v.length - 1)]; bind(p, 'c' + j, e[0]); bind(p, 'a' + j, e[1]); for (let r = 0; r < 3; r++) M9.set(e[2][r], (j * 3 + r) * 4); CELL.set(e[3], j * 4); K[j] = e[4]; if (j < v.length) { g[j] = e[5]; S_[j] = e[6]; } }
    if (!burns) bind(p, 'T', tex['tower-t'] || tex['wall-t']); gl.uniform4fv(u.m, M9); gl.uniform4fv(u.cell, CELL); gl.uniform3fv(u.k, K); gl.uniform3fv(u.sh, S_); gl.uniform3fv(u.g, g); gl.uniform1f(u.win, burns ? win : -1); gl.uniform1f(u.x0, x); gl.uniform3fv(u.lod, Array.from({ length: 3 }, (_, j) => (burns || v[Math.min(j, v.length - 1)][3][2] === 1) ? fine : 0));
    const [a, b, c, d] = EDGE[i]; rect([x + a, YP, d], [x + b, YP, d], [x + a, YP, c], [x + b, YP, c]); gl.disable(gl.BLEND);
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { for (const k in tex) delete tex[k]; for (const k in asked) delete asked[k]; queue.length = 0; plainly = null; self.open = false; init(); lost = false; changed = true; self.again?.(); });
  return self;
};
