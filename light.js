import"./chunk.js";var S=`attribute vec2 a;
varying vec2 uv;
void main(){uv=.5+.5*a;gl_Position=vec4(a,0.,1.);}`,k=`precision highp float;
varying vec2 uv;
uniform float clock;
uniform vec2 pointer;
uniform float page;
uniform float aspect;
float smoothGlow(float v,float w){float k=v/w;return 1./(1.+k*k);}
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 p=uv;
 float t=clock*.32+page*.62;
 float x=p.x;
 float wide=smoothstep(.7,2.4,aspect);
 vec2 d=(p-pointer)*vec2(min(aspect,2.),1.);
 float proximity=exp(-dot(d,d)*4.);
 float y=p.y-.085*proximity*sin(t*2.+d.x*5.)-.16*(page-.5);
 vec3 ink=vec3(.012,.075,.073);
 vec3 paint=ink;
 float edge=.42+.44*cos(3.91*x+.95+.36*cos(t))+.25*sin(7.3*x-.6*t);
 float v=y-edge;
 paint+=vec3(.015,.22,.166)*smoothGlow(v,.33);
 float spread=.015+.25*pow(.5+.5*sin(5.55*x+.5*t-.85),1.7);
 // A ribbon at grazing incidence resolves into parallel fine light threads.
 for(int i=0;i<4;i++){
   float j=float(i)*.3333;
   float m=x+.035*j*sin(6.*x+.3*t);
   float axis=.67+.43*sin(m*5.45+t*.56-1.82)+.13*sin(m*10.25-t*.75-.2)+spread*(j-.65);
   float z=y-axis+.035*j*cos(9.*m+t);
   float daylight=smoothstep(-.13,.29,z);
   vec3 jade=mix(vec3(.015,.28,.22),vec3(.19,.95,.65),daylight);
   float strength=.3+.7*pow(.5+.5*sin(m*5.2-t*.68+2.*j),2.);
   float silk=smoothGlow(z,.014+.082*j)*(.17+.35*daylight)+.28*smoothGlow(z,.004);
   paint+=jade*silk*strength;
   paint+=vec3(.34,.6,.43)*smoothGlow(z,.0019+.001*j)*strength;
   float thread=pow(.5+.5*sin(235.*z+12.*x+j*2.),5.);
   paint+=jade*.072*thread*smoothGlow(z-.045,.095);
 }
 float fold=y-.83-.32*cos(mix(3.9,5.3,wide)*x-1.1+.42*sin(t*.69))-.1*sin(t*.65+x*7.);
 float highlight=smoothstep(.43,.92,x);
 paint+=mix(vec3(.17,.42,.32),vec3(1.,.33,.14),highlight)*
        (smoothGlow(fold,.09)*.36+smoothGlow(fold,.015)*.45+smoothGlow(fold,.0022)*.54);
 float fineLines=pow(.5+.5*cos(87.*fold+2.*t+6.*sin(4.*x+.3*t)),8.);
 paint+=vec3(.31,.70,.56)*.19*fineLines*smoothGlow(fold-.075,.165);
 // Reserve negative space for the wordmark and the navigation below.
 paint*=.55+.45*smoothstep(.04,.35,abs(y-.42));
 paint=mix(ink,paint,smoothstep(.02,.38,p.y));
 paint+=(grain(gl_FragCoord.xy)-.5)*.036;
 gl_FragColor=vec4(paint,1.);
}`;function F(r,p,g){let a=r.querySelector("canvas"),t=a.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power",depth:!1});if(!t)return;let n=t.createProgram();for(let[e,o]of[[t.VERTEX_SHADER,S],[t.FRAGMENT_SHADER,k]]){let i=t.createShader(e);if(t.shaderSource(i,o),t.compileShader(i),!t.getShaderParameter(i,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(i));t.attachShader(n,i),t.deleteShader(i)}if(t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw Error(t.getProgramInfoLog(n));t.useProgram(n);let A=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,A),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let v=t.getAttribLocation(n,"a");t.enableVertexAttribArray(v),t.vertexAttribPointer(v,2,t.FLOAT,!1,0,0);let[L,b,R,E]=["clock","pointer","page","aspect"].map(e=>t.getUniformLocation(n,e)),s=0,u=!1,f=0,w=0,l=.72,c=.44,h=l,d=c;function x(){let e=a.clientWidth,o=a.clientHeight;if(!e||!o)return;let i=Math.min(devicePixelRatio,1.6,(p?940:1600)/e);a.width=Math.round(e*i),a.height=Math.round(o*i),t.viewport(0,0,a.width,a.height),t.uniform1f(E,e/o)}function y(e){if(s=requestAnimationFrame(y),e-f<(p?40:25))return;w+=Math.min(e-f,64)*.001,f=e,h+=(l-h)*.11,d+=(c-d)*.11;let o=r.getBoundingClientRect();t.uniform1f(L,w),t.uniform2f(b,h,d),t.uniform1f(R,Math.max(0,Math.min(1,(innerHeight-o.top)/o.height))),t.drawArrays(t.TRIANGLES,0,3),a.classList.contains("ready")||a.classList.add("ready")}function m(){cancelAnimationFrame(s),u&&!document.hidden&&!g.matches&&!t.isContextLost()&&(s=requestAnimationFrame(y))}new ResizeObserver(x).observe(a),r.addEventListener("pointermove",e=>{let o=r.getBoundingClientRect();l=(e.clientX-o.left)/o.width,c=1-(e.clientY-o.top)/o.height},{passive:!0}),r.addEventListener("pointerleave",()=>{l=.72,c=.44}),new IntersectionObserver(([e])=>{u=e.isIntersecting,m()}).observe(r),document.addEventListener("visibilitychange",m),g.addEventListener("change",m),a.addEventListener("webglcontextlost",()=>{a.classList.remove("ready"),cancelAnimationFrame(s)}),x()}export{F as createLight};
