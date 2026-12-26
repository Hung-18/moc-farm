/* ───── Của lạ: cây ngoài vườn ngấm trời mà hoá lạ. Để càng lâu càng ngấm thêm, nhưng để lâu thì trộm với bão cũng tới ───── */
// [tên, nhân giá, màu, cách có]
const MK = { mua: ['Ngấm mưa', 2, '#6cc4f2', 'Để ngoài trời mưa'], trang: ['Ăn trăng', 3, '#b9a6ff', 'Đứng ngoài vườn lúc đêm'], suong: ['Ướp sương', 3, '#d8f2ff', 'Gặp sương muối mà không che'], nang: ['Đẫm nắng', 3, '#ff9d3b', 'Tưới đủ nước giữa đợt hạn'], set: ['Sét đánh', 5, '#ffe94a', 'Giông bão mà không che, có khi cháy'], cau: ['Cầu vồng', 8, '#ff8fd0', 'Chân cầu vồng rơi trúng sau mưa'], vang: ['Hoá vàng', 10, '#ffc21f', 'Hiếm, đất càng tốt càng dễ'] };
const mkMul = m => Math.min(120, m.reduce((a, k) => a * MK[k][1], 1)), oddV = (k, m) => Math.round(PRICE[k] * 1.5 * mkMul(m)) /* một quả to khác thường, ngoài mớ hái được như mọi khi */, oddN = (k, m) => `${SEED[k][0]} ${m.map(q => MK[q][0].toLowerCase()).join(', ')}`;
const RB6 = ['#ff6a6a', '#ffb13b', '#ffe94a', '#7ee07a', '#6cc4f2', '#b9a6ff'], mkCol = m => m.includes('cau') ? RB6[Math.floor(T * 5) % 6] : MK[m.reduce((a, b) => MK[b][1] > MK[a][1] ? b : a)][2];
function mkAdd(i, k, quiet) {
  const p = S.plots[i]; if (!p?.c || p.dead || p.mk?.includes(k)) return false; (p.mk ||= []).push(k); if (quiet) return true;
  const [x, y] = plotXY(i); say(MK[k][0] + '!', x, y - 90, MK[k][2]); puff(x, y - 20, MK[k][2], 12, 120); if (MK[k][1] > 4) { SND.quest(); UI.toast(`Luống ${SEED[p.c][0].toLowerCase()} vừa ${MK[k][0].toLowerCase()}, giá gấp ${mkMul(p.mk)} lần!`, p.c); } else SND.plop(); return true;
}
let odT = 0, wasR = false, bolt = null; const live = () => S.plots.map((p, i) => i).filter(i => S.plots[i].c && !S.plots[i].dead);
function oddTick() {
  if (T < odT || !S.name) return; odT = T + 1; const L = live(), w = wxNow(), cov = S.wx?.p && wx()?.on && S.wx.b === wx().b, wet = rain(), nk = nightK();
  const each = (k, c0, f) => { for (const i of L) if (Math.random() < c0 && (!f || f(S.plots[i]))) mkAdd(i, k); };
  if (wet) each('mua', .0004); if (nk >= 1) each('trang', .0003); if (!cov) { if (w === 'suong') each('suong', .0005); if (w === 'han') each('nang', .0006, wetP); if (w === 'bao' && Math.random() < .018) skyStrike(); }
  if (wasR && !wet && L.length && nk < .5 && Math.random() < .6) mkAdd(pick(L), 'cau'); wasR = wet;
  for (const i of L) { const p = S.plots[i]; if (!p.gr && stage(p) > 1) { p.gr = 1; if (Math.random() < .012 * (1 + soilR(i) * .35)) mkAdd(i, 'vang'); } }
}
function skyStrike(i = null) { const L = live(); i ??= L.length ? pick(L) : 0; const [x, y] = plotXY(i); bolt = { x, y, t: T, s: Math.random() }; SND.hit(); const p = S.plots[i]; if (!p?.c || p.dead) return; mkAdd(i, 'set'); if (Math.random() < .25) { p.hurt = 1; puff(x, y, '#3a3040', 10, 90); } }
function boltDraw() { if (!bolt || T - bolt.t > .35) return; const B = bolt; G.fillStyle = `rgba(255,255,230,${.3 * (1 - (T - B.t) / .35)})`; G.fillRect(V.cx, V.cy, V.w, V.h); if (Math.floor(T * 24) % 3 === 2) return; let x = B.x * PX, y = B.y * PX; for (let j = 0; j < 26; j++) { const nx = x + (hash(j, B.s * 99) - .5) * 14; G.fillStyle = '#ffe94a'; G.fillRect(Math.round(x) - 1, Math.round(y - 9), 4, 10); G.fillStyle = '#fff'; G.fillRect(Math.round(x), Math.round(y - 9), 2, 10); x = nx; y -= 9; if (y < V.cy) break; } }
/* Hái được của lạ: vào kho riêng, ghi sổ. Lần đầu gặp mỗi loại được một hồng ngọc */
const bkN = () => Object.values(S.bk || {}).reduce((a, m) => a + m.length, 0), bkK = () => Math.min(.15, Math.floor(bkN() / 6) * .01);
function oddHarvest(k, m, x, y) { const v = oddV(k, m); (S.odd ||= []).push({ k, m, v }); S.st.odd = (S.st.odd || 0) + 1; if (v > (S.st.oddV || 0)) S.st.oddV = v; const B = (S.bk ||= {})[k] ||= [], nw = m.filter(q => !B.includes(q)); B.push(...nw); if (nw.length) rbAdd(nw.length, 'Ghi sổ của lạ'); SND.up(); for (let i = 0; i < 3; i++) after(i * .12, () => puff(x + rnd(-30, 30), y - rnd(20, 70), m.includes('cau') ? RB6[i * 2] : MK[m[0]][2], 14, 170)); UI.toast(`${oddN(k, m)}: đáng giá ${v.toLocaleString('vi-VN')} xu!`, k); xp(Math.min(400, Math.round(SEED[k][6] * mkMul(m) * .3))); }
/* Hái liền tay: chuỗi càng dài càng dễ được thêm */
const chain = { n: 0, t: -9 }; function chainUp(x, y) { chain.n = T - chain.t < 1.8 ? chain.n + 1 : 1; chain.t = T; SND.chain(chain.n); if (chain.n < 4) return 0; say(`Liền tay x${chain.n}`, x, y - 118, '#fff6c0'); return +(Math.random() < Math.min(.5, chain.n * .025)); }

