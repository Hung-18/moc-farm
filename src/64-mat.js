/* ───── Vật liệu, linh chi và thú cưỡi ───── */
Object.assign(NAME, { go: 'Gỗ', quang: 'Quặng sắt', ngoc: 'Ngọc núi', linhchi: 'Linh chi', canhlinhchi: 'Canh linh chi' }); Object.assign(PRICE, { go: 14, quang: 18, ngoc: 120, linhchi: 560, canhlinhchi: 1500 });
SEED.linhchi = ['Linh chi', 98, 250, 21600, 3, 560, 370]; LIKE.linhchi = [0, 1, 2, 3]; COOK.canhlinhchi = [8, 1200, { linhchi: 2, trung: 2 }, 120]; EAT.canhlinhchi = 100;
const canPay = q => Object.entries(q).every(([k, n]) => raw(k) >= n), payAll = q => { for (const [k, n] of Object.entries(q)) give(k, -n); UI.hud(); };
const WALK = 205, RIDE = { trau: 260, huou: 305, tuanloc: 330, lan: 315, dadieu: 350 }, mount = () => !guest && S.ani.find(a => a.rd && RIDE[a.k] && adult(a));
