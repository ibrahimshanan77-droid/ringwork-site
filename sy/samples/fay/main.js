function launch(){
'use strict';
const $=sel=>document.querySelector(sel),$$=sel=>Array.from(document.querySelectorAll(sel)),root=$('#app');
const {clamp,pulse,seat,path,blocked}=FayScene;
const initialLang=document.documentElement.lang
function arabicPage(){return (new URLSearchParams(location.search).get('lang')||initialLang)==='ar'}
let ar=arabicPage(),l=(en,arabic)=>ar?arabic:en,dir=()=>ar?'rtl':'ltr';
function load(k){try{return JSON.parse(localStorage.getItem('fay.'+k))}catch{return null}}
function save(k,v){try{localStorage.setItem('fay.'+k,JSON.stringify(v));return true}catch{return false}}
const defaultScreen=()=>({angle:35,finish:0,night:0,view:1,room:0,width:'',budget:'',priority:0});
let state=defaultScreen(),cached=load('screen')
if(cached)for(let [key,lim] of Object.entries({angle:88,finish:2,night:1,view:2,room:2,priority:2,width:99,budget:100000000})){
 let n=Number(cached[key]);if((!['budget','width'].includes(key)||n>0)&&Number.isFinite(n)&&n>=0&&n<=lim&&cached[key]!==''&&(key==='width'||Number.isInteger(n)))state[key]=n;
}
if(!state.view)state.view=1
let reduce=load('reduced')??(matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData),scene,frame,update=()=>{},destroy=()=>{},route,progress=0,paused=false,audio,toastTimer,opener
const pages=()=>({home:l('Home','الرئيسية'),court:l('The court','الفناء'),finishes:l('Finishes','الخامات'),studio:l('Studio','الاستوديو'),design:l('Design your screen','صمّم حاجزك'),brief:l('My brief','ملخص اختياراتي')})
const rooms=()=>[l('Pool terrace','شرفة المسبح'),l('Dining courtyard','فناء الطعام'),l('Hotel suite','جناح فندقي')]
const focuses=()=>[l('Keep the sea in view','الحفاظ على إطلالة البحر'),l('Screen a garden path','حجب الجلسة عن الممرّ'),l('Soften afternoon light','تخفيف شمس العصر')]
const metals=()=>[l('Patinated bronze','برونز معتّق'),l('Champagne aluminium','ألمنيوم بلون الشمبانيا'),l('Blackened steel','فولاذ داكن')]
const times=()=>[l('Sunset','الغروب'),l('Blue hour','الغسق')]
const views=()=>[l('From the sofa','من الجلسة'),l('From the path','من الممرّ')]
function monogram(){return `<svg viewBox="0 0 44 39" aria-hidden="true" class="monogram">${['M1 10L10 8V36L1 38Z','M15 7L22 5.5V33.5L15 35Z','M27 4L32 3V31L27 32Z','M38 1.5L41 1V29L38 30Z'].map((d,i)=>`<path d="${d}" style="--i:${i}"/>`).join('')}</svg>`}
function arrow(){return `<svg class="northEast" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M4 4h16v16" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`}
function consultButton(){return `<button type="button" class="consult" data-action="consult" aria-haspopup="dialog"><span class="leaves" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</span><span>${l('Book a private consultation','احجز استشارة خاصة')}</span>${arrow()}</button>`}
function dubai(label,heading){
 const dest='Dubai+Design+District%2C+Dubai%2C+United+Arab+Emirates'
 const district=l('Dubai Design District','حي دبي للتصميم')
 const map='https://www.google.com/maps/'
 const contact=(channel,label,value)=>`<button type="button" class="contactLine" data-action="${channel}" aria-haspopup="dialog"><span>${label}</span><bdi dir="ltr">${value}</bdi>${arrow()}</button>`
 return `<section class="visit chapter" id="visit">
 <div class="visitText">
 ${label(6,'Dubai · By appointment','دبي · بموعد مسبق')}
 ${heading('Visit our','studio.','تفضّل بزيارة','الاستوديو.')}
 <div class="district"><strong>${district}</strong><span>${l('Monday – Friday · 10 am – 6 pm GST','الاثنين – الجمعة · ١٠ صباحًا – ٦ مساءً بتوقيت دبي')}</span></div>
 <div class="contacts">
 ${contact('phone',l('Phone','الهاتف'),'+971 4 000 0000')}
 ${contact('whatsapp',l('WhatsApp','واتساب'),'+971 50 XXX XXXX')}
 ${contact('email',l('Email','البريد'),'studio@fay.example')}
 </div>
 <small>${l('Concept showroom · Sample hours and contact details','صالة عرض افتراضية · أوقات وبيانات تواصل تجريبية')}</small>
 ${consultButton()}
 </div>
 <figure class="location">
 <a class="cartography" target="_blank" rel="noopener noreferrer" href="${map}search/?api=1&amp;query=${dest}" aria-label="${l('Open Dubai Design District in Google Maps','افتح حي دبي للتصميم في خرائط Google')}">
 <svg class="carto" viewBox="0 0 720 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <pattern id="plots" width="120" height="82" patternTransform="rotate(28)" patternUnits="userSpaceOnUse">
 <path fill="#39322a" d="M4 4h69v42H4zM78 4h38v42H78zM4 51h28v27H4zM36 51h80v27H36z"/>
 <path stroke="#514536" stroke-width="1" fill="none" d="M1 0v82M0 1h120M0 48h120M76 1v47M34 48v34"/>
 <path stroke="#2b2823" stroke-width="3" fill="none" d="M11 19h56m-24 0v22m48-33v31M42 64h68"/>
 </pattern>
 <pattern id="plotsB" width="153" height="96" patternTransform="rotate(-32)" patternUnits="userSpaceOnUse">
 <path fill="#3a332d" d="M4 4h53v32H4zM62 4h85v32H62zM4 41h77v51H4zM86 41h61v51H86z"/>
 <path stroke="#524738" stroke-width="1.5" fill="none" d="M1 0v96M0 1h153M0 39h153M59 1v38M83 39v57"/>
 <path stroke="#2b2823" stroke-width="5" fill="none" d="M68 20h74m-38-11v21M13 52v29h54M120 50v36"/>
 </pattern>
 <radialGradient id="mapShade"><stop offset=".3" stop-color="#0d0b06" stop-opacity="0"/><stop offset="1" stop-color="#100e0c" stop-opacity=".64"/></radialGradient>
 <path id="banks" d="M636 -45C583 100 516 178 521 281S573 439 436 477C332 506 210 425 139 526S59 602 -25 626"/>
 <path id="arteries" d="M-50 392C54 312 135 210 255 141S539 156 777 166M-17 224C181 199 244 215 295 342S399 514 505 650M-23 555C71 422 206 432 310 409S548 313 763 300M24 -24Q230 74 255 141T317 195L521 276Q674 314 693 637M310 -33Q342 47 306 108T215 240Q117 368 51 666"/>
 <path id="routePath" d="M43 339Q161 225 215 186Q260 144 306 132Q348 119 377 134L444 160Q465 170 447 195L404 260"/>
 </defs>
 <rect width="720" height="620" fill="#2c2722"/>
 <path fill="url(#plots)" d="M0 0h720v620H0z"/>
 <path fill="url(#plotsB)" d="M0 560 89 421 216 218 299 143 414 173 576 235 640 486 720 620H0z"/>
 <g stroke-linecap="round" fill="none">
 <use href="#banks" stroke="#8c7654" stroke-width="83"/><use href="#banks" stroke="#162127" stroke-width="79"/>
 <use href="#banks" stroke="#48514b" stroke-width="68"/><use href="#banks" stroke="#172327" stroke-width="66"/>
 <use href="#arteries" stroke="#191713" stroke-width="13"/><use href="#arteries" stroke="#ae7849" stroke-width="6"/><use href="#arteries" stroke="#3c3127" stroke-width="3.5"/>
 <path stroke="#956c44" stroke-width="2" d="M92 394Q175 295 161 245Q135 177 191 166Q247 166 258 200Q262 223 242 235Q161 291 145 350M278 69Q357 135 339 175Q307 237 271 184Q253 140 367 119M453 485Q415 461 418 407Q439 352 469 379T535 488"/>
 <circle cx="120" cy="235" r="78" stroke="#77603d" stroke-width="3"/><circle cx="120" cy="235" r="65" stroke="#191714" stroke-width="7"/>
 <path d="M119 185Q49 223 106 265T151 224Z" fill="#162327" stroke="#55422d" stroke-width="2"/>
 </g>
 <rect width="720" height="620" fill="url(#mapShade)"/>
 <g fill="none" stroke="#e2ad71" stroke-width="1"><circle cx="404" cy="260" r="74" opacity=".4" stroke-dasharray="2 5"/><circle cx="404" cy="260" r="46" opacity=".45"/>
 <use href="#routePath" class="routeLine" stroke-width="3" stroke-linecap="round"/></g>
 <g text-anchor="middle" fill="#fae9d4" font-family="Segoe UI,Arial,sans-serif" font-size="20" stroke="#1e1812" stroke-width="5" paint-order="stroke" stroke-linejoin="round">
 <text x="185" y="262">${l('Downtown Dubai','وسط مدينة دبي')}</text>
 <text x="219" y="389">${l('Business Bay','الخليج التجاري')}</text>
 <text transform="translate(522 235) rotate(-81)" font-style="italic" font-family="Georgia,serif">${l('Dubai Creek','خور دبي')}</text>
 <text x="405" y="321" font-size="23" font-weight="500">${district}</text>
 </g></svg>
 <span class="mapTitle">${l('Dubai, UAE','دبي، الإمارات')} <i></i> d3</span>
 <span class="pin" aria-hidden="true">${monogram()}</span>
 <span class="mapHint">${l('Open in Google Maps','افتح في خرائط Google')} ${arrow()}</span></a>
 <figcaption><span>${l('Illustrated district map','خريطة توضيحية للحيّ')}</span><a class="inkLink" href="${map}dir/?api=1&amp;destination=${dest}" target="_blank" rel="noopener noreferrer">${l('Get directions to d3','الاتجاهات إلى حي دبي للتصميم')} ${arrow()}</a></figcaption>
 </figure></section>`
}
function consultationMarkup(){
 return `<dialog id="consultation" aria-labelledby="consultHeading" aria-describedby="disclosure">
 <div class="sheet">
 <div class="row"><div class="eyebrow">${l('FAY’  /  Dubai','فيء  /  دبي')}</div><button type="button" class="close" aria-label="${l('Close consultation','إغلاق الاستشارة')}" data-action="dismiss" autofocus></button></div>
 <h2 id="consultHeading">${l('Private <em>consultation</em>','استشارة <em>خاصة</em>')}</h2>
 <p id="disclosure">${l('Portfolio demo. Prepare a draft on this device. No message will be sent or appointment booked.','نموذج تجريبي. يمكنك إعداد مسوّدة على جهازك. لن يتمّ إرسال رسالة أو حجز موعد.')}</p>
 <form id="booking">
 <details class="projectSummary"><summary><span id="selection"></span></summary><dl></dl></details>
 <label>${l('Your name','الاسم')}<input name="visitor" dir="auto" required maxlength="90" autocomplete="name" placeholder="${l('Full name','الاسم الكامل')}"></label>
 <label>${l('Preferred contact','طريقة التواصل المفضّلة')}<select name="channel">
 <option value="email">${l('Email','البريد الإلكتروني')}</option><option value="phone">${l('Phone call','مكالمة هاتفية')}</option><option value="whatsapp">${l('WhatsApp','واتساب')}</option></select></label>
 <label><span id="reachLabel"></span><input name="reach" dir="ltr" required maxlength="128"></label>
 <label>${l('Visit preference · Dubai time','الموعد المفضّل · بتوقيت دبي')}<select name="slot">${[
 l('Any weekday, 10 am – 6 pm','أي يوم من الاثنين إلى الجمعة، ١٠ ص – ٦ م'),
 l('Weekday morning, 10 am – noon','صباحًا، ١٠ ص – ١٢ ظهرًا'),
 l('Weekday afternoon, noon – 4 pm','بعد الظهر، ١٢ – ٤ م'),
 l('Weekday evening, 4 – 6 pm','مساءً، ٤ – ٦ م')].map(t=>`<option>${t}</option>`).join('')}</select></label>
 <label>${l('Project notes · optional','ملاحظات عن المشروع · اختياري')}<textarea name="notes" rows="2" maxlength="650" dir="auto" placeholder="${l('Which view would you like to keep?','ما الإطلالة التي تودّ الحفاظ عليها؟')}"></textarea></label>
 <button class="reviewBtn" type="submit">${l('Review request','راجع طلبك')}${arrow()}</button></form>
 <div id="draft" hidden><label>${l('Your consultation draft','مسوّدة طلبك')}<textarea id="draftText" rows="12" readonly></textarea></label>
 <button class="reviewBtn" data-action="saveDraft">${l('Download request','تنزيل الطلب')}<span aria-hidden="true">↓</span></button>
 <div class="row"><button class="inkLink" data-action="revise">${l('Edit details','تعديل التفاصيل')}</button><button class="inkLink" data-action="copyDraft">${l('Copy request','نسخ الطلب')}</button></div>
 <p id="draftStatus" role="status"></p></div>
 </div></dialog>`
}
function openConsultation(channel='email'){
 closeMenu();pauseFilm()
 const dlg=$('#consultation'),f=$('#booking'),fields=f.elements,reach=fields.reach
 const sel=summary()
 $('#selection').textContent=[metals()[state.finish],'\u2066'+num(state.angle)+'°\u2069',times()[state.night]].join('  ·  ')
 f.querySelector('dl').innerHTML=sel.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')
 let addresses={email:'',phone:'',whatsapp:''},current=channel
 const setReach=()=>{
  addresses[current]=reach.value;current=fields.channel.value
  const email=current==='email'
  $('#reachLabel').textContent=email?l('Email address','البريد الإلكتروني'):current==='phone'?l('Phone number','رقم الهاتف'):l('WhatsApp number','رقم واتساب')
  reach.type=email?'email':'tel';reach.autocomplete=reach.type
  reach.placeholder=email?'name@example.com':'+971 …'
  reach.value=addresses[current];reach.setCustomValidity('')
 }
 fields.channel.value=channel;fields.channel.onchange=setReach;setReach()
 fields.visitor.oninput=()=>fields.visitor.setCustomValidity('')
 reach.oninput=()=>reach.setCustomValidity('')
 f.onsubmit=e=>{
  e.preventDefault()
  const name=fields.visitor.value.trim(),address=reach.value.trim(),digits=address.replace(/[٠-٩]/g,n=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(n))).replace(/[۰-۹]/g,n=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(n))).replace(/[\s()-]/g,'')
  if(!name)fields.visitor.setCustomValidity(l('Please enter a name.','أدخل اسمًا.'))
  if(current!=='email'&&!/^\+?\d{7,15}$/.test(digits))reach.setCustomValidity(l('Use 7 to 15 digits, with your country code.','أدخل رقمًا من ٧ إلى ١٥ خانة مع رمز البلد.'))
  if(!f.reportValidity())return
  $('#draftText').value=[
   l('FAY’ — Private consultation request','فيء — طلب استشارة خاصة'),l('Dubai Design District','حي دبي للتصميم'),'',
   name,fields.channel.selectedOptions[0].text+' — '+address,fields.slot.value+l(' (Dubai time)',' (بتوقيت دبي)'),fields.notes.value.trim(),'',briefText()
  ].join('\n')
  f.hidden=true;$('#draft').hidden=false;$('#draftStatus').textContent=''
  dlg.scrollTop=0;$('#draftText').focus({preventScroll:true})
 }
 dlg.onclose=()=>{f.reset();f.hidden=false;f.querySelector('details').open=false;$('#draftText').value='';$('#draft').hidden=true;fields.visitor.setCustomValidity('');reach.setCustomValidity('');fields.channel.onchange=null;f.onsubmit=null;addresses={}}
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
 dlg.showModal();dlg.scrollTop=0
}
function downloadText(filename,content){
 const url=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'})),a=document.createElement('a')
 a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1400)
}
function mountReveals(){
 const scope=$('#story'),motion=!reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!motion)return ()=>{}
 const targets=[
  ['.folio',0],['.unfold > span:first-child, .hourHead h2',65],['.unfold > span+span',160],
  ['.lead, .hourHead p, .invitation p, .district',225],
  ['.lookOptions, .samples button, .answers details, .contactLine',145],
  ['#finding,.visitText small',230],['.essay .inkLink, .choiceRow, .visitText .consult, .location figcaption',310],
  ['.elevation, .specLine',80],['.viewWindow, .machining, .metalPlate, .splitHour, .cartography',0],
  ['.footUpper, .footLower',70]
 ]
 const frames=new Set()
 function count(el){
  const nums=Array.from(el.querySelectorAll('b'),(b,i)=>[b,['6.6','550','40'][i]])
  const start=performance.now()+120
  function tick(now){
   frames.delete(id)
   nums.forEach(([b,n],i)=>{
    const t=clamp((now-start-i*105)/950)
    b.textContent=num(Number((Number(n)*(1-(1-t)**3)).toFixed(n.includes('.')?1:0)))
   })
   if(now<start+1200){id=requestAnimationFrame(tick);frames.add(id)}
  }
  let id=requestAnimationFrame(tick);frames.add(id)
 }
 const io=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue
   io.unobserve(target)
   target.classList.add('arrived')
   if(target.matches('.specLine'))count(target)
  }
 },{rootMargin:'0px 0px -3% 0px'})
 for(const [sel,base] of targets)scope.querySelectorAll(sel).forEach(el=>{
  const sequence=el.matches('.samples button,.answers details,.contactLine')?Array.from(el.parentElement.children).indexOf(el)*75:0
  el.style.setProperty('--delay',base+sequence+'ms')
  if(el.matches('.viewWindow,.machining,.metalPlate,.splitHour,.cartography')){
   el.classList.add('photoReveal')
   if(!el.querySelector('.slats'))el.insertAdjacentHTML('beforeend',`<span class="slats" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</span>`)
  }else el.classList.add('sweep')
  io.observe(el)
 })
 scope.querySelectorAll('.finDrawing g').forEach((el,i)=>{
  el.style.setProperty('--i',ar?11-i:i)
  el.querySelectorAll('.plane,.edge').forEach(p=>p.setAttribute('pathLength','1'))
 })
 return ()=>{io.disconnect();frames.forEach(id=>cancelAnimationFrame(id))}
}
function polish(){
 const activeMotion=!reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!activeMotion)return
 $$('.consult').forEach(button=>{
  button.onpointermove=e=>{
   if(e.pointerType!=='mouse')return
   const r=button.getBoundingClientRect()
   button.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*9+'px')
   button.style.setProperty('--dy',((e.clientY-r.top)/r.height-.5)*6+'px')
  }
  button.onpointerleave=()=>{button.style.removeProperty('--dx');button.style.removeProperty('--dy')}
 })
}
const brand=()=>`<a href="#home" class="logo" aria-label="${l('FAY’ home','فيء، الصفحة الرئيسية')}">${monogram()}<span>${l('FAY’','فيء')}</span></a>`
function link(k,cls='',text=''){return `<a class="${cls}" href="#${k}" ${route===k?'aria-current="page"':''}>${text||pages()[k]}</a>`}
const pic=(id,alt='',cls='',lazy=false)=>`<picture class="${cls}">${['villa','blue','sea','sofa'].includes(id)?`<source media="(max-aspect-ratio: 9/10)" srcset="${asset(id+'-m')}">`:''}<img src="${asset(id)}" alt="${alt}" ${lazy?'loading="lazy"':''} decoding="async" draggable="false"></picture>`
function nav(){
 return `<header>${brand()}<nav>${['court','finishes','studio'].map(k=>link(k)).join('')}${route==='home'?`<button data-action="visit">${l('Visit','زيارتنا')}</button>`:''}</nav><div class="end"><button data-action="lang" lang="${l('ar','en')}" class="language">${l('العربية','English')}</button>${link(route==='design'?'brief':'design','under')}${route==='home'?`<button class="navBook" data-action="consult" aria-haspopup="dialog">${l('Enquire','تواصل')}${arrow()}</button>`:''}<button id="menuOpen" data-action="menu" aria-haspopup="dialog" aria-label="${l('Menu','القائمة')}"><i></i><i></i></button></div></header>`
}
function menu(){
 return `<dialog id="menu" aria-label="${l('Navigation','القائمة')}"><div class="menuBody"><div class="menuPic"><picture><img loading="lazy" src="${asset('blue-m')}" alt=""></picture><span>FAY’ &nbsp; / &nbsp; RINGWORK STUDIO</span></div><div class="menuText"><div class="row">${brand()}<button class="close" data-action="close" aria-label="${l('Close menu','إغلاق القائمة')}"></button></div><nav>${Object.keys(pages()).map(k=>link(k)).join('')}</nav><div class="tools"><button class="menuVisit" data-action="visit">${l("Visit our studio","زيارة الاستوديو")}</button><button class="menuBook" data-action="consult" aria-haspopup="dialog">${l("Book a private consultation","احجز استشارة خاصة")}</button><a style="font-size:.95rem;text-decoration:underline;text-underline-offset:5px" href="film.html${l('','?lang=ar')}">${l('Studio presentation','عرض الاستوديو')}</a><button data-action="motion">${l('Motion','الحركة')} &nbsp; ${reduce?l('Reduced','مخفّفة'):l('Full','كاملة')}</button><button data-action="film">${l('Play courtyard film','شاهد فيلم الفناء')}</button><button data-action="full">${l('Full screen','ملء الشاشة')}</button></div><small>${l('A fictional design study by Ringwork Studio','تصوّر معماري افتراضي من رينغ وورك ستوديو')}</small></div></div></dialog>`
}
function pop(msg){let t=$('#notice');t.textContent=msg;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),3100)}
function persist(){save('screen',state)}
let hideControlTimer;
function hintControls(){if(!playing)return;document.body.classList.add('controls');clearTimeout(hideControlTimer);hideControlTimer=setTimeout(()=>document.body.classList.remove('controls'),1400)}
window.addEventListener('pointermove',hintControls,{passive:true});
window.addEventListener('pointerdown',hintControls,{passive:true});
function pauseFilm(){clearTimeout(hideControlTimer);clearTimeout(holdEnd);cancelAnimationFrame(frame);document.body.classList.remove('controls');playing=false;document.body.classList.remove('present');if($('#filmbar'))$('#filmbar').hidden=true;}
function setProgress(n,smooth=false){
 if(route!=='home')return
 scrollTo({top:n*($('#journey').offsetHeight-innerHeight),behavior:smooth&&!reduce?'smooth':'instant'});progress=n;update()
}
function startAudio(){
 if(audio){audio.close();audio=null}
 else try{
  let a=audio=new AudioContext(),buf=a.createBuffer(1,a.sampleRate*6,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(let [f,rate,vol] of [[460,.11,.075],[1900,.14,.016],[128,.065,.11]]){
   let source=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain(),lfo=a.createOscillator(),amp=a.createGain()
   source.buffer=buf;source.loop=true;source.playbackRate.value=.77+rate;filter.type='lowpass';filter.frequency.value=f;gain.gain.value=vol;lfo.frequency.value=rate;amp.gain.value=vol*.63;lfo.connect(amp).connect(gain.gain);source.connect(filter).connect(gain).connect(a.destination);source.start();lfo.start()
  }
 }catch{audio=null;pop(l('Sound unavailable','الصوت غير متاح'))}
 soundLabel()
}
function soundLabel(){let b=$('#sound');if(!b)return;b.setAttribute('aria-pressed',!!audio);b.innerHTML=`<i>${[0,1,2,3,4].map(i=>`<b style="--i:${i}"></b>`).join('')}</i>${audio?l('Sound on','الصوت مفعّل'):l('Sound off','الصوت متوقف')}`}
const canvas=(id,lazy=false)=>`<div class="stage">${pic(id,'','poster',lazy)}<canvas aria-hidden="true"></canvas></div>`
const chapterPos=[0,.34,.612,.955];
let playing=false,playStart=0,holdEnd=0
function storyMarkup(){
 const plate=(key,alt,cls='')=>pic(key,alt,cls,true)
 const heading=(a,b,c,d)=>`<h2 class="unfold"><span><b>${l(a,c)}</b></span> <span><em>${l(b,d)}</em></span></h2>`
 const label=(n,en,arabic)=>`<div class="folio"><span dir="ltr">0${n}</span><i></i>${l(en,arabic)}</div>`
 const faq=[
 [l('Will the screen hide the terrace from everyone?','هل يحجب الحاجز الجلسة من كلّ الجهات؟'),l('The drawing tests a single point on the garden path. Walk to one side and you may see between the fins. Mark the paths, windows and seats that matter before choosing an angle.','يختبر الرسم نقطة واحدة على ممرّ الحديقة. خطوة إلى الجانب قد تكشف ما بين الشرائح. حدّد الممرّات والنوافذ وأماكن الجلوس التي تهمّك قبل اختيار الزاوية.')],
 [l('Why does turning the fins further hide the sea?','لماذا تختفي إطلالة البحر أحيانًا كلّما زادت الزاوية؟'),l('The sofa faces the water diagonally. At 35° the fins line up with that view. At 80° their broad faces cross it again. Try both angles in the designer.','تتّجه الجلسة نحو البحر بزاوية مائلة. عند ٣٥ درجة، تصطفّ الشرائح مع خطّ النظر. عند ٨٠ درجة، تعود وجوهها العريضة لتقطعه. جرّب الزاويتين في أداة التصميم.')],
 [l('How would this fit my space?','كيف يتلاءم الحاجز مع مساحتي؟'),l('Start with the width of the opening and a photograph taken from your seat. The bay shown here is 6.6 metres wide. An architect would check the final spacing, anchors and wind exposure on site.','ابدأ بعرض الفتحة وصورة من مكان جلوسك. يبلغ عرض الفتحة في هذا التصوّر ٦٫٦ أمتار. يراجع المهندس المسافات ونقاط التثبيت والتعرّض للرياح في الموقع.')],
 [l('What can I take to my architect?','ماذا يمكنني أن أقدّم للمهندس؟'),l('Choose a view, angle, finish and light. Add a width and budget if you know them. Download the brief in English or Arabic. Your selections stay in this browser until you clear them.','اختر المشهد والزاوية والتشطيب والإضاءة. أضف العرض والميزانية إن شئت، ثم نزّل الملخّص بالعربية أو الإنجليزية. تبقى اختياراتك في هذا المتصفّح إلى أن تمسحها.')]
 ]
 return `<div id="story">
 <section class="perspective chapter" id="views">
 <div class="essay">
 ${label(1,'The sightlines','خطوط الرؤية')}
 ${heading('Who can see','the terrace?','من يرى','جلستك؟')}
 <p class="lead">${l('A garden path runs past the villa. From the sofa, you want to see the water. From the path, you’d like the sofa to disappear.','يمرّ درب الحديقة بمحاذاة الفيلا. من جلستك تريد أن ترى البحر، ومن الممرّ تفضّل ألّا يراك أحد.')}</p>
 <div class="lookOptions" role="group" aria-label="${l('Viewpoint at 35 degrees','زاوية النظر عند ٣٥ درجة')}">${views().map((v,i)=>`<button data-look="${i+1}" aria-pressed="${i===0}">${v}</button>`).join('')}</div>
 <p id="finding" aria-live="polite"></p>
 <a class="inkLink" href="#design" data-use="angle">${l('Try this angle','جرّب هذه الزاوية')}</a>
 </div>
 <div class="viewWindow"><div class="windowClip">${canvas(savedView===1?'sea':'sofa',true)}<i class="sightPoint" aria-hidden="true"></i>
 <div class="windowNote"><span dir="ltr">35°</span><span id="viewNote"></span></div>
 <div class="slats" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div></div></div>
 </section>
 <section class="mechanism chapter">
 <div class="machining">${plate('bearing',l('A bronze fin seated on its circular pivot','شريحة برونزية ترتكز على محور دائري'))}</div>
 <div class="essay">${label(2,'Construction','آليّة الحركة')}${heading('Twelve fins.','One opening.','اثنتا عشرة شريحة،','وفتحة واحدة.')}
 <p class="lead">${l('Each fin turns around a concealed vertical axis. The pivots stay in place as the gaps open and close.','تدور كلّ شريحة حول محور رأسي مخفيّ. تتّسع الفراغات وتضيق فيما تبقى المحاور ثابتة في مكانها.')}</p>
 <svg class="elevation" viewBox="0 0 600 223" role="img" aria-label="${l('Axonometric study of twelve rotating fins','رسم يوضّح دوران الشرائح الاثنتي عشرة')}">
 <g fill="none" stroke="currentColor" stroke-width="1"><path d="M15 183L565 183l20 -12M15 29L565 29l20 -12" opacity=".55" stroke-dasharray="4 5"/><path d="M24 199v14m0 -7h552m0 -7v14"/></g>
 <g class="finDrawing">${Array.from({length:12},(_,i)=>`<g transform="translate(${47+46*i},24)"><path d="M0 -19V163" stroke="#e8c495" stroke-dasharray="2 3" opacity=".75"/><path class="plane" stroke="#edc694" fill="#80502d" stroke-width="1.2"/><path class="edge" stroke="#ba8650" fill="#32251c"/></g>`).join('')}</g>
 </svg>
 <div class="specLine">${[['6.6',l('m span','م عرض الفتحة')],['550',l('mm centres','مم بين المحاور')],['40',l('mm thick','مم سماكة الشريحة')]].map(([v,t])=>`<span><b dir="ltr">${num(+v)}</b>${t}</span>`).join('')}</div>
 <a class="inkLink" href="#studio">${l('Explore the plan','استكشف المخطّط')}</a></div>
 </section>
 <section class="metalStudy chapter"><div class="essay">${label(3,'The palette','التشطيبات')}${heading('How does it','catch the light?','كيف ينعكس الضوء','على المعدن؟')}
 <p class="lead">${l('Choose a surface to see how it changes the edge of the screen. The finish follows you into the designer.','اختر خامة لترى كيف يتغيّر طرف الشريحة مع الضوء. ينتقل اختيارك معك إلى أداة التصميم.')}</p>
 <div class="samples" role="group" aria-label="${l('Select a finish','اختر التشطيب')}">${metals().map((s,i)=>`<button data-metal-pick="${i}" aria-pressed="${state.finish===i}"><i class="sw s${i}"></i><span>${s}</span><i class="selector"></i></button>`).join('')}</div>
 <a class="inkLink" href="#finishes">${l('Move the light across the metal','حرّك الضوء على المعدن')}</a></div>
 <div class="metalPlate" data-metal="${state.finish}">${plate('seam',l('Late sunlight between two fins','ضوء المغيب بين شريحتين'))}<div class="glaze"></div><p aria-live="polite" id="metalNote"></p></div>
 </section>
 <section class="hours chapter"><div class="hourHead">${label(4,'The sea court','الفناء البحري')}<h2>${l('From sunset <em>to blue hour.</em>','من الغروب <em>إلى الغسق.</em>')}</h2><p>${l('Drag the line to change the time of day.','اسحب الخطّ لترى الفناء في ضوء مختلف.')}</p></div>
 <div class="splitHour" style="--cut:55%">
 ${plate('blue',l('The illuminated courtyard after sunset','الفناء المضاء بعد الغروب'))}${plate('villa',l('The same courtyard in late sun','الفناء نفسه تحت شمس المغيب'),'daylight')}
 <div class="hourLabels" dir="ltr"><button data-hour="100">${times()[0]}</button><button data-hour="0">${times()[1]}</button></div>
 <div aria-hidden="true" class="seamLine"><i><b></b><b></b><b></b></i></div>
 <input type="range" dir="ltr" class="hourRange" aria-label="${l('Compare sunset and blue hour','قارن بين الغروب والغسق')}" min="0" max="100" value="55">
 </div></section>
 <section class="questions chapter"><div>${label(5,'Before you design','قبل أن تبدأ')}${heading('A few','questions.','أسئلة','ترافق التصميم.')}</div>
 <div class="answers">${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 ${dubai(label,heading)}
 <section class="invitation chapter">${plate('closing',l('Bronze fins and a waterfront villa reflected in a Dubai infinity pool','انعكاس الفيلا وشرائح البرونز على مياه المسبح عند الغروب في دبي'))}<div>${heading('Start with','your view.','ابدأ','من إطلالتك.')}<p>${l('Set the angle, choose the metal and take a design brief to your architect.','اضبط الزاوية، واختر المعدن، واحفظ ملخّصًا تشاركه مع المهندس.')}</p>
 <div class="choiceRow">${consultButton()}${link('design','inkLink')}</div></div></section>
 <footer><div class="footUpper">${brand()}<nav aria-label="${l('Footer','تذييل الصفحة')}">${['court','finishes','studio','design','brief'].map(k=>link(k)).join('')}</nav><button class="inkLink" data-action="top">${l('Back to top','أعلى الصفحة')}</button></div>
 <div class="footLower"><span>${l('A fictional architectural study by Ringwork Studio','تصوّر معماري افتراضي من رينغ وورك ستوديو')}</span><a href="film.html${l('','?lang=ar')}">${l('Studio presentation','عرض الاستوديو')}</a></div></footer></div>`
}
let savedView=1,savedCut=null;const openQuestions=new Set();
function mountStory(){
 const stopReveal=mountReveals()
 $$('.answers details').forEach((d,i)=>{
  d.open=openQuestions.has(i)
  d.ontoggle=()=>{if(d.isConnected)d.open?openQuestions.add(i):openQuestions.delete(i)}
 })
 const block=$('#views'),plate=$('.metalPlate'),drawing=$('.elevation'),cut=$('.hourRange'),hour=$('.splitHour')
 let model=null,view=savedView,onscreen=false,prevAngle=-1,moved=savedCut!==null
 const draw=()=>{
  if(!model)return
  model.set({t:-1,view,night:0,finish:state.finish,angle:35,still:reduce,sleep:!onscreen})
 }
 const activate=()=>{
  if(!model)model=FayScene.mount(block.querySelector('.stage'))
  draw()
 }
 const watcher=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!block.isConnected)return
  if(e.target===block){onscreen=e.isIntersecting;if(onscreen)activate();else draw()}
  if(e.isIntersecting){e.target.classList.add('inView');if(e.target.contains(drawing))paint()}
 }),{threshold:0,rootMargin:'0px 0px -4% 0px'})
 $$('.chapter').forEach(el=>watcher.observe(el))
 const look=n=>{
  view=savedView=n
  $$('[data-look]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.look===n))
  $('#viewNote').textContent=views()[n-1]
  $('#finding').textContent=n===1?l('At 35°, the gaps line up with your view of the horizon.','عند ٣٥ درجة، تصطفّ الفتحات مع خطّ النظر نحو الأفق.'):l('From this spot on the path, the third fin blocks the direct view of the seat.','من هذه النقطة على الممرّ، تحجب الشريحة الثالثة الرؤية المباشرة للجلسة.')
  draw()
 }
 look(view)
 $$('[data-look]').forEach(b=>b.onclick=()=>{look(+b.dataset.look);if(!reduce)block.querySelector('.stage').animate([{opacity:.48},{opacity:1}],{duration:520,easing:'ease-out'})})
 $('[data-use]').onclick=()=>{state.view=view;state.angle=35;state.night=0;persist()}
 const pick=i=>{
  plate.dataset.metal=i
  $$('[data-metal-pick]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.metalPick===i))
  $('#metalNote').textContent=[l('Copper flecks in a deep brown patina.','لمعات نحاسية تتخلّل سطحًا بنّيًا داكنًا.'),l('A satin glow close to the colour of limestone.','بريق ساتاني بلون الحجر الكلسي.'),l('A dark edge against the setting sun.','حافّة داكنة في مواجهة شمس المغيب.')][i]
  draw()
 }
 pick(state.finish)
 $$('[data-metal-pick]').forEach(b=>b.onclick=()=>{const i=+b.dataset.metalPick;state.finish=i;pick(i);persist();if(!reduce)$('.glaze').animate([{transform:'translateX(-90%)'},{transform:'translateX(90%)'}],{duration:950,easing:'ease-out'})})
 function reveal(value){
  if(moved)savedCut=value
  hour.style.setProperty('--cut',value+'%');cut.value=value
  cut.setAttribute('aria-valuetext',`${times()[0]} ${value}% · ${times()[1]} ${100-value}%`)
 }
 cut.oninput=()=>{moved=true;reveal(+cut.value)}
 $$('[data-hour]').forEach(b=>b.onclick=()=>{moved=true;reveal(+b.dataset.hour)})
 reveal(savedCut??55)
 const planes=$$('.plane'),edges=$$('.edge')
 function paint(){
  const vh=innerHeight,r=drawing.getBoundingClientRect(),p=clamp((vh-r.top)/(vh+r.height))
  let a=reduce?35:Math.round(4+77*pulse(.04,.91,p))
  if(a!==prevAngle){
   prevAngle=a
   planes.forEach((face,i)=>{
    const t=(reduce?a:Math.min(84,Math.max(2,a+((i-5.5)*1.7))))*Math.PI/180
    const x=+(22*Math.cos(t)+6*Math.sin(t)).toFixed(2),y=+(13*Math.sin(t)).toFixed(2)
    face.setAttribute('d',`M${-x} ${y}L${x} ${-y}v154L${-x} ${154+y}Z`)
    face.style.fill=`hsl(26 46% ${28+16*Math.sin(t*2+i*.15)}%)`
    edges[i].setAttribute('d',`M${x} ${-y}l2 1v154l-2 -1Z`)
   })
  }
  if(!reduce&&!moved){const t=hour.getBoundingClientRect().top;if(t<vh&&t>-hour.offsetHeight)reveal(Math.round(88-38*pulse(.02,.64,(vh-t)/vh)))}
 }
 return {paint,free(){stopReveal();model?.free();watcher.disconnect()}}
}
function home(){
 const caps=[l('Arrival','الوصول'),l('The turn','الدوران'),l('Sea view','إطلالة البحر'),l('Blue hour','الغسق')];
 return `<main class="homeMain"><section id="journey"><div class="sticky">${canvas('villa')}<div class="veil"></div>
 <div class="hero copy"><div class="eyebrow">${l('Kinetic screens','حواجز معمارية متحرّكة')}</div><h1>${l('A wall that turns<br><em>towards the sea.</em>','خصوصية<br><em>لا تحجب البحر.</em>')}</h1>
 <p class="introLine">${l('Twelve bronze fins frame the view and screen the terrace from the garden path.','اثنتا عشرة شريحة برونزية تؤطّر البحر وتحجب الجلسة عن ممرّ الحديقة.')}</p><button class="enter" data-action="enter"><i class="scrollMark"><b></b></i>${l('Turn the screen','حرّك الحاجز')}</button><button class="jump" data-action="explore">${l('Explore the details','اكتشف التفاصيل')}</button></div>
 <div class="turn copy"><span class="micro">${l('Blade angle','زاوية الشرائح')}</span><div id="angleRead" dir="ltr">35°</div><span>${l('Twelve blades share the light.','اثنتا عشرة شريحة تتقاسم الضوء.')}</span></div>
 <div class="coastal copy"><div class="eyebrow">${l('The sea court','الفناء البحري')}</div><h2>${l('A seat by<br><em>the water.</em>','جلسة على<br><em>حافة الماء.</em>')}</h2>${link('design','under',l('Compare both views','قارن بين الإطلالتين'))}</div>
 <div class="late copy"><div class="eyebrow">${l('After sunset','بعد المغيب')}</div><h2>${l('The last light<br><em>lingers.</em>','وللضوء<br><em>بقيّة.</em>')}</h2><button class="under" data-action="explore">${l('Explore the details','اكتشف التفاصيل')}</button></div>
 <div class="footline"><button id="sound" data-action="audio"></button><div id="chapters">${caps.map((c,i)=>`<button data-shot="${i}" aria-label="${c}"><i></i><span>${c}</span></button>`).join('')}</div><button data-action="film" class="play"><i></i>${l('Play film','شاهد الفيلم')}</button></div>
 <div hidden id="filmbar"><button data-action="restart">${l('Restart','إعادة')}</button><button data-action="stop">${l('Exit film','خروج')}</button></div>
 <div id="credit">${brand()}<span>${l('A concept by Ringwork Studio','تصوّر من رينغ وورك ستوديو')}</span></div>
 </div></section>${storyMarkup()}</main>`
}
function mountHome(){
 const story=mountStory(),header=$('header'),journey=$('#journey');let sleeping=false,camera=0,lastPaint=0
 soundLabel();scene=FayScene.mount($('.stage'),root.inert?arrival:null);let active=-1,scheduled=0;
 const sticky=$('.sticky'),panels=$$('.copy'),shots=$$('[data-shot]'),bar=$('#chapters'),ang=$('#angleRead')
 const show=(e,a)=>{e.style.opacity=a;e.style.visibility=a<.01?'hidden':'visible';e.inert=a<.45;e.style.transform='translateY('+((1-a)*(reduce?0:18))+'px)'};
 function paint(){
  scheduled=0;let x=clamp(window.scrollY/Math.max(1,journey.offsetHeight-innerHeight));progress=x;
  const below=scrollY>=journey.offsetHeight-1
  header.classList.toggle('reading',scrollY>journey.offsetHeight-innerHeight*.8)
  const passed=clamp((scrollY-journey.offsetHeight+innerHeight)/(document.documentElement.scrollHeight-journey.offsetHeight))
  header.style.setProperty('--read',passed)
  if(x>.88||reduce)story.paint()
  if(below&&sleeping&&!playing)return
  sleeping=below&&!playing
  if(sleeping&&audio?.state==='running')audio.suspend().catch(()=>{})
  if(!sleeping&&audio?.state==='suspended')audio.resume().catch(()=>{})
  let i=x<.159?0:x<.482?1:x<.738?2:3;
  if(i!==active){active=i;shots.forEach((b,n)=>{b.classList.toggle('current',n===i);b.setAttribute('aria-pressed',n===i)});bar.style.setProperty('--p',i)}
  const now=performance.now(),dt=Math.min(56,Math.max(0,now-lastPaint))
  if(!reduce&&!playing&&lastPaint&&!sleeping&&x>0&&x<1&&Math.abs(x-camera)<.44){
   camera+=(x-camera)*(1-Math.exp(-dt/63))
   if(Math.abs(x-camera)>.00025)schedule();else camera=x
  }else camera=x
  lastPaint=now
  let t=reduce&&!playing?chapterPos[i]:camera,night=pulse(.77,.94,t)
  scene.set({t,night,still:reduce&&!playing,view:0,sleep:sleeping});show(panels[0],1-pulse(.025,.138,t));show(panels[1],pulse(.153,.22,t)*(1-pulse(.405,.49,t)));show(panels[2],pulse(.486,.546,t)*(1-pulse(.644,.735,t)));show(panels[3],pulse(.775,.89,t)*(playing?1-pulse(.917,.969,t):1));
  ang.textContent=Math.round(88*pulse(.175,.495,(t-.105)/.621))+'°'
  $('#credit').style.opacity=playing?pulse(.922,.979,t):0;$('#credit').inert=true;sticky.style.setProperty('--dusk',night)
 }
 function schedule(){if(!scheduled)scheduled=requestAnimationFrame(paint)}
 function move(e){if(!reduce&&e.pointerType==='mouse'&&progress>.09&&progress<.60)scene.set({mx:e.clientX/innerWidth*2-1,my:e.clientY/innerHeight*2-1})}
 const stop=e=>{if(playing&&!e.target.closest?.('#filmbar')){pauseFilm();paint()}}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('pointermove',move);
 window.addEventListener('wheel',stop,{passive:true});window.addEventListener('touchstart',stop,{passive:true})
 destroy=()=>{story.free();cancelAnimationFrame(scheduled);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('pointermove',move);window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop)}
 update=paint;paint()
}
function film(){
 if(route!=='home'){location.hash='home';window.addEventListener('hashchange',()=>requestAnimationFrame(film),{once:true});return}
 playing=true;hintControls();playStart=performance.now();document.body.classList.add('present');$('#filmbar').hidden=false
 cancelAnimationFrame(frame);clearTimeout(holdEnd)
 function run(n){if(!playing||route!=='home')return;let t=clamp((n-playStart)/15000);setProgress(t);if(t<1)frame=requestAnimationFrame(run);else holdEnd=setTimeout(()=>{if(playing){pauseFilm();update()}},1250)}
 frame=requestAnimationFrame(run)
}
function buttons(group,items,v,kind=''){
 return `<div class="choose ${kind}" role="group" aria-label="${group==='view'?l('Viewpoint','المشهد'):group==='finish'?l('Finish','الخامة'):l('Light','الإضاءة')}">${items.map((x,i)=>`<button type="button" data-key="${group}" data-index="${i}" aria-pressed="${v===i}">${group==='finish'?`<i class="sw s${i}"></i>`:''}${x}</button>`).join('')}</div>`
}
function plan(a){
 let hit=blocked(a,seat,path),seaBlock=blocked(a,seat,[1.925,1.348])
 return `<svg viewBox="-3.55 -1.75 7.1 3.5" role="img" aria-label="${l('Plan of the screen, the seat and the garden path','مخطط الحاجز وموقع الجلسة والممرّ')}"><path stroke="currentColor" stroke-opacity=".3" stroke-width=".012" d="M-3.5 0H3.5M-3.5 -1.55H3.5"/><path d="M-1.925 1.348V-1.30" stroke="#b05c34" stroke-width=".024" stroke-dasharray="${hit?'.065 .05':'none'}" fill="none"/><path d="M-1.925 1.348L1.925 -1.348" stroke="#498780" stroke-width=".028" stroke-dasharray="${seaBlock?'.065 .05':'none'}" fill="none"/>
 ${Array.from({length:12},(_,i)=>`<rect transform="translate(${(i-5.5)*.55} 0) rotate(${-a})" width=".54" height=".04" x="-.27" y="-.02" fill="currentColor"/>`).join('')}
 <circle cx="-1.925" cy="1.348" r=".07" fill="currentColor"/><circle cx="-1.925" cy="-1.30" r=".055" fill="#b05c34"/><circle cx="1.925" cy="-1.348" r=".055" fill="#498780"/></svg>`
}
function lines(a){
 const hit=blocked(a,seat,path),seaBlock=blocked(a,seat,[1.925,1.348])
 const result=b=>b?l('Screened','محجوب'):l('Open','مفتوح')
 return `<div class="sightLine"><span>${l('Path','الممرّ')} · <b>${result(hit)}</b></span><span>${l('Sea','البحر')} · <b>${result(seaBlock)}</b></span></div>`
}
function range(){
 return `<div class="anglePanel"><label for="tilt">${l('Fin angle','زاوية الشرائح')} <output id="degree" for="tilt" dir="ltr">${state.angle}°</output></label><input type="range" dir="ltr" min="0" max="88" value="${state.angle}" id="tilt" step="1"></div>`
}
function design(){
 return `<main class="split configuration"><div class="sceneColumn">${canvas(state.view===2?'sofa':'sea')}<div id="compare">${buttons('view',views(),state.view-1,'onPhoto')}</div></div>
 <section class="choices pad"><div class="eyebrow">${l('The sea court','الفناء البحري')}</div><h1>${l('Your screen','حاجزك')}</h1><p>${l('Drag the fins, then switch viewpoints. The angle stays the same.','حرّك الشرائح ثم بدّل موقعك لترى المشهد من الجهتين بالزاوية نفسها.')}</p>
 ${range()}<div class="setting"><span>${l('Light','الإضاءة')}</span>${buttons('night',times(),state.night)}</div>
 <div class="setting finishes">${buttons('finish',metals(),state.finish,'finishList')}</div><div id="lineText" aria-live="polite">${lines(state.angle)}</div>
 <details><summary>${l('How the sightlines work','كيف نقرأ خطوط الرؤية؟')}</summary><div class="diagram">${plan(state.angle)}</div><p>${l('The dashed line meets a fin. Each result tests a single position. A step sideways can change what a guest sees.','يصطدم الخط المتقطّع بإحدى الشرائح. نختبر موضعًا واحدًا في كل اتجاه. قد تتغيّر الرؤية بخطوة واحدة إلى الجانب.')}</p></details>
 ${link('brief','primary',l('Add to my brief','أضف إلى ملخّصي'))}<small>${l('An illustrative study. Confirm sightlines on site.','تصوّر توضيحي. تُراجع زوايا الرؤية في الموقع.')}</small></section></main>`
}
function bindAngle(){
 let slider=$('#tilt')
 slider.oninput=()=>{state.angle=Number(slider.value);update();persist()}
}
function showAngle(){
 $('#degree').textContent=state.angle+'°';$('#tilt').setAttribute('aria-valuetext',state.angle+'°');$('#tilt').value=state.angle;$('#tilt').style.setProperty('--val',state.angle/88*100+'%');
 $('.diagram').innerHTML=plan(state.angle);$('#lineText').innerHTML=lines(state.angle)
}
function mountDesign(){
 const el=$('.stage');scene=FayScene.mount(el);let drag=null,cur=state.night,step=0
 function draw(){step=0;cur+=reduce?state.night-cur:(state.night-cur)*.14;if(Math.abs(cur-state.night)<.006)cur=state.night;
 scene.set({angle:state.angle,t:-1,night:cur,view:state.view,finish:state.finish,still:reduce});if(cur!==state.night)step=requestAnimationFrame(draw)}
 update=()=>{showAngle();updateButtons();if(!step)draw()}
 el.onpointerdown=e=>{drag=[e.clientX,state.angle];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!drag)return;state.angle=Math.round(88*clamp(drag[1]/88+(e.clientX-drag[0])/el.clientWidth));update()}
 el.onpointerup=el.onpointercancel=()=>{drag=null;persist()}
 bindAngle();update();destroy=()=>cancelAnimationFrame(step)
}
function studioPage(){
 return `<main class="split studio"><div class="studypic">${pic('bearing',l('The machined pivot and bronze bearing','محور الدوران وقاعدته البرونزية'))}<div class="marker"><i></i>${l('Pivot detail','تفصيل المحور')}</div></div>
 <section class="pad"><div class="eyebrow">${l('The studio','الاستوديو')}</div><h1>${l('A line of sight.','خطّ النظر.')}</h1>
 <p>${l('We begin where you sit. From there, we trace the view you want to keep and the path you want to screen.','نبدأ من مكان جلوسك. نرسم خطّ النظر نحو الأفق الذي تحبّه، ثم نحدّد موضع الممرّ الذي تودّ حجب الجلسة عنه.')}</p>
 <div class="planBlock"><div id="lineText">${lines(state.angle)}</div><div class="diagram">${plan(state.angle)}</div><div class="row"><small>${l('Seated eye','موضع الجالس')}</small><button class="under" data-action="resetAngle">${l('Restore 35°','العودة إلى ٣٥°')}</button></div></div>
 ${range()}
 <p>${l('At 35°, one fin interrupts the direct line from the path. A diagonal view of the sea remains. Move along the path and a gap can open again.','عند ٣٥ درجة، تقطع إحدى الشرائح خطّ النظر المباشر من الممرّ وتظلّ إطلالة البحر متاحة بزاوية مائلة. تتبدّل الرؤية حين يتغيّر موقع المارّ.')}</p>
 <details><summary>${l('Dimensions and construction','القياسات والتركيب')}</summary><p>${l('Twelve fins turn on individual bearings at 550 mm centres. The study uses blades 540 mm wide and 40 mm thick within a 6.6 m bay. Wind loads, fixings and clearances need engineering review.','ترتكز الشرائح الاثنتا عشرة على محاور منفصلة تتباعد ٥٥٠ مم. عرض الشريحة ٥٤٠ مم وسماكتها ٤٠ مم ضمن فتحة بعرض ٦٫٦ م. تخضع أحمال الرياح والتثبيت والخلوص لمراجعة هندسية.')}</p></details>
 <details><summary>${l('From site visit to installation','من المعاينة إلى التركيب')}</summary><p>${l('Mark the two viewpoints on site. Test a full-size sample at two times of day, then confirm the fixing details and review the movement after fitting.','نحدّد نقطتي النظر في الموقع ونجرّب عيّنة بالحجم الطبيعي في وقتين مختلفين، ثم نراجع تفاصيل التثبيت ونختبر الحركة بعد التركيب.')}</p></details>
 ${link('design','primary',l('See this angle','شاهد هذه الزاوية'))}<small>${l('FAY’ is a fictional studio concept by Ringwork Studio.','فيء استوديو افتراضي من تصميم رينغ وورك ستوديو.')}</small></section></main>`
}
let slide=0;
function courtPage(){return `<main class="gallery"><div id="galleryPic">${['villa','closing','sofa','blue'].map((id,i)=>pic(id,'',i===slide?'chosen':'')).join('')}</div>
 <div class="galleryText"><div class="eyebrow">${l('The sea court','الفناء البحري')}</div><div aria-live="polite" id="sceneName"></div>${link('design','under',l('Study the sightlines','اختبر خطوط الرؤية'))}</div>
 <div class="galleryNav">${[l('Terrace','الشرفة'),l('Water’s edge','حافّة الماء'),l('The room','المجلس'),l('Nightfall','المساء')].map((t,i)=>`<button data-slide="${i}">${t}</button>`).join('')}</div></main>`}
