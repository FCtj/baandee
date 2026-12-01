{
/* ================= basics ================= */
const LC = LANGS.map(l => l[0]);
const RATES = { USD: 1, LAK: 22500, THB: 33 };
const SYM = { USD: '$', LAK: '₭', THB: '฿' };
const LOC = { lo: 'lo-LA', ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', th: 'th-TH', vi: 'vi-VN', ja: 'ja-JP' };
const SECS = ['agent', 'stay', 'owner', 'market'];
const CITIES = ['vte', 'lpb', 'vv', 'pkz', 'svk'];
const RIVW = { vte: 900, lpb: 330, vv: 0, pkz: 1100, svk: 1100 };
const DIST_MPP = 24;
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get() { try { return JSON.parse(localStorage.getItem('baandee-map') || '{}'); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem('baandee-map', JSON.stringify(v)); } catch (e) { } }
};
const rcode = n => { const a = new Uint32Array(n); try { crypto.getRandomValues(a); } catch (e) { for (let i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 1e9); } let s = ''; for (const x of a) s += AL[x % AL.length]; return s; };
const rng = seed => { let s = (seed * 9301 + 49297) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const wpick = (r, arr) => { let tot = 0; for (const a of arr) tot += a[1]; let x = r() * tot; for (const a of arr) { if ((x -= a[1]) < 0) return a[0]; } return arr[0][0]; };
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const between = (r, a, b) => a + r() * (b - a);
const R = 6378137;
const merc = (lon, lat) => [R * lon * Math.PI / 180, R * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
const guessLang = () => { const n = (navigator.language || 'en').slice(0, 2); return LC.includes(n) ? n : 'en'; };

/* ================= state ================= */
const kept = store.get();
const S = {
  lang: LC.includes(kept.lang) ? kept.lang : guessLang(), cur: kept.cur || 'orig', saved: new Set(kept.saved || []),
  tab: SECS.includes(kept.tab) ? kept.tab : 'agent', q: '', sort: 'new', shown: 30, sel: null, hover: null,
  f: {}, listings: [], pending: [], apps: kept.apps || [{ id: 'a1', role: 'agent', name: 'Chanthala P.', company: 'Nongbone Property', phone: '+856 20 5555 0177', city: 'vte', status: 'pending' }],
  codes: Object.assign({ RVBK7Q2M: { name: 'Riverbank Realty', role: 'agent', phone: '+856 20 5555 0111' }, LNTN4H8P: { name: 'Lantern House', role: 'owner', phone: '+856 20 5555 0140' } }, kept.codes || {}),
  user: kept.user || null, mk: Object.assign({ city: 'vte', di: -1, hideSold: false, map: false }, kept.mk || {}), mkShown: 40, mkSel: null, admin: false, adminTab: 'listings', filtered: [], inView: [], view: null, postType: null, files: [], pick: null
};
const blankF = () => ({ sub: 'all', price: '', rooms: 0, area: '', cond: '', cat: 'all' });
for (const s of SECS) S.f[s] = blankF();
const strip = l => { const c = Object.assign({}, l); delete c.photos; return c; };
function persist() {
  const v = MV && MV.city ? [MV.city, Math.round(MV.cx), Math.round(MV.cy), +MV.mpp.toFixed(2)] : kept.view;
  store.set({ lang: S.lang, cur: S.cur, saved: [...S.saved], tab: S.tab, view: v, mk: S.mk, pending: S.pending.map(strip), apps: S.apps, codes: S.codes, user: S.user, added: S.listings.filter(l => l.added).map(strip) });
}

/* ================= text ================= */
const li = () => LC.indexOf(S.lang);
const t = (k, vars) => { const row = T[k]; let s = row ? (row[li()] || row[2]) : k; if (vars) for (const v in vars) s = s.split('{' + v + '}').join(vars[v]); return s; };
const place = c => (PLACES[c] || PLACES.vte)[li()];
const cap = s => /^(en|vi)$/.test(S.lang) && s ? s[0].toUpperCase() + s.slice(1) : s;
function num(v, compact, loc) {
  try { return new Intl.NumberFormat(loc || LOC[S.lang], compact ? { notation: 'compact', maximumFractionDigits: v >= 1e6 && v < 1e7 ? 2 : 1 } : { maximumFractionDigits: v < 100 ? 1 : 0 }).format(v); }
  catch (e) { return String(Math.round(v)); }
}
function conv(price, cur) {
  if (S.cur === 'orig' || S.cur === cur) return [price, cur];
  let v = price / RATES[cur] * RATES[S.cur];
  v = S.cur === 'LAK' ? Math.round(v / 1000) * 1000 : v < 100 ? Math.round(v * 10) / 10 : Math.round(v);
  return [v, S.cur];
}
const unitTxt = l => l.unit && l.unit !== 'total' ? t('u_' + l.unit) : '';
function priceHTML(l, compact) { if (l.sec === 'market' && !l.price) return esc(t('free')); const [v, c] = conv(l.price, l.cur); const u = unitTxt(l); return `${SYM[c]}${esc(num(v, compact && v >= 1e7))}${u ? `<small>${esc(u)}</small>` : ''}`; }
function pinPrice(l) { if (l.sec === 'market' && !l.price) return t('free'); const [v, c] = conv(l.price, l.cur); return SYM[c] + num(v, v >= 1e4, 'en-US') + (l.unit === 'sqm' ? '/㎡' : ''); }
const usd = l => l.price / RATES[l.cur];
const usdTotal = l => usd(l) * (l.unit === 'sqm' ? (l.area || 1) : 1);
const ago = d => d ? t('ago', { d }) : t('today');
const vill = l => GEO[l.city] && GEO[l.city].v[l.vi];
function vname(l) { const v = vill(l); if (!v) return ''; return S.lang === 'lo' ? 'ບ້ານ' + v.l : v.n; }
function dname(city, di) { const d = GEO[city] && GEO[city].d[di]; if (!d) return ''; const o = DNAMES[d.en] || {}; return o[S.lang] || o.en || d.en; }
function where(l) {
  const c = place(l.city), d = l.city === 'vte' ? dname(l.city, l.di) : '', v = vname(l);
  if (S.lang === 'ko') return [c, d, v].filter(Boolean).join(' ');
  if (S.lang === 'zh' || S.lang === 'ja') return [c, d, v].filter(Boolean).join('・');
  return [v, d, c].filter(Boolean).join(', ');
}
function title(l) {
  if (l.custom) return l.title;
  if (l.sec === 'market') return ITEMS[l.item][2][li()];
  if (l.hname) return l.room && l.room !== 'guest' ? l.hname + ' · ' + t('rt_' + l.room) : l.room === 'guest' ? l.hname : l.hname + ' · ' + t('tt_' + l.kind, { b: l.beds });
  return t('tt_' + l.kind, { b: l.beds, f: l.floors, a: num(l.area) });
}
function desc(l) {
  if (l.cdesc) return l.cdesc;
  const v = { title: title(l), district: l.city === 'vte' ? dname(l.city, l.di) : vname(l), city: place(l.city), feature: cap(l.ft ? t('ft_' + l.ft) : ''), area: num(l.area || 0), beds: l.beds, baths: l.baths, cond: t('c_' + (l.cond || 'used')) };
  const k = l.sec === 'market' ? 'd_market' : l.sec === 'stay' ? 'd_stay' : l.kind === 'land' ? 'd_land' : l.kind === 'shophouse' ? 'd_shop' : 'd_prop';
  let s = t(k, v);
  if (!l.ft) s = s.replace(/([.。])\s*[.。]/, '$1').replace(/\s{2,}/g, ' ');
  return s;
}
const kindKey = l => l.sec === 'market' ? 'market' : l.sec === 'stay' ? 'stay' : l.kind === 'land' ? 'land' : l.deal === 'rent' ? 'rent' : 'sale';
const dealLabel = l => l.sec === 'market' ? t('m_' + l.sub) : l.sec === 'stay' ? t(l.kind === 'guest' ? 'k_guest' : l.kind) : l.kind === 'land' ? t('land') : t(l.deal);
const areaTxt = a => num(a) + t('sqm') + (S.lang === 'ko' && a ? ` (${t('pyeong', { n: num(Math.round(a / 3.3058)) })})` : '');
function metaTxt(l) {
  const m = [];
  if (l.sec === 'market') { m.push(cap(t('c_' + l.cond))); }
  else if (l.kind === 'land') m.push(num(l.area) + t('sqm'));
  else if (l.kind === 'shophouse') { m.push(l.floors + ' ' + t('floors')); m.push(num(l.area) + t('sqm')); }
  else if (l.sec === 'stay') { if (l.beds && l.kind !== 'hotel' && l.kind !== 'guest') m.push(t('beds') + ' ' + l.beds); }
  else { m.push(t('beds') + ' ' + l.beds); m.push(t('baths') + ' ' + l.baths); if (l.area) m.push(num(l.area) + t('sqm')); }
  if (l.ft) m.push(cap(t('ft_' + l.ft)));
  return m.join(' · ');
}
function searchText(l) {
  const bits = [title(l), l.code, dealLabel(l), l.seller.name, l.cdesc || '', l.ft ? t('ft_' + l.ft) : ''];
  if (l.item) bits.push(...ITEMS[l.item][2]);
  for (const k of ['k_' + l.kind, l.kind]) if (T[k]) bits.push(...T[k]);
  return bits.join(' ').toLowerCase();
}

/* ================= map data ================= */
const GEO = {};
function dec(a) { const o = new Float64Array(a.length); let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { if (i === 0) { x = a[0]; y = a[1]; } else { x += a[i]; y += a[i + 1]; } o[i] = x; o[i + 1] = y; } return o; }
const ringBox = (rs) => { let b = [Infinity, Infinity, -Infinity, -Infinity]; for (const r of rs) for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]); } return b; };
function addRings(p, rs, close) { for (const r of rs) { p.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); if (close) p.closePath(); } }
function prepCity(k, raw) {
  const [ox, oy] = merc(raw.o[0], raw.o[1]);
  const g = { o: raw.o, bb: raw.bb, v: [], d: [], land: new Path2D(), dist: new Path2D(), river: raw.r.length ? new Path2D() : null, riverPts: [], lm: [] };
  raw.v.forEach((v, i) => {
    const rings = v.p.map(dec); addRings(g.land, rings, true);
    const pts = []; for (let j = 0; j < v.s.length; j += 2) pts.push([v.s[j], v.s[j + 1]]);
    g.v.push({ n: v.n, l: v.l, d: v.d, a: v.a, c: v.c, rings, box: ringBox(rings), pts, i });
  });
  raw.d.forEach(d => { const rings = d.p.map(dec); addRings(g.dist, (d.l || []).map(dec), false); g.d.push({ en: d.en, lo: d.lo, c: d.c, rings, box: ringBox(rings) }); });
  for (const r of raw.r) { const a = dec(r); addRings(g.river, [a], false); for (let i = 0; i < a.length; i += 2) g.riverPts.push([a[i], a[i + 1]]); }
  for (const [c, lat, lon, names] of LANDMARKS) if (c === k) { const [x, y] = merc(lon, lat); g.lm.push({ x: x - ox, y: y - oy, names }); }
  g.ox = ox; g.oy = oy;
  g.toXY = (lon, lat) => { const [x, y] = merc(lon, lat); return [x - ox, y - oy]; };
  GEO[k] = g;
}
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
function villageAt(city, x, y) { for (const v of GEO[city].v) { const b = v.box; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; for (const r of v.rings) if (inRing(x, y, r)) return v; } return null; }

/* colours resolved from CSS so canvas follows light and dark */
let MC = {}, FF = 'sans-serif';
function readColours() {
  const probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe);
  for (const k of ['m-out', 'm-land', 'm-vb', 'm-dist', 'm-water', 'm-label', 'm-halo', 'pri', 'ink', 'sub']) { probe.style.color = `var(--${k})`; MC[k] = getComputedStyle(probe).color; }
  probe.remove(); FF = getComputedStyle(document.body).fontFamily; THUMBS.clear();
}

/* ================= map renderer ================= */
/* Free OpenStreetMap raster tiles drawn by this small engine (no map library).
   Change TILE_URL to switch provider. If tiles cannot load (offline, blocked), the
   engine falls back to the bundled village-boundary map automatically. */
