/* ───── Bản 2: chăm sóc, sâu bệnh, uy tín, xây dựng, trưởng làng dẫn dắt ───── */
// Đồng hồ chăm sóc S.ct chỉ chạy khi đang chơi, vắng nhà cộng thêm tối đa 4 phút: đi học về không mất trắng
const TIER = { l: ['kém', .55], '': ['', 1], h: ['ngon', 1.5] }, base = k => k.split('_')[0], tier = k => k.split('_')[1] || '', nm = k => NAME[base(k)] + (tier(k) ? ' ' + TIER[tier(k)][0] : ''), raw = k => S.inv[k] || 0, good = k => raw(k) + raw(k + '_h');
function take(k, n, ord = ['_l', '', '_h']) { for (const t of ord) { const m = Math.min(n, raw(k + t)); if (m) { give(k + t, -m); n -= m; } } }
const REPN = [[0, 'Mang tiếng xấu'], [20, 'Tập sự'], [40, 'Nông dân'], [60, 'Có tiếng'], [80, 'Lão luyện'], [95, 'Niềm tự hào của làng']], repName = () => REPN.filter(r => S.rep >= r[0]).pop()[1], repK = () => (.7 + .6 * S.rep / 100) * (1 + rankI() * .05);
function rep(n, x = P.x, y = P.y - 150) { const o = S.rep; S.rep = clamp(S.rep + n, 0, 100); if (Math.abs(n) >= 1) fx.push({ k: 'txt', t: `Uy tín ${n > 0 ? '+' : ''}${n}`, x, y, l: 0, T: 1.7, col: n > 0 ? '#ffd23f' : '#ff9a86' }); if (repName() !== REPN.filter(r => o >= r[0]).pop()[1]) UI.toast(`Dân làng giờ gọi bạn là: ${repName()}`, 'tim'); UI.hud(); }
/* Cây: khát thì héo, héo lâu thì chết; sâu ăn thì hàng kém */
const TH = p => (240 + SEED[p.c][3] * .25) * [1, .65, 1, 1.25][seasonI()], dryFor = p => S.ct - (p.wc ?? p.pc ?? S.ct), wetP = p => p.wc != null && S.ct - p.wc < TH(p), wilt = p => p.c && !p.dead && !ripe(p) && dryFor(p) > TH(p) * 1.6;
const canMax = () => [8, 14, 24][S.up.binh], waterAt = () => S.up.gieng ? [812, 706] : [676, 1046];
function kill(i, why) { const p = S.plots[i]; UI.toast(`${SEED[p.c][0]} ${why}`, p.c); p.dead = 1; delete p.bug; rep(-1, ...plotXY(i)); SND.no(); }
let mole = null, warn = {};
function careTick(dt) {
  S.ct += dt; const auto = S.up.tuoi;
  S.plots.forEach((p, i) => { if (!p.c || p.dead) return; p.pc ??= S.ct; if (auto && i < auto * 12 && !wetP(p)) wetPlot(p); if (wilt(p)) { if (!p.hw) { p.hw = 1; UI.toast(`${SEED[p.c][0]} đang héo vì khát nước`, 'nuoc'); } if (dryFor(p) > TH(p) * 3) kill(i, 'chết khô mất rồi'); } if (p.bug) { const a = S.ct - p.bug; if (a > 70 && !p.hurt) { p.hurt = 1; UI.toast(`Sâu ăn hỏng một phần ${SEED[p.c][0].toLowerCase()}`, 'sau'); } if (a > 170) kill(i, 'bị sâu ăn sạch'); } });
  // sâu xuất hiện
  const live = S.plots.map((p, i) => i).filter(i => S.plots[i].c && !S.plots[i].dead && !S.plots[i].bug), scare = S.deco.filter(d => d.k === 'bunhin').length, step7 = QUEST[S.q]?.[4] === 'bug';
  if (S.q >= 6) { S.nb ??= S.ct + 30; if (step7 && live.length && !S.plots.some(p => p.bug)) S.nb = Math.min(S.nb, S.ct + 1.5); if (S.ct > S.nb) { S.nb = S.ct + rnd(50, 100) * (1 + Math.min(2, scare) * .5) * (perk('ga') ? 1.35 : 1); if (live.length && S.plots.filter(p => p.bug).length < 1 + S.plots.length / 12) { const i = pick(live), p = S.plots[i]; p.bug = S.ct; if (T > (warn.bug || 0)) { warn.bug = T + 25; UI.toast(`Có sâu trên ${SEED[p.c][0].toLowerCase()}! Chạm vào để bắt`, 'sau'); SND.warn(); } } } }
  // chuột chũi
  if (S.lv >= 3) { S.nm ??= S.ct + 90; if (!mole && S.ct > S.nm && live.length > 2) { S.nm = S.ct + rnd(170, 300); mole = { i: pick(live), t: T, n: 3 }; SND.warn(); UI.toast('Chuột chũi đào vườn! Đập nó đi', 'chuot'); } }
  if (mole) { const p = S.plots[mole.i], g = S.pets[S.pet]; if (!p?.c || p.dead) mole = null; else if (g && grown(g) && g.k !== 'tho' && !hungryPet(g) && T - mole.t > 7) { say(`${g.n} đuổi chuột đi rồi!`, petX.x, petX.y - 80, '#ffe9a0'); SND.cry(g.k); puff(...plotXY(mole.i), '#8a5a3c', 12, 90); mole = null; } else if (T - mole.t > 24) { UI.toast(`Chuột chũi tha mất ${SEED[p.c][0].toLowerCase()}`, 'chuot'); S.plots[mole.i] = { c: null }; rep(-1); SND.no(); mole = null; save(); } }
  // vật nuôi: con non lớn dần, đói lâu thì chết
  for (const a of [...S.ani]) { const B = BEAST[a.k]; a.n ??= 0; graze(a); if (a.k === 'heo') pigTick(a); else if (!adult(a) && a.t && now() - a.t >= B[4] * (S.st.feed < 5 ? .1 : .3)) { a.t = 0; a.n++; a.hc = S.ct; if (adult(a)) { UI.toast(`${B[0]} con đã lớn, từ giờ cho ${NAME[B[5]].toLowerCase()}`, B[5]); SND.quest(); puff(a.x, a.y - 40, '#ffe066', 14, 120); checkQuest(); } } if (a.t) { a.hc = null; continue; } a.hc ??= S.ct; a.hc -= dt * [0, .15, 0, .3][seasonI()]; const h = S.ct - a.hc, L = 1200 + B[4] * .4; if (h > L && !a.sick) { a.sick = a.hurt = 1; UI.toast(`${B[0]} đói lả rồi, cho ăn ${NAME[B[3]].toLowerCase()} ngay!`, B[3]); SND.cry(a.k); } if (h > L * 2.5) { S.ani.splice(S.ani.indexOf(a), 1); fx.push({ k: 'ghost', a: a.k, x: a.x, y: a.y, l: 0, T: 3.5 }); UI.toast(`Một con ${B[0].toLowerCase()} đã chết đói`, 'tim'); rep(-8, a.x, a.y - 90); SND.no(); save(); } }
  // thú cưng
  for (const g of [...S.pets]) { g.f ??= 0; g.hc ??= S.ct; const h = S.ct - g.hc; if (h > 900 && !g.w1) { g.w1 = 1; UI.toast(`${g.n} đói bụng rồi`, 'hat'); } if (h > 2000 && !g.w2) { g.w2 = 1; UI.toast(`${g.n} ốm vì đói lâu quá! Cho ăn ngay nhé`, 'hat'); SND.no(); } if (h > 3600) { const on = S.pets[S.pet]; S.pets.splice(S.pets.indexOf(g), 1); S.pet = S.pets.indexOf(on); if (petX) fx.push({ k: 'ghost', a: g.k, x: petX.x, y: petX.y, l: 0, T: 4 }); UI.show('sad', `${g.n} đã đi rồi`, `<p class="cen">${g.n} không qua khỏi vì đói quá lâu. Bé sau nhớ cho ăn đều nhé.</p>`, '<button class="go" data-a="close">Mình sẽ nhớ</button>'); rep(-12); save(); } }
}
const growN = k => BEAST[k][4] <= 900 ? 3 : BEAST[k][4] <= 3600 ? 4 : 5, adult = a => a.k === 'heo' && !guest ? kgOf(a) >= KGOK : (a.n ?? 9) >= growN(a.k), grown = g => (g.f || 0) >= 4, hungryPet = g => S.ct - (g.hc ?? S.ct) > 900, wetPlot = p => { const k = (now() - p.t) / growT(p); p.w = 1; p.wc = S.ct; p.t = now() - k * growT(p); };
const FAV = { cho: 'trung', meo: 'caro', tho: 'carot' };
function feedPet(g) { if (!hungryPet(g) && S.ct - (g.hc || 0) < 60) return UI.toast(`${g.n} no rồi`); const k = raw('hat') ? 'hat' : have(FAV[g.k]) ? FAV[g.k] : null; if (!k) { SND.no(); UI.toast(`Hết đồ ăn. Mua hạt ở Cửa hàng, hoặc cho ăn ${NAME[FAV[g.k]].toLowerCase()}`, 'hat'); return; } take(k, 1); g.hc = S.ct; g.w1 = g.w2 = 0; g.f = (g.f || 0) + 1; S.st.petfeed++; SND.eat(); if (petX && S.pets[S.pet] === g) { petX.love = T + 1.4; burst(k, petX.x, petX.y - 30); } if (g.f === 4) { UI.toast(`${g.n} lớn rồi, giờ biết giúp việc`, 'tim'); SND.up(); } else if (g.f < 4) UI.toast(`${g.n} ăn ngon lành. Còn ${4 - g.f} bữa nữa là lớn`, k); save(); checkQuest(); }
function whack() { if (!mole) return; tire(.4); const [x, y] = plotXY(mole.i); SND.plant(); puff(x, y, '#8a5a3c', 8, 90); P.act = .2; if (--mole.n <= 0) { const n = 8 + S.lv * 3; say('Trúng rồi!', x, y - 70, '#ffe9a0'); coin(n, x, y - 40); xp(5); mole = null; S.st.mole++; save(); checkQuest(); } else { const L = S.plots.map((p, i) => i).filter(i => S.plots[i].c && !S.plots[i].dead && i !== mole.i); mole.i = L.length ? pick(L) : mole.i; mole.t = Math.max(mole.t, T - 14); } }

