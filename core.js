// ================= Ядро: Telegram, состояние, общие элементы =================
const tg = _tg();
if (tg) {
  try { tg.ready(); tg.expand(); } catch (e) {}
  try { if (tg.isVersionAtLeast && tg.isVersionAtLeast('7.7')) tg.disableVerticalSwipes(); } catch (e) {}
}
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { user: null, tab: 'learn', tg: {}, L: null, X: null, lv: null };
const SET = { get sound() { return localStorage.getItem('sound') !== '0'; }, set sound(v) { localStorage.setItem('sound', v ? '1' : '0'); } };
const plural = (n, a, b, c) => { if (LANG !== 'ru') return a; n = Math.abs(n) % 100; const m = n % 10; return n > 10 && n < 20 ? c : m > 1 && m < 5 ? b : m === 1 ? a : c; };
const LCOL = ['#7D8A96', '#2FBF71', '#3E8BFF', '#A77BFF', '#F5A524', '#F2545B', '#E9B949', '#14A39A', '#7B6CFF'];
const LVL_NAMES = ['Starter', 'Beginner', 'Elementary', 'Pre-Intermediate', 'Intermediate', 'Upper-Intermediate', 'Everyday English', 'Advanced'];

// ---------- вибрация, звук, речь ----------
const VIB = () => localStorage.getItem('vib') !== '0';
const H = {
  tap() { if (!VIB()) return; try { tg.HapticFeedback.impactOccurred('light'); } catch (e) {} },
  sel() { if (!VIB()) return; try { tg.HapticFeedback.selectionChanged(); } catch (e) {} },
  ok() { if (!VIB()) return; try { tg.HapticFeedback.notificationOccurred('success'); } catch (e) {} },
  err() { if (!VIB()) return; try { tg.HapticFeedback.notificationOccurred('error'); } catch (e) {} },
  warn() { if (!VIB()) return; try { tg.HapticFeedback.notificationOccurred('warning'); } catch (e) {} }
};
let ac;
function sfx(kind) {
  if (!SET.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t0 = ac.currentTime;
    const notes = { ok: [[660, 0], [990, .08]], bad: [[200, 0], [160, .1]], win: [[523, 0], [659, .09], [784, .18], [1047, .27]], tick: [[1200, 0]] }[kind];
    for (const [f, d] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(.0001, t0 + d); g.gain.exponentialRampToValueAtTime(kind === 'tick' ? .05 : .12, t0 + d + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .22); o.start(t0 + d); o.stop(t0 + d + .25); }
  } catch (e) {}
}
let TTS = false;
function initTTS() {
  try {
    if (!window.speechSynthesis) return;
    const chk = () => { if (speechSynthesis.getVoices().some(v => /^en/i.test(v.lang))) TTS = true; };
    chk(); speechSynthesis.onvoiceschanged = chk; setTimeout(chk, 800);
  } catch (e) {}
}
function pickVoice() {
  const vs = speechSynthesis.getVoices(), gb = localStorage.getItem('ttsAcc') === 'gb', re = gb ? /en[-_]GB/i : /en[-_]US/i;
  return vs.find(v => re.test(v.lang) && /Google|Samantha|Daniel|Natural|Premium|Serena|Arthur/i.test(v.name)) || vs.find(v => re.test(v.lang)) || vs.find(v => /^en/i.test(v.lang));
}
function speak(text, rate = .92) {
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = localStorage.getItem('ttsAcc') === 'gb' ? 'en-GB' : 'en-US'; u.rate = rate * (+(localStorage.getItem('ttsRate') || 1));
    const v = pickVoice(); if (v) u.voice = v; speechSynthesis.speak(u);
  } catch (e) {}
}
function applyFont() { const z = +(localStorage.getItem('fs') || 1); app.style.zoom = z === 1 ? '' : z; }

// ---------- кнопка «Назад» Telegram ----------
const backStack = [];
function pushBack(fn) { backStack.push(fn); syncBack(); }
function popBack(fn) { const i = backStack.lastIndexOf(fn); if (i >= 0) backStack.splice(i, 1); syncBack(); }
function syncBack() { try { backStack.length ? tg.BackButton.show() : tg.BackButton.hide(); } catch (e) {} }
function goBack() { const f = backStack[backStack.length - 1]; if (f) f(); }
try { tg.BackButton.onClick(goBack); } catch (e) {}
document.addEventListener('keydown', e => { if (e.key === 'Escape') goBack(); });

