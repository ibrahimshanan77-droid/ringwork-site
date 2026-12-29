import { $, $$, latin, wa, send, seen, ready } from './kit.js';
import { scene, clamp, part, ease, out, mix, calm, set, warm } from './scene.js';
import { room, straight } from './room.js';
import { OBJ, FUR, RUG } from './stage.js';
const TEL = '963983712724', px = n => n.toFixed(2) + 'px';
$('#wa-k').href = wa(TEL, 'مرحبا، شفت المطبخ على الموقع وبدي مطبخ مثله بشقتي. شو بيلزمكن مني؟'); $('#wa-b').href = wa(TEL, 'مرحبا، شفت الحمام على الموقع وبدي حمام مثله بشقتي. شو بيلزمكن مني؟');

// ---- the film: a photo of a real bare hall, and the same hall taken to the end. The camera below was measured from the photo.
const F = 3848, PW = 3760, PH = 2508, EYE = 1.677, yaw = .022709, co = Math.cos(yaw), si = Math.sin(yaw), XR = 2.745, YB = 15.78, SF = -4.08, ZC = 3.02;
const lens = (X, Y, Z) => { const d = Y * co - X * si; return [.5 + F * (X * co + Y * si) / d / PW, (1074 + F * (EYE - Z) / d) / PH]; };
const film = $('#film'), view = $('#view'), cv = $('#cv'), c5 = $('#c5'), i5 = $('.inn', c5), c6 = $('#c6'), i6 = $('.inn', c6), line = $('#line'), split = $('#split'), lead = $('#lead'), hr = $('#h-r'), hl = $('#h-l'), foot = $('.foot', lead), nm = $$('.nm'), rep = $$('.rep'), seg = $$('#segs button'), tsh = $$('.tsh');
const vis = (e, on) => set(e, 'visibility', on ? 'visible' : 'hidden'), slide = (box, inn, x) => { set(box, 'transform', `translate3d(${x.toFixed(3)}%,0,0)`); set(inn, 'transform', `translate3d(${(-x).toFixed(3)}%,0,0)`); };
const hall = room(cv, ['h1'], { cam: () => lens, x0: k => k === 'p' ? .28 : 0, eye: [.5233, .4282] });
let w = 0, at = .5, floor = [], boards = [], strips = [], ceil = [], column;
const build = () => {                                       // where every slab, board and strip of wall lies on this screen
  const q = (...p) => p.map(a => hall.point(...a)), near = p => p.some(([x]) => x > -hall.w * .2) && p.some(([x]) => x < hall.w * 1.2); floor = []; boards = []; strips = [];
  for (let j = 13; j >= 3; j--) for (let i = -8; i <= 2; i++) { const x = 1.2 * i - .35, y = 1.2 * j - .42, X = Math.min(x + 1.2, XR), Y = Math.min(y + 1.2, YB), p = q([x, y, 0], [X, y, 0], [X, Y, 0], [x, Y, 0]); if (near(p)) floor.push({ p, d: (13 - j + (i + 8) * .3) / 13 }); }
  for (let j = 13; j >= 3; j--) for (let i = -3; i <= 2; i++) { const x = Math.max(SF, 2.4 * i + (j & 1) * 1.2), X = Math.min(XR, 2.4 * i + (j & 1) * 1.2 + 2.4), y = 1.2 * j, Y = Math.min(y + 1.2, YB); if (X - x > .05) boards.push({ p: q([x, y, ZC], [X, y, ZC], [X, Y, ZC], [x, Y, ZC]), d: (13 - j + (x - SF) * .12) / 10.9 }); }
  strips = [q([-9.6, YB, 0], [XR, YB, 0], [XR, YB, 3.3], [-9.6, YB, 3.3]), q([XR + .004, YB, 0], [XR, 4.6, 0], [XR, 4.6, 3.3], [XR + .004, YB, 3.3])];                 // the back wall and the wall with the big windows
  ceil = [[hall.spot(0, 0), hall.spot(1, 0), hall.spot(1, .0785), ...q([XR, YB, ZC], [SF, YB, ZC], [SF, YB, 2.8]), hall.spot(0, .3205)]];
  const x = -2.89, X = -2.51, y = 10.96, Y = 11.39; column = (a, b) => [q([x, y, a], [X, y, a], [X, Y, a], [X, Y, b], [X, y, b], [x, y, b])];
};
const paint = (n, t) => hall.sweep(n, strips, ease(t));
const WHEN = { holes: [.14, .38], pipe: [.28, .52], ducts: [.42, .66], small: [.58, .8], stack: [.72, 1], ladder: [0, .26], rug: [0, .26], cur: [.1, .4], sofal: [.2, .44], sofar: [.28, .52], din: [.36, .58], tab: [.44, .66], arm: [.54, .76], wall: [.64, .84], green: [.72, .94] };
const arrive = (sheet, map, t, gone = 0) => { for (const n in map) { const [a, b] = WHEN[n.split('.')[0]], k = part(t, a, b); if (k > 0) hall.piece(sheet, map[n], Math.min(1, k * 1.8) * (1 - gone), /^(holes|ladder|rug|cur)/.test(n) ? 0 : -(1 - out(k)) * .022); } };
const picture = p => {
  const R = hall.ready, a2 = R('obj') ? part(p, .135, .262) : 0, g2 = part(p, .322, .352), a3 = R('h3') ? part(p, .335, .46) : 0, a4 = R('h4') ? part(p, .508, .655) : 0, a5 = R('fur') && R('rugs') ? part(p, .735, .87) : 0, end = R('h5') ? part(p, .855, .885) : 0, wide = hall.key !== 'p';
  hall.begin(1 + .11 * ease(part(p, .085, .93)), wide ? 0 : mix(0, .09, ease(part(p, .1, .3))) - mix(0, .17, ease(part(p, .36, .66))) + mix(0, .08, ease(part(p, .72, .9))));
  if (end >= 1) return hall.draw('h5');
  if (a4 >= 1) { hall.draw('h4'); arrive('rugs', RUG[hall.key], a5); arrive('fur', FUR[hall.key], a5); hall.draw('h5', end); }
  else if (a3 >= 1) {
    hall.draw('h3'); if (a4 > 0) { hall.inside('h4', ceil, ease(part(a4, .34, .6))); paint('h4', part(a4, .3, .96)); hall.lay('h4', floor, part(a4, 0, .9), .16, -.03, true); const k = ease(part(a4, .5, .86)); if (k < 1) hall.inside('h3', column(3.02 * k, 3.02)); if (k > 0) hall.inside('h4', column(0, 3.02 * k)); }
  } else { hall.draw('h1'); if (a3 > 0) { paint('h3', part(a3, .12, 1)); hall.lay('h3', boards, part(a3, 0, .86), .2, .035); hall.inside('h1', column(0, 3.02)); } if (a2 > 0 && g2 < 1) arrive('obj', OBJ[hall.key], a2, g2); }
  // the lights stay off while people work, then somebody turns the switch
  const l = part(p, .668, .706), f = l <= 0 ? 0 : l < .2 ? .7 : l < .36 ? .15 : l < .5 ? .85 : l < .62 ? .5 : 1; hall.dark(.17 * part(p, .5, .56) * (1 - f));
};
const tall = matchMedia('(max-width:900px) and (orientation:portrait)');      // phones: the words stand under the picture, so they may stay
const K = [.1, .27, .46, .655, .87, .965];                  // when each stage is complete
const hero = () => { set(line, 'transform', `translate3d(${px(w * at)},0,0)`); slide(c5, i5, -(1 - at) * 100); slide(c6, i6, -(1 - at) * 100); };
const go = p => {
  w = view.clientWidth; if (hall.fit()) build(); film.classList.toggle('run', p > .06);
  // opening: the finished half slides away and leaves the bare hall
  const q = ease(part(p, .012, .085)); vis(lead, q < 1); set(foot, 'opacity', (1 - clamp(q * 2.2)).toFixed(3)); set(foot, 'visibility', q < .45 ? 'visible' : 'hidden'); [hr, hl, ...tsh].forEach(e => set(e, 'opacity', (1 - clamp(q * 1.6)).toFixed(3))); set(hr, 'transform', `translate3d(0,${px(-q * 60)},0)`); vis(hr, q < 1); vis(line, q < 1); split.disabled = q > .02; vis(c5, q < 1); vis(c6, q < 1); if (q < 1) { at = mix(+split.value / 100, -.004, q); hero(); }
  const on = p > .083 && hall.ready('h1'); vis(cv, on); if (on) picture(p);
  // words
  const st = tall.matches ? [[.085, .165], [.165, .335], [.335, .505], [.505, .715], [.715, 1.2]] : [[.085, .15], [.225, .325], [.41, .505], [.6, .69], [.79, 1.2]]; let k = -1; st.forEach(([s, e], i) => { const o = Math.min(part(p, s, s + .022), 1 - part(p, e - .012, e + .006)); if (p >= s) k = i; vis(nm[i], o > 0); vis(rep[i], o > 0); if (o > 0) { const u = out(part(p, s, s + .03)); set(nm[i], 'opacity', o.toFixed(3)); set(nm[i], 'transform', `translate3d(0,${px((1 - u) * 70)},0)`); set(rep[i], 'opacity', o.toFixed(3)); set(rep[i], 'transform', `translate3d(0,${px((1 - u) * 34)},0) scale(${mix(.94, 1, u).toFixed(3)})`); } });
  seg.forEach((s, i) => { s.firstChild.style.setProperty('--k', part(p, i ? K[i - 1] + .04 : .02, i === 4 ? .87 : K[i] + .04).toFixed(3)); i === k ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'); });
};
if (calm) { document.documentElement.classList.add('still'); w = view.clientWidth; hero(); split.addEventListener('input', () => { w = view.clientWidth; at = split.value / 100; hero(); }); }
else {
  const s = scene(film, go); hall.load(['h1'], () => s.redraw()); addEventListener('load', () => hall.load(['h1', 'obj', 'h3', 'h4', 'rugs', 'fur', 'h5'], () => s.redraw()));
  split.addEventListener('input', () => { clearInterval(sweep); s.redraw(); }); seg.forEach((b, i) => b.addEventListener('click', () => s.go([.12, .28, .47, .69, .9][i])));
  // on arrival the line crosses once, so everybody understands it can be pulled
  let t0 = 0; const run = t => { t0 ||= t; const k = Math.min(1, (t - t0) / 2600), v = k < .5 ? mix(88, 26, ease(k * 2)) : mix(26, 50, ease(k * 2 - 1)); if (sweep === -1) return; split.value = v; s.redraw(); if (k < 1) sweep = requestAnimationFrame(run); };
  var sweep = 0; split.value = 88; addEventListener('load', () => sweep = requestAnimationFrame(run)); split.addEventListener('pointerdown', () => { cancelAnimationFrame(sweep); sweep = -1; });
}
warm([film, $('#kitchen'), $('#bath'), $('#door')]);

// the jobs light up as they pass the middle of the screen
seen($$('.work li'), 'on', '-20% 0px -34% 0px');

if (!calm) {
  const words = (e, p) => { const k = [...e.children], a = part(p, 0, .1), b = part(p, .66, .8); set(k[0], 'opacity', (.25 + .75 * a).toFixed(3)); [k[1], k[2]].forEach(x => { set(x, 'opacity', b.toFixed(3)); set(x, 'visibility', b > 0 ? 'visible' : 'hidden'); set(x, 'transform', `translate3d(0,${px((1 - out(b)) * 26)},0)`); }); set(k[0], 'transform', `translate3d(0,${px((1 - out(b)) * (k[1].offsetHeight + k[2].offsetHeight + 28))},0)`); };
  // kitchen: a small arch grows until it is the whole room
  const arch = $('#k-arch'), kt = $('#kitchen .rt'), W = () => innerWidth, H = () => innerHeight;
  scene($('#kitchen'), p => { const t = ease(part(p, .06, .7)), tall = H() > W(), aw = mix(tall ? .46 : .2, 1.02, t), ah = mix(tall ? .34 : .5, 1.02, t), top = mix(tall ? .2 : .24, -.01, t), l = (1 - aw) / 2, r = mix(aw * W() / 2, 0, ease(clamp((t - .55) / .45))), z = mix(1.16, 1, t); set(arch, 'clipPath', `inset(${(top * 100).toFixed(2)}% ${(l * 100).toFixed(2)}% ${((1 - top - ah) * 100).toFixed(2)}% ${(l * 100).toFixed(2)}% round ${px(r)} ${px(r)} 0 0)`); set(arch, 'transform', `scale(${z.toFixed(4)})`); words(kt, p); });
  // bathroom: the stone goes up slab by slab, floor first, then the walls from the ground up. When the last one sits, the bathroom is furnished.
  const bt = $('#bath .rt'), bath = room($('#bcv'), ['bath-raw'], { cam: k => k === 'p' ? straight(-2.05, 1.35, 26 / 36 * 1840 / 1080, 1080 / 1840) : straight(-2.05, 1.35, 25 / 36, 2000 / 1125, -.01), eye: [.5, .5] }); let slabs = [], walls = [], top = [];
  const cut = () => {
    const q = (...p) => p.map(a => bath.point(...a)); slabs = []; walls = []; top = [];
    for (let j = 8; j >= -1; j--) for (let i = -2; i <= 2; i++) { const x = Math.max(-2.5, 1.2 * i - .6), X = Math.min(2.5, 1.2 * i + .6), y = .6 * j - .15, Y = Math.min(4.9, y + .6); if (X > x) slabs.push({ p: q([x, y, 0], [X, y, 0], [X, Y, 0], [x, Y, 0]), d: (8 - j + (i + 2) * .35) / 10.4 }); }
    const hs = 2.86 / 4; for (let r = 0; r < 4; r++) { const a = hs * r, b = a + hs; for (let i = 0; i < 5; i++) walls.push({ p: q([i - 2.5, 3.5, a], [i - 1.5, 3.5, a], [i - 1.5, 3.5, b], [i - 2.5, 3.5, b]), d: (r * 5 + i) / 27 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = 3.5 - 1.15 * i, Y = y - 1.15; walls.push({ p: q([2.5 * s, y, a], [2.5 * s, Y, a], [2.5 * s, Y, b], [2.5 * s, y, b]), d: (r * 5 + 4 + i * 1.6 + (s > 0 ? .8 : 0)) / 27 }); } }
    for (let i = 0; i < 5; i++) { const y = 3.5 - .95 * i, Y = y - .95; top.push({ p: q([-2.5, y, 2.86], [2.5, y, 2.86], [2.5, Y, 2.86], [-2.5, Y, 2.86]), d: i / 5 }); }
  };
  const bs = scene($('#bath'), p => { if (bath.fit()) cut(); const mid = bath.ready('bath-mid'), t = mid ? part(p, .04, .6) : 0, e = bath.ready('bath-done') ? ease(part(p, .6, .74)) : 0; if (bath.ready('bath-raw')) { bath.begin(1 + .05 * ease(part(p, 0, .8))); if (e < 1) { bath.draw(t >= 1 ? 'bath-mid' : 'bath-raw'); if (t > 0 && t < 1) { bath.lay('bath-mid', top, part(t, .74, 1), .5, .02); bath.lay('bath-mid', walls, part(t, .24, .94), .16, .035); bath.lay('bath-mid', slabs, part(t, 0, .42), .22, -.035, true); } } bath.draw('bath-done', e); } words(bt, p); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); bath.load(['bath-raw', 'bath-mid', 'bath-done'], () => bs.redraw()); bs.redraw(); } }, { rootMargin: '180% 0px' }).observe($('#bath'));
  // the door of the finished flat
  const R = $('#lf-r'), L = $('#lf-l'), dl = $('#door .in-l'), dt = $('#door .rt');
  scene($('#door'), p => { const t = ease(part(p, .1, .8)); set(R, 'transform', `rotateY(${(-t * 104).toFixed(2)}deg)`); set(L, 'transform', `rotateY(${(t * 104).toFixed(2)}deg)`); set(dl, 'transform', `scale(${mix(1.16, 1, t).toFixed(4)})`); set(dt, 'opacity', part(p, .3, .6).toFixed(3)); });
}
const hd = $('#hd'), dark_ = $$('#film,#kitchen,#bath,#door'), head = () => hd.classList.toggle('solid', !dark_.some(e => { const r = e.getBoundingClientRect(); return r.top < 60 && r.bottom > 100; })); addEventListener('scroll', head, { passive: true }); head();

// the flat
$('#flat').addEventListener('submit', e => {
  e.preventDefault(); const m = $('#flat-msg'); m.classList.remove('ok'); const place = $('#a-place').value.trim(), area = parseFloat(latin($('#a-area').value));
  if (place.length < 3) { m.textContent = 'اكتب موقع الشقة: المدينة والحي.'; return $('#a-place').focus(); }
  if (!(area >= 20 && area <= 3000)) { m.textContent = 'اكتب المساحة بالمتر، مثلا 120.'; return $('#a-area').focus(); }
  const v = n => $(`[name=${n}]:checked`).value, t = `مرحبا، عندي شقة وبدي أشطبها:\n• الموقع: ${place}\n• المساحة: ${area} متر\n• وضعها هلق: ${v('a-state')}\n• الاستلام: ${v('a-hand')}${$('#a-out').checked ? '\n• أنا برا البلد وبدي أتابع بالصور والفيديو' : ''}\nشو الخطوة الأولى؟`;
  send(wa(TEL, t), m, 'جهزنا الرسالة.');
});
ready();
