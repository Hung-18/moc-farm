/* ───── Người chủ trì lễ hội: đứng cạnh cây lễ trong sân, nhận việc và đổi quà đều qua người này ───── */
const HX = 322, HY = 732, HOST = {
  noel: ['Ông già Noel', { g: 'nam', gray: 1, beard: 1, hat: 'noel', bo: 'noel' }, ['Hô hô hô! Giáng sinh an lành!', 'Năm nay cháu có ngoan không nào?', 'Tuần lộc của ta đâu rồi nhỉ?']],
  tet: ['Ông Đồ', { g: 'nam', gray: 1, beard: 1, hat: 'khandong', bo: 'aodai' }, ['Chúc mừng năm mới! Xin chữ gì nào?', 'Cành đào này nở đúng giao thừa đó.', 'An khang thịnh vượng nhé cháu!']],
  hung: ['Già làng Lạc Việt', { g: 'nam', gray: 1, beard: 1, skin: 2, hat: 'longchim', bo: 'lac' }, ['Dù ai đi ngược về xuôi...', 'Nghe tiếng trống đồng không con?', 'Con Lạc cháu Hồng tề tựu cả rồi.']],
  doan: ['Bà lang lá', { g: 'nu', hair: 1, gray: 1, hat: 'lasen', bo: 'baba' }, ['Ăn rượu nếp giết sâu bọ đi con!', 'Lá xông bà mới hái sáng nay.', 'Trưa nay ra vườn khảo cây nghe.']],
  qk: ['Chú dân quân', { g: 'nam', hc: 1, skin: 1, hat: 'nonsao', bo: 'codo' }, ['Mừng ngày Quốc khánh!', 'Cờ treo khắp làng rồi, đẹp chưa?', 'Tối nay có pháo hoa đấy!']],
  thu: ['Chị Hằng', { g: 'nu', hair: 1, hc: 0, hat: 'taitho', bo: 'trang' }, ['Trăng đêm nay tròn quá!', 'Rước đèn phá cỗ thôi em ơi.', 'Chú Cuội lại ngủ quên rồi.']],
  hal: ['Cô phù thuỷ', { g: 'nu', hair: 1, hc: 1, hat: 'phuthuy', bo: 'macarong' }, ['Cho kẹo hay bị ghẹo?', 'Nồi thuốc sắp sôi rồi, hì hì!', 'Đêm nay nhớ thắp đèn bí ngô.']]
};
const hostOf = () => HOST[EK()], hostLook = () => ({ n: hostOf()[0], hc: 0, shirt: 0, skin: 0, khan: null, ...hostOf()[1] });
function hostDraw(add) { const h = hostOf(); if (!h) return; add(HY, () => { shadow(HX, HY, 20); put(personSpr(hostLook(), 0, T % 5 < .5 ? 3 : 0), HX, HY, { sy: 1 + Math.sin(T * 2.2) * .012 }); const i = Math.floor(T / 7) % (h[2].length * 2); if (Math.hypot(P.x - HX, P.y - HY) < 330 && i % 2 === 0) label(h[2][i / 2], HX, HY - 162, '#3a2024', 0, 2); else label(h[0], HX, HY - 140, '#ffe9a0'); if (evReady()) put(spr('hbang', 30, 50, 15, 44, () => { f(rr(-5, -38, 10, 24, 3), '#ffd23f', { d: 3 }); f(el(0, -6, 5.5), '#ffd23f', { d: 2 }); }), HX + 40, HY - 74 - Math.abs(Math.sin(T * 4)) * 8); }); }
const hostHit = (x, y) => hostOf() && !guest && Math.abs(x - HX) < 40 && y > HY - 130 && y < HY + 12;
function hostTalk() { SND.ui(); UI.event(evReady() ? 'nv' : UI.et === 'lich' ? 'nv' : UI.et); }
