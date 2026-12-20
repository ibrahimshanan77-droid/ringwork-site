/* FAY'   /   12 vertical pivots, metres. The renderer and plan share the same units. */
'use strict';
const FayScene=(()=>{
const rad=Math.PI/180,U=Math.min,clamp=x=>Math.max(0,U(x,1)),pulse=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const seat=[-1.925,-1.348],path=[-1.925,1.30];
function blocked(a,from,to){
 const cs=Math.cos(a*rad),sn=Math.sin(a*rad)
 for(let i=0;i<12;i++){
  let t0=0,t1=1,x=(i-5.5)*.55;
  for(let [u,v,r] of [[cs,sn,.27],[-sn,cs,.02]]){
   let p=(from[0]-x)*u+from[1]*v,d=(to[0]-from[0])*u+(to[1]-from[1])*v
   if(Math.abs(d)<1e-7){if(Math.abs(p)>r)t1=-1}
   else{let l=(-r-p)/d,h=(r-p)/d;t0=Math.max(t0,Math.min(l,h));t1=Math.min(t1,Math.max(l,h))}
  }
  if(t0<=t1)return i+1
 }
 return 0
}
const vs=`#version 300 es
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(p.x,1.-p.y);gl_Position=vec4(2.*p-1.,0.,1.);}`;
const fs=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 col;
uniform sampler2D villa,blue,sea,sofa,patina;
uniform vec4 light; // time, night, finish, frame aspect
uniform vec4 lens; // scroll, observer, pointer x, pointer y
uniform vec2 pivots[12];
uniform vec2 size;
uniform float mobile;
float sat(float f){return clamp(f,0.,1.);}
float ramp(float a,float b,float f){return smoothstep(a,b,f);}
float glow(float d){return exp(-abs(d));}
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
vec2 frame(vec2 u,float ar,float anchor){
 float r=light.w/ar;
 return (u-vec2(anchor,.50))*min(vec2(1.),vec2(r,1./r))+vec2(anchor,.50);
}
vec2 wave(vec2 p,float y){
 float v=p.y;
 float m=ramp(y,y+.03,v)*sat((v-y)*4.+.25);
 float w=sin(260.*v+light.x*1.6+cos(p.x*42.+v*50.))+.45*sin(490.*v+22.*p.x-light.x*1.4)+.23*sin(903.*v-9.*p.x+2.*light.x);
 return clamp(p+vec2(.0016,.0031)*m*w,0.,1.);
}
vec3 exterior(float k){
 vec2 u=frame(uv,mix(1.777,.74,mobile),mix(.67,.52,mobile));
 vec2 p=wave(u,mix(.762-.153*u.x,.685-.062*u.x,mobile));
 vec3 day=texture(villa,p).rgb;
 vec3 c=mix(day,texture(blue,p).rgb,k);
 vec2 s=vec2(mix(.919,.995,mobile),.449);
 float d=length((u-s)*vec2(mix(1.77,.74,mobile),1.));
 return c+vec3(.095,.049,.012)*glow(d*11.)*(.72+.22*sin(.8*light.x))*(1.-k);
}
vec3 court(float f,float view){
 bool path=view>1.5,seat=view>.5&&!path,ride=view<.5;
 float dusk=light.y;
 float approach=ramp(.03,.39,f),advance=ramp(.47,.88,f);
 float y=ride?mix(mix(-.71,-3.25,approach),.62,advance):(path?1.30:-1.348);
 float x=ride?.087*sin(f*6.28)+.015*lens.z:(-1.925);
 vec3 ro=vec3(x,y,ride?1.55+lens.w*.018:(path?1.58:1.15));
 vec2 dir=ride?vec2(0,1):(path?vec2(0,-1):normalize(vec2(1.925,1.348)));
 vec2 right=vec2(dir.y,-dir.x);
 vec2 xy=(uv-.5)*vec2(light.w,-1.);
 float focal=(ride?1.02:1.13)*max(1.,light.w/1.95);
 vec3 ray=vec3(dir+right*xy.x/focal,xy.y/focal);
 float nearZ=100.;int hit=-1;
 vec3 local=vec3(0);vec2 norm=vec2(0);vec2 turn=vec2(0);float narrow=0.;
 // At this field of view a ride ray can only strike the nearest three pivots.
 int center=ride?int(floor((ro.x-ro.y*ray.x)/.55+6.)):6;
 int first=ride?max(0,center-1):0,last=ride?min(12,center+2):12;
 if(y<.29||!ride)for(int i=first;i<last;i++){
  vec2 b=pivots[i];vec2 n=vec2(-b.y,b.x);
  vec2 offset=ro.xy-vec2((float(i)-5.5)*.55,0.);
  vec2 r=vec2(dot(ray.xy,b),dot(ray.xy,n));
  vec2 o=vec2(dot(offset,b),dot(offset,n));
  vec2 inv=1./(r+vec2(1.e-7));
  vec2 l=-o*inv-abs(inv)*vec2(.27,.02),h=-o*inv+abs(inv)*vec2(.27,.02);
  float t=max(l.x,l.y),z=ro.z+t*ray.z;
  if(t>0.&&t<nearZ&&t<=min(h.x,h.y)&&z>.065&&z<3.135){
   nearZ=t;hit=i;local=vec3(o+t*r,z);
   norm=l.x>l.y?-sign(r.x)*b:-sign(r.y)*n;
   turn=b;narrow=step(l.y,l.x);
  }
 }
 vec2 u=frame(uv,mix(1.777,.74,mobile),path?.5:.565);
 vec3 env=path?texture(sofa,u).rgb:texture(sea,wave(u,.56)).rgb;
 vec3 cold=mix(env,vec3(dot(env,vec3(.21,.72,.07)))*vec3(.24,.42,.66),.92);
 if(path)cold=env*vec3(.57,.45,.40);
 env=mix(env,cold,dusk);
 if(hit<0){
  if(ride&&y<0.&&ray.z<-.001){
   float t=-ro.z/ray.z;vec2 ground=ro.xy+t*ray.xy;
   if(ground.y<0.){
    vec2 pt=ground-vec2(.13,1.)*ground.y;
    int j=int(clamp(floor(pt.x/.55+6.),0.,11.));
    vec2 b=pivots[j];
    float hw=abs(b.x-.13*b.y)*.27+abs(b.y+.13*b.x)*.02;
    float penumbra=.004+.018*abs(ground.y);
    float shadow=1.-smoothstep(hw-penumbra,hw+penumbra,abs(pt.x-(float(j)-5.5)*.55));
    env*=mix(vec3(1),vec3(.42,.43,.50),shadow*.80);
   }
  }
  if(ray.z<-.005||ray.z>.005){
   bool floorHit=ray.z<0.;
   float distanceZ=((floorHit?0.:3.2)-ro.z)/ray.z;
   vec2 pt=ro.xy+distanceZ*ray.xy;
   int g=int(clamp(floor(pt.x/.55+6.),0.,11.));
   vec2 dd=pt-vec2((float(g)-5.5)*.55,0.);
   vec2 b=pivots[g];
   float occ=length(vec2(max(abs(dot(dd,b))-.24,0.),dot(dd,vec2(-b.y,b.x))));
   float vignette=glow(11.*occ);
   env*=1.-.64*vignette;
   if(abs(pt.y)<.10&&abs(dd.x)<.10){
    float radius=length(dd);
    if(radius<.082)env=mix(vec3(.22,.096,.028),vec3(.7,.4,.15),sat(dd.x*11.+.4))*(.83+.8*glow((radius-.066)*310.));
   }
   if(abs(ray.y)>.001){
    float dt=-ro.y/ray.y;
    vec3 axis=ro+dt*ray;
    float z=floorHit?axis.z:3.2-axis.z;
    float dx=abs(axis.x-(float(g)-5.5)*.55)*abs(ray.y)/length(ray.xy);
    float r=z<.015?.076:(z<.035?.045:.023);
    if(dt>0.&&dx<r&&z>=0.&&z<.077)env=vec3(.68,.38,.15)*(.6+.95*glow(5.*(dx/r-.63)));
   }
  }
  return env;
 }
 float i=float(hit);
 // Millimetre-scale edge roll and brushed grain fixed in object space.
 
 float edge=narrow>.5?.02-abs(local.y):.27-abs(local.x);
 vec2 tanEdge=narrow>.5?sign(local.y)*vec2(-turn.y,turn.x):sign(local.x)*turn;
 float bevel=1.-smoothstep(0.,.0035,edge);
 vec2 N=normalize(norm+tanEdge*bevel);
 vec2 st=vec2(narrow>.5?local.y:local.x,local.z);
 vec2 p=st*vec2(1.13,.91)+fract(i*vec2(.38197,.7134));
 vec2 incoming=normalize(ray.xy);
 float ndv=sat(dot(-incoming,N));
 // Explicit footprint keeps fine highlights stable even at grazing angles.
 float px=nearZ/(size.y*focal);
 float lod=log2(max(1.,float(textureSize(patina,0).x)*px*.88/max(.32,ndv)));
 float brush=textureLod(patina,p,lod).r-.5;
 float hairline=textureLod(patina,p*vec2(.42,.18),max(0.,lod-1.15)).r
              -textureLod(patina,p*vec2(.42,.18),lod+2.5).r;
 float oxide=textureLod(patina,p*vec2(.38,.21)+.26,max(0.,lod-1.)).r-.5;
 vec2 refl=reflect(incoming,N);
 float fres=pow(1.-ndv,3.);
 float d=local.z/3.2;
 float sky=smoothstep(-.8,.7,refl.y);
 float refU=.5+.42*refl.x+.036*oxide;
 float v=.64-.38*d-ray.z*.34;
 vec3 landscape=mix(textureLod(sofa,vec2(refU,v),5.3).rgb,textureLod(sea,vec2(1.-refU,v),4.2).rgb,sky);
 float ambient=dot(landscape,vec3(.32,.56,.12));
 float sun=glow(6.*(refl.x-.22+.035*brush))*smoothstep(.25,.8,refl.y);
 float lamp=glow(7.*(refl.x+.44+.024*oxide))*smoothstep(.12,.91,-refl.y);
 float strip=glow(22.*(refl.x-.35))*glow(2.6*(d-.50));
 float hue=fract(i*.61)-.5;
 vec3 metal=mix(vec3(.55,.302,.141),mix(vec3(.73,.635,.50),vec3(.159,.157,.155),sat(light.z-1.)),sat(light.z));
 float occlusion=(1.-.55*glow(17.*d)-.35*glow(12.*(1.-d)))*(1.-.30*narrow);
 vec3 base=metal*(.43+.30*sky+.56*ambient+.54*sun+.30*lamp+.13*hue);
 base*=1.+.66*brush+.34*oxide+.97*hairline;
 base+=landscape*(.054+.17*fres)+vec3(.97,.70,.39)*(.33*strip+.33*sun+.13*lamp)*(.75+brush);
 float rim=1.-smoothstep(0.,.0026+px*.60,edge);
 base+=vec3(1.,.79,.53)*rim*(.24+.25*sky+.16*lamp+.12*sun+.3*brush);
 vec3 night=base*vec3(.32,.36,.51)+metal*vec3(2.38,1.83,1.21)*glow(4.5*d)*glow(2.8*st.x)*(.97+.58*brush);
 return mix(base,night,dusk)*occlusion;
}
void main(){
 float t=lens.x;
 vec3 c;
 if(t<0.)c=court(.45,lens.y);
 else{
 float amount=ramp(.055,.155,t)*(1.-ramp(.65,.79,t));
 if(amount<.001)c=exterior(light.y);
 else{
 vec3 blade=court(sat((t-.105)/.621),0.);
 if(amount>.995)c=blade;
 else c=mix(exterior(light.y),blade,smoothstep(.0,1.,amount));
 }}
 col=vec4(c+vec3(grain(gl_FragCoord.xy)-.5)*.009,1.);
}`;
const names=['villa','blue','sea','sofa','patina'];
function preload(imgs,mobile,cb,late=false){
 names.forEach((key,i)=>{
 if(!late&&(i===1||i===2||i===3))return;let url=i===4?asset(imgs.intro&&imgs.large&&!mobile?'bronze-4k':'bronze-lite'):asset(key+(mobile&&i<4?'-m':''));
 if(i===4&&imgs.large&&!mobile&&imgs[key]?.ready&&imgs[key]?.url===asset('bronze-4k')){cb(4);return}
 if(imgs[key]?.url===url){
  if(imgs[key].ready){cb(i);if(i===4&&!imgs.intro&&imgs.large&&!mobile&&!imgs[key].upgrading)imgs.upgrade(imgs[key])}
  return
 }
 const img=new Image();imgs[key]=img;img.url=url;img.onload=()=>{if(imgs[key]===img){img.ready=true;cb(i);if(i===4&&imgs.large&&!imgs.intro)imgs.upgrade(img)}};img.onerror=()=>{if(imgs[key]!==img)return
  if(url===asset('bronze-4k'))url=asset('bronze-lite')
  else if(url!==asset(key))url=asset(key)
  else{imgs.intro?.error();return}
  img.src=url};img.src=url;
 })
}
function openGL(c,imgs){
 const gl=c.getContext('webgl2',{preserveDrawingBuffer:c.parentElement.id==='source',alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)throw Error('2D');
 imgs.large=imgs.large&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096;
 const p=gl.createProgram();
 for(let [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(p,shader)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 const loc=n=>gl.getUniformLocation(p,n);
 const textures=names.map((name,i)=>{
  gl.uniform1i(loc(name),i);let tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(let param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,i===4?gl.REPEAT:gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([45,30,18,255]));return tex;
 })
 const light=loc('light'),lens=loc('lens'),ang=loc('pivots[0]'),mob=loc('mobile'),size=loc('size');
 return {load(i){let img=imgs[names[i]];if(!img.ready||textures[i].source===img)return;textures[i].source=img;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texImage2D(gl.TEXTURE_2D,0,i===4?gl.R8:gl.RGBA,i===4?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)},
 draw(s,b,m){gl.viewport(0,0,c.width,c.height);gl.uniform2f(size,c.width,c.height);gl.uniform4f(light,s.time,s.night,s.finish,c.width/c.height);gl.uniform4f(lens,s.t,s.view,s.mx,s.my);gl.uniform2fv(ang,b);gl.uniform1f(mob,m?1:0);gl.drawArrays(gl.TRIANGLES,0,3)}
 }
}
function flat(c,imgs){
 const g=c.getContext('2d',{alpha:false})
 return {load(){},draw(s,b){
 const w=c.width,h=c.height,t=s.t,ride=t>=0,path=!ride&&s.view===2,f=clamp((t-.105)/.621);
 function photo(key,a){let img=imgs[key];if(!img?.ready)return;let z=Math.max(w/img.width,h/img.height);g.globalAlpha=a;g.drawImage(img,(w-img.width*z)*.57,(h-img.height*z)*.5,img.width*z,img.height*z)}
 g.fillStyle='#21170f';g.fillRect(0,0,w,h);
 let alpha=ride?pulse(.055,.155,t)*(1-pulse(.65,.79,t)):1
 if(ride){photo('villa',1);photo('blue',s.night)}
 if(!alpha){g.globalAlpha=1;return;}
 photo(path?'sofa':'sea',alpha);
 if(s.night){g.globalAlpha=alpha*s.night*.58;g.fillStyle='#05152c';g.fillRect(0,0,w,h)}
 g.globalAlpha=alpha;
 let [x,y]=ride?[.087*Math.sin(f*6.28)+.015*s.mx,-.71-2.54*pulse(.03,.39,f)+3.87*pulse(.47,.88,f)]:path?[-1.925,1.30]:seat
 let rot=ride?0:path?Math.PI:Math.atan2(1.925,1.348),dy=Math.cos(rot),dx=Math.sin(rot),fl=Math.max(h,w*.53)*(ride?1.02:1.13)
 let faces=[]
 if(!ride||y<.29)for(let i=0;i<12;i++){
  let a=b[i*2],r=b[i*2+1],cx=(i-5.5)*.55
  let edges=[[-.27,-.02],[.27,-.02],[.27,.02],[-.27,.02]].map(([l,k])=>{
   let X=cx+l*a-r*k-x,Y=l*r+k*a-y,D=X*dx+Y*dy,z=fl/Math.max(.009,D),m=ride?1.55:path?1.58:1.15;
   return [w*.5+(X*dy-Y*dx)*z,h*.5+(m-3.135)*z,h*.5+(m-.065)*z,D]
  })
  edges.forEach((l,k)=>{let r=edges[(k+1)%4];if(Math.max(l[3],r[3])<.008||Math.max(l[0],r[0])<0||Math.min(l[0],r[0])>w)return;faces.push([l,r,(l[3]+r[3])*.5,k%2])})
 }
 faces.sort((a,b)=>b[2]-a[2]);
 for(let [a,d,z,side] of faces){
  let [x0,y0,z0]=a,[x1,y1,z1]=d;if(Math.abs(x0-x1)<.1)continue;
  let q=g.createLinearGradient(x0,0,x1,0),m=[['#3a1a0c','#b47136'],['#827665','#e9dabb'],['#161413','#545151']][Math.round(s.finish)];
  q.addColorStop(0,m[0]);q.addColorStop(.93,side?'#392412':m[1]);q.addColorStop(1,'#f3be7b');
  g.save();g.fillStyle=q;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x1,z1);g.lineTo(x0,z0);g.closePath();g.fill();g.clip();
  if(imgs.patina?.ready){g.globalAlpha=alpha*.44;g.globalCompositeOperation='overlay';g.drawImage(imgs.patina,Math.min(x0,x1),Math.max(-500,y0),Math.abs(x0-x1),Math.min(h+1000,z0-y0))}
  g.globalCompositeOperation='source-over';g.fillStyle='#06070f';g.globalAlpha=s.night*.48;g.fillRect(0,0,w,h);g.restore()
 }
 g.globalAlpha=1;
 }}
}
function mount(el,notify){
 const imgs={intro:notify,large:!el.closest('#views,.brief')&&!navigator.connection?.saveData&&(navigator.deviceMemory||8)>2};
 const capture=el.id==='source';
 let settle=0,slow=false;
 let c=el.querySelector('canvas'),engine,gl=false,obs,frame=0,alive=true,mobile,request=true,last=0,streak=0;
 const s={time:0,night:0,finish:0,angle:35,t:0,view:0,mx:0,my:0,still:false},b=new Float32Array(24),ready=new Set
 function fallback(){
  gl=false;let n=document.createElement('canvas');n.setAttribute('aria-hidden','true');c.replaceWith(n);c=n;engine=flat(c,imgs);el.dataset.renderer='canvas';request=true
 }
 try{if((location.protocol==='file:'&&!pictures.villa?.startsWith('data:'))||location.search.includes('lite'))throw Error('lite');engine=openGL(c,imgs);gl=true;el.dataset.renderer='webgl';c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(alive){fallback();fit();render(performance.now())}})}
 catch(err){fallback();if(err.message!=='2D'&&err.message!=='lite')console.warn(err.message)}
 imgs.upgrade=preview=>{
  if(mobile)return;preview.upgrading=true;const detail=new Image();detail.url=asset('bronze-4k');
  detail.onload=()=>{preview.upgrading=false;if(alive&&!mobile&&imgs.patina===preview){detail.ready=true;imgs.patina=detail;loadTexture(4)}}
  detail.onerror=()=>{preview.upgrading=false};detail.src=detail.url
 }
 let hydrated=!!notify
 function loadTexture(i){if(!alive)return;try{engine.load(i)}catch{fallback();fit()}ready.add(i);notify?.progress(ready.size*18);request=true;start()}
 function hydrate(){if(!hydrated){hydrated=true;preload(imgs,mobile,loadTexture,true)}}
 function fit(){
  let w=el.clientWidth,h=el.clientHeight;
  const budget=gl?(w<h?3600000:8400000):4200000;
  let d=capture?1:Math.min(Math.max(window.devicePixelRatio||1,gl?1.34:1),2.6,Math.sqrt(budget/Math.max(w*h,1)));
  if(slow)d=Math.min(d,Math.max(1,Math.sqrt(1500000/(w*h))));
  if(mobile!==undefined&&mobile!==(w<h*.95))c.style.opacity=0;
  const width=Math.max(1,Math.round(w*d)),height=Math.max(1,Math.round(h*d));
  if(c.width!==width)c.width=width;
  if(c.height!==height)c.height=height;
  if(mobile!==(w<h*.95)){
   mobile=w<h*.95;ready.clear();
   preload(imgs,mobile,loadTexture,hydrated)
  }request=true;start()
 }
 function render(now){
  if(!alive||!ready.has(0)||s.sleep||(notify&&ready.size<5))return;
  if((s.t<0||s.t>.05)&&!ready.has(4))return;
  if(s.t<0&&!ready.has(s.view===2?3:2))return;
  if(s.t>=.05&&(!ready.has(2)||!ready.has(1)))return;
  if(!s.still)s.time=now/1000;
  let f=clamp((s.t-.105)/.621);
  for(let i=0;i<12;i++){
   let a=(s.t<0?s.angle:88*pulse(.11+.013*(11-i),.43+.013*(11-i),f))*rad
   b[i*2]=Math.cos(a);b[i*2+1]=Math.sin(a)
  }
  engine.draw(s,b,mobile);c.style.opacity=1;
  if(notify){
   // Synchronize the first GPU frame only, before dismissing the cover.
   if(gl){const ctx=c.getContext('webgl2');ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,new Uint8Array(4));if(ctx.isContextLost())return}
   notify.finish();notify=null;imgs.intro=null
  }
  if(request&&last&&now-last>37&&now-last<340)streak++;else streak=Math.max(0,streak-1)
  const moving=request;
  last=now;request=false
  if(streak>=6&&!slow&&!s.capture&&!capture){slow=true;streak=0;fit()}
  if(slow&&moving){
   clearTimeout(settle);
   settle=setTimeout(()=>{if(alive){slow=false;streak=0;fit()}},230)
  }
 }
 function tick(now){frame=0;if(!alive||s.sleep)return;let animate=gl&&!s.still&&s.view!==2&&!document.hidden;if(request||(animate&&now-last>=39))render(now);if(animate)start()}
 function start(){if(!frame&&alive&&!s.sleep)frame=requestAnimationFrame(tick)}
 obs=new ResizeObserver(fit);obs.observe(el);fit();
 function show(){request=true;start()}document.addEventListener('visibilitychange',show);
 return {ready(){return ready.size===5},set(v){Object.assign(s,v);if(s.t<0||s.t>0)hydrate();show()},free(){alive=false;clearTimeout(settle);cancelAnimationFrame(frame);obs.disconnect();document.removeEventListener('visibilitychange',show);if(gl)c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}}
}
return {mount,blocked,seat,path,pulse,clamp}
})();
