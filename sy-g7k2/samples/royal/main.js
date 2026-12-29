import { $, $$, wa, send, damascus, clock, openNow, DAYS, MONTHS, ready } from './kit.js';
import { scene, clamp, part, ease, out, mix, calm, set, warm } from './scene.js';
import { SHAPE } from './shape.js';
const TEL = '963984830005', H = [[600, 1320], [600, 1320], [600, 1320], [600, 1320], [600, 1320], [780, 1140], [600, 1320]]; // Sunday first, minutes in Damascus
const tall = matchMedia('(max-width:900px) and (orientation:portrait)'), px = n => n.toFixed(1) + 'px';
const vis = (e, o) => { set(e, 'opacity', o.toFixed(3)); set(e, 'visibility', o > .003 ? 'visible' : 'hidden'); }, show = (e, on) => set(e, 'visibility', on ? 'visible' : 'hidden');
const win = (v, a, b, c, d) => Math.min(part(v, a, b), 1 - part(v, c, d));
const rise = (e, t) => { show(e, t > 0); set(e, 'transform', `translate3d(0,${((1 - t) * 126).toFixed(2)}%,0)`); };
const say = () => { const s = openNow(H); $('#dot').className = s.open ? 'o' : 'c'; $('#state').textContent = s.open ? `العيادة فاتحة هلق، لحد ${clock(s.till)}` : `العيادة مسكرة هلق. بتفتح ${s.day} ${clock(s.at)}`; }; say(); setInterval(say, 60000);

