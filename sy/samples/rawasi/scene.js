// scenes that follow the scroll: one number per scene, from 0 to 1. Only transforms and opacity change, and nothing runs while nothing moves.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const part = (p, a, b) => clamp((p - a) / (b - a));
export const ease = t => t * t * (3 - 2 * t);
export const out = t => 1 - (1 - t) ** 3;
export const mix = (a, b, t) => a + (b - a) * t;
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const finger = matchMedia('(pointer:coarse)').matches, S = [];
let id = 0, last = 0, tall = 0;
const wake = () => { id ||= requestAnimationFrame(frame); };
function frame(now) {
  id = 0; const dt = Math.min(.05, (now - last) / 1000) || .016, y = scrollY, H = innerHeight; last = now; let live = false;
  for (const s of S) {
    const near = y + H > s.top - H * (.5 + s.lead) && y < s.top + s.h + H * (.5 + s.tail); if (near !== s.near) { s.near = near; s.el.classList.toggle('near', near); }
    if (!near) continue;
    const g = clamp((y - s.top + s.lead * H) / (s.len + (s.lead + s.tail) * H)), k = calm || finger || s.p < 0 ? 1 : 1 - Math.exp(-dt * 10);
    if (Math.abs(g - s.p) > .00012) { s.p = k === 1 ? g : s.p + (g - s.p) * k; if (Math.abs(g - s.p) < .00012) s.p = g; else live = true; s.dirty = true; }
    if (s.dirty) { s.dirty = false; if (s.lead || s.tail) { const q = s.p * (s.len + (s.lead + s.tail) * H) - s.lead * H; s.draw(clamp(q / s.len), clamp(q / H + 1), clamp((s.len - q) / H + 1)); } else s.draw(s.p); }
  }
  if (live) wake();
}
const measure = () => { for (const s of S) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; s.len = Math.max(1, r.height - s.pin.offsetHeight); s.dirty = true; } wake(); };
/** el holds a pinned child (.stick); draw(p) is called with how far the reader is through it. With lead and tail (in screens) it also hears the way in and the way out: draw(p, in, left) */
export const scene = (el, draw, lead = 0, tail = 0) => { const s = { el, pin: el.querySelector('.stick'), draw, p: -1, near: null, dirty: true, lead, tail }; S.push(s); measure(); return { redraw() { s.dirty = true; wake(); }, get p() { return s.p; }, go(p) { scrollTo({ top: s.top + s.len * p, behavior: calm ? 'auto' : 'smooth' }); } }; };
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); new ResizeObserver(() => { const h = document.body.offsetHeight; if (h !== tall) { tall = h; measure(); } }).observe(document.body); document.fonts.ready.then(measure);
/** puts one style on one element, only when it changed */
const was = new WeakMap(); export const set = (e, k, v) => { let m = was.get(e); m || was.set(e, m = {}); if (m[k] !== v) { m[k] = v; e.style[k] = v; } };
/** pictures decode before they are needed, so the first frame of a scene is never late */
export const warm = list => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.querySelectorAll('img').forEach(i => { i.loading = 'eager'; i.decode?.().catch(() => { }); }); } }), { rootMargin: '150% 0px' }); list.forEach(e => io.observe(e)); };
