import { $, $$, latin, money, wa, send, count, memo, ready } from './kit.js';
import { scene, clamp, ease, out, calm, set, warm } from './scene.js';
const SHOP = '963990438379', cards = $$('.card[data-id]'), items = Object.fromEntries(cards.map(c => [c.dataset.id, { name: c.dataset.name, price: +c.dataset.price }]));
let list = Object.fromEntries(Object.entries(memo.get('abyat-list', {})).filter(([id, n]) => items[id] && n > 0 && n < 100));

// act one: every piece slides in with its own colour, its word drifts behind it, its price swings on its string
const hd = $('#hd'), show = $('#show'), W = $$('.w', show).map(e => ({ e, i: $('.in', e), pc: $('.pc', e) || $('.full', e), g: $('.giant', e), t: $('.tag', e), s: $('.say', e), d: $('.dim', e), hd: e.dataset.hd })), N = W.length, tape = $('#tape');
const T = (e, x, y = 0, z = 1, u = 'vw') => set(e, 'transform', `translate3d(${x.toFixed(3)}${u},${y.toFixed(3)}vh,0)${z === 1 ? '' : ` scale(${z.toFixed(4)})`}`);
let tall = false, now = -1; const shape = () => { tall = innerWidth <= 900 && innerHeight > innerWidth; W.forEach(w => w.g.setAttribute('preserveAspectRatio', tall ? 'none' : 'xMidYMid meet')); }; shape(); addEventListener('resize', shape);
if (calm) document.documentElement.classList.add('still'); else {
  scene(show, p => {
    const x = p * (N - .55), on = k => ease(clamp((x - k + .5) / .5));   // half of every step the piece stands still, half it changes
    W.forEach((w, k) => {
      const a = k ? on(k) : 1, b = k < N - 1 ? on(k + 1) : 0, see = a > 0 && b < 1; set(w.e, 'visibility', see ? 'visible' : 'hidden'); if (!see) return;
      const m = 1 - a, live = clamp(x - k + .5, 0, 1.5);
      if (tall) { T(w.e, 0, m * 100, 1); T(w.i, 0, -m * 100, 1); T(w.pc, 0, w.d ? 0 : m * 42 - b * 9, w.d ? 1.1 - .06 * live : 1 - .04 * b); T(w.g, 0, w.d ? 0 : m * 12 - b * 5); }
      else { T(w.e, -m * 100); T(w.i, m * 100); T(w.pc, w.d ? 0 : -m * 46 + b * 15, 0, w.d ? 1.1 - .06 * live : 1 - .04 * b); T(w.g, w.d ? 0 : m * 20 - b * 9); }
      set(w.s, 'opacity', (clamp((a - .55) / .45) * (1 - clamp(b / .4))).toFixed(3)); set(w.t, 'opacity', (1 - clamp(b / .4)).toFixed(3));
      if (w.d) { const l = clamp((a - .7) / .3); set(w.d, 'opacity', (.86 * (1 - out(l))).toFixed(3)); set(w.g, 'opacity', (1 - .12 * l).toFixed(3)); }
    });
    set(tape, 'transform', `translate3d(${((1 - clamp(x / (N - 1))) * 100).toFixed(3)}%,0,0)`);
    let k = 0; W.forEach((w, i) => { if (i && on(i) > (tall ? .9 : .5)) k = i; }); if (k !== now) { now = k; W.forEach((w, i) => w.t.classList.toggle('swing', i === k)); head(); }
  });
}
// the bar on top takes the ink that can be read on what is under it
const head = () => { const y = show.getBoundingClientRect().bottom > 98; hd.classList.toggle('solid', calm || !y); hd.classList.toggle('light', y && !calm && W[Math.max(0, now)].hd === 'light'); hd.classList.toggle('onp', y && !calm && !tall && now === N - 1); fl.classList.toggle('high', y && !calm); };
const fl = $('#float'); addEventListener('scroll', head, { passive: true }); head();
$$('.w.first .tag').forEach(t => t.classList.add('swing'));

