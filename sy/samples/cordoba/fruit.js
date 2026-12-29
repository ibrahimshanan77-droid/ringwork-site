// Real cherries on one sheet of glass. They fall into the name and become its dots, fly out through the story, and end in the dish.
// Shake the name and more of them rain down, bounce off the letters and roll away. When nothing moves, nothing is computed.
import { SDF } from './word.js';
// every photo: width, height and the middle of the fruit, measured in radii of the fruit; f is the same cherry out of focus
const M = { a: [2.0935, 3.7671, 1.0478, 2.7442], af: [2.7077, 4.3846, 1.3555, 3.0519], b: [3.0716, 2.5455, 1.0055, 1.4637], bf: [3.6846, 3.1615, 1.3132, 1.7714], c: [2.1549, 2.4972, 1.0754, 1.4943], cf: [2.7692, 3.1154, 1.3831, 1.802], d: [4.6715, 2.04, 3.6032, 1.02], df: [5.2846, 2.6538, 3.9109, 1.3277], e: [2.1127, 4.5179, 1.0564, 3.4795], ef: [2.7308, 5.1308, 1.3641, 3.7872] };
const pic = {}, load = (k, u) => { const i = new Image(); i.src = u; return i.decode().then(() => { pic[k] = i; }).catch(() => { }); };
export const small = Promise.all([...'abcde'].map(n => load(n + 's', `img/ch-${n}-s.webp`)));
let big = null; export const large = () => big ||= Promise.all([...'abcde'].flatMap(n => [load(n + 'l', `img/ch-${n}-l.webp`), load(n + 'f', `img/ch-${n}-f.webp`)]));
/** one cherry: x, y and radius in page pixels, a turn, how much it is out of focus */
export const put = (cx, D, n, x, y, r, a = 0, blur = 0, o = 1) => {
  if (r < .4 || o <= 0) return; const im = r * D > 100 && pic[n + 'l'] || pic[n + 's'] || pic[n + 'l']; if (!im) return; const c = Math.cos(a) * D, s = Math.sin(a) * D; cx.setTransform(c, s, -s, c, x * D, y * D);
  if (blur > .01 && pic[n + 'f']) { const m = M[n + 'f']; cx.globalAlpha = o; cx.drawImage(pic[n + 'f'], -m[2] * r, -m[3] * r, m[0] * r, m[1] * r); }
  if (blur < .99) { const m = M[n]; cx.globalAlpha = o * (1 - blur); cx.drawImage(im, -m[2] * r, -m[3] * r, m[0] * r, m[1] * r); } cx.globalAlpha = 1;
};
const shade = document.createElement('canvas'); shade.width = shade.height = 96; { const g = shade.getContext('2d'), z = g.createRadialGradient(48, 48, 6, 48, 48, 47); z.addColorStop(0, 'rgba(42,0,9,.62)'); z.addColorStop(.45, 'rgba(42,0,9,.36)'); z.addColorStop(1, 'rgba(42,0,9,0)'); g.fillStyle = z; g.fillRect(0, 0, 96, 96); }
export const shadow = (cx, D, x, y, w, h, o) => { if (o <= 0) return; cx.setTransform(D, 0, 0, D, 0, 0); cx.globalAlpha = o; cx.drawImage(shade, x - w / 2, y - h / 2, w, h); cx.globalAlpha = 1; };

