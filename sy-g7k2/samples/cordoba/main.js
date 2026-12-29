import { $, $$, damascus, clock, openNow, DAYS, MONTHS, copy, ready } from './kit.js';
import { scene, clamp, part, ease, out, mix, calm, set, warm } from './scene.js';
import { fruit, small, large, DOTS as D5 } from './fruit.js';
import { copper } from './bowl.js';
import { SDF } from './word.js';
const HOURS = [[810, 1440], [810, 1440], [810, 1440], [810, 1440], [810, 1440], [810, 1440], [840, 1440]]; // Sunday first
const state = () => { const s = openNow(HOURS); $('#dot').className = s.open ? 'o' : 'c'; $('#state').textContent = s.open ? `المطعم فاتح هلق، لحد ${clock(s.till)}` : `المطعم مسكر هلق. بيفتح ${s.day} ${clock(s.at)}`; }; state(); setInterval(state, 60000);
const upright = () => matchMedia('(max-width:900px) and (orientation:portrait)').matches, vis = (e, o) => { set(e, 'opacity', o.toFixed(3)); set(e, 'visibility', o > .003 ? 'visible' : 'hidden'); };
// two colours blend the way the eye sees them (OKLCH), so the way from red to green goes through saffron and not through mud
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => Math.round(255 * clamp(v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)), memoC = {};
const lch = h => memoC[h] ||= (() => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)]; })();
const blend = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const p = lch(a), q = lch(b); let d = q[2] - p[2]; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const L = mix(p[0], q[0], t), C = mix(p[1], q[1], t) + Math.sin(Math.PI * t) * .035 * Math.min(1, Math.abs(d)), h = p[2] + d * t, A = C * Math.cos(h), B = C * Math.sin(h), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3; return `rgb(${gam(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s)},${gam(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s)},${gam(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)})`; };
const CHERRY = '#a60d27', DEEP = '#46030f', CREAM = '#ffe8d4', bg = $('#bg'), hd = $('#hd'), st = $('#st'), name = $('#name'), hello = $('#hello'), tell = $('#tell'), karaz = $('#karaz'), wall = (c, v = 1) => { set(bg, 'backgroundColor', c); if (v !== wall.v) { wall.v = v; bg.style.setProperty('--v', v.toFixed(2)); } if (c !== wall.c) { wall.c = c; hd.style.setProperty('--wall', c); } };

// ---------- the dishes
const DISH = [
  { id: 'halabi', big: 'حلبي', n: 'كباب حلبي', t: 'لحم مفروم مع بهارات، مشوي عالفحم، مع فليفلة وبصل وخبز.', bg: '#f4a9a0', ink: '#46030f', c: '#c4203a', w: 1.24, a: 906 / 1500, alt: 'سيخ كباب فوق خبز مع برغل وفليفلة وبندورة مشوية' },
  { id: 'kibbeh', big: 'كبة', n: 'كبة مقلية', t: 'عجينة برغل ولحم، محشية ومقلية. وكمان كبة نية وأنواع تانية.', bg: '#5a0716', ink: '#ffe8d4', c: '#a60d27', w: 1.06, a: 1006 / 1240, alt: 'صحن كبة مقلية مع خس وليمون' },
  { id: 'tawook', big: 'طاووق', n: 'شيش طاووق', t: 'قطع دجاج متبلة ومشوية عالفحم.', bg: '#c3d35f', ink: '#262d08', c: '#7f9327', w: 1.26, a: 900 / 1500, alt: 'أسياخ شيش طاووق مشوية مع سلطة' },
  { id: 'grill', big: 'شاورما', n: 'شاورما', t: 'شرحات لحم ودجاج عالخبز. وكمان: أجنحة، وبوظة بالحليب المحروق.', bg: '#ffe8d4', ink: '#46030f', c: '#a5b83a', w: .98, a: 1220 / 1240, alt: 'صينية شرحات لحم ودجاج عالخبز مع بطاطا وسلطة' }];
