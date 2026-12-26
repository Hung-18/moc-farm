/* ───── Cối xay: xay lúa ra gạo, ngô ra cám, đậu ra bột ───── */
// [nguyên liệu một mẻ, giây một mẻ, số ra, để làm gì]
const MILL = { gao: [{ lua: 5 }, 240, 1, 'Gói bánh chưng, bán cũng được giá hơn lúa'], camc: [{ ngo: 2 }, 180, 4, 'Gà vịt ăn cám hay đẻ thêm, heo ăn cám mau lên cân'], botdau: [{ dauxanh: 3 }, 360, 1, 'Làm bánh đậu xanh trong lò'] };
Object.assign(NAME, { gao: 'Gạo', camc: 'Cám', botdau: 'Bột đậu', banhdau: 'Bánh đậu xanh' }); Object.assign(PRICE, { gao: 58, camc: 9, botdau: 62, banhdau: 290 }); COOK.banhdau = [9, 900, { botdau: 2, trung: 1 }, 60]; COOK.banhchung[2] = { gao: 2, dauxanh: 2, nam: 1 };
{ const bag = (col, fn) => () => { f(sm([-18, -20], [18, -20], [23, 2], [19, 23], [-19, 23], [-23, 2]), col, { d: 6, h: 4 }); f(sm([-15, -20], [0, -27], [15, -20], [0, -15]), '#fff6e2', { d: 0 }); fn(); };
  ITEM.gao = bag('#e8d2a0', () => { fl(sm([-13, -20], [0, -25], [13, -20], [0, -17]), '#fff'); f(el(0, 5, 11, 9), '#fff1cf', { d: 0, w: 2 }); for (const [x, y] of [[-4, 3], [3, 1], [1, 8]]) fl(el(x, y, 2.4, 1.6, .5), '#d8b04a'); }); ITEM.camc = bag('#b98f55', () => { fl(sm([-13, -20], [0, -25], [13, -20], [0, -17]), '#d8b04a'); at(0, 6, .42, 0, ITEM.ngo); }); ITEM.botdau = bag('#d9ecc0', () => { fl(sm([-13, -20], [0, -25], [13, -20], [0, -17]), '#eef0b8'); at(0, 6, .42, 0, ITEM.dauxanh); });
  ITEM.banhdau = () => { for (const [x, y] of [[-13, 6], [12, 7], [0, -9]]) { f(rr(x - 12, y - 8, 24, 17, 3), '#f2d45c', { d: 5, h: 3 }); st(ln([x - 6, y - 1], [x + 6, y - 1]), '#c9a22e', 2); st(ln([x, y - 5], [x, y + 3]), '#c9a22e', 2); } }; }
const millLeft = () => S.mill ? S.mill.d - now() + S.mill.t : 0;
function millGo(k, n) { const m = MILL[k]; if (S.mill || !Object.entries(m[0]).every(([q, c0]) => have(q) >= c0 * n)) return; for (const q in m[0]) take(q, m[0][q] * n); S.mill = { k, n, t: now(), d: m[1] * n }; SND.plant(); save(); UI.mill(); }
function millTake() { const m = S.mill; if (!m || millLeft() > 0) return; S.mill = null; give(m.k, MILL[m.k][2] * m.n); S.st.mill = (S.st.mill || 0) + m.n; xp(6 * m.n); SND.quest(); burst(m.k, P.x, P.y - 60, 4); save(); UI.mill(); checkQuest(); }
THING.find(o => o.k === 'coixay').a = () => UI.mill();

