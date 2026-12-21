// מאשר תשלום מול SUMIT, ורק אם התשלום תקין שולח את ההזמנה לגיליון ולמייל
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const FORM = 'https://script.google.com/macros/s/AKfycbyznYwbm9mHnhdvd0VHJw-QXkWvaocj-rcy8V09VnCSK9oHi8ewviYaCaO13OitAfpGCw/exec';

export async function onRequestPost({ request, env }) {
  if (!env.SUMIT_COMPANY_ID || !env.SUMIT_API_KEY) return json({ ok: false, error: 'not-configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad-request' }, 400); }
  const paymentId = Number(String(b.paymentId || '').replace(/\D/g, ''));
  const d = b.order || {};
  if (!paymentId || !d.order_number) return json({ ok: false, error: 'missing' }, 400);
  let p;
  try {
    const r = await fetch('https://api.sumit.co.il/billing/payments/get/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ Credentials: { CompanyID: Number(env.SUMIT_COMPANY_ID), APIKey: env.SUMIT_API_KEY }, PaymentID: paymentId }) });
    p = ((await r.json()).Data || {}).Payment;
  } catch (e) { return json({ ok: false, error: 'sumit-unreachable' }, 502); }
  if (!p || !p.ValidPayment) return json({ ok: false, error: 'not-paid' }, 402);
  if (p.ExternalIdentifier && String(p.ExternalIdentifier) !== String(d.order_number)) return json({ ok: false, error: 'mismatch' }, 409);
  const data = { ...d, form: 'order' };
  data.total = (p.Amount != null ? p.Amount + ' ₪' : (d.total || '')) + ' – שולם באשראי ✓' + (p.AuthNumber ? ' (אישור ' + p.AuthNumber + ')' : '') + ' | SUMIT ' + paymentId;
  try {
    await fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), redirect: 'manual' });
  } catch (e) { return json({ ok: false, error: 'sheet' }, 502); }
  return json({ ok: true, amount: p.Amount });
}
export const onRequest = () => json({ ok: false, error: 'method' }, 405);