const food = $('#food'), N = DISH.length, picked = new Set();
$('#names').innerHTML = DISH.map(d => `<span style="color:${d.c}">${d.big}</span>`).join('');
$('#plates').innerHTML = DISH.map(d => `<div class="disc" style="--w:${d.w};--a:${d.a.toFixed(4)}"><img src="img/${d.id}-l.webp" srcset="img/${d.id}-m.webp 820w, img/${d.id}-l.webp ${d.id === 'halabi' || d.id === 'tawook' ? 1500 : 1240}w" sizes="(max-width:900px) and (orientation:portrait) ${Math.round(d.w * 88)}vw, min(${Math.round(d.w * 50)}vw, ${Math.round(d.w * 80)}vh)" loading="lazy" decoding="async" alt="${d.alt}"></div>`).join('');
$('#cards').innerHTML = DISH.map((d, i) => `<article class="card" style="--ink:${d.ink};--on:${d.bg}"><div><h3>${d.n}</h3><p>${d.t}</p></div><button class="add" type="button" aria-pressed="false" data-i="${i}">ضيفه عالحجز</button></article>`).join('');
$('#dots').innerHTML = DISH.map(() => '<i></i>').join('');
const nm = [...$('#names').children], pl = [...$('#plates').children], cd = [...$('#cards').children], pins = [...$('#dots').children];
$('#cards').addEventListener('click', e => { const b = e.target.closest('.add'); if (!b) return; const i = +b.dataset.i, on = !picked.has(i); on ? picked.add(i) : picked.delete(i); b.setAttribute('aria-pressed', on); b.textContent = on ? 'انضاف عالحجز' : 'ضيفه عالحجز'; say(); });

// ---------- the name and its five cherries
tell.setAttribute('aria-label', tell.textContent); tell.innerHTML = tell.textContent.trim().split(/\s+/).map(w => `<span aria-hidden="true">${w}</span>`).join(' '); const words = $$('span', tell);
let wob = 0, wobV = 0, wobId = 0; const sway = () => { wobId = 0; wobV += (-wob * 210 - wobV * 7) / 60; wob += wobV / 60; name.firstElementChild.style.transform = `rotate(${(wob * 1.7).toFixed(3)}deg)`; if (Math.abs(wob) + Math.abs(wobV) > .01) wobId = requestAnimationFrame(sway); else name.firstElementChild.style.transform = ''; };
const F = fruit($('#fruit'), { word: () => ({ x: st.clientWidth / 2, y: name.offsetTop + name.offsetHeight / 2, k: name.offsetWidth / SDF.fw }), many: () => upright() ? 20 : 38, nudge: v => { wobV += v * .5; if (!wobId && !calm) wobId = requestAnimationFrame(sway); } });
let fp = 0; const start = () => { F.size(); if (calm) return F.still(); fp < .02 ? F.begin() : F.still(); };
Promise.all([small, document.fonts.ready]).then(() => { start(); document.body.classList.add('lit'); setTimeout(large, 900); }); addEventListener('resize', () => { F.size(); sc?.redraw(); });
$('#shake').addEventListener('click', () => calm || F.shake()); name.addEventListener('click', () => calm || F.shake());
st.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && fp < .02) { const r = st.getBoundingClientRect(); F.hand({ x: e.clientX - r.left, y: e.clientY - r.top }); } }); st.addEventListener('pointerleave', () => F.hand(null));

