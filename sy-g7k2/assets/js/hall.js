/* Ringwork Syria: the gallery of websites.
   Phones stand in one row on a long ledge of limestone, in the room of the tower, the ring and the chair. Each of them plays its website, filmed while it ran; a touch opens the real one.
   What stands here is written in sites.js and nowhere else. stage.js says where the visitor is, room.js draws the wall and the stone; this file finds the place of every phone, runs the films, and opens the websites.
   Sizes are in the room's own unit: a phone is .982 wide and 2.022 high, and s is how many pixels one unit takes on this screen. x runs along the wall; the first phone stands at 0, the next ones to its left in Arabic and to its right in English */
window.Hall = ({ root, R, A, calm, light, clamp, mix, ss, walk, like, back: awake }) => {
  const SITES = window.SITES || [], n = SITES.length, ar = root.lang === 'ar', one = v => Array.isArray(v) ? v[ar ? 0 : 1] : v, dir = ar ? -1 : 1, base = root.dataset.samples || '../samples';
  const sec = document.getElementById('hall'), shot = document.querySelector('[data-shot=hall]'); if (!n || !sec || !shot) return null;
  const pin = sec.querySelector('.pin'), words = pin.querySelector('.t'), row = shot.querySelector('.in'), hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const T = .104, BW = .982, BH = 2.0218, SINK = .03, TOP = BH - SINK, make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

  /* ---------- the phones ----------
     Everything of a phone that has to stay together is one element, moved as a whole: the metal (two small pictures of the 3D phone: in the dark, and with a light beside it), the film, and the word under it.
     Its place for the finger lies apart, above the scene, as an ordinary link */
  const PH = SITES.map((w, i) => {
    const id = one(w.id), e = make('div', 'ph', `<div class="body"><i class="fr f0"></i><i class="fr f1"></i><i class="fr f2"></i><div class="sc"><div class="lit"><img alt="" decoding="async"><video muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="none" tabindex="-1"></video></div><i class="gl"></i></div></div><b class="nm">${one(w.label)}</b>`), q = s => e.querySelector(s), v = q('video');
    v.muted = v.defaultMuted = true; v.playsInline = true; row.append(e); const a = make('a', 'hit'); a.href = `${base}/${one(w.open)}`; a.setAttribute('aria-label', `${ar ? 'افتح تصوّر موقع' : 'Open the website idea'}: ${one(w.label)}`); pin.append(a);
    return { i, w, id, e, v, a, img: q('img'), lum: q('.lit'), fr: [q('.f0'), q('.f1'), q('.f2')], gl: q('.gl'), nm: q('.nm'), on: 0, awake: false, film: 0, x: 0, seen: null, key: '' };
  });
  const glows = {}; for (const [k, s] of Object.entries(window.GLOW || {})) { const b = atob(s), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); glows[k] = o; }

  /* ---------- where everything stands ----------
     As many phones side by side as this screen shows well: four on a laptop, two on a phone. The next ones wait just outside the picture, so a stop is always a complete set. If the number does not come out even, the last stop shows the last ones again beside their neighbours */
  let W = 0, H = 0, VH = 0, s = 1, P = 1.3, per = 1, rows = 1, floor = 0, tall = false, eye = [1.18, 6.2], stops = [0], wide = 0;
  function layout(w, h, vh, kind, head) {
    W = w; H = h; VH = vh; tall = kind === 'tall'; const asp = W / VH, L = words.style, safe = parseFloat(getComputedStyle(root).getPropertyValue('--safe_')) || 0, type = (k, v) => L.setProperty(k, v.toFixed(2) + 'px'); L.cssText = ''; let label; const was = pin.style.display; pin.style.display = '';      /* a place far away is folded up, and has to be opened to be measured */
    if (tall) { eye = [1.30, 4.2]; per = Math.min(2, n); const m = 12, gap = VH < 700 ? 8 : 14, foot = VH * .034 + safe, one_ = clamp(W * .0655, 20, 40), two = clamp(Math.min(W * .086, VH * .046), 26, 50), small = clamp(W * .0425, 15.5, 21); label = clamp(W * .0425, 15.5, 22); s = (W * 2 / 3 - 2 * m) / 1.3427;
      /* the phones take the whole width; the words are written as large as the room under them allows, and only on a very low screen the phones give way */
      const need = () => head + gap + s * (TOP + .225) + label * 1.75 + words.offsetHeight + foot + VH * .02; L.top = 'auto'; type('--h', two); type('--l', small); words.classList.remove('line'); if (need() > VH) { words.classList.add('line'); type('--h', one_); } const over = need() - VH; if (over > 0) s = Math.max(60, s - over / (TOP + .225));
      const free = Math.max(0, VH - need()); floor = head + gap + Math.min(free * .34, 64) + TOP * s; L.top = floor + s * .225 + label * 1.75 + VH * .016 + Math.min(free * .30, 48) + 'px'; }
    else { eye = [1.18, 6.2]; words.classList.add('line'); type('--h', clamp(Math.min(W * .031, VH * .054), 22, 76)); type('--l', clamp(Math.min(W * .0132, VH * .0232), 14.5, 29)); label = clamp(VH * .0262, 15.5, 30); L.top = head + VH * .006 + 'px'; const from = head + VH * .006 + words.offsetHeight + VH * .024, foot = VH * .028 + safe;
      s = (VH - from - label * 1.6 - foot) / (TOP + .165); per = Math.min(n, asp >= 1.5 ? 4 : clamp(Math.floor((.95 * W / s - BW) / 1.2 + 1), 2, 4)); s = Math.min(s, .95 * W / ((per - 1) * 1.17 + BW)); const free = Math.max(0, VH - from - label * 1.6 - foot - (TOP + .165) * s); floor = from + free * .45 + TOP * s; }
    pin.style.display = was; wide = Math.round(BW * s); s = wide / BW; rows = Math.ceil(n / per); const next = (W / (2 * s) + BW / 2 + (tall ? .05 : .10)) / ((per + 1) / 2), pitch = Math.round(clamp(next, 1.03, tall ? 1.3 : 1.62) * s); P = pitch / s; floor = Math.round(floor);
    stops = Array.from({ length: rows }, (_, r) => { const c = Math.min(r * per, n - per) + (per - 1) / 2, x = dir * c * P, left = W / 2 - (per - 1) / 2 * pitch - wide / 2; return x + (left - Math.round(left)) / s; });      /* a phone at rest lies exactly on the dots of the screen */
    root.style.setProperty('--ph', wide + 'px'); root.style.setProperty('--pt', (TOP * s).toFixed(2) + 'px'); root.style.setProperty('--pu', s.toFixed(3) + 'px'); root.style.setProperty('--pn', label.toFixed(2) + 'px'); root.style.setProperty('--py', ((tall ? .203 : .119) * s + label * (tall ? .42 : .34)).toFixed(1) + 'px');
    for (const p of PH) { p.x = dir * p.i * P; p.key = ''; p.seen = null; } drawn = ''; return rows;
  }
  /* which phones belong to a stop */
  const first = r => Math.min(r * per, n - per), group = r => r < 0 || r >= rows ? [] : PH.slice(first(r), first(r) + per);

  /* ---------- the films ----------
     A film is fetched whole, a few at a time, the nearest first, and then plays from the visitor's own memory: it never stops half way, and never loads twice. Until it is there, the phone shows its first picture, and the film begins on that same picture.
     No browser may forbid it: a film without sound may start by itself. Where a phone saves its battery it may not; then the end of the visitor's next swipe starts it. If even that is refused, its best moments follow one another as pictures. There is never a button to press */
  const apple = /^Apple/.test(navigator.vendor || ''), line = []; let busy = 0, blocked = false, stills = false, live = false, here = 0;
  const film = (p, k) => `${A}/films/${p.id}-${k}.mp4`, poster = p => { if (p.img.src) return p.first; p.img.src = `${A}/films/${p.id}.webp`; return p.first = p.img.decode().then(() => p.img.classList.add('in'), () => { }); };
  const attach = (p, src) => { if (p.v.src === src) return; p.v.src = src; p.v.preload = 'auto'; p.v.load(); };
  const start = p => { if (!p.v.src || !p.v.paused || document.hidden || calm || stills) return; const q = p.v.play(); if (q) q.then(() => { blocked = false; }, e => { if (e && e.name === 'NotAllowedError') blocked = true; }); };
  const stop = p => { if (!p.v.paused) p.v.pause(); };
  async function bring(p) { const k = light() ? 's' : apple ? 'a' : 'h'; for (const q of k === 'h' ? ['h', 's'] : [k, 'h']) try { const r = await fetch(film(p, q)); if (!r.ok) throw 0; const b = await r.blob(); p.src = URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })); p.far = film(p, q); p.film = 2; return; } catch { } p.film = 0; p.lost = (p.lost || 0) + 1; }
  const run = () => { while (busy < (light() ? 1 : 2) && line.length) { const p = line.shift(); if (p.film) continue; p.film = 1; busy++; bring(p).then(() => { busy--; run(); }); } };
  const want = list => { if (navigator.connection?.saveData || calm) return; line.length = 0; for (const p of list) if (!p.film && !(p.lost > 2)) line.push(p); run(); };
  for (const p of PH) { const v = p.v; v.addEventListener('playing', () => { p.moves = true; e_(p); }); v.addEventListener('error', () => { if (p.src && v.src === p.src && p.far) { p.src = new URL(p.far, location.href).href; attach(p, p.src); if (p.plays) start(p); } }); }      /* a browser that will not play a film out of its memory gets it from its address */
  const e_ = p => { if (p.moves && !p.shown) { const f = () => { p.shown = true; p.e.classList.add('run'); }; p.v.requestVideoFrameCallback ? p.v.requestVideoFrameCallback(f) : setTimeout(f, 60); } };
  /* a touch that ends is a wish the browser accepts */
  const ask = () => { if (!live || !blocked && !PH.some(p => p.plays && p.v.src && p.v.paused)) return; for (const p of [...group(here), ...group(here + 1)]) if (p.v.src) { const q = p.v.play(); if (q) q.then(() => { blocked = false; if (!p.plays) stop(p); }, e => { if (e && e.name === 'NotAllowedError' && p.plays) { p.no = (p.no || 0) + 1; if (p.no > 1) pictures(); } }); } };
  for (const k of ['touchend', 'pointerup', 'keyup']) addEventListener(k, ask, { passive: true });
  const pictures = () => { if (stills) return; stills = true; for (const p of PH) { const b = make('div', 'st', '<i></i><i></i>'); b.style.setProperty('--k', `url("${new URL(`${A}/films/${p.id}-k.webp`, location.href)}")`); p.v.after(b); p.st = [...b.children]; p.at = -1; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) PH.forEach(stop); else if (live) for (const p of PH) if (p.plays) start(p); });
  /* the light of a screen, as its film goes: worked out beforehand, eight times a second, in three bands from its foot to its head */
  const glow = (p, o, at, k) => { const g = glows[p.id]; if (!g || k <= 0) { for (let i = 0; i < 9; i++) o[at + i] = 0; return; } const N = g.length / 9, t = (p.shown && !stills ? p.v.currentTime : 0) * 8, a = Math.floor(t) % N, b = (a + 1) % N, f = t - Math.floor(t); for (let i = 0; i < 9; i++) o[at + i] = (Math.pow(mix(g[a * 9 + i], g[b * 9 + i], f) / 255, 2.2)) * k; };

  /* ---------- one picture of the gallery ----------
     o: v which stop (0 is the first; between two of them the camera walks), come how far the visitor has come in from the chair, go how far he has left for the silk, dark a jump through the menu, lean the hand's small step to the side.
     The way in: the chair's lamp has gone out. A light climbs the edges of the phones, one after the other; the lamp of the room comes up behind them; then the screens wake. All of that lies under the hand and runs backwards too; only the waking has its own time */
  const ph = new Float32Array(32), g9 = new Float32Array(72); let drawn = '', tick = 0, last = 0, wakes = 0, rested = 0, still = 0, mask = null; const COPIES = 4;
  function show(o) {
    const { now, dt } = o, v = clamp(o.v, 0, rows - 1), r0 = Math.min(Math.floor(v + 1e-4), rows - 1), f = v - r0 < 1e-3 ? 0 : v - r0, r1 = Math.min(rows - 1, r0 + 1), t = walk(f), come = o.come, go = o.go, gone = 1 - (o.dark || 0), at = f > .5 ? r1 : r0;
    const x = mix(stops[r0], stops[r1], t) - .34 * (1 - ss(0, 1, come)) + .26 * ss(0, 1, go), rest = f === 0 && come >= 1 && go <= 0;
    const room = ss(.36, 1, come) * (1 - ss(.05, .42, go)) * gone, rim = ss(0, .10, come) * mix(1.45, 1, ss(.45, 1, come)) * (1 - ss(.10, .46, go)) * gone, screens = ss(.60, .94, come) * (1 - ss(0, .34, go)) * gone;
    if (at !== here || !live) { here = at; plan(); } live = true;
    /* the lamp of the stop he leaves goes down while the next one comes up */
    const k0 = mix(1, .10, ss(.05, .95, t)), k1 = r1 === r0 ? 0 : mix(.10, 1, ss(.05, .95, t)), reach = per * P / 2 + (tall ? .55 : .75), lamp = px => { const q = (r, k) => k * (1 - ss(reach - .5, reach + .9, Math.abs(px - stops[r]))); return Math.min(1, q(r0, k0) + (r1 === r0 ? 0 : q(r1, k1))); };
    const half = W / (2 * s), climbing = come < 1; rested = rest ? rested + dt : 0; wakes += dt; if (climbing !== mask) { mask = climbing; row.classList.toggle('climb', climbing); }
    const j0 = Math.round(x / P) - 4; ph.fill(0); let lit = '';
    for (const p of PH) {
      const d = p.x - x, seen = Math.abs(d) < half + BW * .62, near = Math.abs(d) < half + BW * 1.2, k = dir * p.i - j0; if (p.seen !== seen) { p.seen = seen; p.e.style.display = seen ? 'block' : 'none'; p.key = ''; if (!seen) { p.plays = false; stop(p); } }
      if (k >= 0 && k < 8) { const c = climbing ? ss(clamp((p.i - first(0)) * .085, 0, .4), clamp((p.i - first(0)) * .085, 0, .4) + .56, come) * 1.26 : 1.26, l = lamp(p.x), a = clamp(-(p.x - mix(stops[r0], stops[r1], t)) / 2.4, -1, 1), hov = p.h || 0, R_ = rim * l * (.60 + .40 * a + .25 * hov), L_ = rim * l * (.60 - .40 * a + .25 * hov); ph.set([1, L_ * (tall ? 1 : .8), R_ * (tall ? 1 : .8), c], k * 4);
        /* a screen wakes when its phone has come into the picture, one after the other */
        if (!p.awake && seen && screens > .9 && Math.abs(d) < half - BW * .2 && (calm || wakes > (tall ? .42 : .34))) { p.awake = true; wakes = 0; } if (p.awake) p.on = calm ? 1 : Math.min(1, p.on + dt / .75); const on = ss(0, 1, p.on) * screens; glow(p, g9, k * 9, on);
        if (seen) { const tx = W / 2 + d * s - wide / 2, key = `${tx.toFixed(2)},${floor}`; if (p.key !== key) { p.key = key; p.e.style.transform = `translate3d(${tx.toFixed(2)}px,${(floor - TOP * s).toFixed(2)}px,0)`; p.gl.style.transform = `translate3d(${(-d * 17 - (o.lean ? o.lean[0] * 60 : 0)).toFixed(1)}%,0,0)`; }
          put(p.fr[0], 'o0', ss(0, .16, come) * (1 - ss(.30, .5, go)) * gone); put(p.fr[1], 'o1', R_); put(p.fr[2], 'o2', L_); if (climbing) { const c_ = c.toFixed(3); if (p.c_ !== c_) p.e.style.setProperty('--c', p.c_ = c_); } put(p.lum, 'o3', on); put(p.gl, 'o5', room * l); put(p.nm, 'o4', room * (.25 + .75 * l) * ss(.2, 1, p.on)); }
        lit += on > 0 ? on.toFixed(2) : '-'; } else if (seen) p.e.style.display = 'none', p.seen = false;
      /* a film starts when the hand has come to rest beside it, and goes on until its phone is out of the picture */
      if (near && p.film === 2 && (seen || rest)) attach(p, p.src); const plays = seen && p.on > .02 && screens > .02; if (plays && !p.plays && (rested > .10 + .16 * (p.i - first(here)) || calm)) p.plays = true; else if (!plays && p.plays) { p.plays = false; stop(p); } if (p.plays && p.v.src && p.v.paused && !blocked && now - (p.tried || -9) > .8) { p.tried = now; start(p); }
      if (stills && p.st && seen && p.on > .5) { const q = Math.floor((now + p.i * .8) / 2.6) % 6; if (q !== p.at) { p.at = q; const [m, w] = p.st; if (p.top = !p.top) { m.style.backgroundPositionX = q * 20 + '%'; m.style.opacity = 1; } else { w.style.backgroundPositionX = q * 20 + '%'; m.style.opacity = 0; } } }
    }
    hits(rest && rested > .12);
    /* the wall and the stone: drawn again when something moves, and about twelve times a second while the films throw their light on the stone */
    if (!R || !R.halls) { back(room); return false; } if (still_) put(still_, 'o', 0); const lean = o.lean || [0, 0], key = [x, room, rim, k0, k1, lean[0], lean[1], W, H, s, R.canvas.width].map(q => Math.round(q * 4000)).join() + lit, plays = PH.some(p => p.plays && p.shown) && !stills; if (key !== drawn) still = 0; else if (R.dirty) still = 0; else if (plays && now - tick > .083) { } else if (++still > COPIES) return true;
    const lampK = tall ? .92 : .77; drawn = key; tick = now; R.hall({ X0: x - half, Z1: floor / s, w: W / s, h: H / s, eye: [x + lean[0], eye[0] + lean[1], eye[1], P], pool: [stops[r0], k0 * lampK, stops[r1], r1 === r0 ? 0 : k1 * lampK], beam: tall ? [1.0, -.05] : [Math.max(1, per * P / 3.65), -1.0], key: x, first: j0, ph, g: g9, room, rim: Math.min(1, rim), fall: tall ? [-.22, -1.02] : [-.12, -1.10], shine: tall ? [.105, .11] : [.125, .19] }); return true;
  }
  const put = (e, k, o) => { o = Math.round(clamp(o) * 250) / 250; if (e.o_ !== o) { e.style.opacity = e.o_ = o; } };
  /* without the chip that draws the room: the same ledge as a still picture, and the phones stand on it as before */
  let still_ = null; const back = o => { if (!still_) { still_ = make('div', 'back'); row.prepend(still_); } const k = [tall ? 'p' : 'l', W, s, floor].join(), u = tall ? [3.9, 3.8, 6] : [9, 3.2, 4.4], c = still_.style; if (still_.k_ !== k) { still_.k_ = k; c.backgroundImage = `url("${new URL(`${A}/room/ledge-${tall ? 'p' : 'l'}.webp`, location.href)}")`; c.left = W / 2 - u[0] * s + 'px'; c.width = 2 * u[0] * s + 'px'; c.top = floor - u[1] * s + 'px'; c.height = u[2] * s + 'px'; } put(still_, 'o', o); };
  /* the links lie on the phones only while everything stands still, so a finger that scrolls never opens anything */
  let open_ = null; const hits = on => { const k = on ? here : -1; if (k === open_) return; open_ = k; const g = on ? group(here) : []; for (const p of PH) { const y = g.includes(p); p.a.classList.toggle('on', y); p.a.tabIndex = y ? 0 : -1; if (y) p.a.style.transform = `translate3d(${(W / 2 + (p.x - stops[here]) * s - wide / 2).toFixed(1)}px,${(floor - TOP * s).toFixed(1)}px,0)`; } };
  /* what has to be here next: this stop, then the one after it, then the one before. A film two stops away gives its place in the phone's memory back */
  const plan = () => { const g = [...group(here), ...group(here + 1), ...group(here - 1)]; g.forEach(poster); want(g); if (tall) for (const p of PH) if (p.v.src && !g.includes(p)) { p.plays = false; p.moves = p.shown = false; p.e.classList.remove('run'); p.v.removeAttribute('src'); p.v.load(); } };
  /* the visitor has left: everything stops, and nothing is lost */
  const leave = () => { if (!live) return; live = false; for (const p of PH) { p.plays = false; stop(p); if (p.seen) { p.seen = null; p.e.style.display = 'none'; } } hits(false); drawn = ''; };
  /* ---------- the real website ----------
     The screen of the phone grows until it is the visitor's own: on a phone its film goes on while it grows, on a laptop the website's own first screen opens behind it. The real website is then loaded behind the picture and takes its place when it stands. Nothing white, nothing black, nothing jumps.
     Closing (the button, Escape, or the back button of an Android phone) goes the same way back, into the same phone. The show itself has not moved: it stood still the whole time */
  const SAY = ar ? { by: 'تصوّر من رينغ وورك', like: 'اطلب مثله', brief: 'اطلب مثله', shut: 'إغلاق', demo: 'هاد تصوّر للتجربة. الاتصال والمراسلة مو مفعّلين هون.' } : { by: 'A Ringwork concept', like: 'Ask for one like it', brief: 'I want one', shut: 'Close', demo: 'This is a concept to try out. Calls and messages are switched off here.' };
  const box = make('dialog', 'visit', `<div class="win"><div class="bar"><div class="whose"><b></b><span>${SAY.by}</span></div><button type="button" class="like"><i>${SAY.like}</i><i>${SAY.brief}</i></button><button type="button" class="shut">${SAY.shut}<svg viewBox="0 0 20 20" width="16" height="16" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></div><div class="pane"><img class="desk" alt=""><div class="reel"><img alt=""><video muted loop playsinline webkit-playsinline disablepictureinpicture tabindex="-1"></video></div><i class="wait"></i><p class="note" role="status"></p></div></div>`), $b = s => box.querySelector(s); document.body.append(box); $b('video').muted = true;
  let at_ = null, frame = null, pushed = false, after = null, moving = false; const EASE = 'cubic-bezier(.62,.02,.14,1)', desk = p => `${A}/films/${p.id}-w.webp`;
  const spot = p => { const k = .045 * s; return { x: W / 2 + (p.x - stops[here]) * s - wide / 2 + k, y: floor - TOP * s + k, w: .892 * s, h: Math.min(1.9318 * s, TOP * s - k), r: .107 * s }; };
  const grow = (p, out) => { const q = spot(p), w = innerWidth, h = innerHeight, bar = $b('.bar').offsetHeight, reel = $b('.reel'), ms = calm ? 1 : out ? 460 : 620, o = { duration: ms, easing: EASE, fill: 'both', direction: out ? 'reverse' : 'normal' }, small = `inset(${q.y}px ${w - q.x - q.w}px ${h - q.y - q.h}px ${q.x}px round ${q.r}px)`, a = [$b('.win').animate([{ clipPath: small }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], o)];
    if (tall) { reel.style.width = w + 'px'; reel.style.height = w * 1170 / 540 + 'px'; a.push(reel.animate([{ transform: `translate(${q.x}px,${q.y - bar}px) scale(${q.w / w})` }, { transform: 'none' }], o)); }
    else { reel.style.width = q.w + 'px'; reel.style.height = q.w * 1170 / 540 + 'px'; a.push(reel.animate([{ transform: `translate(${q.x}px,${q.y - bar}px)`, opacity: 1 }, { opacity: 0, offset: .52 }, { transform: `translate(${q.x - q.w * .06}px,${q.y - bar - q.h * .06}px) scale(1.12)`, opacity: 0 }], o), $b('.desk').animate([{ transform: 'scale(1.07)' }, { transform: 'none' }], o)); }
    a.push($b('.bar').animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], o)); return Promise.all(a.map(x => x.finished)).then(() => a, () => a); };
  let anims = [];
  async function visit(p) {
    if (box.open || moving) return; moving = true; at_ = p; PH.forEach(stop); $b('b').textContent = one(p.w.name); box.setAttribute('aria-label', one(p.w.name)); $b('.desk').src = tall ? '' : desk(p); if (tall) $b('.desk').removeAttribute('src'); $b('.reel img').src = p.img.currentSrc || p.img.src; $b('.note').textContent = ''; box.classList.remove('stood', 'slow');
    const v = $b('video'); v.style.opacity = 0; if (p.shown && p.v.src) { v.src = p.v.src; const t = p.v.currentTime, go = () => { v.style.opacity = 1; }; v.addEventListener('seeked', go, { once: true }); v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true });
      const c = $b('canvas') || make('canvas', ''); c.width = 540; c.height = 1170; try { c.getContext('2d').drawImage(p.v, 0, 0, 540, 1170); $b('.reel img').after(c); } catch { c.remove(); } v.load(); const q = v.play(); if (q) q.catch(() => { }); } else $b('canvas')?.remove();
    root.classList.add('trying'); try { history.pushState({ visit: p.id }, ''); pushed = true; } catch { pushed = false; } box.showModal(); $b('.shut').focus({ preventScroll: true }); anims = await grow(p, false); moving = false; if (at_ !== p) return;
    /* the real one, behind the picture */
    const f = frame = make('iframe', ''), t0 = performance.now(), slow = setTimeout(() => box.classList.add('slow'), 700); f.title = one(p.w.name); f.allow = 'autoplay; fullscreen'; f.onload = () => { if (frame !== f) return; try { quiet(f.contentDocument); } catch { } setTimeout(() => { if (frame !== f) return; clearTimeout(slow); box.classList.add('stood'); setTimeout(() => { if (frame === f) $b('video').pause(); }, 700); }, Math.max(240, 420 - (performance.now() - t0))); }; f.src = p.a.href; $b('.reel').before(f); $b('.reel').after(f);
  }
  /* these are ideas for businesses that did not ask for them: inside the gallery nobody can ring them up by mistake */
  const quiet = d => { if (!d || d.quiet_) return; d.quiet_ = true; d.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || !/^(tel:|sms:|mailto:|whatsapp:|https?:\/\/(wa\.me|(api\.|web\.)?whatsapp\.com|(www\.)?(facebook|instagram|google)\.[a-z.]+|maps\.|m\.me))/i.test(a.href)) return; e.preventDefault(); e.stopPropagation(); const n = $b('.note'); n.textContent = SAY.demo; n.classList.remove('up'); void n.offsetWidth; n.classList.add('up'); }, true); };
  async function shut() {
    if (!box.open || moving) return; moving = true; const p = at_, v = $b('video'); at_ = null; const f = frame; frame = null; if (p.shown && v.src) { v.play()?.catch?.(() => { }); } box.classList.remove('stood', 'slow'); if (f) { await new Promise(r => setTimeout(r, calm ? 0 : 260)); f.onload = null; f.src = 'about:blank'; f.remove(); }
    const then = after; after = null; if (then && !calm) { await box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'both' }).finished.catch(() => { }); } else { for (const a of anims) a.cancel(); anims = await grow(p, true); }
    if (p.shown && v.src) try { p.v.currentTime = v.currentTime; } catch { } root.classList.remove('trying'); box.close(); for (const a of [...anims, ...box.getAnimations({ subtree: false })]) a.cancel(); anims = []; v.pause(); v.removeAttribute('src'); v.load(); moving = false; drawn = ''; awake?.(); for (const q of PH) if (q.plays) start(q); if (then) then(); else p.a.focus({ preventScroll: true });
  }
  const bye = then => { if (!box.open || moving) return; after = then || null; shut(); if (pushed) { pushed = false; try { if (history.state && history.state.visit) history.back(); } catch { } } };
  addEventListener('popstate', () => { if (box.open) { pushed = false; if (moving) { const i = setInterval(() => { if (!moving) { clearInterval(i); shut(); } }, 60); } else shut(); } });
  box.addEventListener('cancel', e => { e.preventDefault(); bye(); }); $b('.shut').onclick = () => bye(); $b('.like').onclick = () => { const w = at_ && at_.w; bye(() => like?.({ label: one(w.label), field: w.field && one(w.field) })); };
  for (const p of PH) { p.a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); if (open_ >= 0) visit(p); }); if (hover) p.a.addEventListener('pointerenter', () => { if (!tall && !p.desk) { p.desk = new Image(); p.desk.src = desk(p); } }); }

  /* the light follows the mouse */
  if (hover && !calm) for (const p of PH) { p.a.addEventListener('pointerenter', () => { p.h = 1; drawn = ''; p.e.classList.add('near'); }); p.a.addEventListener('pointerleave', () => { p.h = 0; drawn = ''; p.e.classList.remove('near'); }); }

  return { n, PH, layout, show, leave, group, visit, bye, get visiting() { return box.open; }, sec, shot, get rows() { return rows; }, get per() { return per; }, get here() { return here; }, get geo() { return { W, H, s, P, per, rows, floor, wide, stops, tall }; }, first,
    /* getting it: the stone and its light, the first pictures, then the first films */
    ledge: () => Promise.all([R && !R.off ? R.ledge().catch(() => { }) : 0, ...group(here).map(poster)]), films: () => { want(group(here)); return Promise.race([new Promise(y => { const i = setInterval(() => { if (group(here).every(p => p.film === 2 || p.lost > 2) || !line.length && !busy) { clearInterval(i); y(); } }, 120); }), new Promise(y => setTimeout(y, 9000))]); },
    pause: () => PH.forEach(stop), resume: () => { for (const p of PH) if (p.plays) start(p); }, get state() { return { blocked, stills, live, here, films: PH.map(p => [p.id, p.film, p.plays, p.shown, +p.v.currentTime.toFixed(2)]) }; }, pictures, again: () => { drawn = ''; } };
};
