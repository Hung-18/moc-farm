/* ───── Nông sản to nhỏ theo tay nghề. Điểm chăm 0–100 cộng từ những việc người trồng làm được, may rủi chỉ xê dịch chút ít ───── */
const SZN = ['Còi', 'Vừa', 'To', 'Khổng lồ'], SZC = ['#d9c4a0', '#fff6dc', '#ffe066', '#ff9fd0'], szG = s => s < 30 ? 0 : s < 60 ? 1 : s < 80 ? 2 : 3;
// cân nặng một quả cỡ vừa, tính bằng ki lô gam
const WT = { raumuong: .3, carot: .15, hanh: .2, ngo: .3, dauxanh: .2, cachua: .15, khoailang: .4, dau: .03, bapcai: 1.6, bi: 5, ot: .02, dua: 4.5, catim: .3, huongduong: .4, lac: .25, thanhlong: .5, mia: 1.6, thom: 1.4, nho: .5, caphe: .3, sen: .25, hoahong: .08, sam: .2, linhchi: .2 };
const kgCrop = (k, s) => (WT[k] || .25) * .5 * Math.exp(s / 100 * 1.7), kgT = w => w < 1 ? `${Math.max(1, Math.round(w * 1000))} g` : `${w.toFixed(w < 10 ? 2 : 1).replace('.', ',')} kg`;
/* Từng phần điểm: [tên việc, được, tối đa] */
function szParts(i, p = S.plots[i]) {
  const k = p.c, dr = Math.min(1, (p.dy || 0) / TH(p));
  return [['đất lên bậc', [0, 6, 12, 17, 22][soilR(i)], 22], ['đất đủ màu', clamp((so(i).m - 30) / 7, 0, 10), 10], ['tưới đều', p.w ? 18 * (1 - dr) : 0, 18], ['bón phân', p.ph ? 10 : 0, 10], ['trồng hợp mùa', p.sf < 1 ? 10 : 0, 10], ['để giống nhiều đời', gen(k) * 3, 15], ['bắt sâu kịp thời', p.hurt || p.hw ? 0 : 10, 10]];
}
const szOf = (i, p = S.plots[i]) => clamp(Math.round(szParts(i, p).reduce((a, q) => a + q[1], 5) + (p.gd ? 15 : 0) + fit('fine') * 100 + (BF('luck') ? 12 : 0) - (p.hurt ? 20 : 0)), 0, 100), szK = (i, p) => guest ? 1 : [.82, 1, 1.12, 1.28][szG(szOf(i, p))];
const chopK = () => fit('chop') + (BF('chop') ? .5 : 0);
let szT = 0; function sizeTick() { if (T < szT || !S.name) return; const d = T - szT > 5 ? 1 : 1 + T - szT; szT = T + 1; for (const p of S.plots) if (p.c && !p.dead && !ripe(p) && !wetP(p) && S.ct - (p.pc ?? S.ct) > 25) p.dy = (p.dy || 0) + d; }
/* Hái: trả về cỡ, ghi kỷ lục, tính vào hội nông sản */
const recN = g => Object.values(S.rec || {}).filter(r => r.g >= g).length;
function szHarvest(i, p, hired, x, y) {
  const k = p.c, s = clamp(szOf(i, p) + Math.round((Math.random() - .5) * 8) - (hired ? 8 : 0), 0, 100), g = szG(s); if (k === 'co' || k === 'lua') return g; const w = kgCrop(k, s), R = (S.rec ||= {}), r = R[k];
  if (g > 1) S.st.big = (S.st.big || 0) + 1; if (g !== 1 || !r) say(`${SZN[g]}, ${kgT(w)}`, x, y - 96, SZC[g]);
  if (!r || w > r.w) { const up = g > (r?.g ?? 1); R[k] = { w, g: Math.max(g, r?.g || 0) }; if (up) { SND.quest(); UI.toast(`${SEED[k][0]} ${kgT(w)}, lần đầu đạt cỡ ${SZN[g].toLowerCase()}!`, k); if (g > 2) rbAdd(1, 'Ghi sổ kỷ lục'); else coin(S.lv * 10); xp(S.lv * 4); } else if (r && w > r.w * 1.02) say('Kỷ lục mới!', x, y - 124, '#8ff0c0'); }
  const h = hoi().L.find(q => q.k === k); if (h && w > (h.w || 0)) { const a = hoiRank(h); h.w = w; const b = hoiRank(h); if (b < a && b < 3) { SND.up(); UI.toast(`${SEED[k][0]} ${kgT(w)}, đang đứng ${['nhất', 'nhì', 'ba'][b]} hội nông sản!`, k); } }
  return g;
}
/* Hái liền tay: chuỗi càng dài càng dễ được thêm */
const chain = { n: 0, t: -9 }; function chainUp(x, y) { chain.n = T - chain.t < 1.8 ? chain.n + 1 : 1; chain.t = T; SND.chain(chain.n); if (chain.n < 4) return 0; if (chain.n % 4 === 0) say(`Liền tay x${chain.n}`, x, y - 142, '#fff6c0'); return +(Math.random() < Math.min(.5, chain.n * .025)); }