const { sw, sh, w: GW, h: GH } = SDF, raw = Uint8Array.from(atob(SDF.d), c => c.charCodeAt(0));
const at = (i, j) => (raw[Math.max(0, Math.min(sh - 1, j)) * sw + Math.max(0, Math.min(sw - 1, i))] - 128) / 100;
const depth = (u, v) => { const x = (u / GW + .5) * (sw - 1), y = (.5 - v / GH) * (sh - 1), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
// the five dots of the name, right to left: which photo, how it is turned
const R0 = .372, mid = (a, b) => (SDF.dots[a][0] + SDF.dots[b][0]) / 2, q = mid(0, 1), t = mid(3, 4);
export const DOTS = [{ n: 'c', x: q + .385, y: 1.56, a: -.05 }, { n: 'b', x: q - .385, y: 1.56, a: -.16 }, { n: 'd', x: SDF.dots[2][0], y: -1.17, a: -.92 }, { n: 'e', x: t + .385, y: 1.56, a: -.20 }, { n: 'a', x: t - .385, y: 1.56, a: .12 }];

/** cv: the canvas; opt.word() gives the middle of the name and the size of one letter unit; opt.nudge(v) lets the name feel a cherry land */
export const fruit = (cv, opt) => {
  const cx = cv.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a); let W = 0, H = 0, D = 1, wd = null, id = 0, last = 0, plan = null, B = [], clock = 0, open = false, hand = null, up = false;
  const dots = DOTS.map((d, i) => ({ ...d, i, X: 0, Y: 0, vx: 0, vy: 0, A: d.a, s: 0, st: 'wait', wait: 0, hits: 0 }));
  const home = d => ({ x: wd.x + d.x * wd.k, y: wd.y - d.y * wd.k, r: R0 * wd.k });
  const size = () => { const b = cv.parentNode.getBoundingClientRect(); W = b.width; H = b.height; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D); wd = opt.word(); draw(); };
  const rest = () => dots.forEach(d => { d.st = 'rest'; const h = home(d); d.X = h.x; d.Y = h.y; d.vx = d.vy = d.s = 0; d.A = d.a; });
  /** they come down one after the other and find their place over the letters */
  const begin = () => { up = true; dots.forEach((d, i) => { const h = home(d); d.st = 'fall'; d.wait = .15 + i * .14; d.X = h.x + rnd(-.5, .5) * h.r; d.Y = -h.r * 4; d.vx = 0; d.vy = 0; d.A = d.a + rnd(-2.6, 2.6); d.s = rnd(-3, 3); d.hits = 0; }); go(); };
  const shake = () => {
    if (!up || plan) return; clock = .001; open = false; opt.nudge(9); dots.forEach(d => { d.st = 'free'; d.vx = rnd(-420, 420); d.vy = -rnd(420, 900) * Math.min(1, H / 760); d.s = rnd(-9, 9); });
    const n = opt.many(), r = R0 * wd.k; B = Array.from({ length: n }, (_, i) => ({ n: 'abcde'[i % 5], X: rnd(Math.max(r, wd.x - wd.k * 5.6), Math.min(W - r, wd.x + wd.k * 5.6)), Y: -r * 2 - rnd(0, H * 1.5), vx: rnd(-60, 60), vy: rnd(0, 260), A: rnd(-3, 3), s: rnd(-4, 4), r: r * rnd(.86, 1.16) })); go();
  };
  const step = h => {
    const G = 2300, r0 = R0 * wd.k, k = wd.k;
    for (const d of dots) {
      if (d.st === 'fall') { if ((d.wait -= h) > 0) continue; const g = home(d); d.vy += G * h; d.X += ((g.x - d.X) * 60 - d.vx * 8) * h * h + d.vx * h; d.vx += ((g.x - d.X) * 60 - d.vx * 8) * h; d.Y += d.vy * h; d.A += d.s * h; if (d.Y > g.y) { d.Y = g.y; const v = d.vy; if (d.hits++ === 0 || v > 200) opt.nudge(d.i % 2 ? .8 : -.8); d.vy = -v * .40; if (v < 170 || d.hits > 4) { d.st = 'rest'; d.vx = 0; d.vy = d.vy * .5; } } }
      else if (d.st === 'rest') { const g = home(d); let fx = (g.x - d.X) * 170 - d.vx * 15, fy = (g.y - d.Y) * 170 - d.vy * 15; if (hand) { const dx = d.X - hand.x, dy = d.Y - hand.y, m = Math.hypot(dx, dy) || 1, z = g.r * 2.1; if (m < z) { fx += dx / m * (z - m) * 240; fy += dy / m * (z - m) * 240; } } d.vx += fx * h; d.vy += fy * h; d.X += d.vx * h; d.Y += d.vy * h; d.s += ((d.a - d.A) * 70 - d.s * 11) * h; d.A += d.s * h; }
    }
    const F = B.concat(dots.filter(d => d.st === 'free')); if (!F.length) return; const lo = wd.y + 2.3 * k;
    for (const b of F) { b.vy += G * h; b.X += b.vx * h; b.Y += b.vy * h; b.A += b.s * h; const r = b.r || r0;
      if (b.Y < lo) { const u = (b.X - wd.x) / k, v = (wd.y - b.Y) / k, m = r * .9 / k; if (Math.abs(u) < GW / 2 && Math.abs(v) < GH / 2) { const s = depth(u, v) + m; if (s > 0) { const e = .06, gx = depth(u + e, v) - depth(u - e, v), gy = depth(u, v + e) - depth(u, v - e), l = Math.hypot(gx, gy) || 1, nx = -gx / l, ny = gy / l; b.X += nx * s * k; b.Y += ny * s * k; hit(b, nx, ny, .34, .90, r); } } }
      if (!open) { const f = H - r * .96; if (b.Y > f) { b.Y = f; hit(b, 0, -1, .30, .93, r); } } if (b.X < r) { b.X = r; hit(b, 1, 0, .4, .95, r); } else if (b.X > W - r) { b.X = W - r; hit(b, -1, 0, .4, .95, r); } }
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j], m = ((a.r || r0) + (b.r || r0)) * .94, dx = b.X - a.X; if (dx > m || dx < -m) continue; const dy = b.Y - a.Y; if (dy > m || dy < -m) continue; const l = Math.hypot(dx, dy) || .01; if (l < m) { const f = (m - l) / l / 2, nx = dx / l, ny = dy / l; a.X -= dx * f; a.Y -= dy * f; b.X += dx * f; b.Y += dy * f; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const J = -v * .62; a.vx -= nx * J; a.vy -= ny * J; b.vx += nx * J; b.vy += ny * J; } } }
  };
  const hit = (b, nx, ny, e, fr, r) => { const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty; b.vx -= tx * vt * (1 - fr); b.vy -= ty * vt * (1 - fr); b.s += (vt / r - b.s) * .3; };
  const draw = () => {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); if (!wd) return;
    if (plan) { for (const c of plan) { if (c.lift < 1) shadow(cx, D, c.x + c.r * (.42 + c.lift * 2), c.y + c.r * (.55 + c.lift * 2.4), c.r * (3 + c.lift * 2), c.r * (3 + c.lift * 2), (1 - c.lift) * .9); } for (const c of plan) put(cx, D, c.n, c.x, c.y, c.r, c.a, c.b, c.o); return; }
    const r0 = R0 * wd.k; for (const b of B) shadow(cx, D, b.X + b.r * .42, b.Y + b.r * .55, b.r * 3, b.r * 3, .8); for (const d of dots) if (d.st !== 'wait' && !(d.st === 'fall' && d.wait > 0)) shadow(cx, D, d.X + r0 * .42, d.Y + r0 * .55, r0 * 3, r0 * 3, .9);
    for (const b of B) put(cx, D, b.n, b.X, b.Y, b.r, b.A); for (const d of dots) if (d.st !== 'wait' && !(d.st === 'fall' && d.wait > 0)) put(cx, D, d.n, d.X, d.Y, r0, d.A);
  };
  const quiet = () => !clock && !hand && dots.every(d => d.st === 'rest' && Math.abs(d.vx) + Math.abs(d.vy) < 3 && Math.abs(d.s) < .02);
  const tick = now => {
    id = 0; const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; if (plan || document.hidden) return;
    if (clock) { clock += dt; if (clock > 3.1) dots.forEach((d, i) => { if (d.st === 'free' && clock > 3.1 + i * .13) d.st = 'rest'; }); if (clock > 4) open = true; if (clock > 4 && B.every(b => b.Y > H + b.r * 4)) { B = []; clock = 0; } }
    const n = 4; for (let i = 0; i < n; i++) step(dt / n); draw(); if (quiet()) { rest(); draw(); } else go();
  };
  const go = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(tick); } };
  return {
    size, begin, shake, home, get up() { return up; }, still() { up = true; rest(); draw(); },
    /** the scroll takes over: a list of cherries with place, size and focus; null gives them back to the name */
    fly(list) { if (list) { if (!plan && up) { B = []; clock = 0; rest(); } plan = list; draw(); } else if (plan) { plan = null; rest(); draw(); } },
    hand(p) { if (plan || !up) return; const near = p && Math.abs(p.y - wd.y) < wd.k * 3.2; hand = near ? p : null; if (near) go(); }
  };
};