/* Xây dựng: [tên, mô tả từng cấp, giá từng cấp, cấp người chơi cần] */
const BUILD = {
  gieng: ['Giếng nước', ['Múc nước ngay cạnh vườn, khỏi ra ao'], [180], [2]], binh: ['Bình tưới', ['Chứa 14 gáo', 'Chứa 24 gáo'], [120, 600], [2, 5]], chuong: ['Chuồng trại', ['Dựng chuồng lớn, nuôi được bò. Mỗi loài 3 con', 'Mỗi loài 4 con', 'Mỗi loài 6 con'], [450, 1600, 5000], [4, 7, 10]],
  nha: ['Nhà ở', ['Từ chòi lá lên nhà ngói, quà mỗi ngày nhiều hơn', 'Nhà hai tầng khang trang, quà mỗi ngày gấp đôi'], [700, 4500], [4, 9]], tuoi: ['Vòi tưới tự động', ['Tự tưới 12 luống đầu', 'Tự tưới 24 luống', 'Tự tưới cả vườn'], [2200, 4800, 9000], [8, 10, 12]]
};
const VIL = [ // công trình góp cho làng: [tên, xu, hàng góp, được gì]
  ['Đèn đường', 250, { lua: 6 }, 'Đường làng sáng đèn, tối vẫn có khách ghé sạp'], ['Đường gạch', 800, { ngo: 8, trung: 4 }, 'Lát gạch con đường, dân làng qua lại đông hơn'], ['Chợ phiên', 2000, { cachua: 10, caro: 6 }, 'Xe hàng về làng: sạp thêm 2 chỗ, đơn hàng trả thêm 15%'], ['Trường làng', 4500, { dau: 12, sua: 6 }, 'Trẻ con tới trường, kinh nghiệm nhận thêm 15%'], ['Đêm hội làng', 9000, { banhbi: 4, sinhto: 4 }, 'Tối nào cũng có pháo hoa và đèn lồng']
];
/* Mỗi loài mở ít con rồi thêm dần: cứ 3 cấp được nuôi thêm một con, tới mức chuồng cho phép */
const bmax = () => [2, 3, 4, 6][S.up.chuong], aniMax = k => clamp((FOWL.includes(k) ? 2 : 1) + Math.floor((S.lv - BEAST[k][1]) / 3), 0, bmax()) + (FOWL.includes(k) ? 0 : S.gr.barn), sellA = (k, a = canSellA(k)) => Math.round(BEAST[k][2] * (FOWL.includes(k) ? 1.6 : 1.8) * (1 + (a?.s || 0) * .25)), canSellA = k => k === 'heo' ? null : [...S.ani].sort((a, b) => starOf(a) - starOf(b)).find(a => a.k === k && adult(a) && !a.rd && !a.sick && !a.dz), beastOK = k => k === 'ga' || k === 'vit' || k === 'ngong' || S.up.chuong > 0;
const canVil = v => S.coin >= bk(v[1]) && Object.entries(v[2]).every(([k, n]) => have(k) >= n);
function doVil() { const v = VIL[S.vil]; if (!v || !canVil(v)) return; pay(bk(v[1])); for (const k in v[2]) take(k, v[2][k]); S.vil++; if (S.vil === 3) S.shelf.push(null, null); UI.close(); SND.up(); rep(6); UI.show('vil', `Làng đã có ${v[0].toLowerCase()}!`, `<p class="cen">${v[3]}.</p><p class="cen">Cả làng cảm ơn bạn.</p>`, '<button class="go" data-a="close">Tuyệt vời</button>'); if (S.vil === 2) after(.2, reground); buildGrid(); save(); checkQuest(); }
let jobs = []; const after = (s, f) => jobs.push([T + s, f]);

