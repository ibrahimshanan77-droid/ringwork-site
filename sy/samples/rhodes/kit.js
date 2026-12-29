// small helpers shared by the six pages
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const latin = s => String(s).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776);
export const money = n => Math.round(n).toLocaleString('en-US');
export const wa = (num, text) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
/** opens WhatsApp with the message ready, and leaves a plain link behind in case the browser held it back */
export const send = (url, m, note) => { const a = () => Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener' }); a().click(); m.classList.add('ok'); m.textContent = note + ' '; m.append(Object.assign(a(), { textContent: 'إذا ما فتح واتساب، اضغط هون.' })); };
/** counts in Arabic: one, two, 3 to 10, more */
export const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
/** the time in Damascus, whatever the clock of the device says */
export const damascus = (d = new Date()) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Damascus', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), y: +p.year, m: +p.month, d: +p.day, min: +p.hour * 60 + +p.minute }; };
export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
/** 13:30 -> 1:30 الظهر */
export const clock = min => { min %= 1440; const h = Math.floor(min / 60), m = String(min % 60).padStart(2, '0'), n = h < 12 ? (h < 4 ? 'بعد نص الليل' : 'الصبح') : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : 'المسا'; return h === 0 && min % 60 === 0 ? 'نص الليل' : `\u2066${h % 12 || 12}${m === '00' ? '' : ':' + m}\u2069 ${n}`; };
/** hours[day] = [open, close] in minutes, close may pass midnight */
export const openNow = hours => { const t = damascus(), y = hours[(t.day + 6) % 7], h = hours[t.day]; if (y && y[1] > 1440 && t.min < y[1] - 1440) return { open: true, till: y[1] }; if (h && t.min >= h[0] && t.min < h[1]) return { open: true, till: h[1] }; if (h && t.min < h[0]) return { open: false, at: h[0], day: 'اليوم' }; for (let i = 1; i < 8; i++) { const n = hours[(t.day + i) % 7]; if (n) return { open: false, at: n[0], day: i === 1 ? 'بكرا' : DAYS[(t.day + i) % 7] }; } return { open: false }; };
/** marks blocks when they come into view, once */
export const seen = (list, cls = 'on', margin = '0px 0px -18% 0px') => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); } }), { rootMargin: margin }); list.forEach(e => io.observe(e)); };
export const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } a.remove(); return ok; } };
/** a browser may keep a small note between visits; never needed for the page to work */
export const memo = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
/** street names that would be cut by the edge of the map, or hidden under the pin, step aside */
export const labels = () => $$('.map').forEach(m => { const fit = () => { const b = m.getBoundingClientRect(), c = [...m.querySelectorAll('.pin')].map(p => p.getBoundingClientRect()), i = m.parentNode.querySelector('.info')?.getBoundingClientRect(); m.querySelectorAll('.lb').forEach(l => { const r = l.getBoundingClientRect(), hit = o => o && o.width && r.left < o.right + 2 && r.right > o.left - 2 && r.top < o.bottom && r.bottom > o.top; l.classList.toggle('off', r.left < b.left + 4 || r.right > b.right - 4 || r.top < b.top + 2 || r.bottom > b.bottom - 2 || c.some(hit) || hit(i)); }); }; new ResizeObserver(fit).observe(m); });
export const ready = () => { document.fonts.ready.then(labels); window.__go = f => scrollTo({ top: f * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }); document.fonts.ready.then(() => window.__ready = true); };
