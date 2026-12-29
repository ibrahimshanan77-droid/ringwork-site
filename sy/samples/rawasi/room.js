// one room, one camera, several pictures of it. Slabs, boards and strips of wall are cut out with the real camera of the picture, so each one lands exactly where it belongs.
import { clamp } from './scene.js';
export const tallScreen = matchMedia('(max-width:900px) and (orientation:portrait)');
export const room = (cv, names, { cam, x0 = () => 0, eye, pos = [.5, .58] }) => {
  const cx = cv.getContext('2d', { alpha: false }), I = {}, V = {}; let key = '', w = 0, h = 0, S = 1, ox = 0, oy = 0, iw = 1, ih = 1, C, u0 = 0, onload = () => { }, want = [];
  const get = n => { if (I[n]) return; const i = I[n] = new Image(); i.src = `img/${n}-${key}.webp`; i.decode().then(() => { if (I[n] === i) { V[n] = i; onload(); } }).catch(() => { }); };
  const point = (X, Y, Z) => { const [u, v] = C(X, Y, Z); return [ox + (u - u0) / (1 - u0) * iw * S, oy + v * ih * S]; }, spot = (u, v) => [ox + (u - u0) / (1 - u0) * iw * S, oy + v * ih * S];
  const api = {
    ready: n => !!V[n], point, spot,
    /** reads the size of the screen; true when something changed */
    fit() {
      const r = cv.getBoundingClientRect(), W = cv.clientWidth, H = cv.clientHeight, k = tallScreen.matches ? 'p' : W * Math.min(devicePixelRatio, 2) > 1500 ? 'l' : 'm'; if (!W) return false;
      if (k !== key) { key = k; for (const n in I) delete I[n]; for (const n in V) delete V[n]; w = 0; want.forEach(get); }
      const a = V[names[0]]; if (a) { iw = a.naturalWidth; ih = a.naturalHeight; } else if (!w) { iw = 1; ih = 1; }
      const s = Math.max(W / iw, H / ih), d = Math.min(devicePixelRatio || 1, a ? Math.max(1, 1 / s) : 1, 2.75), cw = Math.round(W * d), ch = Math.round(H * d); if (cw === w && ch === h && a === api.a) return false;
      w = cv.width = cw; h = cv.height = ch; api.a = a; S = Math.max(w / iw, h / ih); ox = (w - iw * S) * pos[0]; oy = (h - ih * S) * pos[1]; C = cam(key); u0 = x0(key); api.key = key; api.w = w; api.h = h; return true;
    },
    load(l, done) { want = l; onload = done || onload; if (key) want.forEach(get); },
    /** z: how far we have walked in; everything is drawn around the point the eye looks at */
    begin(z = 1, dx = 0) { const [ex, ey] = spot(...eye), l = ex * (1 - z) + ox * z, r = l + iw * S * z; dx = clamp(dx * w, Math.min(-l, w - r), -l); cx.setTransform(z, 0, 0, z, ex * (1 - z) + dx, ey * (1 - z)); },       // never past the edge of the picture
    draw(n, a = 1) { const i = V[n]; if (!i || a <= 0) return; cx.globalAlpha = a; cx.drawImage(i, ox, oy, iw * S, ih * S); cx.globalAlpha = 1; },
    /** shows a picture only inside the given shapes */
    inside(n, shapes, a = 1, dy = 0) { if (!V[n] || !shapes.length || a <= 0) return; cx.save(); if (dy) cx.translate(0, dy * h); cx.beginPath(); for (const p of shapes) { cx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) cx.lineTo(p[i][0], p[i][1]); cx.closePath(); } cx.clip(); cx.globalAlpha = a; cx.drawImage(V[n], ox, oy, iw * S, ih * S); cx.restore(); },
    /** the same, but its front is soft and travels over the wall from one side of the screen to the other */
    sweep(n, shapes, t, soft = .34) {
      if (!V[n] || !shapes.length || t <= 0) return; if (t >= 1) return api.inside(n, shapes); const o = api.o ||= document.createElement('canvas'), g = o.getContext('2d'); if (o.width !== w || o.height !== h) { o.width = w; o.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.save(); g.beginPath(); for (const p of shapes) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); } g.clip(); g.drawImage(V[n], ox, oy, iw * S, ih * S); g.restore();
      const b = (t * (1 + soft)) * w, a = b - soft * w, m = g.createLinearGradient(a, 0, b, h * .10); for (let i = 0; i <= 6; i++) { const k = i / 6; m.addColorStop(k, `rgba(0,0,0,${(1 - k * k * (3 - 2 * k)).toFixed(3)})`); } g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, w, h); cx.drawImage(o, 0, 0);
    },
    shade(p, a) { cx.save(); cx.globalAlpha = a; cx.fillStyle = '#0a0f10'; cx.beginPath(); p.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.fill(); cx.restore(); },
    piece(n, e, a, dy = 0) { const i = V[n]; if (!i || a <= 0) return; const [x, y] = spot(e.b[0], e.b[1]), [x1, y1] = spot(e.b[0] + e.b[2], e.b[1] + e.b[3]); cx.globalAlpha = a; cx.drawImage(i, ...e.s, x, y + dy * h, x1 - x, y1 - y); cx.globalAlpha = 1; },
    dark(a) { if (a <= 0) return; cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = a; cx.fillStyle = '#070b0b'; cx.fillRect(0, 0, w, h); cx.globalAlpha = 1; },
    /** list: [{p: shape, d: 0..1 when its turn comes}]. Finished ones are drawn together, the ones on the move one by one. */
    lay(n, list, t, wide, move, down) { if (t <= 0) return; const done = []; for (const e of list) { const k = clamp((t * (1 + wide) - e.d) / wide); if (k >= 1) done.push(e.p); else if (k > 0) { const q = 1 - (1 - k) ** 3; e.now = k; if (down) api.shade(e.p, .30 * q * (1 - k)); api.inside(n, [e.p], Math.min(1, k * 2.6), (1 - q) * move); } } api.inside(n, done); }
  }; return api;
};
/** the camera of a straight view: standing at (0,y0,z0), looking along Y */
export const straight = (y0, z0, f, aspect, sy = 0) => (X, Y, Z) => { const d = Y - y0; return [.5 + f * X / d, .5 - (f * (Z - z0) / d) * aspect + sy * aspect]; };