/* Trưởng làng: [việc, điều kiện, thưởng, lời dặn, khoá, chỗ cần tới]. Manh mối và tiến độ của việc về sau nằm ở QHINT, chỉ gợi chứ không chỉ tận nơi */
const firstPlot = t => { const i = S.plots.findIndex(t); return i < 0 ? plotXY(7) : plotXY(i); };
const QUEST = [
  ['Trồng 4 luống rau muống', s => s.st.plant >= 4, 20, 'Chào cháu, bác là trưởng làng. Mảnh vườn này giờ là của cháu. Chạm vào luống đất trống, chọn rau muống, rồi chạm từng luống để gieo.', 'plant', () => firstPlot(p => !p.c)],
  ['Ra ao múc nước', s => s.st.fill >= 1, 15, 'Cây cần nước mới lớn nhanh và cho hàng ngon. Cầm bình ra bờ ao múc nước đi cháu. Hết nước thì lại ra múc.', 'fill', waterAt],
  ['Tưới 4 luống', s => s.st.water >= 4, 20, 'Giờ chạm vào luống khô để tưới, rê một đường là tưới cả hàng. Để cây khát lâu là héo, héo mãi là chết đấy.', 'water', () => firstPlot(p => p.c && !wetP(p))],
  ['Thu hoạch 4 lần', s => s.st.harvest >= 4, 30, 'Luống nào lấp lánh là chín rồi. Chạm vào để hái. Cây chăm kỹ có khi ra hàng ngon, bán được giá gấp rưỡi.', 'harvest', () => firstPlot(p => p.c)],
  ['Bán một món hàng', s => s.st.sold >= 1, 30, 'Hàng cháu hái về cất trong nhà kho, cạnh ao. Ra đó bán ngay cho thương lái, hoặc mang ra sạp ngoài đường bày bán. Sạp phải chờ khách nhưng được giá hơn.', 'sell', () => [690, 770]],
  ['Giao 1 đơn ở bảng tin', s => s.st.order >= 1, 40, 'Dân làng hay dán giấy nhờ mua đồ ở bảng tin. Giao đủ thì vừa có tiền vừa thêm uy tín. Uy tín cao, ai cũng trả giá tốt; mang tiếng xấu là bị ép giá.', 'order', () => [591, 1100]],
  ['Bắt 1 con sâu', s => s.st.bug >= 1, 30, 'Coi chừng sâu! Thấy con sâu trên lá thì chạm vào mà bắt. Để lâu nó ăn hỏng, hàng thành loại kém. Nhớ phải có cây đang trồng nhé.', 'bug', () => firstPlot(p => p.bug || p.c)],
  ['Câu được 2 con cá', s => s.st.fish >= 2, 50, 'Mệt thì ra cầu ao câu cá cho thư thả. Phao chìm thì chạm, rồi giữ và thả tay để vạch xanh ôm lấy con cá.', 'fish', () => [DOCK.x, DOCK.y - 40]],
  ['Thả 3 con cá giống', s => (s.st.fry || 0) >= 3, 40, 'Ao câu mãi thì cạn chứ. Cạnh cầu ao có cái biển gỗ nhỏ, chạm vào mà mua cá giống thả xuống, chờ nó lớn rồi mới có mà câu. Mồi thì bắt sâu trong vườn là có.', 'fish', () => [730, 970]],
  ['Nhận nuôi một bé thú cưng', s => s.pets.length > 0, 30, 'Nhà nông phải có con chó con mèo cho vui. Bé đầu tiên bác tặng, kèm ít hạt để cho ăn.', 'pet', '#b4'],
  ['Cho thú cưng ăn', s => s.st.petfeed >= 1, 30, 'Bé còn nhỏ, ăn đủ 4 bữa mới lớn và biết giúp việc. Chạm vào bé để cho ăn. Đừng bỏ đói nó, tội lắm.', 'petfeed', () => petX ? [petX.x, petX.y - 70] : [P.x, P.y - 130]],
  ['Cấy một thửa lúa', s => s.st.rice >= 1, 40, 'Vườn là để trồng rau, còn lúa phải cấy ngoài đồng, phía dưới con đường. Lên cấp 2 làng cấp cho cháu một thửa. Cày, cấy, bón phân, phun thuốc rồi mới tới gặt.', 'rice', () => [riceX(0), 1500]],
  ['Gặt vụ lúa đầu', s => s.st.riceH >= 1, 60, 'Nhớ bón phân và phun thuốc đúng lúc thì được nhiều lúa. Gặt tay lâu và mệt, có tiền thì thuê máy gặt chạy một loáng là xong.', 'riceh', () => [riceX(0), 1500]],
  ['Mua một con gà con', s => s.ani.length > 0, 50, 'Có lúa rồi thì nuôi gà được. Qua chuồng gà mua một con về.', 'ani', () => [1690, 430]],
  ['Cho gà ăn', s => s.st.feed >= 1, 30, 'Gà ăn lúa. Chạm vào con gà để cho ăn. Con non ăn ba bữa là lớn, lớn rồi mới đẻ trứng.', 'feed', () => S.ani[0] ? [S.ani[0].x, S.ani[0].y - 70] : [1690, 430]],
  ['Nuôi một con vật tới lớn', s => s.ani.some(adult), 60, 'Nhớ cho ăn đều. Vật nuôi đói lả thì cho hàng kém, đói nữa là mất trắng, dân làng cũng chê cười.', 'grow', () => S.ani[0] ? [S.ani[0].x, S.ani[0].y - 70] : [1690, 430]],
  ['Xây giếng cạnh vườn', s => s.up.gieng >= 1, 60, 'Chạy ra ao mãi cũng mỏi chân. Vào Xây dựng, sửa lại cái giếng cũ cạnh vườn đi cháu.', 'well', '#b3'],
  ['Góp xây đèn đường cho làng', s => s.vil >= 1, 100, 'Nông trại cháu khá rồi, cùng làng xây thêm công trình nhé. Cột đèn cần gỗ, cháu đi hết đường về phía tây, lên Đồng Cỏ mà chặt. Đủ gỗ thì vào Xây dựng, mục Làng.', 'vil', () => (raw('go') >= 6 ? '#b3' : [92, 1200])],
  ['Sang giúp hàng xóm', s => s.st.help >= 2, 60, 'Bán anh em xa mua láng giềng gần. Mở Bản đồ, mục Hàng xóm, sang tưới cây bắt sâu giúp người ta. Hái trộm thì cũng được đấy, nhưng bị bắt là xấu mặt.', 'nei', '#bmap'],
  ['Ngủ một giấc cho khoẻ', s => s.st.sleep, 40, 'Làm mãi cũng ốm đấy cháu. Vạch xanh lá cạnh tên cháu là sức. Gần hết thì về nhà ngủ, hoặc mở kho lấy đồ ăn ra ăn.', 'sleep', () => [400, 330]],
  ['Mở thêm đất vườn', s => s.plots.length > 12, 80], ['Nấu một món trong lò', s => s.st.cook >= 1, 80, 'Nông sản nấu lên bán được giá hơn nhiều. Ra lò nướng cạnh nhà thử một món xem.', 'cook', () => [690, 440]], ['Đặt 3 món trang trí', s => s.deco.length >= 3, 80], ['Dựng chuồng lớn', s => s.up.chuong >= 1, 120], ['Trồng một cây ăn quả', s => s.tree.some(t => t.k), 120], ['Lên nhà ngói', s => s.up.nha >= 2, 200, 'Lên nhà ngói thì ở được ba người làm. Thuê thêm thợ trồng trọt, chăn nuôi, bán hàng, bảo vệ, thợ xây, cháu đỡ phải làm tay từng việc.', 'house', '#b3'], ['Thuê người làm đầu tiên', s => s.men.length > 0, 200, 'Bấm nút Người làm ở thanh dưới để thuê. Nhớ trả lương đều, họ lên tay nghề thì làm nhanh hơn.', 'men', '#b5'], ['Bắt một tên trộm', s => s.st.thief >= 1, 150], ['Giao đủ 10 đơn hàng', s => s.st.order >= 10, 250], ['Đạt uy tín 75', s => s.rep >= 75, 300], ['Mở chợ phiên cho làng', s => s.vil >= 3, 400], ['Hái 12 luống đậu xanh', s => (s.ms?.dauxanh || 0) >= 12, 300], ['Bồi 4 luống lên đất thịt', () => soilCount(1) >= 4, 500], ['Hạ 20 con quái trong Rừng Cổ', s => (s.st.mobK || 0) >= 20, 500], ['Cường hoá đồ 5 lần', s => (s.st.forge || 0) >= 5, 600], ['Câu đủ 5 loài', s => Object.keys(s.alb).length >= 5, 600], ['Ra biển câu 3 con cá', s => (s.st.seaf || 0) >= 3, 900], ['Hạ Mộc Tinh', s => s.w?.boss[0] > 0, 1500],
  ['Dựng nhà hai tầng', s => s.up.nha >= 3, 1500], ['Nuôi đủ 5 loài vật', s => new Set(s.ani.map(a => a.k)).size >= 5, 1500], ['Tìm một kho báu theo chai thư', s => (s.st.trea || 0) >= 1, 2000], ['Để được một giống đời 2', s => Object.keys(s.ms || {}).some(k => gen(k) >= 2), 2000], ['Đổi 3 món ở chợ đổi đồ', s => (s.st.swap || 0) >= 3, 1500], ['Hạ Hồ Tinh', s => s.w?.boss[1] > 0, 3000], ['Xuống tầng 5 Hang Sóng Vỗ', s => (s.st.mned || 0) >= 5, 2500], ['Mở trường làng', s => s.vil >= 4, 2500], ['Bồi 12 luống lên đất tơi', () => soilCount(2) >= 12, 3000], ['Có đủ 36 luống vườn', s => s.plots.length >= 36, 3000],
  ['Trồng một cây ăn quả quý', s => s.tree.some(t => ['cam', 'vai', 'mit', 'saurieng'].includes(t.k)), 3000], ['Hạ Ngư Tinh', s => s.w?.boss[2] > 0, 5000], ['Sắm máy cày', s => s.own.includes('xe:maycay'), 4000], ['Thân thiết với một nhà hàng xóm', s => Object.values(s.nei).some(n => n.love >= 55), 4000], ['Tổ chức đêm hội làng', s => s.vil >= 5, 6000], ['Rèn vũ khí bậc 3', s => (s.w?.wp.t || 0) >= 2, 6000], ['Hạ Chằn Tinh', s => s.w?.boss[3] > 0, 10000],
  ['Nuôi đủ 8 loài vật', s => new Set(s.ani.map(a => a.k)).size >= 8, 10000], ['Lên cấp 20', s => s.lv >= 20, 10000], ['Bồi được một luống phù sa', () => soilCount(4) >= 1, 12000], ['Để được một giống đời 4', s => Object.keys(s.ms || {}).some(k => gen(k) >= 4), 12000], ['Xây Miếu Thần Rừng', s => s.w?.b.mieu > 0, 12000], ['Hạ Đại Bàng', s => s.w?.boss[4] > 0, 25000], ['Lên cấp 30', s => s.lv >= 30, 50000]
];
/* Mạch truyện: mỗi chương bắt đầu ở một việc, có lời kể riêng. Làng xong chương nào thì mở thêm chỗ cho người làm (SLOTQ) */
const CHAP = [['Trồng 4 luống rau muống', 'Mảnh vườn cũ'], ['Cấy một thửa lúa', 'Bén đất'], ['Mở thêm đất vườn', 'An cư'],
  ['Mở chợ phiên cho làng', 'Gọi người về', 'Ngày trước làng mình đông vui lắm. Rồi cổng rừng sau vườn tự dưng mở, yêu tinh mò xuống, người ta bỏ đi dần. Có chợ thì người mới về, mà muốn yên thì phải có ai dám bước qua cái cổng đó.'],
  ['Dựng nhà hai tầng', 'Tiếng động trong rừng', 'Mộc Tinh ngã rồi, mấy nhà đã dọn về lại. Nhưng đêm qua bác vẫn nghe tiếng cười trên đồi. Cháu dựng nhà cho vững, rồi mình tính tiếp.'],
  ['Trồng một cây ăn quả quý', 'Mùa hội', 'Trường có trống, chợ có người. Lâu lắm rồi bác mới dám nghĩ tới chuyện mở hội. Chỉ sợ dưới đầm với trong hang chưa chịu yên.'],
  ['Nuôi đủ 8 loài vật', 'Chúa tể đỉnh gió', 'Còn một con nữa thôi, con đã mở cái cổng ngày ấy. Nó ở trên đỉnh, nhìn xuống làng mình từng đêm. Chuẩn bị cho kỹ rồi hẵng lên.']];