const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const ORIGIN = 20037508.342789244, WORLD = ORIGIN * 2;
const TILEC = new Map();
const TILES = { ok: undefined, loaded: 0, failed: 0, views: new Set() };
function tileImg(z, x, y) {
  const n = 2 ** z; if (y < 0 || y >= n) return null; x = ((x % n) + n) % n;
  const k = z + '/' + x + '/' + y; let tl = TILEC.get(k);
  if (!tl) {
    if (TILES.ok === false) return null;
    const img = new Image(); tl = { img, ok: false }; TILEC.set(k, tl);
    img.onload = () => { tl.ok = true; TILES.loaded++; if (TILES.ok !== true) { TILES.ok = true; setCredit(); } for (const v of TILES.views) v.req(); };
    img.onerror = () => { TILES.failed++; TILEC.delete(k); if (!TILES.loaded && TILES.failed >= 4 && TILES.ok !== false) { TILES.ok = false; setCredit(); for (const v of TILES.views) { v.clamp(); v.req(); } } };
    img.src = TILE_URL(z, x, y);
    if (TILEC.size > 600) TILEC.delete(TILEC.keys().next().value);
  }
  return tl;
}
function drawTiles(ctx, gx, gy, mpp, W, H, dpr) {
  const z = Math.max(3, Math.min(19, Math.round(Math.log2(156543.03392 / mpp) + (dpr > 1 ? .7 : .35))));
  const ts = WORLD / 2 ** z, sz = ts / mpp;
  const tx0 = Math.floor((gx - W / 2 * mpp + ORIGIN) / ts), tx1 = Math.floor((gx + W / 2 * mpp + ORIGIN) / ts);
  const ty0 = Math.floor((ORIGIN - (gy + H / 2 * mpp)) / ts), ty1 = Math.floor((ORIGIN - (gy - H / 2 * mpp)) / ts);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = true;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const left = (tx * ts - ORIGIN - gx) / mpp + W / 2, top = (gy - (ORIGIN - ty * ts)) / mpp + H / 2;
    const tl = tileImg(z, tx, ty);
    if (tl && tl.ok) { ctx.drawImage(tl.img, left, top, sz + .6, sz + .6); continue; }
    for (let k = 1; k <= 6 && z - k >= 0; k++) {
      const p = TILEC.get((z - k) + '/' + (tx >> k) + '/' + (ty >> k));
      if (p && p.ok) { const s = 256 / 2 ** k; ctx.drawImage(p.img, (tx % 2 ** k) * s, (ty % 2 ** k) * s, s, s, left, top, sz + .6, sz + .6); break; }
    }
  }
}
const tilesOn = opt => opt.tiles && TILES.ok !== false;
function drawPin(ctx, X, Y, col) {
  ctx.beginPath(); ctx.moveTo(X, Y); ctx.bezierCurveTo(X - 3, Y - 9, X - 10, Y - 12, X - 10, Y - 19); ctx.arc(X, Y - 19, 10, Math.PI, 0); ctx.bezierCurveTo(X + 10, Y - 12, X + 3, Y - 9, X, Y); ctx.closePath();
  ctx.fillStyle = col; ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 4; ctx.fill(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(X, Y - 19, 4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
}
function drawMap(ctx, city, cx, cy, mpp, W, H, dpr, opt = {}) {
  const g = GEO[city]; if (!g) return;
  const tiles = tilesOn(opt), k = dpr / mpp;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = tiles ? '#eceae4' : MC['m-out']; ctx.fillRect(0, 0, W * dpr, H * dpr);
  if (tiles) drawTiles(ctx, g.ox + cx, g.oy + cy, mpp, W, H, dpr);
  ctx.setTransform(k, 0, 0, -k, W * dpr / 2 - cx * k, H * dpr / 2 + cy * k);
  if (!tiles) {
    if (g.river && RIVW[city]) { ctx.strokeStyle = MC['m-water']; ctx.lineWidth = Math.max(RIVW[city], 5 * mpp); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(g.river); }
    ctx.fillStyle = MC['m-land']; ctx.fill(g.land);
    if (mpp < 40) { ctx.strokeStyle = MC['m-vb']; ctx.lineWidth = mpp * (mpp < 4 ? 1.2 : .8); ctx.stroke(g.land); }
  }
  ctx.strokeStyle = tiles ? 'rgba(60,78,98,.75)' : MC['m-dist']; ctx.lineWidth = mpp * (tiles ? 1.8 : 1.5); ctx.setLineDash([mpp * 6, mpp * 4]); ctx.stroke(g.dist); ctx.setLineDash([]);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sx = x => (x - cx) / mpp + W / 2, sy = y => (cy - y) / mpp + H / 2;
  if (opt.labels !== false) {
    const boxes = (opt.reserve || []).slice(), halo = tiles ? '#ffffff' : MC['m-halo'];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const put = (txt, x, y, size, weight, color, dot) => {
      ctx.font = `${weight} ${size}px ${FF}`;
      const w = ctx.measureText(txt).width, ty = dot ? y - size : y;
      const b = [x - w / 2 - 3, ty - size / 2 - 3, x + w / 2 + 3, ty + size / 2 + 3];
      if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) return;
      for (const q of boxes) if (!(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3])) return;
      boxes.push(b);
      if (dot) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = halo; ctx.stroke(); }
      ctx.lineWidth = 4; ctx.strokeStyle = halo; ctx.strokeText(txt, x, ty); ctx.fillStyle = color; ctx.fillText(txt, x, ty);
    };
    const ink = tiles ? '#1d2733' : MC.ink, lab = tiles ? '#2c3e52' : MC['m-label'];
    if (opt.districts !== false && city === 'vte' && mpp <= DIST_MPP && mpp > (tiles ? 6 : 3)) for (let i = 0; i < g.d.length; i++) put(dname(city, i), sx(g.d[i].c[0]), sy(g.d[i].c[1]), tiles ? 15 : 14, 800, lab);
    if (mpp < 16 && mpp > (tiles ? 2.5 : 0)) for (const m of g.lm) put(m.names[li()], sx(m.x), sy(m.y), 13, 700, ink, true);
    if (!tiles) {
      if (g.river && RIVW[city] && mpp < 22 && opt.river !== false) {
        let best = null, bd = Infinity; for (const [x, y] of g.riverPts) { const X = sx(x), Y = sy(y); if (X < 60 || X > W - 60 || Y < 30 || Y > H - 30) continue; const d = (X - W / 2) ** 2 + (Y - H / 2) ** 2; if (d < bd) { bd = d; best = [X, Y]; } }
        if (best) { ctx.font = `italic 600 13px ${FF}`; const tx = t('mekong'); ctx.lineWidth = 3; ctx.strokeStyle = MC['m-water']; ctx.strokeText(tx, best[0], best[1]); ctx.fillStyle = '#2f6496'; ctx.fillText(tx, best[0], best[1]); }
      }
      if (mpp < 6) { const vs = g.v.slice().sort((a, b) => b.a - a.a); for (const v of vs) put(S.lang === 'lo' ? v.l : v.n, sx(v.c[0]), sy(v.c[1]), 12, 500, MC['m-label']); }
    }
  }
  if (opt.marker) drawPin(ctx, sx(opt.marker.x), sy(opt.marker.y), opt.marker.col);
}
class MapView {
  constructor(wrap, canvas, opt = {}) {
    this.w = wrap; this.c = canvas; this.ctx = canvas.getContext('2d'); this.opt = opt; this.city = null; this.cx = 0; this.cy = 0; this.mpp = 10; this.W = 0; this.H = 0;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(wrap); if (opt.tiles) TILES.views.add(this); if (!opt.static) this.bind(); this.resize();
  }
  destroy() { this.ro.disconnect(); this.dead = true; TILES.views.delete(this); }
  resize() { const r = this.w.getBoundingClientRect(); if (!r.width || !r.height) return; const first = !this.W; this.W = r.width; this.H = r.height; this.dpr = Math.min(devicePixelRatio || 1, 2); this.c.width = Math.round(this.W * this.dpr); this.c.height = Math.round(this.H * this.dpr); if (first && this.fitBox) { const [b, f] = this.fitBox; this.fitBox = null; this.fit(b, f); } this.req(); this.changed(); }
  setCity(k, view) { this.city = k; if (view) { [this.cx, this.cy, this.mpp] = view; this.clamp(); } else this.fit(GEO[k].bb, k === 'vte' ? .3 : .9); this.req(); this.changed(); }
  fit(b, frac = 1) { if (!this.W) { this.fitBox = [b, frac]; return; } const w = (b[2] - b[0]), h = (b[3] - b[1]); this.cx = (b[0] + b[2]) / 2; this.cy = (b[1] + b[3]) / 2; if (frac < 1 && this.city === 'vte') { const [x, y] = GEO.vte.toXY(102.618, 17.966); this.cx = x; this.cy = y; } this.mpp = Math.max(w / this.W, h / this.H) * frac * 1.08; this.clamp(); this.req(); this.changed(); }
  maxMpp() { const b = GEO[this.city].bb; return Math.max((b[2] - b[0]) / this.W, (b[3] - b[1]) / this.H) * 1.05; }
  clamp() { const b = GEO[this.city].bb; this.mpp = Math.min(Math.max(this.mpp, tilesOn(this.opt) ? .5 : 1.2), this.maxMpp() || 200); this.cx = Math.min(Math.max(this.cx, b[0]), b[2]); this.cy = Math.min(Math.max(this.cy, b[1]), b[3]); }
  wx(sx) { return (sx - this.W / 2) * this.mpp + this.cx; }
  wy(sy) { return this.cy - (sy - this.H / 2) * this.mpp; }
  sx(x) { return (x - this.cx) / this.mpp + this.W / 2; }
  sy(y) { return (this.cy - y) / this.mpp + this.H / 2; }
  bounds() { return [this.wx(0), this.wy(this.H), this.wx(this.W), this.wy(0)]; }
  zoomAt(f, sx, sy) { const wx = this.wx(sx), wy = this.wy(sy); this.mpp *= f; this.clamp(); this.cx = wx - (sx - this.W / 2) * this.mpp; this.cy = wy + (sy - this.H / 2) * this.mpp; this.clamp(); this.req(); this.changed(); }
  req() { if (this.raf || this.dead) return; this.raf = requestAnimationFrame(() => { this.raf = 0; if (!this.city || !this.W) return; drawMap(this.ctx, this.city, this.cx, this.cy, this.mpp, this.W, this.H, this.dpr, this.opt); this.opt.onDraw && this.opt.onDraw(this); }); }
  changed() { clearTimeout(this.ct); this.ct = setTimeout(() => this.opt.onSettle && !this.dead && this.opt.onSettle(this), 160); }
  bind() {
    const el = this.w, pts = new Map(); let moved = false, d0 = 0, m0 = 0;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button,a,.credit,.mempty')) return;
      el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { moved = false; this.start = [e.clientX, e.clientY]; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); m0 = this.mpp; }
      el.classList.add('drag');
    });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1];
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { if (!moved) { if (Math.hypot(e.clientX - this.start[0], e.clientY - this.start[1]) < 4) return; moved = true; } this.cx -= dx * this.mpp; this.cy += dy * this.mpp; this.clamp(); this.req(); }
      else if (pts.size === 2 && d0) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = el.getBoundingClientRect(); moved = true; this.zoomAt(m0 * d0 / d / this.mpp, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size < 2) d0 = 0;
      if (!pts.size) { el.classList.remove('drag'); if (!moved && this.opt.onClick) { const r = el.getBoundingClientRect(); this.opt.onClick(this.wx(e.clientX - r.left), this.wy(e.clientY - r.top)); } this.changed(); }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); const r = el.getBoundingClientRect(); this.zoomAt(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .004), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    el.addEventListener('dblclick', e => { if (e.target.closest('button')) return; const r = el.getBoundingClientRect(); this.zoomAt(.5, e.clientX - r.left, e.clientY - r.top); });
  }
}