/* ───── Hội nông sản: ba ngày một kỳ, ba loại cây, so quả nặng nhất với ba nhà trong làng ───── */
const HOID = 3, hoiB = () => Math.floor((Date.now() / 864e5 + 7 / 24 + 1) / HOID), hoiEnd = () => ((hoiB() + 1) * HOID - 1 - 7 / 24) * 86400 - now(), HOIN = [0, 1, 2];
function hoiNew(b) {
  const C = Object.keys(SEED).filter(k => k !== 'co' && k !== 'lua' && SEED[k][1] < 98 && seedOpen(k) && SEED[k][3] <= (S.lv < 12 ? 21600 : 50400)).sort((x, y) => SEED[y][1] - SEED[x][1]).slice(0, 8).sort((x, y) => hash(b, x.length * 7 + x.charCodeAt(1)) - hash(b, y.length * 7 + y.charCodeAt(1))).slice(0, 3), a = 34 + Math.min(34, S.lv * 1.7);
  return { b, l: S.lv, L: C.map((k, i) => ({ k, w: 0, r: HOIN.map(n => ({ n, w: kgCrop(k, Math.min(93, a + [0, 8, 17][(n + i + b) % 3] + hash(b, i * 9 + n) * 7)) })) })) };
}
const hoi = () => S.hoi ||= hoiNew(hoiB()), hoiRank = q => q.w ? q.r.filter(r => r.w >= q.w).length : 9, hoiPay = (r, l = S.lv) => [[l * 60, 2], [l * 35, 1], [l * 20, 0]][r];
let hoiT = 0; function hoiTick() {
  if (T < hoiT || !S.name || S.lv < 3) return; hoiT = T + 5; const h = hoi(); if (h.b === hoiB()) return;
  let c1 = 0, rb = 0; const L = h.L.filter(q => q.w).map(q => { const r = hoiRank(q); if (r < 3) { const [a, b] = hoiPay(r, h.l); c1 += a; rb += b; S.st.nsA = (S.st.nsA || 0) + 1; if (!r) S.st.nsW = (S.st.nsW || 0) + 1; } return `<div class="card two">${ic(q.k)}<div><h3>${SEED[q.k][0]} ${kgT(q.w)}</h3><p>${r < 3 ? `Giải ${['nhất', 'nhì', 'ba'][r]}` : 'Chưa được giải'}</p></div></div>`; });
  S.hoi = hoiNew(hoiB()); if (L.length) { if (c1) { coin(c1); if (rb) rbAdd(rb); rep(3); xp(S.lv * 8); } news.push(['Kết quả hội nông sản', L.join('') + `<p class="cen">${c1 ? `Tiền thưởng ${c1} xu${rb ? `, ${rb} hồng ngọc` : ''}` : 'Kỳ này chưa có giải. Đất tốt, tưới đều, bón phân thì kỳ sau khác ngay'}.</p>`, 'Cảm ơn cả làng']); after(1, showNews); } save(); checkQuest();
}

