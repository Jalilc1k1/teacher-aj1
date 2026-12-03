// Связь с базой данных Supabase
const _tg = () => window.Telegram && Telegram.WebApp;
const tgUserObj = () => (_tg() && Telegram.WebApp.initDataUnsafe && Telegram.WebApp.initDataUnsafe.user) || null;
const IN_TG = !!(_tg() && Telegram.WebApp.initData);
function tgId() {
  const u = tgUserObj(); if (u) return String(u.id);
  const d = localStorage.getItem('devUser'); return d ? 'dev:' + d.toLowerCase() : null;
}
async function rpc(fn, args, noQueue) {
  const h = { 'Content-Type': 'application/json', apikey: SUPABASE_KEY };
  if (SUPABASE_KEY.startsWith('eyJ')) h.Authorization = 'Bearer ' + SUPABASE_KEY;
  let r;
  try { r = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args || {}) }); }
  catch (e) { if (!noQueue && QUEUE_OK.includes(fn)) { queuePush(fn, args); return { ok: true, queued: true }; } throw Object.assign(new Error(t('Нет связи с сервером. Проверьте интернет.')), { code: 'network' }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = j.message || j.error || 'Ошибка';
    const nice = m === 'not_registered' ? 'Сначала зарегистрируйтесь' : /Could not find the function|schema cache/i.test(m) ? 'Обновите базу данных: запустите update-v6.sql в Supabase' : m;
    throw Object.assign(new Error(t(nice)), { code: m, status: r.status });
  }
  return j;
}
// вызовы от имени ученика / учителя
const U = (fn, args) => rpc(fn, Object.assign({ p_tg: tgId() }, args || {}));
const A = (fn, args) => rpc(fn, Object.assign({ p_key: adminKey() }, args || {}));

// уроки и доп. материалы (загружаются один раз)
const JV = 6;
// JSON с запасной копией в кэше (работает при плохом интернете)
async function getJSON(url) {
  try { const r = await fetch(url); if (!r.ok) throw 0; try { const c = await caches.open('taj6'); c.put(url, r.clone()); } catch (e) {} return await r.json(); }
  catch (e) { try { const m = await caches.match(url); if (m) return await m.json(); } catch (er) {} throw Object.assign(new Error(t('Нет связи с сервером. Проверьте интернет.')), { code: 'network' }); }
}
let _lessons = null, _lessonsLang = null, _lessonsRaw = null, _uzL = null, _extra = null, _ev = null, _c6 = null, _d6 = null;
function localizeL(L, M) { const tr = x => typeof x === 'string' ? (M[x] || x) : Array.isArray(x) ? x.map(tr) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tr(v)])) : x; return tr(L); }
function loadLessons() {
  if (_lessons && _lessonsLang === LANG) return _lessons;
  _lessonsLang = LANG; _lessonsRaw = _lessonsRaw || getJSON('lessons.json?v=' + JV);
  return _lessons = _lessonsRaw.then(async L => LANG === 'uz' ? localizeL(L, await (_uzL = _uzL || getJSON('uz.json?v=' + JV))) : L).catch(e => { _lessons = null; throw e; });
}
function loadExtra() { return _extra || (_extra = getJSON('extra.json?v=' + JV).catch(e => { _extra = null; throw e; })); }
function loadEvents() { return _ev || (_ev = getJSON('events.json?v=' + JV).catch(e => { _ev = null; throw e; })); }
function loadC6() { return _c6 || (_c6 = getJSON('content6.json?v=' + JV).catch(e => { _c6 = null; throw e; })); }
function loadDict6() { return _d6 || (_d6 = getJSON('dict6.json?v=' + JV).catch(e => { _d6 = null; throw e; })); }
function loadWords() { return getJSON('words.json?v=' + JV); }
// очередь запросов без интернета (отправятся позже)
const QUEUE_OK = ['quest_event', 'word_review', 'words_seed', 'mistake_add', 'log_mistake', 'event_task', 'tourney_submit'];
function queuePush(fn, args) { try { const q = JSON.parse(localStorage.getItem('oq') || '[]'); q.push([fn, args]); localStorage.setItem('oq', JSON.stringify(q.slice(-200))); } catch (e) {} }
async function queueFlush() {
  let q; try { q = JSON.parse(localStorage.getItem('oq') || '[]'); } catch (e) { q = []; } if (!q.length) return;
  localStorage.setItem('oq', '[]'); let sent = 0;
  for (const [fn, args] of q) { try { await rpc(fn, args, true); sent++; } catch (e) { if (e.code === 'network') { queuePush(fn, args); } } }
  if (sent) toast(t('Сохранённые без интернета ответы отправлены'), true);
}
window.addEventListener('online', () => setTimeout(queueFlush, 1500));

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
