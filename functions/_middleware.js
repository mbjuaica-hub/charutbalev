// מוסיף כותרת, תיאור, קנוני ו-OG לעמודי מוצר וקטגוריה כבר בצד השרת (לגוגל ולשיתוף בוואטסאפ)
const SITE = 'https://tfilacharuta.co.il';
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : s; };
const GROUPS = { siddurim: 'סידורים', tehillim: 'תהילים', machzorim: 'מחזורים וחומשים', tallit: 'טליתות', bags: 'תפילין ותיקים לטלית ולתפילין', gifts: 'מזוזות ומתנות' };

// המחלקות והקטגוריות שלהן. לשמור זהה ל-groups ב-assets/config.js
const CATS = {
  siddurim: ['סידורים בהנצחה אישית', 'סידורים מעור', 'סידורים מדמוי עור', 'סידורים מעוצבים', 'סידורים בעיצוב מודרני', 'סידורים מבד קורדרוי', 'סידורים בכריכה רכה'],
  tehillim: ['תהילים מעור', 'תהילים מדמוי עור'],
  machzorim: ['סט מחזורים', 'מחזורים מעור', 'מחזורים דמוי עור', 'חומשים'],
  tallit: ['טליתות מעוצבות', 'טליתות', 'עטרות לטלית'],
  bags: ['סטים לבר מצווה', 'תיקי טלית ותפילין', 'תפילין'],
  gifts: ['מזוזות', 'ארנקים']
};
const yes = (v) => /^(כן|yes|true|1|v|✓)$/i.test(String(v || '').trim());
const catUrl = (c) => 'category?c=' + encodeURIComponent(c);
const imgOf = (p) => String(p.image || '').trim();
const shown = (list) => list.filter((p) => p.name && imgOf(p) && (!p.active || yes(p.active)));
// מחיר התחלתי, כולל האפשרות הזולה בכל בחירה
function priceText(p) {
  const base = Number(String(p.price || '').replace(/[^\d.]/g, '')) || 0;
  if (!base) return p.priceText || 'מחיר בפנייה';
  let min = base, varies = false;
  for (const g of String(p.options || '').split(';').filter((x) => x.trim())) {
    const adds = g.slice(g.indexOf('=') + 1).split('|').map((x) => { const m = x.match(/\+\s*(\d+)\s*$/), d = x.match(/\s-(\d+)\s*$/); return m ? +m[1] : d ? -d[1] : 0; });
    min += Math.min(...adds); if (adds.some(Boolean)) varies = true;
  }
  return (varies ? 'החל מ־' : '') + '₪' + min.toLocaleString('en-US');
}
// תוכן ראשוני לגוגל ולכלי חיפוש. הדפדפן מחליף אותו בגרסה המלאה, עם אותם מוצרים ומחירים
const cardHtml = (p) => '<a class="card" href="product?id=' + encodeURIComponent(p.id) + '"><div class="media"><img src="' + esc(imgOf(p)) + '" alt="' + esc(p.name) + '" loading="lazy"></div><div class="info"><span class="name">' + esc(p.name) + '</span><span class="price">' + esc(priceText(p)) + '</span></div></a>';
function productHtml(p, list) {
  const opts = String(p.options || '').split(';').filter((g) => g.includes('=')).map((g) => { const k = g.indexOf('='); return '<li>' + esc(g.slice(0, k).trim()) + ': ' + g.slice(k + 1).split('|').map((x) => esc(x.replace(/\s*\+\s*\d+\s*$/, '').replace(/\s-\d+\s*$/, '').trim())).join(', ') + '</li>'; }).join('');
  const more = list.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 6).map((x) => '<li><a href="product?id=' + encodeURIComponent(x.id) + '">' + esc(x.name) + '</a></li>').join('');
  return '<div class="gallery"><div class="media"><img src="' + esc(imgOf(p)) + '" alt="' + esc(p.name) + '"></div></div><div class="pinfo"><h1>' + esc(p.name) + '</h1><div class="price">' + esc(priceText(p)) + '</div>' + (p.nusach ? '<div><strong>נוסח:</strong> ' + esc(p.nusach) + '</div>' : '') + '<p class="desc">' + esc(p.description) + '</p>' + (opts ? '<ul>' + opts + '</ul>' : '') + '<p>משלוח לכל הארץ ב־30 ₪, עד 10 ימי עסקים. איסוף עצמי באלעד בחינם, בתיאום מראש. וואטסאפ: 053-957-0987</p>' + (more ? '<h2>עוד ב' + esc(p.category) + '</h2><ul>' + more + '</ul>' : '') + '</div>';
}
class Inner { constructor(h) { this.h = h; } element(el) { el.setInnerContent(this.h, { html: true }); } }

