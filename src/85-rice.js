/* ───── Đồng lúa: cày, cấy, bón phân, phun thuốc, gặt tay hoặc thuê máy ───── */
// Thửa ruộng r: s 0 đất trống, 1 đã cày, 2 có lúa (t: lúc cấy, f: đã bón, m: đã phun)
const RT = 2700, RICE = [[0, 2], [350, 4], [800, 6], [1500, 8], [3000, 10], [5000, 12]], riceX = q => q * 384 - 30 + 184, riceK = r => r.s < 2 ? 0 : (now() - r.t) / (RT * r.sf), ricePh = r => { if (r.s < 2) return r.s; const k = riceK(r); return k >= 1 ? 5 : k > .62 ? 4 : k > .28 ? 3 : 2; };
const canF = r => r.s === 2 && !r.f && riceK(r) > .1 && riceK(r) < .8, canM = r => r.s === 2 && !r.m && riceK(r) > .4 && riceK(r) < 1;
let rigs = []; // máy đang chạy trên ruộng
function riceDo(q, a, hired) {
  const r = S.rice[q]; if (!r) return; const X = riceX(q), Y = 1520;
  if (a === 'cay' && r.s === 0) { r.s = 1; SND.plant(); puff(X, Y, '#8a5a3c', 14, 120); }
  else if (a === 'gieo' && r.s === 1) { if (S.coin < 20) return; S.coin -= 20; Object.assign(r, { s: 2, t: now(), sf: [1, .85, .85, 1.3][seasonI()] * (S.st.riceH ? 1 : .1), f: 0, m: 0 }); S.st.rice++; SND.water(); UI.hud(); }
  else if (a === 'phan' && canF(r)) { if (!raw('phan')) return; give('phan', -1); r.f = 1; SND.plant(); puff(X, Y, '#d8b04a', 14, 120); }
  else if (a === 'thuoc' && canM(r)) { if (S.coin < 15) return; S.coin -= 15; r.m = 1; SND.water(); puff(X, Y - 20, '#d6f3fb', 20, 130); UI.hud(); }
  else if (a === 'gat' && ricePh(r) === 5) { const c0 = r.f + r.m, n = 14 + c0 * 7 + (perk('vit') ? 4 : 0) + (Math.random() < rankI() * .15 ? 4 : 0), t = c0 === 2 ? (Math.random() < .35 + S.rep / 400 ? '_h' : '') : c0 ? '' : '_l'; give('lua' + t, n); burst('lua' + t, X, Y, 6); say(`${n} bó ${nm('lua' + t).toLowerCase()}`, X, Y - 90, '#ffe9a0'); xp(24 + c0 * 12); Object.assign(r, { s: 0 }); S.st.riceH++; SND.pop(); }
  save(); if (!hired) { checkQuest(); if (panel === 'rice') UI.rice(q); }
}
function riceWork(q, a, sec, en, t) { if (P.act > 0) return; UI.close(); P.act = sec; P.dir = 0; tire(en); if (S.fnt) return; say(t); const n = Math.floor(sec / .45); for (let i = 1; i < n; i++) after(i * .45, () => { SND.plant(); puff(P.x + rnd(-60, 60), 1450 + rnd(0, 60), a === 'gat' ? '#ffd45a' : '#8a5a3c', 4, 70); }); after(sec, () => { riceDo(q, a); UI.rice(q); }); }
const buffalo = () => S.ani.some(a => (a.k === 'trau' || a.k === 'bo') && adult(a));
function rig(q, a, cost, tr) { if (rigs.some(m => m.q === q) || !pay(cost)) return; UI.close(); rigs.push({ q, a, tr, t: T }); tr ? SND.cry('bo') : SND.engine(); UI.toast(tr ? 'Đang kéo cày ngoài ruộng' : a === 'gat' ? 'Máy gặt đang chạy' : 'Máy cày đang chạy', 'lua'); }
function riceTick() { for (const m of [...rigs]) { if (T - m.t > 5) { rigs.splice(rigs.indexOf(m), 1); riceDo(m.q, m.a); } else { m.x = lerp(-150, 150, (T - m.t) / 5); if (Math.random() < .2) puff(riceX(m.q) + m.x - 30, 1510 + rnd(-40, 40), m.a === 'gat' ? '#ffd45a' : '#8a5a3c', 2, 60); } } }
const riceAt = (x, y) => x < 2262 && y > 1436 && y < 1640 ? clamp(Math.floor((x + 30) / 384), 0, 5) : -1;
const paddy = ph => spr('rice' + ph, 372, 194, 186, 97, () => { // từng giai đoạn của thửa ruộng
  f(rr(-184, -95, 368, 190, 20), ['#a9764a', '#7a5a48', '#6fbcd8', '#6fbcd8', '#8a7a4a', '#b98f4a'][ph], { d: 0, l: '#8f6a40', w: 7 });
  if (ph < 2) { for (let r = 0; r < 7; r++) { st(ln([-166, -72 + r * 25], [166, -72 + r * 25]), ph ? '#5c4034' : '#8a5a38', ph ? 6 : 3); if (ph) st(ln([-166, -78 + r * 25], [166, -78 + r * 25]), '#5fa8c4', 3); else for (let k = 0; k < 11; k++) st(ln([-158 + k * 31 + r % 2 * 12, -72 + r * 25], [-158 + k * 31 + r % 2 * 12, -80 + r * 25]), '#d8b04a', 2.4); } return; }
  for (let r = 0; r < 7; r++) for (let k = 0; k < 13; k++) { const u = -164 + k * 26 + r % 2 * 10, v = -66 + r * 25, h = [0, 0, 9, 16, 23, 22][ph], A = ph === 5 ? '#d8a83a' : ph === 4 ? '#7fbf4a' : '#5dad45', C0 = ph === 5 ? '#ffd45a' : '#8fdc62'; st(ln([u - 5, v - h * .8], [u - 1, v]), A, 3); st(ln([u + 5, v - h * .8], [u + 1, v]), A, 3); st(ln([u, v - h], [u, v]), C0, 3); if (ph > 3) { fl(el(u - 6, v - h * .8 + 2, 3, 5, .5), ph === 5 ? '#ffd45a' : '#cfe07a'); fl(el(u + 6, v - h * .8 + 2, 3, 5, -.5), ph === 5 ? '#f2b93a' : '#cfe07a'); } }
});
BLD.may = () => { f(rr(-62, -62, 92, 44, 6), '#e5674c', { d: 6, h: 3 }); f(rr(-50, -92, 46, 34, 4), '#9fdcf2', { d: 0 }); f(rr(-54, -98, 54, 9, 3), '#b94a30', { d: 0 }); f(rr(4, -84, 9, 24, 2), '#5c5048', { d: 0 }); f(sm([28, -44], [66, -32], [66, -8], [28, -16]), '#ffc93a', { d: 4 }); for (const x of [38, 50, 62]) st(ln([x, -34], [x, -10]), '#8a5a34', 2.4); for (const [x, r] of [[-42, 20], [14, 16]]) { f(el(x, -r + 2, r), '#3a3036', { d: 4 }); f(el(x, -r + 2, r * .45), '#ffd95a', { d: 0 }); } };
Object.assign(UI, {
  rice(q) {
    const r = S.rice[q], n = S.rice.length; if (!r) { const [c0, lv] = RICE[n]; return UI.show('rice', 'Đồng lúa', `<div class="card"><img class="dec" src="${img(paddy(5), 'pd5')}" alt=""><div><h3>Nhận thửa số ${n + 1}</h3><p>Lúa trồng cả thửa lớn, làm từng bước, một vụ được nhiều bó.</p></div><div class="act">${c0 ? xu(c0) : '<b>Làng cấp</b>'}<button class="go" data-a="ricebuy" ${S.lv < lv ? 'disabled' : ''}>${S.lv < lv ? 'Cấp ' + lv : 'Nhận'}</button></div></div>`); }
    const k = riceK(r), ph = ricePh(r), busy = rigs.some(m => m.q === q), row = (t, d, st0, btn = '') => `<div class="step ${st0}"><b>${st0 === 'ok' ? 'Xong' : st0 === 'no' ? 'Lỡ' : ''}</b><div><h3>${t}</h3><p>${d}</p></div><div class="act">${btn}</div></div>`, B = (a, t, dis) => `<button class="go" data-a="ricego" data-i="${q}" data-k="${a}" ${dis || busy ? 'disabled' : ''}>${t}</button>`;
    UI.show('rice', `Thửa ruộng ${q + 1}`, [
      row('1. Cày đất', 'Lật đất, dẫn nước vào ruộng', ph > 0 ? 'ok' : 'now', ph ? '' : B('cay', 'Cày tay') + (buffalo() ? B('trau', 'Trâu bò cày, miễn phí') : '') + B('mcay', 'Thuê máy cày, 25 xu')),
      row('2. Cấy lúa', `Mạ non 20 xu. ${[1, 2].includes(seasonI()) ? 'Đang đúng vụ' : 'Trái vụ, lúa chậm hơn'}`, ph > 1 ? 'ok' : ph === 1 ? 'now' : '', ph === 1 ? B('gieo', 'Cấy') : ''),
      row('3. Bón phân', `Có ${raw('phan')} bao phân. Bón thì thêm 6 bó`, r.s === 2 ? r.f ? 'ok' : k > .8 ? 'no' : 'now' : '', r.s === 2 && !r.f && k < .8 ? B('phan', canF(r) ? 'Bón' : 'Chờ lúa bén rễ', !canF(r) || !raw('phan')) : ''),
      row('4. Phun thuốc trừ sâu', 'Phun lúc lúa đẻ nhánh. Thêm 6 bó', r.s === 2 ? r.m ? 'ok' : k > 1 ? 'no' : k > .4 ? 'now' : '' : '', canM(r) ? B('thuoc', 'Phun, 15 xu') : ''),
      row('5. Gặt lúa', ph === 5 ? 'Lúa chín vàng rồi!' : r.s === 2 ? `Còn ${mmss((1 - k) * RT * r.sf)} nữa chín` : 'Gặt tay lâu và mệt, máy gặt thì nhanh', ph === 5 ? 'now' : '', ph === 5 ? B('gat', 'Gặt tay') + B('mgat', 'Thuê máy gặt, 40 xu') : '')].join('') + (busy ? '<p class="cen">Máy đang làm việc...</p>' : ''));
  }
});
Object.assign(ACT, {
  ricebuy: () => { const n = S.rice.length; if (!RICE[n] || S.lv < RICE[n][1] || !pay(RICE[n][0])) return; S.rice.push({ s: 0 }); SND.up(); UI.rice(n); save(); },
  ricego: d => { const q = +d.i; if (d.k === 'trau') rig(q, 'cay', 0, 1); else if (d.k === 'mcay') rig(q, 'cay', 25); else if (d.k === 'mgat') rig(q, 'gat', 40); else if (d.k === 'cay') riceWork(q, 'cay', 3, 5, 'Đang cày...'); else if (d.k === 'gieo') { if (S.coin < 20) return pay(20); riceWork(q, 'gieo', 2.4, 3, 'Đang cấy...'); } else if (d.k === 'gat') riceWork(q, 'gat', 7, 10, 'Đang gặt...'); else { if (d.k === 'thuoc' && S.coin < 15) return pay(15); riceDo(q, d.k); } }
});
