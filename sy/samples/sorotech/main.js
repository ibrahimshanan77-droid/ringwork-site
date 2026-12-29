import { $, $$, wa, count, ready } from './kit.js';
import { scene, clamp, part, ease, out, mix, calm, set, warm } from './scene.js';
const TEL = '963966299727', upright = () => matchMedia('(max-width:900px) and (orientation:portrait)').matches;
const vis = (e, o) => { set(e, 'opacity', o.toFixed(3)); set(e, 'visibility', o > .003 ? 'visible' : 'hidden'); }, txt = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const win = (v, a, b, c, d) => Math.min(part(v, a, b), 1 - part(v, c, d));
const hd = $('#hd'), sky = $('#sky'), box = $('#box');

// one example house for one day, ten minutes at a time: 5 panels, a 10 kWh battery, usual loads
const DAY = []; { let e = 3.4; for (let h = 6.5; h < 25; h += 1 / 6) { const sun = h > 6.4 && h < 17.4 ? 2.34 * Math.sin(Math.PI * (h - 6.4) / 11) ** 1.25 : 0, use = h < 17 ? .68 : h < 23 ? .92 : .35, d = (sun - use) / 6; e = clamp(e + (d > 0 ? d * .93 : d / .93), 1, 10); DAY.push([sun, e / 10]); } }
const at = h => DAY[clamp(Math.round((h - 6.5) * 6), 0, DAY.length - 1)];

