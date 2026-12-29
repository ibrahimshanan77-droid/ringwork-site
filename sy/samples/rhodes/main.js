import { $, $$, latin, money, wa, send, ready } from './kit.js';
import { scene, clamp, part, ease, out, mix, calm, set, warm } from './scene.js';
import { WINDOWS, LINES } from './windows.js';
const TEL = '963930379594', upright = () => matchMedia('(max-width:900px) and (orientation:portrait)').matches;

// a hundred windows: the lit picture is uncovered window by window over the dark one
const lights = cv => {
  const cx = cv.getContext('2d'); let im = null, key = '', now = -1, want = 0;
  const load = () => { const k = upright() ? 'm' : 'l'; if (k === key) return; key = k; im = null; const i = new Image(); i.src = `img/lit-${k}.webp`; i.decode().then(() => { if (key !== k) return; im = i; cv.width = i.naturalWidth; cv.height = i.naturalHeight; now = -1; paint(); }).catch(() => { key = ''; }); };
  const paint = () => {
    if (!im || now === want) return; const W = cv.width, H = cv.height; let from = now; if (want < now || now < 0) { cx.clearRect(0, 0, W, H); from = 0; }
    if (want > from) { cx.save(); cx.beginPath(); let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let i = from; i < want; i++) for (const q of WINDOWS[i]) { for (let j = 0; j < q.length; j += 2) { const x = q[j] / 1e4 * W, y = q[j + 1] / 1e4 * H; j ? cx.lineTo(x, y) : cx.moveTo(x, y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } cx.closePath(); } cx.clip(); x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); if (x1 > x0 && y1 > y0) cx.drawImage(im, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); cx.restore(); }
    now = want;
  };
  return { load, show(n) { want = clamp(Math.round(n), 0, 100); paint(); } };
};
const L1 = lights($('#lit')), L2 = lights($('#lit2'));
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (e.target.id === 'film' ? L1 : L2).load(); } }), { rootMargin: '120% 0px' }); near.observe($('#film')); near.observe($('#pay')); addEventListener('resize', () => { L1.load(); L2.load(); });
const after = m => m === 1 ? 'بعد شهر' : m === 2 ? 'بعد شهرين' : `بعد ${m} ${m < 11 ? 'أشهر' : 'شهر'}`;