/* ───── Cô hàng rong: nửa tiếng đổi hàng một lần, chỉ bán đồ nhà nông ───── */
const HRL = 1800, HRX = 1482, HRY = 716, hrB = () => Math.floor(now() / HRL), hrLeft = () => HRL - now() % HRL, HRM = { go: 24, da: 24, cat: 14, gach: 12, ximang: 32 };
function hrList(b = hrB()) {
  const C = Object.keys(SEED).filter(k => k !== 'co' && k !== 'lua' && SEED[k][1] < 98 && seedOpen(k)).sort((x, y) => SEED[y][1] - SEED[x][1]).slice(0, 6), at1 = (L, i) => L[Math.floor(hash(b, i) * L.length)], m = at1(Object.keys(HRM), 3), k = at1(C, 5), Y = Object.keys(BEAST).filter(q => BEAST[q][1] < 98 && BEAST[q][1] <= S.lv), y = at1(Y, 7), s = hash(b, 9) < .7 ? 2 : 3;
  return [{ t: 'phan', k: 'phan', n: 2, p: 85 }, { t: 'mat', k: m, n: 2, p: HRM[m] * 10 }, { t: 'giong', k, n: 2, p: Math.round(PRICE[k] * 2.4 + SEED[k][2]) }, y && { t: 'con', k: y, s, n: 1, p: Math.round(BEAST[y][2] * (1 + s * .7)) }].filter(Boolean);
}
const hrGot = i => S.hr?.b === hrB() ? S.hr.n[i] || 0 : 0;
function hrBuy(i) {
  const o = hrList()[i]; if (!o || hrGot(i) >= o.n) return; if (o.t === 'con' && (!beastOK(o.k) || S.ani.filter(a => a.k === o.k).length >= brMax(o.k))) return UI.toast(`Chuồng hết chỗ cho ${BEAST[o.k][0].toLowerCase()} rồi`, BEAST[o.k][5]); if (!pay(o.p)) return;
  if (S.hr?.b !== hrB()) S.hr = { b: hrB(), n: {} }; S.hr.n[i] = hrGot(i) + 1; SND.quest();
  if (o.t === 'giong') { (S.tam ||= {})[o.k] = (S.tam[o.k] || 0) + 3; UI.toast(`Ba luống ${SEED[o.k][0].toLowerCase()} trồng tới sẽ to hơn`, o.k); }
  else if (o.t === 'con') { const a = { k: o.k, t: 0, n: 0, s: o.s, hc: S.ct }; if (o.k === 'heo') a.kg = 10; [a.x, a.y] = [rnd(...penZ(a)), rnd(...penY(a))]; S.ani.push(a); if (o.s > (S.st.star || 0)) S.st.star = o.s; UI.toast(`${BEAST[o.k][0]} con ${o.s} sao đã về chuồng`, 'tim'); }
  else { give(o.k, 10); UI.toast(`Được 10 ${NAME[o.k].toLowerCase()}`, o.k); }
  save(); UI.hrong(); checkQuest();
}
let hrT = 0, hrS = -1; function hrTick() { if (T < hrT || !S.name) return; hrT = T + 2; if (hrS === hrB()) return; const f1 = hrS < 0; hrS = hrB(); if (!f1 && panel === 'hrong') UI.hrong(); }
BLD.hrong = () => { for (const s of [-1, 1]) { st(ln([s * 44, -62], [s * 34, -24]), '#8a5a38', 2); st(ln([s * 44, -62], [s * 54, -24]), '#8a5a38', 2); f(sm([s * 44 - 19, -24], [s * 44 + 19, -24], [s * 44 + 14, 0], [s * 44 - 14, 0]), '#d8a060', { d: 5, h: 3 }); st(ln([s * 44 - 16, -14], [s * 44 + 16, -14]), '#a5703c', 2.4); } for (const [x, k] of [[-52, 'catim'], [-38, 'cachua'], [36, 'bi'], [51, 'carot']]) at(x, -30, .34, 0, ITEM[k]); st(ln([-46, -62], [0, -68], [46, -62]), LN, 7); st(ln([-46, -62], [0, -68], [46, -62]), '#c98a50', 4); };
THING.push({ k: 'hrong', x: HRX, y: HRY, s: [150, 96, 75, 84], a: () => UI.hrong() });
const HRW = { g: 'nu', skin: 1, hair: 1, hc: 0, shirt: 6, hat: 'nonla' };
function hrDraw(add) { add(HRY + 1, () => { shadow(HRX, HRY, 14); put(manSpr(HRW, 0, T % 4 < .4 ? 3 : 0), HRX, HRY, { sy: 1 + Math.sin(T * 2.4) * .012 }); label('Cô hàng rong', HRX, HRY - 104, '#ffe9a0'); }); }