function mountCourt(){
 let sx=0;$('.gallery').onpointerdown=e=>sx=e.clientX;$('.gallery').onpointerup=e=>{let x=e.clientX-sx;if(Math.abs(x)>52){slide=(slide+((x>0)!==ar?3:1))%4;update()}}
 update=()=>{let [h,p]=[
 [l('An open threshold.','عتبة مفتوحة.'),l('A long stone lintel gathers the pool, the bronze screen and an olive tree under one roof.','تجمع عتبة حجرية طويلة بين المسبح والحاجز البرونزي وشجرة الزيتون تحت سقف واحد.')],
 [l('At eye level.','على امتداد النظر.'),l('Sit low, close to the water. The pool edge slips beneath the horizon.','من الجلسة المنخفضة تختفي حافّة المسبح تحت خطّ الأفق.')],
 [l('Facing the path.','قبالة الممرّ.'),l('Across the garden path, a sheltered room catches the last of the afternoon sun.','على الجانب الآخر من الممرّ، يحتفظ المجلس بدفء شمس العصر.')],
 [l('After the sun.','بعد الغروب.'),l('Light grazes the lower edge of each blade. Its reflection reaches across the pool.','يلامس الضوء أسفل كلّ شريحة ويرتسم انعكاسها على صفحة الماء.')]][slide]
 $('#sceneName').innerHTML=`<h1>${h}</h1><p>${p}</p>`;$$('#galleryPic picture').forEach((e,i)=>e.classList.toggle('chosen',i===slide));$$('[data-slide]').forEach((e,i)=>e.setAttribute('aria-pressed',slide===i))}
 update()
}
function finishes(){return `<main class="materials"><div class="matText"><div class="eyebrow">${l('Material library','مكتبة الخامات')}</div><div id="sampleText" aria-live="polite"></div>${buttons('finish',metals(),state.finish,'finishList')}${link('design','under',l('See it on the screen','عاينها على الحاجز'))}</div>
 <div id="sample">${pic('seam')}<div class="sampleCast"></div></div><div class="lightSlider"><label for="rake">${l('Move the light','حرّك الضوء')}</label><input id="rake" dir="ltr" type="range" min="0" max="100" value="57"></div></main>`}
