/* ───── Heo ở chuồng: ăn rau thừa, hàng kém, nuôi lấy cân rồi xuất chuồng theo giá trong ngày ───── */
const GRASS = k => BEAST[k][3] === 'co', KGMAX = 120, KGOK = 60, kgOf = a => a.kg ??= Math.min(90, 10 + (a.n || 0) * 14);
const pigFood = () => Object.keys(S.inv).filter(k => tier(k) === 'l' && (SEED[base(k)] || FRUIT[base(k)]) && raw(k) > 0).sort((a, b) => PRICE[base(a)] - PRICE[base(b)])[0] || (raw('camc') ? 'camc' : 0) || ['raumuong', 'khoailang', 'ngo'].find(k => good(k) > 5);
// giá heo hơi đổi mỗi 3 tiếng, 13 tới 21 xu một cân
const hogB = () => Math.floor(now() / 10800), hogP = (b = hogB()) => 13 + Math.floor(hash(b, 77) * 9);
function feedPig(a, hired) {
  if (a.t) { a.love = T + 1.2; a.lov = 1; SND.cry('heo'); say(kgOf(a) < KGMAX ? `${Math.floor(kgOf(a))} cân, đói sau ${mmss(BEAST.heo[4] - now() + a.t)}` : `${KGMAX} cân, xuất chuồng được rồi`, a.x, a.y - 100); return; }
  const k = pigFood(); if (!k) { SND.no(); if (!hired) UI.toast('Heo ăn hàng kém, cám, rau muống, khoai lang hoặc ngô. Trong kho đang hết', 'raumuong'); return; }
  if (tier(k)) give(k, -1); else take(k, 1, ['', '_h']); a.cm = +(k === 'camc'); a.t = now(); a.hc = null; a.sick = 0; S.st.feed++; SND.eat(); burst(k, a.x, a.y - 30); give('phan', 2); burst('phan', a.x, a.y - 20, 2); xp(4); save(); checkQuest();
}
function pigTick(a) { if (!a.t || a.dz || now() - a.t < BEAST.heo[4]) return; const o = kgOf(a); a.kg = Math.min(KGMAX, o + 10 + starOf(a) + (a.lov ? 2 : 0) + (a.cm ? 4 : 0)); a.t = a.lov = 0; a.hc = S.ct; if (o < KGOK && a.kg >= KGOK) { UI.toast('Heo đủ 60 cân, xuất chuồng được rồi', 'heo'); SND.quest(); checkQuest(); } }
ITEM.heo = () => at(-1, 24, .56, 0, () => ANI.heo(0));

/* ───── Phối giống: con sau có sao theo bố mẹ, may thì hơn một sao. Sao cao cho hàng ngon hơn và bán được giá ───── */
const starOf = a => a.s || 0, UPS = [.55, .42, .3, .2, .12], starT = n => n ? `${n} sao` : 'thường';
// giới hạn theo cấp chỉ chặn lúc mua; con đẻ ra thì tính theo sức chứa của chuồng
const brMax = k => bmax() + (FOWL.includes(k) ? 0 : S.gr.barn), brD = k => clamp(BEAST[k][4] * 3, 2400, 36000), brFree = k => S.ani.filter(a => a.k === k && adult(a) && !a.sick && !a.dz && !(a.bt > now())).sort((a, b) => starOf(b) - starOf(a)), brOf = k => (S.br ||= []).find(b => b.k === k);
const brCost = k => FOWL.includes(k) ? { [BEAST[k][5]]: 4 } : k === 'heo' ? { raumuong: 15 } : { [BEAST[k][3]]: 15 }, brWhy = k => brOf(k) ? 'Đang chờ' : S.ani.filter(a => a.k === k && adult(a)).length < 2 ? 'Cần 2 con lớn' : brFree(k).length < 2 ? 'Đang nghỉ' : !Object.entries(brCost(k)).every(([q, n]) => good(q) >= n) ? 'Thiếu đồ' : '';
function breed(k) {
  if (brWhy(k)) return; const [a, b] = brFree(k), d = brD(k), c0 = brCost(k); for (const q in c0) take(q, c0[q], ['', '_h']); a.bt = b.bt = now() + d * 1.5;
  const lo = Math.floor((starOf(a) + starOf(b)) / 2), r = Math.random(), s = clamp(r < UPS[Math.min(4, lo)] ? lo + 1 : r > .92 ? lo - 1 : lo, 0, 5); S.br.push({ k, s, t: now(), d }); S.st.breed = (S.st.breed || 0) + 1; SND.quest(); UI.toast(FOWL.includes(k) ? `${BEAST[k][0]} vào ổ ấp, nở sau ${mmss(d)}` : `Ghép đôi xong, sinh sau ${mmss(d)}`, 'tim'); save(); UI.herd();
}
function brTick() { for (const b of [...(S.br || [])]) { if (now() - b.t < b.d) continue; const room = brMax(b.k) - S.ani.filter(a => a.k === b.k).length; if (room < 1) continue; S.br.splice(S.br.indexOf(b), 1); const n = Math.min(room, b.k === 'heo' ? 2 + (Math.random() < .4) : 1); for (let i = 0; i < n; i++) { const a = { k: b.k, t: 0, n: 0, s: b.s, hc: S.ct }; if (b.k === 'heo') a.kg = 10; [a.x, a.y] = [rnd(...penZ(a)), rnd(...penY(a))]; S.ani.push(a); } xp(BEAST[b.k][6]); if (b.s > (S.st.star || 0)) S.st.star = b.s; SND.up(); UI.toast(`${n > 1 ? n + ' ' : ''}${BEAST[b.k][0].toLowerCase()} con ra đời, loại ${starT(b.s)}!`, 'tim'); save(); checkQuest(); } }

