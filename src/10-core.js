/* ───── Bút vẽ: mọi hình đều là nét vẽ vector, đóng thành sprite một lần rồi dùng lại ───── */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, f) => a + (b - a) * f, $ = s => document.querySelector(s);
const PC = !matchMedia('(pointer:coarse)').matches, hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a);
let c; const LN = '#2e1b22';
const el = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r, 0, TAU); return p; };
const rr = (x, y, w, h, r = 6) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const pg = (...a) => { const p = new Path2D(); a.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); p.closePath(); return p; };
const curve = (p, a, closed) => { const n = a.length, g = i => closed ? a[(i + n) % n] : a[clamp(i, 0, n - 1)]; p.moveTo(...a[0]); for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), k = 1 / 6; p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); } if (closed) p.closePath(); return p; };
const sm = (...a) => curve(new Path2D(), a, true), ln = (...a) => curve(new Path2D(), a, false);
const mir = (...a) => sm(...a, ...a.slice().reverse().filter(p => p[0]).map(p => [-p[0], p[1]])); // nửa phải rồi soi gương
// Tô khối: nền, mảng bóng lưỡi liềm góc dưới phải, viền nâu
function f(p, fill, o = {}) {
  c.fillStyle = fill; c.fill(p); const d = o.d ?? 4;
  if (d) { c.save(); c.clip(p); const q = new Path2D(); q.rect(-9e3, -9e3, 18e3, 18e3); q.addPath(p, new DOMMatrix([1, 0, 0, 1, -d * .8, -d])); c.fillStyle = o.s || 'rgba(70,20,60,.27)'; c.fill(q, 'evenodd'); if (o.h) { const h = new Path2D(); h.rect(-9e3, -9e3, 18e3, 18e3); h.addPath(p, new DOMMatrix([1, 0, 0, 1, o.h * .8, o.h])); c.fillStyle = o.hc || 'rgba(255,255,240,.4)'; c.fill(h, 'evenodd'); } c.restore(); }
  if (o.w !== 0) { c.strokeStyle = o.l || LN; c.lineWidth = o.w || 2.6; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
const st = (p, col = LN, w = 2.4) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); };
const fl = (p, col) => { c.fillStyle = col; c.fill(p); };
const at = (x, y, s, r, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, Math.abs(s)); fn(); c.restore(); };

/* Sprite pixel: vẽ to gấp 4 rồi mỗi ô 4×4 chọn đúng một màu, nên cạnh sắc và màu phẳng như vẽ tay từng ô */
const PX = .5, SS = 4; let SC = new Map(), G; // PX: 1 đơn vị thế giới = nửa ô pixel
const LK = parseInt(LN.slice(1), 16);
function pixelate(hi, w, h, soft) {
  const a = hi.getContext('2d').getImageData(0, 0, w * SS, h * SS).data, e = document.createElement('canvas'); e.width = w; e.height = h; const x = e.getContext('2d'), o = x.createImageData(w, h), K = new Int32Array(16), N = new Int32Array(16);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let n = 0, op = 0, l = 0; for (let v = 0; v < SS; v++) for (let u = 0; u < SS; u++) { const q = ((j * SS + v) * w * SS + i * SS + u) * 4; if (a[q + 3] < 128) continue; op++; const k = a[q] << 16 | a[q + 1] << 8 | a[q + 2]; if (Math.abs(a[q] - (LK >> 16)) + Math.abs(a[q + 1] - (LK >> 8 & 255)) + Math.abs(a[q + 2] - (LK & 255)) < 24) l++; let t = 0; while (t < n && K[t] !== k) t++; if (t === n) { K[n] = k; N[n++] = 1; } else N[t]++; }
    if (op < 8) continue; let b = 0; for (let t = 1; t < n; t++) if (N[t] > N[b]) b = t; const k = l >= 5 ? LK : K[b], q = (j * w + i) * 4; o.data[q] = k >> 16; o.data[q + 1] = k >> 8 & 255; o.data[q + 2] = k & 255; o.data[q + 3] = 255; }
  x.putImageData(o, 0, 0); return e;
}
function spr(key, w, h, ax, ay, fn) { // kích thước và gốc tính theo đơn vị thế giới
  let s = SC.get(key); if (s) return s; const W = Math.ceil(w * PX), H = Math.ceil(h * PX), k = PX * SS, hi = document.createElement('canvas'); hi.width = W * SS; hi.height = H * SS; const o = c; c = hi.getContext('2d', { willReadFrequently: true }); c.setTransform(k, 0, 0, k, Math.round(ax * PX) * SS, Math.round(ay * PX) * SS); fn(); c = o; s = { e: pixelate(hi, W, H), w: W, h: H, ax: Math.round(ax * PX), ay: Math.round(ay * PX) }; SC.set(key, s); return s;
}
const flip = s => s.fl ||= (() => { const e = document.createElement('canvas'); e.width = s.w; e.height = s.h; const x = e.getContext('2d'); x.translate(s.w, 0); x.scale(-1, 1); x.drawImage(s.e, 0, 0); return { e, w: s.w, h: s.h, ax: s.w - s.ax, ay: s.ay }; })();
function put(s, x, y, o) { // x, y theo đơn vị thế giới, luôn rơi đúng ô pixel
  if (o?.f) s = flip(s); const X = Math.round(x * PX) - s.ax, Y = Math.round(y * PX) - s.ay; if (X > V.cx + V.w + 12 || Y > V.cy + V.h + 12 || X + s.w < V.cx - 12 || Y + s.h < V.cy - 12) return; /* ngoài màn thì khỏi vẽ, đỡ tốn pin */ if (!o || !(o.k || o.sy || o.a)) return G.drawImage(s.e, X, Y);
  if (o.a) G.globalAlpha = o.a; if (o.sy) { const H = Math.round(s.h * o.sy); G.drawImage(s.e, 0, 0, s.w, s.h, X, Y + Math.round(s.ay * (1 - o.sy)), s.w, H); } else if (o.k) { const n = s.h > 70 ? 5 : 9; for (let j = 0; j < s.h; j += n) G.drawImage(s.e, 0, j, s.w, Math.min(n, s.h - j), X + Math.round(o.k * Math.max(0, s.ay - j)), Y + j, s.w, Math.min(n, s.h - j)); } else G.drawImage(s.e, X, Y); G.globalAlpha = 1;
}
const shadow = (x, y, rx) => put(spr('sh' + Math.round(rx / 4), rx * 2 + 8, rx + 8, rx + 4, rx / 2 + 4, () => fl(el(0, 0, rx, rx * .36), '#000')), x, y, { a: .17 });
