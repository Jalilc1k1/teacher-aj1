// Связь с базой данных Supabase
const _tg = () => window.Telegram && Telegram.WebApp;
const tgUserObj = () => (_tg() && Telegram.WebApp.initDataUnsafe && Telegram.WebApp.initDataUnsafe.user) || null;
const IN_TG = !!(_tg() && Telegram.WebApp.initData);
function tgId() {
  const u = tgUserObj(); if (u) return String(u.id);
  const d = localStorage.getItem('devUser'); return d ? 'dev:' + d.toLowerCase() : null;
}
async function rpc(fn, args) {
  const h = { 'Content-Type': 'application/json', apikey: SUPABASE_KEY };
  if (SUPABASE_KEY.startsWith('eyJ')) h.Authorization = 'Bearer ' + SUPABASE_KEY;
  let r;
  try { r = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args || {}) }); }
  catch (e) { throw Object.assign(new Error(t('Нет связи с сервером. Проверьте интернет.')), { code: 'network' }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = j.message || j.error || 'Ошибка';
    const nice = m === 'not_registered' ? 'Сначала зарегистрируйтесь' : /Could not find the function|schema cache/i.test(m) ? 'Обновите базу данных: запустите update-v5.sql в Supabase' : m;
    throw Object.assign(new Error(t(nice)), { code: m, status: r.status });
  }
  return j;
}
// вызовы от имени ученика / учителя
const U = (fn, args) => rpc(fn, Object.assign({ p_tg: tgId() }, args || {}));
const A = (fn, args) => rpc(fn, Object.assign({ p_key: adminKey() }, args || {}));

// уроки и доп. материалы (загружаются один раз)
let _lessons = null, _extra = null;
function loadLessons() { return _lessons || (_lessons = fetch('lessons.json?v=5').then(r => r.json())); }
function loadExtra() { return _extra || (_extra = fetch('extra.json?v=5').then(r => r.json())); }

// пароль учителя: localStorage + облако Telegram
let _adminKey = null;
const adminKey = () => _adminKey ?? (localStorage.getItem('adminKey') || '');
function saveAdminKey(k) {
  _adminKey = k || ''; try { k ? localStorage.setItem('adminKey', k) : localStorage.removeItem('adminKey'); } catch (e) {}
  try { const cs = IN_TG && Telegram.WebApp.CloudStorage; if (cs) k ? cs.setItem('adminKey', k) : cs.removeItem('adminKey'); } catch (e) {}
}
function loadAdminKey() {
  return new Promise(res => {
    const local = localStorage.getItem('adminKey'); let done = false; const fin = v => { if (!done) { done = true; _adminKey = v || local || ''; res(_adminKey); } };
    try { const cs = IN_TG && Telegram.WebApp.CloudStorage; if (cs) { cs.getItem('adminKey', (err, v) => fin(v)); setTimeout(() => fin(null), 1200); return; } } catch (e) {}
    fin(null);
  });
}
