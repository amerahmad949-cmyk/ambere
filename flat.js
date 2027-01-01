/* Ambere — the favours without 3D. Used when the browser has graphics acceleration turned off:
   pictures of the same Blender models, with the couple's names drawn on the card live. The 30 ml turns with a drag. */
import { AR, cardCanvas } from './card.js';
const W = 1200, H = 1100, TURN = 24, SAMPLE = { a: 'Sami', b: 'Layla', date: '20.06.2027' };
// corners of the printed card in the pictures: top-left, top-right, bottom-right, bottom-left
const CARD = { 8: [[404.3, 87.9], [799.9, 87.9], [786, 972.8], [417.5, 951.3]], 10: [[433.1, 87.9], [769.6, 87.9], [757.9, 971.1], [444.4, 952.9]] };
// CSS matrix3d that lays a w×h rectangle on four points
function onto(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, k = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / k, v = (dx1 * sy - sx * dy1) / k;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + v * x3) / h, (y3 - y0 + v * y3) / h, 0, v / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
}
const src = (k, i = 0) => new URL(`./images/3d/${k === '30' ? '30-' + String(i).padStart(2, '0') : k}.webp`, import.meta.url).href;
const ready = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(url); i.onerror = no; i.src = url; });

export async function mount(stage, { start = '8', names = {}, shift = () => 0 } = {}) {
  const box = document.createElement('div'), inner = document.createElement('div'), img = document.createElement('img'); let ink = null, key = '', frame = 1, run = 0;
  box.className = 'flat'; inner.style.cssText = `width:${W}px;height:${H}px`; img.width = W; img.height = H; img.alt = ''; img.draggable = false; inner.append(img); box.append(inner);
  const who = { ...SAMPLE, ...names };
  function resize() { const s = Math.max(stage.clientHeight / H, 0.1); inner.style.transform = `translate(${-W / 2 * s - shift()}px,${-H / 2 * s}px) scale(${s})`; }
  async function print() {
    const me = ++run, k = key; if (!CARD[k]) { if (ink) ink.remove(); ink = null; return; }
    const big = await cardCanvas(k, { ...who }, 'ink'); if (me !== run || k !== key) return;
    const c = document.createElement('canvas'); c.width = big.width / 2; c.height = big.height / 2;      // half size: smooth letters when the browser shrinks them
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, c.width, c.height);
    c.style.transformOrigin = '0 0'; c.style.setProperty('transform', onto(c.width, c.height, CARD[k]), 'important'); if (ink) ink.remove(); ink = c; inner.append(c);
  }
  async function show(k) { const u = await ready(src(k, 1)); key = k; frame = 1; if (ink) { ink.remove(); ink = null; } img.src = u; await print(); if (k === '30') for (let i = 0; i < TURN; i++) new Image().src = src('30', i); }
  async function setNames(n) {
    const c = t => String(t || '').trim().slice(0, 24);
    who.a = c(n.a) || SAMPLE.a; who.b = c(n.b) || SAMPLE.b; who.date = c(n.date) || SAMPLE.date;
    if (!c(n.a) !== !c(n.b) && AR.test(who.a + who.b)) { if (!c(n.a)) who.a = 'سامي'; else who.b = 'ليلى'; }
    await print();
  }
  const turn = d => { if (key !== '30') return; frame = (frame + d + TURN * 10) % TURN; img.src = src('30', frame); stage.classList.add('touched'); };
  let down = false, x0 = 0;
  box.addEventListener('pointerdown', e => { down = true; x0 = e.clientX; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (!down) return; const s = Math.trunc((e.clientX - x0) / 16); if (s) { turn(s); x0 += s * 16; } });
  ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, () => { down = false; }));
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { turn(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); } });
  await show(start); stage.append(box); resize(); new ResizeObserver(resize).observe(stage); stage.classList.add('flat-on', 'touched');
  return { show, setNames, resize, setAngle() {} };
}