// ---------- тема ----------
const THEMES = { dark: '#0A1016', light: '#F2F5F8', minimal: '#FFFFFF', amoled: '#000000', neon: '#07060E', sakura: '#FFF6F8', space: '#05071A', ocean: '#04121F', forest: '#0B140E', winter: '#0B1424', spring: '#F3FBF4', summer: '#FFF8EC', autumn: '#1A0F08' };
function applyTheme(th) {
  if (!THEMES[th]) th = 'dark';
  document.documentElement.dataset.theme = th;
  const bg = THEMES[th]; $('meta[name=theme-color]').content = bg;
  try { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); if (tg.setBottomBarColor) tg.setBottomBarColor(bg); } catch (e) {}
}

// ---------- уведомления ----------
function toast(msg, ok) {
  $$('.toast').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'toast' + (ok ? ' ok' : '');
  el.innerHTML = (ok ? I('checkc', 18) : I('x', 18)) + `<span>${esc(msg)}</span>`; app.appendChild(el);
  setTimeout(() => el.remove(), 2600); ok ? H.ok() : H.err();
}
const fail = e => toast((e && e.message) || t('Ошибка'));
function confetti() {
  let fx = $('#fx'); if (!fx) { fx = document.createElement('div'); fx.id = 'fx'; app.appendChild(fx); }
  const cs = ['var(--acc)', 'var(--acc2)', 'var(--gold)', 'var(--ok)', '#fff'];
  for (let i = 0; i < 36; i++) { const d = document.createElement('i'); d.className = 'cf'; d.style.left = Math.random() * 96 + '%'; d.style.background = cs[i % cs.length]; d.style.animationDelay = Math.random() * .5 + 's'; fx.appendChild(d); setTimeout(() => d.remove(), 2900); }
}

