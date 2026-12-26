/* ───── Xây dựng có thời gian: tính theo giờ thật nên thoát game vẫn xây tiếp. Có thợ xây thì nhanh gấp ba, làm hai việc một lúc ───── */
const BTIME = { gieng: [120], binh: [90, 480], chuong: [480, 1500, 3600], nha: [900, 3600], tuoi: [1200, 2700, 5400], kinh: [2700], mieu: [5400] }, BSPOT = { gieng: [812, 666], chuong: [1960, 530], nha: [400, 560], binh: [560, 700], tuoi: [860, 760], kinh: [1482, 440], mieu: [806, 520] };
const bMan = () => S.men.find(m => m.j === 'xay'), bRate = () => { const m = bMan(); return m ? 2.6 + manSkill(m) * .2 : 1; }, bMax = () => bMan() ? 2 : 1, bLeft = b => Math.max(0, b.w - (now() - b.t) * bRate()) / bRate(), bOf = k => S.bq.find(b => b.k === k);
function doBuild(k) {
  const B = BUILD[k], l = S.up[k] - (k === 'nha' ? 1 : 0); if (l >= B[2].length || S.lv < B[3][l] || bOf(k)) return;
  if (S.bq.length >= bMax()) return UI.toast(bMan() ? 'Thợ đang làm hai công trình rồi' : 'Đang xây dở một công trình. Thuê thợ xây thì làm được hai', 'xp');
  const mt = BMAT[k]?.[l]; if (mt && !canPay(mt)) return UI.toast('Còn thiếu vật liệu', Object.keys(mt)[0]); if (!pay(bk(B[2][l]))) return; if (mt) payAll(mt); const d = BTIME[k][l]; S.bq.push({ k, w: d, d, t: now() }); UI.close(); SND.plant(); UI.toast(`Bắt đầu xây ${B[0].toLowerCase()}, xong sau ${mmss(bLeft(bOf(k)))}`, 'xp'); save();
}
function bDone(b) {
  const k = b.k, p = BSPOT[k]; S.bq.splice(S.bq.indexOf(b), 1); S.up[k]++; if (k === 'binh') S.can = canMax(); SND.up(); const m = bMan(); if (m) m.xp += 10;
  for (let i = 0; i < 5; i++) after(i * .18, () => puff(p[0] + rnd(-70, 70), p[1] - rnd(0, 90), '#f3dda0', 10, 130)); rep(3); UI.toast(`${BUILD[k][0]} đã xong!`, 'coin'); buildGrid(); save(); checkQuest(); if (panel === 'build') UI.build();
}
let bT = 0; function buildTick() { if (T < bT) return; bT = T + 1; const r = bRate(), n = now(); for (const b of [...S.bq]) { b.w -= (n - b.t) * r; b.t = n; if (b.w <= 0) bDone(b); } }
function buildDraw(add) { for (const b of S.bq) { const [x, y] = BSPOT[b.k], big = b.k === 'nha' || b.k === 'chuong', w = big ? 96 : 40; add(y + 14, () => { put(spr('gg' + +big, w * 2 + 30, big ? 190 : 110, w + 15, big ? 180 : 100, () => { const h = big ? 160 : 82; for (const i of [-1, 0, 1]) f(rr(i * w - 4, -h, 8, h, 2), '#c98a50', { d: 2 }); for (const i of [.35, .75]) f(rr(-w - 8, -h * i - 4, w * 2 + 16, 8, 2), '#e0a868', { d: 2 }); st(ln([-w, -h * .75], [0, -h * .35]), '#8a5230', 4); st(ln([0, -h * .75], [w, -h * .35]), '#8a5230', 4); }), x, y + 14); label(mmss(bLeft(b)), x, y - (big ? 176 : 96), '#ffe9a0'); }); } }