/* ───── Đêm hội làng: cảnh kết của truyện. Sau đó tối nào cũng có lửa trại, dân làng nhảy quanh ───── */
const FSX = 880, FSY = 1344; let festT = 0; const festOn = () => !guest && (festT > T || S.vil >= 5 && nightK() >= 1);
BLD.lua1 = () => { for (const [a, b] of [[-26, 4], [26, 4], [-20, -4], [20, -4]]) st(ln([a, b], [-a * .4, -12]), LN, 11); for (const [a, b] of [[-26, 4], [26, 4], [-20, -4], [20, -4]]) st(ln([a, b], [-a * .4, -12]), '#a5683c', 7); for (const x of [-32, -14, 6, 26]) f(el(x, 8, 9, 6), '#a29ca8', { d: 2 }); };
const flame = i => spr('fl' + i, 80, 100, 40, 90, () => { const u = [0, 5, -4][i]; f(sm([-28, -2], [-33 + u, -30], [-20 - u, -52], [-14 + u, -44], [u, -84], [14 + u, -46], [24 - u, -56], [32 - u, -28], [27, -2], [0, 5]), '#ff7a2e', { d: 4 }); fl(sm([-17, -2], [-19, -24 + u], [-6, -34], [u * .6, -58], [9, -34], [19, -26 - u], [16, -2], [0, 3]), '#ffd23f'); fl(el(0, -12, 8, 12), '#fff6c0'); });
function festDraw(add) {
  if (!festOn()) return; add(FSY, () => { G.globalAlpha = .16 + Math.sin(T * 7) * .03; G.fillStyle = '#ffb347'; G.beginPath(); G.ellipse(FSX * PX, FSY * PX, 105, 52, 0, 0, 7); G.fill(); G.globalAlpha = 1; put(spr('lua1', 90, 50, 45, 34, BLD.lua1), FSX, FSY); put(flame(Math.floor(T * 7) % 3), FSX, FSY - 4); if (Math.random() < .1) puff(FSX + rnd(-10, 10), FSY - 80, '#ffd23f', 1, 40); });
  const n = 8; for (let i = 0; i < n; i++) { const a = T * .32 + i / n * TAU, x = FSX + Math.cos(a) * 128, y = FSY + Math.sin(a) * 48, p = NPC[i % 5]; add(y, () => { shadow(x, y, 14); put(manSpr(dress(p), Math.floor(T * 5 + i) % 2 ? 3 : 1, 0), x, y - Math.abs(Math.sin(T * 5 + i)) * 7, { f: Math.sin(a) > 0 }); }); }
}
function theEnd() {
  S.end = now(); festT = T + 100; fade('Đêm hội làng', () => { UI.close(); S.sk += ((.76 - tod() + 1) % 1) * DAY; P.q = []; P.path = []; P.x = FSX - 190; P.y = FSY + 6; P.dir = 1; P.f = false; CAM.x = FSX; CAM.y = FSY - 60; });
  after(9, () => { const best = Object.entries(S.rec || {}).sort((a, b) => b[1].w / (WT[b[0]] || .25) - a[1].w / (WT[a[0]] || .25))[0], sp = new Set(S.ani.map(a => a.k)).size; news.unshift(['Làng mình lại đông vui', `<div class="card two">${headSpr(NPC[4])}<p>Hồi cháu mới về, đây chỉ là mảnh vườn cỏ mọc với con đường tối om. Giờ cháu nhìn quanh mà xem. Bác không còn gì để giao nữa đâu, vườn này là của cháu.</p></div>${[['carot', 'Luống đã hái', S.st.harvest], ['lua', 'Vụ lúa đã gặt', S.st.riceH], ['sua', 'Loài vật trong chuồng', sp], ['bi', 'Loại cây đạt cỡ khổng lồ', recN(3)], ['hongngoc', 'Giải nhất hội nông sản', S.st.nsW || 0], best && [best[0], `${SEED[best[0]][0]} nặng nhất`, kgT(best[1].w)]].filter(Boolean).map(([k, t, v]) => `<div class="mr">${ic(k)}<span>${t}</span><b>${typeof v === 'number' ? v.toLocaleString('vi-VN') : v}</b></div>`).join('')}<p class="cen">Truyện đã trọn. Từ giờ thích thì ghé, trồng gì tuỳ bạn. Tối nào làng cũng đốt lửa chờ.</p>`, 'Vui quá']); showNews(); save(); });
}

