/* Ringwork studio and portfolio. No dependencies or scroll interception. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), ar=document.documentElement.lang==='ar',
 t=(en,arabic)=>ar?arabic:en, motion=matchMedia('(prefers-reduced-motion: reduce)'),
 clamp=x=>Math.max(0,Math.min(1,x)), num=i=>'0'+(i+1);
const links=[...document.querySelectorAll('#work a')];
const order=[0,4,5,1,2,3];
const projects=[
 ['FAY’','فيء','Architecture · Dubai','عمارة · دبي','Turn twelve bronze screens and watch the courtyard slip from sunset into blue hour.','أدر الشرائح البرونزية الاثنتي عشرة وشاهد الفناء ينتقل من ضوء الغروب إلى زرقة المساء.','#20160f','#aa6132','#f5c998','art/fay.webp'],
 ['Northline','نورثلاين','Heating & cooling','تدفئة وتكييف','Turn the thermostat, compare repair costs and book a technician.','اضبط الحرارة وقارن تكاليف الإصلاح واحجز زيارة فنّي.','#24170f','#ad5133','#ffab86'],
 ['Shieldline','شيلدلاين','Pest control','مكافحة الحشرات','Pick a room on the house plan to find the right treatment.','اختر غرفة من مخطط المنزل لتعرف العلاج المناسب.','#0b2118','#497338','#ffdf63'],
 ['Clearflow','كلير فلو','Emergency plumbing','سباكة طارئة','Follow the nearest plumber on a map and see what to do while you wait.','تابع موقع أقرب سبّاك على الخريطة واعرف ما تفعله حتى يصل.','#061e2c','#007fa7','#80e7ff'],
 ['Maison','ميزون','Dental studio · Dubai','عيادة أسنان · دبي','Spend a day at the clinic, compare smiles and pick an appointment.','عش يوماً في العيادة وقارن الابتسامات واختر موعدك.','#1b2224','#876f5a','#f4dab7','art/interior.webp'],
 ['Lumière','لوميير','Cosmetic dentistry','تجميل الأسنان','Explore treatments on a 3D tooth, check prices and start a booking.','استكشف العلاجات على نموذج ثلاثي الأبعاد للسنّ واطّلع على الأسعار وابدأ الحجز.','#182823','#927549','#f1dbad']
].map((p,i)=>({name:t(p[0],p[1]),sector:t(p[2],p[3]),copy:t(p[4],p[5]),base:p[6],glow:p[7],accent:p[8],scene:p[9],url:new URL(links[i].getAttribute('href'),'https://ringwork.co/').href}));
const phone=content=>'<div class="rw-phone"><div class="rw-glass">'+content+'</div></div>';
const laptop=content=>'<div class="rw-laptop"><div class="rw-glass">'+content+'</div></div>';
const img=(src,c='')=>'<img alt="" draggable="false" decoding="async" class="'+c+'" src="'+src+'">';
const trade=(i,m)=>img('art/'+['','northline','shieldline','clearflow'][i]+(m?'-m':'')+t('','-ar')+'.jpg','rw-scroll');
const studio=$('#studio'),work=$('#work');
const stages=ar?['المخطط','الهوية','التجربة','الإطلاق']:['Blueprint','Identity','Interaction','Reveal'];
const captions=ar?['نرسم مسار الحجز.','نختار الألوان والخطوط.','نجرّب الموقع على الهاتف.','قد يكون موقعك التالي.']:['Map the path to booking.','Give the brand its voice.','Put it in your hands.','Your business could be next.'];
studio.innerHTML=`<div class="rw-pin"><div class="rw-build">
 <div class="rw-grid"></div>
 <div class="rw-top"><h2><i></i>${t('Behind the build','خلف التصميم')}</h2><a href="#work">${t('Skip to projects','تصفّح المشاريع')}</a></div>
 <div class="rw-art" aria-hidden="true">
  <div class="rw-draft"><div class="rw-paper">
  <svg viewBox="0 0 1000 650" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="2">
   <path pathLength="1" d="M1 1H999V649H1ZM0 51H1000M124 0V650M876 0V650M0 615H1000"/>
   <g transform="${ar?'translate(1000 0) scale(-1 1)':'translate(0 0)'}">
   <path pathLength="1" d="M128 27h111M399 27h263M554 304h335M720 134v340"/>
   <circle pathLength="1" cx="720" cy="304" r="151"/><circle pathLength="1" cx="720" cy="304" r="132"/>
   <rect pathLength="1" x="128" y="97" width="216" height="19" rx="9"/>
   <path class="rw-bold" pathLength="1" d="M129 161h263M129 218h243M129 274h229"/>
   <path pathLength="1" stroke-width="8" d="M128 320h334M128 339h260M128 404h368M128 423h240"/>
   <rect pathLength="1" x="128" y="472" width="142" height="38" rx="9"/><rect pathLength="1" x="280" y="472" width="143" height="38" rx="9"/>
   <path pathLength="1" stroke-width="17" d="M744 24h128M598 487h242"/>
   </g></svg>
   ${trade(1,false)}<div class="rw-cursor"></div>
  </div><b class="rw-palette"><strong>Aa</strong><i></i><i></i><i></i></b></div>
  ${phone(trade(1,true))}
 </div>
 <div class="rw-caption"><h3></h3><a class="rw-request" href="#preview">${t('Get a free preview','احصل على معاينة مجانية')}</a></div>
 <div class="rw-steps">${stages.map((s,i)=>'<button><i></i>'+num(i)+' &nbsp;'+s+'</button>').join('')}</div>
</div></div>`;
work.innerHTML=`<div class="rw-pin"><div class="rw-room">
 <div class="rw-back"></div>
 <div class="rw-shell">
 <div class="rw-top"><h2><i></i>${t('Concept websites','مواقع تجريبية')}</h2>
 <div class="rw-tools"><span dir="ltr"></span><button class="rw-pause"></button>
 <button class="rw-prev" aria-label="${t('Previous project','المشروع السابق')}">${t("Prev","السابق")}</button>
 <button class="rw-next" aria-label="${t('Next project','المشروع التالي')}">${t("Next","التالي")}</button></div></div>
 <div class="rw-main">
 <div class="rw-detail" aria-live="polite" aria-atomic="true"><div class="rw-kicker"></div><h3></h3><p></p>
 <div class="rw-actions"><button class="rw-view">${t('Try the site','جرّب الموقع')}</button>
 <a class="rw-like" href="#preview">${t('I want a site like this','أريد موقعاً كهذا')}</a></div></div>
 <button class="rw-devices" aria-label="${t('Open interactive preview','افتح المعاينة التفاعلية')}"><span class="rw-rig" aria-hidden="true"></span></button>
 </div>
 <div class="rw-index">${order.map(id=>projects[id]).map((p,i)=>'<button aria-label="'+p.name+'"><small>'+num(i)+'</small><span>'+p.name+'</span></button>').join('')}</div>
 </div></div></div>`;
const dialog=document.createElement('dialog');
dialog.className='rw-modal';
dialog.setAttribute('aria-label',t('Interactive preview','المعاينة التفاعلية'));
dialog.innerHTML=`<div class="rw-toolbar"><b></b><button data-size="1280">${t('Desktop','حاسوب')}</button><button data-size="390">${t('Mobile','هاتف')}</button><a target="_blank" rel="noopener">${t('Full site','الموقع الكامل')}</a><button class="rw-close" aria-label="${t('Close preview','إغلاق المعاينة')}">×</button></div><div class="rw-screen"></div>`;
document.body.append(dialog);
let current=-1,step=-1,paused=motion.matches,visible=false;
const room=$('.rw-room'),rig=$('.rw-rig'),toggle=$('.rw-pause'),back=$('.rw-back');
const steps=[...studio.querySelectorAll('button')],tabs=[...work.querySelectorAll('.rw-index button')];
function fay(m){
 const file=id=>'art/'+id+(m?'-m':'')+'.webp';
 return '<div class="rw-fay">'+img(file('villa'))+img(file('blue'),'rw-night')+
 '<div class="rw-blades">'+Array.from({length:12},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div>'+
 '<div class="rw-fcopy"><b dir="ltr">FAY’</b><div>'+t('A wall that turns<br><em>towards the sea.</em>','خصوصية<br>لا تحجب البحر.')+'</div><small>'+t('THE SEA COURT &nbsp; / &nbsp; DUBAI','الفناء البحري &nbsp; / &nbsp; دبي')+'</small></div></div>';
}
function reel(i,m){
 if(!i)return fay(m);
 if(i<4)return trade(i,m);
 if(i===4){
  const dir='art/';
  return '<div class="rw-maison">'+(m?img(dir+'interior.webp')+'<b>Maison<br>08:00</b>':img('art/maison.jpg'))+
   '<div class="rw-smiles">'+img(dir+'smile1-before.webp')+img(dir+'smile1.webp','rw-after')+'</div></div>';
 }
 return '<div class="rw-lumi">'+img('art/lumiere'+t('','-ar')+'.jpg')+'<div class="rw-shade"><small>Lumière Dental</small><b>'+t('Whitening','تبييض الأسنان')+'</b><i></i><span>'+t('60 minutes · from $240','٦٠ دقيقة · ابتداءً من ٢٤٠ دولاراً')+'</span></div></div>';
}
function playState(){
 room.classList.toggle('stopped',paused);room.classList.toggle('rw-playing',visible&&!paused&&!dialog.open&&!document.querySelector('.insights[open]')&&!document.hidden);
 toggle.hidden=motion.matches;
 toggle.setAttribute('aria-label',paused?t('Play animation','تشغيل الحركة'):t('Pause animation','إيقاف الحركة'));
 toggle.textContent=paused?t('Play','شغّل'):'Ⅱ';
}
room.addEventListener('rw:sync',playState);document.addEventListener('visibilitychange',playState);
 toggle.onclick=()=>{paused=!paused;playState()};
function display(i){
 if(current===i)return;
 current=i;room.dataset.project=String(order[i]);
 const p=projects[order[i]];
 room.style.setProperty('--base',p.base);room.style.setProperty('--glow',p.glow);room.style.setProperty('--accent',p.accent);
 back.style.backgroundImage=p.scene?'url('+p.scene+')':'none';
 $('.rw-tools span').textContent=num(i)+' / 06';
 $('.rw-kicker').textContent=(i?'':t('Featured  /  ','مميّز  /  '))+p.sector;
 $('.rw-detail h3').textContent=p.name;$('.rw-detail p').textContent=p.copy;
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 rig.innerHTML=laptop(reel(order[i],false))+phone(reel(order[i],true));
 room.dispatchEvent(new CustomEvent('rw:scene',{detail:order[i]}));
 if(!motion.matches&&!paused&&visible){
  $('.rw-detail').animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:380});
 }
}

// Each scene pins only while it fits. Short screens and reduced motion use the same buttons.
const build=$('.rw-build'),draft=$('.rw-draft'),paper=$('.rw-paper img'),hand=$('#studio .rw-phone');
function draw(s){
 const k=Math.min(3,Math.floor(s));
 if(step!==k){
  step=k;$('.rw-caption h3').textContent=captions[k];
  build.dataset.step=k;
  steps.forEach((b,j)=>b.setAttribute('aria-pressed',k===j));
 }
 const ease=value=>{const x=clamp(value);return x*x*(3-2*x)};
 const ink=ease(.52+s*.7),brand=ease((s-.65)*.95),mobile=ease((s-1.7)*1.45),end=ease((s-2.78)*1.68);
 build.style.setProperty('--inked',ink);
 build.style.setProperty('--brand',brand);
 build.style.setProperty('--mobile',mobile);
 build.style.setProperty('--finish',end);
 draft.style.transform='translateX('+((ar?7:-7)*mobile)+'%) scale('+(.91+.08*brand-.10*mobile+.11*end)+')';
 paper.style.clipPath='inset(0 '+((1-brand)*100)+'% 0 0)';
 build.style.setProperty('--depth',motion.matches?0:1-brand);
 build.style.setProperty('--lift',motion.matches?0:1-end);
 hand.style.transform='translateY('+(32*(1-mobile))+'%) rotate('+(8*(1-mobile))+'deg)';
 steps.forEach((b,j)=>b.firstElementChild.style.transform='scaleX('+clamp(s-j+.06)+')');
}
const tracks=[{el:studio,count:4,render:draw},{el:work,count:6,render:s=>display(Math.min(5,Math.floor(s)))}];
let raf=0,ready=false;

// The edge marker measures the whole document. The two scene controls advance
// one chapter at a time, including when the user's screen is too short to pin.
const path=document.createElement('div');
path.className='rw-path';
path.setAttribute('aria-hidden','true');
path.innerHTML='<i></i><b><span></span></b>';
document.body.append(path);
const label=path.querySelector('span'), sections=[
 ['#top','Home','الرئيسية'],['#studio','Behind the build','خلف التصميم'],
 ['.stmt','Building websites','تصميم المواقع'],['#work','Our work','أعمالنا'],['#founder','Founder','المؤسس'],
 ['.nums','In numbers','بالأرقام'],['#why','Why Ringwork','لماذا رينغ وورك'],
 ['rw-split','Before and after','قبل وبعد'],['#services','Services','خدماتنا'],['#how','Process','طريقة العمل'],
 ['#pricing','Pricing','الأسعار'],['#ai','Smart tools','الأدوات الذكية'],
 ['#faq','FAQ','الأسئلة'],['#preview','Free preview','معاينة مجانية'],['.foot','Contact','تواصل معنا']
].map(([selector,en,arabic])=>({el:$(selector),title:t(en,arabic)})).filter(a=>a.el);
const touch=matchMedia('(pointer:coarse)');
const prompts=tracks.slice(0,1).map((track,i)=>{
 const btn=document.createElement('button');
 btn.type='button';btn.className='rw-continue';
 btn.innerHTML='<span></span>';
 $(i?'.rw-shell':'.rw-build').append(btn);
 btn.onclick=()=>{
  const index=i?current:step;
  const behavior=motion.matches?'instant':'smooth';
  if(index===track.count-1||!track.pin){
   const target=i?$('#founder'):work;
   target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({behavior,block:'start'});
  }else select(track,index+1,behavior);
 };
 return btn;
});
let chapter='',hideLabel,guideState='';
function guide(){
 const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const fraction=clamp(scrollY/max);
 const line=innerHeight*.45;
 let title=sections[0].title;
 for(const a of sections){
  if(a.el.getBoundingClientRect().top>line)break;
  title=a.title;
 }
 if(fraction>.998)title=sections[sections.length-1].title;
 path.style.setProperty('--read',fraction);
 if(title!==chapter){
  label.textContent=title;
  if(chapter&&innerWidth>900){
   path.classList.add('rw-named');
   clearTimeout(hideLabel);
   hideLabel=setTimeout(()=>path.classList.remove('rw-named'),1350);
  }
  chapter=title;
 }
 const state=[step,current,tracks[0].pin,tracks[1].pin,touch.matches].join('/');
 if(guideState===state)return;
 guideState=state;
 const swipe=touch.matches;
 prompts.forEach((btn,i)=>{
  const a=tracks[i],index=i?current:step;
  const exit=!a.pin||index===a.count-1;
  const next=t('Explore our projects','تصفّح مشاريعنا');
  const hint=i?(swipe?t('Swipe up for more projects','اسحب لأعلى لمشاهدة المزيد'):t('Scroll for more projects','مرّر لمشاهدة المزيد من المشاريع')):
   (swipe?t('Swipe up to see the build','اسحب لأعلى لمتابعة التصميم'):t('Scroll to see the build','مرّر لمتابعة التصميم'));
  btn.classList.toggle('rw-leave',exit);
  btn.classList.toggle('rw-swipe',swipe&&!exit);
  btn.firstElementChild.textContent=exit?next:hint;
  btn.setAttribute('aria-label',exit?next:hint+t(' or select to see ',' أو اضغط لعرض ')+(i?projects[index+1].name:stages[index+1]));
 });
}
new ResizeObserver(request).observe(document.body);
touch.addEventListener('change',request);

function refresh(){
 raf=0;
 for(const a of tracks){
  if(!a.pin||(!ready&&a.el===work))continue;
  const rect=a.el.getBoundingClientRect();
  const s=clamp((a.top-rect.top)/a.distance)*a.count;
  if(a.last!==s){a.last=s;a.render(s)}
 }
 guide();
}
function request(){if(!raf)raf=requestAnimationFrame(refresh)}
function measure(){
 const header=$('#nav').offsetHeight,bar=$('.secbar')?.offsetHeight||0;
 path.style.setProperty('--head-height',header+'px');
 path.style.setProperty('--bar-height',bar+'px');
 work.style.setProperty('--navH',(header+bar)+'px');
 for(const a of tracks){
  const panel=a.el.firstElementChild;
  a.top=parseFloat(getComputedStyle(panel).top)||0;
  a.pin=a.el===studio&&!motion.matches&&panel.offsetHeight+a.top<=innerHeight+2;
  a.distance=Math.round(Math.min(innerHeight,950)*(a.el===studio?2.48:0));
  a.el.style.height=a.pin?(panel.offsetHeight+a.distance)+'px':'auto';
  a.last=null;
  if(!a.pin&&(ready||a.el===studio))a.render(a.el===studio?3.6:Math.max(0,current));
 }
 refresh();
 window.ScrollTrigger?.refresh();
}
function select(a,i,behavior='instant'){
 if(a.el===work&&!ready){ready=true;}
 if(a.pin){
  const y=scrollY+a.el.getBoundingClientRect().top-a.top+(i+(a.el===studio?.68:.5))/a.count*a.distance;
  window.scrollTo({top:y,behavior});
  refresh();
 }else {a.render(i+.68);guide()}
}
steps.forEach((b,i)=>b.onclick=()=>select(tracks[0],i));
tabs.forEach((b,i)=>b.onclick=()=>select(tracks[1],i));
$('.rw-prev').onclick=()=>select(tracks[1],(current+5)%6);
$('.rw-next').onclick=()=>select(tracks[1],(current+1)%6);
draw(0);display(0);
new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting&&!ready){ready=true;if(current<0)display(0);refresh()}
},{rootMargin:'480px'}).observe(work);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playState()}).observe(room);
let width=0;
const screenBox=$('.rw-screen'),modes=[...dialog.querySelectorAll('[data-size]')];
function fit(){
 if(!dialog.open)return;
 const frame=screenBox.firstElementChild;
 const scale=Math.min(1,screenBox.clientWidth/width,screenBox.clientHeight/(width===390?710:720));
 frame.width=width;frame.height=Math.min(Math.floor(screenBox.clientHeight/scale),width===390?844:960);
 frame.style.transform='translate(-50%,-50%) scale('+scale+')';
 modes.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===width));
}
modes.forEach(b=>b.onclick=()=>{width=+b.dataset.size;fit()});
function open(){
 if(current<0)display(0);
 const p=projects[order[current]],frame=document.createElement('iframe');
 frame.title=p.name;
 if(ar&&order[current]===4)frame.onload=()=>{const d=frame.contentDocument;if(d&&d.documentElement.lang!=='ar')d.querySelector('#langbtn')?.click()};
 dialog.querySelector('b').textContent=p.name;
 dialog.querySelector('a').href=p.url;
 width=innerWidth<760?390:1280;
 frame.src=p.url;
 screenBox.replaceChildren(frame);
 dialog.showModal();fit();playState();
}
$('.rw-view').onclick=$('.rw-devices').onclick=open;
$('.rw-close').onclick=()=>dialog.close();
dialog.onclose=()=>{screenBox.replaceChildren();playState()};
new ResizeObserver(fit).observe(screenBox);
const form=$('#f'),choice=document.createElement('div');
choice.className='rw-choice';choice.hidden=true;
choice.innerHTML='<span></span><button type="button" aria-label="'+t('Remove inspiration','إزالة الاختيار')+'">×</button>';
form.prepend(choice);
function reference(i){
 const name=projects[i]?.name||'';
 form.dataset.project=name;form.dataset.reference=i;
 choice.hidden=!name;
 choice.querySelector('span').textContent=t('Inspired by ','مستوحى من ')+name;
}
form.addEventListener('rw:reference',e=>reference(e.detail));choice.querySelector('button').onclick=()=>reference(-1);
form.addEventListener('reset',()=>reference(-1));
$('.rw-like').onclick=()=>reference(order[Math.max(0,current)]);
$('.rw-request').onclick=()=>reference(1);
addEventListener('scroll',request,{passive:true});
let winWidth=innerWidth;
addEventListener('resize',()=>{
 if(innerWidth===winWidth&&matchMedia('(pointer:coarse)').matches)return;
 winWidth=innerWidth;measure()
});
motion.addEventListener('change',()=>{paused=motion.matches;playState();measure()});
document.fonts.ready.then(measure);
addEventListener('load',measure);
addEventListener('rw:ready',measure);
playState();measure();
})();