/* thumbnails rendered from the map */
const pinCol = l => ({ sale: '#1b5fd9', rent: '#0b8a63', land: '#8a5a12', stay: '#6a46d9', market: '#3b4249' }[kindKey(l)]);
const THUMBS = new Map();
let snapCv = null;
function snap(l, W, H, mpp, labels) {
  const key = `${l.id}|${W}|${S.lang}`; if (THUMBS.has(key)) return THUMBS.get(key);
  if (!snapCv) snapCv = document.createElement('canvas');
  const d = 2; snapCv.width = W * d; snapCv.height = H * d; const ctx = snapCv.getContext('2d');
  drawMap(ctx, l.city, l.x, l.y, mpp, W, H, d, { labels: true, districts: false, river: !!labels, reserve: [[W / 2 - 14, H / 2 - 30, W / 2 + 14, H / 2 + 4]] });
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const X = W / 2, Y = H / 2, col = pinCol(l);
  drawPin(ctx, X, Y, col);
  const url = snapCv.toDataURL('image/jpeg', .86); THUMBS.set(key, url); return url;
}
const ICONS = {
  vehicle: '<path d="M3 16v-3l2.2-5h13.6L21 13v3z"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M6 12h12"/>',
  furniture: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 17v2M19 17v2"/>',
  appliance: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 10h12M9 5.5v2M9 13v3"/>',
  electronics: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
  fashion: '<path d="M8.5 3 4 6l2 4 2-1v11.5h8V9l2 1 2-4-4.5-3c-.8 1.6-2 2.5-3.5 2.5S9.3 4.6 8.5 3z"/>',
  kids: '<path d="M3 5h3l2 9h10l2-6H8"/><circle cx="9" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/>',
  sports: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  hobby: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  pets: '<circle cx="6.5" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M8 17c0-3 1.8-5 4-5s4 2 4 5c0 2-1.8 3-4 3s-4-1-4-3z"/>',
  beauty: '<path d="M10 2.5h4v3h-4zM9 5.5h6l1 3V20a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 20V8.5z"/>',
  other: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  agent: '<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/>',
  stay: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.7"/>',
  owner: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  market: '<path d="M5 7h14l-1 13H6z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>'
};
/* item illustrations, 48px grid */
const IICONS = {"car": "<path d=\"M5 31v-6l5-9.5h21L39 25l4 1.5V31z\"/><path d=\"M10 25h29M20 15.5V25\"/><circle class=\"f\" cx=\"14\" cy=\"31.5\" r=\"4.5\"/><circle class=\"f\" cx=\"34\" cy=\"31.5\" r=\"4.5\"/>", "pickup": "<path d=\"M4 31v-6.5l4-8.5h14v9h22v6z\"/><path d=\"M8 24.5h14\"/><circle class=\"f\" cx=\"13\" cy=\"31.5\" r=\"4.5\"/><circle class=\"f\" cx=\"36\" cy=\"31.5\" r=\"4.5\"/>", "moto": "<path d=\"M11 32h14l5-11h5\"/><path d=\"M32 21l-3-8h5\"/><path d=\"M16 26h10\"/><circle class=\"f\" cx=\"11\" cy=\"32\" r=\"5\"/><circle class=\"f\" cx=\"37\" cy=\"32\" r=\"5\"/>", "helmet": "<path d=\"M7 31a17 17 0 0 1 34 0v4H7z\"/><path d=\"M24 14v8M7 31h22a4 4 0 0 0 4-4v-3h8\"/>", "table": "<path d=\"M5 17h38v5H5z\"/><path d=\"M10 22v16M38 22v16M14 22v6h20v-6\"/>", "sofa": "<path d=\"M10 23v-6a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v6\"/><path d=\"M5 25a3.5 3.5 0 0 1 7 0v4h24v-4a3.5 3.5 0 0 1 7 0v9H5z\"/><path d=\"M9 34v4M39 34v4\"/>", "wardrobe": "<rect x=\"10\" y=\"6\" width=\"28\" height=\"34\" rx=\"2\"/><path d=\"M24 6v34M20 20v6M28 20v6M13 40v3M35 40v3\"/>", "desk": "<path d=\"M4 20h26v3H4zM7 23v15M27 23v15\"/><path d=\"M35 11v15h8M35 26v12M43 26v12\"/>", "cooker": "<path d=\"M9 19h30v15a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5z\"/><path d=\"M7 19a17 9 0 0 1 34 0\"/><path d=\"M21 9h6\"/><circle cx=\"24\" cy=\"30\" r=\"3\"/>", "aircon": "<rect x=\"5\" y=\"11\" width=\"38\" height=\"15\" rx=\"3\"/><path d=\"M10 21h28M15 31l-2 5M24 31v6M33 31l2 5\"/>", "fridge": "<rect x=\"12\" y=\"4\" width=\"24\" height=\"40\" rx=\"3\"/><path d=\"M12 18h24M17 9v5M17 23v8\"/>", "washer": "<rect x=\"9\" y=\"5\" width=\"30\" height=\"38\" rx=\"3\"/><path d=\"M9 13h30M28 9h6\"/><circle cx=\"24\" cy=\"28\" r=\"9\"/><circle cx=\"15\" cy=\"9\" r=\"1\"/>", "fan": "<circle cx=\"24\" cy=\"17\" r=\"11\"/><path d=\"M24 17c-5-6 0-9 0-9M24 17c6-3 8 2 8 2M24 17c0 7-6 5-6 5\"/><path d=\"M24 28v12M15 42h18\"/>", "stove": "<rect x=\"5\" y=\"20\" width=\"38\" height=\"16\" rx=\"2\"/><circle cx=\"15\" cy=\"28\" r=\"4\"/><circle cx=\"33\" cy=\"28\" r=\"4\"/><path d=\"M11 20v-3M15 20v-4M19 20v-3M29 20v-3M33 20v-4M37 20v-3\"/>", "phone": "<rect x=\"14\" y=\"4\" width=\"20\" height=\"40\" rx=\"4\"/><path d=\"M21 8h6M22 39h4\"/>", "tablet": "<rect x=\"9\" y=\"5\" width=\"30\" height=\"38\" rx=\"3\"/><path d=\"M22 39h4\"/>", "laptop": "<rect x=\"10\" y=\"10\" width=\"28\" height=\"20\" rx=\"2\"/><path d=\"M4 36h40l-4-6H8z\"/>", "tv": "<rect x=\"5\" y=\"8\" width=\"38\" height=\"25\" rx=\"2\"/><path d=\"M17 40h14M24 33v7\"/>", "sinh": "<path d=\"M15 8h18l6 32H9z\"/><path d=\"M14 14h20M10.5 34h27M12 30l3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2\"/>", "shoes": "<path d=\"M4 33v-8l10-1 7-8 4 2c0 4 3 7 7 8l10 2a3 3 0 0 1 2 3v2z\"/><path d=\"M4 33h40M17 21l3 3M20 18l3 3\"/>", "bag": "<path d=\"M8 18h32l-3 22H11z\"/><path d=\"M17 18a7 7 0 0 1 14 0M8 26h32\"/>", "stroller": "<path d=\"M6 12h5l5 17h20l4-13H14\"/><path d=\"M26 16c0-6 5-9 12-8v8\"/><circle class=\"f\" cx=\"18\" cy=\"35\" r=\"3.5\"/><circle class=\"f\" cx=\"33\" cy=\"35\" r=\"3.5\"/>", "carseat": "<path d=\"M15 6h14l3 20h6l-2 14H13L11 26z\"/><path d=\"M19 12l3 10 3-10M15 31h18\"/>", "toys": "<rect x=\"6\" y=\"26\" width=\"16\" height=\"12\" rx=\"1\"/><rect x=\"26\" y=\"26\" width=\"16\" height=\"12\" rx=\"1\"/><rect x=\"16\" y=\"12\" width=\"16\" height=\"12\" rx=\"1\"/><path d=\"M10 26v-3h4v3M30 26v-3h4v3M20 12V9h4v3\"/>", "bike": "<circle cx=\"12\" cy=\"31\" r=\"7\"/><circle cx=\"36\" cy=\"31\" r=\"7\"/><path d=\"M12 31l7-12h12l5 12M19 19l6 12H12M28 13h5l-2 6\"/>", "racket": "<ellipse cx=\"17\" cy=\"17\" rx=\"9\" ry=\"11\" transform=\"rotate(-40 17 17)\"/><path d=\"M23.5 24.5l14 14M11 13l12 8M13 9l10 14\"/>", "dumbbell": "<path d=\"M14 24h20M4 20v8M44 20v8\"/><rect x=\"7\" y=\"15\" width=\"7\" height=\"18\" rx=\"2\"/><rect x=\"34\" y=\"15\" width=\"7\" height=\"18\" rx=\"2\"/>", "ball": "<circle cx=\"24\" cy=\"24\" r=\"17\"/><path d=\"M24 15l7 5-3 8h-8l-3-8z\"/><path d=\"M24 15V7M31 20l7-3M28 28l5 7M20 28l-5 7M17 20l-7-3\"/>", "guitar": "<circle cx=\"18\" cy=\"31\" r=\"9\"/><circle cx=\"25\" cy=\"23\" r=\"6\"/><path d=\"M27 21l12-12M35 6l6 6\"/><circle cx=\"19\" cy=\"30\" r=\"2\"/>", "books": "<path d=\"M8 9h10v31H8zM18 12h9v28h-9zM28 12l8-2 7 28-8 2z\"/><path d=\"M11 15h4M21 17h3\"/>", "camera": "<rect x=\"5\" y=\"14\" width=\"38\" height=\"25\" rx=\"3\"/><path d=\"M16 14l3-5h10l3 5M36 19h3\"/><circle cx=\"24\" cy=\"26\" r=\"7\"/>", "carrier": "<rect x=\"7\" y=\"16\" width=\"34\" height=\"23\" rx=\"4\"/><path d=\"M18 10h12M20 10v6M28 10v6M14 22v11M20 22v11M26 22v11M32 22v11\"/>", "tank": "<rect x=\"5\" y=\"12\" width=\"38\" height=\"26\" rx=\"2\"/><path d=\"M5 18h38M14 30c3-3 7-3 9 0-2 3-6 3-9 0zM23 30l3-2v4zM33 26v-2M36 31v-2\"/>", "bottles": "<path d=\"M11 18h9v20a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2zM13 11h5v7h-5z\"/><path d=\"M26 22h13v16a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM29 15h7v7h-7z\"/>", "perfume": "<rect x=\"11\" y=\"18\" width=\"26\" height=\"23\" rx=\"5\"/><path d=\"M19 12h10v6H19zM22 7h4v5h-4zM17 28h14\"/>", "plant": "<path d=\"M14 30h20l-3 12H17z\"/><path d=\"M24 30V16M24 22c-7 0-10-5-10-10 6 0 10 4 10 10zM24 18c0-6 4-10 10-10 0 6-4 10-10 10z\"/>", "boxes": "<path d=\"M5 24h18v15H5zM25 24h18v15H25zM15 9h18v15H15z\"/><path d=\"M11 24v5h6v-5M31 24v5h6v-5M21 9v5h6V9\"/>"};
function itemSVG(l) { const k = l.item && ITEMS[l.item] ? ITEMS[l.item][1] : ''; return IICONS[k] ? `<svg viewBox="0 0 48 48" aria-hidden="true">${IICONS[k]}</svg>` : `<svg viewBox="0 0 24 24" class="s24" aria-hidden="true">${ICONS[l.sub] || ICONS.other}</svg>`; }
const mkThumb = l => l.photos && l.photos.length ? `<img src="${esc(l.photos[0])}" alt="">` : itemSVG(l);
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ICONS.other}</svg>`;
function thumbHTML(l, W = 128, H = 96) {
  if (l.photos && l.photos.length) return `<img src="${esc(l.photos[0])}" alt=""><span class="n">${l.photos.length}</span>`;
  if (l.sec === 'market') return `<div class="ic tint c-${esc(l.sub)}">${itemSVG(l)}</div>`;
  return `<img data-snap="${esc(l.id)}" alt="">`;
}

/* ================= sample listings ================= */
const AGENCIES = ['Riverbank Realty', 'Thongkhan Homes', 'Mekong Key Property', 'Saysettha Land & Home', 'Dongdok Realty', 'Champa Lane Properties'];
const PEOPLE = ['Somphone K.', 'Vilay S.', 'Noy P.', 'Bounmy T.', 'Kim J.', 'Souksavanh L.', 'Phet D.', 'Lee H.', 'Manivone C.', 'Khamla V.', 'Park S.', 'Chanthaly B.', 'Douangdy K.', 'Wang L.', 'Nguyen T.'];
const HOTELS = ['Lantern House', 'Riverbend', 'Saphan Garden', 'Golden Frangipani', 'Teak Lane', 'Lotus Pond', 'Sunset Pier', 'Kham Leaf', 'Moonrise', 'Dok Kham', 'Mekong Lights', 'Phonxay Court'];
const SUFFIX = { hotel: 'Hotel', guest: 'Guesthouse', apartment: 'Apartments', condo: 'Condo' };
const DMULT = { Chanthabuly: 1.35, Sisattanak: 1.3, Xaysetha: 1.1, Sikhottabong: 1, Xaythany: .72, Hadxaifong: .85, Naxaithong: .62, Luangprabang: 1.05, Vangvieng: .8, Pakse: .8, KaysonePhomvihane: .75 };
const DWEIGHT = { Chanthabuly: 1.3, Sisattanak: 1.3, Xaysetha: 1.2, Sikhottabong: 1.1, Xaythany: .55, Hadxaifong: .5, Naxaithong: .15 };
const phone = n => '+856 20 5555 ' + String(100 + (n % 900)).padStart(4, '0');
function placeIn(r, city) {
  const g = GEO[city]; const ws = g.v.map(v => v.pts.length ? (DWEIGHT[g.d[v.d].en] || 1) / Math.sqrt(v.a / 4e5 + 1) : 0);
  let tot = ws.reduce((a, b) => a + b, 0), x = r() * tot, vi = 0; for (; vi < ws.length; vi++) if ((x -= ws[vi]) < 0) break;
  const v = g.v[Math.min(vi, g.v.length - 1)], p = pick(r, v.pts);
  return { city, vi: v.i, di: v.d, x: p[0] + (r() - .5) * 40, y: p[1] + (r() - .5) * 40 };
}
function nice(v, cur, unit) {
  const lv = cur === 'LAK' ? v * RATES.LAK : cur === 'THB' ? v * RATES.THB : v;
  const step = cur === 'LAK' ? (lv > 1e9 ? 1e7 : lv > 1e7 ? 1e5 : 1e4) : cur === 'THB' ? (lv > 1e6 ? 1e4 : lv > 1e4 ? 100 : 10) : (lv > 1e5 ? 1000 : lv > 2000 ? 50 : lv > 200 ? 10 : 1);
  return Math.max(step, Math.round(lv / step) * step);
}
function pickCur(r, city, mix) { const w = city === 'svk' || city === 'pkz' ? [['USD', .45], ['THB', .35], ['LAK', .2]] : mix; return wpick(r, w); }
const FTS = { house: ['garden', 'quiet', 'new', 'furnished', 'road'], villa: ['pool', 'garden', 'furnished'], townhouse: ['new', 'quiet', 'furnished'], shophouse: ['road', 'new'], land: ['corner', 'road', 'quiet', 'river'], condo: ['pool', 'river', 'furnished'], apartment: ['furnished', 'wifi', 'quiet'], hotel: ['breakfast', 'wifi', 'river', 'pool'], guest: ['breakfast', 'wifi', 'garden', 'quiet'] };
let SEQ = 0;
const codeOf = i => { let x = ((i + 11) * 2654435761) >>> 0, s = 'BD'; for (let k = 0; k < 4; k++) { s += AL[x % 32]; x = Math.floor(x / 32); } return s; };
function mk(sec, i, r, o) { const id = sec[0] + i; return Object.assign({ id, code: codeOf(SEQ++), sec, status: 'live', days: Math.floor(r() * 26), featured: r() < .1 }, o); }
function genProperty(sec, i, r) {
  const city = wpick(r, sec === 'agent' ? [['vte', 78], ['lpb', 8], ['pkz', 6], ['svk', 5], ['vv', 3]] : [['vte', 70], ['lpb', 10], ['pkz', 8], ['svk', 8], ['vv', 4]]);
  const pl = placeIn(r, city), m = (DMULT[GEO[city].d[pl.di].en] || 1) * between(r, .85, 1.15);
  const kind = wpick(r, sec === 'agent' ? [['house', 30], ['townhouse', 13], ['villa', 8], ['shophouse', 10], ['land', 17], ['condo', 12], ['apartment', 10]] : [['house', 35], ['townhouse', 15], ['land', 25], ['condo', 10], ['shophouse', 8], ['villa', 7]]);
  const deal = kind === 'land' ? 'sale' : r() < (kind === 'condo' || kind === 'apartment' ? .65 : .42) ? 'rent' : 'sale';
  const A = { house: [140, 420], villa: [350, 900], townhouse: [90, 180], shophouse: [120, 300], land: [300, 2400], condo: [40, 120], apartment: [35, 90] }[kind];
  let area = Math.round(between(r, ...A) / (kind === 'land' ? 50 : 5)) * (kind === 'land' ? 50 : 5);
  if (kind === 'land' && /Xaythany|Hadxaifong|Naxaithong/.test(GEO[city].d[pl.di].en)) area *= 2;
  const beds = { house: 2 + Math.floor(r() * 4), villa: 4 + Math.floor(r() * 3), townhouse: 2 + Math.floor(r() * 3), shophouse: 0, land: 0, condo: 1 + Math.floor(r() * 3), apartment: 1 + Math.floor(r() * 2) }[kind];
  const baths = kind === 'land' ? 0 : Math.max(1, beds - Math.floor(r() * 2));
  const floors = kind === 'shophouse' ? 2 + Math.floor(r() * 3) : kind === 'villa' || kind === 'townhouse' ? 2 : 1;
  let usdv, unit = deal === 'rent' ? 'month' : 'total';
  if (deal === 'rent') usdv = { house: 280 + area * 2.2, villa: 900 + area * 2.6, townhouse: 300 + area * 2, shophouse: 400 + area * 4.5, condo: 300 + area * 7, apartment: 180 + area * 6 }[kind] * m;
  else if (kind === 'land') { const ppsqm = 60 * m * between(r, .7, 1.3); if (r() < .35) { usdv = ppsqm; unit = 'sqm'; } else usdv = ppsqm * area; }
  else usdv = { house: 420, villa: 560, townhouse: 620, shophouse: 1050, condo: 1400, apartment: 1100 }[kind] * area * m;
  const cur = unit === 'sqm' ? 'USD' : pickCur(r, city, sec === 'agent' ? [['USD', .72], ['LAK', .16], ['THB', .12]] : [['USD', .45], ['LAK', .4], ['THB', .15]]);
  const ft = pick(r, FTS[kind]);
  const seller = sec === 'agent' ? { name: AGENCIES[i % AGENCIES.length], role: 'agent', phone: phone(111 + i % AGENCIES.length) } : { name: PEOPLE[i % PEOPLE.length], role: 'person', phone: phone(121 + i % PEOPLE.length) };
  return mk(sec, i, r, Object.assign(pl, { kind, deal, sub: kind === 'land' ? 'land' : deal, price: nice(usdv, cur), cur, unit, area, beds, baths, floors, ft, verified: sec === 'agent', seller }));
}
function genStay(i, r) {
  const city = wpick(r, [['vte', 45], ['lpb', 25], ['vv', 15], ['pkz', 8], ['svk', 7]]);
  const pl = placeIn(r, city), m = between(r, .8, 1.25) * (city === 'lpb' ? 1.15 : 1);
  const kind = wpick(r, city === 'lpb' || city === 'vv' ? [['hotel', 40], ['guest', 35], ['apartment', 15], ['condo', 10]] : [['hotel', 32], ['apartment', 35], ['condo', 18], ['guest', 15]]);
  const base = HOTELS[(i * 7) % HOTELS.length], hname = base === 'Lantern House' && kind === 'hotel' ? base : base + ' ' + SUFFIX[kind];
  let unit = 'night', usdv, room = '', beds = 1;
  if (kind === 'hotel') { room = pick(r, ['deluxe', 'twin', 'suite']); usdv = { deluxe: 45, twin: 35, suite: 85 }[room] * m; }
  else if (kind === 'guest') { room = 'guest'; usdv = 18 * m; }
  else { beds = 1 + Math.floor(r() * 2); if (r() < (kind === 'condo' ? .4 : .15)) usdv = (kind === 'condo' ? 32 : 24) * (beds === 2 ? 1.4 : 1) * m; else { unit = 'month'; usdv = (kind === 'condo' ? 450 : 260) * (beds === 2 ? 1.5 : 1) * m; } }
  const cur = pickCur(r, city, [['LAK', .45], ['USD', .4], ['THB', .15]]);
  return mk('stay', i, r, Object.assign(pl, { kind, hname, room, sub: kind === 'guest' ? 'other' : kind, beds, baths: 1, price: nice(usdv, cur), cur, unit, area: 0, ft: pick(r, FTS[kind === 'guest' ? 'guest' : kind === 'hotel' ? 'hotel' : kind]), verified: true, seller: { name: hname, role: 'owner', phone: phone(140 + (i * 7) % HOTELS.length) } }));
}
const IPR = { cooker: [15, 40], washer: [80, 180], fan: [12, 30], stove: [20, 50], galaxy: [180, 300], ipad: [150, 260], tv: [120, 260], wardrobe: [60, 180], desk: [40, 110], helmet: [15, 45], sneakers: [25, 70], bag: [15, 60], carseat: [35, 90], lego: [20, 70], dumbbell: [20, 45], football: [5, 15], camera: [280, 420], tank: [20, 60], perfume: [25, 80], plants: [3, 15], vios: [9500, 15000], ranger: [15000, 24000], click: [650, 950], table: [180, 380], sofa: [120, 320], aircon: [180, 320], fridge: [220, 450], iphone: [450, 700], macbook: [380, 650], sinh: [70, 220], stroller: [40, 120], kbike: [25, 60], racket: [15, 45], mtb: [90, 260], guitar: [50, 140], books: [12, 35], carrier: [10, 30], skin: [25, 70], boxes: [6, 15] };
const FREEABLE = new Set(['boxes', 'books', 'carrier', 'plants', 'football', 'fan']);
function genMarket(i, r) {
  const city = wpick(r, [['vte', 80], ['lpb', 7], ['pkz', 6], ['svk', 5], ['vv', 2]]);
  const pl = placeIn(r, city), keys = Object.keys(ITEMS), item = keys[(i * 7 + Math.floor(r() * 5)) % keys.length];
  const cur = wpick(r, [['LAK', .7], ['USD', .2], ['THB', .1]]);
  const free = FREEABLE.has(item) && r() < .4, price = free ? 0 : nice(between(r, ...IPR[item]), cur);
  const days = Math.floor(r() ** 2.3 * 24), hr = Math.floor(r() * 23), mn = 1 + Math.floor(r() * 58);
  const likes = Math.floor(r() ** 1.8 * 28), views = likes * 7 + 12 + Math.floor(r() * 90);
  const st = wpick(r, [['sale', 80], ['reserved', 10], ['sold', 10]]), nego = !free && r() < .45, si = (i * 3 + Math.floor(r() * 2)) % PEOPLE.length;
  return mk('market', i, r, Object.assign(pl, { kind: 'item', item, sub: ITEMS[item][0], price, cur, unit: 'total', cond: wpick(r, [['new', 2], ['like', 4], ['used', 6]]), featured: false, verified: false, days, hr, mn, likes, views, st, nego, seller: { name: PEOPLE[si], role: 'person', phone: phone(121 + si) } }));
}
function buildSamples() {
  const out = [];
  for (let i = 0; i < 72; i++) out.push(genProperty('agent', i, rng(1000 + i)));
  for (let i = 0; i < 40; i++) out.push(genStay(i, rng(2000 + i)));
  for (let i = 0; i < 36; i++) out.push(genProperty('owner', i, rng(3000 + i)));
  for (let i = 0; i < 96; i++) out.push(genMarket(i, rng(4000 + i)));
  return out;
}

/* ================= filters ================= */
const PRESETS = {
  prop: [['s', [[0, 1e5], [1e5, 2e5], [2e5, 4e5], [4e5, 0]], 'price_sale'], ['r', [[0, 500], [500, 1000], [1000, 2000], [2000, 0]], 'price_rent']],
  stay: [['n', [[0, 30], [30, 60], [60, 100], [100, 0]], 'price_night'], ['r', [[0, 400], [400, 800], [800, 0]], 'price_rent']],
  market: [['i', [[0, 25], [25, 100], [100, 500], [500, 0]], 'price_item']]
};
const presetGroup = sec => sec === 'stay' ? PRESETS.stay : sec === 'market' ? PRESETS.market : PRESETS.prop;
function moneyLabel(usdv) { const c = S.cur === 'orig' ? 'USD' : S.cur; const v = usdv * RATES[c]; return SYM[c] + num(v, v >= 1e4, 'en-US'); }
function presetLabel(a, b) { return b ? `${moneyLabel(a)}–${moneyLabel(b)}` : a ? t('over', { v: moneyLabel(a) }) : t('under', { v: moneyLabel(b) }); }
function modeOf(l) { if (l.sec === 'market') return 'i'; if (l.unit === 'night') return 'n'; if (l.unit === 'month') return 'r'; return 's'; }
function passes(l) {
  const f = S.f[l.sec];
  if (f.sub !== 'all' && l.sub !== f.sub) return false;
  if (l.sec === 'market' && f.cat !== 'all' && l.sub !== f.cat) return false;
  if (f.price) { const [m, a, b] = f.price.split(':'); if (modeOf(l) !== m) return false; const v = usdTotal(l); if (v < +a || (+b && v > +b)) return false; }
  if (f.rooms && !(l.beds >= f.rooms)) return false;
  if (f.area) { const [a, b] = f.area.split('-').map(Number); if (!l.area || l.area < a || (b && l.area > b)) return false; }
  if (f.cond && l.cond !== f.cond) return false;
  if (S.q && !searchText(l).includes(S.q.toLowerCase())) return false;
  return true;
}
function applyFilters() { S.filtered = S.listings.filter(l => l.status === 'live' && l.sec === S.tab && passes(l)); S.pinDirty = true; MV && MV.req(); updateList(); renderCities(); S.mkShown = 40; renderFeed(); }

function setCredit() { const el = $('#credit'); if (!el) return; const open = S.creditOpen, min = S.creditMin && !open; el.classList.toggle('min', min); el.innerHTML = (min ? '' : TILES.ok !== false ? `<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>` : `<span>BaanDee</span>`) + `<button type="button" class="cinfo" data-credit aria-expanded="${!!open}" aria-label="${esc(t('map_info'))}">i</button>` + (open ? `<span class="cmore">${esc(t('map_note') + ' · ' + t('approx'))}</span>` : ''); }
/* ================= header, tabs, filter bar ================= */
function renderStatic() {
  document.documentElement.lang = S.lang;
  for (const el of $$('[data-i]')) el.textContent = t(el.dataset.i);
  $('#q').placeholder = t('search_ph');
  for (const s of $$('.langSel')) s.innerHTML = LANGS.map(([k, n]) => `<option value="${k}"${k === S.lang ? ' selected' : ''}>${n}</option>`).join('');
  for (const s of $$('.curSel')) s.innerHTML = [['orig', t('cur_orig')], ['LAK', '₭ LAK'], ['USD', '$ USD'], ['THB', '฿ THB']].map(([k, n]) => `<option value="${k}"${k === S.cur ? ' selected' : ''}>${esc(n)}</option>`).join('');
  $('#tabs').innerHTML = SECS.map(s => `<button type="button" role="tab" data-tabsec="${s}" aria-selected="${S.tab === s}">${esc(t('nav_' + s))}</button>`).join('');
  $('#loginLbl').textContent = S.user ? S.user.name : t('login');
  $('#savedN').textContent = S.saved.size; $('#bnSaved').textContent = S.saved.size || '';
  $('#sortSel').innerHTML = ['new', 'low', 'high'].map(k => `<option value="${k}"${S.sort === k ? ' selected' : ''}>${esc(t('sort_' + k))}</option>`).join('');
  setCredit();
  const lg = S.tab === 'stay' ? [['stay', t('nav_stay')]] : S.tab === 'market' ? [['market', t('nav_market')]] : [['sale', t('sale')], ['rent', t('rent')], ['land', t('land')]];
  $('#legend').innerHTML = lg.map(([k, n]) => `<span><i style="background:var(--c-${k})"></i>${esc(n)}</span>`).join('');
  renderFbar(); renderFeed();
}
function sel(id, opts, val, on) { return `<select class="fs${on ? ' on' : ''}" data-f="${id}" aria-label="${id}">${opts}</select>`; }
const o = (v, label, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(label)}</option>`;
function renderFbar() {
  const s = S.tab, f = S.f[s]; let h = '';
  if (s === 'market') h += `<button type="button" class="fs on" data-mkfeed>${icon('list')}${esc(t('mk_feed'))}</button>`;
  const subs = { agent: ['all', 'sale', 'rent', 'land'], owner: ['all', 'sale', 'rent'], stay: ['all', 'hotel', 'apartment', 'condo', 'other'] }[s];
  if (subs) h += `<div class="seg" role="group">${subs.map(k => `<button type="button" data-sub="${k}" aria-pressed="${f.sub === k}">${esc(k === 'all' ? t('all') : t(k))}</button>`).join('')}</div>`;
  if (s === 'market') h += sel('cat', o('all', t('cat_any'), f.cat) + ['vehicle', 'furniture', 'appliance', 'electronics', 'fashion', 'kids', 'sports', 'hobby', 'pets', 'beauty', 'other'].map(k => o(k, t('m_' + k), f.cat)).join(''), f.cat, f.cat !== 'all');
  h += sel('price', o('', t('price_any'), f.price) + presetGroup(s).map(([m, rs, lab]) => `<optgroup label="${esc(t(lab))}">${rs.map(([a, b]) => o(`${m}:${a}:${b}`, presetLabel(a, b), f.price)).join('')}</optgroup>`).join(''), f.price, !!f.price);
  if (s !== 'market') h += sel('rooms', o(0, t('rooms_any'), f.rooms) + [1, 2, 3, 4].map(n => o(n, t('rooms_n', { n }), f.rooms)).join(''), f.rooms, !!f.rooms);
  if (s === 'agent' || s === 'owner') h += sel('area', o('', t('area_any'), f.area) + [['0-100', t('under', { v: '100' + t('sqm') })], ['100-200', '100–200' + t('sqm')], ['200-400', '200–400' + t('sqm')], ['400-0', t('over', { v: '400' + t('sqm') })]].map(([v, n]) => o(v, n, f.area)).join(''), f.area, !!f.area);
  if (s === 'market') h += sel('cond', o('', t('cond_any'), f.cond) + ['new', 'like', 'used'].map(k => o(k, cap(t('c_' + k)), f.cond)).join(''), f.cond, !!f.cond);
  const dirty = JSON.stringify(f) !== JSON.stringify(blankF()) || S.q;
  if (S.q) h += `<span class="vsep"></span><button type="button" class="fs on" data-clearq>“${esc(S.q)}” ×</button>`;
  if (dirty) h += `<button type="button" class="fr" data-reset><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>${esc(t('reset'))}</button>`;
  $('#fbar').innerHTML = h;
}
function renderCities() {
  const cnt = {}; for (const l of S.filtered) cnt[l.city] = (cnt[l.city] || 0) + 1;
  $('#mcity').innerHTML = CITIES.map(c => `<button type="button" data-city="${c}" aria-pressed="${MV && MV.city === c}">${esc(place(c))} ${cnt[c] || 0}</button>`).join('');
}