const qIdx = t => QUEST.findIndex(q => q[0] === t), chapI = (n = S.q) => CHAP.reduce((r, c, i) => qIdx(c[0]) <= n ? i : r, 0);
const SLOTQ = ['Lên nhà ngói', 'Mở chợ phiên cho làng', 'Hạ Mộc Tinh', 'Có đủ 36 luống vườn', 'Hạ Chằn Tinh', 'Hạ Đại Bàng'], slotN = () => SLOTQ.filter(t => S.q > qIdx(t)).length;
const qRb = n => n > 29 ? 5 : n > 19 ? 2 : 0;
const VILH = s => `Muốn làng to thì phải đi từng bước, trước mắt làng đang cần ${(VIL[s.vil]?.[0] || 'nghỉ ngơi').toLowerCase()}. Tìm cái búa, rồi hỏi chuyện của cả làng. Gỗ, đá, cát thì lên Đồng Cỏ mà kiếm, gạch với xi măng ngoài tiệm có bán.`;
const QHINT = {
  'Mở thêm đất vườn': ['Mảnh đất sát vườn cháu có ai cắm cái biển gỗ, chắc là muốn bán.', s => [s.plots.length, 13]],
  'Đặt 3 món trang trí': ['Nhà cửa trống trơn thế kia, khách tới cũng buồn. Cửa hàng dạo này nhiều đồ xinh lắm.', s => [s.deco.length, 3]],
  'Dựng chuồng lớn': ['Con vật to thì không chui vừa cái chuồng gà đâu. Chuyện dựng xây cứ tìm cái búa.'],
  'Trồng một cây ăn quả': ['Phía dưới chuồng có mấy hố đất đào sẵn mà chẳng ai trồng gì, phí thật.'],
  'Bắt một tên trộm': ['Đêm xuống hay có bóng người lảng vảng quanh vườn. Hôm nào thức khuya mà rình.'],
  'Giao đủ 10 đơn hàng': ['Bảng tin lúc nào cũng có giấy mới, chỉ sợ cháu lười đọc.', s => [s.st.order, 10]],
  'Đạt uy tín 75': ['Hàng ngon, giao đúng hẹn, giúp người làng, thì tự khắc người ta quý.', s => [Math.floor(s.rep), 75]],
  'Câu đủ 5 loài': ['Dưới ao còn nhiều con cháu chưa gặp đâu. Nghe nói mèo thính mùi cá quý lắm.', s => [Object.keys(s.alb).length, 5]],
  'Dựng nhà hai tầng': ['Nhà ngói rồi, giờ nhìn lên cao thêm chút nữa xem. Cái búa vẫn ở chỗ cũ.'],
  'Trồng một cây ăn quả quý': ['Cam, vải, mít, sầu riêng. Giống quý lớn chậm, nhưng ăn được cả đời.'],
  'Nuôi đủ 5 loài vật': ['Chuồng đông mà toàn một giống thì buồn. Kiếm thêm bạn cho chúng nó đi.', s => [new Set(s.ani.map(a => a.k)).size, 5]],
  'Có đủ 36 luống vườn': ['Cái biển gỗ cạnh vườn vẫn còn đó.', s => [s.plots.length, 36]],
  'Lên cấp 20': ['Cứ thong thả, làm gì cũng ra kinh nghiệm cả.', s => [s.lv, 20]],
  'Nuôi đủ 8 loài vật': ['Có giống phải mua, có giống chỉ dịp lễ mới gặp.', s => [new Set(s.ani.map(a => a.k)).size, 8]],
  'Đổi 3 món ở chợ đổi đồ': ['Ngoài phố có chỗ chẳng ai dùng tiền, đồ lấy đồ.', s => [s.st.swap || 0, 3]],
  'Hạ 20 con quái trong Rừng Cổ': ['Sau vườn có cái cổng cũ. Mang theo đồ ăn rồi hẵng bước qua.', s => [s.st.mobK || 0, 20]],
  'Cường hoá đồ 5 lần': ['Gỗ với quặng nhặt trong rừng đừng bán vội. Chỗ cổng rừng có lò rèn đấy.', s => [s.st.forge || 0, 5]],
  'Hạ Mộc Tinh': ['Tre trong rừng dạo này biết đi. Đi hết rừng tre khắc gặp kẻ đứng sau.'],
  'Hạ Hồ Tinh': ['Qua khỏi rừng tre là đồi. Con cáo già trên đó khôn lắm, đừng đứng yên một chỗ.'],
  'Hạ Ngư Tinh': ['Đầm sâu quanh năm sủi bọt. Nó không thích ai lảng vảng gần mặt nước.'],
  'Ra biển câu 3 con cá': ['Đường làng chạy tới phố, mà phố cũng chưa phải là hết đường. Có mùi muối trong gió đấy.', s => [s.st.seaf || 0, 3]],
  'Tìm một kho báu theo chai thư': ['Sóng hay đưa vào mấy cái chai có giấy bên trong. Cứ câu, cứ nhặt vỏ sò, rồi đọc cho kỹ.'],
  'Xuống tầng 5 Hang Sóng Vỗ': ['Vách đá ngoài biển có cái miệng hang. Con số khắc trên đá không phải để trang trí đâu.', s => [s.st.mned || 0, 5]],
  'Thân thiết với một nhà hàng xóm': ['Của cho không bằng cách cho. Mỗi nhà thích một thứ, để ý là biết.', s => [Math.max(0, ...Object.values(s.nei).map(n => n.love)), 55]],
  'Hái 12 luống đậu xanh': ['Đất làng mình trồng mãi một thứ nên bạc cả màu. Ông bà ngày xưa cứ xen vào một vụ đậu.', s => [s.ms?.dauxanh || 0, 12]],
  'Bồi 4 luống lên đất thịt': ['Đất nó nhớ đấy cháu. Cứ mỗi vụ một thứ khác thì nó dày lên. Muốn xem luống nào ra sao thì mở khay hạt giống.', () => [soilCount(1), 4]],
  'Để được một giống đời 2': ['Mùa nào hái xong cũng chừa lại ít hạt đẹp nhất. Chịu khó một thứ cho tới nơi, hạt nó khác hẳn.', s => [Math.max(0, ...Object.values(s.ms || {})), GEN[1]]],
  'Bồi 12 luống lên đất tơi': ['Một luống tốt thì dễ. Cả vườn tốt mới ra dáng nông dân.', () => [soilCount(2), 12]],
  'Sắm máy cày': ['Ba mươi mấy luống mà cúi mãi thì gãy lưng. Bác thấy trên phố người ta ngồi mà gặt.'],
  'Bồi được một luống phù sa': ['Đất sẫm như bã cà phê, bốc lên tơi ra trong tay. Cả đời bác mới thấy hai lần.', () => [Math.floor(Math.max(0, ...S.plots.map((_, i) => so(i).x))), SOILX[3]]],
  'Để được một giống đời 4': ['Giống gia truyền thì không ai bán đâu, chỉ có người trồng ra nó thôi.', s => [Math.max(0, ...Object.values(s.ms || {})), GEN[3]]],
  'Mở trường làng': [VILH, s => [s.vil, 4]],
  'Rèn vũ khí bậc 3': ['Rèn đủ tay thì món đồ cũ hoá món đồ mới. Tinh hoa của lũ yêu tinh cũng có lúc dùng tới.'],
  'Xây Miếu Thần Rừng': ['Rừng cho mình nhiều thứ rồi. Gỗ lim, ngọc, tinh hoa, dựng lại cho thần rừng một chỗ đi cháu.'],
  'Lên cấp 30': ['Chỉ còn thời gian thôi. Bác tin cháu.', s => [s.lv, 30]],
  'Hạ Chằn Tinh': ['Hang đá có tiếng thở. Ngày xưa Thạch Sanh cũng vào đúng chỗ đó.'],
  'Hạ Đại Bàng': ['Lên chỗ cao nhất, gió to nhất, rồi nhìn lên trời.'],
  'Mở chợ phiên cho làng': [VILH, s => [s.vil, 3]],
  'Tổ chức đêm hội làng': [VILH, s => [s.vil, 5]],
};
function checkQuest() { const q = QUEST[S.q]; if (q && q[1](S)) { const n = S.q++, rb = qRb(n), ch = CHAP[chapI()], op = SLOTQ.includes(q[0]); if (rb) rbAdd(rb); if (op) after(1, () => UI.toast('Mở thêm chỗ cho một người làm', 'tim')); if (ch[2] && qIdx(ch[0]) === S.q) { news.push([`Chương ${chapI() + 1}: ${ch[1]}`, `<div class="card two">${headSpr(NPC[4])}<p>${ch[2]}</p></div>`, 'Cháu nhớ rồi']); after(1.6, showNews); } UI.toast(`Xong việc: ${q[0]}`, 'coin', q[2]); xp(0); for (const k in GATES) if (qIdx(GATES[k]) === S.q) { after(2, () => UI.toast(`Mở ${GATEN[k]}`, 'viec')); buildGrid(); } coin(q[2]); SND.quest(); UI.quest(); save(); after(.9, talk); after(1.2, checkQuest); } }
function talk() { if (guest) return; const q = QUEST[S.q]; if (!q?.[3] || S.told === S.q || !S.name) return; if (UI.isOpen()) return after(1, talk); const n = S.told = S.q; UI.talk(q[3]); setTimeout(() => S.told === n && ($('#talk').style.display = ''), 16000); }
function target() { if (thief && !thief.run && !guest && !fish) return [thief.x, thief.y - 130]; const q = QUEST[S.q]; if (!q?.[5] || !S.name || fish || edit || guest) return null; return typeof q[5] === 'function' ? q[5]() : q[5]; }

