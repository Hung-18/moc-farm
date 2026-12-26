/* ───── Áo quần thường ngày: mỗi cái một kiểu may. Toạ độ thân áo: ngang -14..14, dọc -39..-13. y: nhún theo bước, X: lệch khi quay nghiêng ───── */
const SLEEVE = { 7: '#e23b32', 8: '#fffaf0', 10: '#fff6e2', 11: '#fff1b8' }, SHD = [
  (y, X, b) => { if (!b) { fl(pg([-7 + X, -40 + y], [7 + X, -40 + y], [X, -33 + y]), '#dff1ff'); } }, // trơn, cổ sáng
  (y, X, b) => { for (const v of [-34, -26, -18]) px(-14, v + y, 28, 3, '#a8321f'); for (const x of [-10, 0, 9]) px(x - 1, -39 + y, 3, 26, 'rgba(120,20,16,.55)'); for (const v of [-34, -26]) for (const x of [-10, 0, 9]) px(x - 1, v + y, 3, 3, '#ffd9a8'); },
  (y, X, b) => { for (const v of [-37, -31, -25, -19]) px(-14, v + y, 28, 3, '#fff6dc'); },
  (y, X, b) => { if (!b) { f(rr(3 + X, -34 + y, 8, 8, 1), '#4a9450', { d: 0, w: 1.8 }); px(4 + X, -34 + y, 6, 2, '#d5f2a4'); st(ln([X - 3, -39 + y], [X - 3, -14 + y]), '#3d7f45', 2); for (const v of [-35, -29, -23]) fl(el(X - 3, v + y, 1.6), '#fff6dc'); } else px(-13, -33 + y, 26, 2, '#4a9450'); },
  (y, X, b) => { for (const [u, v] of [[-9, -34], [0, -36], [9, -34], [-5, -28], [5, -28], [-10, -22], [0, -21], [10, -22]]) fl(el(u, v + y, 2.1), '#f4eaff'); },
  (y, X, b) => { if (!b) { for (const s of [-1, 1]) fl(pg([X, -40 + y], [X + s * 9, -40 + y], [X + s * 5, -32 + y]), '#d6e4f2'); st(ln([X, -34 + y], [X, -14 + y]), '#b8c8da', 2); for (const v of [-30, -24]) fl(el(X, v + y, 1.7), '#5a7fa8'); } },
  (y, X, b) => { if (!b) { for (const s of [-1, 1]) f(el(X + s * 5, -37 + y, 5.4, 3.6), '#fff6f8', { d: 0, w: 1.6 }); fl(pg([X - 5, -28 + y], [X + 5, -28 + y], [X, -21 + y]), '#e23b6a'); fl(el(X - 2.6, -28.6 + y, 2.8), '#e23b6a'); fl(el(X + 2.6, -28.6 + y, 2.8), '#e23b6a'); } px(-15, -16 + y, 30, 3, '#ffd6e4'); },
  (y, X, b) => { f(star5(6.4, 2.8, b ? 0 : X, -28 + y), '#ffd23f', { d: 0, w: 0 }); },
  (y, X, b) => { if (b) { f(rr(-11, -39 + y, 22, 12, 2), '#2f7fb5', { d: 0, w: 1.6 }); px(-9, -30 + y, 18, 2, '#fff'); } else { for (const s of [-1, 1]) f(pg([X + s * 2, -40 + y], [X + s * 12, -39 + y], [X, -28 + y]), '#2f7fb5', { d: 0, w: 1.6 }); f(pg([X - 4, -29 + y], [X + 4, -29 + y], [X, -22 + y]), '#ff6a5a', { d: 0, w: 1.4 }); } },
  (y, X, b) => { for (const x of [-11, -5, 1, 7]) px(x, -39 + y, 2, 26, '#dfe8fa'); },
  (y, X, b) => { if (!b) { f(pg([X - 5, -40 + y], [X + 5, -40 + y], [X, -22 + y]), '#fff6e2', { d: 0, w: 1.6 }); f(pg([X - 3, -39 + y], [X + 3, -39 + y], [X, -28 + y]), '#ffd23f', { d: 0, w: 1.2 }); for (const v of [-20, -15]) fl(el(X, v + y, 1.8), '#ffd23f'); } else st(ln([-9, -20 + y], [9, -20 + y]), '#5a1f2a', 2); },
  (y, X, b) => { px(-15, -39 + y, 30, 3, '#fff6c0'); px(-15, -17 + y, 30, 4, '#c8861e'); for (const [u, v] of [[-8, -31], [8, -31], [0, -26], [-9, -23], [9, -23]]) f(pg([u - 3, v + y], [u, v - 3 + y], [u + 3, v + y], [u, v + 3 + y]), '#fffbe0', { d: 0, w: 0 }); }
];
/* Quần: yếm có hai dây; loại khác thì mặc với thắt lưng, mỗi màu một chi tiết riêng ở ống */
const PTL = {
  '#7a5138': (x, u) => { px(x - 3, -13 + u, 6, 5, '#a5784c'); }, '#3a3440': (x, u) => { px(x + (x < 0 ? -5 : 2), -17 + u, 3, 13, '#e23b32'); }, '#5f8f5f': (x, u, sk) => { px(x - 4, -9 + u, 8, 4, sk); px(x - 5, -11 + u, 10, 2, '#d5f2a4'); },
  '#b0627a': (x, u) => { fl(el(x - 2, -13 + u, 1.8), '#ffe3ec'); fl(el(x + 2, -8 + u, 1.8), '#ffe3ec'); }, '#e8dcc0': (x, u) => { px(x - 1, -17 + u, 2, 13, '#c0a878'); }
};
function waist(L, y, X, back, pt) {
  if (L.pants) { f(rr(-14, -18 + y, 28, 7, 2), pt, { d: 0, w: 2 }); px(-14, -20 + y, 28, 3, '#5a3a28'); if (!back) px(X * .8 - 2, -21 + y, 5, 5, '#ffd95a'); return; }
  if (!back) { f(rr(-14, -20 + y, 28, 9, 2), pt, { d: 0, w: 2 }); for (const s of [-1, 1]) { st(ln([s * 10 + X * .6, -38 + y], [s * 10 + X * .6, -20 + y]), pt, 3.2); fl(el(s * 10 + X * .6, -20 + y, 2), '#ffd95a'); } }
  else { st(ln([-9, -38 + y], [8, -18 + y]), pt, 4); st(ln([9, -38 + y], [-8, -18 + y]), pt, 4); f(rr(-14, -20 + y, 28, 9, 2), pt, { d: 0, w: 2 }); }
}