// filter: the cards glide to their new places where the browser can do it
$$('.chips button').forEach(b => b.addEventListener('click', () => {
  const apply = () => { $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); cards.forEach(c => c.hidden = b.dataset.f !== 'all' && c.dataset.cat !== b.dataset.f); };
  document.startViewTransition && !calm && innerWidth > 700 ? document.startViewTransition(apply) : apply();
}));
cards.forEach(c => c.style.viewTransitionName = 'c-' + c.dataset.id);

// my list
const rows = $('#rows'), adds = $$('[data-add]');
const draw = bump => {
  const ids = Object.keys(list), n = ids.reduce((a, i) => a + list[i], 0), sum = ids.reduce((a, i) => a + list[i] * items[i].price, 0);
  adds.forEach(b => { const on = !!list[b.dataset.add]; b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'صارت بقائمتك' : 'أضف لقائمتي'; });
  rows.replaceChildren(...ids.map(i => { const li = document.createElement('li'); li.innerHTML = `<b></b><span class="qty"><button type="button" aria-label="أقل" data-q="-1">−</button><output>${list[i]}</output><button type="button" aria-label="أكثر" data-q="1">+</button></span><span class="num">${money(items[i].price * list[i])}</span>`; $('b', li).textContent = items[i].name; $$('button', li).forEach(b => b.addEventListener('click', () => { list[i] += +b.dataset.q; if (list[i] < 1) delete list[i]; draw(); })); return li; }));
  $('#paper').hidden = fl.hidden = !n; $('#back').hidden = !!n; $('#sum').textContent = money(sum); $('#f-n').textContent = n; $('#f-s').textContent = sum ? money(sum) : '';
  $('#list-note').textContent = n ? `اخترت ${count(n, 'قطعة وحدة', 'قطعتين', 'قطع', 'قطعة')}. ابعتها، والمعرض بيأكدلك التوفر والسعر.` : 'لسا ما اخترت شي. ارجع للقطع واضغط «أضف لقائمتي»، ومنجمعلك السعر هون.';
  $('#list-wa').href = wa(SHOP, `مرحبا، شفت هالقطع وبدي اسأل عنها:\n${ids.map(i => `• ${items[i].name}${list[i] > 1 ? ` × ${list[i]}` : ''}: ${money(items[i].price * list[i])}`).join('\n')}\nالمجموع: ${money(sum)} ليرة سورية جديدة\nموجودين؟`);
  memo.set('abyat-list', list); if (bump) { fl.classList.remove('bump'); void fl.offsetWidth; fl.classList.add('bump'); }
};
adds.forEach(b => b.addEventListener('click', () => { const i = b.dataset.add; list[i] ? delete list[i] : list[i] = 1; draw(true); }));
draw(); new IntersectionObserver(e => fl.classList.toggle('at-list', e[0].isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe($('#list'));
$('#ask-wa').href = wa(SHOP, 'مرحبا، بدي قطعة مثل هالصورة. موجود عندكن؟ وقديش سعرها؟');

// cloth: the sofa and the whole section change together
const cs = $('#cloth'), names = $$('.giant', $('#names'));
const sw = $('#sw'), pics = { royal: $('img', sw) }; let want = 'royal', shown = pics.royal;
const pic = k => pics[k] ||= Object.assign(new Image(), { decoding: 'async', alt: '', sizes: shown.sizes, srcset: `img/cloth-${k}-960.webp 960w, img/cloth-${k}-1600.webp 1600w`, src: `img/cloth-${k}-1600.webp` });
const dress = async k => { want = k; const i = pic(k); try { await i.decode(); } catch { } if (want !== k || shown === i) return; const old = shown; shown = i; sw.append(i); await i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 280, easing: 'ease-out' }).finished.catch(() => { }); if (shown === i) $$('img', sw).forEach(x => x !== i && x.remove()); $$('.cloth').forEach(c => pic(c.dataset.i)); };
const pickCloth = (b, k) => { dress(b.dataset.i); $$('.cloth').forEach(x => x.setAttribute('aria-pressed', x === b)); cs.style.setProperty('--c', b.dataset.c); cs.style.setProperty('--t', b.dataset.t); cs.classList.toggle('d', b.dataset.k === 'd'); names.forEach((g, i) => g.classList.toggle('on', i === k)); $('#cloth-n').textContent = b.dataset.n; $('#cloth-wa').href = wa(SHOP, `مرحبا، بدي طقم كنب بقماش ${b.dataset.n}. موجود عندكن؟ وقديش سعره؟`); };
$$('.cloth').forEach((b, k) => b.addEventListener('click', () => pickCloth(b, k))); pickCloth($('.cloth'), 0);