// ---------- шторки и слои ----------
function openSheet(html, onClose) {
  const sh = document.createElement('div'); sh.className = 'sheet';
  sh.innerHTML = `<div class="sh glass"><div class="grab"></div>${html}</div>`;
  const close = () => { if (!sh.isConnected) return; sh.remove(); popBack(close); onClose && onClose(); };
  sh.onclick = e => { if (e.target === sh) close(); };
  const box = sh.firstChild; let y0 = null, dy = 0;
  box.addEventListener('touchstart', e => { if (box.scrollTop <= 0 && !/INPUT|TEXTAREA/.test(e.target.tagName)) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  box.addEventListener('touchmove', e => { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0) box.style.transform = `translateY(${dy}px)`; }, { passive: true });
  box.addEventListener('touchend', () => { if (y0 === null) return; if (dy > 90) close(); else box.style.transform = ''; y0 = null; });
  app.appendChild(sh); pushBack(close); H.tap(); sh.close = close; return sh;
}
function confirmSheet(title, text, okText, danger) {
  return new Promise(res => {
    let v = false;
    const sh = openSheet(`<div class="h2">${esc(title)}</div><div class="sub">${esc(text || '')}</div><button class="btn ${danger ? 'danger' : ''} mt" id="cy">${esc(okText || t('Да'))}</button><button class="btn sec mt" id="cn">${t('Отмена')}</button>`, () => res(v));
    sh.querySelector('#cy').onclick = () => { v = true; sh.close(); };
    sh.querySelector('#cn').onclick = () => sh.close();
  });
}
function openLayer(title, cls) {
  const l = document.createElement('div'); l.className = 'layer ' + (cls || '');
  l.innerHTML = `<div class="lhead"><button class="iconbtn press" data-back>${I(cls === 'up' ? 'x' : 'left', 20)}</button><b class="grow ellip" style="font-size:17px">${esc(title || '')}</b><div data-right></div></div><div class="lbody"></div>`;
  app.appendChild(l);
  const close = () => { if (!l.isConnected) return; l.remove(); popBack(l._back); l.onclose && l.onclose(); };
  l._back = close; l.close = close; pushBack(close);
  l.querySelector('[data-back]').onclick = () => l._back();
  l.body = l.querySelector('.lbody'); l.right = l.querySelector('[data-right]');
  return l;
}
function setBack(l, fn) { const i = backStack.lastIndexOf(l._back); if (i >= 0) backStack[i] = fn; l._back = fn; }

// ---------- аватар ----------
const COLORS = { c1: ['#3E8BFF', '#6A5CFF'], c2: ['#2FBF71', '#14A39A'], c3: ['#F5A524', '#F2545B'], c4: ['#8C9BA8', '#4B5864'], c5: ['#FF2EA6', '#7B2CFF'], c6: ['#00C2FF', '#00E5A0'], c7: ['#F49AB8', '#E0558A'], c8: ['#E9B949', '#B8862B'] };
function ava(u, size = 44) {
  const c = COLORS[u.color] || COLORS.c1, ini = ((u.first_name || u.nick || '?').trim()[0] || '?').toUpperCase() + ((u.last_name || '').trim()[0] || '').toUpperCase();
  return `<div class="ava ${u.frame ? 'f-' + u.frame : ''}" style="--s:${size}px;background:linear-gradient(135deg,${c[0]},${c[1]})">${esc(ini)}</div>`;
}
function ago(day) {
  if (!day) return t('не заходил');
  const d = Math.round((Date.parse(new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10)) - Date.parse(day)) / 864e5);
  return d <= 0 ? t('сегодня') : d === 1 ? t('вчера') : t('{n} дн. назад', { n: d });
}
const skel = (n, h = 76) => Array.from({ length: n }, () => `<div class="sk" style="height:${h}px;margin:10px 14px"></div>`).join('');
function ring(val, max, size = 64, col = 'var(--acc)', label) {
  const r = size / 2 - 5, c = 2 * Math.PI * r, p = Math.min(1, max ? val / max : 0);
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--line)" stroke-width="6" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" style="transition:stroke-dashoffset .6s"/></svg><b>${label ?? val + '/' + max}</b></div>`;
}
const stars = (n, size = 13) => `<span class="stars">${[1, 2, 3].map(i => `<span style="opacity:${i <= n ? 1 : .22}">${IF('star', size)}</span>`).join('')}</span>`;

// ================= Запуск =================
async function boot() {
  initTTS(); applyFont();
  setLang(localStorage.getItem('lang') || 'ru');
  applyTheme(localStorage.getItem('theme') || 'dark');
  if (!tgId()) { await loadAdminKey(); return register(); }
  let r;
  try { [r] = await Promise.all([U('me'), loadAdminKey()]); }
  catch (e) {
    return app.innerHTML = `<div class="center" style="height:100%"><div class="bigic" style="--c:var(--bad)">${I('globe', 34)}</div><b>${esc(e.message)}</b><button class="btn" style="max-width:260px" onclick="location.reload()">${t('Повторить')}</button></div>`;
  }
  S.user = r && r.user;
  if (S.user) { setLang(S.user.lang); applyTheme(S.user.theme); localStorage.setItem('theme', S.user.theme); localStorage.setItem('lang', S.user.lang); }
  loadLessons().then(L => S.L = L).catch(() => {});
  loadExtra().then(X => S.X = X).catch(() => {});
  S.user ? shell() : register();
  setTimeout(queueFlush, 3000);
}

function register() {
  const tu = tgUserObj() || {};
  let ref = ''; try { const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param; if (sp && /^ref_/.test(sp)) ref = sp.slice(4); } catch (e) {}
  app.innerHTML = `<main class="view" style="padding:calc(40px + env(safe-area-inset-top)) 20px 40px">
    <div class="row" style="justify-content:space-between"><div class="bigic" style="width:60px;height:60px;border-radius:18px">${I('ielts', 30)}</div>
      <div class="seg" style="margin:0;width:156px"><button class="${LANG === 'ru' ? 'on' : ''}" data-l="ru">RU</button><button class="${LANG === 'uz' ? 'on' : ''}" data-l="uz">UZ</button><button class="${LANG === 'en' ? 'on' : ''}" data-l="en">EN</button></div></div>
    <h1 class="h1" style="margin-top:22px;font-size:28px">${t('Английский — по шагам')}</h1>
    <div class="sub" style="margin-top:8px;font-size:15px">${t('400 уроков от Starter до Advanced, практика, игры, группа и учитель.')}</div>
    <label>${t('Ник (латиницей)')}</label><input id="rn" value="${esc(tu.username || '')}" placeholder="ali_2025" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="20">
    <label>${t('Имя')}</label><input id="rf" value="${esc(tu.first_name || '')}" maxlength="40">
    <label>${t('Фамилия')}</label><input id="rl" value="${esc(tu.last_name || '')}" placeholder="${t('необязательно')}" maxlength="40">
    <label>${t('Код приглашения')}</label><input id="rr" value="${esc(ref)}" placeholder="${t('ник друга, если есть')}" autocapitalize="off" maxlength="21">
    <div id="er" style="color:var(--bad);min-height:20px;margin:12px 0 6px;font-size:14px"></div>
    <button class="btn" id="go">${t('Начать')}</button></main>`;
  $$('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); localStorage.setItem('lang', b.dataset.l); register(); });
  const go = async () => {
    const n = $('#rn').value.trim().replace(/^@/, ''), b = $('#go');
    if (!/^[A-Za-z0-9_]{3,20}$/.test(n)) { $('#er').textContent = t('Ник: 3–20 символов, латинские буквы, цифры и _'); H.err(); return; }
    if (!$('#rf').value.trim()) { $('#er').textContent = t('Введите имя'); H.err(); return; }
    b.disabled = true;
    try {
      if (!IN_TG) localStorage.setItem('devUser', n);
      const r = await U('register_ref', { p_nick: n, p_first: $('#rf').value, p_last: $('#rl').value, p_ref: $('#rr').value });
      S.user = r.user;
      if (LANG !== 'ru') { const p = await U('set_pref', { p_key: 'lang', p_val: LANG }); S.user = p.user; }
      H.ok(); shell(); setTimeout(() => onboard(), 700); if (r.ref) setTimeout(() => toast(t('Бонус за приглашение: +50 кристаллов'), true), 600);
    } catch (e) { $('#er').textContent = e.message; if (!IN_TG) localStorage.removeItem('devUser'); b.disabled = false; H.err(); }
  };
  $('#go').onclick = go; $('#rr').onkeydown = e => { if (e.key === 'Enter') go(); };
}

// ================= Каркас =================
function tabs() {
  const a = [['learn', 'home', 'Учёба'], ['practice', 'target', 'Практика'], ['group', 'users', 'Группа'], ['rank', 'trophy', 'Рейтинг'], ['me', 'user', 'Профиль']];
  if (S.user.role === 'teacher') a.splice(4, 0, ['teach', 'chart', 'Учитель']);
  return a;
}
function shell() {
  app.innerHTML = `<header class="top glass" id="top"></header><main id="main"></main><nav id="nav" class="glass"></nav>`;
  renderTop(); renderNav(); go(S.tab, true);
}
function renderTop() {
  const u = S.user, el = $('#top'); if (!el) return;
  el.innerHTML = `<button class="pill press" onclick="go('me')"><span class="c-fire">${IF('flame', 18)}</span>${u.streak}</button>
    <button class="pill press" onclick="openShop()"><span class="c-gem">${I('gem', 18)}</span>${u.gems}</button>
    <button class="pill press" onclick="openShop()"><span class="c-heart">${IF('heart', 18)}</span>${u.role === 'teacher' ? '∞' : u.hearts}</button>
    <button class="pill press" onclick="go('me')"><span class="c-xp">${IF('zap', 17)}</span>${u.xp}${u.boost_left > 0 ? '<span class="badge acc" style="padding:1px 6px">x2</span>' : ''}</button>`;
}
function renderNav() { $('#nav').innerHTML = tabs().map(([k, ic, l]) => `<button data-t="${k}" class="${S.tab === k ? 'on' : ''}" onclick="go('${k}')">${I(ic, 22)}<span>${t(l)}</span></button>`).join(''); }
const scrollMem = {};
let onLeave = null;
function go(tab, force) {
  const main = $('#main'); if (!main) return;
  if (S.tab === tab && !force) { main.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (onLeave) { onLeave(); onLeave = null; }
  if (!force) scrollMem[S.tab] = main.scrollTop;
  S.tab = tab; H.sel(); if (tab !== 'learn') $('#efx')?.remove();
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  ({ learn, practice, group: groupTab, rank, me, teach })[tab]();
}
const V = (h, keepScroll) => { const m = $('#main'); if (!m) return; m.innerHTML = `<div class="view">${h}</div>`; if (!keepScroll) m.scrollTop = 0; };
function setUser(u) { if (u) { S.user = u; renderTop(); } }
async function refreshMe() { try { const r = await U('me'); setUser(r.user); } catch (e) {} }
async function setPref(key, val) {
  const r = await U('set_pref', { p_key: key, p_val: String(val) }); setUser(r.user);
  if (key === 'theme') { applyTheme(val); localStorage.setItem('theme', val); }
  if (key === 'lang') { setLang(val); localStorage.setItem('lang', val); S.L = null; S.X = null; _extra = null; PROG = null; renderNav(); }
  return r.user;
}
