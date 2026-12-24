// מוסיף כותרת, תיאור, קנוני ו-OG לעמודי מוצר וקטגוריה כבר בצד השרת (לגוגל ולשיתוף בוואטסאפ)
const SITE = 'https://tfilacharuta.co.il';
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : s; };
const GROUPS = { siddurim: 'סידורים', tehillim: 'תהילים', machzorim: 'מחזורים וחומשים', tallit: 'טליתות', bags: 'תפילין ותיקים לטלית ולתפילין', gifts: 'מזוזות ומתנות' };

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
  const res = await ctx.next();
  const url = new URL(ctx.request.url);
  const p = url.pathname.replace(/\.html$/, '');
  if (!(p === '/product' || p === '/category')) return res;
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  try {
    let title, desc, canon, img = SITE + '/img/own/hero.jpg', ld = '';
    if (p === '/product') {
      const id = url.searchParams.get('id'); if (!id) return res;
      const list = await (await ctx.env.ASSETS.fetch(new URL('/data/products.json', url))).json();
      const it = (Array.isArray(list) ? list : list.products || []).find((x) => String(x.id) === id);
      if (!it) return res;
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
    return new HTMLRewriter()
      .on('title', new Text(title))
      .on('meta[name="description"]', new Attr('content', desc))
      .on('meta[property="og:title"]', new Attr('content', title))
      .on('meta[property="og:description"]', new Attr('content', desc))
      .on('meta[property="og:image"]', new Attr('content', img))
      .on('head', new Append('<link rel="canonical" href="' + esc(canon) + '">\n<meta property="og:url" content="' + esc(canon) + '">\n' + ld))
      .transform(res);
  } catch (e) { return res; }
}
