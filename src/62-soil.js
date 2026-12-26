/* ───── Vòng cày dài hơi: đất nhớ cây vừa trồng, hạt để giống qua từng đời, tính năng mở theo truyện ───── */
/* Sổ đất của từng luống: m độ màu 0–100, x công bồi đất, l cây vừa trồng, f lúc bỏ trống. Để riêng vì ô trong S.plots bị thay mới mỗi vụ */
const SOILN = ['Đất bạc', 'Đất thịt', 'Đất tơi', 'Đất mỡ', 'Phù sa'], SOILX = [10, 40, 110, 260], LEGU = ['dauxanh', 'lac'];
const so = i => (S.so ||= [])[i] ||= { m: 60, x: 0, l: S.plots[i]?.c || '' }, soilR = i => SOILX.filter(x => so(i).x >= x).length, soilCount = r => S.plots.filter((_, i) => soilR(i) >= r).length;
/* Để giống: hái đủ số luống thì hạt lên một đời, khỏi phải mua đắt, mau lớn hơn, và gợi ra giống mới */
const GEN = [30, 120, 350, 900, 2000], gen = k => GEN.filter(n => (S.ms?.[k] || 0) >= n).length, seedCost = k => Math.max(1, Math.round(SEED[k][2] * (1 - .18 * gen(k))));
const NEEDG = { dau: ['cachua', 1], bapcai: ['carot', 1], bi: ['ngo', 1], ot: ['dau', 1], dua: ['bi', 1], catim: ['cachua', 2], huongduong: ['ngo', 2], lac: ['dauxanh', 2], thanhlong: ['dua', 1], mia: ['huongduong', 1], thom: ['dua', 2], nho: ['dau', 3], caphe: ['lac', 2], sen: ['raumuong', 3], hoahong: ['huongduong', 2], sam: ['lac', 3] };
const seedOpen = k => SEED[k][1] > 98 || SEED[k][1] <= S.lv && (!NEEDG[k] || S.sd?.includes(k) || gen(NEEDG[k][0]) >= NEEDG[k][1]);
const soilT = (i, k) => (so(i).m < 30 ? 1.3 : 1) * (1 - .05 * soilR(i)) * (1 - .03 * gen(k));
/* Gieo: đất bỏ trống tự hồi, để qua đêm là hồi gần đủ */
function plantAt(i, k) { const s = so(i); if (s.f) s.m = Math.min(100, s.m + Math.min(40, (now() - s.f) / 50)); s.f = 0; const p = S.plots[i] = newPlot(k); p.so = soilT(i, k); const tm = S.tam?.[k]; if (tm?.length) mkAdd(i, tm.shift()); return p; }
const soilBonus = i => (soilR(i) > 2 ? 1 : 0) - (so(i).m < 30 ? 1 : 0), soilQ = i => soilR(i) * .06 + (so(i).m > 75 ? .1 : 0);
function soilUse(i, k, ph) {
  const s = so(i), r = soilR(i), same = s.l === k, l = SEED[k][1]; s.m = clamp(s.m + (LEGU.includes(k) ? 14 : same ? -14 : -5) + (ph ? 10 : 0), 0, 100); if (!same) s.x += (l > 98 ? 2 : 1 + l / 5) * (s.m < 30 ? .5 : 1); s.l = k; s.f = now();
  if (soilR(i) > r) { const [x, y] = plotXY(i); say(`Lên ${SOILN[r + 1].toLowerCase()}!`, x, y - 120, '#ffe066'); puff(x, y, '#ffe066', 14, 110); SND.up(); }
  const g = gen(k); (S.ms ||= {})[k] = (S.ms[k] || 0) + 1;
  if (gen(k) > g && k !== 'co') { const L = Object.keys(NEEDG).filter(q => NEEDG[q][0] === k && NEEDG[q][1] === g + 1 && SEED[q][1] <= S.lv && !S.sd?.includes(q)); SND.quest(); UI.toast(L.length ? `Mở giống mới: ${L.map(q => SEED[q][0].toLowerCase()).join(', ')}` : `Để được giống ${SEED[k][0].toLowerCase()} đời ${g + 1}, hạt rẻ và mau lớn hơn`, L[0] || k); }
}
/* Mỗi chương có trần cấp: muốn lên nữa phải đi tiếp truyện. Kinh nghiệm dư được giữ tới đầy vạch */
const LVCAP = [5, 8, 11, 14, 18, 23, LMAX], capLv = () => Math.max(S.lv, LVCAP[chapI()]);
/* Tính năng mở dần: khoá nào thuộc việc nào thì hiện từ việc đó */
const GATES = { b2: 'Nhận nuôi một bé thú cưng', b4: 'Nhận nuôi một bé thú cưng', b3: 'Xây giếng cạnh vườn', b5: 'Thuê người làm đầu tiên', bmap: 'Sang giúp hàng xóm', town: 'Mở thêm đất vườn', rung: 'Mở chợ phiên cho làng', sea: 'Ra biển câu 3 con cá' }, GATEN = { b2: 'Cửa hàng', b4: 'Thú cưng', b3: 'Xây dựng', b5: 'Người làm', bmap: 'Bản đồ', town: 'đường ra Thị trấn', rung: 'Rừng Cổ', sea: 'đường ra Bãi biển' };
const openF = k => S.q >= qIdx(GATES[k]), GATEWHY = { town: 'Đường ra phố còn đang sửa, nghe bảo trưởng làng lo vụ đó', rung: 'Cổng rừng đóng im ỉm. Làng còn vắng quá, chưa ai dám mở', sea: 'Qua phố là hết đường. Hình như phía sau còn gió biển' };
/* Công trình lớn cần vật liệu, có tiền thôi chưa đủ */
const BMAT = { chuong: [, { go: 8 }, { go: 20, quang: 20 }], nha: [{ lua: 20 }, { go: 24, quang: 16, thachanh: 8 }], binh: [, { quang: 6 }], tuoi: [{ quang: 12 }, { quang: 24, thachanh: 6 }, { quang: 40, thachanh: 14, ngoc: 4 }] };
const needRow = q => `<p class="need">${Object.entries(q).map(([k, n]) => `<span class="${raw(k) >= n ? 'ok' : ''}">${ic(k)}${Math.min(raw(k), n)}/${n}</span>`).join('')}</p>`;
/* Đậu xanh: trồng để nuôi đất */
ITEM.dauxanh = () => { at(-3, 2, 1, .6, () => { f(sm([-7, -24], [5, -27], [9, 0], [5, 26], [-6, 24], [-9, 0]), '#5fae45', { d: 4, h: 3 }); for (const y of [-15, -3, 9]) f(el(0, y, 5.4), '#a9d86a', { d: 0, w: 2 }); }); for (const [x, y] of [[-17, 14], [-22, 3], [16, -13]]) f(el(x, y, 4.6), '#8fc94f', { d: 1.5, w: 2 }); };
CROP.dauxanh = s => { for (const x of [-20, 0, 20]) at(x, x ? 3 : -3, [.5, .5, .8, 1][Math.min(3, s)], 0, () => { st(ln([0, 2], [0, -24]), '#5d9c42', 3.4); for (const [y, r] of [[-8, -1], [-8, 1], [-18, -.7], [-18, .7], [-25, 0]]) leaf(0, y, 14, 7, r, r > 0 ? '#5dad45' : '#7cc653'); if (s > 2) for (const q of [-1, 1]) f(sm([q * 5, -12], [q * 9, -10], [q * 11, 4], [q * 7, 5]), '#a9d86a', { d: 1.5, w: 2 }); }); };
/* Rào chắn cuối đường khi chưa mở */
function gateDraw(add) { for (const [k, x] of [['town', FW - 26], ['sea', TW - 26]]) if (!openF(k)) add(ROAD + 40, () => put(spr('raochan', 70, 190, 35, 176, () => { for (const y of [-128, -4]) f(rr(-6, y - 34, 12, 42, 2), '#a5683c', { d: 3 }); for (const y of [-118, -78, -38]) { f(rr(-9, y - 30, 18, 38, 2), '#f2b53b', { d: 3 }); st(ln([-8, y - 4], [8, y - 24]), '#3a3440', 6); } }), x, ROAD + 40)); }
function soilHello() { if (S.sd) return; S.sd = Object.keys(SEED).filter(k => SEED[k][1] <= S.lv && S.lv > 3); if (S.lv > 3 && !window.__test) after(4, () => { news.push(['Đất bắt đầu nhớ', '<p class="cen">Từ giờ mỗi luống nhớ cây vừa trồng. Trồng mãi một thứ thì đất kiệt, đổi thứ khác thì đất tốt dần lên và giữ mãi.</p><p class="cen">Mở khay hạt giống, bấm Sổ đất để xem từng luống.</p>', 'Ra vườn xem']); showNews(); }); }