/* ───── Chuyển bản lưu cũ: cây lạ, đồ rừng, tượng boss đổi thành xu; truyện bỏ các việc đánh nhau ───── */
let fixN = null; function fix4() {
  if (S.v >= 4) return; S.v = 4; if (!S.name) return; let c1 = (S.odd || []).reduce((a, o) => a + o.v, 0) + raw('vay') * 400; for (const k in S.inv) if (!ITEM[base(k)]) delete S.inv[k];
  for (const k in S.dk) if (/^tuong/.test(k)) { c1 += 500 * S.dk[k]; delete S.dk[k]; } const n = S.deco.length; S.deco = S.deco.filter(d => DECO[d.k]); c1 += 500 * (n - S.deco.length);
  if (S.w?.b?.nhakinh) S.up.kinh = 1; if (S.w?.b?.mieu) S.up.mieu = 1; const tm = {}; for (const k in S.tam || {}) if (S.tam[k]?.length) tm[k] = S.tam[k].length * 3; S.tam = tm; if (S.ach) for (const i of [10, 11, 12]) delete S.ach[i];
  for (const k of ['w', 'eb', 'ebn', 'odd', 'bk', 'hr', 'wc', 'fst', 'dq']) delete S[k]; for (const p of S.plots) delete p.mk; S.lt?.L.forEach(q => { if (q.d === 'mobK') Object.assign(q, { d: 'big', n: 8, b: S.st.big || 0 }); });
  if (S.q > 30) { S.q = S.q > 35 ? 36 : 31; /* đã ra tới biển thì giữ đường ra biển */ while (S.q < QUEST.length - 1 && QUEST[S.q][1](S)) S.q++; S.told = S.qr = -1; }
  S.coin += c1; if (S.lv > 2 && !window.__test) fixN = ['Trang trại, chỉ trang trại', `<div class="card two">${ic('dau_h')}<p>Hết rừng, hết boss, hết cây hoá lạ. Giờ trái to hay nhỏ là do tay bạn: đất tốt, tưới đều, bón phân, hợp mùa, bắt sâu kịp. Chạm vào luống đang lớn để xem nó còn thiếu gì.</p></div><div class="card two">${ic('bi')}<p>Hội nông sản ba ngày một kỳ, đem quả nặng nhất ra so với mấy nhà trong làng. Xem ở tấm biển cạnh vườn.</p></div><div class="card two">${ic('bapcai')}<p>Chỗ cổng rừng cũ giờ dựng được nhà kính. Truyện cũng có hồi kết rồi.</p></div>${c1 ? `<p class="cen">Của lạ và đồ rừng cũ đã đổi thành ${c1.toLocaleString('vi-VN')} xu.</p>` : ''}`, 'Ra vườn thôi'];
}