/* Câu cá: [tên, tỉ lệ, độ khó, cm nhỏ, cm lớn, giá] */
const FISHES = { caro: [34, .55, 10, 22], tom: [18, .5, 8, 20], cua: [12, .6, 6, 14], tre: [14, .85, 25, 60], cachep: [12, .95, 30, 75], loc: [7, 1.2, 35, 90], cakoi: [3, 1.35, 30, 70] };
function castFish() { const cat = petK() === 'meo' && grown(S.pets[S.pet]), L = (fish.sea ? Object.entries(FISHES) : pondUp().map(p => [p.k, [1, FISHES[p.k][1]]])).filter(([, d]) => !!d[4] === !!fish.sea && (!d[5] || d[5] === (nightK() > .4 ? 1 : 2))).map(([k, d]) => [k, d[0] * (cat && d[1] > .8 ? 1.8 : 1)]); let r = Math.random() * L.reduce((s, a) => s + a[1], 0); for (const [k, w] of L) if ((r -= w) < 0) return k; return 'caro'; }
function fishTick(dt) {
  if (fish.s === 'wait' && !fish.sea && !pondUp().length) { fish = null; UI.tip(''); UI.toast('Ao hết cá lớn rồi. Thả thêm cá giống nhé', 'caro'); } else if (fish.s === 'wait' && T > fish.t) { fish.s = 'bite'; fish.t = T + 1; SND.plop(); } else if (fish.s === 'wait' && T > fish.nb && fish.t - T > 1.2) { fish.n0 = T + .7; fish.nb = T + rnd(2, 4.5); } else if (fish.s === 'bite' && T > fish.t) { fishWait(1); say('Cá rỉa mất mồi rồi'); }
  else if (fish.s === 'fight') { const F = fish, D = FISHES[F.k][1]; F.v += (F.hold ? 2.5 : -2.1) * dt; F.v *= 1 - dt * 1.2; F.z += F.v * dt; if (F.z < 0) { F.z = 0; F.v = Math.abs(F.v) * .3; } if (F.z > 1 - F.w) { F.z = 1 - F.w; F.v = -Math.abs(F.v) * .3; } if (T > F.ft) { F.ft = T + rnd(.45, 1.35) / D; F.g = rnd(.06, .94); F.b = Math.random() < .1 + D * .1 ? 1.7 : 1; } F.y1 += clamp(F.g - F.y1, -1, 1) * dt * (1.1 + D) * F.b; const inn = F.y1 > F.z && F.y1 < F.z + F.w; F.p += (inn ? .21 : -fishLoss(D)) * dt; if (F.p >= 1) land(); else if (F.p <= 0) { say(D > 1 ? 'Cá giật đứt cước!' : 'Sẩy mất rồi!'); fishWait(); } }
}
function land() { const k = fish.k, d = FISHES[k], cm = Math.round(lerp(d[2], d[3], Math.random() ** 1.6)), old = S.alb[k] || 0, big = cm > d[2] + (d[3] - d[2]) * .7; give(k + (big ? '_h' : '')); burst(k, P.x - 20, P.y - 60); xp(Math.round(4 + d[1] * 6)); S.st.fish++; if (fish.sea) { S.st.seaf = (S.st.seaf || 0) + 1; if (Math.random() < .09) giveTM(); } if (cm > old) { S.alb[k] = cm; say(old ? `Kỷ lục mới: ${NAME[k].toLowerCase()} ${cm} cm!` : `Lần đầu câu được ${NAME[k].toLowerCase()}, ${cm} cm!`, P.x, P.y - 140, '#ffe9a0'); SND.quest(); } else say(`${NAME[k]} ${cm} cm`, P.x, P.y - 140, '#ffe9a0'); SND.pop(); P.act = .5; if (!fish.sea) { const i = S.pond.findIndex(p => p.k === k && now() - p.t >= FRY[k][2]); if (i >= 0) S.pond.splice(i, 1); } fishWait(); save(); checkQuest(); }
const FTIP = 'Phao nhấp nhô thì kệ, chìm hẳn mới giật';
function fishWait(lose) { if (lose) give('moi', -1); if (!raw('moi')) { fish = null; UI.tip(''); return UI.toast('Hết mồi rồi. Bắt sâu trong vườn, hoặc mua ở ao cá', 'moi'); } fish = { ...fish, s: 'wait', t: T + rnd(4, 9), nb: T + rnd(1.5, 4) }; UI.tip(FTIP); }
function fishDown() { if (fish.s === 'bite') { const k = castFish(); give('moi', -1); fish = { ...fish, s: 'fight', k, p: .34, z: .3, v: 0, w: fishW(FISHES[k][1]), y1: .45, g: .5, ft: 0, b: 1, hold: true }; UI.tip('Giữ để nâng, thả để hạ. Ôm lấy con cá'); SND.ui(); } else if (fish.s === 'fight') fish.hold = true; else { say('Sớm quá, cá chạy mất'); fish = null; UI.tip(''); } }