let lightValue=57
function mountFinishes(){
 update=()=>{updateButtons();$('#sample').dataset.metal=state.finish;$('#sampleText').innerHTML=`<h1>${metals()[state.finish]}</h1><p>${[l('A dark, mottled surface. Direct light picks out small flecks of copper along the edge.','سطح داكن تتخلّله درجات متباينة. يكشف الضوء المباشر عن لمعات نحاسية صغيرة على الحوافّ.'),l('A pale satin finish that picks up the colour of the stone and softens the outline of each fin.','سطح ساتاني فاتح يستعير لون الحجر ويخفّف من حدّة أطراف الشرائح.'),l('A charcoal finish for a stronger silhouette. At dusk, a narrow line of light outlines each edge.','لون فحمي يرسم حدودًا واضحة للشرائح. وعند الغسق يظهر خيط رفيع من الضوء على كلّ حافّة.')][state.finish]}</p>`};update()
 let slider=$('#rake'),mat=$('#sample');const move=x=>{lightValue=Number(x);slider.value=x;mat.style.setProperty('--light',x+'%');slider.style.setProperty('--val',x+'%')}
 slider.oninput=()=>move(slider.value);mat.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)move(Math.round(100*clamp((e.clientX-mat.getBoundingClientRect().left)/mat.clientWidth)))};move(lightValue)
}
function updateButtons(){
 $$('[data-key]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.index)===state[b.dataset.key]-(b.dataset.key==='view'?1:0)))
}
let review=false;
const num=x=>Number(x).toLocaleString(ar?'ar-AE':'en-GB',{maximumFractionDigits:2})
function summary(){
 return [[l('Setting','المكان'),rooms()[state.room]],[l('Priority','الأولوية'),focuses()[state.priority]],[l('View','المشهد'),views()[state.view-1]],[l('Screen','الحاجز'),metals()[state.finish]+' · '+num(state.angle)+'°'],[l('Light','الضوء'),times()[state.night]],[l('Width','العرض'),state.width?num(state.width)+l(' m',' م'):l('Confirm on site','يُقاس في الموقع')],[l('Budget preference','الميزانية المقترحة'),state.budget?num(state.budget)+l(' AED',' د.إ'):l('Discuss together','للنقاش')]]
}
function briefText(){return [l('FAY’   /   The sea court','فيء   /   الفناء البحري'),...summary().map(([a,b])=>a+' — '+b),l('Please confirm dimensions and views on site.','أرجو التحقّق من القياسات وخطوط الرؤية في الموقع.'),l('Fictional concept by Ringwork Studio.','تصوّر افتراضي من رينغ وورك ستوديو.')].join('\n')}
function field(title,key,opts){return `<label class="field">${title}<span class="select"><select name="${key}">${opts.map((o,i)=>`<option value="${i}" ${state[key]===i?'selected':''}>${o}</option>`).join('')}</select></span></label>`}
function brief(){
 const input=(k,title,unit)=>`<label class="field">${title}<span class="numeric"><input name="${k}" inputmode="decimal" maxlength="14" aria-describedby="error-${k}" value="${state[k]}" placeholder="${l('Not sure yet','غير محدّد')}"><span>${unit}</span></span><span role="alert" id="error-${k}"></span></label>`
 return `<main class="split brief"><div class="briefPhoto">${canvas(state.view===1?'sea':'sofa')}<div class="briefCaption"><p>${metals()[state.finish]} &nbsp; · &nbsp; ${num(state.angle)}° &nbsp; · &nbsp; ${times()[state.night]}</p>${link('design','under',l('Edit the screen','تعديل الحاجز'))}</div></div>
 <section class="pad"><div class="eyebrow">${l('Private consultation','استشارة خاصة')}</div><h1>${review?l('Your brief','ملخّص اختياراتك'):l('Your space','مساحتك')}</h1>
 ${review?`<div class="summary">${summary().map(([a,b])=>`<div class="row"><span>${a}</span><strong>${b}</strong></div>`).join('')}</div><p>${l('Use this note to discuss a site visit. The budget is your preference. Pricing depends on dimensions, fixings and installation.','استعن بالملخّص عند ترتيب المعاينة. الميزانية اختيارية ويعتمد التسعير على القياسات والتثبيت والتركيب.')}</p><button class="primary" data-action="download">${l('Download brief','تنزيل الملخّص')}</button><div class="row"><button class="under" data-action="edit">${l('Edit answers','تعديل الإجابات')}</button><button class="under" data-action="copy">${l('Copy text','نسخ النصّ')}</button><button class="under" data-action="clear">${l('Clear','مسح')}</button></div>${consultButton()}<textarea id="copybox" readonly hidden aria-label="${l('Summary text','نص الملخّص')}"></textarea>`:
 `<p>${l('What would you like to keep in view? Set a preference now and leave any measurements for a site visit.','ما الذي يهمّك أن يبقى ظاهرًا؟ حدّد أولويّتك واترك القياسات للمعاينة إن شئت.')}</p>
 <form id="briefForm" novalidate>${field(l('Location of the screen','موضع الحاجز'),'room',rooms())}${field(l('Main objective','الهدف الأساسي'),'priority',focuses())}
 ${input('width',l('Approximate width · optional','العرض التقريبي · اختياري'),l('m','م'))}${input('budget',l('Preferred budget · optional','الميزانية المقترحة · اختياري'),l('AED','د.إ'))}<button type="submit" class="primary">${l('Review my brief','مراجعة اختياراتي')}</button></form>`}
 <small>${l('Saved on this device only. No enquiry is sent.','تُحفظ الاختيارات على هذا الجهاز فقط. لن يُرسَل أي طلب.')}</small></section></main>
 <dialog id="clearDialog"><h2>${l('Clear your choices?','مسح اختياراتك؟')}</h2><p>${l('This restores the original 35° screen and clears your answers on this device.','سيعود الحاجز إلى زاوية ٣٥ درجة وتُحذف إجاباتك من هذا الجهاز.')}</p><div class="row"><button class="under" data-action="cancel">${l('Cancel','إلغاء')}</button><button class="under" data-action="confirm">${l('Clear choices','مسح الاختيارات')}</button></div></dialog>`
}
function mountBrief(){
 scene=FayScene.mount($('.stage'));scene.set({...state,t:-1,still:true})
 if(review)return;
 let f=$('#briefForm')
 function read(i,final){
  let k=i.name,v=i.value.trim().replace(/[٠-٩]/g,n=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(n))).replace(/[۰-۹]/g,n=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(n))).replace('٫','.').replace(/٬/g,'')
  if(k==='room'||k==='priority'){state[k]=Number(i.value);persist();return true}
  if(k==='width')v=v.replace(',','.')
  if(k==='budget'&&/^\d{1,3}(,\d{3})+$/.test(v))v=v.replaceAll(',','')
  let ok=v===''||(k==='width'?/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(v)&&+v>0&&+v<=99:/^\d+$/.test(v)&&+v>=1&&+v<=100000000)
  i.setAttribute('aria-invalid',!ok&&final);$('#error-'+k).textContent=ok||!final?'':(k==='width'?l('Enter a width from 0.01 to 99 m.','أدخل عرضًا بين ٠٫٠١ و٩٩ مترًا.'):l('Enter a positive whole amount up to AED 100,000,000.','أدخل مبلغًا صحيحًا موجبًا حتى ١٠٠ مليون درهم.'))
  if(ok){state[k]=v===''?'':Number(v);persist()}else if(state[k]!==''){state[k]='';persist()}return ok
 }
 f.oninput=e=>read(e.target,false);f.onchange=e=>read(e.target,true)
 f.onsubmit=e=>{e.preventDefault();let bad=[...f.querySelectorAll('input')].filter(i=>!read(i,true));if(bad.length){bad[0].focus();return}review=true;render('brief')}
}
function current(){let k=location.hash.slice(1);return Object.hasOwn(pages(),k)?k:'home'}
function render(next,keep=false){
 if(root.inert&&next!=='home')arrival?.cancel()
 const expanded=keep&&route===next?Array.from(document.querySelectorAll('.pad details')).map(x=>x.open):[]
 if(next!=="home"&&audio){audio.close();audio=null}
 const anchor=keep&&route==='home'&&scrollY>=$('#journey').offsetHeight-innerHeight+3?(()=>{
   let all=$$('#story > *'),i=all.findIndex(x=>x.getBoundingClientRect().bottom>innerHeight*.35);if(i<0)i=all.length-1
   return {sel:'#story > :nth-child('+(i+1)+')',y:all[i].getBoundingClientRect().top}
 })():null
 let prev=progress,old=scrollY;pauseFilm();destroy();destroy=()=>{};update=()=>{};scene?.free();scene=null;route=next
 document.documentElement.dir=dir();document.documentElement.lang=l('en','ar')
 document.body.className='page-'+route+(reduce?' reduced':'');document.title=route==='home'?l('FAY’ — Kinetic screens for coastal courtyards','فيء — حواجز متحرّكة للأفنية الساحلية'):pages()[route]+' · '+l('FAY’','فيء')
 $('meta[name="description"]').content=pages()[route]+l(' | Turn the bronze screens of a coastal villa, compare views and prepare a private design brief. A Ringwork Studio concept.',' | تحكّم في شرائح الفيلا الساحلية وقارن الإطلالات واحفظ ملخّص اختياراتك. تصوّر من رينغ وورك ستوديو.')
 root.innerHTML=nav()+({home,court:courtPage,studio:studioPage,finishes,design,brief})[route]()+menu()+consultationMarkup()
 polish()
 document.querySelectorAll('.pad details').forEach((x,i)=>x.open=!!expanded[i])
 window.scrollTo({top:keep?old:0,behavior:'instant'})
 if(route==='home'){
  mountHome()
  if(keep&&anchor){window.scrollTo({top:scrollY+$(anchor.sel).getBoundingClientRect().top-anchor.y,behavior:'instant'});update()}
  else if(keep)setProgress(prev)
 }
 if(route==='studio'){update=showAngle;bindAngle();showAngle()}
 if(route==='court')mountCourt()
 if(route==='design')mountDesign()
 if(route==='finishes')mountFinishes()
 if(route==='brief')mountBrief()
 let main=$('main');main.tabIndex=-1;main.focus({preventScroll:true})
}
function closeMenu(){if($('#menu').open)$('#menu').close()}
const actions={
 visit(){
  closeMenu();pauseFilm()
  const show=()=>{const el=$('#visit');if(!el)return;el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({behavior:reduce?'instant':'smooth'})}
  if(route==='home')show()
  else{window.addEventListener('hashchange',()=>requestAnimationFrame(show),{once:true});location.hash='home'}
 },
consult:()=>openConsultation(),
phone:()=>openConsultation('phone'),
whatsapp:()=>openConsultation('whatsapp'),
email:()=>openConsultation('email'),
dismiss(){$('#consultation').close()},
revise(){$('#draft').hidden=true;$('#booking').hidden=false;$('#booking').elements.visitor.focus()},
saveDraft(){downloadText('FAY-'+(ar?'AR':'EN')+'-consultation.txt',$('#draftText').value)},
async copyDraft(){
  const el=$('#draftText')
  try{await navigator.clipboard.writeText(el.value);$('#draftStatus').textContent=l('Request copied.','تم نسخ الطلب.')}
  catch{el.select();$('#draftStatus').textContent=l('Copy the selected text.','انسخ النص المحدّد.')}
 },
 top(){pauseFilm();setProgress(0,false);$('main').focus({preventScroll:true})},
 explore(){pauseFilm();const el=$('#views');el.tabIndex=-1;el.focus({preventScroll:true});scrollTo({top:$('#story').offsetTop,behavior:reduce?'instant':'smooth'})},
 menu(){let d=$('#menu');d.showModal();d.querySelector('.close').focus()},
 close:closeMenu,
 lang(){ar=!ar;const url=new URL(location.href);url.searchParams.set('lang',ar?'ar':'en');history.replaceState(history.state,'',url);render(route,true)},
 motion(){reduce=!reduce;save('reduced',reduce);render(route,true);pop(reduce?l('Motion reduced','تم تخفيف الحركة'):l('Full motion','الحركة كاملة'))},
 full(){closeMenu();if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>pop(l('Full screen unavailable','العرض الكامل غير متاح')));else pop(l('Use your browser’s full screen mode','استخدم وضع ملء الشاشة في المتصفّح'))},
 audio:startAudio,enter(){pauseFilm();setProgress(chapterPos[1],true)},film(){closeMenu();film()},restart:film,stop(){pauseFilm();update()},
 resetAngle(){state.angle=35;persist();update()},
 edit(){review=false;render('brief')},clear(){$('#clearDialog').showModal()},cancel(){$('#clearDialog').close()},confirm(){state=defaultScreen();savedView=1;savedCut=null;lightValue=57;review=false;persist();render('brief')},
 download(){downloadText(ar?'FAY-AR.txt':'FAY-EN.txt',briefText())},
 async copy(){try{await navigator.clipboard.writeText(briefText());pop(l('Brief copied','نُسخ الملخّص'))}catch{let b=$('#copybox');b.hidden=false;b.value=briefText();b.select();pop(l('Copy the selected text','انسخ النصّ المحدّد'))}}
}
root.addEventListener('click',e=>{
 let a=e.target.closest('a'),b=e.target.closest('button')
 if(a){closeMenu()
 if(route==='home'&&a.hash&&a.hash!=='#home'){try{history.replaceState({homeY:scrollY},'')}catch{}}
 if(a.hash==='#'+route){e.preventDefault();if(route==='home'){pauseFilm();setProgress(0,false)}else scrollTo(0,0);$('main').focus({preventScroll:true})}
 if(a.hash==='#brief'&&route!=='brief')review=false;return}
 if(!b)return
 let d=b.dataset;if(d.action)actions[d.action]?.()
 if(d.shot!==undefined){pauseFilm();setProgress(chapterPos[Number(d.shot)],true)}
 if(d.slide!==undefined){slide=Number(d.slide);update()}
 if(d.key){state[d.key]=Number(d.index)+(d.key==='view'?1:0);update();persist()}
})
window.addEventListener('keydown',e=>{
 if(root.inert)return
 if($('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return
 if(playing&&(['Escape','PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key)||(e.key===' '&&!e.target.closest('#filmbar'))))actions.stop()
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
  let delta=e.key==='ArrowRight'!==ar?1:-1;
  if(route==='court'){slide=(slide+delta+4)%4;update()}
  if(route==='home'&&scrollY<$('#journey').offsetHeight-innerHeight*.5){e.preventDefault();pauseFilm();let i=$$('[data-shot]').findIndex(x=>x.classList.contains('current'));setProgress(chapterPos[Math.min(3,Math.max(0,i+delta))],true)}
 }
 if(route==='home'&&e.key.toLowerCase()==='p'&&!e.repeat)playing?actions.stop():actions.film()
})
history.scrollRestoration='manual'
window.addEventListener('hashchange',()=>{
 ar=arabicPage();render(current())
 if(!root.inert&&route==='home'&&history.state?.homeY>0){scrollTo(0,history.state.homeY);update()}
})
render(current())

}
