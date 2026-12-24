// יוצר דף תשלום מאובטח ב-SUMIT. המחיר מחושב כאן מחדש מקובץ המוצרים, לא מהדפדפן.
// משתני סביבה ב-Cloudflare: SUMIT_COMPANY_ID, SUMIT_API_KEY (סודי), אופציונלי SHIPPING_PRICE, MAX_PAYMENTS
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const num = (v) => Number(String(v || '').replace(/[^\d.]/g, '')) || 0;

function parse(p) {
  const options = (p.options || '').split(';').map((g) => g.trim()).filter(Boolean).map((g) => {
    const k = g.indexOf('=');
    return (k > -1 ? g.slice(k + 1) : g).split('|').map((x) => x.trim()).filter(Boolean).map((x) => {
      const m = x.match(/^(.*?)\s*\+\s*(\d+)\s*(?:₪|ש"?ח)?$/);
      if (m) return { v: m[1].trim(), add: Number(m[2]) };
      const d = x.match(/^(.*\S)\s+-(\d+)$/);
      return d ? { v: d[1], add: -Number(d[2]) } : { v: x, add: 0 };
    });
  });
  const addons = (p.addons || '').split('|').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [n, pr, fl] = s.split(':').map((x) => (x || '').trim());
    return { name: n, price: num(pr), flag: fl || '' };
  });
  const labels = (p.options || '').split(';').map((g) => g.trim()).filter(Boolean).map((g) => g.slice(0, Math.max(0, g.indexOf('='))).trim());
  return { id: p.id, name: p.name, price: num(p.price), options, labels, addons };
}

export async function onRequestPost({ request, env }) {
  if (!env.SUMIT_COMPANY_ID || !env.SUMIT_API_KEY) return json({ ok: false, error: 'not-configured' }, 503);
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'bad-request' }, 400); }
  const origin = new URL(request.url).origin;
  const list = await (await env.ASSETS.fetch(new URL('/data/products.json', origin))).json();
  const byId = Object.fromEntries(list.map((p) => [p.id, parse(p)]));
  const letters = (t) => (String(t || '').match(/\p{L}/gu) || []).length;

  const items = [];
  for (const it of (body.items || []).slice(0, 30)) {
    const p = byId[it.id];
    if (!p || !p.price) return json({ ok: false, error: 'unknown-item' }, 400);
    let unit = p.price;
    const chosen = Array.isArray(it.opts) ? it.opts : [];
    // ברקמה, במידה ובקשירה אין ברירת מחדל: בלי בחירה תקינה לא יוצרים תשלום
    if (p.options.some((g, gi) => g.length > 1 && ['רקמה', 'מידה', 'קשירה', 'נוסח', 'נוסח הכתב', 'יד ההנחה', 'תפילין'].includes(p.labels[gi]) && !g.some((x) => x.v === chosen[gi]))) return json({ ok: false, error: 'missing-option' }, 400);
    p.options.forEach((g, gi) => { const o = g.find((x) => x.v === chosen[gi]) || g[0]; unit += o ? o.add : 0; });
    const extra = [];
    for (const a of (it.addons || [])) {
      const def = p.addons.find((x) => x.name === a.name);
      if (!def) continue;
      unit += def.flag === 'לאות' ? def.price * letters(a.text) : def.price;
      extra.push(def.name);
    }
    const qty = Math.min(20, Math.max(1, parseInt(it.qty) || 1));
    items.push({ Item: { Name: p.name.slice(0, 100) }, Description: [chosen.filter(Boolean).join(', '), extra.join(', ')].filter(Boolean).join(' | ').slice(0, 200) || null, Quantity: qty, UnitPrice: unit });
  }
  if (!items.length) return json({ ok: false, error: 'empty' }, 400);
  const pickup = body.delivery === 'pickup';
  const ship = pickup ? 0 : env.SHIPPING_PRICE !== undefined ? num(env.SHIPPING_PRICE) : 30;
  if (ship) items.push({ Item: { Name: 'משלוח' }, Quantity: 1, UnitPrice: ship });

  const orderNo = String(body.orderNo || '').replace(/[^\w-]/g, '').slice(0, 30);
  const c = body.customer || {};
  const payload = {
    Credentials: { CompanyID: Number(env.SUMIT_COMPANY_ID), APIKey: env.SUMIT_API_KEY },
    Customer: { Name: String(c.name || 'לקוח אתר').slice(0, 80), Phone: String(c.phone || '').slice(0, 20) || null, EmailAddress: String(c.email || '').slice(0, 100) || null, City: String(c.city || '').slice(0, 50) || null, Address: String(c.address || '').slice(0, 120) || null },
    Items: items,
    VATIncluded: true,
    RedirectURL: origin + '/thanks.html?paid=1',
    CancelRedirectURL: origin + '/thanks.html?cancel=1',
    ExternalIdentifier: orderNo || null,
    DocumentDescription: orderNo ? 'הזמנה מהאתר ' + orderNo + (pickup ? ' (איסוף עצמי)' : '') : null,
    MaximumPayments: env.MAX_PAYMENTS ? Number(env.MAX_PAYMENTS) : null,
    ExpirationHours: 24,
    UpdateOrganizationOnSuccess: true,
    UpdateCustomerOnSuccess: true,
    SendUpdateByEmailAddress: String(c.email || '').includes('@') ? c.email : null
  };
  let r, d;
  try {
    r = await fetch('https://api.sumit.co.il/billing/payments/beginredirect/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    d = await r.json();
  } catch (e) { return json({ ok: false, error: 'sumit-unreachable' }, 502); }
  const url = d && d.Data && d.Data.RedirectURL;
  if (!url) return json({ ok: false, error: 'sumit', message: (d && d.UserErrorMessage) || '' }, 502);
  return json({ ok: true, url, total: items.reduce((a, b) => a + b.UnitPrice * b.Quantity, 0) });
}

export const onRequest = () => json({ ok: false, error: 'method' }, 405);
