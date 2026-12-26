/* ───── Tài riêng của từng con vật: nuôi để làm gì ngoài lấy trứng, sữa ───── */
const PERKN = { ga: 'bới sâu, vườn đỡ sâu', vit: 'lùa đồng, mỗi vụ lúa thêm 4 bó', ngong: 'giữ nhà, kêu váng đuổi trộm', bo: 'kéo cày ruộng miễn phí', heo: 'ăn hàng kém, mỗi bữa 2 bao phân', cuu: 'len để may trang phục', de: 'mỗi lứa 2 bao phân bón', trau: 'kéo cày, đóng yên cưỡi được', huou: 'nhung để may đồ quý', dadieu: 'đóng yên cưỡi rất nhanh', cong: 'lông công bán giá cao nhất', tuanloc: 'mùa đông cây không chậm lại, đóng yên cưỡi được' };
const perk = k => S.ani.some(a => a.k === k && adult(a) && !a.sick && !a.dz), MANURE = k => k === 'de' || k === 'trau' ? 2 : FOWL.includes(k) ? +(Math.random() < .3) : 1;

/* ───── Ao cá: thả giống, chờ lớn, có mồi mới câu ───── */
ITEM.moi = () => { f(rr(-20, -8, 40, 30, 4), '#9aa3ad', { d: 5, h: 3 }); f(el(0, -8, 20, 7), '#5a4030', { d: 0 }); for (const [x, r] of [[-8, -.5], [3, .3], [11, .9]]) at(x, -9, 1, r, () => { st(ln([0, 2], [3, -6], [-2, -13], [2, -19]), LN, 8); st(ln([0, 2], [3, -6], [-2, -13], [2, -19]), '#f08a7a', 4.6); }); f(rr(-20, 4, 40, 8, 0), '#5fae45', { d: 0, w: 0 }); }; NAME.moi = 'Mồi câu';
// [cấp, giá giống, giây lớn]
const FRY = { caro: [1, 5, 900], tom: [2, 8, 1500], cua: [3, 11, 2100], tre: [4, 15, 3000], cachep: [6, 22, 5400], loc: [9, 38, 9000], cakoi: [12, 105, 18000] };
const pondCap = () => 10 + Math.floor(S.lv / 2), pondUp = () => S.pond.filter(p => now() - p.t >= FRY[p.k][2]);
const ROD = [['Cần tre', 0, 0], ['Cần trúc', 1800, 6, { go: 4 }], ['Cần sợi thuỷ tinh', 9000, 11, { go: 8, quang: 12 }], ['Cần máy', 32000, 17, { quang: 30, thachanh: 6 }]], rodUp = () => { const r = ROD[S.rod + 1]; return r && S.lv >= r[2] && S.coin >= r[1] && Object.entries(r[3]).every(([k, n]) => raw(k) >= n); };
function buyFry(k, n) { n = Math.min(n, pondCap() - S.pond.length); if (n < 1) return UI.toast('Ao chật rồi, câu bớt đã', k); if (S.lv < FRY[k][0] || !pay(FRY[k][1] * n)) return; for (let i = 0; i < n; i++) S.pond.push({ k, t: now() }); S.st.fry = (S.st.fry || 0) + n; SND.plop(); puff(DOCK.x - 90, DOCK.y, '#c9eefa', 8, 70); save(); checkQuest(); UI.pond(); }
function buyRod() { if (!rodUp()) return; const r = ROD[S.rod + 1]; pay(r[1]); for (const k in r[3]) give(k, -r[3][k]); S.rod++; SND.up(); UI.toast(`Đã có ${r[0].toLowerCase()}, giữ cá dễ hơn`, 'caro'); save(); UI.pond(); }
/* Độ khó: cá khoẻ thì vạch hẹp và chạy nhanh, thỉnh thoảng giật mạnh. Cần tốt và đồ ngư phủ kéo lại */
const fishW = D => clamp(.285 - .055 * D, .18, .27) + .022 * S.rod, fishLoss = D => .21 * D * (1 - .1 * S.rod) * (1 - fit('fish'));
/* Bóng cá lớn bơi trong ao, nhìn là biết ao còn cá hay hết */
function pondDraw() { const L = guest ? [] : pondUp(); G.fillStyle = 'rgba(24,62,88,.42)'; for (let i = 0; i < Math.min(9, L.length); i++) { const a = T * (.09 + hash(i, 5) * .08) * (i % 2 ? -1 : 1) + i * 1.9, r = .32 + hash(i, 7) * .42, x = POND.x - 20 + Math.cos(a) * POND.rx * r, y = POND.y + Math.sin(a) * POND.ry * r, w = 4 + FISHES[L[i].k][1] * 5, d = Math.sin(a) * (i % 2 ? -1 : 1) > 0 ? 1 : -1; G.fillRect(Math.round((x - w) * PX), Math.round((y - 3) * PX), Math.round(w), 3); G.fillRect(Math.round((x + d * (w + 3)) * PX - (d < 0 ? 0 : 0)), Math.round((y - 5) * PX), 2, 5); } }