// the film: offer, site today, floor by floor, sunset, and the contract paid window by window
const hd = $('#hd'); let night = false;
if (calm) { document.documentElement.classList.add('still'); }
else {
  const day = $('#day'), di = $('.inn', day), raw = $('#raw'), du = $('#dusk'), dk = $('#dark'), lit = $('#lit'), world = $('#world'), front = $('#front'), tower = $('#set'), vd = $('#v-dusk'), vn = $('#v-night'), v1 = $('#v-day'), fd = $('#f-dusk'), fn = $('#f-night'), f1 = $('#f-day'), w40 = $('#w40'), wn = $('#wnow'), wt = $('#wtom'), pct = $('#pct'), panel = $('#panel'), pb = $('#pb'), say = $$('.say', panel), live = $('#live');
  const vis = (e, o) => { set(e, 'opacity', o.toFixed(3)); set(e, 'visibility', o > .003 ? 'visible' : 'hidden'); }, up = v => { const y = (1 - v) * 100; set(day, 'transform', `translate3d(0,${y.toFixed(3)}%,0)`); set(di, 'transform', `translate3d(0,${(-y).toFixed(3)}%,0)`); }, txt = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  const LEVEL = [...LINES.slabs.map(y => 1 - y), 1];          // how much of the picture stands when each floor is ready
  // the card changes its height between texts
  const SEQ = [[0, 0], [.092, 1], [.252, 2], [.478, 3], [.636, 4], [.928, 5]], TR = .034; let H = 0, hs = [], fit = {};
  const measure = () => { H = panel.offsetHeight; hs = say.map(s => s.offsetHeight); const keep = pct.textContent, room = upright() ? innerWidth * .9 : innerWidth * .515; for (const t of ['40%', '88%', '100%']) { pct.textContent = t; fit[t.length] = Math.min(1, room / pct.offsetWidth); } pct.textContent = keep; };
  measure(); const film = scene($('#film'), p => {
    // how much of the finished building stands
    const down = ease(part(p, .095, .165)), f = part(p, .265, .42), g = part(p, .245, .275), fl = f * 11, i0 = Math.min(10, Math.floor(fl)), lift = f >= 1 ? 1 : ease(clamp((fl - i0) * 1.6)); let v = 1 - down; if (p > .23) v = f >= 1 ? 1 : f <= 0 ? LEVEL[0] * ease(g) : mix(LEVEL[i0], LEVEL[i0 + 1], lift); up(v); set(day, 'visibility', v > .001 && p < .57 ? 'visible' : 'hidden'); set(raw, 'visibility', p > .09 && p < .43 ? 'visible' : 'hidden');
    // light: day, sunset, night. The next picture fades in over the one before, then the covered one is let go
    const d = ease(part(p, .475, .55)), n = ease(part(p, .575, .645)); for (const e of [vd, fd, du]) { set(e, 'opacity', d.toFixed(3)); set(e, 'visibility', d > 0 && n < 1 ? 'visible' : 'hidden'); } for (const e of [vn, fn]) { set(e, 'opacity', n.toFixed(3)); set(e, 'visibility', n > 0 ? 'visible' : 'hidden'); } vis(dk, n); set(v1, 'visibility', d < 1 ? 'visible' : 'hidden'); set(f1, 'visibility', d < 1 ? 'visible' : 'hidden'); set(lit, 'opacity', p > .62 ? '1' : '0');
    // a slow walk towards the building: the near things grow faster than the mountain
    const z = p, far = `scale(${(1 + z * .035).toFixed(5)})`; set(world, 'transform', far); set(front, 'transform', far); set(tower, 'transform', `scale(${(1 + z * .06).toFixed(5)})`);
    // the big word behind the tower
    const paid = p < .66 ? 0 : p < .72 ? 40 * part(p, .66, .72) : 40 + 60 * part(p, .77, .925), k = Math.floor(paid + 1e-6), first = p < .5; L1.show(k); txt(pct, (first || p < .72 ? 40 : k) + '%');
    const o1 = 1 - part(p, .085, .115), o2 = part(p, .655, .685), o = first ? o1 : o2; set(w40, 'opacity', o.toFixed(3)); set(w40, 'color', first ? '#fff' : '#ffb545'); set(w40, 'visibility', o > 0 ? 'visible' : 'hidden'); set(w40, 'transform', `translate3d(0,${first ? (part(p, 0, .12) * -4).toFixed(2) : '0'}vh,0) scale(${(fit[pct.textContent.length] || 1).toFixed(3)})`);
    vis(wn, Math.min(part(p, .125, .155), 1 - part(p, .25, .28))); set(wn, 'transform', `translate3d(0,${((1 - out(part(p, .125, .2))) * 14).toFixed(2)}vh,0)`); vis(wt, Math.min(part(p, .33, .38), 1 - part(p, .475, .51))); set(wt, 'transform', `translate3d(0,${((1 - out(part(p, .33, .43))) * 14).toFixed(2)}vh,0)`);
    // the card
    let i = SEQ.length - 1; while (i && p < SEQ[i][0]) i--; const a = i ? SEQ[i - 1][1] : 0, b = SEQ[i][1], q = i ? part(p, SEQ[i][0], SEQ[i][0] + TR) : 1, ha = a < 0 ? 0 : hs[a], hb = b < 0 ? 0 : hs[b]; set(pb, 'transform', `translate3d(0,${(H - mix(ha, hb, ease(q))).toFixed(1)}px,0)`);
    say.forEach((s, j) => { const w = j === b ? part(q, .5, 1) : j === a ? 1 - part(q, 0, .4) : 0; vis(s, w); set(s, 'transform', `translate3d(0,${((1 - w) * (j === b ? 26 : -14)).toFixed(1)}px,0)`); }); panel.classList.toggle('n', p > .494);
    const m = Math.round(24 * part(p, .77, .925)); txt(live, p < .775 || !m ? 'أول 40 شباك هم الدفعة الأولى.' : m >= 24 ? 'بعد 24 شهر: كل الشبابيك ضاوية.' : `${after(m)} تقسيط: ${k} شباك صاروا إلك.`);
    const nn = p > .53; if (nn !== night) { night = nn; head(); }
  });
  const again = () => { measure(); film.redraw(); }; addEventListener('resize', again); document.fonts.ready.then(again);
}
const film = $('#film'), pay = $('#pay'), ask = $('#ask'), head = () => { const on = e => { const r = e.getBoundingClientRect(); return r.top < 70 && r.bottom > 90; }, f = on(film), i = on($('#in')); hd.classList.toggle('solid', calm || !f && !i); hd.classList.toggle('light', f ? night : i || on(pay) || on(ask)); }; addEventListener('scroll', head, { passive: true }); head();

