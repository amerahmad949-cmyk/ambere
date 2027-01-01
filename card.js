/* Ambere — draws the printed name card (names, initials, date) on a canvas. */
/* ---------- printed card: sample names, drawn in the browser ---------- */
export const AR = /[\u0600-\u06ff]/;
// mode: full = card with print, blank = card without print, ink = only the print on a clear background
export async function cardCanvas(key, who, mode = 'full') {
  const w = key === '8' ? 870 : 740, h = 2000, c = document.createElement('canvas'); c.width = w; c.height = h;
  const script = '"Dancing Script"', serif = '"Cormorant Garamond"', sans = '"Alexandria"', ruqaa = '"Aref Ruqaa"';
  if (!document.getElementById('cardFont')) {
    const l = document.createElement('link'); l.id = 'cardFont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&family=Cormorant+Garamond:wght@500&family=Aref+Ruqaa:wght@700&display=swap';
    await new Promise(ok => { l.onload = l.onerror = ok; document.head.appendChild(l); setTimeout(ok, 2500); });
  }
  await Promise.race([Promise.all([`600 90px ${script}`, `500 150px ${serif}`, `400 50px ${sans}`, `700 100px ${ruqaa}`].map(f => document.fonts.load(f, 'Sami & Layla 2027 سامي وليلى').catch(() => 0))), new Promise(ok => setTimeout(ok, 2500))]);
  const x = c.getContext('2d'); if (mode !== 'ink') { x.fillStyle = '#fffefb'; x.fillRect(0, 0, w, h); }
  // soft shadow the bottle and bow throw on the card (light from the upper left), painted once into the print
  const S = h / 2, R = key === '8' ? 0.147 : 0.088, y0 = key === '8' ? 0.36 : 0.325, y1 = key === '8' ? 1.65 : 1.81, by = key === '8' ? 1.27 : 1.545;
  const cast = (dx, dy, blur, a) => {
    x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = `rgba(112,84,58,${a})`;
    x.fillRect(w / 2 - R * S + dx, h - y1 * S + dy, 2 * R * S, (y1 - y0) * S);
    for (const k of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + k * 0.13 * S + dx, h - (by + 0.05) * S + dy, 0.10 * S, 0.075 * S, -k * 0.45, 0, 7); x.ellipse(w / 2 + k * 0.08 * S + dx, h - (by - 0.11) * S + dy, 0.055 * S, 0.11 * S, -k * 0.5, 0, 7); x.fill(); }
    x.restore();
  };
  if (mode !== 'ink' && 'filter' in x) { cast(46, 40, 26, 0.34); cast(8, 8, 12, 0.3); }
  if (mode !== 'ink' && 'filter' in x) { x.save(); x.filter = 'blur(9px)'; x.fillStyle = '#fffefb'; x.fillRect(w / 2 - R * S + 14, h - y1 * S + 14, 2 * R * S - 28, (y1 - y0) * S - 26); x.restore(); }    // light comes through the glass: no shadow right behind it
  if (mode === 'blank') return c;
  x.fillStyle = '#1f1b1a'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const top = key === '8' ? 250 : 165, gap = key === '8' ? 105 : 95;
  const a = who.a, b = who.b, ar = AR.test(a + b), side = ar ? -1 : 1;
  const fit = (txt, size, font, max) => { x.font = font(size); while (x.measureText(txt).width > max && size > 30) x.font = font(size -= 4); };   // long names shrink to the card
  const ini = t => [...t][0].toLocaleUpperCase();
  x.direction = ar ? 'rtl' : 'ltr';
  x.font = ar ? `700 ${key === '8' ? 150 : 128}px ${ruqaa}` : `500 ${key === '8' ? 190 : 160}px ${serif}`;
  x.fillText(ini(a), w / 2 - gap * side, top - (ar ? 24 : 0)); x.fillText(ini(b), w / 2 + gap * side, top - (ar ? 24 : 0)); x.fillRect(w / 2 - 2.5, top - 135, 5, 165);
  const names = ar ? `${a} و${b}` : key === '8' ? `${a} & ${b}` : `${a} & ${b}`.toLocaleUpperCase(), ny = key === '8' ? 1816 : 1790;
  if (!ar && key === '10') try { x.letterSpacing = '6px'; } catch (e) {}
  fit(names, ar ? 92 : key === '8' ? 106 : 56, n => ar ? `700 ${n}px ${ruqaa}` : key === '8' ? `600 ${n}px ${script}` : `400 ${n}px ${sans}`, w - 90);
  x.fillText(names, w / 2, ny); try { x.letterSpacing = '0px'; } catch (e) {}
  x.direction = 'ltr'; x.font = `500 ${key === '8' ? 82 : 92}px ${serif}`; x.fillText(who.date, w / 2, key === '8' ? 1902 : 1880);
  x.font = `400 32px ${sans}`; x.textAlign = 'right'; x.fillText('@Ambere.jo', w - 44, 1966);
  return c;
}