/* ───── Hội thi vật nuôi: mỗi ngày một lần. Sao, chăm sóc và ba nhịp chải lông tính thành điểm ───── */
let fair = null; const fairPrize = () => [[S.lv * 80, 3], [S.lv * 40, 1], [S.lv * 20, 0], [S.lv * 8, 0]];
function fairGo(i) { const a = S.ani[i]; if (!a || !adult(a) || S.fair === evDay()) return; fair = { a, n: 0, p: [], t: performance.now() }; UI.fairPlay(); }
const fairPos = () => { const u = (performance.now() - fair.t) / (1100 - fair.n * 220) % 2; return u > 1 ? 2 - u : u; }; // vạch chạy qua lại, nhịp sau nhanh hơn nhịp trước
function fairHit() {
  if (!fair) return; fair.p.push(Math.max(0, Math.round(16 - Math.abs(fairPos() - .5) * 60))); fair.n++; fair.t = performance.now(); SND.pop(); if (fair.n < 3) return UI.fairPlay();
  const { a, p } = fair, me = 24 + starOf(a) * 9 + (a.hurt || a.sick || a.dz ? 0 : 10) + (a.t ? 6 : 0) + p.reduce((x, y) => x + y, 0), R = [0, 1, 2].map(i => [NPC[(evDay() + i) % NPC.length].n, Math.round(46 + S.lv * 1.3 + rnd(0, 24))]), L = [[S.name, me, 1], ...R].sort((x, y) => y[1] - x[1]), pos = L.findIndex(x => x[2]), [c0, r0] = fairPrize()[pos];
  fair = null; S.fair = evDay(); S.st.fairW = (S.st.fairW || 0) + !pos; coin(c0); if (r0) rbAdd(r0, 'Hội thi'); xp(20 + S.lv * 4); pos ? SND.quest() : SND.up(); save();
  UI.show('fair', pos ? `Về thứ ${pos + 1}` : 'Giải nhất!', `<div class="cen"><img class="ani" style="margin:auto" src="${img(aniSpr(a.k, 0), 'a' + a.k)}" alt=""></div>${L.map((x, i) => `<div class="card ${x[2] ? 'two done' : 'two'}"><b>${i + 1}</b><h3>${esc(x[0])}: ${x[1]} điểm</h3></div>`).join('')}<p class="cen">Thưởng ${xu(c0)}${r0 ? ' ' + rbT(r0) : ''}. Mai lại thi tiếp.</p>`, '<button class="go" data-a="close">Ôm bé về</button>');
}
/* Biển nhỏ ở từng khu: chạm vào mới mở bảng, còn ra cầu là câu luôn */
const SIGNS = { bao: ['caro', 730, 1040, () => UI.pond()], bvuon: ['dauxanh', 1180, 930, () => UI.soil()], bchuong: ['trung', 1768, 930, () => UI.herd()] };
for (const [k, [ico, x, y, a]] of Object.entries(SIGNS)) { BLD[k] = () => { f(rr(-3, -26, 6, 28, 1), '#8a5a38', { d: 2 }); f(rr(-21, -56, 42, 32, 3), '#d8a060', { d: 4, h: 3 }); at(0, -41, .46, 0, ITEM[ico]); }; THING.push({ k, x, y, s: [64, 72, 32, 62], a }); }
/* Nấm mọc trên Đồng Cỏ thay cho nấm heo ủi, sau mưa mọc nhanh hơn */
const DMUSH = [[180, 560], [440, 620], [1180, 600], [60, 960], [300, 1110]].map(([x, y]) => ({ x: GX + x, y }));
function herdHello() { // heo không ăn cỏ: ai đang ngoài bãi thì về chuồng
  const L = S.ani.filter(a => a.gz && !GRASS(a.k)); for (const a of L) { a.gz = 0; a.x = rnd(...penZ(a)); a.y = rnd(...penY(a)); a.gx = 0; }
  if (S.gw !== 4 || !S.name) return; S.gw = 5; for (const a of S.ani) if (a.k === 'heo') { kgOf(a); a.t = 0; a.hc = S.ct; }
  if (S.lv > 3 && !window.__test) { news.push(['Heo về chuồng', `<div class="card two">${ic('heo')}<p>Heo ở chuồng, ăn rau thừa và hàng kém, nuôi lấy cân rồi xuất chuồng. Nấm thì lên Đồng Cỏ hái.</p></div><div class="card two">${ic('tim')}<p>Vật nuôi giờ phối giống được, lên tới 5 sao, và mỗi ngày có một hội thi.</p></div><div class="card two">${ic('trung')}<p>Ao, vườn, chuồng có biển gỗ nhỏ, chạm vào mới mở bảng. Ra cầu là câu luôn.</p></div>`, 'Hay đấy']); showNews(); } save();
}