const hero = $('#hero'), jaw = $('#jaw'), imp = $('#implant');
if (calm) document.documentElement.classList.add('still');
else {
  // the word comes out from behind the smile, then the smile comes closer
  const shout = $('#shout'), face = $('#face'), hi = $('#hi'); let t0 = 0, come = 0;
  const h0 = scene(hero, p => {
    const a = ease(part(p, 0, .95)), b = part(p, .04, .34), u = tall.matches, k = 1 - come;
    set(face, 'transform', `translate3d(${(-(k * 7) - a * (u ? 2 : 3)).toFixed(2)}vw,${(a * (u ? 5 : 1)).toFixed(2)}svh,0) scale(${(1 + a * .34).toFixed(4)})`);
    set(shout, 'transform', u ? `translate3d(0,${(k * 9 - a * 3).toFixed(2)}svh,0) scale(${(1 - k * .3 + a * .06).toFixed(3)})` : `translate3d(${(-k * 34 + a * 5).toFixed(2)}vw,${(-a * 9).toFixed(2)}svh,0)`);
    vis(hi, u ? 1 : 1 - b); set(hi, 'transform', `translate3d(0,${px(u ? k * 60 : b * -46)},0)`);
  });
  const enter = t => { t0 ||= t; const k = clamp((t - t0) / 1150); come = 1 - (1 - k) ** 4 * (1 - k * 1.1); h0.redraw(); if (k < 1) requestAnimationFrame(enter); }; requestAnimationFrame(enter);

  // ---- one jaw: the wire straightens it, light whitens it, eight facings finish it
  const N = 24, film = $('#film'), fx = film.getContext('2d'), F = new Array(N), jy = $('#jy'), wipe = $('#wipe'), wi = $('.inn', wipe), ice = $('#ice'), ii = $('.inn', ice), ray = $('#ray'), box = $('#set'), ja = $('#ja'), g = ['#g0', '#g1', '#g2'].map(x => $(x)), g1b = $('#g1b'), tx = $$('.tx', jaw), r1 = $('#r1'), r2 = $('#r2');
  let shown = '', up = false, busy = false; const cut = () => tall.matches && $('#set').offsetWidth * .64 >= innerWidth; // phones get the middle of the film, sharper
  const fit = () => { up = cut(); [film.width, film.height] = up ? [1024, 747] : [1600, 747]; film.style.cssText = up ? 'inset:0 auto 0 18%;width:64%' : ''; shown = ''; };
  const load = () => { if (busy) return; busy = true; const q = []; for (const s of [23, 12, 6, 3, 1]) for (let i = 0; i < N; i += s) if (!q.includes(i)) q.push(i); const next = () => { const i = q.shift(); if (i === undefined) return; const m = new Image(); m.src = `img/jaw-${String(i).padStart(2, '0')}-${up ? 'p' : 'l'}.webp`; m.decode().then(() => { F[i] = m; shown = ''; s1.redraw(); }).catch(() => { }).finally(next); }; for (let k = 0; k < 4; k++) next(); };
  const frame = v => { const x = v * (N - 1), i = Math.floor(x), f = Math.round((x - i) * 12) / 12; let n = -1; for (let d = 0; d < N && n < 0; d++) n = F[i - d] ? i - d : F[i + d] ? i + d : -1; if (n < 0) return; const key = n + '|' + (n === i ? f : 0); if (key === shown) return; shown = key; const w = film.width, h = film.height; fx.clearRect(0, 0, w, h); fx.globalAlpha = 1; fx.drawImage(F[n], 0, 0, w, h); if (n === i && f > 0 && F[i + 1]) { fx.globalAlpha = f; fx.drawImage(F[i + 1], 0, 0, w, h); } };
  const S = SHAPE.shells.map(([x, y, w, h], i) => { const m = Object.assign(new Image(), { src: `img/shell-${i}.webp`, alt: '', className: 'sh', loading: 'lazy', decoding: 'async' }); m.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; m._d = Math.abs(i - 3.5) - .5; m._s = i < 3.5 ? -1 : 1; $('#shells').append(m); return m; });
  const s1 = scene(jaw, p => {
    const W = innerWidth, VH = innerHeight, u = cut(); if (u !== up) { fit(); F.fill(null); busy = false; load(); }
    const wire = ease(part(p, .02, .27)), off = part(p, .285, .32), y = ease(part(p, .30, .39)), w = ease(part(p, .47, .60)), k = ease(part(p, .655, .745)), v = part(p, .755, .885), done = part(p, .895, .925);
    show(film, off < 1); if (off < 1) { frame(wire); } set(film, 'opacity', clamp((1 - off) / .4).toFixed(3)); set(jy, 'opacity', clamp(off / .9).toFixed(3)); show(jy, off > 0 && w < 1);
    rise(r1, y); rise(r2, k);
    // the giant word drifts behind
    // the treatment in one big word, standing behind the jaw
    const drift = (a, b, k = 1) => `translate3d(${mix(3, -3, part(p, a, b)).toFixed(2)}vw,${((1 - k) * 70).toFixed(2)}svh,0)`, word = (i, on, t) => { show(g[i], on); if (on) set(g[i], 'transform', t); };
    const k1 = ease(part(p, .33, .42)), k2 = ease(part(p, .69, .78)); word(0, y < 1, drift(0, .36)); word(1, k1 > 0 && k < 1, drift(.33, .70, k1)); word(2, k2 > 0, drift(.69, 1, k2)); set(g1b, 'transform', drift(.33, .70));
    // the light goes over once, from the right, and what it passed is white
    const on = w > 0, X = mix(W + 60, -160, w); show(ice, on && k < 1); show(wipe, on && done < 1); show(ray, on && w < 1); if (on) { const r = Math.max(0, X), q = Math.max(0, X - box.offsetLeft + box.offsetWidth / 2); set(ice, 'transform', `translate3d(${px(r)},0,0)`); set(ii, 'transform', `translate3d(${px(-r)},0,0)`); set(wipe, 'transform', `translate3d(${px(q)},0,0)`); set(wi, 'transform', `translate3d(${px(-q)},0,0)`); set(ray, 'transform', `translate3d(${px(X)},0,0)`); }
    S.forEach(m => { const t = clamp((v * 1.9 - m._d * .28) / .84), e = out(t); show(m, t > 0 && done < 1); if (t > 0) { set(m, 'transform', `translate3d(${px(m._s * (1 - e) * W * (tall.matches ? .62 : .30 + m._d * .08))},${px((1 - e) * VH * .05 - Math.sin(e * 3.1416) * VH * .06)},0) rotate(${(m._s * (1 - e) * 38).toFixed(2)}deg) scale(${mix(2.1, 1, e).toFixed(3)})`); set(m, 'opacity', clamp(t * 5).toFixed(2)); } });
    vis(ja, done);
    [[-2, -1, .26, .285], [.375, .405, .635, .655], [.735, .765, 8, 9]].forEach((q, i) => { const o = win(p, ...q); vis(tx[i], o); set(tx[i], 'transform', `translate3d(0,${px((1 - out(part(p, q[0], q[1]))) * 30)},0)`); });
  });
  fit(); new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { io.disconnect(); load(); S.forEach(m => m.loading = 'eager'); } }, { rootMargin: '120% 0px' }).observe(jaw);

  // ---- an implant: the screw turns in, the holder goes on it, the crown closes the smile
  const st = $$('.st'), li = $$('#steps li'), gz = $('#gz'), sc = $('#screw'), sx = sc.getContext('2d'), post = $('#post'), crown = $('#crown'), sp = new Image(); let turn = -1;
  const put = (e, [x, y, w, h]) => { e.style.cssText += `;left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; }; put(sc, SHAPE.screw); put(post, SHAPE.post); put(crown, SHAPE.crown);
  sp.src = 'img/fly-screw.webp'; sp.decode().then(() => { sc.width = sp.width / 8; sc.height = sp.height; turn = -1; s2.redraw(); }).catch(() => { });
  const fall = (e, t, far) => { show(e, t > 0); set(e, 'transform', `translate3d(0,${px((1 - t) * -far)},0)`); };
  const s2 = scene(imp, p => {
    const VH = innerHeight, far = VH * .86; set(gz, 'transform', `translate3d(${mix(1.6, -1.6, p).toFixed(2)}vw,0,0)`);
    const a = part(p, .13, .37), k = a < .45 ? mix(0, .55, out(a / .45)) : mix(.55, 1, (a - .45) / .55), b = ease(part(p, .52, .64)), c = ease(part(p, .74, .87)), f = [1, part(p, .37, .40), part(p, .64, .665), part(p, .87, .895)];
    st.forEach((e, i) => { const o = f[i]; set(e, 'opacity', o.toFixed(3)); show(e, o > 0 && !(i < 3 && f[i + 1] >= 1)); });
    fall(sc, k, far); show(sc, a > 0 && f[1] < 1); const n = ((Math.round((1 - k) * 46) % 8) + 8) % 8; if (n !== turn && sp.complete && sp.width) { turn = n; sx.clearRect(0, 0, sc.width, sc.height); sx.drawImage(sp, n * sc.width, 0, sc.width, sc.height, 0, 0, sc.width, sc.height); }
    fall(post, b, far); show(post, b > 0 && f[2] < 1); fall(crown, c, far); show(crown, c > 0 && f[3] < 1);
    [[-2, -1, .13, .17], [.19, .24, .48, .52], [.54, .59, .70, .74], [.78, .83, 8, 9]].forEach((q, i) => { const o = win(p, ...q); vis(li[i], o); set(li[i], 'transform', `translate3d(0,${px((1 - out(part(p, q[0], q[1]))) * 30)},0)`); });
  });
  warm([jaw, imp]);
}
const hd = $('#hd'), head = () => { const on = e => { const r = e.getBoundingClientRect(); return r.top < 66 && r.bottom > 66; }, d = on(imp); hd.classList.toggle('dk', d); hd.classList.toggle('solid', !d && !on(hero) && !on(jaw)); }; addEventListener('scroll', head, { passive: true }); head();

// service buttons lead to the booking with the right choice made
const pick = v => { const r = $$('[name=svc]').find(x => x.value === v); if (r) r.checked = true; sum(); };
$$('[data-pick]').forEach(b => b.addEventListener('click', () => { pick(b.dataset.pick); $('#book').scrollIntoView(); }));

// point at the tooth
const NAME = ['السن الأمامي الكبير', 'السن الجانبي', 'الناب', 'الضاحك الأول', 'الضاحك التاني', 'الضرس الأول', 'الضرس التاني', 'ضرس العقل'], JAW = { top: 'فوق', low: 'تحت' }, hits = $('#hits'), jimg = $('#jimg'), tn = $('#t-name'); let which = 'top', tooth = '';
const draw = k => {
  which = k; const { ar, t } = SHAPE[k]; hits.setAttribute('viewBox', `0 0 100 ${100 * ar}`); jimg.width = 1100; jimg.height = Math.round(1100 * ar); jimg.srcset = `img/${k}-640.webp 640w, img/${k}-1100.webp 1100w`; jimg.src = `img/${k}-1100.webp`; jimg.alt = `أسنان الفك اللي ${JAW[k]}، كل سن لحاله`;
  hits.replaceChildren(...t.map((o, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), cx = o.reduce((s, q) => s + q[0], 0) / o.length, n = `${NAME[i < 8 ? 7 - i : i - 8]}، ${JAW[k]} ${cx > 50 ? 'عاليمين' : 'عاليسار'}`; e.setAttribute('d', 'M' + o.map(q => q.join(' ')).join('L') + 'Z'); e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', n); e.setAttribute('aria-pressed', n === tooth); e.dataset.t = i; const go = () => { tooth = tooth === n ? '' : n; $$('path', hits).forEach(x => x.setAttribute('aria-pressed', x.getAttribute('aria-label') === tooth)); tn.textContent = tooth || 'الصورة متل المراية: يمينها يمينك.'; tn.classList.toggle('on', !!tooth); }; e.addEventListener('click', go); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); go(); } }); return e; }));
};
draw('top'); $$('.ud button').forEach(b => b.addEventListener('click', () => { $$('.ud button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.j); }));
const G = [['سن ناقص بيتعوض عادة بزرعة أو بجسر. اسأل بالمعاينة أي واحد أنسب لعظمك وللأسنان جنبه.', 'زراعة أسنان'], ['الأسنان المتراكبة بيرتبها التقويم. بالمعاينة بتعرف النوع والمدة التقريبية.', 'تقويم أسنان'], ['إذا السن سليم ولونه بس غامق، اسأل عن التبييض أول شي. وإذا بدك تغير الشكل كمان، اسأل عن الفينير.', 'تبييض أسنان'], ['كسر صغير أو شكل مو مرتب ممكن يتغطى بفينير، وأوقات بحشوة بس. الطبيب بيقرر.', 'فينير وابتسامة هوليود'], ['الوجع ما بيستنى. اتصل بالعيادة هلق، وإذا في ورم بالوش أو حرارة أو صعوبة بالبلع روح عالإسعاف مباشرة.', null]];
$$('.q button').forEach(b => b.addEventListener('click', () => { const [t, v] = G[b.dataset.g], a = $('#a-go'); $$('.q button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#a-text').textContent = t; $('#answer').hidden = false; if (v) { a.textContent = 'احجز معاينة مجانية'; a.href = '#book'; pick(v); } else { a.textContent = 'اتصل بالعيادة هلق'; a.href = 'tel:+' + TEL; } }));

// seven days, and only the hours the clinic is open
const t = damascus(), base = Date.UTC(t.y, t.m - 1, t.d), days = []; let day = null, slot = null;
for (let i = 0; days.length < 7 && i < 9; i++) { const d = new Date(base + i * 864e5), w = d.getUTCDay(), s = []; for (let m = H[w][0]; m <= H[w][1] - 30; m += 30) if (i > 0 || m > t.min + 30) s.push(m); if (s.length) days.push({ w, d: d.getUTCDate(), m: d.getUTCMonth(), s, n: i === 0 ? 'اليوم' : i === 1 ? 'بكرا' : DAYS[w] }); }
$('#days').append(...days.map(x => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${x.n}</span><b>${x.d}</b><i>${MONTHS[x.m]}</i>`; b.addEventListener('click', () => { day = x; slot = null; $$('#days button').forEach(y => y.setAttribute('aria-pressed', y === b)); hours(); }); b.setAttribute('aria-pressed', false); return b; }));
const hours = () => { const parts = [['الصبح', 0, 720], ['بعد الظهر', 720, 1020], ['المسا', 1020, 1440]], box = $('#slots'); box.replaceChildren(); for (const [n, a, z] of parts) { const s = day.s.filter(m => m >= a && m < z); if (!s.length) continue; const p = document.createElement('p'); p.textContent = n; box.append(p, ...s.map(m => { const b = document.createElement('button'); b.type = 'button'; b.dir = 'ltr'; b.textContent = `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`; b.setAttribute('aria-pressed', false); b.setAttribute('aria-label', clock(m)); b.addEventListener('click', () => { slot = m; $$('#slots button').forEach(y => y.setAttribute('aria-pressed', y === b)); sum(); }); return b; })); } sum(); };
const svc = () => $('[name=svc]:checked').value, when = () => `${day.n === 'اليوم' || day.n === 'بكرا' ? `${day.n} ${DAYS[day.w]}` : day.n} ${day.d} ${MONTHS[day.m]}`;
const sum = () => { if (!day) return; $('#sum').textContent = `${svc()}، ${when()}${slot === null ? '. اختار الساعة.' : `، الساعة ${clock(slot)}.`}`; };
$('#svc').addEventListener('change', sum); $('#days button').click();
$('#appt').addEventListener('submit', e => {
  e.preventDefault(); const m = $('#appt-msg'); m.classList.remove('ok'); const n = $('#n-name').value.trim();
  if (slot === null) { m.textContent = 'اختار الساعة أول شي.'; return $('#slots button').focus(); }
  if (n.length < 2) { m.textContent = 'اكتب اسمك ليتأكد الموعد عليه.'; return $('#n-name').focus(); }
  send(wa(TEL, `مرحبا رويال كلينك، بدي أحجز معاينة مجانية:\n• المعاينة: ${svc()}\n• اليوم: ${when()}\n• الساعة: ${clock(slot).replace(/[\u2066\u2069]/g, '')}${tooth ? '\n• السن: ' + tooth : ''}\n• الاسم: ${n}\nالموعد متاح؟`), m, 'جهزنا الطلب. الموعد بيتثبت بس ترد العيادة.');
});
ready();