if (calm) document.documentElement.classList.add('still');
else {
  // stars are lines while the light travels and points when it rests
  const cv = $('#stars'), cx = cv.getContext('2d'), rnd = (() => { let s = 499; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), ST = Array.from({ length: 640 }, () => ({ a: rnd() * 6.2832, r: .10 + rnd() * .95, z: rnd(), c: rnd() })); let sw = 0, sh = 0, dd = 1, lastK = 0, empty = false;
  const size = () => { dd = Math.min(devicePixelRatio || 1, 2); sw = cv.width = Math.round(cv.offsetWidth * dd); sh = cv.height = Math.round(cv.offsetHeight * dd); fit(); };
  const stars = (K, o) => {
    const v = Math.min(.22, Math.abs(K - lastK) * 1.5); lastK = K; if (o <= 0) { if (!empty) { cx.clearRect(0, 0, sw, sh); empty = true; } return; } empty = false; cx.clearRect(0, 0, sw, sh); const X = sw / 2, Y = sh * .46, F = Math.hypot(sw, sh) * .30, n = innerWidth < 700 ? 330 : 640; cx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const s = ST[i], z = 1 - ((s.z + K) % 1), z2 = Math.min(1, z + v * z + .004), q = s.r * F, x1 = X + Math.cos(s.a) * q / (z + .03), y1 = Y + Math.sin(s.a) * q / (z + .03); if (x1 < -80 || x1 > sw + 80 || y1 < -80 || y1 > sh + 80) continue; const x2 = X + Math.cos(s.a) * q / (z2 + .03), y2 = Y + Math.sin(s.a) * q / (z2 + .03); cx.globalAlpha = o * Math.min(1, .16 + (1 - z) * 1.5) * (.4 + s.c * .6); cx.strokeStyle = s.c < .25 ? '#ffd98a' : s.c > .8 ? '#a9c4ff' : '#ffffff'; cx.lineWidth = (.7 + (1 - z) * 1.9) * dd; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); } cx.globalAlpha = 1;
  };
  // the ring of the day
  const dial = $('#dial'), svg = $('svg', dial), ring = $$('ellipse', dial), arc = $('#arc'), orb = $('#orb'); let rx = 1, ry = 1, LEN = [];
  const fit = () => { const w = dial.offsetWidth, h = dial.offsetHeight; rx = w / 2 - 3; ry = h / 2 - 3; svg.setAttribute('viewBox', `${-w / 2} ${-h / 2} ${w} ${h}`); ring.forEach(e => { e.setAttribute('rx', rx); e.setAttribute('ry', ry); e.setAttribute('transform', 'rotate(180)'); }); LEN = [0]; for (let i = 1; i <= 240; i++) { const a = (i - .5) / 240 * 6.28319; LEN.push(LEN[i - 1] + Math.hypot(Math.sin(a) * rx, Math.cos(a) * ry)); } };
  const first = $('#first'), sun = $('#sun'), cnt = $('#count'), sec = $('#sec'), who = $$('.who'), roofs = $('#roofs'), rf = ['rise', 'noon', 'set', 'night'].map(k => $('#rf-' + k)), city = $('#city'), far = $('#far'), lit = $('#lit'), gl = $$('.gl'), clouds = $$('#clouds img'), white = $('#white'), clock = $('#clock'), hr = $('#hr'), ap = $('#ap'), tale = $$('.tale'), gauge = $('#gauge'), cells = $$('#cells i'), soc = $('#soc'), pw = $('#pw');
  // planet, start and end on the way, where it passes (part of the screen when it is at full size), size at the start, growth
  const P = [[$('#mercury'), .10, .44, .44, -.12, .035, 4.5], [$('#venus'), .30, .65, -.46, .08, .03, 4.6], [$('#earth'), .47, .92, 0, 0, .012, 5.3]], CL = [[-.5, -.3], [.52, -.22], [-.42, .34], [.46, .36], [.02, -.05], [-.06, .1]];
  const FILM = .55, H0 = 6.5, H1 = 24.3, D0 = .21, hour = p => mix(H0, H1, part(part(p, FILM, 1), D0, .97)), back = h => FILM + (D0 + part(h, H0, H1) * (.97 - D0)) * (1 - FILM);
  // the camera over the city: the whole view, then the panels, then the house that keeps its light (units of the photo)
  let CW = 1, u0 = 1, FS, FA, FB; const lens = () => {
    CW = roofs.offsetWidth; u0 = city.offsetWidth / 1200; const r = CW / roofs.offsetHeight, u = upright(), near = u ? [630, 467, 1175, 800] : [540, 430, 1200, 800], all = u ? [440, 0, 1200, 800] : [0, 0, 1200, 800];
    const frame = (w, cx, cy, [x0, y0, x1, y1]) => { w = Math.min(w, x1 - x0, (y1 - y0) * r); const h = w / r; return { w, x: clamp(cx - w / 2, x0, x1 - w), y: clamp(cy - h / 2, y0, y1 - h) }; };
    FS = frame(1200, u ? 860 : 640, 800, all); FA = u ? frame(300, 1010, 700, near) : frame(640, 900, 800, near); FB = u ? frame(240, 752, 611, near) : frame(450, 765, 629, near);
  };
  const cam = (a, b, t) => { const w = a.w * (b.w / a.w) ** t, k = Math.abs(a.w - b.w) < .5 ? t : (a.w - w) / (a.w - b.w); return { w, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) }; };
  size(); lens(); addEventListener('resize', () => { size(); lens(); sc.redraw(); });
  const sc = scene(sky, p => {
    const q = part(p, 0, FILM), d = part(p, FILM, 1), W = innerWidth, H = innerHeight, u = upright(), h = hour(p);
    // from the sun outwards
    vis(first, 1 - part(q, .05, .11)); set(first, 'transform', `translate3d(0,${(-ease(part(q, .04, .13)) * 14).toFixed(2)}vh,0)`); const s0 = ease(part(q, .05, .20)); set(sun, 'transform', `translate3d(0,${(s0 * 112).toFixed(2)}%,0) scale(${(1 + s0 * .5).toFixed(3)})`); set(sun, 'visibility', s0 < 1 ? 'visible' : 'hidden');
    stars(q * 5.2, q < .90 ? Math.min(1, .35 + part(q, .04, .14)) * (1 - part(q, .84, .90)) : 0);
    for (const [e, a, b, x, y, z0, k] of P) { const t = (q - a) / (b - a), live = t > 0 && t < 1.12 && q < .925, s = z0 * Math.exp(k * t); set(e, 'visibility', live ? 'visible' : 'hidden'); if (live) { const rad = e.id === 'earth' ? s * .5 * (u ? W * 2.1 : H * 1.5) / 1.21 * ease(part(t, .55, .95)) : 0, up = rad * .33; set(e, 'transform', `translate3d(${(x * s * W * (u ? 1.45 : 1) - rad * .08).toFixed(1)}px,${(y * s * H * (u ? 2.2 : 1) + up - H * .03).toFixed(1)}px,0) scale(${s.toFixed(4)})`); set(e, 'opacity', (part(t, 0, .10) * (1 - part(t, .98, 1.1))).toFixed(3)); } }
    const S = Math.round(q < .34 ? mix(0, 193, part(q, .08, .34)) : q < .56 ? mix(193, 361, part(q, .34, .56)) : mix(361, 499, part(q, .56, .80))); txt(sec, String(S)); set(cnt, 'opacity', win(q, .09, .13, .84, .88).toFixed(3));
    [[.25, .30, .37, .42], [.47, .52, .60, .65], [.70, .75, .83, .87]].forEach((w, i) => { const o = win(q, ...w); vis(who[i], o); set(who[i], 'transform', `translate3d(0,${((1 - out(part(q, w[0], w[1]))) * 30).toFixed(1)}px,0)`); });
    // through the clouds
    clouds.forEach((c, i) => { const t = part(q, .80 + i * .012, .985 + i * .003), on = t > 0 && t < 1; set(c, 'visibility', on ? 'visible' : 'hidden'); if (on) { const k = .35 * Math.exp(2.5 * t); set(c, 'transform', `translate3d(${(CL[i][0] * W * k * .8).toFixed(1)}px,${(CL[i][1] * H * k * .8).toFixed(1)}px,0) scale(${k.toFixed(3)})`); set(c, 'opacity', win(t, 0, .25, .72, 1).toFixed(3)); } });
    vis(white, win(q, .87, .925, .935, .985)); set(roofs, 'visibility', q > .925 ? 'visible' : 'hidden'); if (q > .925) { const t = part(d, .035, .215), F = cam(cam(FS, FA, ease(t) * .72 + out(t) * .28), FB, ease(part(h, 16.4, 19.6))), s = CW / (F.w * u0); set(city, 'transform', `translate3d(${(-F.x * s * u0).toFixed(2)}px,${(-F.y * s * u0).toFixed(2)}px,0) scale(${s.toFixed(5)})`); set(far, 'visibility', t < 1 ? 'inherit' : 'hidden'); }
    // a day on the roof
    const o = [1, part(h, 7.4, 9.7), part(h, 15.2, 17.2), part(h, 17.8, 19.5)]; rf.forEach((e, i) => { if (i) set(e, 'opacity', o[i].toFixed(3)); set(e, 'visibility', o[i] > 0 && !(i < 3 && o[i + 1] >= 1) ? 'inherit' : 'hidden'); });
    // the sun crosses the glass of the panels, and at night one house turns its light on
    gl.forEach((e, i) => { const t = part(h, 10.3 + i * .5, 12.6 + i * .5), on = t > 0 && t < 1; set(e, 'opacity', on ? (win(t, 0, .2, .8, 1) * .8).toFixed(3) : '0'); set(e, 'visibility', on ? 'inherit' : 'hidden'); if (on) set(e.firstChild, 'transform', `translate3d(${mix(-150, 330, t).toFixed(1)}%,0,0) rotate(24deg)`); });
    { const t = part(h, 19.35, 19.75); vis(lit, t <= 0 ? 0 : t < .16 ? .8 : t < .3 ? .15 : t < .46 ? .9 : t < .58 ? .45 : 1); }
    const g = part(d, .175, .225); vis(dial, g); set(clock, 'opacity', g.toFixed(3)); set(gauge, 'opacity', g.toFixed(3));
    if (g > 0) {
      const th = (h - 6) / 24 * 6.28319; set(orb, 'transform', `translate3d(${(rx + 3 - Math.cos(th) * rx).toFixed(1)}px,${(ry + 3 - Math.sin(th) * ry).toFixed(1)}px,0)`); orb.classList.toggle('moon', h > 18); { const i = (h - 6) * 10, a = Math.floor(i), v = LEN[a] + (LEN[Math.min(240, a + 1)] - LEN[a]) * (i - a); arc.style.strokeDasharray = `${(v / LEN[240]).toFixed(4)} 1`; }
      const m = Math.round(h * 6) * 10, hh = Math.floor(m / 60), k = hh % 24; txt(hr, `${k % 12 || 12}:${String(m % 60).padStart(2, '0')}`); txt(ap, k < 4 ? 'بعد نص الليل' : k < 12 ? 'الصبح' : k < 15 ? 'الظهر' : k < 18 ? 'العصر' : 'المسا'); const [w, e] = at(h); txt(pw, w.toFixed(1)); txt(soc, String(Math.round(e * 100))); const n = Math.round(e * 10); cells.forEach((c, i) => c.classList.toggle('on', 9 - i < n));
    }
    [[-9, -8, 8.2, 8.9], [9.0, 9.8, 15.4, 16.1], [16.2, 16.9, 18.6, 19.2], [19.3, 20.0, 90, 91]].forEach((w, i) => { const a = (i ? 1 : part(d, .02, .07)) * win(h, ...w); vis(tale[i], a); set(tale[i], 'transform', `translate3d(0,${((1 - out(i ? part(h, w[0], w[1]) : part(d, .02, .08))) * 26).toFixed(1)}px,0)`); });
  });
  // the sun can be moved by hand
  const to = h => { const r = sky.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * back(clamp(h, H0, H1)), behavior: 'instant' }); }; let held = false;
  orb.addEventListener('pointerdown', e => { held = true; orb.setPointerCapture(e.pointerId); e.preventDefault(); }); orb.addEventListener('pointermove', e => { if (!held) return; const r = dial.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / rx, y = (e.clientY - r.top - r.height / 2) / ry; let a = Math.atan2(-y, -x); if (a < 0) a += 6.28319; const h = 6 + a / 6.28319 * 24; if (Math.abs(h - hour(sc.p)) < 9) to(h); }); ['pointerup', 'pointercancel'].forEach(k => orb.addEventListener(k, () => held = false));
  orb.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); to(hour(sc.p) + k * .5); } });

  // the battery opens layer by layer
  const lay = $('#lay'), lid = $('#l-lid'), pcb = $('#l-pcb'), inn = $$('.in');
  scene(box, p => {
    const u = upright(), a = ease(part(p, .13, .38)), b = ease(part(p, .27, .44)), H = lay.offsetHeight; set(lid, 'transform', `translate3d(0,${mix(33.5, 0, a).toFixed(2)}%,0)`); set(pcb, 'transform', `translate3d(0,${mix(4, 0, b).toFixed(2)}%,0) scaleY(${mix(.80, 1, b).toFixed(3)})`); set(pcb, 'opacity', part(p, .27, .34).toFixed(3));
    const z = u ? 1.16 : 1.42, k = mix(mix(1, z, ease(part(p, .36, .48))), 1, ease(part(p, .78, .90))), f = mix(mix(.42, .60, ease(part(p, .30, .48))), u ? .47 : .345, ease(part(p, .58, .68))), c = mix(mix(mix(.62, .5, a), f, part(k, 1, z)), .5, ease(part(p, .78, .90))); set(lay, 'transform', `translate(-50%,-50%) translate3d(0,${((.5 - c) * H * k).toFixed(1)}px,0) scale(${k.toFixed(4)})`);
    [[-2, -1, .13, .18], [.38, .44, .54, .59], [.60, .66, .75, .80], [.82, .88, 8, 9]].forEach((w, i) => { const o = win(p, ...w); vis(inn[i], o); set(inn[i], 'transform', `translate3d(0,calc(${u ? '0%' : '-50%'} + ${((1 - out(part(p, w[0], w[1]))) * 34).toFixed(1)}px),0)`); });
  });
  warm([box]);
}
$('#box-wa').href = wa(TEL, 'مرحبا سوروتك، بدي اعرف سعات بطاريات الليثيوم وأسعارها.');
const head = () => { const on = e => { const r = e.getBoundingClientRect(); return r.top < 66 && r.bottom > 66; }, s = on(sky), b = on(box); hd.classList.toggle('dk', !s); hd.classList.toggle('solid', !s && !b); }; addEventListener('scroll', head, { passive: true }); head();