/* ================= pins ================= */
let MV = null;
function layoutPins() {
  const mv = MV, host = $('#pins'); if (!mv || !mv.W) return;
  S.pinBase = { city: mv.city, cx: mv.cx, cy: mv.cy, mpp: mv.mpp }; S.pinDirty = false; host.style.transform = '';
  const items = S.filtered.filter(l => l.city === mv.city), W = mv.W, H = mv.H; let h = '';
  if (mv.mpp > DIST_MPP && mv.city === 'vte') {
    const g = GEO[mv.city], cnt = new Array(g.d.length).fill(0);
    for (const l of items) cnt[l.di]++;
    g.d.forEach((d, i) => { if (!cnt[i]) return; h += `<button type="button" class="dbub" data-dist="${i}" style="transform:translate(${mv.sx(d.c[0]).toFixed(1)}px,${mv.sy(d.c[1]).toFixed(1)}px) translate(-50%,-50%)"><b>${esc(dname(mv.city, i))}</b><span>${esc(t('count', { n: cnt[i] }))}</span></button>`; });
  } else {
    const cells = new Map();
    for (const l of items) {
      const x = mv.sx(l.x), y = mv.sy(l.y); if (x < -W || x > 2 * W || y < -H || y > 2 * H) continue;
      const k = Math.floor(x / 74) + ':' + Math.floor(y / 42); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([l, x, y]);
    }
    const sel = S.sel, hov = S.hover;
    for (const arr of cells.values()) {
      const one = arr.length === 1 || arr.some(([l]) => l.id === sel) && arr.length < 3;
      if (one) for (const [l, x, y] of arr) h += `<button type="button" class="pin s-${kindKey(l)}${l.id === sel || l.id === hov ? ' on' : ''}" data-pin="${esc(l.id)}" style="transform:translate(${x.toFixed(1)}px,${(y - 6).toFixed(1)}px) translate(-50%,-100%)">${esc(pinPrice(l))}</button>`;
      else { let sx = 0, sy = 0; for (const a of arr) { sx += a[1]; sy += a[2]; } sx /= arr.length; sy /= arr.length; h += `<button type="button" class="clu" data-clu="${sx.toFixed(0)},${sy.toFixed(0)}" style="transform:translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%)">${arr.length}</button>`; }
    }
  }
  host.innerHTML = h;
}
function onMainDraw(mv) {
  const b = S.pinBase;
  if (!b || S.pinDirty || b.city !== mv.city || Math.abs(b.mpp - mv.mpp) > 1e-9) layoutPins();
  else $('#pins').style.transform = `translate(${((b.cx - mv.cx) / mv.mpp).toFixed(1)}px,${((mv.cy - b.cy) / mv.mpp).toFixed(1)}px)`;
}
function onMainSettle() { S.shown = 30; S.pinDirty = true; MV.req(); updateList(); renderCities(); persist(); }

