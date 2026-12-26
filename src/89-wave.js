/* ───── Lễ hội: boss theo đợt, mưa quà mỗi tối, góp hội làng ───── */
const EBT = 900, EBX = 1310, EBY = 1085; // boss quay lại sau 15 phút kể từ lúc bị hạ
const ms2 = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, ebUp = () => !!(S.lv > 2 && EVB[S.eb?.k] && now() >= S.eb.at), ebWait = () => Math.max(0, S.eb.at - now());
/* Boss kế tiếp: có lễ thì xen kẽ boss lễ với boss Rừng Cổ, ngoài lễ thì chỉ boss rừng; cấp cao gặp thêm loài mới */
function ebNext(at) { const n = S.ebn = (S.ebn || 0) + 1, k = EK(), L = [0, 1, 2, 3, 4].filter(i => S.lv >= 3 + i * 3); S.eb = { k: EVB[k] && n % 2 ? k : 'b' + L[(EVB[k] ? n >> 1 : n) % L.length], at, hp: 1 }; }
let ebT = 0, gifts = [], giftT = 0;
function ebTick() {
  if (T < ebT) return; ebT = T + 1; rbHello(); feedHello(); menHello(); const k = EK();
  if (S.lv > 2) { if (!S.eb || !wildB(S.eb.k) && S.eb.k !== k) ebNext(now()); if (ebUp() && !S.eb.said && !UI.isOpen() && !document.body.classList.contains('intro')) { S.eb.said = 1; SND.roar(); UI.toast(`${EVB[S.eb.k][1]} ${wildB(S.eb.k) ? 'từ Rừng Cổ mò ra' : 'vừa xuất hiện'} giữa làng! Khách sợ không dám mua, giá bán giảm`, 'vay'); UI.evBtn(); save(); } }
  if (!k || !S.ev) { gifts = []; return; }
  if (panel === 'event' && UI.et === 'nv' && S.eb) { const e = $('#ebs'); if (e) ebUp() !== (e.dataset.u === '1') ? UI.event() : ebUp() || (e.textContent = `Sau ${ms2(ebWait())}`); }
  // mưa quà: chập tối mỗi ngày trong game, tối đa 8 đợt một ngày thật
  const d = Math.floor((now() + S.sk) / DAY), h = tod(); if (h > .64 && h < .8 && S.gd !== d && (S.ev.r || 0) < 8 && S.lv > 1 && !guest && !UI.isOpen()) { S.gd = d; S.ev.r = (S.ev.r || 0) + 1; giftT = T + 40; SND.quest(); UI.toast('Mưa quà! Chạy tới hứng mau, còn 40 giây', EVS[k].tok); save(); }
}
function giftTick(dt) {
  if (giftT > T && tod() < .6) { giftT = 0; gifts = []; } // ngủ tới sáng là hết mưa quà
  if (T < giftT && !guest) { if (Math.random() < dt * 2.4) { const x = clamp(P.x + rnd(-250, 250), 70, P.x > FW ? MW - 70 : FW - 40), y = clamp(P.y + rnd(-170, 170), 400, x > TW ? shoreY(x) - 20 : 1390), r = Math.random(); gifts.push({ x, y, h: 420, k: r < .34 ? EV()?.tok : r < .72 ? 'coin' : r < .9 ? 'hat' : 'phan' }); } }
  for (const g of gifts) { if (g.h > 0) g.h = Math.max(0, g.h - 260 * dt); else g.t = (g.t || 0) + dt; if (g.h < 70 && Math.hypot(g.x - P.x, (g.y - P.y) * 1.2) < 46 && g.k) { g.t = 9; if (g.k === 'coin') coin(2 + S.lv * 2, g.x, g.y - 60); else { give(g.k); burst(g.k, g.x, g.y - 20); say(`+1 ${NAME[g.k].toLowerCase()}`, g.x, g.y - 80, '#ffe9a0'); } SND.pop(); } }
  if (gifts.length) gifts = gifts.filter(g => (g.t || 0) < 2); for (const b of [...boxes]) if (Math.hypot(b.x - P.x, b.y - P.y) < 36) evPick(b); // đi ngang là nhặt
}
function ebDraw(add) {
  for (const g of gifts) add(g.y, () => { shadow(g.x, g.y, 8 + 8 * (1 - g.h / 420)); const y = g.y - 12 - g.h; if (g.h > 0) put(spr('du', 60, 56, 30, 54, () => { for (const x of [-24, -8, 8, 24]) st(ln([x, -26], [0, -2]), LN, 1.6); f(sm([-26, -26], [-22, -42], [0, -52], [22, -42], [26, -26], [13, -30], [0, -26], [-13, -30]), '#e8433a', { d: 3 }); fl(sm([-7, -29], [-6, -46], [0, -50], [6, -46], [7, -29], [0, -26]), '#fff6e2'); }), g.x, y - 20); put(miniSpr(g.k), g.x, y, { a: g.k ? 1 : 0 }); }); if (giftT > T) label(`Mưa quà, còn ${Math.ceil(giftT - T)} giây`, P.x, P.y - 124, '#ffe066');
  if (!ebUp()) return; const Q = EVB[S.eb.k], fr = Math.floor(T * 2) % 2; add(EBY, () => { shadow(EBX, EBY, 46); put(spr('EB' + Q[0] + fr, 190, 172, 95, 157, () => at(0, 0, .64, 0, () => BOSSA[Q[0]](fr))), EBX, EBY); label(Q[1], EBX, EBY - 172, '#ffd0c4'); });
  for (let i = 0; i < 3; i++) { const x = EBX + [-120, 118, -60][i], y = EBY + [10, 26, 62][i], p = NPC[i + 1]; add(y, () => { shadow(x, y, 14); put(manSpr(dress(p), (T * 5 + i | 0) % 2, 0), x, y - Math.abs(Math.sin(T * 5 + i * 2)) * 6, { f: x > EBX }); }); }
}
const ebHit = (x, y) => ebUp() && !guest && Math.abs(x - EBX) < 74 && y > EBY - 160 && y < EBY + 12;
/* Dân làng đánh cùng boss lễ: phá đỡ một phần, không giành mạng */
function allyTick(dt) { const W = wild, b = W.boss; if (!W.ev || !b || W.over) return; W.ally ||= [1, 2, 3].map(i => ({ p: NPC[i], x: AW / 2 + (i - 2) * 90, y: AH - 90, t: T + i * .5, a: i * 2.1 })); for (const m of W.ally) { const X = b.x + Math.cos(m.a) * 120, Y = b.y + Math.sin(m.a) * 78 + 14, d = Math.hypot(X - m.x, Y - m.y); m.mv = d > 14; if (m.mv) { m.x += (X - m.x) / d * 150 * dt; m.y += (Y - m.y) / d * 150 * dt; } m.f = b.x < m.x; if (d < 60 && T > m.t) { m.t = T + 1.3; m.sw = T + .2; if (b.hp > b.mh * .03) { b.hp -= b.mh * .003; b.hit = T + .06; UI.wildBar(); } if (Math.random() < .12) say(pick(['Cố lên!', 'Đánh vào chân nó!', 'Cẩn thận chỗ đỏ!']), m.x, m.y - 110); } } }
const allyDraw = add => { for (const m of wild.ally || []) add(m.y, () => { shadow(m.x, m.y, 14); put(manSpr(dress(m.p), m.mv ? 1 + Math.floor(T * 7) % 2 : 0, 0), m.x, m.y - (m.sw > T ? 8 : 0), { f: m.f }); }); };
function evBoss() { const k = S.eb?.k; if (!ebUp()) return UI.toast('Boss chưa quay lại', 'lich'); if (S.en < 15) return UI.toast('Mệt quá, ngủ hoặc ăn đã rồi hãy đi', 'comnam'); enterWild(evbF(), k); }
/* Góp hội: nông sản hoặc xu, năm mốc quà. Mức cần tính theo cấp lúc lễ bắt đầu góp */
const EGM = [300, 900, 2000, 4000, 7500], eg = () => { const k = EK(); const d = evDay(); if (S.eg?.k !== k || d - S.eg.d > 60) S.eg = { k, v: 0, c: 0, m: Math.max(.6, S.lv / 5) }; S.eg.d = d; return S.eg; }, egNeed = i => Math.round(EGM[i] * S.eg.m), egGift = e => [[e.tok, 15], ['phan', 15], [e.deco[1], 1], [e.tok, 40], [e.deco[0], 1, 60]];
const egItems = () => Object.keys(S.inv).filter(k => raw(k) >= 10 && (SEED[base(k)] || Object.values(FRUIT).some(f => f[7] === base(k)) || FRUIT[base(k)] || COOK[base(k)]) && tier(k) !== 'l');
function egAdd(v) { const g = eg(), e = EV(); g.v += v; SND.quest(); while (g.c < 5 && g.v >= egNeed(g.c)) { const [k, n, t] = egGift(e)[g.c]; g.c++; DECO[k] ? S.dk[k] = (S.dk[k] || 0) + n : give(k, n); if (t) { give(e.tok, t); rbAdd(5); } rep(2); UI.toast(`Hội làng đạt mốc ${g.c}, được ${n} ${(DECO[k]?.[0] || NAME[k]).toLowerCase()}`, DECO[k] ? 'tim' : k); } UI.event('gop'); save(); }
Object.assign(ACT, { evboss: evBoss, eggive: d => { if (raw(d.k) < 10) return; const v = Math.round(unitP(d.k) * 10); give(d.k, -10); egAdd(v); }, egcoin: () => { const n = Math.round(200 * eg().m); if (pay(n)) egAdd(Math.round(n * .6)); } });
/* Nút hành động: đứng gần vật gì thì hiện nút dùng vật đó */
const ACTN = { congrung: 'Vào Rừng Cổ', kho: 'Mở kho', nha: 'Vào nhà', bep: 'Nấu ăn', gieng: 'Múc nước', chuong: 'Mua vật nuôi', ga: 'Mua vật nuôi', sap: 'Mở sạp', bang: 'Xem đơn hàng', cau: 'Câu cá', bien: 'Mua cây quả', xe: 'Bán hàng', truong: 'Trường làng', coixay: 'Cối xay', leubien: 'Gặp ông Chài', hangmo: 'Xuống hang', haidang: 'Xem con nước', caubien: 'Câu cá biển' };
const herd = () => { if (P.x < PEN[0] || P.x > PEN[2] || P.y < 560 || P.y > PEN[3] + 40) return []; const L = P.x < PMID; return S.ani.filter(a => !a.rd && FOWL.includes(a.k) === L && canCare(a)); };
const herdAll = () => herd().forEach((a, i) => after(i * .09, () => { if (S.ani.includes(a) && canCare(a)) feed(a, 1); }));
let actO = null, actT = 0;
function actTick() { if (T < actT) return; actT = T + .15; let b = null, bd = 88; if (!guest && !edit && !fish && !UI.isOpen()) { if (ebUp()) { const d = Math.hypot(P.x - EBX, P.y - EBY); if (d < 130) { b = { n: `Đánh ${EVB[S.eb.k][1]}`, a: evBoss }; bd = 0; } } if (!b && hostOf() && Math.hypot(P.x - HX, P.y - HY) < 100) { b = { n: `Gặp ${hostOf()[0]}`, a: hostTalk }; bd = 0; } if (!b && S.tm) { const [tx, ty] = TREAS[S.tm.i]; if (Math.hypot(P.x - tx, P.y - ty) < 60) { b = { n: 'Đào thử', a: digTM }; bd = 0; } else if (petK() === 'cho' && Math.hypot(P.x - tx, P.y - ty) < 260 && T % 7 < .16) { SND.cry('cho'); say('Gâu! Gâu!', petX?.x, (petX?.y || P.y) - 70, '#ffe9a0'); } } const H = herd(); if (!b && H.length) { b = { n: `Chăm cả chuồng (${H.length})`, a: herdAll }; bd = 0; } for (const o of THING) if (shown(o)) { const d = Math.hypot(P.x - o.x, P.y - o.y - (o.k === 'cau' ? 0 : 46)); if (d < bd) { bd = d; b = { n: ACTN[o.k] || 'Ghé vào', a: o.a }; } } } if (b?.n === actO?.n) return; actO = b; const e = $('#act'); e.hidden = !b; if (b) e.textContent = b.n; }
Object.assign(ACT, { act: () => actO?.a() });
Object.assign(ACT, { vax: () => { const L = vaxList(), v = L.reduce((s, a) => s + vaxCost(a), 0); if (!L.length || !pay(v)) return; for (const a of L) { a.vx = S.ct + VAX; a.dz = 0; } SND.quest(); UI.toast(`Đã tiêm phòng ${L.length} con`, 'thuocthu'); UI.shop('beast'); save(); }, vaxme: () => { if (!pay(60)) return; S.vx = S.ct + VAX; S.sick = 0; SND.quest(); UI.toast('Hơi nhói tí thôi, khoẻ rồi!', 'thuocthu'); UI.shop('beast'); save(); } });
Object.assign(ACT, { tohost: () => { UI.close(); goTo(HX + 52, HY + 14); } });
Object.assign(ACT, { veh: d => vehGo(d.k) });
