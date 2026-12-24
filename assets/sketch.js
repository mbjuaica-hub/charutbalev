/* סקיצה ראשונית לחריטה: הופך תמונה של לקוח לרישום, ומציג אותו על הסידור ועל רקע לבן.
   הכול רץ בדפדפן של הלקוח. התמונה לא נשלחת לשום מקום בשלב הזה. */
export const COVERS = {
  'חום שוקולד': { f: 'brown', c: '#5a413a', t: [225, 444, 324], ink: [16, 11, 8] },
  'אבן טבעית': { f: 'stone', c: '#b9b1a0', t: [236, 441, 316], ink: [52, 40, 31] },
  'ניוד פנינה': { f: 'nude', c: '#c49a88', t: [236, 457, 318], ink: [58, 36, 28] },
  'ורוד': { f: 'pink', c: '#df8489', t: [222, 429, 323], ink: [66, 32, 30] },
  'תכלת יהלום': { f: 'teal', c: '#74b8c0', t: [217, 428, 310], ink: [38, 40, 38] },
  'ירוק פיסטוק': { f: 'green', c: '#647f61', t: [233, 454, 313], ink: [28, 28, 20] },
  'לבן': { f: 'white', c: '#f3f3f1', t: [234, 440, 315], ink: [92, 72, 52] }
};
// הצילומים מיושרים: חזית הסידור היא מלבן ישר בכל הצבעים
const FACE = [66, 62, 650, 928];
const V = 'vendor/mp/';
const base = () => new URL('./', document.baseURI).href;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = src; });
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const timeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

let _ai;
function ai() {
  return _ai || (_ai = (async () => {
    const m = await import(base() + V + 'vision_bundle.mjs');
    const fs = { wasmLoaderPath: base() + V + 'vision_wasm_internal.js', wasmBinaryPath: base() + V + 'vision_wasm_internal.wasm' };
    const face = await m.FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: base() + V + 'face.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: 0.45 });
    const seg = await m.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: base() + V + 'selfie_segmenter.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
    return { face, seg };
  })().catch((e) => { _ai = null; throw e; }));
}
export const warm = () => { ai().catch(() => {}); };