/* ───── Lên cấp: đủ kinh nghiệm thôi chưa đủ, còn phải làm xong việc của cấp đó ───── */
const DEEDS = [['order', 'Giao đơn ở bảng tin', l => 2 + l / 4], ['harvest', 'Hái luống trong vườn', l => 40 + l * 6], ['fish', 'Câu cá', l => 4 + l / 2], ['feed', 'Cho vật nuôi ăn', l => 10 + l], ['riceH', 'Gặt lúa', l => 2 + l / 5], ['bug', 'Bắt sâu', l => 6 + l / 2], ['cook', 'Nấu ăn trong lò', l => 2 + l / 6], ['help', 'Giúp hàng xóm', l => 5 + l / 3], ['big', 'Hái luống cỡ to trở lên', l => 6 + l / 2], ['breed', 'Phối giống vật nuôi', l => 1 + l / 8], ['seaf', 'Câu cá biển', l => 4 + l / 3, 'sea']];
/* Việc được chọn một lần khi vừa lên cấp rồi giữ nguyên. Món phải nộp lấy từ thứ nhà đang làm ra được */
function trial() {
  if (S.lv < 5 || S.lv >= LMAX) return null; if (S.lt?.l === S.lv) { for (const q of S.lt.L) if (q.k && !q.ok && SEED[q.k]?.[3] > (S.lv < 15 ? 8200 : 22000)) { q.k = trCrops(S.lv).sort((a, b) => SEED[b][1] - SEED[a][1])[0]; q.n = clamp(Math.round(40 * S.lv ** 1.6 / PRICE[q.k]), 6, 60); } return S.lt; }
  const l = S.lv, V = 40 * l ** 1.6, cr = trCrops(l).sort((a, b) => SEED[b][1] - SEED[a][1]).slice(0, 4), an = Object.keys(BEAST).filter(k => BEAST[k][1] <= l && k !== 'heo' && S.ani.some(a => a.k === k)).map(k => BEAST[k][5]), fi = Object.keys(FRY).filter(k => FRY[k][0] <= l).slice(-3), at1 = (L, i) => L[Math.floor(hash(l, i) * L.length)], one = (k, v, a, b) => ({ k, n: clamp(Math.round(v / PRICE[k]), a, b) }), L = [one(at1(cr, 3), V, 6, 60)];
  L.push(l % 2 || !an.length ? one(at1(fi, 5), V * .3, 3, 8) : one(at1(an, 5), V * .6, 2, 16));
  const D = DEEDS.filter(d => !d[3] || openF(d[3])).sort((a, b) => hash(l, a[0].length * 7 + a[0].charCodeAt(0)) - hash(l, b[0].length * 7 + b[0].charCodeAt(0))); for (const d of D.slice(0, l > 9 ? 2 : 1)) L.push({ d: d[0], n: Math.round(d[2](l)), b: S.st[d[0]] || 0 });
  return S.lt = { l, L };
}
/* Chỉ đòi cây chín trong ngày chơi; không thích việc nào thì trả xu đổi việc khác */
const trCrops = l => Object.keys(SEED).filter(k => k !== 'co' && k !== 'lua' && SEED[k][1] < 98 && seedOpen(k) && SEED[k][3] <= (l < 15 ? 8200 : 22000)), trFee = () => S.lv * 40;
function trSwap(i) { const t = trial(), q = t?.L[i]; if (!q || trDone(q)) return; const D = DEEDS.filter(d => (!d[3] || openF(d[3])) && !t.L.some(x => x.d === d[0])), C = trCrops(S.lv).filter(k => k !== q.k); if (!pay(trFee())) return; if (q.d) { const d = pick(D); t.L[i] = { d: d[0], n: Math.round(d[2](S.lv)), b: S.st[d[0]] || 0 }; } else { const k = pick(C); t.L[i] = { k, n: clamp(Math.round(40 * S.lv ** 1.6 / PRICE[k]), 6, 60) }; } SND.ui(); save(); UI.questInfo('cap'); }
const trDone = q => q.d ? (S.st[q.d] || 0) - q.b >= q.n : !!q.ok, trGo = q => !q.d && !q.ok && good(q.k) >= q.n, trAny = () => !!S.name && !!trial()?.L.some(trGo), upOK = () => { const t = trial(); return !t || t.L.every(trDone); };
function trGive(i) { const q = trial()?.L[i]; if (!q || !trGo(q)) return; take(q.k, q.n, ['', '_h']); q.ok = 1; S.st.sold += q.n; SND.quest(); burst(q.k, P.x, P.y - 60, 4); rep(1); xp(0); if (panel === 'quest') UI.questInfo('cap'); UI.quest(); save(); }
/* Việc loại đếm có thể xong bất cứ lúc nào, nên dò mỗi giây */
let trT = 0; function trTick() { if (T < trT || !S.name) return; trT = T + 1; const t = trial(); if (!t || UI.isOpen() || guest) return; if (S.xp >= need(S.lv) && S.lv < capLv()) { if (upOK()) xp(0); else if (!t.w) { t.w = 1; SND.quest(); UI.toast(`Đủ kinh nghiệm rồi, còn việc để lên cấp ${S.lv + 1}. Xem ở cuộn giấy`, 'xp'); } } }