// what the house needs
// name, unit, running kW, start kW, kWh a day, share used after sunset, start quantity
const L = [['براد', 'شغال 24 ساعة', .15, .6, 1.2, 'h', 1], ['لمبات LED', 'كل 5 لمبات، 5 ساعات', .045, .045, .225, 1, 2], ['تلفزيون', '5 ساعات', .1, .1, .5, .8, 1], ['راوتر', '24 ساعة', .015, .015, .36, 'h', 1], ['مروحة', '8 ساعات', .06, .08, .48, .6, 1], ['لابتوب وشواحن', '5 ساعات', .08, .08, .4, .6, 1], ['مكيف إنفرتر 1 طن', '6 ساعات', .9, 1.2, 4.5, .5, 0], ['غسالة', 'غسلة بالنهار', 2, 2.2, .9, 0, 0], ['مضخة مي', 'نص ساعة بالنهار', .75, 2.2, .38, 0, 1]].map(([n, s, run, start, day, night, q]) => ({ n, s, run, start, day, night, q }));
const ul = $('#loads'), night = $('#c-night'), INV = [1.5, 3, 5, 6, 8, 10, 12, 15, 20, 30, 50, 80, 100];
L.forEach(a => { const li = document.createElement('li'); li.innerHTML = `<div><b>${a.n}</b><small>${a.s}</small></div><span class="qty"><button type="button" aria-label="أقل، ${a.n}">−</button><output>${a.q}</output><button type="button" aria-label="أكثر، ${a.n}">+</button></span>`; const [m, p] = $$('button', li); m.addEventListener('click', () => { a.q = Math.max(0, a.q - 1); draw(); }); p.addEventListener('click', () => { a.q = Math.min(20, a.q + 1); draw(); }); a.li = li; ul.append(li); });
const draw = () => {
  const h = +night.value, on = L.filter(a => a.q); L.forEach(a => { a.li.classList.toggle('on', a.q > 0); $('output', a.li).textContent = a.q; });
  $('#n-v').textContent = h; $('#n-v').nextSibling.textContent = h > 10 ? ' ساعة' : ' ساعات';
  const day = on.reduce((s, a) => s + a.day * a.q, 0), eve = on.reduce((s, a) => s + a.day * a.q * (a.night === 'h' ? h / 24 : a.night * Math.min(1, .5 + h / 20)), 0), run = on.reduce((s, a) => s + a.run * a.q, 0), kick = Math.max(0, ...on.map(a => a.start - a.run));
  const need = (run * .85 + kick) * 1.15, inv = on.length ? INV.find(x => x >= need) ?? Math.ceil(need / 10) * 10 : 0, bat = eve / .9 / .93, packs = on.length ? Math.max(1, Math.ceil(bat / 5.12 - .08)) : 0, kwh = packs * 5, pan = on.length ? Math.max(2, Math.ceil(day / (5 * .75) / .585)) : 0;
  $('#r-inv').textContent = inv; $('#r-bat').textContent = kwh; $('#r-pan').textContent = pan;
  const put = (el, n, max) => { el.replaceChildren(...Array.from({ length: Math.min(n, max) }, () => document.createElement('i'))); }; put($('#d-pan'), pan, 40); put($('#d-bat'), packs, 9);
  $('#r-wa').href = wa(TEL, !on.length ? 'مرحبا سوروتك، بدي اسأل عن منظومة طاقة شمسية.' : `مرحبا سوروتك، حسبت منظومتي على الموقع:\n${on.map(a => a.n === 'لمبات LED' ? `• لمبات LED: ${a.q * 5}` : `• ${a.n}${a.q > 1 ? ' × ' + a.q : ''}`).join('\n')}\nساعات الليل: ${h}\nالنتيجة التقريبية: إنفرتر ${inv} كيلو واط، بطارية ${kwh} كيلو واط ساعي، ${count(pan, 'لوح واحد', 'لوحين', 'ألواح', 'لوح')} 585 واط.\nقديش السعر مع التركيب؟`);
};
night.addEventListener('input', draw); draw(); ready();