// your own price
const at = $('#p-at'), price = $('#p-price'); let months = 24;
const val = () => Math.min(9999999, parseFloat(latin(price.value).replace(/[^\d.]/g, '')) || 0);
const draw = () => {
  const p = val(), m = +at.value, n = Math.round(40 + 60 * m / months); L2.show(n);
  $('#o-first').textContent = money(p * .4); $('#o-month').textContent = money(p * .6 / months); $('#w-n').textContent = n + '%'; $('#w-cap').textContent = m === 0 ? 'بعد الدفعة الأولى' : m >= months ? 'صار البيت كله إلك' : after(m);
  $('#pay-wa').href = wa(TEL, `مرحبا، حسبت على الموقع:\n• سعر الشقة: ${money(p)} دولار\n• دفعة أولى 40%: ${money(p * .4)} دولار\n• تقسيط على ${months} شهر: ${money(p * .6 / months)} دولار بالشهر\nفي شقق متاحة بهالحدود بمشروع دمر؟`);
};
price.addEventListener('input', draw); price.addEventListener('blur', () => { price.value = money(val() || 60000); draw(); }); at.addEventListener('input', draw);
$$('.terms button').forEach(b => b.addEventListener('click', () => { months = +b.dataset.m; at.max = months; at.value = 0; $$('.terms button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); })); draw();

// the lift: the doors open on a real photo at every stop, and at the last one the camera walks out on the roof
if (!calm) {
  const pin = $('#in .stick'), lift = $('#lift'), hole = $('#hole'), fl = $$('.fl', hole), dl = $('#dl'), dr = $('#dr'), gap = $('#gap'), roof = $('#roof'), shade = $('#shade'), li = $$('#perks li'), t0 = $('#t0'), keys = $$('#keys button'), box = $('#keys'), STOP = [[.05, .255], [.27, .475], [.49, .695], [.71, 1.3]], show = (e, o) => { set(e, 'opacity', o.toFixed(3)); set(e, 'visibility', o > .003 ? 'visible' : 'hidden'); };
  let zoom = 2, stop = -1; const size = () => { const keep = lift.style.transform; lift.style.transform = 'none'; const a = hole.getBoundingClientRect(), s = pin.getBoundingClientRect(), W = s.width, H = s.height, oy = H * .5, top = a.top - s.top, bot = a.bottom - s.top; zoom = Math.max(W / a.width, (H - oy) / (bot - oy), oy / (oy - top)) * 1.05; lift.style.transformOrigin = `50% ${(oy - lift.offsetTop).toFixed(1)}px`; lift.style.transform = keep; };
  size(); const s = scene($('#in'), p => {
    const k = Math.max(0, STOP.findIndex(([, b]) => p < b + .0075)), [a, b] = STOP[k], o = Math.min(ease(part(p, a, a + .06)), k < 3 ? 1 - ease(part(p, b - .055, b)) : 1), z = k < 3 ? 0 : ease(part(p, .785, .905)), last = k === 3;
    set(dl, 'transform', `translate3d(${(-o * 99.7).toFixed(3)}%,0,0)`); set(dr, 'transform', `translate3d(${(o * 99.7).toFixed(3)}%,0,0)`); hole.classList.toggle('shut', !last);
    fl.forEach((e, i) => { const on = i === k && o > 0; set(e, 'visibility', on ? 'visible' : 'hidden'); if (on) set(e, 'transform', `scale(${(1.10 - .10 * part(p, a, b)).toFixed(4)})`); });
    // on the way up a line of light passes between the doors
    const ride = o > 0 ? 0 : (p * 46) % 1; set(gap, 'opacity', o > 0 ? '0' : Math.sin(Math.PI * ride).toFixed(3)); set(gap, 'transform', `translate3d(0,${(-60 + ride * 220).toFixed(1)}%,0)`);
    set(roof, 'visibility', last ? 'visible' : 'hidden'); if (last) set(roof, 'transform', `scale(${mix(1.12, 1, z).toFixed(4)})`); set(lift, 'transform', `scale(${mix(1, zoom, z).toFixed(4)})`); set(lift, 'visibility', z < 1 ? 'visible' : 'hidden');
    show(t0, 1 - part(p, .045, .075)); li.forEach((e, i) => { const [q0, q1] = STOP[i], w = i === 3 ? part(p, .80, .88) : Math.min(part(p, q0 + .03, q0 + .06), 1 - part(p, q1 - .05, q1 - .02)); show(e, w); set(e, 'transform', `translate3d(0,${((1 - w) * 24).toFixed(1)}px,0)`); }); show(box, 1 - part(p, .775, .82)); show(shade, part(z, .3, 1));
    if (k !== stop) { stop = k; keys.forEach(e => +e.dataset.go === k ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current')); }
  });
  keys.forEach(e => e.addEventListener('click', () => { const k = +e.dataset.go; s.go(k === 3 ? .97 : (STOP[k][0] + STOP[k][1]) / 2 + .01); }));
  const again = () => { size(); s.redraw(); }; addEventListener('resize', again); new ResizeObserver(again).observe(hole);
}
$('#plans').href = wa(TEL, 'مرحبا، بدي شوف مخططات الشقق والمرافق بمشروع دمر.'); warm([$('#film'), $('#in')]);

// the stone
$$('.tiles button').forEach(b => b.addEventListener('click', () => { $$('.tiles button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.face img').forEach(i => i.classList.toggle('on', i.dataset.s === b.dataset.s)); vote(b.dataset.n); }));
const vote = n => { const a = $('#vote-wa'); a.textContent = `صوت ل${n.replace(/^ال/, 'ل')} على واتساب`; a.href = wa(TEL, `مرحبا، صوتي لواجهة البناء: ${n}.`); }; vote('الأبلق الشامي');
// ask
$('#buy').addEventListener('submit', e => { e.preventDefault(); const m = $('#buy-msg'); m.classList.remove('ok'); const n = $('#b-name').value.trim(); if (n.length < 2) { m.textContent = 'اكتب اسمك ليعرفوا مع مين عم يحكوا.'; return $('#b-name').focus(); } const v = k => $(`[name=${k}]:checked`).value; send(wa(TEL, `مرحبا، معكن ${n}.\nبدي اسأل عن الشقق المتاحة بمشروع دمر، ${v('b-use')}.\nأنا ${v('b-place')}.\nابعتولي المساحات والأسعار لو سمحتوا.`), m, 'جهزنا الرسالة.'); });
ready();