function blur(src, w, h, r) { // טשטוש תיבה כפול
  r = Math.max(1, Math.round(r)); let a = src;
  for (let n = 0; n < 2; n++) {
    const t = new Float32Array(w * h), o = new Float32Array(w * h), k = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const R = y * w; for (let i = -r; i <= r; i++) s += a[R + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { t[R + x] = s / k; s += a[R + Math.min(w - 1, x + r + 1)] - a[R + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    a = o;
  }
  return a;
}

// מחזיר { ink: Float32Array 0..1, w, h, auto }
export async function makeSketch(src) {
  const im = await load(src); const W = im.naturalWidth, H = im.naturalHeight;
  const full = canvas(W, H); const fg = full.getContext('2d'); fg.fillStyle = '#fff'; fg.fillRect(0, 0, W, H); fg.drawImage(im, 0, 0);
  let box = null, tools = null;
  try { tools = await timeout(ai(), 40000); } catch (e) { console.warn('sketch: basic mode', e); }
  if (tools) {
    try {
      const all = tools.face.detect(full).detections.map((d) => d.boundingBox).filter((b) => b.width > 0);
      const max = Math.max(0, ...all.map((b) => b.height)); const fs = all.filter((b) => b.height > max * 0.5);
      if (fs.length) { const x0 = Math.min(...fs.map((b) => b.originX)), x1 = Math.max(...fs.map((b) => b.originX + b.width)), y0 = Math.min(...fs.map((b) => b.originY)), y1 = Math.max(...fs.map((b) => b.originY + b.height)); box = [x0 - max * 1.05, y0 - max * 1.0, x1 + max * 1.05, y1 + max * 1.35]; }
    } catch (e) { console.warn(e); }
  }
  if (!box) box = [0, 0, W, H];
  box = [clamp(box[0], 0, W), clamp(box[1], 0, H), clamp(box[2], 0, W), clamp(box[3], 0, H)];
  const bw = box[2] - box[0], bh = box[3] - box[1], s = 1000 / Math.max(bw, bh), u = 1000 / 760, w = Math.round(bw * s), h = Math.round(bh * s), n = w * h;
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(full, box[0], box[1], bw, bh, 0, 0, w, h);
  let mask = null;
  if (tools) {
    try { const r = tools.seg.segment(c); const cm = r.confidenceMasks[r.confidenceMasks.length - 1]; const m = cm.getAsFloat32Array(), mw = cm.width, mh = cm.height; mask = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) mask[y * w + x] = m[Math.min(mh - 1, (y * mh / h) | 0) * mw + Math.min(mw - 1, (x * mw / w) | 0)]; r.close(); let sum = 0; for (let i = 0; i < n; i += 7) sum += mask[i]; if (sum * 7 / n < 0.06) mask = null; } catch (e) { console.warn(e); mask = null; }
  }
  const auto = !!mask;
  if (mask) { mask = blur(mask, w, h, 2 * u); for (let i = 0; i < n; i++) mask[i] = step(0.4, 0.8, mask[i]); }
  else { mask = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x / w - 0.5) / 0.5, dy = (y / h - 0.5) / 0.5; mask[y * w + x] = 1 - step(0.72, 0.98, Math.hypot(dx, dy)); } }
  // דהייה רכה בתחתית ובצדדים, כמו בחריטות האמיתיות
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = Math.abs(x / w - 0.5) * 2, ny = y / h; const e = ny + 0.16 * nx * nx * nx; mask[y * w + x] *= (1 - step(0.84, 0.99, e)) * (1 - step(0.93, 1, nx) * step(0.3, 0.6, ny)); }
  const d = g.getImageData(0, 0, w, h).data; let L = new Float32Array(n); const hist = new Uint32Array(256); let cnt = 0;
  for (let i = 0; i < n; i++) { const l = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; L[i] = l; if (mask[i] > 0.5) { hist[l | 0]++; cnt++; } }
  let lo = 0, hi = 255, a = 0; for (let i = 0; i < 256; i++) { a += hist[i]; if (a < cnt * 0.02) lo = i; if (a < cnt * 0.97) hi = i; } hi = Math.max(hi, lo + 30);
  for (let i = 0; i < n; i++) L[i] = clamp((L[i] - lo) / (hi - lo), 0, 1);
  L = blur(L, w, h, 1);
  const big = blur(L, w, h, 34 * u), mid = blur(L, w, h, 7 * u), fine = blur(L, w, h, 2 * u), ink = new Float32Array(n);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l = clamp(L[i] + 0.55 * (L[i] - big[i]) + 0.05, 0, 1);
    const tone = Math.pow(clamp(1 - l * 1.08, 0, 1), 1.2) * 0.68;
    const line = clamp((1 - (L[i] + 0.06) / (mid[i] + 0.06)) * 1.5, 0, 0.6) + clamp((fine[i] - L[i]) * 5, 0, 0.35);
    let v = 1 - (1 - tone) * (1 - clamp(line, 0, 0.7)); v = v < 0.05 ? 0 : Math.min(0.86, (v - 0.05) * 1.08);
    v *= mask[i]; ink[i] = v;
    if (v > 0.08) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 <= x0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  return { ink, w, h, box: [x0, y0, x1 - x0 + 1, y1 - y0 + 1], auto };
}

function tint(sk, rgb) { const c = canvas(sk.w, sk.h), g = c.getContext('2d'), id = g.createImageData(sk.w, sk.h), d = id.data; for (let i = 0; i < sk.ink.length; i++) { d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = sk.ink[i] * 255; } g.putImageData(id, 0, 0); return c; }
function wrap(g, text, max) { const out = []; text.split('\n').forEach((ln) => { let cur = ''; ln.trim().split(/\s+/).forEach((wd) => { const t = cur ? cur + ' ' + wd : wd; if (cur && g.measureText(t).width > max) { out.push(cur); cur = wd; } else cur = t; }); if (cur) out.push(cur); }); return out; }
function badge(g, w, h) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '600 24px Assistant,Arial,sans-serif'; g.direction = 'rtl'; g.textAlign = 'center'; const t = 'סקיצה להמחשה בלבד', tw = g.measureText(t).width + 36; g.fillStyle = 'rgba(29,22,19,.82)'; g.fillRect((w - tw) / 2, h - 46, tw, 38); g.fillStyle = '#fff'; g.fillText(t, w / 2, h - 19); g.restore(); }

