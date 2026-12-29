// One cherry for each guest, dropped into a copper bowl. The bowl is a picture; the cherries know its shape.
import { put, shadow } from './fruit.js';
const T = .66, S = Math.sin(T), C = Math.cos(T), BH = 1.42, RI = 2.35, TZ = .62 / C + .115, UNIT = 6.2, HEAD = .62; // how the picture was taken
export const copper = cv => {
  const cx = cv.getContext('2d'), B = []; let W = 0, D = 1, k = 1, cy = 0, id = 0, last = 0, acc = 0, live = false, want = 0, due = [];
  const size = () => { W = cv.offsetWidth; if (!W) return; D = Math.min(devicePixelRatio || 1, 2); const h = W * (.75 + HEAD); cv.width = Math.round(W * D); cv.height = Math.round(h * D); k = W / UNIT; cy = W * (HEAD + .375); draw(); };
  const X = b => W / 2 + b.x * k, Y = (y, z) => cy - ((z - TZ) * C + y * S) * k, floor = (x, y) => { const q = 1 - (x * x + y * y) / (RI * RI); return .115 + BH - BH * Math.sqrt(Math.max(0, q)); };
  const drop = i => { const r = .43 * (.92 + ((i * 37) % 10) / 62); B.push({ i, n: 'cbaed'[i % 5], r, x: (Math.random() - .5) * 1.5, y: (Math.random() - .5) * 1.2, z: 5.4 + Math.random() * .8, vx: 0, vy: 0, vz: -3, a: [-.05, -.1, .1, -.2, -.7][i % 5] + (Math.random() - .5) * 1.4, s: (Math.random() - .5) * 5, out: false }); };
  const step = h => {
    for (const b of B) { b.vz -= 27 * h; const f = Math.exp(-.5 * h); b.vx *= f; b.vy *= f; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.a += b.s * h; }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (a.out || b.out) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, m = (a.r + b.r) * .97, d2 = dx * dx + dy * dy + dz * dz; if (d2 > m * m || d2 < 1e-6) continue; const d = Math.sqrt(d2), f = (m - d) / d / 2, nx = dx / d, ny = dy / d, nz = dz / d; a.x -= dx * f; a.y -= dy * f; a.z -= dz * f; b.x += dx * f; b.y += dy * f; b.z += dz * f; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz; if (v < 0) { const J = -v * .6; a.vx -= nx * J; a.vy -= ny * J; a.vz -= nz * J; b.vx += nx * J; b.vy += ny * J; b.vz += nz * J; } }
    for (const b of B) { if (b.out) continue; const Q = RI - b.r, q = BH - b.r * .98, z = b.z - .115 - BH; if (z < .1) { const e = Math.sqrt((b.x * b.x + b.y * b.y) / (Q * Q) + z * z / (q * q)); if (e > 1) { let nx = -b.x / (Q * Q), ny = -b.y / (Q * Q), nz = -z / (q * q); const l = Math.hypot(nx, ny, nz) || 1, p = (e - 1) * (Math.abs(z) > .5 ? q : Q) * .8; nx /= l; ny /= l; nz /= l; b.x += nx * p; b.y += ny * p; b.z += nz * p; const vn = b.vx * nx + b.vy * ny + b.vz * nz; if (vn < 0) { b.vx -= 1.3 * vn * nx; b.vy -= 1.3 * vn * ny; b.vz -= 1.3 * vn * nz; b.vx *= .985; b.vy *= .985; b.s += (b.vx / b.r - b.s) * .12; b.s *= .992; } } } }
  };
  const draw = () => {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); const L = [...B].sort((a, b) => b.y - a.y || a.z - b.z);
    for (const b of L) { if (b.out) continue; const g = floor(b.x, b.y), up = Math.max(0, b.z - b.r - g), o = Math.max(0, .95 - up * .42), w = b.r * k * (2.9 + up * .7); shadow(cx, D, X(b) + b.r * k * (.22 + up * .15), Y(b.y, g) + b.r * k * .02, w, w * .74, o); }
    // what is in the bowl ends at the near edge of the rim, stems included
    const yc = Y(0, BH + .115); cx.save(); cx.setTransform(D, 0, 0, D, 0, 0); cx.beginPath(); cx.rect(0, 0, W, yc); cx.ellipse(W / 2, yc, RI * k, RI * S * k, 0, 0, Math.PI); cx.clip(); for (const b of L) if (!b.out) put(cx, D, b.n, X(b), Y(b.y, b.z), b.r * k * (b.small ?? 1), b.a); cx.restore();
    for (const b of L) if (b.out) put(cx, D, b.n, X(b), Y(b.y, b.z), b.r * k * (b.small ?? 1), b.a);
  };
  const tick = now => {
    id = 0; const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; acc += dt; while (due.length && due[0][0] <= now) drop(due.shift()[1]);
    while (acc > 1 / 120) { step(1 / 120); acc -= 1 / 120; } for (let i = B.length; i--;) if (B[i].out && (B[i].z > 9 || B[i].z < -7)) B.splice(i, 1); draw();
    if (due.length || B.some(b => b.out || Math.hypot(b.vx, b.vy, b.vz) > .16 || Math.abs(b.s) > .1)) go(); else { for (const b of B) b.vx = b.vy = b.vz = b.s = 0; }
  };
  const go = () => { if (!id && live) { last = performance.now(); id = requestAnimationFrame(tick); } };
  const sync = () => { const have = B.filter(b => !b.out).length + due.length; for (let i = have; i < want; i++) due.push([performance.now() + (i - have) * 130, i]); for (let i = have; i > want; i--) { if (due.length) { due.pop(); continue; } const b = [...B].reverse().find(b => !b.out); b.out = true; b.vz = 15; b.vx = (Math.random() < .5 ? -1 : 1) * 5; b.vy = -1; b.s = 9; } go(); };
  return { size, guests(n) { want = Math.min(n, 12); if (live) sync(); }, wake() { live = true; size(); sync(); }, still(n) { live = true; size(); for (let i = 0; i < Math.min(n, 12); i++) { drop(i); for (let j = 0; j < 90; j++) step(1 / 120); } for (let j = 0; j < 500; j++) step(1 / 120); draw(); } };
};