// where the cherries float while the story is told: place in the picture, size, focus, own turn, own pace
const WIDE = [[.948, .34, .080, 0, .30, .25], [.066, .33, .105, 0, -1.25, .35], [.965, .97, .30, 1, 2.45, .7], [.20, .915, .098, 0, -1.62, .3], [-.004, .80, .20, .85, -.75, .6]], TALL = [[.885, .205, .052, 0, .25, .25], [.125, .215, .066, 0, -1.2, .35], [.985, 1.01, .170, 1, 2.45, .55], [.33, .945, .066, 0, -1.62, .2], [-.045, .885, .098, .85, -.75, .4]];
let sc = null, ink = null; const dark = v => { if (v !== ink) { ink = v; hd.classList.toggle('dk', v); } };
if (calm) { document.documentElement.classList.add('still'); hd.classList.remove('first'); cd.forEach((c, i) => c.prepend(pl[i])); small.then(() => new ResizeObserver(() => { F.size(); F.still(); }).observe(st)); } else {
  const cream = $('#cream'), ka = $('#ka'), kb = $('#kb'), ksh = $('#ksh'), notes = $$('#notes li'), foot = $('#foot'); let at = 0;
  sc = scene($('#film'), p => {
    fp = p; const W = st.clientWidth, H = st.clientHeight, u = upright(), up = ease(part(p, .03, .15)); at = p;
    // the name goes up, the wall gets darker
    set(name, 'transform', `translate3d(-50%,${(-up * (name.offsetTop + name.offsetHeight + 40)).toFixed(1)}px,0)`); set(name, 'visibility', up < 1 ? 'visible' : 'hidden'); vis(hello, 1 - part(p, .025, .075)); set(hello, 'transform', `translate3d(0,${(-ease(part(p, .025, .11)) * 14).toFixed(2)}vh,0)`); hd.classList.toggle('first', p < .06);
    const c = ease(part(p, .455, .575)); if (c < 1) wall(blend(CHERRY, DEEP, ease(part(p, .05, .16)))); else wall(CREAM, .35);
    set(cream, 'clipPath', c >= 1 ? 'none' : `circle(${(c * Math.hypot(W, H) * .56).toFixed(1)}px at 50% 52%)`); set(cream, 'visibility', c > 0 && c < 1 ? 'visible' : 'hidden'); dark(c * Math.hypot(W, H) * .56 > Math.hypot(W / 2 - (W < 700 ? 74 : 120), H * .52 - 56));
    // the story, word by word
    const n = words.length; vis(tell, Math.min(part(p, .10, .13), 1 - part(p, .425, .465))); words.forEach((w, i) => set(w, 'opacity', (.17 + .83 * ease(part(p, .125 + i / n * .245, .155 + i / n * .245))).toFixed(3))); set(tell, 'transform', `translate3d(0,${(-ease(part(p, .425, .48)) * 9).toFixed(2)}vh,0)`);
    // five cherries: from the letters to the air, from the air to the dish
    const bx = W / 2, by = karaz.offsetTop + karaz.offsetHeight * .42, bw = karaz.offsetWidth, S = u ? TALL : WIDE, k = u ? W * 1.9 : H;
    if (p > .012 && p < .60) F.fly(S.map(([x, y, r, b, ang, pace], i) => { const f = ease(part(p, .015 + i * .008, .135 + i * .008)), g = ease(part(p, .43 + i * .006, .525 + i * .006)), go = 1 - ease(part(p, .525 + i * .008, .56 + i * .008)), h = F.home(D5[i]), sx = x * W, sy = (y + (.24 - p) * pace) * H, an = i * 1.2566 + g * 3.4, rr = bw * mix(.40, .10, g); let X = mix(h.x, sx, f), Y = mix(h.y, sy, f) - Math.sin(Math.PI * f) * H * .07 * (1 - f), R = mix(h.r, r * k, f); X = mix(X, bx + Math.cos(an) * rr, g); Y = mix(Y, by + Math.sin(an) * rr * .6, g); R = mix(R, bw * .052, g) * go; return { n: D5[i].n, x: X, y: Y, r: R, a: mix(D5[i].a, ang, f) + (p - .28) * f * (i % 2 ? 1.1 : -1.1) + g * 2.2 * (i % 2 ? 1 : -1), b: b * f * (1 - part(g, 0, .5)), o: 1, lift: clamp(f * 3.2) }; })); else F.fly(p > .5 ? [] : null);
    // the dish comes up to meet them
    const a = out(part(p, u ? .508 : .478, .66)), late = part(p, .80, 1); set(karaz, 'visibility', a > 0 ? 'visible' : 'hidden'); set(karaz, 'transform', `translate3d(0,${((1 - a) * 6 - late * 1.5).toFixed(2)}vh,0) rotate(${mix(-46, 0, a).toFixed(2)}deg) scale(${(mix(.10, 1, a) + late * .03).toFixed(4)})`); set(ksh, 'opacity', a.toFixed(2));
    const w = out(part(p, .56, .72)); set(ka, 'transform', `translate3d(${((1 - w) * 62).toFixed(2)}vw,0,0)`); set(kb, 'transform', `translate3d(${((1 - w) * -62).toFixed(2)}vw,0,0)`); const sv = w > 0 ? 'visible' : 'hidden'; set(ka, 'visibility', sv); set(kb, 'visibility', sv);
    notes.forEach((q, i) => { const o = ease(part(p, .70 + i * .022, .745 + i * .022)); vis(q, o); set(q, 'transform', `translate3d(0,${((1 - o) * 16).toFixed(1)}px,0)`); }); const o = ease(part(p, u ? .66 : .74, u ? .73 : .80)); vis(foot, o); set(foot, 'transform', `translate3d(0,${((1 - o) * 28).toFixed(1)}px,0)`);
  });
  // ---------- plates come in from the left like something set down in front of you, the names go the other way
  let fit = []; const sizes = () => { const W = innerWidth, u = upright(); fit = nm.map((x, i) => { const g = parseFloat(getComputedStyle(x).right) || W * .024, side = W - g - (pl[i].offsetLeft + pl[i].offsetWidth * (DISH[i].a > .95 ? .90 : .905)); return Math.min(1, (u ? W - 2 * g : side) / x.offsetWidth); }); }; sizes(); addEventListener('resize', sizes); document.fonts.ready.then(() => { sizes(); fs.redraw(); });
  const fs = scene(food, (p, inn, left) => {
    hd.classList.toggle('veil', inn > .04 && inn < 1 || left < 1); if (inn <= 0) return; const W = innerWidth, u = upright(), q = clamp(p * 1.14 - .07) * (N - 1), i0 = Math.min(N - 2, Math.floor(q)), f = ease(part(q - i0, .28, .72));
    if (left < 1) { wall(blend(DISH[N - 1].bg, CHERRY, ease(part(left, .95, .35))), mix(1, .35, clamp(left))); dark(left > .62); } else if (inn < 1) { wall(blend(CREAM, DISH[0].bg, ease(part(inn, .35, 1))), .6); dark(true); } else { wall(blend(DISH[i0].bg, DISH[i0 + 1].bg, f), i0 === 0 && f > .5 || i0 === 1 && f < .5 ? 1 : .6); dark(f < .5 ? DISH[i0].ink !== CREAM : DISH[i0 + 1].ink !== CREAM); }
    const enter = 1 - out(part(inn, .1, 1.02));
    DISH.forEach((d, i) => {
      const x = q - i, e = Math.sign(x) * Math.min(1, Math.abs(x)) ** 1.25 + (Math.abs(x) > 1 ? x - Math.sign(x) : 0), pw = pl[i].offsetWidth || 1, dx = e * W * (u ? 1.14 : 1.06) - enter * (i ? 0 : W * .9), on = Math.abs(dx) < W * .68 + pw * .6; set(pl[i], 'visibility', on ? 'visible' : 'hidden');
      if (on) set(pl[i], 'transform', `translate3d(${dx.toFixed(1)}px,0,0) rotate(${(clamp(dx / (pw * .5), -1.5, 1.5) * (d.a > .95 ? 57.3 : 30)).toFixed(2)}deg)`);
      set(nm[i], 'visibility', Math.abs(e) < 1.05 && (i || enter < 1) ? 'visible' : 'hidden'); set(nm[i], 'transform', `translate3d(${(-e * W * 1.05 + (i ? 0 : enter * W)).toFixed(1)}px,-58%,0) scale(${(fit[i] || 1).toFixed(3)})`);
      const o = clamp(1 - ease(part(Math.abs(x), .16, .36)) - (i ? 0 : enter * 2)); vis(cd[i], o); set(cd[i], 'transform', `translate3d(0,${((1 - o) * 22).toFixed(1)}px,0)`); pins[i].classList.toggle('on', Math.abs(x) < .5);
    });
  }, 1, 1);
}
const seenAt = e => { const r = e.getBoundingClientRect(); return r.top < 66 && r.bottom > 66; };
const head = () => { const v = seenAt($('#visit')), b = seenAt($('#table')), f = seenAt($('footer')); hd.classList.toggle('solid', calm || v || b || f); if (v) dark(true); if (b || f) { dark(false); wall(CHERRY); } }; addEventListener('scroll', head, { passive: true }); head(); warm([food, $('#table')]);