export function mount(el, opt) { // opt: cover (שם הצבע או ''), label (id של כפתור התמונה)
  const st = { cover: opt.cover, text: '', sk: null, z: 1, dx: 0, dy: 0, job: 0 }, imgs = {}, tints = {};
  el.innerHTML = '<div class="sk-grid">' +
    (opt.cover ? '<figure><canvas id="skCover" width="800" height="1000" role="img" aria-label="הסידור עם החריטה, להמחשה"></canvas><figcaption>על הסידור' + '<span id="skColor"></span></figcaption>' + (opt.colors && opt.colors.length > 1 ? '<div class="sk-dots" role="group" aria-label="צבע הכריכה">' + opt.colors.filter((c) => COVERS[c]).map((c) => '<button type="button" data-c="' + c + '" aria-label="' + c + '" title="' + c + '" style="background:' + COVERS[c].c + '"></button>').join('') + '</div>' : '') + '</figure>' : '') +
    '<figure class="sk-p"><div class="sk-paper"><canvas id="skPaper" width="800" height="1000" role="img" aria-label="הסקיצה על רקע לבן" hidden></canvas><label for="photo" class="sk-empty" id="skEmpty"><b>+ העלאת תמונה</b><span>והסקיצה תופיע כאן</span></label></div><figcaption>על רקע לבן</figcaption></figure></div>' +
    '<p class="sk-status" id="skStatus" role="status" aria-live="polite"></p>' +
    '<div class="sk-tools" id="skTools" hidden><label>גודל התמונה<input type="range" id="skZoom" min="60" max="170" value="100"></label>' + (opt.cover ? '<label>למעלה / למטה<input type="range" id="skY" min="-120" max="120" value="0"></label>' : '') + '<label for="photo" class="link-btn">החלפת תמונה</label><a class="btn" id="skGo" href="#addForm" hidden>נראה טוב, ממשיכים להזמנה</a></div>' +
    '<p class="sk-note"><strong>זו סקיצה ראשונית, להמחשה בלבד.</strong> היא נוצרת אוטומטית. לפני החריטה נכין סקיצה סופית ונשלח אותה אליכם לאישור.</p>';
  const $ = (s) => el.querySelector(s), cov = $('#skCover'), pap = $('#skPaper'), stat = $('#skStatus');
  const ink = (key, rgb) => tints[key] || (tints[key] = tint(st.sk, rgb));
  async function draw(clean) {
    if (cov) {
      const C = COVERS[st.cover]; if (!C) return; const name = st.cover;
      if (!imgs[C.f]) { try { imgs[C.f] = await load('img/covers/' + C.f + '-2.jpg'); } catch (e) { return; } } if (name !== st.cover) return;
      const g = cov.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(imgs[C.f], 0, 0, 800, 1000);
      const [fx, fy, fr, fb] = FACE, FW = 600, FH = 860; g.setTransform((fr - fx) / FW, 0, 0, (fb - fy) / FH, fx, fy);
      const cx = ((C.t[0] + C.t[1]) / 2 - fx) / (fr - fx) * FW, top = (C.t[2] - fy) / (fb - fy) * FH + 26;
      g.font = '700 30px "Miriam Libre",Arial,sans-serif'; let size = 34, lines = [];
      if (st.text) { for (size = 34; size >= 16; size -= 2) { g.font = '700 ' + size + 'px "Miriam Libre",Arial,sans-serif'; lines = wrap(g, st.text, 440); if (lines.length * size * 1.25 <= 170) break; } }
      const th = lines.length * size * 1.25, bot = FH - 48 - (th ? th + 22 : 40);
      g.globalCompositeOperation = 'multiply';
      if (st.sk) {
        const [bx, by, bw, bh] = st.sk.box, k = Math.min(400 / bw, (bot - top) / bh) * st.z, w = bw * k, h = bh * k;
        g.save(); g.beginPath(); g.rect(14, top - 8, FW - 28, bot - top + 14); g.clip(); g.globalAlpha = 0.96;
        g.drawImage(ink(C.f, C.ink), bx, by, bw, bh, cx - w / 2 + st.dx, bot - h + (st.z < 1 ? -(bot - top) * (1 - st.z) / 2 : 0) + st.dy, w, h); g.restore();
      } else { const hint = C.f === 'brown' ? '240,226,205' : C.ink; g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(' + hint + ',.7)'; g.lineWidth = 2; g.setLineDash([9, 8]); g.beginPath(); g.ellipse(cx, (top + bot) / 2, 120, Math.min(160, (bot - top) / 2 - 6), 0, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgb(' + hint + ')'; g.font = '600 24px Assistant,Arial,sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('כאן תופיע', cx, (top + bot) / 2 - 6); g.fillText('התמונה שלכם', cx, (top + bot) / 2 + 26); g.globalCompositeOperation = 'multiply'; }
      if (lines.length) { g.fillStyle = 'rgba(' + C.ink + ',.9)'; g.font = '700 ' + size + 'px "Miriam Libre",Arial,sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; lines.forEach((l, i) => g.fillText(l, cx, FH - 48 - th + size + i * size * 1.25)); }
      g.globalCompositeOperation = 'source-over'; if (clean !== true) badge(g, 800, 1000); $('#skColor').textContent = ' · ' + st.cover; cov.setAttribute('aria-label', 'הדמיה: סידור בצבע ' + st.cover + (st.sk ? ', עם התמונה שהעליתם חרוטה מתחת למילה סידור' : ', עדיין בלי תמונה') + (st.text ? ', ולמטה ההקדשה: ' + st.text : '') + '. להמחשה בלבד.'); el.querySelectorAll('.sk-dots button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === st.cover));
    }
    if (st.sk) {
      pap.setAttribute('aria-label', 'הסקיצה על רקע לבן: רישום בשחור לבן של התמונה שהעליתם' + (st.text ? ', ומתחתיו ההקדשה: ' + st.text : ''));
      const g = pap.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 1000);
      let size = 40, lines = [];
      if (st.text) for (size = 44; size >= 20; size -= 2) { g.font = '700 ' + size + 'px "Miriam Libre",Arial,sans-serif'; lines = wrap(g, st.text, 700); if (lines.length * size * 1.25 <= 220) break; }
      const th = lines.length * size * 1.25, room = 905 - (th ? th + 24 : 0);
      const [bx, by, bw, bh] = st.sk.box, k = Math.min(700 / bw, room / bh); g.imageSmoothingQuality = 'high'; g.drawImage(ink('paper', [30, 28, 27]), bx, by, bw, bh, 400 - bw * k / 2, 30 + (room - bh * k) / 2, bw * k, bh * k);
      if (lines.length) { g.fillStyle = '#1e1c1b'; g.textAlign = 'center'; g.direction = 'rtl'; lines.forEach((l, i) => g.fillText(l, 400, 30 + room + 24 + size + i * size * 1.25)); }
      if (clean !== true) badge(g, 800, 1000);
    }
  }
  el.querySelectorAll('.sk-dots button').forEach((b) => b.addEventListener('click', () => opt.onColor(b.dataset.c)));
  $('#skZoom').addEventListener('input', (e) => { st.z = e.target.value / 100; draw(); });
  if (cov) {
    $('#skY').addEventListener('input', (e) => { st.dy = +e.target.value; draw(); });
    let p = null;
    cov.addEventListener('pointerdown', (e) => { if (!st.sk) return; p = [e.clientX, e.clientY, st.dx, st.dy]; cov.setPointerCapture(e.pointerId); });
    cov.addEventListener('pointermove', (e) => { if (!p) return; const r = 800 / cov.clientWidth; st.dx = clamp(p[2] + (e.clientX - p[0]) * r, -170, 170); if (e.pointerType === 'mouse') { st.dy = clamp(p[3] + (e.clientY - p[1]) * r, -120, 120); $('#skY').value = st.dy; } draw(); });
    ['pointerup', 'pointercancel'].forEach((t) => cov.addEventListener(t, () => { p = null; }));
  }
  draw(); if (document.fonts && document.fonts.load) document.fonts.load('700 30px "Miriam Libre"', 'א').then(() => draw(), () => {});
  return {
    // רק החריטה עצמה, שקופה, בצבע הצריבה של הכריכה. לשימוש בסידור החי
    art() { if (!st.sk) return ''; const [x, y, w, h] = st.sk.box, k = Math.min(1, 760 / Math.max(w, h)), c = canvas(w * k, h * k); const C = COVERS[st.cover]; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(ink(C ? C.f : 'paper', C ? C.ink : [30, 28, 27]), x, y, w, h, 0, 0, c.width, c.height); return c.toDataURL('image/png'); },
    setCover(c) { if (COVERS[c]) { st.cover = c; draw(); } },
    // הסקיצות המוכנות שנשלחות עם ההזמנה, בלי הכיתוב "להמחשה"
    async files() { if (!st.sk) return null; await draw(true); const o = { white: pap.toDataURL('image/jpeg', 0.86) }; if (cov) o.cover = cov.toDataURL('image/jpeg', 0.84); await draw(); return o; },
    setText(t) { st.text = t.trim(); draw(); },
    async setPhoto(src) {
      const job = ++st.job; el.classList.add('busy'); stat.textContent = 'מכינים סקיצה מהתמונה... זה יכול לקחת כמה שניות';
      try {
        const sk = await makeSketch(src); if (job !== st.job) return false;
        st.sk = sk; Object.keys(tints).forEach((k) => delete tints[k]); st.z = 1; st.dx = st.dy = 0; $('#skZoom').value = 100; if ($('#skY')) $('#skY').value = 0;
        pap.hidden = false; $('#skEmpty').hidden = true; el.classList.add('ready'); $('#skTools').hidden = false; if (cov) cov.classList.add('drag');
        await draw(); stat.textContent = sk.auto ? 'הסקיצה מוכנה' : 'הסקיצה מוכנה. לא הצלחנו להפריד את הרקע אוטומטית, ובסקיצה הסופית ננקה אותו.'; return true;
      } catch (e) { if (job === st.job) stat.textContent = 'לא הצלחנו להציג סקיצה בדפדפן הזה. התמונה נשמרה, ונשלח לכם סקיצה לאישור.'; console.error(e); return false; }
      finally { if (job === st.job) el.classList.remove('busy'); }
    }
  };
}
