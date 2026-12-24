/* תפילה חרוטה – לוגיקת האתר: טעינת מוצרים מהגיליון, עגלה, הזמנה */
(function () {
  const C = window.SITE_CONFIG;
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ils = (n) => '₪' + Number(n || 0).toLocaleString('he-IL');
  const qs = (k) => new URLSearchParams(location.search).get(k);
  const yes = (v) => /^(כן|yes|true|1|v|✓)$/i.test(String(v || '').trim());

  const WA_ICON = '<svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" fill="#fff"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  const CART_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>';
  // תמונת ברירת מחדל כשעוד אין תמונה למוצר
  const placeholder = (label) => '<svg viewBox="0 0 200 200" width="60%" role="img" aria-label="' + esc(label || 'סידור') + '"><rect x="50" y="30" width="100" height="140" rx="6" fill="#1E3A5F"/><rect x="58" y="38" width="84" height="124" rx="3" fill="none" stroke="#B08D4A" stroke-width="2"/><text x="100" y="92" text-anchor="middle" font-family="Frank Ruhl Libre,serif" font-size="22" fill="#D9BE86">סידור</text><path d="M100 108c-6-8-18-4-14 5 3 6 14 13 14 13s11-7 14-13c4-9-8-13-14-5z" fill="#D9BE86"/></svg>';
  const wa = (text) => 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');

  /* ---------- מבנה משותף: כותרת, תחתית, וואטסאפ ---------- */
  function chrome() {
    const page = document.body.dataset.page;
    const nav = (C.groups || []).map((g) => ['category.html?g=' + g.slug, g.name, 'g-' + g.slug]).concat([['gallery.html', 'גלריה', 'gallery'], ['articles/', 'מאמרים', 'articles'], ['about.html', 'אודות', 'about'], ['contact', 'צור קשר', 'contact']]);
    const links = nav.map(([h, t, k]) => {
      const href = k === 'contact' ? wa('היי, הגעתי מהאתר תפילה חרוטה') : h;
      const ext = k === 'contact' ? ' target="_blank" rel="noopener"' : '';
      const cur = k === page || (page === 'article' && k === 'articles') || (page === 'category' && k === 'g-' + (window.__grp || '')); return '<a href="' + href + '"' + ext + (cur ? ' aria-current="page"' : '') + '>' + t + '</a>';
    }).join('');
    document.body.insertAdjacentHTML('afterbegin',
      '<a class="skip" href="#main">דילוג לתוכן</a>' +
      '<aside class="strip" aria-label="הודעה">משלוח לכל הארץ ב־' + C.shippingPrice + ' ₪ · ' + C.shippingDays + '<span class="strip-x"> · חריטה והקדשה אישית</span></aside>' +
      '<header class="site"><div class="wrap">' +
      '<a class="brand" href="index.html"><span class="mono" aria-hidden="true">MB</span><span><b>' + C.siteName + '</b><small>' + C.tagline + '</small></span></a>' +
      '<nav class="main" id="mainnav" aria-label="תפריט ראשי">' + links + '</nav>' +
      '<div style="display:flex;gap:10px;align-items:center"><a class="cart-btn" href="cart.html">' + CART_ICON + '<span><span class="cart-w">עגלה </span>(<span id="cartCount" aria-live="polite">0</span>)</span></a>' +
      '<button class="menu-btn" aria-label="פתיחת תפריט" aria-expanded="false" aria-controls="mainnav"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>' +
      '</div></header>');
    document.body.insertAdjacentHTML('beforeend',
      '<footer class="site"><div class="wrap">' +
      '<div><strong>' + C.siteName + '</strong><br>סידורים, תהילים, מחזורים, טליתות ותפילין<br>' + C.tagline + '</div>' +
      '<div>טלפון / וואטסאפ: <a href="tel:0' + C.whatsapp.slice(3) + '">' + C.phoneDisplay + '</a><br>מייל: <a href="mailto:' + C.email + '">' + C.email + '</a><br><a href="' + C.instagram + '" target="_blank" rel="noopener">אינסטגרם</a></div>' +
      '<div><a href="terms.html">תקנון האתר</a><br><a href="terms.html#returns">מדיניות ביטולים והחזרות</a><br><a href="cancel.html">ביטול עסקה</a><br><a href="privacy.html">מדיניות פרטיות</a><br><a href="accessibility.html">הצהרת נגישות</a></div>' +
      '</div><div class="copy">© ' + new Date().getFullYear() + ' ' + C.siteName + ' · מיכאל ביטון, M.B JUDAICA · עוסק פטור' + (C.businessId ? ' ' + C.businessId : '') + (C.address ? ' · ' + C.address : '') + '</div></footer>' +
      '<aside class="wa-float" aria-label="וואטסאפ"><a class="wa-btn" href="' + wa('היי, יש לי שאלה על סידור מהאתר') + '" target="_blank" rel="noopener" aria-label="שליחת הודעה בוואטסאפ">' + WA_ICON + '</a>' +
      '<div class="wa-bubble" role="status"><button type="button" aria-label="סגירה">✕</button>שאלה על סידור או הקדשה? כתבו לנו בוואטסאפ</div></aside>' +
      '<div class="toast" role="status" aria-live="polite"></div>');
    window.__reveal = () => { const els = document.querySelectorAll('main section, main .card, .steps .step, .story > div'); const rm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!('IntersectionObserver' in window) || rm) return; const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' }); els.forEach((el) => { if (el.classList.contains('rv')) return; const r = el.getBoundingClientRect(); if (r.top < innerHeight) return; el.classList.add('rv'); io.observe(el); }); };
    setTimeout(() => window.__reveal(), 50);
    const sv = document.getElementById('storyVideo');
    if (sv && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) { new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { sv.play().catch(() => {}); } else sv.pause(); }), { threshold: .5 }).observe(sv); }
    const cf = document.getElementById('cancelForm');
    if (cf && C.formEndpoint) cf.addEventListener('submit', async (e) => { e.preventDefault(); if (cf['bot-field'] && cf['bot-field'].value) return; const d = { form: 'cancel' }; new FormData(cf).forEach((v, k) => { if (k !== 'bot-field' && k !== 'form-name') d[k] = v; }); const b = cf.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'שולח...'; try { await fetch(C.formEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }); location.href = 'cancel-thanks.html'; } catch (x) { b.disabled = false; b.textContent = 'שליחת הודעת ביטול'; alert('ההודעה לא נשלחה. אפשר לנסות שוב או לכתוב לנו בוואטסאפ 053-957-0987'); } });
    document.querySelectorAll('[data-c]').forEach((el) => { const v = C[el.dataset.c]; if (v) el.textContent = (el.dataset.pre || '') + v; });
    const mb = $('.menu-btn'), mn = $('#mainnav');
    mb.addEventListener('click', () => { const o = mn.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'סגירת תפריט' : 'פתיחת תפריט'); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('open')) { mb.click(); mb.focus(); } });
    const nw = () => document.querySelectorAll('a[target="_blank"]:not([data-nw])').forEach((a) => { a.dataset.nw = 1; if (a.getAttribute('aria-label')) a.setAttribute('aria-label', a.getAttribute('aria-label') + ' (נפתח בחלון חדש)'); else a.insertAdjacentHTML('beforeend', '<span class="sr"> (נפתח בחלון חדש)</span>'); });
    nw(); setTimeout(nw, 1500);
    const bub = $('.wa-bubble');
    try { if (!sessionStorage.getItem('waClosed')) setTimeout(() => bub.classList.add('show'), 12000); } catch (e) {}
    bub.querySelector('button').addEventListener('click', () => { bub.classList.remove('show'); try { sessionStorage.setItem('waClosed', '1'); } catch (e) {} });
    updateCount();
  }
  function toast(msg) { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }

  /* ---------- מוצרים ---------- */
  const HEB = { 'מזהה': 'id', 'שם': 'name', 'שם המוצר': 'name', 'קטגוריה': 'category', 'מחיר': 'price', 'תיאור': 'description', 'נוסח': 'nusach', 'תמונה': 'image', 'תמונה 1': 'image', 'תמונה 2': 'image2', 'תמונה 3': 'image3', 'תמונה 4': 'image4', 'תמונה 5': 'image5', 'מומלץ': 'featured', 'מוצג באתר': 'active', 'מוצג': 'active', 'הקדשה': 'dedication', 'תמונה לחריטה': 'photo', 'אפשרויות': 'options', 'תוספות': 'addons', 'תמונות לפי צבע': 'colorImages' };
  function parseCSV(text) {
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    const head = (rows.shift() || []).map((h) => { h = h.trim(); return HEB[h] || h.toLowerCase(); });
    return rows.filter((r) => r.some((x) => x.trim())).map((r) => { const o = {}; head.forEach((h, i) => (o[h] = (r[i] || '').trim())); return o; });
  }
  // קישור שיתוף מגוגל דרייב -> קישור תמונה ישיר
  function img(u) {
    u = (u || '').trim(); if (!u) return '';
    const m = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
    return m && /google\./.test(u) ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1200' : u;
  }
  // בחירות שחייבים לסמן לפני שמוסיפים לעגלה (אין ברירת מחדל)
  const MUST = ['רקמה', 'מידה', 'קשירה', 'נוסח', 'נוסח הכתב', 'יד ההנחה', 'תפילין'];
  const minPrice = (p) => p.price + p.options.reduce((a, g) => a + Math.min(...g.vals.map((o) => o.add)), 0);
  const varies = (p) => p.options.some((g) => MUST.includes(g.label) && g.vals.some((o) => o.add));
  const sgn = (n) => (n < 0 ? '−' + ils(-n) : '+' + ils(n));
  function slug(s, i) { return (s || 'p').replace(/\s+/g, '-').replace(/[^\w֐-׿-]/g, '') + '-' + i; }
  let _products;
  async function products() {
    if (_products) return _products;
    let list = [];
    try {
      if (C.productsCsvUrl) { const r = await fetch(C.productsCsvUrl, { cache: 'no-store' }); list = parseCSV(await r.text()); }
      else { const r = await fetch('data/products.json', { cache: 'no-store' }); list = await r.json(); }
    } catch (e) { console.error('טעינת מוצרים נכשלה', e); }
    _products = list.map((p, i) => ({
      ...p, id: p.id || slug(p.name, i + 2), price: Number(String(p.price || '').replace(/[^\d.]/g, '')) || 0,
      images: [p.image, p.image2, p.image3, p.image4, p.image5].map(img).filter(Boolean),
      options: (p.options || '').split(';').map((g) => g.trim()).filter(Boolean).map((g) => { const k = g.indexOf('='); const vals = (k > -1 ? g.slice(k + 1) : g).split('|').map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(.*?)\s*\+\s*(\d+)\s*(?:₪|ש"?ח)?$/), d = m ? null : x.match(/^(.*\S)\s+-(\d+)$/); return m ? { v: m[1].trim(), add: Number(m[2]) } : d ? { v: d[1], add: -Number(d[2]) } : { v: x, add: 0 }; }); const label = k > -1 ? g.slice(0, k).trim() : (vals.every((o) => /זהב|כסף/.test(o.v)) ? 'צבע ההטבעה' : 'בחירה'); return { label, vals }; }).filter((g) => g.vals.length),
      colorImgs: Object.fromEntries((p.colorImages || '').split('|').map((s) => { const k = s.indexOf('='); return k > -1 ? [s.slice(0, k).trim(), img(s.slice(k + 1).trim())] : null; }).filter((e) => e && e[0] && e[1])),
      addons: (p.addons || '').split('|').map((s) => s.trim()).filter(Boolean).map((s) => { const [n, pr, fl] = s.split(':').map((x) => (x || '').trim()); return { name: n, price: Number(String(pr || '').replace(/[^\d.]/g, '')) || 0, flag: fl || '' }; }).filter((a) => a.name)
    })).filter((p) => p.name && p.images.length && (p.active === undefined || p.active === '' || yes(p.active)));
    return _products;
  }
  const groupOf = (cat) => (C.groups || []).find((g) => g.cats.includes(cat));
  function groups(list) {
    return (C.groups || []).map((g) => { const items = list.filter((p) => g.cats.includes(p.category)); const cov = items.find((p) => p.id === g.cover) || items[0]; return Object.assign({}, g, { items, cov }); }).filter((g) => g.items.length);
  }
  function categories(list) {
    const found = [...new Set(list.map((p) => p.category).filter(Boolean))];
    const order = C.categoryOrder.concat(found.filter((c) => !C.categoryOrder.includes(c)));
    return order.map((name) => ({ name, items: list.filter((p) => p.category === name) })).filter((c) => c.items.length);
  }
  const media = (p, cls) => '<div class="media' + (cls ? ' ' + cls : '') + '">' + (p && p.images && p.images[0] ? '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">' : placeholder(p && p.name)) + '</div>';
  const card = (p) => '<a class="card" href="product.html?id=' + encodeURIComponent(p.id) + '">' + media(p) + '<div class="info"><span class="name">' + esc(p.name) + '</span>' + (p.nusach ? '<span class="meta">נוסח ' + esc(p.nusach) + '</span>' : '') + '<span class="price">' + (p.price ? (varies(p) ? 'החל מ־' + ils(minPrice(p)) : ils(p.price)) : esc(p.priceText || 'מחיר בפנייה')) + '</span></div></a>';

  /* ---------- עגלה ---------- */
  const SKV = '202612241210';
  const SWATCH = { 'חום שוקולד': '#5a413a', 'אבן טבעית': '#b9b1a0', 'ניוד פנינה': '#c49a88', 'ורוד': '#df8489', 'תכלת יהלום': '#74b8c0', 'ירוק פיסטוק': '#647f61', 'לבן': '#f3f3f1' };
  const CK = 'cb_cart';
  const cart = { get() { try { return JSON.parse(localStorage.getItem(CK)) || []; } catch (e) { return []; } }, set(v) { try { localStorage.setItem(CK, JSON.stringify(v)); } catch (e) { toast('הדפדפן לא שמר את העגלה. נסו להעלות תמונה קטנה יותר.'); throw e; } updateCount(); } };
  function updateCount() { const el = $('#cartCount'); if (el) el.textContent = cart.get().reduce((a, b) => a + b.qty, 0); }
  // מקטין תמונה לפני שמירה (כדי שתיכנס בזיכרון הדפדפן)
  function shrink(file, max = 1400) {
    return new Promise((res, rej) => {
      const r = new FileReader(); r.onerror = rej;
      r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.85)); }; im.src = r.result; };
      r.readAsDataURL(file);
    });
  }

  // סקריפט ההזמנות שומר עד 5 תמונות להזמנה, אז כשיש יותר מאחדים אותן בלי לאבד אף אחת
  const MAX_PHOTOS = 5;
  async function sheet(rows) { // rows: מערך של שורות, כל שורה מערך תמונות זו לצד זו
    const im = await Promise.all(rows.map((r) => Promise.all(r.map((u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })))));
    const W = Math.max(...im.map((r) => r.reduce((a, x) => a + x.width, 0))), H = im.reduce((a, r) => a + Math.max(...r.map((x) => x.height)), 0), k = Math.min(1, 4000 / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k);
    let y = 0; im.forEach((r) => { let x = 0; r.forEach((m) => { g.drawImage(m, x, y); x += m.width; }); y += Math.max(...r.map((m) => m.height)); });
    return c.toDataURL('image/jpeg', 0.86);
  }
  async function orderPhotos(items, no) {
    const nm = (i, x) => no + '-item' + (i + 1) + x + '.jpg', ph = [], sk = [];
    items.forEach((it, i) => { if (it.photo) ph.push({ i, d: it.photo }); const s = [it.sketch, it.sketchWhite].filter(Boolean); if (s.length) sk.push({ i, s, it }); });
    const all = ph.map((p) => ({ name: nm(p.i, ''), data: p.d }));
    const flat = all.concat(...sk.map((k) => [[k.it.sketch, '-sketch-siddur'], [k.it.sketchWhite, '-sketch-white']].filter((x) => x[0]).map((x) => ({ name: nm(k.i, x[1]), data: x[0] }))));
    if (flat.length <= MAX_PHOTOS) return flat;
    try {
      if (ph.length + sk.length <= MAX_PHOTOS) return all.concat(await Promise.all(sk.map(async (k) => ({ name: nm(k.i, '-sketch'), data: await sheet([k.s]) }))));
      const out = sk.length ? [{ name: no + '-all-sketches.jpg', data: await sheet(sk.map((k) => k.s)) }] : [], room = MAX_PHOTOS - out.length;
      if (ph.length <= room) return all.concat(out);
      const per = Math.ceil(ph.length / room), merged = [];
      for (let a = 0; a < ph.length; a += per) { const part = ph.slice(a, a + per); merged.push({ name: no + '-items' + part.map((p) => p.i + 1).join('-') + '.jpg', data: await sheet(part.map((p) => [p.d])) }); }
      return merged.concat(out);
    } catch (e) { console.error(e); return flat; }
  }

  function loadReviews() {
    const sec = $('#reviews'); if (!sec) return;
    fetch('data/testimonials.json', { cache: 'no-cache' }).then((r) => r.json()).then((rv) => { rv = rv.filter((x) => x && x.text); if (!rv.length) return; $('#revGrid').innerHTML = rv.map((x) => '<blockquote class="rev"><p>' + esc(x.text) + '</p><footer>' + esc(x.name || '') + (x.city ? ', ' + esc(x.city) : '') + '</footer></blockquote>').join(''); sec.hidden = false; }).catch(() => {});
  }

  /* ---------- עמודים ---------- */
  const pages = {
    async gallery() {
      const g = await fetch('data/gallery.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => []);
      const grid = $('#galGrid'); grid.innerHTML = g.map((x) => '<figure class="gal-item"><button type="button" aria-label="הגדלת תמונה: ' + esc(x.caption) + '"><img src="' + esc(x.src) + '" alt="' + esc(x.caption) + '" loading="lazy"></button><figcaption>' + esc(x.caption) + '</figcaption></figure>').join(''); grid.removeAttribute('aria-busy');
      const lb = $('#lb'); let from = null; const close = () => { if (lb.hidden) return; lb.hidden = true; if (from) from.focus(); };
      lb.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); lb.querySelector('button').focus(); } });
      grid.addEventListener('click', (e) => { const bt = e.target.closest('button'); if (!bt) return; from = bt; const im = bt.querySelector('img'); lb.querySelector('img').src = im.src; lb.querySelector('img').alt = im.alt; lb.hidden = false; lb.querySelector('button').focus(); });
      lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'BUTTON') close(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    },
    async home() {
      const baImg = (u, t, w) => '<figure><img src="' + esc(u) + '" alt="' + esc((t === 'לפני' ? 'התמונה המקורית: ' : 'החריטה על הסידור: ') + w) + '" loading="lazy" width="800" height="1000"><figcaption>' + t + '</figcaption></figure>';
      fetch('data/before-after.json', { cache: 'no-cache' }).then((r) => r.json()).then((ba) => { if (!ba.length) return; $('#baGrid').innerHTML = ba.map((x) => '<article class="ba"><div class="ba-pair">' + baImg(x.before, 'לפני', x.title) + baImg(x.after, 'אחרי', x.title) + '</div><h3>' + esc(x.title) + '</h3>' + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + '</article>').join(''); $('#ba').hidden = false; }).catch(() => {});
      loadReviews();
      const list = await products();
      const cats = categories(list);
      $('#catGrid').className = 'depts'; $('#catGrid').innerHTML = groups(list).map((g) => '<a class="dept" href="category.html?g=' + g.slug + '">' + media(g.cov) + '<span class="dn">' + esc(g.name) + '</span><span class="dc">' + (g.cats.filter((c) => list.some((p) => p.category === c)).length > 1 ? g.cats.filter((c) => list.some((p) => p.category === c)).length + ' קטגוריות · ' : '') + (g.items.length === 1 ? 'פריט אחד' : g.items.length + ' פריטים') + '</span></a>').join(''); $('#catGrid').removeAttribute('aria-busy');
      const feat = list.filter((p) => yes(p.featured)).sort((x, y) => (y.images.length ? 1 : 0) - (x.images.length ? 1 : 0));
      $('#featGrid').innerHTML = feat.length ? feat.map(card).join('') : '<p class="empty">כאן יופיעו המוצרים שתסמן "מומלץ" בגיליון.</p>'; setTimeout(() => window.__reveal && window.__reveal(), 30);
      const best = list.find((p) => p.category === 'סידורים בהנצחה אישית');
      if (!best) { const bs = document.querySelector('section[aria-labelledby="bestH"]'); if (bs) bs.style.display = 'none'; const gh = document.querySelector('.hero .btn.ghost'); if (gh) gh.style.display = 'none'; }
      if (best) { $('#bestPrice').textContent = ils(best.price); $('#bestLink').href = 'product.html?id=' + encodeURIComponent(best.id); if (best.images[0]) $('#bestMedia').innerHTML = '<img src="' + esc(best.images[2] || best.images[0]) + '" alt="' + esc(best.name) + '">'; }
    },
    async category() {
      const all = await products();
      let g = (C.groups || []).find((x) => x.slug === qs('g'));
      let cat = qs('c') || '';
      if (!g && cat) g = groupOf(cat);
      window.__grp = g ? g.slug : '';
      document.querySelectorAll('nav.main a').forEach((a) => a.toggleAttribute('aria-current', !!g && a.getAttribute('href') === 'category.html?g=' + g.slug));
      const subs = g ? categories(all).filter((c) => g.cats.includes(c.name)) : [];
      const render = () => {
        const list = cat ? all.filter((p) => p.category === cat) : (g ? all.filter((p) => g.cats.includes(p.category)) : []);
        const title = cat || (g ? g.name : 'קטגוריה');
        document.title = title + ' | ' + C.siteName;
        $('#catTitle').textContent = title;
        $('#catCount').textContent = list.length ? (list.length === 1 ? 'פריט אחד' : list.length + ' פריטים') : '';
        $('#crumbName').innerHTML = g && cat ? '<a href="category.html?g=' + g.slug + '">' + esc(g.name) + '</a> / ' + esc(cat) : esc(title);
        $('#chips').innerHTML = subs.length > 1 ? '<a href="category.html?g=' + g.slug + '" data-c=""' + (cat ? '' : ' aria-current="true"') + '>הכול</a>' + subs.map((c) => '<a href="category.html?c=' + encodeURIComponent(c.name) + '" data-c="' + esc(c.name) + '"' + (c.name === cat ? ' aria-current="true"' : '') + '>' + esc(c.name) + '</a>').join('') : '';
        $('#catGrid').innerHTML = list.length ? list.map(card).join('') : '<p class="empty" style="grid-column:1/-1">המוצרים כאן יעלו בקרוב. מחפשים משהו מסוים? <a href="' + wa('היי, אני מחפש ' + title) + '" target="_blank" rel="noopener">כתבו לנו בוואטסאפ</a></p>';
        setTimeout(() => window.__reveal && window.__reveal(), 30);
      };
      $('#chips').addEventListener('click', (e) => { const a = e.target.closest('a[data-c]'); if (!a) return; e.preventDefault(); cat = a.dataset.c; history.replaceState(null, '', a.getAttribute('href')); render(); const cur = $('#chips [aria-current]'); if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' }); });
      render();
    },
    async product() {
      const p = (await products()).find((x) => x.id === qs('id'));
      const root = $('#prod');
      if (!p) { root.innerHTML = '<div class="prose"><h1>המוצר לא נמצא</h1><p><a href="index.html">חזרה לדף הבית</a></p></div>'; return; }
      document.title = p.name + ' | ' + C.siteName;
      $('#crumbCat').textContent = p.category; $('#crumbCat').href = 'category.html?c=' + encodeURIComponent(p.category); $('#crumbName').textContent = p.name;
      const photoAddon = p.addons.some((a) => a.flag === 'תמונה');
      const sizeGuide = (q) => !q.sizeGuide ? '' : '<details class="size-guide"><summary>איזו מידה מתאימה לי?</summary><table><thead><tr><th scope="col">מידה</th><th scope="col">גודל בס"מ</th><th scope="col">גובה מתאים</th></tr></thead><tbody>' + q.sizeGuide.split('|').map((r) => { const c = r.split(','); return '<tr><th scope="row">' + esc(c[0]) + '</th><td dir="ltr">' + esc(c[1]) + '</td><td>' + esc(c[2]) + '</td></tr>'; }).join('') + '</tbody></table><p>המידות משוערות ויכולות להשתנות מעט. מתלבטים? כתבו לנו גובה בוואטסאפ ונעזור לבחור.</p></details>';
      const showPreview = yes(p.dedication) || yes(p.photo) || photoAddon;
      const addonsHtml = p.addons.length ? '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lbl" style="font-weight:700;margin-bottom:6px">תוספות</legend>' + p.addons.map((a, i) => '<div class="addon"><label class="chk"><input type="checkbox" data-ai="' + i + '"><span>' + esc(a.name) + ' <b>(' + (!a.price ? 'כלול במחיר' : '+' + ils(a.price) + (a.flag === 'לאות' ? ' לאות' : '')) + ')</b></span></label>' + (a.flag === 'טקסט' || a.flag === 'לאות' ? '<input type="text" class="addon-txt" data-ai="' + i + '" hidden maxlength="40" aria-label="' + esc(a.name) + ' – הטקסט" placeholder="' + (a.flag === 'לאות' ? 'השם לרקמה (המחיר לפי מספר האותיות)' : 'מה לכתוב?') + '">' : '') + '</div>').join('') + '</fieldset>' : '';
      const opts = p.options.map((g, gi) => '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lbl" style="font-weight:700;margin-bottom:6px">' + esc(g.label) + '</legend><div class="pills">' + g.vals.map((o, i) => '<label><input type="radio" name="opt' + gi + '" data-label="' + esc(g.label) + '" value="' + esc(o.v) + '" data-add="' + o.add + '"' + (i || (MUST.includes(g.label) && g.vals.length > 1) ? '' : ' checked') + '><span>' + (g.label === 'צבע הכריכה' && SWATCH[o.v] ? '<i class="sw" style="background:' + SWATCH[o.v] + '"></i>' : '') + esc(o.v) + (g.label === 'מידה' && p.price && !p.options.some((x) => x.label === 'רקמה') ? '&nbsp;<b>' + ils(p.price + o.add) + '</b>' : o.add ? '&nbsp;<b>(' + sgn(o.add) + ')</b>' : '') + '</span></label>').join('') + '</div>' + (g.label === 'מידה' ? sizeGuide(p) : '') + '</fieldset>').join('');
      const gal = p.images.length ? '<div class="media" id="mainImg"><img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '"></div>' + (p.images.length > 1 ? '<div class="thumbs">' + p.images.map((u, i) => '<button type="button" aria-label="תמונה ' + (i + 1) + '" aria-pressed="' + !i + '" data-u="' + esc(u) + '"><img src="' + esc(u) + '" alt=""></button>').join('') + '</div>' : '') : media(p);
      root.innerHTML =
        '<div class="gallery">' + (showPreview ? '<div id="sketch" class="sketch"' + (yes(p.photo) ? '' : ' hidden') + '></div>' + (p.images.length && yes(p.photo) ? '<h2 class="sk-h">דוגמאות של עבודות</h2>' : '') + gal : gal) + '</div>' +
        '<form class="pinfo" id="addForm" novalidate><h1>' + esc(p.name) + '</h1><div class="price" id="pPrice" aria-live="polite">' + (p.price ? (varies(p) ? 'החל מ־' + ils(minPrice(p)) : ils(p.price)) : esc(p.priceText || 'מחיר בפנייה')) + '</div>' + (p.price ? '<div class="price-break" id="pBreak">+ משלוח ' + ils(C.shippingPrice) + ' לכל הארץ</div>' : '') +
        (showPreview ? '<div class="order-steps" role="group" aria-label="שלבי ההזמנה"><span>1. בוחרים אפשרויות</span><span>2. הקדשה ותמונה</span><span>3. סקיצה לאישור</span></div>' : '') +
        (p.nusach ? '<div><strong>נוסח:</strong> ' + esc(p.nusach) + '</div>' : '') +
        (p.description ? '<p class="desc">' + esc(p.description) + '</p>' : '') + opts + addonsHtml +
        (yes(p.dedication) || photoAddon ? '<div class="field" id="dedField"' + (yes(p.dedication) ? '' : ' hidden') + '><label for="ded">טקסט ההקדשה</label><textarea id="ded" maxlength="200" placeholder="לדוגמה: לעילוי נשמת סבא היקר..."></textarea><small>עד 200 תווים. אפשר לכתוב כמה שורות.</small></div>' : '') +
        (yes(p.photo) || photoAddon ? '<div class="field" id="photoField"' + (yes(p.photo) ? '' : ' hidden') + '><span class="lbl">תמונה לחריטה</span><input type="file" id="photo" accept="image/*" class="sr"><label for="photo" class="btn ghost" id="photoLbl" style="font-weight:500">בחירת תמונה מהטלפון</label><small>תמונה ברורה של הפנים, באור טוב. אם צריך תמונה אחרת, נחזור אליך. התמונה נשלחת אלינו רק עם ההזמנה, לצורך הכנת החריטה. <a href="privacy.html">פרטיות</a></small></div>' : '') +
        (yes(p.custom) ? '<a class="btn" href="' + wa('היי, אני רוצה טלית בעיצוב אישי, ראיתי באתר את ' + p.name) + '" target="_blank" rel="noopener">ספרו לנו מה תרצו, בוואטסאפ</a><p class="err" id="addErr" role="alert"></p><div hidden>' : '<div>') +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="qty"><button type="button" data-d="-1" aria-label="הפחתת כמות">−</button><input id="qty" type="text" inputmode="numeric" value="1" aria-label="כמות"><button type="button" data-d="1" aria-label="הוספת כמות">+</button></div>' +
        '<button class="btn" type="submit">הוספה לעגלה</button></div></div>' + (yes(p.custom) ? '' : '<p class="err" id="addErr" role="alert"></p>') +
        '<ul class="trust">' + ((yes(p.photo) || p.addons.some((a) => a.flag === 'תמונה')) ? '<li>✓ בחריטת תמונה: סקיצה לאישור שלך לפני החריטה</li>' : '') + '<li>✓ משלוח ' + C.shippingPrice + ' ₪ לכל הארץ, ' + C.shippingDays + '</li><li>✓ או איסוף עצמי באלעד, חינם ובתיאום מראש</li><li>✓ שאלות? <a href="' + wa('היי, יש לי שאלה על ' + p.name) + '" target="_blank" rel="noopener">וואטסאפ ' + C.phoneDisplay + '</a></li></ul></form>';
      const f = $('#addForm');
      if (p.price) { const bar = document.createElement('div'); bar.className = 'sticky-buy'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'הוספה מהירה לעגלה'); bar.innerHTML = '<b id="stickyPrice">' + (varies(p) ? 'מ־' + ils(minPrice(p)) : ils(p.price)) + '</b><button type="button" class="btn">הוספה לעגלה</button>'; document.body.appendChild(bar); document.body.classList.add('has-sticky'); const sbtn = f.querySelector('button[type=submit]'); bar.querySelector('button').addEventListener('click', () => { if (f.requestSubmit) f.requestSubmit(sbtn); else sbtn.click(); setTimeout(() => { const er = $('#addErr'); if (er && er.textContent) er.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); }); if ('IntersectionObserver' in window) new IntersectionObserver((e) => { bar.hidden = e[0].isIntersecting; }).observe(sbtn); }
      const bindThumbs = () => root.querySelectorAll('.thumbs button').forEach((b) => b.addEventListener('click', () => { $('#mainImg img').src = b.dataset.u; root.querySelectorAll('.thumbs button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
      bindThumbs();
      f.querySelectorAll('.qty button').forEach((b) => b.addEventListener('click', () => { const q = $('#qty'); q.value = Math.max(1, Math.min(20, (parseInt(q.value) || 1) + +b.dataset.d)); }));
      const ded = $('#ded');
      const coverNow = () => { const r = f.querySelector('input[data-label="צבע הכריכה"]:checked'); return r ? r.value : (p.cover || ''); };
      const sketch = showPreview ? import(new URL('assets/sketch.js?v=' + SKV, document.baseURI).href).then((m) => { const s = m.mount($('#sketch'), { cover: coverNow(), colors: (p.options.find((g) => g.label === 'צבע הכריכה') || { vals: [] }).vals.map((o) => o.v), onColor: (c) => { const r = [...f.querySelectorAll('input[data-label="צבע הכריכה"]')].find((x) => x.value === c); if (r) { r.checked = true; r.dispatchEvent(new Event('change')); } } }); if (ded && ded.value) s.setText(ded.value); return Object.assign(s, { warm: m.warm }); }).catch((e) => { console.error(e); const b = $('#sketch'); if (b) b.hidden = true; return null; }) : Promise.resolve(null);
      if (ded) ded.addEventListener('input', () => sketch.then((s) => s && s.setText(ded.value)));
      f.querySelectorAll('input[data-label="צבע הכריכה"]').forEach((r) => r.addEventListener('change', () => sketch.then((s) => s && s.setCover(r.value))));
      const letters = (t) => (t.match(/\p{L}/gu) || []).length;
      const calcAddons = () => p.addons.map((a, i) => { const cb = f.querySelector('input[type=checkbox][data-ai="' + i + '"]'); if (!cb || !cb.checked) return null; const tx = f.querySelector('.addon-txt[data-ai="' + i + '"]'); const text = tx ? tx.value.trim() : ''; return { name: a.name, flag: a.flag, text, price: a.flag === 'לאות' ? a.price * letters(text) : a.price }; }).filter(Boolean);
      const optAdd = () => [...f.querySelectorAll('input[type=radio][data-label]:checked')].reduce((x, r) => x + (Number(r.dataset.add) || 0), 0);
      const showColor = (v) => { const set = p.colorSets && p.colorSets[v]; if (set) { $('#mainImg img').src = set[0]; $('#mainImg img').alt = p.name + ', צבע ' + v; $('.thumbs').innerHTML = set.map((u, i) => '<button type="button" aria-label="' + esc(v) + ', תמונה ' + (i + 1) + '" aria-pressed="' + !i + '" data-u="' + esc(u) + '"><img src="' + esc(u) + '" alt=""></button>').join(''); bindThumbs(); return; } const u = p.colorImgs[v]; if (!u || !$('#mainImg img')) return; $('#mainImg img').src = u; root.querySelectorAll('.thumbs button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.u === u)); };
      const open = () => p.options.filter((g, gi) => !f.querySelector('input[name="opt' + gi + '"]:checked')).map((g) => g.label);
      const openPriced = () => p.options.some((g, gi) => g.vals.some((o) => o.add) && !f.querySelector('input[name="opt' + gi + '"]:checked'));
      const refresh = () => { const fromNow = p.price + p.options.reduce((a, g, gi) => { const r = f.querySelector('input[name="opt' + gi + '"]:checked'); return a + (r ? Number(r.dataset.add) : Math.min(...g.vals.map((o) => o.add))); }, 0); const ch = calcAddons(); const oa = optAdd(); const tot = p.price + oa + ch.reduce((x, y) => x + y.price, 0); if (p.price && open().length) { const t = 'החל מ־' + ils(fromNow); if (varies(p)) { $('#pPrice').textContent = openPriced() ? t : ils(tot); const s0 = $('#stickyPrice'); if (s0) s0.textContent = openPriced() ? 'מ־' + ils(fromNow) : ils(tot); } } else if (p.price && varies(p)) { $('#pPrice').textContent = ils(tot); $('#pBreak').textContent = '+ משלוח ' + ils(C.shippingPrice) + ' לכל הארץ'; const s1 = $('#stickyPrice'); if (s1) s1.textContent = ils(tot); } else if (p.price) { $('#pPrice').textContent = ils(tot); $('#pBreak').textContent = (ch.some((a) => a.price) || oa ? ils(p.price) + ' מחיר בסיס' + (oa ? (oa < 0 ? ' − ' : ' + ') + ils(Math.abs(oa)) + ' לפי הבחירה' : '') + ch.filter((a) => a.price).map((a) => ' + ' + ils(a.price) + ' ' + a.name).join('') + ' · ' : '') + 'משלוח ' + ils(C.shippingPrice) + ' לכל הארץ'; const sb = $('#stickyPrice'); if (sb) sb.textContent = ils(tot); } const pf = $('#photoField'); if (pf && !yes(p.photo)) pf.hidden = !ch.some((a) => a.flag === 'תמונה'); const sb2 = $('#sketch'); if (sb2 && !yes(p.photo)) sb2.hidden = !ch.some((a) => a.flag === 'תמונה'); const df = $('#dedField'); if (df && !yes(p.dedication)) df.hidden = !ch.some((a) => a.flag === 'תמונה'); };
      f.querySelectorAll('input[type=checkbox][data-ai]').forEach((cb) => cb.addEventListener('change', () => { const tx = f.querySelector('.addon-txt[data-ai="' + cb.dataset.ai + '"]'); if (tx) { tx.hidden = !cb.checked; if (cb.checked) tx.focus(); } refresh(); }));
      f.querySelectorAll('.addon-txt').forEach((tx) => tx.addEventListener('input', refresh));
      f.querySelectorAll('input[type=radio][data-label]').forEach((r) => r.addEventListener('change', () => { showColor(r.value); refresh(); }));
      f.querySelectorAll('input[type=radio][data-label]:checked').forEach((r) => showColor(r.value));
      let photoData = '', skJob = null;
      const ph = $('#photo');
      if (ph) { ph.addEventListener('click', () => sketch.then((s) => s && s.warm())); ph.addEventListener('change', async () => {
        const file = ph.files[0]; if (!file) return;
        try { photoData = await shrink(file); } catch (e) { $('#addErr').textContent = 'לא הצלחנו לקרוא את התמונה. נסו תמונה אחרת.'; return; }
        $('#addErr').textContent = ''; $('#photoLbl').textContent = 'התמונה נבחרה ✓ (להחלפה לחצו כאן)';
        const s = await sketch; if (!s) return;
        $('#sketch').scrollIntoView({ block: 'start', behavior: 'smooth' });
        skJob = s.setPhoto(photoData); if (await skJob) { const go = $('#skGo'); if (go) go.hidden = false; }
      }); }
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const opt = [...f.querySelectorAll('input[type=radio][data-label]:checked')].map((r) => r.dataset.label + ': ' + r.value + (Number(r.dataset.add) && !MUST.includes(r.dataset.label) ? ' (' + sgn(Number(r.dataset.add)) + ')' : '')).join(', ');
        const adds = calcAddons();
        const missing = adds.find((a) => (a.flag === 'טקסט' || a.flag === 'לאות') && !a.text);
        if (missing) { $('#addErr').textContent = 'נא לכתוב את הטקסט עבור: ' + missing.name; return; }
        const need = open(); if (need.length) { $('#addErr').textContent = 'נא לבחור ' + need.join(' ו') + ' לפני שמוסיפים לעגלה'; f.querySelector('input[name="opt' + p.options.findIndex((g) => g.label === need[0]) + '"]').focus(); return; }
        $('#addErr').textContent = '';
        const needsPhoto = yes(p.photo) || adds.some((a) => a.flag === 'תמונה');
        let sk = null; if (needsPhoto && photoData) { const s = await sketch; try { if (s) { if (skJob) await skJob; sk = await s.files(); } } catch (x) { console.error(x); } }
        const item = { key: Date.now() + '', id: p.id, name: p.name, addons: adds, opts: p.options.map((g, gi) => { const r = f.querySelector('input[name="opt' + gi + '"]:checked'); return r ? r.value : ''; }), price: p.price + optAdd() + adds.reduce((x, y) => x + y.price, 0), qty: Math.max(1, parseInt($('#qty').value) || 1), option: opt, dedication: ded && !ded.closest('[hidden]') ? ded.value.trim() : '', photo: needsPhoto ? photoData : '', sketch: (sk && sk.cover) || '', sketchWhite: (sk && sk.white) || '', needsPhoto, image: ($('#mainImg img') && $('#mainImg img').getAttribute('src')) || p.images[0] || '' };
        const c = cart.get(); c.push(item);
        let saved = false;
        for (const drop of [null, 'sketch', 'sketchWhite', 'photo']) { if (drop) item[drop] = ''; try { cart.set(c); saved = true; break; } catch (x) {} }
        if (!saved) { $('#addErr').textContent = 'הזיכרון של הדפדפן מלא. נסו להסיר פריט מהעגלה.'; return; }
        toast('נוסף לעגלה ✓');
        f.querySelector('button[type=submit]').textContent = 'נוסף ✓ להוסיף עוד אחד?';
      });
    },
    cart() {
      const pickup = () => { const r = document.querySelector('#orderForm input[name=delivery]:checked'); return !!r && r.value === 'איסוף עצמי'; };
      const shipCost = () => (pickup() ? 0 : C.shippingPrice);
      const render = () => {
        const items = cart.get();
        const wrap = $('#cartItems');
        if (!items.length) { wrap.innerHTML = '<div class="empty">העגלה ריקה. <a href="index.html#cats">לכל הסידורים</a></div>'; $('#checkout').hidden = true; return; }
        $('#checkout').hidden = false;
        wrap.innerHTML = items.map((it) => '<div class="citem"><div class="media">' + (it.sketch || it.photo ? '<img src="' + (it.sketch || it.photo) + '" alt="' + (it.sketch ? 'סקיצה להמחשה' : 'התמונה לחריטה') + '">' : it.image ? '<img src="' + esc(it.image) + '" alt="">' : placeholder(it.name)) + '</div><div class="body"><div class="row"><strong>' + esc(it.name) + '</strong><span>' + ils(it.price * it.qty) + '</span></div>' +
          '<div class="extra">' + [it.option && esc(it.option), ...(it.addons || []).map((a) => '+ ' + esc(a.name) + (a.text ? ' "' + esc(a.text) + '"' : '') + ' (' + (a.price ? ils(a.price) : 'כלול') + ')'), it.dedication && 'הקדשה: ' + esc(it.dedication), it.needsPhoto && (it.photo ? 'תמונה לחריטה: צורפה ✓' : 'תמונה לחריטה: לא צורפה – אפשר לשלוח אחר כך בוואטסאפ')].filter(Boolean).join('\n') + '</div>' +
          '<div class="row"><div class="qty"><button type="button" data-k="' + it.key + '" data-d="-1" aria-label="הפחתת כמות: ' + esc(it.name) + '">−</button><input type="text" value="' + it.qty + '" aria-label="כמות: ' + esc(it.name) + '" readonly><button type="button" data-k="' + it.key + '" data-d="1" aria-label="הוספת כמות: ' + esc(it.name) + '">+</button></div><button class="link-btn" data-rm="' + it.key + '" aria-label="הסרה: ' + esc(it.name) + '">הסרה</button></div></div></div>').join('');
        const sub = items.reduce((a, b) => a + b.price * b.qty, 0);
        $('#sub').textContent = ils(sub); $('#shipLbl').textContent = pickup() ? 'איסוף עצמי באלעד' : 'משלוח'; $('#ship').textContent = pickup() ? 'חינם' : ils(shipCost()); $('#total').textContent = ils(sub + shipCost());
        wrap.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { const c = cart.get(); const it = c.find((x) => x.key === b.dataset.k); it.qty = Math.max(1, Math.min(20, it.qty + +b.dataset.d)); cart.set(c); render(); const again = wrap.querySelector('[data-k="' + b.dataset.k + '"][data-d="' + b.dataset.d + '"]'); if (again) again.focus(); toast('הכמות עודכנה ל־' + it.qty + '. ' + $('#total').textContent + ' סך הכול'); }));
        wrap.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { cart.set(cart.get().filter((x) => x.key !== b.dataset.rm)); render(); const h1 = $('main h1'); h1.tabIndex = -1; h1.focus(); toast('הפריט הוסר מהעגלה'); }));
      };
      render();
      const form = $('#orderForm');
      const setDelivery = () => { [form.city, form.address].forEach((i) => { i.required = !pickup(); i.closest('.field').hidden = pickup(); }); $('#pickNote').hidden = !pickup(); render(); };
      form.querySelectorAll('input[name=delivery]').forEach((r) => r.addEventListener('change', setDelivery)); setDelivery();
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = $('#formErr'); err.textContent = ''; form.querySelectorAll('[aria-invalid]').forEach((x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }); const flag = (x) => { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', 'formErr'); x.focus(); x.addEventListener('input', () => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }, { once: true }); };
        const bad = [...form.querySelectorAll('[required]')].find((i) => !i.value.trim());
        if (bad) { err.textContent = 'נא למלא: ' + bad.closest('.field').querySelector('label').textContent.replace(' *', ''); flag(bad); return; }
        if (!/^0\d{8,9}$/.test(form.phone.value.replace(/\D/g, ''))) { err.textContent = 'מספר הטלפון לא נראה תקין'; flag(form.phone); return; }
        if (!form.agree.checked) { err.textContent = 'כדי להמשיך יש לאשר את התקנון ומדיניות הפרטיות'; flag(form.agree); return; }
        const items = cart.get(); if (!items.length) return;
        const sub = items.reduce((a, b) => a + b.price * b.qty, 0), total = sub + shipCost();
        const orderNo = 'TC' + Date.now().toString().slice(-6);
        const details = items.map((it, i) => (i + 1) + '. ' + it.name + ' × ' + it.qty + ' – ' + ils(it.price * it.qty) + (it.option ? ' | ' + it.option : '') + (it.addons || []).map((a) => ' | תוספת: ' + a.name + (a.text ? ' "' + a.text + '"' : '') + ' (' + (a.price ? ils(a.price) : 'כלול') + ')').join('') + (it.dedication ? ' | הקדשה: ' + it.dedication : '') + (it.needsPhoto ? ' | תמונה: ' + (it.photo ? 'מצורפת (item' + (i + 1) + ')' + (it.sketchWhite ? ' + סקיצה מצורפת' : '') : 'תישלח בוואטסאפ') : '')).join('\n');
        const fd = new FormData(form);
        fd.set('form-name', 'order'); fd.set('order_number', orderNo); fd.set('order_details', details); fd.set('total', ils(total) + (pickup() ? ' (איסוף עצמי, בלי משלוח)' : ' (כולל משלוח ' + ils(C.shippingPrice) + ')')); if (pickup()) { fd.set('city', 'איסוף עצמי'); fd.set('address', 'איסוף עצמי באלעד'); }
        let n = 0;
        for (let i = 0; i < items.length && n < 5; i++) { if (items[i].photo) { const b = await (await fetch(items[i].photo)).blob(); n++; fd.set('photo' + n, b, orderNo + '-item' + (i + 1) + '.jpg'); } }
        const btn = form.querySelector('button[type=submit]'); const btnTxt = btn.textContent; btn.disabled = true; btn.textContent = C.payOnline ? 'מעביר לתשלום...' : 'שולח...';
        const data = { form: 'order' }; fd.forEach((v, k) => { if (typeof v === 'string' && k !== 'bot-field') data[k] = v; }); const ph = (data.phone || '').replace(/\D/g, ''); if (ph.length >= 9) data.phone = ph.slice(0, 3) + '-' + ph.slice(3);
        data.photos = []; data.photos = await orderPhotos(items, orderNo);
        const sendOrder = (extra) => fetch(C.formEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({}, data, extra || {})) });
        const done = (o, url) => { try { const deal = Object.assign({}, data, { date: new Date().toLocaleDateString('he-IL') }); delete deal.photos; localStorage.setItem('cb_deal', JSON.stringify(deal)); } catch (x) {} try { sessionStorage.setItem('cb_last', JSON.stringify(o)); } catch (x) {} cart.set([]); location.href = url; };
        try {
          if (C.payOnline && C.formEndpoint) {
            let payUrl = '';
            try { const pr = await fetch('/api/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderNo, delivery: pickup() ? 'pickup' : 'ship', customer: { name: form.fullname.value, phone: form.phone.value, email: form.email ? form.email.value : '', city: pickup() ? '' : form.city.value, address: pickup() ? '' : form.address.value }, items: items.map((it) => ({ id: it.id, qty: it.qty, opts: it.opts || [], addons: (it.addons || []).map((a) => ({ name: a.name, text: a.text })) })) }) }); const pj = await pr.json(); if (pj.ok && pj.url) payUrl = pj.url; } catch (x) {}
            if (payUrl) {
              let kept = true; try { localStorage.setItem('cb_pending', JSON.stringify({ orderNo, total, name: form.fullname.value, payUrl, data })); } catch (x) { kept = false; }
              if (!kept) await sendOrder({ total: data.total + ' – ממתין לתשלום באשראי (לבדוק ב-SUMIT)' });
              done({ orderNo, total, name: form.fullname.value, payUrl }, payUrl); return;
            }
            await sendOrder({ total: data.total + ' – לא שולם, דף התשלום לא נפתח. לסגור תשלום בוואטסאפ' });
            done({ orderNo, total, name: form.fullname.value }, 'thanks.html'); return;
          }
          if (C.formEndpoint) await sendOrder();
          else { const r = await fetch('/', { method: 'POST', body: fd }); if (!r.ok) throw new Error(r.status); }
          done({ orderNo, total, name: form.fullname.value }, 'thanks.html');
        } catch (x) {
          btn.disabled = false; btn.textContent = btnTxt;
          err.innerHTML = 'ההזמנה לא נשלחה. אפשר לנסות שוב, או <a href="' + wa('היי, אני רוצה להזמין:\n' + details) + '" target="_blank" rel="noopener">לשלוח אותה בוואטסאפ</a>.';
        }
      });
    },
    deal() {
      let d = {}; try { d = JSON.parse(localStorage.getItem('cb_deal')) || {}; } catch (e) {}
      if (new URLSearchParams(location.search).has('blank')) d = {};
      const set = (id, v) => { $(id).textContent = v || ''; };
      set('#dNo', d.order_number); set('#dDate', d.date); set('#dWho', [d.fullname, d.phone, d.email, [d.address, d.city].filter(Boolean).join(', ')].filter(Boolean).join('\n'));
      set('#dItems', d.order_details); set('#dTotal', d.total); set('#dPay', d.paid ? 'כרטיס אשראי, שולם' : ''); set('#dMaker', d.order_number ? 'כפי שמסומן על המוצר. פרטים נוספים: 053-957-0987' : '');
      $('#printDeal').addEventListener('click', () => window.print());
    },
    thanks() {
      let o = {}; try { o = JSON.parse(sessionStorage.getItem('cb_last')) || {}; } catch (e) {}
      let pend = null; try { pend = JSON.parse(localStorage.getItem('cb_pending')); } catch (e) {}
      const q = new URLSearchParams(location.search);
      if (pend && pend.orderNo) o = Object.assign({}, o, pend);
      if (o.orderNo) $('#orderNo').textContent = o.orderNo;
      const pay = $('#payBtn'), msg = $('#payMsg'), h = $('main h1'), payP = pay.closest('p');
      const waLink = (t) => wa('היי, ביצעתי הזמנה מספר ' + (o.orderNo || '') + ' באתר' + (o.total ? ' על סך ' + ils(o.total) : '') + '. ' + t);
      const waPay = () => { pay.href = waLink('איך משלמים?'); pay.textContent = 'לסגירת התשלום בוואטסאפ'; pay.classList.add('wa'); pay.target = '_blank'; pay.rel = 'noopener'; };
      if (q.get('paid')) {
        payP.hidden = true; h.textContent = 'התשלום התקבל, מאשרים את ההזמנה...'; if (msg) msg.textContent = 'רגע אחד, לא לסגור את הדף.';
        const pid = q.get('OG-PaymentID') || q.get('og-paymentid') || '';
        const ok = () => { try { localStorage.removeItem('cb_pending'); } catch (e) {} h.textContent = 'תודה, התשלום התקבל וההזמנה בדרך אלינו'; if (msg) msg.textContent = 'קבלה נשלחת אליכם למייל, אם מסרתם כתובת. אם הזמנתם חריטת תמונה, נשלח לכם קודם סקיצה לאישור בוואטסאפ.'; try { const d = JSON.parse(localStorage.getItem('cb_deal')); d.paid = 1; localStorage.setItem('cb_deal', JSON.stringify(d)); } catch (e) {} };
        const fail = () => { h.textContent = 'התשלום התקבל'; if (msg) msg.innerHTML = 'לא הצלחנו לאשר את פרטי ההזמנה אוטומטית. <a href="' + waLink('שילמתי באשראי, מספר תשלום ' + pid + '.') + '" target="_blank" rel="noopener">שלחו לנו הודעה בוואטסאפ</a> ונסדר מיד.'; };
        if (!pend || !pend.data) { ok(); return; }
        fetch('/api/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paymentId: pid, order: pend.data }) }).then((r) => r.json()).then((j) => (j.ok ? ok() : fail())).catch(fail);
        return;
      }
      if (q.get('cancel') && msg) msg.textContent = 'התשלום לא הושלם, ולכן ההזמנה עוד לא נשלחה אלינו. אפשר לנסות שוב, או לסגור את התשלום בוואטסאפ.';
      if (o.payUrl) { pay.href = o.payUrl; pay.textContent = 'מעבר לתשלום בטוח' + (o.total ? ' – ' + ils(o.total) : ''); const alt = document.createElement('p'); alt.innerHTML = '<a href="' + waLink('אני רוצה לשלם בדרך אחרת.') + '" target="_blank" rel="noopener">מעדיפים לשלם בדרך אחרת? כתבו לנו בוואטסאפ</a>'; payP.after(alt); }
      else if (C.paymentUrl) { pay.href = C.paymentUrl; pay.textContent = 'לתשלום מאובטח' + (o.total ? ' – ' + ils(o.total) : ''); }
      else waPay();
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    chrome();
    const p = pages[document.body.dataset.page];
    if (p) Promise.resolve().then(p).catch((e) => console.error(e));
  });
})();