/* ================= list ================= */
function sortList(a) {
  const so = S.sort;
  return a.sort(so === 'low' ? (x, y) => usdTotal(x) - usdTotal(y) : so === 'high' ? (x, y) => usdTotal(y) - usdTotal(x) : (x, y) => (y.featured - x.featured) || (x.days - y.days));
}
function card(l, cls = '') {
  const sv = S.saved.has(l.id);
  return `<article class="it${l.id === S.sel ? ' on' : ''} ${cls}" data-id="${esc(l.id)}" tabindex="0">
<div class="th">${thumbHTML(l)}</div>
<div><div class="l1"><span class="dl k-${kindKey(l)}">${esc(dealLabel(l))}</span><span class="pr">${priceHTML(l, true)}</span></div>
<div class="l2">${esc(title(l))}</div><div class="l3">${esc(metaTxt(l))}</div>
<div class="l4">${esc(where(l))}</div>
<div class="l4">${l.featured ? `<span class="tagf">${esc(t('featured'))}</span>` : ''}${l.verified ? `<span class="tagp">${esc(t('verified'))}</span>` : ''}<span>${esc(l.seller.name)}</span></div></div>
<button type="button" class="hrt" data-heart="${esc(l.id)}" aria-pressed="${sv}" aria-label="${esc(t(sv ? 'unsave' : 'save'))}">${icon('heart')}</button></article>`;
}
function fillSnaps(root) {
  const imgs = [...root.querySelectorAll('img[data-snap]')]; let i = 0;
  const step = () => { const end = performance.now() + 12; while (i < imgs.length && performance.now() < end) { const im = imgs[i++], l = find(im.dataset.snap); if (l) im.src = snap(l, 128, 96, 4.5); im.removeAttribute('data-snap'); } if (i < imgs.length) setTimeout(step, 0); };
  step();
}
function updateList() {
  if (!MV || !MV.W) return;
  const [x0, y0, x1, y1] = MV.bounds();
  S.inView = sortList(S.filtered.filter(l => l.city === MV.city && l.x >= x0 && l.x <= x1 && l.y >= y0 && l.y <= y1));
  $('#inView').textContent = t('in_view', { n: S.inView.length });
  const shown = S.inView.slice(0, S.shown);
  $('#cards').innerHTML = shown.length ? shown.map(l => card(l)).join('') + (S.inView.length > S.shown ? `<button type="button" class="btn2 morebtn" data-more>${esc(t('more'))} (${S.inView.length - S.shown})</button>` : '')
    : `<div class="empty"><p>${esc(t('empty_view'))}</p><button type="button" class="btn2" data-wholecity>${esc(t('whole_city'))}</button></div>`;
  fillSnaps($('#cards'));
  $('#mempty').hidden = !!S.inView.length || !S.filtered.length;
  setToggle();
}
function setToggle() {
  const map = document.body.classList.contains('v-map');
  $('#vtog').innerHTML = map ? `<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>${esc(t('view_list'))} · ${S.inView.length}` : `<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>${esc(t('view_map'))}`;
}