/* ───── Thời tiết xấu: báo trước 15 phút. Che thì yên, để trần thì đánh cược lấy của lạ. Vắng nhà thì bỏ qua ───── */
const WX = { bao: ['Giông bão', 'Gió làm hỏng một phần luống, nhưng luống nào bị sét đánh thì giá gấp 5'], han: ['Nắng hạn', 'Đất khô rất nhanh. Luống đủ nước thì có khi đẫm nắng, giá gấp 3'], suong: ['Sương muối', 'Lạnh làm hỏng một phần luống, nhưng có luống ướp sương, giá gấp 3'] }, WXL = 2400, WXD = 300, wxB = () => Math.floor(now() / WXL), wxAt = b => b * WXL + 1500;
const wxK = b => { if (window.__test) return window.__wx || ''; const h = hash(b, 91), s = Math.floor(wxAt(b) / SLEN) % 4; return S.lv < 6 || h < .25 ? '' : s === 3 ? 'suong' : s === 1 && h < .85 ? 'han' : 'bao'; };
// cho: đang chờ tới, dang: đang xảy ra
const wx = () => { if (S.wc && S.wc.e > now()) return { b: 'g' + Math.round(S.wc.e), k: S.wc.k, d: S.wc.e - WXD - now(), on: true }; const b = wxB(), k = wxK(b), d = wxAt(b) - now(); return !k || d > 900 || d < -WXD ? null : { b, k, d, on: d <= 0 }; }, wxNow = () => { const w = wx(); return w?.on ? w.k : ''; };
const WXC = { go: 3, lua: 6 }, WXP = () => 40 + S.lv * 4; let wxT = 0;
function wxTick() {
  if (T < wxT || !S.name) return; wxT = T + 1; const w = wx(); $('#cw').parentElement.lastElementChild.classList.toggle('warn', !!w); if (!w) return;
  if (S.wx?.b !== w.b) { S.wx = { b: w.b, hit: +w.on }; if (w.on) return; SND.warn(); UI.toast(`Dự báo ${WX[w.k][0].toLowerCase()} sau ${mmss(w.d)}. Bấm vào đồng hồ để xem cách che vườn`, 'nuoc'); save(); }
  const L = S.plots.filter(p => p.c && !p.dead); if (w.on && w.k === 'han' && !S.wx.p) for (const p of L) if (!ripe(p) && dryFor(p) < TH(p) * 2) { if (p.wc != null) p.wc -= 4; else p.pc -= 4; }
  if (!w.on || S.wx.hit) return; S.wx.hit = 1; if (S.wx.p) { SND.quest(); rep(2); xp(30 + S.lv * 3); S.st.wx = (S.st.wx || 0) + 1; UI.toast(`${WX[w.k][0]} tới rồi, may mà vườn đã che kín`, 'tim'); } else { let n = 0; if (w.k !== 'han') for (const p of L) if (Math.random() < .3) { p.hurt = 1; n++; } SND.no(); UI.toast(w.k === 'han' ? 'Nắng hạn rồi! Tưới mau kẻo cháy vườn' : `${WX[w.k][0]} làm hỏng một phần ${n} luống`, 'nuoc'); } save(); checkQuest();
}
function wxCover() { const w = wx(); if (!w || w.on || S.wx?.p || !canPay(WXC) || !pay(WXP())) return; payAll(WXC); S.wx = { b: w.b, hit: 0, p: 1 }; SND.plant(); UI.toast('Vườn đã được che chắn', 'go'); UI.weather(); save(); }
/* Lưới che trên luống và màu trời khi có thời tiết xấu */
function wxDraw() {
  const w = wx(); if (!w) return; if (S.wx?.b === w.b && S.wx.p && !guest) { const x = FIELD.x - 10, y = FIELD.y - 14, W = FIELD.w * 6 + 20, h = FIELD.h * 6 + 20; G.fillStyle = 'rgba(255,250,235,.26)'; G.fillRect(x * PX, y * PX, W * PX, h * PX); G.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i <= 12; i++) { G.fillRect(Math.round((x + W * i / 12) * PX), y * PX, 1, h * PX); G.fillRect(x * PX, Math.round((y + h * i / 12) * PX), W * PX, 1); } }
  if (!w.on) return; G.fillStyle = { bao: 'rgba(34,44,74,.34)', han: 'rgba(255,160,50,.16)', suong: 'rgba(214,236,255,.24)' }[w.k]; G.fillRect(V.cx, V.cy, V.w, V.h); if (w.k === 'bao') { G.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 16; i++) { const x = V.cx + (hash(i, 3) * V.w * 1.4 + T * 420) % (V.w * 1.4) - 40; G.fillRect(Math.round(x), Math.round(V.cy + hash(i, 4) * V.h), 14 + i % 3 * 8, 1); } }
}

/* ───── Hợp đồng dài ngày: ba mối mỗi ngày, nhận một, giao dần trong ba ngày ───── */
const HDT = 259200; function hdList() {
  const d = evDay(), V = 400 * S.lv ** 1.5, C = Object.keys(SEED).filter(k => k !== 'co' && k !== 'lua' && SEED[k][1] < 99 && seedOpen(k)).sort((a, b) => SEED[b][1] - SEED[a][1]).slice(0, 7), A = Object.keys(BEAST).filter(k => k !== 'heo' && BEAST[k][1] < 99 && S.ani.some(a => a.k === k)).map(k => BEAST[k][5]);
  return [0, 1, 2].map(i => { const L = i === 2 && A.length ? A : C, k = L[Math.floor(hash(d, i * 5 + 2) * L.length)], n = clamp(Math.round(V * [.6, 1, .7][i] / PRICE[k]), 8, 240); return { k, n, i, who: Math.floor(hash(d, i + 40) * NPC.length), coin: Math.round(n * PRICE[k] * 1.2), rb: [2, 4, 3][i] }; });
}
const hdDone = i => S.hu?.d === evDay() && S.hu.i.includes(i), hdFee = o => Math.round(o.coin * .08);
function hdSign(i) { const o = hdList()[i]; if (S.hd || hdDone(i) || !pay(hdFee(o))) return; S.hd = { ...o, got: 0, end: now() + HDT, fee: hdFee(o) }; if (S.hu?.d !== evDay()) S.hu = { d: evDay(), i: [] }; S.hu.i.push(i); SND.quest(); save(); UI.deal(); }
function hdGive() { const o = S.hd; if (!o) return; const n = Math.min(good(o.k), o.n - o.got); if (n < 1) return; take(o.k, n, ['', '_h']); o.got += n; S.st.sold += n; SND.pop(); burst(o.k, P.x, P.y - 60, 4); if (o.got >= o.n) { S.hd = null; coin(o.coin + o.fee); rbAdd(o.rb, 'Hợp đồng'); rep(5); xp(40 + S.lv * 14); S.st.hd = (S.st.hd || 0) + 1; SND.up(); UI.toast('Giao đủ hợp đồng, được trả cả tiền cọc!', 'coin', o.coin + o.fee); } save(); UI.deal(); checkQuest(); }
function hdTick() { if (S.hd && now() > S.hd.end) { UI.toast(`Trễ hợp đồng ${NAME[S.hd.k].toLowerCase()}, mất cọc và mất uy tín`, S.hd.k); S.hd = null; rep(-8); SND.no(); save(); } }
