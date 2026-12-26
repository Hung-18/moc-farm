/* ───── Cung cầu: bán dồn một món thì dư hàng, giá tụt; để một lúc làng dùng hết, giá lên lại ───── */
const supCap = () => 40 + S.lv * 4, supHalf = k => clamp((SEED[k]?.[3] || 600) * .8, 420, 3600);
const sup = k => { const b = base(k), q = S.sup?.[b]; return q ? q.n * 2 ** (-(now() - q.t) / supHalf(b)) : 0; }, supAdd = (k, n) => { (S.sup ||= {})[base(k)] = { n: Math.max(0, sup(k) + n), t: now() }; };
const demAt = s => Math.max(.3, 1 / (1 + s / supCap())), demSum = (k, n) => { let v = 0; for (let i = 0, s = sup(k); i < n; i++) v += demAt(s + i); return v; };
const unitP = k => PRICE[base(k)] * TIER[tier(k)][1], sellV = (k, n) => Math.max(n ? 1 : 0, Math.round(unitP(k) * market(k) * repK() * demSum(k, n) * (BF('sell') ? 1.2 : 1) * (1 + fit('sell')))), stallV = (k, n) => Math.max(1, Math.round(unitP(k) * 1.35 * demSum(k, n) * (BF('sell') ? 1.2 : 1) * (1 + fit('sell'))));
/* Phân loại hàng: điểm lễ hội và tinh hoa boss khoá hẳn; đồ rừng, phân, hạt không lên sạp; người bán chỉ đụng nông sản và sản phẩm chuồng */
const TOK = k => Object.values(EVS).some(e => e.tok === k), LOCK = k => TOK(k) || k === 'vay', STALL = k => !LOCK(k) && k !== 'chaithu' && !['ung', 'hat', 'phan', 'moi', 'camc', 'go', 'quang', 'ngoc', 'da', 'cat', 'gach', 'ximang'].includes(k);
const keepN = k => S.ani.some(a => BEAST[a.k][3] === k) ? 20 : 5; // người bán chừa lại phần cho vật nuôi ăn
const AUTOS = k => { const b = base(k); return STALL(k) && !COOK[b] && !['lua', 'ngo', 'carot', 'co'].includes(b) && (!!SEED[b] || !!FRUIT[b] || Object.values(FRUIT).some(f => f[7] === b) || Object.values(BEAST).some(a => a[5] === b)); };
/* Hết lễ thì điểm lễ hội hết hạn, tự đổi thành xu */
function tokExpire() { for (const e of Object.values(EVS)) { const n = raw(e.tok); if (!n || EV()?.tok === e.tok) continue; delete S.inv[e.tok]; const v = n * PRICE[e.tok]; S.coin += v; news.push([`Hết hội ${e.n}`, `<p class="cen">${n} ${NAME[e.tok].toLowerCase()} còn dư đã được đổi thành ${xu(v)}.</p><p class="cen">Thú, trang phục và đồ trang trí đã đổi thì giữ mãi.</p>`, 'Hẹn mùa sau']); showNews(); UI.hud(); save(); } }