// ---------- a table
const pot = copper($('#cop')), box = $('#table'); new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { small.then(() => calm ? pot.still(n) : pot.wake()); io.disconnect(); } }), { rootMargin: '0px 0px -30% 0px' }).observe($('#pot')); addEventListener('resize', () => pot.size());
const t = damascus(), base = Date.UTC(t.y, t.m - 1, t.d); let n = 4, day = null, time = null, occ = ''; const days = [];
for (let i = 0; days.length < 6 && i < 8; i++) { const d = new Date(base + i * 864e5), w = d.getUTCDay(), s = []; for (let m = HOURS[w][0]; m <= 1380; m += 30) if (i > 0 || m > t.min + 20) s.push(m); if (s.length) days.push({ w, d: d.getUTCDate(), m: d.getUTCMonth(), s, n: i === 0 ? 'اليوم' : i === 1 ? 'بكرا' : DAYS[w] }); }
const press = (box, b) => $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b)), btn = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.setAttribute('aria-pressed', false); b.addEventListener('click', () => { press(b.parentNode, b); fn(); say(); }); return b; };
$('#days').append(...days.map(x => btn(x.n === 'اليوم' || x.n === 'بكرا' ? x.n : `${x.n} ${x.d}`, () => { day = x; if (!x.s.includes(time)) time = x.s.includes(1200) ? 1200 : x.s[0]; hours(); })));
const hours = () => $('#times').replaceChildren(...day.s.map(m => { const b = btn(`\u2066${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}\u2069`, () => time = m); b.setAttribute('aria-pressed', m === time); b.setAttribute('aria-label', clock(m)); return b; }));
$$('#occ button').forEach(b => b.addEventListener('click', () => { press($('#occ'), b); occ = b.dataset.o; say(); }));
const people = n => n === 1 ? 'شخص واحد' : n === 2 ? 'شخصين' : `${n} ${n < 11 ? 'أشخاص' : 'شخص'}`;
const guests = v => { n = clamp(v, 1, 40); $('#p-n').textContent = people(n); $('#p-m').disabled = n < 2; $('#p-p').disabled = n > 39; pot.guests(n); say(); };
const text = () => `بدي أحجز طاولة ${n < 3 ? 'ل' : 'لـ'}${people(n)}، ${day.n === 'اليوم' || day.n === 'بكرا' ? `${day.n} ` : ''}${DAYS[day.w]} ${day.d} ${MONTHS[day.m]}، الساعة ${clock(time)}${occ ? `، ${occ}` : ''}${picked.size ? `. وبدنا ${[...picked].map(i => DISH[i].n).join('، و')}` : ''}.`;
function say() { if (!day) return; $('#say').textContent = text(); $('#r-msg').textContent = ''; }
$('#p-m').addEventListener('click', () => guests(n - 1)); $('#p-p').addEventListener('click', () => guests(n + 1));
$('#days button').click(); guests(4);
$('#res').addEventListener('submit', async e => { e.preventDefault(); $('#r-msg').textContent = await copy(text().replace(/[\u2066\u2069]/g, '')) ? 'انتسخت الجملة.' : 'المتصفح ما سمح بالنسخ. اقراها عالتلفون.'; });
ready();
