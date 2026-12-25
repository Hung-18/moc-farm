/* ───── Thành tựu: mục tiêu đường dài, mỗi mốc thưởng hồng ngọc ───── */
const ACHRB = [3, 8, 20], ACH = [
  ['Tay vàng nhà nông', 'Lần thu hoạch', s => s.st.harvest, [1000, 5000, 20000], 'carot'], ['Vua lúa nước', 'Vụ lúa đã gặt', s => s.st.riceH, [30, 150, 500], 'lua'], ['Người chăn nuôi', 'Bữa đã cho ăn', s => s.st.feed, [300, 1500, 6000], 'sua'],
  ['Cần thủ', 'Con cá câu được', s => s.st.fish, [30, 150, 600], 'caro'], ['Đầu bếp làng', 'Món đã nấu', s => s.st.cook, [20, 120, 500], 'comnam'], ['Lái buôn', 'Đơn đã giao', s => s.st.order, [30, 150, 600], 'coin'],
  ['Láng giềng tốt', 'Việc giúp hàng xóm', s => s.st.help, [20, 120, 500], 'tim'], ['Khắc tinh kẻ trộm', 'Tên trộm bị bắt', s => s.st.thief, [5, 25, 100], 'nuoc'], ['Thợ săn Rừng Cổ', 'Quái đã hạ', s => s.st.mobK, [50, 400, 2000], 'go'],
  ['Diệt boss', 'Boss đã hạ', s => s.st.bossK, [10, 60, 250], 'vay'], ['Thợ rèn', 'Lần cường hoá', s => s.st.forge, [10, 30, 60], 'quang'], ['Tủ đồ', 'Món đã có', s => s.own.length, [12, 25, 45], 'hongngoc'], ['Lão làng', 'Cấp', s => s.lv, [12, 20, 30], 'xp']];
const achT = i => S.ach?.[i] || 0, achOK = i => achT(i) < 3 && (ACH[i][2](S) || 0) >= ACH[i][3][achT(i)], achAny = () => ACH.some((a, i) => achOK(i));
Object.assign(UI, {
  goals() { const L = ACH.map((a, i) => i).sort((a, b) => achOK(b) - achOK(a) || (achT(a) > 2) - (achT(b) > 2)); return L.map(i => { const [n, u, f, M, k] = ACH[i], t = achT(i), v = f(S) || 0, m = M[Math.min(2, t)], end = t > 2; return `<div class="card ${end ? 'wait' : ''}">${ic(k)}<div><h3>${n} <small>${t}/3</small></h3><p>${u}: ${v}${end ? '' : `/${m}`}</p><span class="xpb wide"><span style="width:${end ? 100 : Math.min(100, v / m * 100)}%"></span></span></div><div class="act">${end ? '<b>Đã xong</b>' : `<button class="go" data-a="ach" data-i="${i}" ${achOK(i) ? '' : 'disabled'}>${ic('hongngoc')}${ACHRB[t]}</button>`}</div></div>`; }).join(''); }
});
Object.assign(ACT, { ach: d => { const i = +d.i; if (!achOK(i)) return; const t = achT(i); (S.ach ||= {})[i] = t + 1; rbAdd(ACHRB[t], ACH[i][0]); SND.quest(); UI.questInfo('ach'); UI.quest(); save(); }, qtab: d => UI.questInfo(d.k) });
