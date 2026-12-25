/* ───── Bản web riêng: đăng nhập và lưu làng vào Supabase. Trong Claude thì WEB = false, dùng cloudInit cũ ───── */
const WEB = !!window.__web, SB = 'https://koqnzcldlutwbbyvhskn.supabase.co', SBK = 'sb_publishable_D7l82V2sW4tmP1ppUpyHJA_mbd2sm3_'; // khoá công khai, quyền do RLS giữ
const lsG = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, lsS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
let ses = WEB ? lsG('mocses') : null, held = false, lost = false, noLogin = false, refreshing = null;
const DEV = WEB ? lsG('mocdev') || (d => (lsS('mocdev', d), d))(Date.now().toString(36) + Math.random().toString(36).slice(2, 10)) : '';
const sbFetch = async (path, o = {}, tok = SBK) => {
  const r = await fetch(SB + path, { ...o, signal: AbortSignal.timeout(9000), headers: { apikey: SBK, 'Content-Type': 'application/json', ...(tok === SBK ? {} : { Authorization: 'Bearer ' + tok }), ...o.headers } });
  const j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error(j?.msg || j?.message || r.status), { status: r.status, code: j?.error_code || j?.code }); return j;
};
const setSes = j => { ses = j?.access_token ? { a: j.access_token, r: j.refresh_token, exp: now() + j.expires_in, id: j.user.id, mail: j.user.email } : null; lsS('mocses', ses); };
const refresh = () => refreshing ||= sbFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: ses.r }) }).then(setSes, e => { if (e.status === 400 || e.status === 401 || e.status === 403) { setSes(null); held = false; UI.toast('Phiên đăng nhập hết hạn, mở lại game để đăng nhập'); } throw e; }).finally(() => { refreshing = null; });
const rest = async (q, o) => { if (ses.exp < now() + 60) await refresh(); return sbFetch('/rest/v1/lang' + q, o, ses.a); };
const pull = async () => (await rest('?select=data,ts,dev&user_id=eq.' + ses.id))[0];
const WANT = { Prefer: 'return=representation' };
// Nhận làng về máy này: máy khác giữ làng sau cùng thì bản trên mạng luôn thắng, còn không thì bản mới hơn thắng
async function claim() {
  const row = await pull();
  if (row && (row.dev !== DEV || row.ts > S.ts)) { if (S.name) lsS(KEYS + '_cu', S); S = fix(row.data); S.ts = row.ts; lsS(KEYS, S); onLoaded(); if (S.name) UI.all(); }
  if (row && row.dev !== DEV) await rest('?user_id=eq.' + ses.id, { method: 'PATCH', body: JSON.stringify({ dev: DEV }) });
  held = true; dirty = S.name ? 1 : 0;
}
async function webPush() {
  if (!ses || lost || pushing) return; pushing = true;
  try {
    if (!held) await claim();
    if (dirty && S.name) {
      dirty = 0; const row = { data: S, ts: S.ts, dev: DEV, updated_at: new Date() }, body = JSON.stringify(row);
      const ok = await rest(`?user_id=eq.${ses.id}&dev=eq.${DEV}&select=dev`, { method: 'PATCH', headers: WANT, body, keepalive: body.length < 2e4 });
      if (!ok.length) { if (await pull()) kicked(); else await rest('', { method: 'POST', body: JSON.stringify({ ...row, user_id: ses.id }) }); }
    }
  } catch (e) { dirty = 1; console.warn('web', e); }
  pushing = false;
}
function kicked() { lost = true; held = false; const e = $('#load'); e.innerHTML = '<p class="cen">Làng đang được chơi ở máy khác</p><button class="go" data-a="reload">Chơi ở máy này</button>'; e.style.gap = '18px'; e.style.zIndex = 99; e.hidden = false; }
async function webBack() { if (!held || lost) return; try { const r = await rest('?select=dev&user_id=eq.' + ses.id); if (r[0] && r[0].dev !== DEV) kicked(); } catch { } }
const AUTH_VI = { invalid_credentials: 'Sai email hoặc mật khẩu', email_not_confirmed: 'Email chưa xác nhận, mở hộp thư bấm vào đường dẫn trước nhé', user_already_exists: 'Email này đã có tài khoản, bấm Đăng nhập', weak_password: 'Mật khẩu cần ít nhất 6 ký tự', over_email_send_rate_limit: 'Gửi thư nhiều quá, đợi một tiếng rồi thử lại', email_address_not_authorized: 'Hãy dùng đúng email của tài khoản Supabase', validation_failed: 'Email chưa đúng', email_address_invalid: 'Email chưa đúng' };
async function auth(signup) {
  const f = $('#lf'), msg = t => { const e = $('#lmsg'); if (e) e.textContent = t; }, email = f.email.value.trim(), password = f.password.value; if (!email || !password) return msg('Điền email và mật khẩu đã nhé'); msg('Đợi chút...');
  try {
    const j = await sbFetch(signup ? '/auth/v1/signup?redirect_to=' + encodeURIComponent(location.origin) : '/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (!j.access_token) return msg('Đã gửi thư xác nhận. Mở thư, bấm vào đường dẫn, rồi quay lại đây bấm Đăng nhập.');
    setSes(j); await claim(); UI.close(); ACT.start();
  } catch (e) { msg(AUTH_VI[e.code] || (e.status ? 'Chưa được: ' + e.message : 'Không nối được mạng, thử lại nhé')); }
}
