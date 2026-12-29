/* תפילה חרוטה – לוגיקת האתר: טעינת מוצרים מהגיליון, עגלה, הזמנה */
(function () {
  const C = window.SITE_CONFIG;
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ils = (n) => '₪' + Number(n || 0).toLocaleString('he-IL');
  const qs = (k) => new URLSearchParams(location.search).get(k);
  const yes = (v) => /^(כן|yes|true|1|v|✓)$/i.test(String(v || '').trim());

  const WA_ICON = '<svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" fill="#fff"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  // תמונת ברירת מחדל כשעוד אין תמונה למוצר
  const placeholder = (label) => '<svg viewBox="0 0 200 200" width="60%" role="img" aria-label="' + esc(label || 'סידור') + '"><rect x="50" y="30" width="100" height="140" rx="6" fill="#1E3A5F"/><rect x="58" y="38" width="84" height="124" rx="3" fill="none" stroke="#B08D4A" stroke-width="2"/><text x="100" y="92" text-anchor="middle" font-family="Frank Ruhl Libre,serif" font-size="22" fill="#D9BE86">סידור</text><path d="M100 108c-6-8-18-4-14 5 3 6 14 13 14 13s11-7 14-13c4-9-8-13-14-5z" fill="#D9BE86"/></svg>';
  const wa = (text) => 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');

  /* ---------- מבנה משותף: כותרת, תחתית, וואטסאפ ---------- */
  const IC = { search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', wa: '<path d="M3.5 20.5l1.3-4.4A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.6c0 3.4 3 6.4 6.4 6.4l.6-1.9-2-1-1 .9c-1-.4-2-1.4-2.4-2.4l.9-1-1-2z"/>', bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>', menu: '<path d="M4 8h16M4 16h16"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>' };
  const ico = (k) => '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>';
  const findForm = (id, v) => '<form class="find" role="search" action="category.html"><label class="sr" for="' + id + '">חיפוש בכל החנות</label><input type="search" id="' + id + '" name="q" value="' + esc(v || '') + '" placeholder="טלית, תהילים, סידור עור" required><button type="submit" aria-label="חיפוש">' + ico('search') + '</button></form>';
  // צבע הכריכה של האתר: הצבע האחרון שהלקוח בחר
  const CKEY = { 'ניוד פנינה': 'nude', 'אבן טבעית': 'stone', 'לבן': 'white', 'ורוד': 'pink', 'תכלת יהלום': 'teal', 'ירוק פיסטוק': 'green', 'חום שוקולד': 'brown' };
  function skin(name) { const k = CKEY[name] || 'nude'; document.documentElement.className = 'c-' + k; try { localStorage.setItem('tc_color', name); } catch (e) {} return k; }
  function chrome() {
    const page = document.body.dataset.page;
    let col = ''; try { col = localStorage.getItem('tc_color') || ''; } catch (e) {} skin(CKEY[col] ? col : 'ניוד פנינה');
    const cur = (k) => (k === page || (page === 'article' && k === 'articles') ? ' aria-current="page"' : '');
    const links = (C.groups || []).map((g) => '<a href="category.html?g=' + g.slug + '">' + g.name + '</a>').join('') + [['gallery.html', 'עבודות שעשינו', 'gallery'], ['about.html', 'הסיפור שלי', 'about'], ['articles/', 'מאמרים', 'articles']].map(([h, t, k]) => '<a class="small" href="' + h + '"' + cur(k) + '>' + t + '</a>').join('') + '<a class="small" href="' + wa('היי, הגעתי מהאתר תפילה חרוטה') + '" target="_blank" rel="noopener">לכתוב לי בוואטסאפ</a>';
    document.body.insertAdjacentHTML('afterbegin',
      '<a class="skip" href="#main">דילוג לתוכן</a>' +
      '<header class="site"><div class="wrap"><a class="brand" href="index.html"' + (page === 'home' ? ' aria-current="page"' : '') + '><b>' + C.siteName + '</b></a>' +
      '<div class="tools"><button type="button" class="tool" data-open="find" aria-label="חיפוש">' + ico('search') + '</button><a class="tool" href="' + wa('היי, יש לי שאלה על סידור מהאתר') + '" target="_blank" rel="noopener" aria-label="וואטסאפ">' + ico('wa') + '</a><a class="tool" href="cart.html" aria-label="עגלה">' + ico('bag') + '<span class="n" id="cartCount" aria-live="polite"></span></a><button type="button" class="tool menu-open" data-open="menu" aria-label="כל המוצרים" aria-expanded="false" aria-controls="menu">' + ico('menu') + '</button></div></div></header>' +
      '<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="תפריט" hidden><div class="menu-in"><div class="menu-top"><b>' + C.siteName + '</b><button type="button" class="tool" id="menuX" aria-label="סגירה">' + ico('x') + '</button></div>' + findForm('mq') + '<nav aria-label="תפריט ראשי">' + links + '</nav></div></div>');
    document.body.insertAdjacentHTML('beforeend',
      '<footer class="site"><div class="wrap"><a class="tel" href="tel:0' + C.whatsapp.slice(3) + '"><bdi>' + C.phoneDisplay + '</bdi></a><br>טלפון ווואטסאפ. ' + esc(C.address || '') + '<br><a href="mailto:' + C.email + '">' + C.email + '</a>' +
      '<div class="links"><a href="cancel.html">ביטול עסקה</a><a href="terms.html">תקנון</a><a href="terms.html#returns">ביטולים והחזרות</a><a href="privacy.html">פרטיות</a><a href="accessibility.html">נגישות</a><a href="' + C.instagram + '" target="_blank" rel="noopener">אינסטגרם</a></div></div>' +
      '<div class="copy">© ' + new Date().getFullYear() + ' ' + C.siteName + ' · מיכאל ביטון, M.B JUDAICA · עוסק פטור' + (C.businessId ? ' ' + C.businessId : '') + '</div></footer>' +
      '<aside class="wa-float" aria-label="וואטסאפ"><a class="wa-btn" href="' + wa('היי, יש לי שאלה על סידור מהאתר') + '" target="_blank" rel="noopener" aria-label="שליחת הודעה בוואטסאפ">' + WA_ICON + '</a></aside>' +
      '<div class="toast" role="status" aria-live="polite"></div>');
    const sv = document.getElementById('storyVideo');
    if (sv && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) { new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { sv.play().catch(() => {}); } else sv.pause(); }), { threshold: .5 }).observe(sv); }
    const cf = document.getElementById('cancelForm');
    if (cf && C.formEndpoint) cf.addEventListener('submit', async (e) => { e.preventDefault(); if (cf['bot-field'] && cf['bot-field'].value) return; const d = { form: 'cancel' }; new FormData(cf).forEach((v, k) => { if (k !== 'bot-field' && k !== 'form-name') d[k] = v; }); const b = cf.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'שולח...'; try { await fetch(C.formEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }); location.href = 'cancel-thanks.html'; } catch (x) { b.disabled = false; b.textContent = 'שליחת הודעת ביטול'; alert('ההודעה לא נשלחה. אפשר לנסות שוב או לכתוב לנו בוואטסאפ 053-957-0987'); } });
    document.querySelectorAll('[data-c]').forEach((el) => { const v = C[el.dataset.c]; if (v) el.textContent = (el.dataset.pre || '') + v; });
    const mn = $('#menu'); let from = null; const mo = $('.menu-open');
    const shut = () => { if (mn.hidden) return; mn.hidden = true; mo.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; if (from) from.focus(); };
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { from = b; mn.hidden = false; mo.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $(b.dataset.open === 'find' ? '#mq' : '#menuX').focus(); }));
    $('#menuX').addEventListener('click', shut);
    mn.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); if (e.key !== 'Tab') return; const f = [...mn.querySelectorAll('a,button,input')], a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    mn.addEventListener('click', (e) => { if (e.target.closest('nav a')) shut(); });
    const nw = () => document.querySelectorAll('a[target="_blank"]:not([data-nw])').forEach((a) => { a.dataset.nw = 1; if (a.getAttribute('aria-label')) a.setAttribute('aria-label', a.getAttribute('aria-label') + ' (נפתח בחלון חדש)'); else a.insertAdjacentHTML('beforeend', '<span class="sr"> (נפתח בחלון חדש)</span>'); });
    nw(); setTimeout(nw, 1500);
    updateCount();
  }
  function toast(msg) { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }

  /* ---------- מוצרים ---------- */
  const HEB = { 'מזהה': 'id', 'שם': 'name', 'שם המוצר': 'name', 'קטגוריה': 'category', 'מחיר': 'price', 'תיאור': 'description', 'נוסח': 'nusach', 'תמונה': 'image', 'תמונה 1': 'image', 'תמונה 2': 'image2', 'תמונה 3': 'image3', 'תמונה 4': 'image4', 'תמונה 5': 'image5', 'מומלץ': 'featured', 'מוצג באתר': 'active', 'מוצג': 'active', 'הקדשה': 'dedication', 'תמונה לחריטה': 'photo', 'אפשרויות': 'options', 'תוספות': 'addons', 'תמונות לפי צבע': 'colorImages', 'סט': 'set' };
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
  const priceOf = (p) => (p.price ? (varies(p) ? 'מ־' + ils(minPrice(p)) : ils(p.price)) : esc(p.priceText || 'מחיר בפנייה'));
  const purl = (p) => 'product.html?id=' + encodeURIComponent(p.id);
  const fullImg = (p) => /^vd\d|^(memorial-siddur|machzor-set)$/.test(p.id);
  // אותו דגם בכמה צבעים מוצג ככרטיס אחד. השמות מוגדרים ב-config.js, תחת families
  const famOf = (p) => (C.families || []).find((f) => p.name.startsWith(f + ' – ') && !/דמוי עור/.test(p.name)) || '';
  const tone = (p) => p.name.split(' – ')[1] || p.name;
  function fold(list) { const out = [], by = {}; list.forEach((p) => { const f = famOf(p); if (!f) { out.push([p]); return; } if (by[f]) by[f].push(p); else out.push(by[f] = [p]); }); return out; }
  // סטים תואמים: מוצרים עם אותו ערך בשדה set (בגיליון: "סט"). בסידור מציעים תהילים, בתהילים סידור, ובחומש ובמחזור את שניהם
  const kind = (p) => (/^תהילים/.test(p.name) ? 'תהילים' : /^סידור/.test(p.name) ? 'סידור' : '');
  const sizeOf = (p) => (p.name.match(/גדול|בינוני|כיס|אלבומי/) || [''])[0];
  function mates(p, list) {
    if (!p.set) return [];
    const near = (x) => (sizeOf(x) === sizeOf(p) ? 0 : 1);
    return list.filter((x) => x.id !== p.id && x.set === p.set && kind(x) && kind(x) !== kind(p)).sort((a, b) => (kind(a) === kind(b) ? 0 : kind(a) === 'תהילים' ? -1 : 1) || near(a) - near(b));
  }
  // אותו צבע שהלקוח בחר, אם הוא קיים גם במוצר התואם
  function mateView(x, color) {
    const has = !!color && x.options.some((g) => g.label === 'צבע' && g.vals.some((o) => o.v === color)), im = has && x.colorImgs[color];
    return { href: purl(x) + '&from=set' + (has ? '&color=' + encodeURIComponent(color) : ''), img: im || x.images[0], note: has ? 'גם בצבע ' + color + (im ? '' : ' (בתמונה צבע אחר)') : 'בצבעים אחרים' };
  }
  const card = (g) => { g = Array.isArray(g) ? g : [g]; const p = g[0], many = g.length > 1;
    return '<div class="card' + (fullImg(p) ? ' full' : '') + '"><a class="open" href="' + purl(p) + '">' + media(p) + '<span class="info"><span class="name">' + esc(many ? famOf(p) : p.name) + '</span>' + (many ? '<span class="meta">' + esc(tone(p)) + '</span>' : p.nusach ? '<span class="meta">נוסח ' + esc(p.nusach) + '</span>' : '') + '<span class="price">' + priceOf(p) + '</span></span></a>' +
      (many ? '<div class="fam-t" role="group" aria-label="צבעים">' + g.map((x, i) => '<button type="button" aria-pressed="' + !i + '" aria-label="' + esc(tone(x)) + '" data-h="' + esc(purl(x)) + '" data-t="' + esc(tone(x)) + '"><img src="' + esc(x.images[0]) + '" alt="" loading="lazy"></button>').join('') + '</div>' : '') + '</div>'; };
  document.addEventListener('click', (e) => { const b = e.target.closest('.fam-t button'); if (!b) return; const c = b.closest('.card'); c.querySelector('.open').href = b.dataset.h; const im = c.querySelector('.media img'); im.src = b.querySelector('img').src; im.alt = b.dataset.t; c.querySelector('.meta').textContent = b.dataset.t; c.querySelectorAll('.fam-t button').forEach((x) => x.setAttribute('aria-pressed', x === b)); });

  // הרשימה הקבועה בדף המוצר, והחלון שקופץ בכניסה. כשהחלון נסגר או כשגוללים הוא מתכווץ ללשונית קטנה שנשארת תמיד
  function matesUi(p, mt, mk, f) {
    const now = () => { const r = f.querySelector('input[data-label="צבע"]:checked'); return r ? r.value : ''; };
    const box = $('#mates'), KEY = 'tc_set_' + p.set, k = kind(mt[0]); let pop = null;
    const mini = document.createElement('a'); mini.className = 'mate-mini'; mini.hidden = true; mini.innerHTML = '<img alt=""><span>' + k + '<br>תואם</span>'; document.body.appendChild(mini);
    const draw = () => {
      const c = now();
      box.querySelector('.mates-in').innerHTML = mt.map((x) => { const v = mateView(x, c); return '<a href="' + esc(v.href) + '"><img src="' + esc(v.img) + '" alt=""><span><b>' + esc(x.name) + '</b><small>' + esc(v.note) + '</small></span><strong>' + priceOf(x) + '</strong></a>'; }).join('');
      const v = mateView(mt[0], c); mini.href = v.href; mini.querySelector('img').src = v.img; mini.setAttribute('aria-label', 'מעבר ל' + mt[0].name + ', ' + v.note);
      if (pop) { pop.querySelector('img').src = v.img; pop.querySelector('.go-mate').href = v.href; pop.querySelector('small').textContent = v.note; }
    };
    draw(); f.querySelectorAll('input[data-label="צבע"]').forEach((r) => r.addEventListener('change', draw));
    let seen = qs('from') === 'set'; try { seen = seen || !!sessionStorage.getItem(KEY); } catch (e) {} if (seen) { mini.hidden = false; return; }
    const shut = (keep) => { if (!pop) return; const inside = pop.contains(document.activeElement); pop.remove(); pop = null; mini.hidden = false; document.removeEventListener('keydown', onEsc); if (keep) try { sessionStorage.setItem(KEY, '1'); } catch (e) {} if (inside) mini.focus({ preventScroll: true }); };
    const onEsc = (e) => { if (e.key === 'Escape') shut(true); };
    let y0 = scrollY; addEventListener('scroll', () => { if (pop && Math.abs(scrollY - y0) > 160) shut(true); }, { passive: true });
    setTimeout(() => {
      const x = mt[0]; y0 = scrollY;
      pop = document.createElement('aside'); pop.className = 'mate-pop'; pop.setAttribute('aria-label', 'יש גם ' + k + ' תואם');
      pop.innerHTML = '<button type="button" class="tool" aria-label="סגירה">' + ico('x') + '</button><img alt=""><div><p role="status">יש גם ' + k + ' באותו עיצוב</p><small></small><a class="btn go-mate">מעבר ל' + k + ', ' + priceOf(x) + '</a></div>';
      document.body.appendChild(pop); draw(); pop.querySelector('button').addEventListener('click', () => shut(true)); pop.querySelector('a').addEventListener('click', () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }); document.addEventListener('keydown', onEsc);
    }, 1200);
  }

  /* ---------- הסידור החי: בונים את סידור ההנצחה על הכריכה עצמה ---------- */
  const EG = { img: 'img/own/saba-engr.webp', ded: 'לע״נ הרב משה ביטון זצ״ל' };
  function builderHtml(p, h) {
    const cols = (p.options.find((g) => g.label === 'צבע הכריכה') || { vals: [] }).vals.map((o) => o.v).filter((c) => CKEY[c]);
    return '<div class="stage" id="stage"><img class="ttl" id="bTtl" src="img/tex/nude-siddur.webp" alt="סידור" width="251" height="117"><div class="art" id="bArt"><img src="' + EG.img + '" alt="דוגמה: הרב משה ביטון זצ״ל, חרוט על הכריכה" width="530" height="498"></div><p class="ded" id="bDed" aria-live="polite">' + EG.ded + '</p></div>' +
      '<form class="sheet" id="bForm" novalidate><div><' + h + ' class="h">זה הסידור שלכם.<br>תכתבו עליו, תחליפו צבע.</' + h + '><p class="lead"><strong>' + ils(p.price) + '</strong>, כולל התמונה וההקדשה.</p></div>' +
      '<div><div class="dots" role="group" aria-label="צבע הכריכה">' + cols.map((c, i) => '<button type="button" data-c="' + c + '" aria-label="' + c + '" aria-pressed="' + !i + '"><i class="tx-' + CKEY[c] + '"></i></button>').join('') + '</div><p class="hint">הצבע: <span id="bCol">' + cols[0] + '</span></p></div>' +
      '<div><label class="q" for="ded">מה לכתוב?</label><textarea id="ded" maxlength="200" rows="2" placeholder="לעילוי נשמת..."></textarea><div class="starts">' + ['לעילוי נשמת', 'לזכר', 'לבר המצווה של'].map((t) => '<button type="button" data-s="' + t + '">' + t + '</button>').join('') + '</div></div>' +
      '<div class="pick"><input type="file" id="photo" accept="image/*" class="sr"><label for="photo" class="btn ghost" id="bPick">לבחור תמונה מהטלפון</label><p class="hint" id="bNote" role="status">על הכריכה רואים עכשיו את סבא שלי, לדוגמה. בתמונה שלכם צריך פנים ברורות ואור טוב.</p></div>' +
      '<div class="ask" id="bAsk" role="alert" hidden></div>' +
      '<div class="go"><div class="pr"><strong>' + ils(p.price) + '</strong><span>ועוד ' + ils(C.shippingPrice) + ' למשלוח</span></div><button type="submit" class="btn">זה הסידור, להמשיך</button><p class="hint">לפני שחורטים שולחים לכם סקיצה לאישור. מגיע ' + C.shippingDays + ', ואפשר לאסוף מאלעד בחינם.' + (p.nusach ? ' הנוסח: ' + esc(p.nusach) + '.' : '') + ' <a href="privacy.html">מה קורה עם התמונה</a></p></div></form>';
  }
  function builder(root, p, h) {
    root.classList.add('bld'); root.innerHTML = builderHtml(p, h);
    const g0 = p.options.findIndex((g) => g.label === 'צבע הכריכה'), cols = p.options[g0].vals.map((o) => o.v);
    const st = { c: cols[0], text: '', photo: '', art: '', key: '', job: null, okBare: false };
    const stage = $('#stage'), art = $('#bArt'), dedEl = $('#ded'), note = $('#bNote'), ask = $('#bAsk'), form = $('#bForm');
    const hold = document.createElement('div');
    const sketch = import(new URL('assets/sketch.js?v=' + SKV, document.baseURI).href).then((m) => Object.assign(m.mount(hold, { cover: st.c, colors: cols, onColor() {} }), { warm: m.warm })).catch((e) => { console.error(e); return null; });
    const mine = () => !!(st.text.trim() || st.photo);
    const save = () => { try { sessionStorage.setItem('tc_draft', JSON.stringify({ c: st.c, text: st.text, photo: st.photo, key: st.key })); } catch (e) { try { sessionStorage.setItem('tc_draft', JSON.stringify({ c: st.c, text: st.text, key: st.key })); } catch (x) {} } };
    const paint = () => {
      const t = st.text.trim(); $('#bDed').textContent = t || (mine() ? '' : EG.ded); $('#bDed').classList.toggle('long', t.length > 45);
      if (st.photo) art.innerHTML = '<img src="' + (st.art || st.photo) + '"' + (st.art ? '' : ' class="raw"') + ' alt="התמונה שלכם, הדמיה על הכריכה">';
      else if (mine()) art.innerHTML = '<label for="photo">כאן תופיע<br>התמונה שלכם</label>';
      else art.innerHTML = '<img src="' + EG.img + '" alt="דוגמה: הרב משה ביטון זצ״ל, חרוט על הכריכה" width="530" height="498">';
      $('#bPick').textContent = st.photo ? 'להחליף תמונה' : 'לבחור תמונה מהטלפון';
    };
    const color = (c) => { st.c = c; const k = skin(c); $('#bTtl').src = 'img/tex/' + k + '-siddur.webp'; $('#bCol').textContent = c; form.querySelectorAll('.dots button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === c)); sketch.then((s) => { if (!s) return; s.setCover(c); if (st.art) { st.art = s.art(); paint(); } }); };
    const text = (t) => { st.text = t; if (dedEl.value !== t) dedEl.value = t; paint(); sketch.then((s) => s && s.setText(t)); };
    async function photo(data) {
      st.photo = data; st.art = ''; ask.hidden = true; paint(); stage.classList.add('busy'); note.textContent = 'מכין סקיצה מהתמונה. זה לוקח כמה שניות.';
      const s = await sketch; let ok = false; if (s) { st.job = s.setPhoto(data); ok = await st.job; }
      if (st.photo !== data) return; stage.classList.remove('busy'); if (ok) st.art = s.art(); paint();
      note.textContent = ok ? 'זו סקיצה ראשונה, להמחשה. את הסקיצה הסופית מכינים ביד ושולחים לכם לאישור.' : 'התמונה נשמרה. לא הצלחנו להציג סקיצה כאן, אבל תקבלו סקיצה לאישור לפני החריטה.';
    }
    form.querySelectorAll('.dots button').forEach((b) => b.addEventListener('click', () => { color(b.dataset.c); save(); }));
    form.querySelectorAll('.starts button').forEach((b) => b.addEventListener('click', () => { const old = st.text.replace(/^(לעילוי נשמת|לזכר|לבר המצווה של)\s*/, ''); text(b.dataset.s + ' ' + old); save(); dedEl.focus(); dedEl.setSelectionRange(st.text.length, st.text.length); }));
    dedEl.addEventListener('input', () => { text(dedEl.value); save(); });
    const ph = $('#photo'); ph.addEventListener('click', () => sketch.then((s) => s && s.warm()));
    ph.addEventListener('change', async () => { const f = ph.files[0]; if (!f) return; let d; try { d = await shrink(f); } catch (e) { note.textContent = 'לא הצלחנו לקרוא את התמונה הזו. אפשר לנסות תמונה אחרת, או לשלוח אותה בוואטסאפ אחרי ההזמנה.'; ph.value = ''; return; } ph.value = ''; stage.scrollIntoView({ block: 'start' }); await photo(d); save(); });
    // חזרה לתיקון מהעגלה, או טיוטה שנשארה
    let draft = null; const ek = qs('edit'); if (ek) { const it = cart.get().find((x) => x.key === ek); if (it) draft = { c: (it.opts || [])[g0], text: it.dedication, photo: it.photo, key: ek }; }
    if (!draft) { try { draft = JSON.parse(sessionStorage.getItem('tc_draft')); if (draft && draft.key && !cart.get().some((x) => x.key === draft.key)) draft.key = ''; } catch (e) {} }
    let c0 = ''; try { c0 = localStorage.getItem('tc_color'); } catch (e) {}
    color(cols.includes(draft && draft.c) ? draft.c : cols.includes(c0) ? c0 : cols[0]);
    if (draft) { st.key = ek ? draft.key : ''; if (draft.text) text(draft.text); if (draft.photo) photo(draft.photo); }
    if (st.key) form.querySelector('button[type=submit]').textContent = 'לשמור את התיקון';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!st.photo && !st.okBare) {
        ask.innerHTML = '<strong>עוד לא בחרתם תמונה.</strong><label for="photo" class="btn">לבחור עכשיו</label><button type="button" class="btn ghost">אשלח אותה אחר כך בוואטסאפ</button>'; ask.hidden = false; ask.scrollIntoView({ block: 'center' });
        ask.querySelector('button').addEventListener('click', () => { st.okBare = true; form.requestSubmit(); }); return;
      }
      const btn = form.querySelector('button[type=submit]'), was = btn.textContent; btn.disabled = true; btn.textContent = 'רגע...';
      let sk = null; if (st.photo) { const s = await sketch; try { if (s) { if (st.job) await st.job; sk = await s.files(); } } catch (x) { console.error(x); } }
      const list = cart.get(), old = list.find((x) => x.key === st.key);
      const item = { key: st.key || Date.now() + '', id: p.id, name: p.name, addons: [], opts: p.options.map((g, i) => (i === g0 ? st.c : g.vals[0].v)), price: p.price, qty: old ? old.qty : 1, option: 'צבע הכריכה: ' + st.c, dedication: st.text.trim(), photo: st.photo, sketch: (sk && sk.cover) || '', sketchWhite: (sk && sk.white) || '', needsPhoto: true, image: 'img/covers/' + CKEY[st.c] + '-2.jpg', live: 1 };
      const next = old ? list.map((x) => (x === old ? item : x)) : list.concat(item);
      let ok = false; for (const drop of [null, 'sketch', 'sketchWhite', 'photo']) { if (drop) item[drop] = ''; try { cart.set(next); ok = true; break; } catch (x) {} }
      if (!ok) { btn.disabled = false; btn.textContent = was; ask.textContent = 'הזיכרון של הדפדפן מלא. אפשר להסיר פריט מהעגלה ולנסות שוב.'; ask.hidden = false; return; }
      try { sessionStorage.removeItem('tc_draft'); } catch (x) {}
      location.href = 'cart.html';
    });
  }
  window.__builderHtml = builderHtml;

  /* ---------- עגלה ---------- */
  const SKV = '202612241520';
  const SWATCH = { 'חום שוקולד': '#5a413a', 'אבן טבעית': '#b9b1a0', 'ניוד פנינה': '#c49a88', 'ורוד': '#df8489', 'תכלת יהלום': '#74b8c0', 'ירוק פיסטוק': '#647f61', 'לבן': '#f3f3f1' };
  const CK = 'cb_cart';
  const cart = { get() { try { return JSON.parse(localStorage.getItem(CK)) || []; } catch (e) { return []; } }, set(v) { try { localStorage.setItem(CK, JSON.stringify(v)); } catch (e) { toast('הדפדפן לא שמר את העגלה. נסו להעלות תמונה קטנה יותר.'); throw e; } updateCount(); } };
  function updateCount() { const el = $('#cartCount'); const n = cart.get().reduce((a, b) => a + b.qty, 0); if (!el) return; el.textContent = n || ''; el.closest('a').setAttribute('aria-label', n ? 'עגלה, ' + n + ' פריטים' : 'עגלה, ריקה'); }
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
      const list = await products();
      const p = list.find((x) => x.id === (C.liveProduct || 'memorial-siddur'));
      if (p && p.options.some((g) => g.label === 'צבע הכריכה')) builder($('#live'), p, 'h1');
      const from = (items) => { const v = items.map((x) => (x.price ? minPrice(x) : 0)).filter(Boolean); return v.length ? 'מ־' + ils(Math.min(...v)) : ''; };
      const rows = (C.homeList || []).map((r) => { const items = list.filter((x) => r.cats.includes(x.category)); return items.length ? '<a href="category.html?' + (r.g ? 'g=' + r.g : 'c=' + encodeURIComponent(r.cats[0])) + '"><span class="name">' + esc(r.name) + '</span><span class="from">' + from(items) + '</span></a>' : ''; }).join('');
      if (rows) { $('#catGrid').className = 'list'; $('#catGrid').innerHTML = rows; }
      $('#catGrid').removeAttribute('aria-busy');
    },
    async category() {
      const all = await products();
      let g = (C.groups || []).find((x) => x.slug === qs('g'));
      let cat = qs('c') || '';
      if (!g && cat) g = groupOf(cat);
      window.__grp = g ? g.slug : '';
      document.querySelectorAll('#menu nav a').forEach((a) => { if (g && a.getAttribute('href') === 'category.html?g=' + g.slug) a.setAttribute('aria-current', 'page'); });
      const subs = g ? categories(all).filter((c) => g.cats.includes(c.name)) : [];
      const q = (qs('q') || '').trim(), norm = (t) => String(t || '').toLowerCase().replace(/["'״׳־-]/g, ' ').replace(/\s+/g, ' ');
      const words = norm(q).split(' ').filter(Boolean).map((w) => (w.length > 3 ? w.replace(/(ים|ות)$/, '') : w));
      const hit = (p) => { const n = norm(p.name + ' ' + p.category), d = norm(p.description); const nm = norm(p.name); return words.every((w) => nm.includes(w)) && nm.startsWith(words[0]) ? 4 : words.every((w) => nm.includes(w)) ? 3 : words.every((w) => n.includes(w)) ? 2 : words.every((w) => n.includes(w) || d.includes(w)) ? 1 : 0; };
      const nus = (p) => { const o = p.options.find((x) => x.label === 'נוסח'); return o ? o.vals.map((v) => v.v) : p.nusach ? [p.nusach] : []; };
      const f = { s: '', max: '', n: '' };
      const wrap = $('#chips'); wrap.insertAdjacentHTML('afterend', '<div class="filters" id="filters" hidden></div>');
      const base = () => (q ? all.map((p) => [hit(p), p]).filter((x, i, a) => x[0] > (a.filter((y) => y[0] > 1).length > 7 ? 1 : 0)).sort((a, b) => b[0] - a[0]).map((x) => x[1]) : cat ? all.filter((p) => p.category === cat) : g ? all.filter((p) => g.cats.includes(p.category)) : []);
      const grid = () => {
        const full = base(); let list = full.filter((p) => (!f.max || (p.price && minPrice(p) <= +f.max)) && (!f.n || nus(p).includes(f.n)));
        let cards = fold(list); if (cards.length === 1) cards = list.map((p) => [p]); if (f.s) cards = cards.slice().sort((a, b) => (minPrice(a[0]) - minPrice(b[0])) * (f.s === 'up' ? 1 : -1));
        $('#catCount').textContent = cards.length ? (cards.length === 1 ? 'דגם אחד' : cards.length + ' דגמים') : '';
        $('#catGrid').innerHTML = cards.length ? cards.map(card).join('') : '<p class="empty" style="grid-column:1/-1">' + (full.length ? 'אין דגם שמתאים לבחירה הזו. <button type="button" class="link-btn" id="clr">להציג הכול</button>' : (q ? 'לא מצאנו "' + esc(q) + '". ' : 'המוצרים כאן יעלו בקרוב. ') + '<a href="' + wa('היי, אני מחפש ' + (q || cat || (g ? g.name : ''))) + '" target="_blank" rel="noopener">כתבו לי בוואטסאפ</a> ואני אבדוק.') + '</p>';
        const cl = $('#clr'); if (cl) cl.addEventListener('click', () => { f.max = f.n = ''; bar(); grid(); });
      };
      const bar = () => {
        const full = base(), box = $('#filters'); box.hidden = fold(full).length < 8; if (box.hidden) { f.s = f.max = f.n = ''; return; }
        const pr = full.filter((p) => p.price).map(minPrice), steps = [50, 100, 200, 300, 500, 1000].filter((v) => v > Math.min(...pr) && v < Math.max(...pr)), ns = [...new Set(full.flatMap(nus))];
        const sel = (k, l, o) => '<label>' + l + '<select data-f="' + k + '">' + o.map(([v, t]) => '<option value="' + esc(v) + '"' + (f[k] === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>';
        box.innerHTML = (steps.length ? sel('max', 'עד כמה?', [['', 'הכול']].concat(steps.map((v) => [v, 'עד ' + ils(v)]))) : '') + (ns.length > 1 ? sel('n', 'נוסח', [['', 'הכול']].concat(ns.map((v) => [v, v]))) : '') + sel('s', 'סדר', [['', 'רגיל'], ['up', 'מהזול'], ['down', 'מהיקר']]);
      };
      $('.cat-page').addEventListener('change', (e) => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value; grid(); } });
      const render = () => {
        const title = q ? 'חיפוש: ' + q : cat || (g ? g.name : 'קטגוריה');
        document.title = title + ' | ' + C.siteName; $('#catTitle').textContent = title;
        $('#crumbName').innerHTML = g && cat ? '<a href="category.html?g=' + g.slug + '">' + esc(g.name) + '</a> / ' + esc(cat) : esc(title);
        $('#chips').innerHTML = subs.length > 1 ? '<a href="category.html?g=' + g.slug + '" data-c=""' + (cat ? '' : ' aria-current="true"') + '>הכול</a>' + subs.map((c) => '<a href="category.html?c=' + encodeURIComponent(c.name) + '" data-c="' + esc(c.name) + '"' + (c.name === cat ? ' aria-current="true"' : '') + '>' + esc(c.name) + '</a>').join('') : '';
        f.s = f.max = f.n = ''; bar(); grid();
      };
      if (q) { $('.cat-page .sec-head').insertAdjacentHTML('afterend', findForm('cq', q)); }
      $('#chips').addEventListener('click', (e) => { const a = e.target.closest('a[data-c]'); if (!a) return; e.preventDefault(); cat = a.dataset.c; history.replaceState(null, '', a.getAttribute('href')); render(); const cur = $('#chips [aria-current]'); if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' }); });
      render();
    },
    async product() {
      const p = (await products()).find((x) => x.id === qs('id'));
      const root = $('#prod');
      if (!p) { root.innerHTML = '<div class="prose"><h1>המוצר לא נמצא</h1><p><a href="index.html">חזרה לדף הבית</a></p></div>'; return; }
      document.title = p.name + ' | ' + C.siteName;
      $('#crumbCat').textContent = p.category; $('#crumbCat').href = 'category.html?c=' + encodeURIComponent(p.category); $('#crumbName').textContent = famOf(p) ? tone(p) : p.name;
      if (yes(p.photo) && p.options.length && p.options.every((g) => g.label === 'צבע הכריכה')) {
        $('#main').classList.add('b-page'); root.innerHTML = '<div id="live"></div><section class="on"><h2>עוד עבודות</h2><div class="work" id="pw"></div><p class="more"><a href="gallery.html">לכל העבודות</a></p></section>'; root.querySelector('.on').style.cssText = 'background:var(--tex);color:var(--on)';
        $('#pw').innerHTML = p.images.slice(1, 3).map((u) => '<figure><img src="' + esc(u) + '" alt="' + esc(p.name) + ', עבודה שעשינו" loading="lazy"></figure>').join(''); builder($('#live'), p, 'h1'); return;
      }
      const sib = famOf(p) ? (await products()).filter((x) => famOf(x) === famOf(p)) : [];
      const mt = mates(p, await products()), mk = [...new Set(mt.map(kind))].join(' ו');
      const photoAddon = p.addons.some((a) => a.flag === 'תמונה');
      const sizeGuide = (q) => !q.sizeGuide ? '' : '<details class="size-guide"><summary>איזו מידה מתאימה לי?</summary><table><thead><tr><th scope="col">מידה</th><th scope="col">גודל בס"מ</th><th scope="col">גובה מתאים</th></tr></thead><tbody>' + q.sizeGuide.split('|').map((r) => { const c = r.split(','); return '<tr><th scope="row">' + esc(c[0]) + '</th><td dir="ltr">' + esc(c[1]) + '</td><td>' + esc(c[2]) + '</td></tr>'; }).join('') + '</tbody></table><p>המידות משוערות ויכולות להשתנות מעט. מתלבטים? כתבו לנו גובה בוואטסאפ ונעזור לבחור.</p></details>';
      const showPreview = yes(p.dedication) || yes(p.photo) || photoAddon;
      const addonsHtml = p.addons.length ? '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lbl" style="font-weight:700;margin-bottom:6px">תוספות</legend>' + p.addons.map((a, i) => '<div class="addon"><label class="chk"><input type="checkbox" data-ai="' + i + '"><span>' + esc(a.name) + ' <b>(' + (!a.price ? 'כלול במחיר' : '+' + ils(a.price) + (a.flag === 'לאות' ? ' לאות' : '')) + ')</b></span></label>' + (a.flag === 'טקסט' || a.flag === 'לאות' ? '<input type="text" class="addon-txt" data-ai="' + i + '" hidden maxlength="40" aria-label="' + esc(a.name) + ' – הטקסט" placeholder="' + (a.flag === 'לאות' ? 'השם לרקמה (המחיר לפי מספר האותיות)' : 'מה לכתוב?') + '">' : '') + '</div>').join('') + '</fieldset>' : '';
      const opts = p.options.map((g, gi) => '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lbl" style="font-weight:700;margin-bottom:6px">' + esc(g.label) + '</legend><div class="pills">' + g.vals.map((o, i) => '<label><input type="radio" name="opt' + gi + '" data-label="' + esc(g.label) + '" value="' + esc(o.v) + '" data-add="' + o.add + '"' + (i || (MUST.includes(g.label) && g.vals.length > 1) ? '' : ' checked') + '><span>' + (g.label === 'צבע הכריכה' && SWATCH[o.v] ? '<i class="sw" style="background:' + SWATCH[o.v] + '"></i>' : '') + esc(o.v) + (g.label === 'מידה' && p.price && !p.options.some((x) => x.label === 'רקמה') ? '&nbsp;<b>' + ils(p.price + o.add) + '</b>' : o.add ? '&nbsp;<b>(' + sgn(o.add) + ')</b>' : '') + '</span></label>').join('') + '</div>' + (g.label === 'מידה' ? sizeGuide(p) : '') + '</fieldset>').join('');
      const gal = p.images.length ? '<div class="media' + (fullImg(p) ? ' cover' : '') + '" id="mainImg"><img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '"></div>' + (p.images.length > 1 ? '<div class="thumbs">' + p.images.map((u, i) => '<button type="button" aria-label="תמונה ' + (i + 1) + '" aria-pressed="' + !i + '" data-u="' + esc(u) + '"><img src="' + esc(u) + '" alt=""></button>').join('') + '</div>' : '') : media(p);
      root.innerHTML =
        '<div class="gallery">' + (showPreview ? '<div id="sketch" class="sketch"' + (yes(p.photo) ? '' : ' hidden') + '></div>' + (p.images.length && yes(p.photo) ? '<h2 class="sk-h">דוגמאות של עבודות</h2>' : '') + gal : gal) + '</div>' +
        '<form class="pinfo" id="addForm" novalidate><h1>' + esc(sib.length > 1 ? famOf(p) : p.name) + '</h1><div class="price" id="pPrice" aria-live="polite">' + (p.price ? (varies(p) ? 'מ־' + ils(minPrice(p)) : ils(p.price)) : esc(p.priceText || 'מחיר בפנייה')) + '</div>' + (p.price ? '<div class="price-break" id="pBreak">+ משלוח ' + ils(C.shippingPrice) + ' לכל הארץ</div>' : '') +
        (showPreview ? '<div class="order-steps" role="group" aria-label="שלבי ההזמנה"><span>1. בוחרים אפשרויות</span><span>2. הקדשה ותמונה</span><span>3. סקיצה לאישור</span></div>' : '') +
        (sib.length > 1 ? '<div class="field"><span class="lbl">הצבע: ' + esc(tone(p)) + '</span><div class="sibs">' + sib.map((x) => '<a href="' + esc(purl(x)) + '" aria-label="' + esc(tone(x)) + '"' + (x.id === p.id ? ' aria-current="true"' : '') + '><img src="' + esc(x.images[0]) + '" alt=""></a>').join('') + '</div></div>' : '') +
        (p.nusach ? '<div><strong>נוסח:</strong> ' + esc(p.nusach) + '</div>' : '') +
        (p.description ? '<p class="desc">' + esc(p.description) + '</p>' : '') + (mt.length ? '<section class="mates" id="mates" aria-labelledby="matesH"><h2 id="matesH">יש גם ' + mk + ' באותו עיצוב</h2><div class="mates-in"></div></section>' : '') + opts + addonsHtml +
        (yes(p.dedication) || photoAddon ? '<div class="field" id="dedField"' + (yes(p.dedication) ? '' : ' hidden') + '><label for="ded">טקסט ההקדשה</label><textarea id="ded" maxlength="200" placeholder="לדוגמה: לעילוי נשמת סבא היקר..."></textarea><small>עד 200 תווים. אפשר לכתוב כמה שורות.</small></div>' : '') +
        (yes(p.photo) || photoAddon ? '<div class="field" id="photoField"' + (yes(p.photo) ? '' : ' hidden') + '><span class="lbl">תמונה לחריטה</span><input type="file" id="photo" accept="image/*" class="sr"><label for="photo" class="btn ghost" id="photoLbl" style="font-weight:500">בחירת תמונה מהטלפון</label><small>תמונה ברורה של הפנים, באור טוב. אם צריך תמונה אחרת, נחזור אליך. התמונה נשלחת אלינו רק עם ההזמנה, לצורך הכנת החריטה. <a href="privacy.html">פרטיות</a></small></div>' : '') +
        (yes(p.custom) ? '<a class="btn" href="' + wa('היי, אני רוצה טלית בעיצוב אישי, ראיתי באתר את ' + p.name) + '" target="_blank" rel="noopener">ספרו לנו מה תרצו, בוואטסאפ</a><p class="err" id="addErr" role="alert"></p><div hidden>' : '<div>') +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="qty"><button type="button" data-d="-1" aria-label="הפחתת כמות">−</button><input id="qty" type="text" inputmode="numeric" value="1" aria-label="כמות"><button type="button" data-d="1" aria-label="הוספת כמות">+</button></div>' +
        '<button class="btn" type="submit">להוסיף לעגלה</button></div></div>' + (yes(p.custom) ? '' : '<p class="err" id="addErr" role="alert"></p>') +
        '<ul class="trust">' + ((yes(p.photo) || p.addons.some((a) => a.flag === 'תמונה')) ? '<li>בחריטת תמונה: סקיצה לאישור שלך לפני החריטה</li>' : '') + '<li>משלוח ' + C.shippingPrice + ' ₪ לכל הארץ, ' + C.shippingDays + '</li><li>או איסוף עצמי באלעד, חינם ובתיאום מראש</li><li>שאלות? <a href="' + wa('היי, יש לי שאלה על ' + p.name) + '" target="_blank" rel="noopener">וואטסאפ ' + C.phoneDisplay + '</a></li></ul></form>';
      const f = $('#addForm');
      if (p.price) { const bar = document.createElement('div'); bar.className = 'sticky-buy'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'הוספה מהירה לעגלה'); bar.innerHTML = '<b id="stickyPrice">' + (varies(p) ? 'מ־' + ils(minPrice(p)) : ils(p.price)) + '</b><button type="button" class="btn">להוסיף לעגלה</button>'; document.body.appendChild(bar); document.body.classList.add('has-sticky'); const sbtn = f.querySelector('button[type=submit]'); bar.querySelector('button').addEventListener('click', () => { if (f.requestSubmit) f.requestSubmit(sbtn); else sbtn.click(); setTimeout(() => { const er = $('#addErr'); if (er && er.textContent) er.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); }); if ('IntersectionObserver' in window) new IntersectionObserver((e) => { bar.hidden = e[0].isIntersecting; }).observe(sbtn); }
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
      const refresh = () => { const fromNow = p.price + p.options.reduce((a, g, gi) => { const r = f.querySelector('input[name="opt' + gi + '"]:checked'); return a + (r ? Number(r.dataset.add) : Math.min(...g.vals.map((o) => o.add))); }, 0); const ch = calcAddons(); const oa = optAdd(); const tot = p.price + oa + ch.reduce((x, y) => x + y.price, 0); if (p.price && open().length) { const t = 'מ־' + ils(fromNow); if (varies(p)) { $('#pPrice').textContent = openPriced() ? t : ils(tot); const s0 = $('#stickyPrice'); if (s0) s0.textContent = openPriced() ? 'מ־' + ils(fromNow) : ils(tot); } } else if (p.price && varies(p)) { $('#pPrice').textContent = ils(tot); $('#pBreak').textContent = '+ משלוח ' + ils(C.shippingPrice) + ' לכל הארץ'; const s1 = $('#stickyPrice'); if (s1) s1.textContent = ils(tot); } else if (p.price) { $('#pPrice').textContent = ils(tot); $('#pBreak').textContent = (ch.some((a) => a.price) || oa ? ils(p.price) + ' מחיר בסיס' + (oa ? (oa < 0 ? ' − ' : ' + ') + ils(Math.abs(oa)) + ' לפי הבחירה' : '') + ch.filter((a) => a.price).map((a) => ' + ' + ils(a.price) + ' ' + a.name).join('') + ' · ' : '') + 'משלוח ' + ils(C.shippingPrice) + ' לכל הארץ'; const sb = $('#stickyPrice'); if (sb) sb.textContent = ils(tot); } const pf = $('#photoField'); if (pf && !yes(p.photo)) pf.hidden = !ch.some((a) => a.flag === 'תמונה'); const sb2 = $('#sketch'); if (sb2 && !yes(p.photo)) sb2.hidden = !ch.some((a) => a.flag === 'תמונה'); const df = $('#dedField'); if (df && !yes(p.dedication)) df.hidden = !ch.some((a) => a.flag === 'תמונה'); };
      f.querySelectorAll('input[type=checkbox][data-ai]').forEach((cb) => cb.addEventListener('change', () => { const tx = f.querySelector('.addon-txt[data-ai="' + cb.dataset.ai + '"]'); if (tx) { tx.hidden = !cb.checked; if (cb.checked) tx.focus(); } refresh(); }));
      f.querySelectorAll('.addon-txt').forEach((tx) => tx.addEventListener('input', refresh));
      f.querySelectorAll('input[type=radio][data-label]').forEach((r) => r.addEventListener('change', () => { showColor(r.value); refresh(); }));
      const want = qs('color'); if (want) { const r = [...f.querySelectorAll('input[data-label="צבע"]')].find((x) => x.value === want); if (r) r.checked = true; }
      f.querySelectorAll('input[type=radio][data-label]:checked').forEach((r) => showColor(r.value));
      if (mt.length) matesUi(p, mt, mk, f);
      let photoData = '', skJob = null;
      const ph = $('#photo');
      if (ph) { ph.addEventListener('click', () => sketch.then((s) => s && s.warm())); ph.addEventListener('change', async () => {
        const file = ph.files[0]; if (!file) return;
        try { photoData = await shrink(file); } catch (e) { $('#addErr').textContent = 'לא הצלחנו לקרוא את התמונה. נסו תמונה אחרת.'; return; }
        $('#addErr').textContent = ''; $('#photoLbl').textContent = 'התמונה נבחרה (להחלפה לחצו כאן)';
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
        toast('נוסף לעגלה'); if (!$('#toCart')) f.querySelector('button[type=submit]').insertAdjacentHTML('afterend', '<a class="btn ghost" id="toCart" href="cart.html">לעגלה ולתשלום</a>');
        f.querySelector('button[type=submit]').textContent = 'נוסף להוסיף עוד אחד?';
      });
    },
    cart() {
      const pickup = () => { const r = document.querySelector('#orderForm input[name=delivery]:checked'); return !!r && r.value === 'איסוף עצמי'; };
      const shipCost = () => (pickup() ? 0 : C.shippingPrice);
      const render = () => {
        const items = cart.get();
        const wrap = $('#cartItems');
        if (!items.length) { wrap.innerHTML = '<div class="empty">עוד אין כאן כלום. <a href="index.html">להתחיל סידור</a> או <a href="category.html?g=siddurim">לראות את כל הסידורים</a></div>'; $('#checkout').hidden = true; return; }
        $('#checkout').hidden = false; $('main h1').textContent = items.some((x) => x.dedication) ? 'הכול כתוב נכון?' : 'העגלה שלכם';
        wrap.innerHTML = items.map((it) => '<div class="citem"><div class="media">' + (it.sketch || it.photo ? '<img src="' + (it.sketch || it.photo) + '" alt="' + (it.sketch ? 'סקיצה להמחשה' : 'התמונה לחריטה') + '">' : it.image ? '<img src="' + esc(it.image) + '" alt="">' : placeholder(it.name)) + '</div><div class="body"><div class="row"><strong>' + esc(it.name) + '</strong><span>' + ils(it.price * it.qty) + '</span></div>' +
          '<div class="extra">' + [it.option && esc(it.option), ...(it.addons || []).map((a) => '+ ' + esc(a.name) + (a.text ? ' "' + esc(a.text) + '"' : '') + ' (' + (a.price ? ils(a.price) : 'כלול') + ')'), it.needsPhoto && (it.photo ? 'התמונה צורפה' : 'התמונה עוד לא צורפה, אפשר לשלוח אחר כך בוואטסאפ')].filter(Boolean).join('\n') + '</div>' +
          '<div class="row"><div class="qty"><button type="button" data-k="' + it.key + '" data-d="-1" aria-label="הפחתת כמות: ' + esc(it.name) + '">−</button><input type="text" value="' + it.qty + '" aria-label="כמות: ' + esc(it.name) + '" readonly><button type="button" data-k="' + it.key + '" data-d="1" aria-label="הוספת כמות: ' + esc(it.name) + '">+</button></div><button class="link-btn" data-rm="' + it.key + '" aria-label="הסרה: ' + esc(it.name) + '">הסרה</button></div></div>' + (it.dedication || it.live ? '<div class="engr"><div><small>זה מה שייחרט, אות באות:</small><strong>' + (it.dedication ? esc(it.dedication) : 'בלי הקדשה') + '</strong></div>' + (it.live ? '<a href="product.html?id=' + encodeURIComponent(it.id) + '&edit=' + it.key + '" aria-label="לתקן את הסידור">לתקן</a>' : '') + '</div>' : '') + '</div>').join('');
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