/* ================= detail ================= */
const find = id => S.listings.find(l => l.id === id) || S.pending.find(l => l.id === id);
const shareURL = l => location.href.split('#')[0] + '#l-' + l.code;
function qrSVG(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) { return ''; } }
function facts(l) {
  const c = [];
  if (l.sec === 'market') { c.push([t('m_' + l.sub), t('f_cat')]); c.push([cap(t('c_' + l.cond)), t('cond')]); }
  else if (l.kind === 'land') { c.push([num(l.area) + t('sqm'), t('area')]); if (l.unit === 'sqm') { const [v, cu] = conv(l.price * l.area, l.cur); c.push([SYM[cu] + num(v, v >= 1e5), t('u_total')]); } else { const [v, cu] = conv(l.price / l.area, l.cur); c.push([SYM[cu] + num(v), t('price_per_sqm')]); } }
  else if (l.sec === 'stay') { c.push([t(l.kind === 'guest' ? 'k_guest' : l.kind), t('f_kind')]); if (l.beds) c.push([l.beds, t('beds')]); }
  else { if (l.kind !== 'shophouse') c.push([l.beds, t('beds')]); c.push([l.baths, t('baths')]); c.push([num(l.area) + t('sqm'), t('area')]); if (l.floors > 1) c.push([l.floors, t('floors')]); }
  return c.map(([v, k]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('');
}
function rows(l) {
  const r = [[t('deal_type'), dealLabel(l)]];
  const [v, c] = conv(l.price, l.cur); r.push([t('f_price'), SYM[c] + num(v) + unitTxt(l) + (c !== l.cur ? ` (${t('orig_price')} ${SYM[l.cur]}${num(l.price)})` : '')]);
  if (l.area) r.push([t('area'), areaTxt(l.area)]);
  if (l.sec !== 'market' && l.kind !== 'land' && l.kind !== 'shophouse' && l.beds) r.push([t('beds') + ' / ' + t('baths'), `${l.beds} / ${l.baths}`]);
  if (l.ft) r.push([t('feature'), cap(t('ft_' + l.ft))]);
  r.push([t('f_loc'), where(l)]);
  r.push([t('listed'), ago(l.days)]);
  r.push([t('code'), l.code]);
  return r.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
}
function openDetail(id, center) {
  const l = find(id); if (!l) return;
  if (l.sec === 'market') return openMk(id);
  S.sel = id; S.pinDirty = true;
  if (MV && l.status === 'live' && l.city !== MV.city) MV.setCity(l.city, [l.x, l.y, 3]);
  else if (MV && center !== false) { const x = MV.sx(l.x), y = MV.sy(l.y), pad = 60; if (x < pad || x > MV.W - pad || y < pad || y > MV.H - pad) { MV.cx = l.x; MV.cy = l.y; MV.clamp(); MV.changed(); } }
  MV && MV.req();
  for (const el of $$('.it')) el.classList.toggle('on', el.dataset.id === id);
  const sv = S.saved.has(l.id), url = shareURL(l), ti = title(l), digits = l.seller.phone.replace(/\D/g, '');
  const media = l.photos && l.photos.length ? `<div class="gal">${l.photos.map(p => `<img src="${esc(p)}" alt="">`).join('')}</div>` : `<div class="dmap" id="dmap"><canvas></canvas><span class="mcr">© OpenStreetMap</span></div><span class="cap">${esc(t('no_photo'))}</span>`;
  const near = S.listings.filter(x => x.status === 'live' && x.id !== l.id && x.sec === l.sec && x.city === l.city).map(x => [x, (x.x - l.x) ** 2 + (x.y - l.y) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]);
  const d = $('#detail');
  d.innerHTML = `<div class="dtop"><button type="button" class="back" data-closedetail><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>${esc(t('back'))}</button><div style="display:flex;gap:4px"><button type="button" class="hrt" style="position:static" data-heart="${esc(l.id)}" aria-pressed="${sv}" aria-label="${esc(t(sv ? 'unsave' : 'save'))}">${icon('heart')}</button></div></div>
<div class="dmedia">${media}</div>
<div class="ds"><div class="dprice"><span class="dl k-${kindKey(l)}">${esc(dealLabel(l))}</span><span class="pr">${priceHTML(l)}</span>${l.status === 'pending' ? `<span class="tagf">${esc(t('pending'))}</span>` : ''}</div><div class="dttl">${esc(ti)}</div><div class="dloc">${esc(where(l))}</div><div class="facts">${facts(l)}</div></div>
<div class="ds"><h3>${esc(t('info'))}</h3><table class="tbl">${rows(l)}</table></div>
<div class="ds"><h3>${esc(t('desc'))}</h3><p style="margin:0">${esc(desc(l))}</p></div>
<div class="ds"><h3>${esc(t('by'))}</h3><div class="who"><div class="av">${esc(l.seller.name.slice(0, 1))}</div><div><b>${esc(l.seller.name)}</b><small>${esc(t('r_' + l.seller.role))}${l.verified ? ' · ' + esc(t('verified')) : ''}</small></div></div><div class="dact"><button type="button" class="btn2" data-contract="${esc(l.id)}">${icon('doc')}${esc(t('write_contract'))}</button><button type="button" class="btn2" data-docs="check">${icon('check')}${esc(t('deal_check'))}</button></div></div>
<div class="ds"><h3>${esc(t('share'))}</h3><div class="share"><div class="qr">${qrSVG(url)}</div><div><p class="note" style="margin:0">${esc(t('qr_note'))}</p><div class="url">${esc(url)}</div><button type="button" class="btn2" data-copy="${esc(url)}">${esc(t('copy'))}</button></div></div></div>
${near.length ? `<div class="ds near"><h3>${esc(t('nearby'))}</h3>${near.map(x => card(x)).join('')}</div>` : ''}
<div class="dbar"><button type="button" class="mhrt" data-heart="${esc(l.id)}" aria-pressed="${sv}" aria-label="${esc(t(sv ? 'unsave' : 'save'))}">${icon('heart')}</button><span class="vr"></span><div class="mbp"><b>${priceHTML(l)}</b><small>${esc(dealLabel(l))}</small></div><div class="mcta"><div class="mcon" hidden><a class="wa" href="https://wa.me/${digits}" target="_blank" rel="noopener">WhatsApp</a><a class="ln" href="https://line.me/R/msg/text/?${encodeURIComponent(ti + ' ' + url)}" target="_blank" rel="noopener">LINE</a><a class="tl" href="tel:+${digits}">${esc(t('call'))} ${esc(l.seller.phone)}</a></div><button type="button" class="mcbtn" data-mkcon aria-expanded="false">${esc(t('contact'))}</button></div></div>`;
  d.hidden = false; d.scrollTop = 0; fillSnaps(d);
  if (S.dmv) { S.dmv.destroy(); S.dmv = null; }
  const dm = $('#dmap'); if (dm) { S.dmv = new MapView(dm, dm.querySelector('canvas'), { tiles: true, static: true, districts: false, marker: { x: l.x, y: l.y, col: pinCol(l) } }); S.dmv.setCity(l.city, [l.x, l.y + 40, 1.6]); }
}
function closeDetail() { if (S.dmv) { S.dmv.destroy(); S.dmv = null; } $('#detail').hidden = true; S.sel = null; S.pinDirty = true; MV && MV.req(); for (const el of $$('.it.on')) el.classList.remove('on'); }

/* ================= overlays ================= */
let lastFocus = null;
function openModal(html, small) {
  const ov = $('#ov'), p = $('#panel'); if (ov.hidden) lastFocus = document.activeElement;
  if (S.pick) { S.pick.destroy(); S.pick = null; }
  p.className = 'panel' + (small ? ' sm' : ''); p.innerHTML = `<button type="button" class="x" data-close aria-label="${esc(t('close'))}">×</button>` + html;
  ov.hidden = false; ov.scrollTop = 0;
  const f = p.querySelector('input:not([type=file]),select,textarea,.opt'); if (f) f.focus({ preventScroll: true });
}
function closeModal() { $('#ov').hidden = true; S.view = null; setBn(window.Docs && Docs.isOpen() ? 'docs' : $('#drawer').classList.contains('open') ? 'saved' : 'home'); if (S.pick) { S.pick.destroy(); S.pick = null; } if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
let toastT; function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200); }
function openSaved() {
  const d = $('#drawer'), items = [...S.saved].map(find).filter(Boolean);
  d.innerHTML = `<div class="dtop"><h2>${esc(t('saved_t'))} ${items.length}</h2><button type="button" class="x" style="position:static" data-closedrawer aria-label="${esc(t('close'))}">×</button></div>` + (items.length ? items.map(l => card(l)).join('') : `<p class="empty">${esc(t('saved_e'))}</p>`);
  d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); fillSnaps(d); setBn('saved');
}
function closeSaved() { const d = $('#drawer'); d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); setBn('home'); }
function toggleSave(id) {
  S.saved.has(id) ? S.saved.delete(id) : S.saved.add(id); persist(); $('#savedN').textContent = S.saved.size;
  for (const b of $$(`[data-heart="${CSS.escape(id)}"]`)) { const on = S.saved.has(id); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', t(on ? 'unsave' : 'save')); }
  if ($('#drawer').classList.contains('open')) openSaved();
  $('#bnSaved').textContent = S.saved.size || ''; if (feedMode()) renderFeedKeep();
}

/* ================= posting with a location picker ================= */
function openPost() {
  S.view = openPost;
  openModal(`<h2>${esc(t('post_t'))}</h2><div class="opts">${[['agent', 1], ['stay', 1], ['owner', 0], ['market', 0]].map(([s, code]) => `<button type="button" class="opt" data-post="${s}"><span class="oi">${icon(s)}</span><span><b>${esc(t('p_' + s))}</b><small>${esc(t('p_' + s + '_d'))}</small></span><em>${esc(t(code ? 'need_code' : 'no_signup'))}</em></button>`).join('')}</div><p class="note">${esc(t('review_note'))}</p>`, true);
}
function choosePost(type) {
  S.postType = type; const need = type === 'agent' ? 'agent' : type === 'stay' ? 'owner' : null;
  if (need && (!S.user || S.user.role !== need)) return openLogin(need);
  openForm(type);
}
const fld = (id, label, html, req, wide) => `<div class="fld${wide ? ' w' : ''}"><label for="${id}">${esc(label)}${req ? ' *' : ''}</label>${html}</div>`;
function openForm(type) {
  S.view = () => openForm(type); S.files = [];
  const u = S.user && ((type === 'agent' && S.user.role === 'agent') || (type === 'stay' && S.user.role === 'owner')) ? S.user : null;
  const kinds = type === 'agent' ? ['house', 'villa', 'townhouse', 'shophouse', 'land', 'condo', 'apartment'] : type === 'owner' ? ['house', 'villa', 'townhouse', 'shophouse', 'land', 'condo'] : ['hotel', 'apartment', 'condo', 'guest'];
  const kl = k => t(T['k_' + k] ? 'k_' + k : k);
  const city0 = feedMode() ? S.mk.city : MV ? MV.city : 'vte';
  let f = '';
  if (type === 'market') { f += fld('fCat', t('f_cat'), `<select id="fCat">${['vehicle', 'furniture', 'appliance', 'electronics', 'fashion', 'kids', 'sports', 'hobby', 'pets', 'beauty', 'other'].map(k => o(k, t('m_' + k))).join('')}</select>`, true); f += fld('fCond', t('cond'), `<select id="fCond">${['new', 'like', 'used'].map(k => o(k, cap(t('c_' + k)), 'used')).join('')}</select>`); }
  else { f += fld('fKind', t('f_kind'), `<select id="fKind">${kinds.map(k => o(k, kl(k))).join('')}</select>`, true); f += type === 'stay' ? fld('fUnit', t('f_unit'), `<select id="fUnit">${o('night', t('u_night'))}${o('month', t('u_month'))}</select>`) : fld('fDeal', t('f_deal'), `<select id="fDeal">${o('sale', t('sale'))}${o('rent', t('rent'))}</select>`); }
  f += fld('fTitle', t('f_title'), `<input id="fTitle" maxlength="80">`, type === 'market' || type === 'stay', true);
  f += fld('fPrice', t('f_price'), `<input id="fPrice" type="number" min="0" step="any" inputmode="decimal">`, true);
  f += fld('fCur', t('cur'), `<select id="fCur">${['USD', 'LAK', 'THB'].map(c => o(c, SYM[c] + ' ' + c)).join('')}</select>`);
  if (type !== 'market') { f += fld('fBeds', t('beds'), `<input id="fBeds" type="number" min="0" max="20" value="2">`); if (type !== 'stay') { f += fld('fBaths', t('baths'), `<input id="fBaths" type="number" min="0" max="20" value="1">`); f += fld('fArea', t('f_area'), `<input id="fArea" type="number" min="0" step="any">`); } }
  f += fld('fCity', t('f_city'), `<select id="fCity">${CITIES.map(c => o(c, place(c), city0)).join('')}</select>`, true, true);
  f += `<div class="fld w"><label>${esc(t('f_loc'))} *</label><div class="pick" id="pickWrap"><canvas id="pickCv"></canvas><svg class="pickmk" id="pickMk" viewBox="0 0 22 30" hidden><path d="M11 29C6 21 1 17 1 11a10 10 0 0 1 20 0c0 6-5 10-10 18z" fill="#1b5fd9" stroke="#fff" stroke-width="2"/><circle cx="11" cy="11" r="4" fill="#fff"/></svg></div><div class="pickinfo" id="pickInfo">${esc(t('pick_loc'))}</div></div>`;
  f += fld('fDesc', t('f_desc'), `<textarea id="fDesc" maxlength="1000"></textarea>`, false, true);
  f += fld('fPhotos', t('f_photos'), `<input id="fPhotos" type="file" accept="image/*" multiple><div class="prev" id="fPrev"></div>`, false, true);
  f += fld('fName', t('f_name'), `<input id="fName" value="${esc(u ? u.name : '')}" maxlength="60">`, true);
  f += fld('fPhone', t('f_phone'), `<input id="fPhone" value="${esc(u ? u.phone || '' : '')}" inputmode="tel" maxlength="30">`, true);
  openModal(`<h2>${esc(t('p_' + type))}</h2>${u ? `<p class="note">${esc(t('signed', { name: u.name }))}</p>` : ''}<form class="f" id="postForm" novalidate>${f}<div class="frow"><span class="err" id="fErr"></span></div><div class="frow"><button type="button" class="btn2" data-backpost>${esc(t('back'))}</button><button type="submit" class="btnp">${esc(t('submit'))}</button></div></form><p class="note">${esc(t('review_note'))}</p>`);
  S.picked = null;
  const mk = $('#pickMk');
  S.pick = new MapView($('#pickWrap'), $('#pickCv'), {
    tiles: true, districts: false,
    onDraw: mv => { if (S.picked && S.picked.city === mv.city) { mk.hidden = false; mk.style.transform = `translate(${mv.sx(S.picked.x)}px,${mv.sy(S.picked.y)}px)`; } else mk.hidden = true; },
    onClick: (x, y) => { const mv = S.pick, v = villageAt(mv.city, x, y); if (!v) return; S.picked = { city: mv.city, x, y, vi: v.i, di: v.d }; $('#pickInfo').textContent = where(S.picked); mv.req(); }
  });
  const v0 = MV && MV.city === city0 ? [MV.cx, MV.cy, Math.min(MV.mpp, 3)] : null;
  S.pick.setCity(city0, v0);
}
function submitPost() {
  const type = S.postType, v = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
  const need = ['fPrice', 'fName', 'fPhone'].concat(type === 'market' || type === 'stay' ? ['fTitle'] : []);
  const miss = need.filter(id => !v(id));
  for (const id of ['fPrice', 'fName', 'fPhone', 'fTitle']) { const e = document.getElementById(id); if (e) e.style.borderColor = miss.includes(id) ? '#e03131' : ''; }
  if (miss.length) { $('#fErr').textContent = t('required'); return; }
  if (!S.picked) { $('#fErr').textContent = t('need_loc'); $('#pickWrap').style.borderColor = '#e03131'; return; }
  const kind = type === 'market' ? 'item' : v('fKind'), deal = type === 'agent' || type === 'owner' ? v('fDeal') : null;
  const sub = type === 'market' ? v('fCat') : type === 'stay' ? (kind === 'guest' ? 'other' : kind) : type === 'agent' && kind === 'land' ? 'land' : kind === 'land' ? 'sale' : deal;
  const unit = type === 'stay' ? v('fUnit') : deal === 'rent' ? 'month' : 'total', ti = v('fTitle'), code = 'BD' + rcode(4);
  const l = Object.assign({}, S.picked, {
    id: 'u' + Date.now(), code, sec: type, kind, deal: kind === 'land' ? 'sale' : deal, sub, unit, custom: !!ti, title: ti, cdesc: v('fDesc'), price: parseFloat(v('fPrice')) || 0, cur: v('fCur'),
    beds: parseInt(v('fBeds')) || 0, baths: parseInt(v('fBaths')) || 0, area: parseFloat(v('fArea')) || 0, floors: 1, cond: v('fCond') || null, item: null, ft: null, featured: false,
    verified: type === 'agent' || type === 'stay', days: 0, status: 'pending', photos: S.files.map(fl => URL.createObjectURL(fl)),
    seller: { name: v('fName'), role: type === 'agent' ? 'agent' : type === 'stay' ? 'owner' : 'person', phone: v('fPhone') }
  });
  if (type === 'stay' && !l.custom) { l.custom = true; l.title = ti; }
  S.pending.unshift(l); persist(); closeModal(); toast(t('sent', { code }));
}

/* ================= login, apply, admin ================= */
function openLogin(need) {
  S.view = () => openLogin(need);
  if (S.user && !need) return openModal(`<h2>${esc(S.user.name)}</h2><p class="note">${esc(t('signed', { name: S.user.name }))} · ${esc(t('r_' + S.user.role))}</p><div class="frow" style="margin-top:16px"><button type="button" class="btn2" data-logout>${esc(t('logout'))}</button><button type="button" class="btnp" data-post="${S.user.role === 'agent' ? 'agent' : 'stay'}">${esc(t('post'))}</button></div>`, true);
  const samples = Object.entries(S.codes).map(([c, x]) => `<span class="code">${esc(c)}</span> ${esc(t('r_' + x.role))}`).join('<br>');
  openModal(`<h2>${esc(t('login_t'))}</h2>${need ? `<p class="note">${esc(t(need === 'agent' ? 'p_agent_d' : 'p_stay_d'))}</p>` : ''}<form class="f" id="loginForm" style="grid-template-columns:1fr" novalidate>${fld('lCode', t('code_ph'), `<input id="lCode" maxlength="8" autocomplete="off" style="text-transform:uppercase;letter-spacing:.1em">`, true)}<span class="err" id="lErr"></span><button type="submit" class="btnp">${esc(t('login'))}</button></form><p class="note">${esc(t('sample_codes'))}:<br>${samples}</p><div class="frow" style="margin-top:14px;justify-content:flex-start"><button type="button" class="btn2" data-apply="agent">${esc(t('apply_agent'))}</button><button type="button" class="btn2" data-apply="owner">${esc(t('apply_owner'))}</button></div>`, true);
  S.loginNeed = need || null;
}
function submitLogin() {
  const c = $('#lCode').value.trim().toUpperCase(), x = S.codes[c];
  if (!x) { $('#lErr').textContent = t('bad_code'); return; }
  S.user = Object.assign({ code: c }, x); persist(); $('#loginLbl').textContent = x.name; toast(t('signed', { name: x.name }));
  if (S.loginNeed && x.role !== S.loginNeed) { closeModal(); toast(t('no_access')); return; }
  if (S.postType && S.loginNeed) openForm(S.postType); else closeModal();
}
function openApply(role) {
  S.view = () => openApply(role);
  openModal(`<h2>${esc(t(role === 'agent' ? 'apply_agent' : 'apply_owner'))}</h2><p class="note">${esc(t('apply_s'))}</p><form class="f" id="applyForm" novalidate>${fld('aRole', t('f_role'), `<select id="aRole">${o('agent', t('r_agent'), role)}${o('owner', t('r_owner'), role)}</select>`, true)}${fld('aCity', t('f_city'), `<select id="aCity">${CITIES.map(c => o(c, place(c))).join('')}</select>`)}${fld('aName', t('f_name'), `<input id="aName" maxlength="60">`, true)}${fld('aCompany', t('f_company'), `<input id="aCompany" maxlength="80">`, true)}${fld('aPhone', t('f_phone'), `<input id="aPhone" inputmode="tel" maxlength="30">`, true, true)}<div class="frow"><span class="err" id="aErr"></span><button type="submit" class="btnp">${esc(t('apply_send'))}</button></div></form>`, true);
}
function submitApply() {
  const g = id => $('#' + id).value.trim();
  if (!g('aName') || !g('aCompany') || !g('aPhone')) { $('#aErr').textContent = t('required'); return; }
  S.apps.unshift({ id: 'a' + Date.now(), role: g('aRole'), name: g('aName'), company: g('aCompany'), phone: g('aPhone'), city: g('aCity'), status: 'pending' });
  persist(); closeModal(); toast(t('applied'));
}
function openAdmin() {
  S.view = openAdmin;
  if (!S.admin) return openModal(`<h2>${esc(t('admin'))}</h2><form class="f" id="adminForm" style="grid-template-columns:1fr" novalidate>${fld('admPw', t('admin_pw'), `<input id="admPw" type="password" autocomplete="off">`, true)}<span class="err" id="admErr"></span><button type="submit" class="btnp">${esc(t('login'))}</button></form><p class="note">${esc(t('admin_hint'))}</p>`, true);
  const pa = S.apps.filter(a => a.status === 'pending' || a.issued);
  let body = '';
  if (S.adminTab === 'listings') body = S.pending.length ? S.pending.map(l => `<div class="qi"><div class="th" data-open="${esc(l.id)}" style="cursor:pointer">${thumbHTML(l)}</div><div><b>${esc(title(l))}</b><small>${esc(t('nav_' + l.sec))} · ${esc(dealLabel(l))} · ${priceHTML(l)}</small><small>${esc(where(l))}</small><small>${esc(l.seller.name)} · ${esc(l.seller.phone)} · ${esc(l.code)}</small></div><div class="qb"><button type="button" class="ok" data-approve="${esc(l.id)}">${esc(t('approve'))}</button><button type="button" class="no" data-reject="${esc(l.id)}">${esc(t('reject'))}</button></div></div>`).join('') : `<p class="note">${esc(t('none'))}</p>`;
  else body = pa.length ? pa.map(a => `<div class="qi"><div class="av" style="width:56px;height:56px">${esc(a.name.slice(0, 1))}</div><div><b>${esc(a.company)}</b><small>${esc(a.name)} · ${esc(t('r_' + a.role))} · ${esc(place(a.city))}</small><small>${esc(a.phone)}</small></div><div class="qb">${a.issued ? `<span class="code">${esc(a.issued)}</span>` : `<button type="button" class="ok" data-appapprove="${esc(a.id)}">${esc(t('approve'))}</button><button type="button" class="no" data-appreject="${esc(a.id)}">${esc(t('reject'))}</button>`}</div></div>`).join('') : `<p class="note">${esc(t('none'))}</p>`;
  openModal(`<h2>${esc(t('admin_t'))}</h2><div class="atabs"><button type="button" data-admtab="listings" aria-selected="${S.adminTab === 'listings'}">${esc(t('t_listings'))} ${S.pending.length}</button><button type="button" data-admtab="apps" aria-selected="${S.adminTab === 'apps'}">${esc(t('t_apps'))} ${S.apps.filter(a => a.status === 'pending').length}</button></div>${body}`);
  fillSnaps($('#panel'));
}

/* ================= search ================= */
function searchPlace(q) {
  const s = q.trim().toLowerCase(); if (s.length < 2) return false;
  for (const c of CITIES) if (PLACES[c].some(n => n.toLowerCase() === s || (s.length > 2 && n.toLowerCase().includes(s)))) { MV.setCity(c); return true; }
  for (const c of CITIES) { const g = GEO[c]; for (let i = 0; i < g.d.length; i++) { const d = g.d[i], o2 = DNAMES[d.en] || {}; if ([d.en, d.lo, o2.ko, o2.th, o2.en].filter(Boolean).some(n => n.toLowerCase().includes(s))) { if (MV.city !== c) MV.setCity(c); MV.fit(d.box, 1); return true; } } }
  for (const c of CITIES) for (const v of GEO[c].v) if (s.length > 2 && (v.n.toLowerCase().includes(s) || v.l.includes(q.trim()))) { MV.setCity(c, [v.c[0], v.c[1], 2.6]); return true; }
  return false;
}

/* ================= events ================= */
document.addEventListener('click', e => {
  if (!e.target.closest('.mcta')) for (const p of $$('.mcon:not([hidden])')) p.hidden = true;
  const tg = e.target.closest('button,a,[data-open],.it,[data-id],[data-mk]'); if (!tg) { if (e.target.id === 'ov') closeModal(); if (e.target.id === 'mdet') closeMk(); if (!e.target.closest('#menu,#menuBtn')) $('#menu').hidden = true; return; }
  const d = tg.dataset;
  if (!tg.closest('#menu') && tg.id !== 'menuBtn') $('#menu').hidden = true;
  if (d.heart) { e.stopPropagation(); return toggleSave(d.heart); }
  if (d.bn) return bottomNav(d.bn);
  if (d.docs) { closeModal(); closeSaved(); closeMk(); closeDetail(); return window.Docs && Docs.open(d.docs); }
  if (d.contract) { const l = find(d.contract); closeModal(); closeDetail(); return window.Docs && Docs.fromListing(l); }
  if (d.mk) { closeSaved(); closeModal(); return openMk(d.mk); }
  if ('mkclose' in d) return closeMk();
  if ('mkarea' in d) return openArea();
  if (d.mkcity) { S.mk.city = d.mkcity; S.mk.di = -1; persist(); S.mkShown = 40; renderFeed(); $('#mkt').scrollTop = 0; return openArea(); }
  if (d.mkdi) { S.mk.di = +d.mkdi; persist(); closeModal(); S.mkShown = 40; renderFeed(); $('#mkt').scrollTop = 0; return; }
  if ('mkall' in d) { S.mk.di = -1; persist(); return renderFeed(); }
  if (d.mkcat) { S.f.market.cat = d.mkcat; renderFbar(); applyFilters(); $('#mkt').scrollTop = 0; return; }
  if ('mkmore' in d) { S.mkShown += 40; return renderFeedKeep(); }
  if ('mkmap' in d) { S.mk.map = true; persist(); setMode(); if (MV && MV.city !== S.mk.city) MV.setCity(S.mk.city); return; }
  if ('mkfeed' in d) { S.mk.map = false; persist(); closeDetail(); setMode(); return renderFeed(); }
  if ('mksell' in d) return choosePost('market');
  if ('mylogin' in d) { S.postType = null; return openLogin(null); }
  if ('openadmin' in d) return openAdmin();
  if ('mkcon' in d) { const p = tg.parentNode.querySelector('.mcon'); p.hidden = !p.hidden; tg.setAttribute('aria-expanded', !p.hidden); return; }
  if ('close' in d) return closeModal();
  if ('closedrawer' in d) return closeSaved();
  if ('closedetail' in d) return closeDetail();
  if (d.open) { closeSaved(); closeModal(); return openDetail(d.open); }
  if (tg.classList.contains('it')) { if (tg.closest('#drawer')) closeSaved(); return openDetail(d.id); }
  if (d.pin) return openDetail(d.pin, false);
  if (d.clu) { const [x, y] = d.clu.split(',').map(Number); return MV.zoomAt(.35, x, y); }
  if (d.dist) { const g = GEO[MV.city].d[+d.dist]; return MV.fit(g.box, 1); }
  if (d.city) { closeDetail(); return MV.setCity(d.city); }
  if (d.tabsec) { S.tab = d.tabsec; S.sel = null; if (S.tab === 'market') S.mk.map = false; closeDetail(); closeMk(); renderStatic(); applyFilters(); setMode(); persist(); return; }
  if (d.sub) { S.f[S.tab].sub = d.sub; renderFbar(); return applyFilters(); }
  if ('reset' in d) { S.f[S.tab] = blankF(); S.q = ''; $('#q').value = ''; renderFbar(); return applyFilters(); }
  if ('clearq' in d) { S.q = ''; $('#q').value = ''; renderFbar(); return applyFilters(); }
  if ('more' in d) { S.shown += 30; return updateList(); }
  if ('credit' in d) { S.creditOpen = !S.creditOpen; return setCredit(); }
  if ('wholecity' in d) return MV.setCity(MV.city);
  if (d.post) return choosePost(d.post);
  if ('backpost' in d) return openPost();
  if (d.apply) return openApply(d.apply);
  if (d.info) { S.view = null; const m = { about: ['f_about', 'about_d'], terms: ['f_terms', 'terms_d'], privacy: ['f_privacy', 'privacy_d'], help: ['f_help', 'help_d'] }[d.info]; return openModal(`<h2>${esc(t(m[0]))}</h2><p>${esc(t(m[1]))}</p><p class="note">${esc(t('sample'))}</p><p class="note">${esc(t('map_note'))}</p>`, true); }
  if (d.copy) { try { navigator.clipboard.writeText(d.copy).then(() => toast(t('copied')), () => toast(t('copy_fail'))); } catch (err) { toast(t('copy_fail')); } return; }
  if ('logout' in d) { S.user = null; persist(); $('#loginLbl').textContent = t('login'); return closeModal(); }
  if (d.admtab) { S.adminTab = d.admtab; return openAdmin(); }
  if (d.approve) { const i = S.pending.findIndex(l => l.id === d.approve); if (i > -1) { const l = S.pending.splice(i, 1)[0]; l.status = 'live'; l.days = 0; l.added = true; S.listings.unshift(l); persist(); applyFilters(); toast(t('approved_t') + ' · ' + l.code); } return openAdmin(); }
  if (d.reject) { S.pending = S.pending.filter(l => l.id !== d.reject); persist(); return openAdmin(); }
  if (d.appapprove) { const a = S.apps.find(x => x.id === d.appapprove); if (a) { const c = rcode(8); a.status = 'approved'; a.issued = c; S.codes[c] = { name: a.company, role: a.role, phone: a.phone }; persist(); toast(t('issued', { code: c })); } return openAdmin(); }
  if (d.appreject) { S.apps = S.apps.filter(a => a.id !== d.appreject); persist(); return openAdmin(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#ov').hidden) closeModal(); else if (!$('#mdet').hidden) closeMk(); else if ($('#drawer').classList.contains('open')) closeSaved(); else if (!$('#detail').hidden) closeDetail(); $('#menu').hidden = true; }
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('it')) openDetail(e.target.dataset.id);
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.mk) openMk(e.target.dataset.mk);
});
document.addEventListener('mouseover', e => { const it = e.target.closest && e.target.closest('#cards .it'); const id = it ? it.dataset.id : null; if (id !== S.hover) { S.hover = id; S.pinDirty = true; MV && MV.req(); } });
document.addEventListener('submit', e => {
  e.preventDefault(); const id = e.target.id;
  if (id === 'searchForm') { const q = $('#q').value.trim(); closeDetail(); if (feedMode()) { closeMk(); $('#q').blur(); S.q = q; renderFbar(); return applyFilters(); } if (!q) { S.q = ''; renderFbar(); return applyFilters(); } if (searchPlace(q)) { S.q = ''; $('#q').blur(); renderFbar(); return applyFilters(); } S.q = q; renderFbar(); applyFilters(); const hit = S.filtered.filter(l => l.city === MV.city); if (hit.length && !S.inView.length) { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const l of hit) { b[0] = Math.min(b[0], l.x); b[1] = Math.min(b[1], l.y); b[2] = Math.max(b[2], l.x); b[3] = Math.max(b[3], l.y); } MV.fit([b[0] - 600, b[1] - 600, b[2] + 600, b[3] + 600], 1); } return; }
  if (id === 'postForm') return submitPost();
  if (id === 'loginForm') return submitLogin();
  if (id === 'applyForm') return submitApply();
  if (id === 'adminForm') { if ($('#admPw').value === 'demo') { S.admin = true; openAdmin(); } else $('#admErr').textContent = t('bad_code'); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.classList.contains('langSel')) { S.lang = el.value; persist(); THUMBS.clear(); renderStatic(); renderCities(); updateList(); S.pinDirty = true; MV.req(); if (S.mkSel) openMk(S.mkSel); if (!$('#detail').hidden && S.sel) openDetail(S.sel, false); if (!$('#ov').hidden && S.view) S.view(); window.Docs && Docs.rerender(); return; }
  if (el.classList.contains('curSel')) { S.cur = el.value; persist(); renderStatic(); updateList(); S.pinDirty = true; MV.req(); if (S.mkSel) openMk(S.mkSel); if (!$('#detail').hidden && S.sel) openDetail(S.sel, false); return; }
  if (el.dataset && el.dataset.f) { const k = el.dataset.f; S.f[S.tab][k] = k === 'rooms' ? +el.value : el.value; renderFbar(); return applyFilters(); }
  if (el.id === 'sortSel' || el.id === 'mkSort') { S.sort = el.value; updateList(); return renderFeedKeep(); }
  if (el.id === 'mkHide') { S.mk.hideSold = el.checked; persist(); return renderFeedKeep(); }
  if (el.id === 'fCity' && S.pick) { S.picked = null; $('#pickInfo').textContent = t('pick_loc'); S.pick.setCity(el.value); return; }
  if (el.id === 'fPhotos') { S.files = [...el.files].filter(f => f.type.startsWith('image/')).slice(0, 6); $('#fPrev').innerHTML = S.files.map(f => `<img src="${esc(URL.createObjectURL(f))}" alt="">`).join('') + `<span class="note" style="margin:0;align-self:center">${esc(t('uploaded', { n: S.files.length }))}</span>`; }
});
$('#savedBtn').addEventListener('click', () => $('#drawer').classList.contains('open') ? closeSaved() : openSaved());
$('#loginBtn').addEventListener('click', () => { S.postType = null; openLogin(null); });
$('#postBtn').addEventListener('click', openPost);
$('#adminBtn').addEventListener('click', openAdmin);
$('#menuBtn').addEventListener('click', e => { e.stopPropagation(); const m = $('#menu'); m.hidden = !m.hidden; $('#menuBtn').setAttribute('aria-expanded', !m.hidden); });
$('#home').addEventListener('click', e => { e.preventDefault(); goHome(); });
function showNearby() {
  let pool = S.filtered.filter(l => l.city === MV.city);
  if (!pool.length) { const cnt = {}; for (const l of S.filtered) cnt[l.city] = (cnt[l.city] || 0) + 1; const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; if (!best) return; MV.setCity(best); return; }
  const near = pool.map(l => [l, (l.x - MV.cx) ** 2 + (l.y - MV.cy) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(a => a[0]);
  const b = [MV.cx, MV.cy, MV.cx, MV.cy]; for (const l of near) { b[0] = Math.min(b[0], l.x); b[1] = Math.min(b[1], l.y); b[2] = Math.max(b[2], l.x); b[3] = Math.max(b[3], l.y); }
  MV.fit([b[0] - 300, b[1] - 300, b[2] + 300, b[3] + 300], 1);
}
$('#memptyBtn').addEventListener('click', showNearby);
$('#zin').addEventListener('click', () => MV.zoomAt(.5, MV.W / 2, MV.H / 2));
$('#zout').addEventListener('click', () => MV.zoomAt(2, MV.W / 2, MV.H / 2));
$('#vtog').addEventListener('click', () => { const b = document.body; const toList = b.classList.contains('v-map'); b.classList.toggle('v-map', !toList); b.classList.toggle('v-list', toList); setToggle(); if (!toList) MV.resize(); });
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
const reTheme = () => { readColours(); MV && MV.req(); S.pinDirty = true; updateList(); };
try { darkMQ.addEventListener('change', reTheme); } catch (e) { }
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ================= second-hand feed ================= */
const MKCATS = ['vehicle', 'furniture', 'appliance', 'electronics', 'fashion', 'kids', 'sports', 'hobby', 'pets', 'beauty', 'other'];
const feedMode = () => S.tab === 'market' && !S.mk.map;
const ageMin = l => (l.days || 0) * 1440 + (l.hr || 0) * 60 + (l.mn || 0);
function ageTxt(l) { const d = l.days || 0; if (!d) return l.hr ? t('t_hr', { n: l.hr }) : t('t_min', { n: l.mn || 1 }); if (d === 1) return t('t_yday'); if (d < 7) return t('t_day', { n: d }); return t('t_wk', { n: Math.floor(d / 7) }); }
const spot = l => vname(l) || dname(l.city, l.di) || place(l.city);
const mkPrice = l => l.price ? priceHTML(l, true) : esc(t('free'));
const stBadge = l => l.st && l.st !== 'sale' ? `<span class="mst ${esc(l.st)}">${esc(t('st_' + l.st))}</span>` : '';
const likesOf = l => (l.likes || 0) + (S.saved.has(l.id) ? 1 : 0);
function sellerStats(name) { let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return { sold: 2 + h % 47, mo: 1 + (h >>> 6) % 36 }; }
function setMode() {
  const on = feedMode(), was = document.body.classList.contains('v-mkt');
  document.body.classList.toggle('v-mkt', on);
  if (!on && was && MV) { MV.resize(); S.pinDirty = true; MV.req(); updateList(); }
}
function feedItems() {
  const m = S.mk, so = S.sort;
  const a = S.filtered.filter(l => l.city === m.city && (m.di < 0 || l.di === m.di) && (!m.hideSold || l.st !== 'sold'));
  return a.sort(so === 'low' ? (x, y) => usdTotal(x) - usdTotal(y) : so === 'high' ? (x, y) => usdTotal(y) - usdTotal(x) : (x, y) => ageMin(x) - ageMin(y));
}
function mkCard(l) {
  const lk = likesOf(l);
  return `<article class="mi${l.st === 'sold' ? ' sold' : ''}" data-mk="${esc(l.id)}" tabindex="0">
<div class="mth c-${esc(l.sub)}">${mkThumb(l)}</div>
<div class="mb"><h3>${esc(title(l))}</h3><p class="mmeta">${esc(spot(l))} · ${esc(ageTxt(l))}</p><p class="mprice">${stBadge(l)}<span>${mkPrice(l)}</span></p></div>
${lk ? `<div class="mcnt"><span>${icon('heart')}${lk}</span></div>` : ''}</article>`;
}
const mkMini = l => `<div class="mg${l.st === 'sold' ? ' sold' : ''}" data-mk="${esc(l.id)}" tabindex="0"><div class="mth c-${esc(l.sub)}">${mkThumb(l)}</div><h4>${esc(title(l))}</h4><b>${stBadge(l)}${mkPrice(l)}</b></div>`;
function renderFeed() {
  const host = $('#mkt'); if (!host || !feedMode()) return;
  const m = S.mk, f = S.f.market, items = feedItems(), shown = items.slice(0, S.mkShown);
  const cats = host.querySelector('.mcats'), sl = cats ? cats.scrollLeft : 0;
  const area = m.di >= 0 ? dname(m.city, m.di) : t('mk_allcity', { c: place(m.city) });
  const price = sel('price', o('', t('price_any'), f.price) + presetGroup('market').map(([md, rs, lab]) => `<optgroup label="${esc(t(lab))}">${rs.map(([x, y]) => o(`${md}:${x}:${y}`, presetLabel(x, y), f.price)).join('')}</optgroup>`).join(''), f.price, !!f.price);
  const cond = sel('cond', o('', t('cond_any'), f.cond) + ['new', 'like', 'used'].map(k => o(k, cap(t('c_' + k)), f.cond)).join(''), f.cond, !!f.cond);
  host.innerHTML = `<div class="mkw"><div class="mtop">
<div class="mhd"><button type="button" class="marea" data-mkarea aria-haspopup="dialog"><span>${esc(area)}</span><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
<div class="mtools"><select id="mkSort" aria-label="Sort">${['new', 'low', 'high'].map(k => o(k, t('sort_' + k), S.sort)).join('')}</select><button type="button" class="btn2" data-mkmap><svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>${esc(t('mk_map'))}</button></div></div>
<div class="mcats" role="group">${['all', ...MKCATS].map(k => `<button type="button" data-mkcat="${k}" aria-pressed="${f.cat === k}">${k === 'all' ? '' : icon(k)}${esc(k === 'all' ? t('all') : t('m_' + k))}</button>`).join('')}</div>
<div class="mopts"><label class="chk"><input type="checkbox" id="mkHide"${m.hideSold ? ' checked' : ''}>${esc(t('mk_hide_sold'))}</label>${price}${cond}${S.q ? `<button type="button" class="fs on" data-clearq>“${esc(S.q)}” ×</button>` : ''}<span class="mcount">${esc(t('mk_items', { n: items.length }))}</span></div></div>
<div class="mlist">${shown.length ? shown.map(mkCard).join('') + (items.length > shown.length ? `<div class="mmore"><button type="button" class="btn2" data-mkmore>${esc(t('more'))} (${items.length - shown.length})</button></div>` : '')
    : `<div class="mempty2"><p>${esc(t('mk_empty'))}</p>${m.di >= 0 ? `<button type="button" class="btn2" data-mkall>${esc(t('mk_empty_b'))}</button>` : ''}</div>`}</div></div>`;
  const nc = host.querySelector('.mcats'); if (nc) nc.scrollLeft = sl;
}
function renderFeedKeep() { const h = $('#mkt'), y = h.scrollTop; renderFeed(); h.scrollTop = y; }
function openArea() {
  S.view = openArea;
  const c = S.mk.city, cnt = {}, dc = {};
  for (const l of S.filtered) { cnt[l.city] = (cnt[l.city] || 0) + 1; if (l.city === c) dc[l.di] = (dc[l.di] || 0) + 1; }
  const ds = GEO[c].d.map((d, i) => [i, dc[i] || 0]).filter(x => x[1]);
  openModal(`<h2>${esc(t('mk_area'))}</h2><h3 class="ah">${esc(t('mk_city'))}</h3><div class="achips">${CITIES.map(k => `<button type="button" data-mkcity="${k}" aria-pressed="${k === c}">${esc(place(k))}<em>${cnt[k] || 0}</em></button>`).join('')}</div>
${ds.length > 1 ? `<h3 class="ah">${esc(t('mk_dist'))}</h3><div class="achips"><button type="button" data-mkdi="-1" aria-pressed="${S.mk.di < 0}">${esc(t('mk_allcity', { c: place(c) }))}<em>${cnt[c] || 0}</em></button>${ds.map(([i, n]) => `<button type="button" data-mkdi="${i}" aria-pressed="${S.mk.di === i}">${esc(dname(c, i))}<em>${n}</em></button>`).join('')}</div>` : ''}
<div class="frow" style="margin-top:18px;justify-content:flex-end"><button type="button" class="btn2" data-close>${esc(t('close'))}</button></div>`, true);
}
function openMk(id) {
  const l = find(id); if (!l) return;
  S.mkSel = id; S.sel = id; S.pinDirty = true; MV && MV.req();
  const sv = S.saved.has(id), url = shareURL(l), ti = title(l), digits = l.seller.phone.replace(/\D/g, ''), sh = sellerStats(l.seller.name);
  const pool = S.listings.filter(x => x.status === 'live' && x.sec === 'market' && x.id !== id);
  const others = pool.filter(x => x.seller.name === l.seller.name).sort((a, b) => ageMin(a) - ageMin(b)).slice(0, 4);
  const similar = pool.filter(x => x.sub === l.sub && x.city === l.city && x.seller.name !== l.seller.name && x.st !== 'sold').sort((a, b) => ageMin(a) - ageMin(b)).slice(0, 4);
  const media = l.photos && l.photos.length ? `<div class="mdimg ph">${l.photos.map(p => `<img src="${esc(p)}" alt="">`).join('')}</div>` : `<div class="mdimg c-${esc(l.sub)}">${itemSVG(l)}<span class="cap">${esc(t('mk_nophoto'))}</span></div>`;
  const d = $('#mdet');
  d.innerHTML = `<div class="mdw" role="dialog" aria-modal="true" aria-label="${esc(ti)}"><div class="mds">
<div class="mdtop"><button type="button" data-mkclose aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button><button type="button" data-copy="${esc(url)}" aria-label="${esc(t('share'))}"><svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/></svg></button></div>
${media}
<div class="mseller"><div class="av">${esc(l.seller.name.slice(0, 1))}</div><div><b>${esc(l.seller.name)}</b><small>${esc(spot(l))}</small></div><div class="mstat"><b>${esc(t('mk_sold_n', { n: sh.sold }))}</b><small>${esc(t('mk_since', { n: sh.mo }))}</small></div></div>
<div class="mdb"><h1>${stBadge(l)}<span>${esc(ti)}</span></h1><p class="mmeta">${esc(t('m_' + l.sub))} · ${esc(cap(t('c_' + (l.cond || 'used'))))} · ${esc(ageTxt(l))}</p><p class="mdesc">${esc(desc(l))}</p><p class="mmeta">${esc(t('likes_n', { n: likesOf(l) }))} · ${esc(t('views_n', { n: l.views || 1 }))}</p></div>
<div class="msafe">${icon('shield')}<span>${esc(t('mk_tip'))}</span></div>
<div class="msec"><h3>${esc(t('mk_meet'))}</h3><div class="mmap" id="mdmap"><canvas></canvas><span class="mcr">© OpenStreetMap</span></div><p class="note">${esc(where(l))}</p></div>
${others.length ? `<div class="msec"><h3>${esc(t('mk_other', { name: l.seller.name }))}</h3><div class="mgrid">${others.map(mkMini).join('')}</div></div>` : ''}
${similar.length ? `<div class="msec"><h3>${esc(t('mk_similar'))}</h3><div class="mgrid">${similar.map(mkMini).join('')}</div></div>` : ''}
<div class="msec"><h3>${esc(t('share'))}</h3><div class="share"><div class="qr">${qrSVG(url)}</div><div><p class="note" style="margin:0">${esc(t('qr_note'))}</p><div class="url">${esc(url)}</div><button type="button" class="btn2" data-copy="${esc(url)}">${esc(t('copy'))}</button></div></div><p class="note">${esc(t('code'))} ${esc(l.code)}</p></div>
</div>
<div class="mbar"><button type="button" class="mhrt" data-heart="${esc(id)}" aria-pressed="${sv}" aria-label="${esc(t(sv ? 'unsave' : 'save'))}">${icon('heart')}</button><span class="vr"></span><div class="mbp"><b>${mkPrice(l)}</b><small>${esc(l.price ? t(l.nego ? 'nego' : 'nonego') : t('m_' + l.sub))}</small></div>
${l.st === 'sold' ? `<span class="mdone">${esc(t('mk_soldmsg'))}</span>` : `<div class="mcta"><div class="mcon" hidden><a class="wa" href="https://wa.me/${digits}" target="_blank" rel="noopener">WhatsApp</a><a class="ln" href="https://line.me/R/msg/text/?${encodeURIComponent(ti + ' ' + url)}" target="_blank" rel="noopener">LINE</a><a class="tl" href="tel:+${digits}">${esc(t('call'))} ${esc(l.seller.phone)}</a></div><button type="button" class="mcbtn" data-mkcon aria-expanded="false">${esc(t('mk_contact'))}</button></div>`}</div></div>`;
  d.hidden = false; d.querySelector('.mds').scrollTop = 0;
  if (S.mdmv) { S.mdmv.destroy(); S.mdmv = null; }
  const dm = $('#mdmap'); if (dm) { S.mdmv = new MapView(dm, dm.querySelector('canvas'), { tiles: true, static: true, districts: false, marker: { x: l.x, y: l.y, col: '#1b5fd9' } }); S.mdmv.setCity(l.city, [l.x, l.y, 2.2]); }
}
function closeMk() { const d = $('#mdet'); if (!d || d.hidden) return; if (S.mdmv) { S.mdmv.destroy(); S.mdmv = null; } d.hidden = true; d.innerHTML = ''; S.mkSel = null; S.sel = null; S.pinDirty = true; MV && MV.req(); }

/* ================= app bar (phones) ================= */
function setBn(k) { for (const b of $$('#bnav [data-bn]')) b.toggleAttribute('aria-current', b.dataset.bn === k); }
function openMy() {
  const u = S.user, row = (k, ic, label, extra = '') => `<button type="button" ${k}>${icon(ic)}<span>${esc(label)}</span>${extra}</button>`;
  openModal(`<div class="myh"><div class="av">${u ? esc(u.name.slice(0, 1)) : icon('user')}</div><div><b>${esc(u ? u.name : t('login'))}</b><small>${esc(u ? t('r_' + u.role) : t('my_guest'))}</small></div>${u ? `<button type="button" class="btn2" data-logout>${esc(t('logout'))}</button>` : `<button type="button" class="btnp" data-mylogin>${esc(t('login'))}</button>`}</div>
<div class="myset"><label><span>${esc(t('set_lang'))}</span><select class="langSel">${LANGS.map(([k, n]) => o(k, n, S.lang)).join('')}</select></label><label><span>${esc(t('set_cur'))}</span><select class="curSel">${[['orig', t('cur_orig')], ['LAK', '₭ LAK'], ['USD', '$ USD'], ['THB', '฿ THB']].map(([k, n]) => o(k, n, S.cur)).join('')}</select></label></div>
<div class="mylist">${row('data-docs="write"', 'doc', t('write_contract'))}${row('data-docs="check"', 'check', t('deal_check'))}${row('data-docs="mine"', 'list', t('my_contracts'))}</div>
<div class="mylist">${row('data-bn="saved"', 'heart', t('saved'), `<em>${S.saved.size}</em>`)}${row('data-apply="agent"', 'agent', t('apply_agent'))}${row('data-apply="owner"', 'stay', t('apply_owner'))}</div>
<div class="mylist">${['about', 'help', 'terms', 'privacy'].map(k => row(`data-info="${k}"`, 'info', t('f_' + k))).join('')}${row('data-openadmin', 'lock', t('admin'))}</div>
<p class="note">${esc(t('rates'))}</p><p class="note">${esc(t('sample'))}</p>`, true);
  S.view = openMy; setBn('my');
}
function setSheet(open) { const b = document.body; b.classList.toggle('v-list', open); b.classList.toggle('v-map', !open); setToggle(); }
(function sheetDrag() {
  const lh = $('.lhead'), list = $('#list'), mob = matchMedia('(max-width:899px)'); let y0 = null, dy = 0, moved = false;
  lh.addEventListener('pointerdown', e => { if (!mob.matches || e.target.closest('select,button')) return; y0 = e.clientY; dy = 0; moved = false; lh.setPointerCapture(e.pointerId); list.classList.add('drag'); });
  lh.addEventListener('pointermove', e => { if (y0 === null) return; dy = e.clientY - y0; if (Math.abs(dy) > 6) moved = true; if (!moved) return; const open = document.body.classList.contains('v-list'), H = list.offsetHeight - 66; list.style.transform = `translateY(${Math.min(H, Math.max(0, (open ? 0 : H) + dy))}px)`; });
  const end = () => { if (y0 === null) return; y0 = null; list.classList.remove('drag'); list.style.transform = ''; const open = document.body.classList.contains('v-list'); setSheet(moved ? (dy < -40 ? true : dy > 40 ? false : open) : !open); };
  lh.addEventListener('pointerup', end); lh.addEventListener('pointercancel', end);
})();
function goHome() { closeModal(); closeSaved(); closeMk(); closeDetail(); window.Docs && Docs.close(); if (feedMode()) { $('#mkt').scrollTop = 0; return; } document.body.classList.add('v-map'); document.body.classList.remove('v-list'); setToggle(); MV.resize(); MV.setCity(MV.city || 'vte'); }
function bottomNav(k) {
  if (k === 'home') return goHome();
  if (k === 'docs') { closeModal(); closeSaved(); closeMk(); closeDetail(); return window.Docs && (Docs.isOpen() ? Docs.close() : Docs.open('write')); }
  if (k === 'search') { closeSaved(); closeMk(); closeDetail(); const q = $('#q'); q.scrollIntoView({ block: 'nearest' }); return q.focus(); }
  if (k === 'post') { closeSaved(); return feedMode() ? choosePost('market') : openPost(); }
  if (k === 'saved') { closeModal(); closeMk(); window.Docs && Docs.close(); return $('#drawer').classList.contains('open') ? closeSaved() : openSaved(); }
  if (k === 'my') { closeSaved(); closeMk(); window.Docs && Docs.close(); return openMy(); }
}

window.BD = { S, where, toast, setBn };

/* ================= start ================= */
function openFromHash() {
  const m = location.hash.match(/^#l-([A-Z0-9]{6})$/); if (!m) return;
  const l = S.listings.find(x => x.code === m[1]); if (!l) return;
  if (l.sec !== S.tab) { S.tab = l.sec; renderStatic(); applyFilters(); setMode(); }
  if (l.sec !== 'market' || S.mk.map) MV.setCity(l.city, [l.x, l.y, 2.5]); openDetail(l.id, false);
}
function init(raw) {
  for (const k of CITIES) prepCity(k, raw[k]);
  readColours();
  S.listings = buildSamples().concat((kept.added || []).filter(l => GEO[l.city]));
  S.pending = kept.pending || [
    Object.assign(placeIn(rng(77), 'vte'), { id: 'p1', code: 'BDQ7RC', sec: 'market', kind: 'item', sub: 'appliance', custom: true, title: 'Toshiba rice cooker 1.8L', cdesc: 'Used for one year, works perfectly.', price: 350000, cur: 'LAK', unit: 'total', cond: 'used', days: 0, status: 'pending', seller: { name: 'Phet D.', role: 'person', phone: '+856 20 5555 0127' } }),
    Object.assign(placeIn(rng(78), 'vte'), { id: 'p2', code: 'BDH4MW', sec: 'owner', kind: 'house', deal: 'sale', sub: 'sale', custom: true, title: 'Wooden house with mango trees', cdesc: '', price: 68000, cur: 'USD', unit: 'total', beds: 2, baths: 1, area: 400, ft: 'garden', days: 0, status: 'pending', seller: { name: 'Manivone C.', role: 'person', phone: '+856 20 5555 0129' } })
  ];
  renderStatic();
  MV = new MapView($('#map'), $('#cv'), { tiles: true, onDraw: onMainDraw, onSettle: onMainSettle });
  const v = kept.view && GEO[kept.view[0]] ? kept.view : null;
  if (v) MV.setCity(v[0], [v[1], v[2], v[3]]); else MV.setCity('vte');
  if (!CITIES.includes(S.mk.city)) S.mk.city = 'vte';
  applyFilters(); setMode();
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  const shrink = () => { if (!S.creditMin) { S.creditMin = true; setCredit(); } };
  setTimeout(shrink, 5000); $('#map').addEventListener('pointerdown', e => { if (!e.target.closest('.credit')) shrink(); });
}
fetch('map.json').then(r => r.json()).then(init).catch(err => { $('#cards').innerHTML = `<div class="empty">Map data failed to load: ${esc(err.message)}</div>`; });
}