/* ───── Trang phục: mua bằng xu và nguyên liệu, mặc vào có tác dụng. Đồ sự kiện chỉ kiếm được, không bán ───── */
CLOTH.bo[0] = 'Cả bộ';
CLOTH.bo[1].splice(1, 0, ['ngu', 'Ngư phủ', 2500, 0, 0, 7, { raumuong: 20, cachep: 3 }], ['tho', 'Thổ cẩm', 4500, 0, 0, 8, { len: 4 }], ['vophuc', 'Võ phục', 7500, 0, 0, 10, { len: 4, go: 10 }], ['lan', 'Múa lân', 12000, 0, 0, 12, { len: 10, huongduong: 12 }], ['gam', 'Gấm phú ông', 20000, 0, 0, 15, { len: 16, suatrau: 4 }], ['rong', 'Vảy rồng', 36000, 0, 0, 19, { len: 20, nhung: 8, ngoc: 6 }], ['hoang', 'Hoàng bào', 80000, 0, 0, 24, { len: 30, nhung: 16, longcong: 6 }]); CLOTH.bo[1].splice(1, 0, ['thachsanh', 'Áo tiều phu', 1800, 0, 0, 6, { go: 12 }], ['daibang', 'Choàng lông chim', 9000, 0, 0, 11, { len: 8, trungngong: 4 }]);
const FIT = { ngu: ['fish', .18], tho: ['fine', .08], vophuc: ['chop', .3], lan: ['tuf', .25], gam: ['sell', .08], rong: ['xp', .1], hoang: ['all', .6], noel: ['sell', .08], aodai: ['sell', .1], lac: ['chop', .3], trang: ['fine', .1], macarong: ['run', .12], baba: ['tuf', .3], codo: ['xp', .1], thachsanh: ['chop', .4], daibang: ['run', .15] };
const FITN = { fish: ['Cá bớt vùng vẫy', .18], fine: ['Nông sản to hơn', .08], chop: ['Nhặt thêm gỗ đá', .3], tuf: ['Đỡ tốn sức', .25], sell: ['Giá bán', .08], xp: ['Kinh nghiệm', .1], run: ['Chạy nhanh', .12] };
/* Hoàng bào có đủ mọi thứ nhưng mỗi thứ chỉ bằng 60% */
const fit = k => { const f1 = FIT[S.look.bo]; return !f1 ? 0 : f1[0] === k ? f1[1] : f1[0] === 'all' ? FITN[k][1] * f1[1] : 0; }, fitT = v => FIT[v] ? FIT[v][0] === 'all' ? 'Đủ mọi tác dụng, mỗi thứ 60%' : `${FITN[FIT[v][0]][0]} ${Math.round(FIT[v][1] * 100)}%` : '';
const evWhere = ev => EVS[ev] ? `${EVS[ev].n}` : 'Kho báu biển', matOK = m => !m || Object.entries(m).every(([k, n]) => good(k) >= n);
