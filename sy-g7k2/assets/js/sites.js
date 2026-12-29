/* The websites in the gallery, in the order they stand on the stone: the first one is the first a visitor meets.

   To add a website: put its folder in samples/, its film in assets/films/ (how to film: README, "The gallery"), and write one line here.
   To take one away or to move it: remove or move its line. How many stand side by side, how many stops there are, the lamps and the labels follow by themselves.

   id      the name of its film: films/<id>-h.mp4 (every browser), <id>-a.mp4 (Apple), <id>-s.mp4 (weak lines), <id>.webp (its first picture), <id>-w.webp (its first screen on a laptop)
   open    the real website, inside samples/
   label   what stands under the phone: the trade, never the name, because these are our own ideas and not work for a client
   name    what stands at the top of the opened website
   field   what the call form is given when the visitor asks for one like it (only where the form has that trade)
   Two values in square brackets are [Arabic, English]; one value serves both. */
window.SITES = [
  { id: 'rawasi', open: 'rawasi/index.html', label: ['إكساء وديكور', 'Interiors'], name: ['الرواسي', 'Al Rawasi'] },
  { id: ['fay', 'fay-en'], open: ['fay/ar.html', 'fay/index.html'], label: ['عمارة وفلل', 'Architecture'], name: ['فيء', 'Fay'], field: ['عقارات', 'Real estate'] },
  { id: 'rhodes', open: 'rhodes/index.html', label: ['أبراج سكنية', 'Residential towers'], name: ['رودوس', 'Rhodes'], field: ['عقارات', 'Real estate'] },
  { id: 'sorotech', open: 'sorotech/index.html', label: ['طاقة شمسية', 'Solar energy'], name: ['سوروتك', 'Sorotech'] },
  { id: 'cordoba', open: 'cordoba/index.html', label: ['مطاعم', 'Restaurants'], name: ['قرطبة', 'Cordoba'] },
  { id: 'royal', open: 'royal/index.html', label: ['عيادات أسنان', 'Dental clinics'], name: ['رويال كلينك', 'Royal Clinic'] },
  { id: 'abyat', open: 'abyat/index.html', label: ['مفروشات', 'Furniture'], name: ['أبيات', 'Abyat'], field: ['أثاث', 'Furniture'] },
  { id: ['maison', 'maison-en'], open: ['maison/index.html?lang=ar', 'maison/index.html'], label: ['تجميل الأسنان', 'Cosmetic dentistry'], name: ['ميزون', 'Maison'] }
];