class Attr { constructor(attr, val) { this.a = attr; this.v = val; } element(el) { el.setAttribute(this.a, this.v); } }
class Text { constructor(t) { this.t = t; } element(el) { el.setInnerContent(this.t); } }
class Append { constructor(h) { this.h = h; } element(el) { el.append(this.h, { html: true }); } }

// תמונות שהוסרו מהאתר: חוסמים גם גישה ישירה אליהן
const REMOVED = new Set(['/img/own/gal-ofer.jpg', '/img/own/gal-zug.jpg']);

// קובצי אימות של Google Search Console: מוגשים ישירות, בלי ההפניה שמורידה את .html. לא להסיר
const GOOGLE_VERIFY = new Set(['/google77e971627ef3d7e4.html', '/googlef08d29114909cdcd.html']);

export async function onRequest(ctx) {
  const path = new URL(ctx.request.url).pathname;
  if (GOOGLE_VERIFY.has(path)) return new Response('google-site-verification: ' + path.slice(1), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  // כתובות מפה שהוקלדו בטעות ב-Search Console (S גדולה, xmi) מקבלות את המפה האמיתית
  if (/^\/sitemap\.xm[li]$/i.test(path) && path !== '/sitemap.xml') return ctx.env.ASSETS.fetch(new URL('/sitemap.xml', ctx.request.url));
  if (REMOVED.has(new URL(ctx.request.url).pathname)) return new Response('Gone', { status: 410, headers: { 'Cache-Control': 'no-store' } });
  // הדפים האלה נבנים כאן מהמוצרים, אז לא מחזירים "לא השתנה" לפי הקובץ המקורי
  const dynamic = /^\/(product|category|index)?(\.html)?$/.test(path);
  let req = ctx.request;
  if (dynamic) { const h = new Headers(req.headers); h.delete('If-None-Match'); h.delete('If-Modified-Since'); req = new Request(req, { headers: h }); }
  let res = await ctx.next(req);
  if (dynamic) { res = new Response(res.body, res); res.headers.delete('ETag'); res.headers.delete('Last-Modified'); }
  const url = new URL(ctx.request.url);
  const p = url.pathname.replace(/\.html$/, '');
  const home = p === '/' || p === '/index';
  if (!(p === '/product' || p === '/category' || home)) return res;
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  try {
    const raw = await (await ctx.env.ASSETS.fetch(new URL('/data/products.json', url))).json();
    const all = shown(Array.isArray(raw) ? raw : raw.products || []);
    if (home) {
      const depts = Object.entries(CATS).map(([g, cats]) => { const n = all.filter((x) => cats.includes(x.category)); return n.length ? '<a class="card" href="category?g=' + g + '"><div class="info"><span class="name">' + esc(GROUPS[g]) + '</span></div></a>' : ''; }).join('');
      return new HTMLRewriter().on('#catGrid', new Inner(depts)).on('#featGrid', new Inner(all.filter((x) => yes(x.featured)).map(cardHtml).join(''))).transform(res);
    }
    const extra = [];
    let title, desc, canon, img = SITE + '/img/own/hero.jpg', ld = '';
    if (p === '/product') {
      const id = url.searchParams.get('id'); if (!id) return res;
      const it = all.find((x) => String(x.id) === id);
      if (!it) return new Response(res.body, { status: 404, headers: res.headers });
      extra.push(['#prod', new Inner(productHtml(it, all))], ['#crumbCat', new Text(it.category)], ['#crumbCat', new Attr('href', catUrl(it.category))], ['#crumbName', new Text(it.name)]);
      const price = Number(String(it.price || '').replace(/[^\d.]/g, '')) || 0;
      title = cut(it.name, 55) + (price ? ' · ' + price + ' ₪' : '') + ' | תפילה חרוטה';
      desc = cut((it.description || it.name) + '. משלוח לכל הארץ.', 158);
      canon = SITE + '/product?id=' + encodeURIComponent(id);
      const im = String(it.images || it.image || '').split(/[,|\s]+/).filter(Boolean)[0];
      if (im) img = im.startsWith('http') ? im : SITE + '/' + im.replace(/^\//, '');
      ld = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: it.name, description: cut(it.description || it.name, 300), image: img, sku: String(it.id), category: it.category, brand: { '@type': 'Brand', name: 'תפילה חרוטה' }, offers: price ? { '@type': 'Offer', priceCurrency: 'ILS', price, availability: 'https://schema.org/InStock', url: canon } : undefined }).replace(/</g, '\\u003c') + '</script>';
    } else {
      const g = url.searchParams.get('g'), c = url.searchParams.get('c');
      const name = c || GROUPS[g]; if (!name) return res;
      const items = all.filter((x) => (c ? x.category === c : (CATS[g] || []).includes(x.category)));
      const grp = g || Object.keys(CATS).find((k) => CATS[k].includes(c));
      const subs = (CATS[grp] || []).filter((x) => all.some((y) => y.category === x));
      extra.push(['#catTitle', new Text(name)], ['#crumbName', new Text(name)], ['#catGrid', new Inner(items.map(cardHtml).join(''))]);
      if (items.length) extra.push(['#catCount', new Text(items.length === 1 ? 'פריט אחד' : items.length + ' פריטים')]);
      if (subs.length > 1) extra.push(['#chips', new Inner(subs.map((x) => '<a href="' + catUrl(x) + '">' + esc(x) + '</a>').join(''))]);
      title = name + ' | תפילה חרוטה';
      desc = cut(name + ' באתר תפילה חרוטה. מחירים, צבעים ואפשרויות להתאמה אישית, תשלום מאובטח ומשלוח לכל הארץ.', 158);
      if (c === 'טליתות מעוצבות') {
        title = 'טליתות מעוצבות עם רקמה: מגן דוד, אש ועיצוב אישי | תפילה חרוטה';
        desc = 'טליתות מעוצבות עם רקמה גדולה בגב: מגן דוד, אש ועיצוב אישי. אפשר להוסיף עטרה ופינות רקומות. משלוח לכל הארץ.';
      }
      if (c === 'טליתות') {
        title = 'טליתות צמר וכותנה: מוסף, למנצח, ישתבח, הלל | תפילה חרוטה';
        desc = 'טליתות צמר וטליתות כותנה במגוון צבעים ומידות, עם קשירה ספרדית או אשכנזית. תשלום מאובטח ומשלוח לכל הארץ.';
      }
      if (c === 'תפילין') {
        title = 'תפילין בהמה גסה ובהמה דקה | תפילה חרוטה';
        desc = 'תפילין בהמה גסה ותפילין בהמה דקה, עם הסבר ברור על ההבדל. תשלום מאובטח ומשלוח לכל הארץ.';
      }
      canon = SITE + '/category?' + (c ? 'c=' + encodeURIComponent(c) : 'g=' + encodeURIComponent(g));
    }
    const rw = new HTMLRewriter();
    for (const [sel, h] of extra) rw.on(sel, h);
    return rw
      .on('title', new Text(title))
      .on('meta[name="description"]', new Attr('content', desc))
      .on('meta[property="og:title"]', new Attr('content', title))
      .on('meta[property="og:description"]', new Attr('content', desc))
      .on('meta[property="og:image"]', new Attr('content', img))
      .on('head', new Append('<link rel="canonical" href="' + esc(canon) + '">\n<meta property="og:url" content="' + esc(canon) + '">\n' + ld))
      .transform(res);
  } catch (e) { return res; }
}