/* ───── Cô hàng rong: mười phút đổi hàng một lần, món nào cũng có hạn ───── */
const HRL = 600, HRX = 1482, HRY = 716, hrB = () => Math.floor(now() / HRL), hrLeft = () => HRL - now() % HRL;
const HRK = { than: ['Nước thần', () => 100 + S.lv * 100, 'Cả vườn lớn nhanh thêm 30 phút'], hom: ['Hòm vật liệu', () => S.lv * 45, 'Gỗ, đá, cát, gạch, xi măng lẫn lộn'], ngoc: ['Hồng ngọc', () => S.lv * 180, 'Một viên, sáng choang'], trung: ['Trứng lạ', () => S.lv * 230, 'Không biết con gì, chỉ biết là giống tốt'], bao: ['Trống gọi giông', () => S.lv * 250, 'Giông kéo tới ngay, sét đánh 5 phút'], suong: ['Quạt gọi sương', () => S.lv * 200, 'Sương muối phủ vườn 5 phút'], han: ['Gương gọi nắng', () => S.lv * 200, 'Nắng gắt 5 phút, nhớ tưới'] };
function hrList(b = hrB()) {
  const C = Object.keys(SEED).filter(k => k !== 'co' && k !== 'lua' && SEED[k][1] < 98 && seedOpen(k)).sort((x, y) => SEED[y][1] - SEED[x][1]).slice(0, 7), roll = (i, L) => { let r = hash(b, i) * L.reduce((s, q) => s + q[1], 0); return L.find(q => (r -= q[1]) < 0)?.[0] || L[0][0]; };
  return [0, 1, 2, 3].map(i => { const t = roll(i * 7 + 1, i === 0 ? [['than', 5], ['hom', 3]] : i === 3 ? [['trung', 3], ['ngoc', 3], ['bao', 3], ['suong', 2], ['han', 2]] : [['tam', 6], ['hom', 2], ['than', 1]]); if (t !== 'tam') return { t, n: t === 'than' || t === 'ngoc' ? 2 : 1, p: Math.round(HRK[t][1]()), rare: i === 3 }; const k = C[Math.floor(hash(b, i + 50) * C.length)], m = roll(i * 7 + 2, [['mua', 5], ['trang', 5], ['suong', 3], ['nang', 3], ['set', 2], ['cau', .5], ['vang', .5]]); return { t, k, m, n: 1, p: Math.round(oddV(k, [m]) * .55), rare: MK[m][1] > 4 }; });
}
const hrGot = i => S.hr?.b === hrB() ? S.hr.n[i] || 0 : 0, hrWant = () => Object.keys(MK)[Math.floor(hash(hrB(), 33) * 5)];
function hrBuy(i) {
  const o = hrList()[i]; if (!o || hrGot(i) >= o.n) return; if (o.t === 'trung' && !eggK().length) return UI.toast('Chuồng chật hết rồi, có trứng cũng không biết để đâu', 'trung'); if (!pay(o.p)) return; if (S.hr?.b !== hrB()) S.hr = { b: hrB(), n: {} }; S.hr.n[i] = hrGot(i) + 1; S.st.hr = (S.st.hr || 0) + 1; SND.quest();
  if (o.t === 'tam') { ((S.tam ||= {})[o.k] ||= []).push(o.m); UI.toast(`Luống ${SEED[o.k][0].toLowerCase()} trồng tiếp theo sẽ ${MK[o.m][0].toLowerCase()}`, o.k); }
  else if (o.t === 'than') { for (const p of S.plots) if (p.c && !p.dead) p.t -= 1800; for (const i of live()) { const [x, y] = plotXY(i); puff(x, y - 20, '#8ff0c0', 4, 80); } UI.toast('Cả vườn vươn lên trông thấy!', 'nuoc'); }
  else if (o.t === 'hom') { const G1 = {}; for (let j = 0; j < 5; j++) { const k = pick(['go', 'da', 'cat', 'gach', 'ximang']); G1[k] = (G1[k] || 0) + 3 + Math.floor(Math.random() * 4); } for (const k in G1) give(k, G1[k]); UI.toast(`Được ${Object.entries(G1).map(([k, n]) => `${n} ${NAME[k].toLowerCase()}`).join(', ')}`, 'go'); }
  else if (o.t === 'ngoc') rbAdd(1, 'Hàng rong');
  else if (o.t === 'trung') { const k = pick(eggK()), r = Math.random(), s = r < .5 ? 1 : r < .8 ? 2 : r < .95 ? 3 : 4, a = { k, t: 0, n: 0, s, hc: S.ct }; if (k === 'heo') a.kg = 10; [a.x, a.y] = [rnd(...penZ(a)), rnd(...penY(a))]; S.ani.push(a); if (s > (S.st.star || 0)) S.st.star = s; SND.up(); UI.toast(`Trứng nở ra ${BEAST[k][0].toLowerCase()} con, loại ${s} sao!`, 'tim'); }
  else { S.wc = { k: o.t, e: now() + WXD }; UI.close(); UI.toast(`${WX[o.t][0]} đang kéo tới!`, 'nuoc'); return save(); }
  save(); UI.hrong();
}
const eggK = () => Object.keys(BEAST).filter(k => BEAST[k][1] < 99 && BEAST[k][1] <= S.lv + 4 && S.ani.filter(a => a.k === k).length < brMax(k));
function oddSell(i) { const L = i === 'all' ? [...(S.odd || [])] : [S.odd?.[i]].filter(Boolean); if (!L.length) return; const v = L.reduce((s, o) => s + oddPay(o), 0); S.odd = S.odd.filter(o => !L.includes(o)); S.st.sold += L.length; coin(v); SND.coin(); UI.toast(`Bán ${L.length} món của lạ`, 'coin', v); save(); UI.hrong('ban'); }
const oddPay = o => Math.round(o.v * (o.m.includes(hrWant()) ? 1.5 : 1));
let hrT = 0, hrS = -1; function hrTick() { if (T < hrT || !S.name || S.lv < 4) return; hrT = T + 2; const b = hrB(); if (hrS === b) return; const first = hrS < 0; hrS = b; const r = hrList().find(o => o.rare && o.t !== 'ngoc'); if (!first && r && !UI.isOpen() && !wild) UI.toast(`Cô hàng rong vừa có ${r.t === 'tam' ? `hạt ${SEED[r.k][0].toLowerCase()} ${MK[r.m][0].toLowerCase()}` : HRK[r.t][0].toLowerCase()}`, r.k || 'coin'); if (panel === 'hrong') UI.hrong(); }
BLD.hrong = () => { for (const s of [-1, 1]) { st(ln([s * 44, -62], [s * 34, -24]), '#8a5a38', 2); st(ln([s * 44, -62], [s * 54, -24]), '#8a5a38', 2); f(sm([s * 44 - 19, -24], [s * 44 + 19, -24], [s * 44 + 14, 0], [s * 44 - 14, 0]), '#d8a060', { d: 5, h: 3 }); st(ln([s * 44 - 16, -14], [s * 44 + 16, -14]), '#a5703c', 2.4); } for (const [x, k] of [[-52, 'catim'], [-38, 'cachua'], [36, 'bi'], [51, 'carot']]) at(x, -30, .34, 0, ITEM[k]); st(ln([-46, -62], [0, -68], [46, -62]), LN, 7); st(ln([-46, -62], [0, -68], [46, -62]), '#c98a50', 4); };
THING.push({ k: 'hrong', x: HRX, y: HRY, s: [150, 96, 75, 84], a: () => UI.hrong() });
const HRW = { g: 'nu', skin: 1, hair: 1, hc: 0, shirt: 6, hat: 'nonla' };
function hrDraw(add) { add(HRY + 1, () => { shadow(HRX, HRY, 14); put(manSpr(HRW, 0, T % 4 < .4 ? 3 : 0), HRX, HRY, { sy: 1 + Math.sin(T * 2.4) * .012 }); const r = hrList().some((o, i) => o.rare && o.t !== 'ngoc' && hrGot(i) < o.n); label('Cô hàng rong', HRX, HRY - 104, r ? RB6[Math.floor(T * 4) % 6] : '#ffe9a0'); }); }
/* Sau một đêm vắng nhà, vườn cũng ngấm ít nhiều */
function oddAway(sec) { if (sec < 3600) return; let n = 0; for (const i of live()) { if (Math.random() < .09) n += mkAdd(i, 'trang', 1); if (Math.random() < .05) n += mkAdd(i, 'mua', 1); } if (n) news.push(['Vườn có của lạ', `<p class="cen">Lúc bạn đi vắng, ${n} luống đã ngấm trăng, ngấm mưa mà hoá lạ. Ra vườn xem đi!</p>`]); }
/* Lần đầu: nói gọn ba thứ mới và cho sẵn một hạt tẩm sét để thấy ngay nó ra sao */
function oddHello() { if (S.gw !== 5 || !S.name) return; S.gw = 6; if (S.lv > 3) { ((S.tam ||= {}).ngo ||= []).push('set'); if (!window.__test) { news.push(['Vườn biết hoá lạ', `<div class="card two">${ic('ngo')}<p>Tặng bạn một hạt ngô bị sét đánh. Trồng một luống ngô, chín thì hái, đem bán cho cô hàng rong cạnh vườn.</p></div><div class="card two">${ic('nuoc')}<p>Cây để ngoài trời gặp mưa, trăng, sét, sương là có khi hoá lạ, bán gấp mấy lần. Bão tới thì che cho chắc, hoặc để trần mà đánh cược.</p></div><div class="card two">${ic('vay')}<p>Cổng Rừng Cổ phía trên vườn đã mở. Mang theo đồ ăn rồi vào thử.</p></div>`, 'Ra vườn thôi']); showNews(); } } save(); }