// room sizes: the plan follows the numbers
const F = [['r-w', 'عرض الغرفة', 420], ['r-l', 'طول الغرفة', 380], ['r-h', 'ارتفاع السقف', 290]], num = id => parseFloat(latin($('#' + id).value).replace(',', '.'));
const plan = () => {
  const v = (id, d) => { const n = num(id); return n >= 100 && n <= 2000 ? n : d; }, w = v('r-w', 420), l = v('r-l', 380), k = Math.min(430 / w, 320 / l), W_ = w * k, L = l * k, x = 90 + (430 - W_) / 2, y = 66 + (320 - L) / 2, bw = Math.min(180 * k, W_ * .7), bl = Math.min(205 * k, L * .7), bx = x + (W_ - bw) / 2, cw = Math.min(62 * k, W_ * .22), cl = Math.min(260 * k, L * .8);
  $('#plan').innerHTML = `<rect class="wl" x="${x}" y="${y}" width="${W_}" height="${L}"/><path class="dr" d="M${x} ${y + L - 90 * k}a${90 * k} ${90 * k} 0 0 1 ${90 * k} ${90 * k}"/><rect class="bd" x="${bx}" y="${y + 6}" width="${bw}" height="${bl}" rx="6"/><rect class="bd" x="${bx + bw * .07}" y="${y + 14}" width="${bw * .39}" height="${bl * .2}" rx="6"/><rect class="bd" x="${bx + bw * .54}" y="${y + 14}" width="${bw * .39}" height="${bl * .2}" rx="6"/><path class="bd" d="M${bx} ${y + 6 + bl * .36}h${bw}"/><rect class="cb" x="${x + W_ - cw - 5}" y="${y + (L - cl) / 2}" width="${cw}" height="${cl}"/><path class="ln" d="M${x} ${y - 26}h${W_}M${x} ${y - 37}v22M${x + W_} ${y - 37}v22M${x - 26} ${y}v${L}M${x - 37} ${y}h22M${x - 37} ${y + L}h22"/><text x="${x + W_ / 2}" y="${y - 40}">${Math.round(w)}</text><text transform="translate(${x - 42} ${y + L / 2}) rotate(-90)">${Math.round(l)}</text>`;
};
plan(); $$('#room input').forEach(i => i.addEventListener('input', plan));
$('#room').addEventListener('submit', e => {
  e.preventDefault(); const m = $('#room-msg'); m.classList.remove('ok');
  for (const [id, n] of F) { const v = num(id); if (!(v > 0)) { m.textContent = `اكتب ${n} بالسانتي، مثلا 380.`; $('#' + id).focus(); return; } if (v < 100 || v > 2000) { m.textContent = `${n} لازم يكون بين 100 و2000 سانتي.`; $('#' + id).focus(); return; } }
  send(wa(SHOP, `مرحبا، بدي غرفة نوم وهي قياسات غرفتي:\n${F.map(([id, n]) => `• ${n}: ${latin($('#' + id).value)} سم`).join('\n')}\nشو بيركب فيها من يلي عندكن؟`), m, 'جهزنا الرسالة.');
});
warm([show, cs]); ready();
