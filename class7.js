// ================= v7.1: QR-коды (отметка и викторина), отчёт для родителей по ссылке, ИИ-чат для учителя =================
const BOTL = () => (typeof BOT_LINK !== 'undefined' && /^https:\/\/t\.me\/\w+/.test(BOT_LINK || '')) ? BOT_LINK.replace(/\/+$/, '') : '';
// ссылка в QR: открывается и сканером в приложении, и обычной камерой телефона
function qrLink(kind, v, extra) { return BOTL() ? `${BOTL()}?startapp=${kind}_${v}` : `${SITE_URL}?${kind}=${encodeURIComponent(v)}${extra ? '&c=' + extra : ''}`; }
function parseQR(s) {
  s = String(s || '').trim(); let m;
  if ((m = s.match(/^TAJ:([A-Za-z0-9]+)/))) return { k: 'att', v: m[1] };
  if ((m = s.match(/^TAJQ:(\d+)/))) return { k: 'q', v: m[1] };
  if ((m = s.match(/[?&](att|q)=([A-Za-z0-9]+)/))) return { k: m[1], v: m[2] };
  if ((m = s.match(/startapp=(att|q)_([A-Za-z0-9]+)/))) return { k: m[1], v: m[2] };
  if ((m = s.match(/^\d{4}$/))) return { k: 'att', v: m[0] };
  if ((m = s.match(/^\d{6}$/))) return { k: 'q', v: m[0] };
  return null;
}
const CAN_SCAN = () => { try { return !!(IN_TG && tg.showScanQrPopup && tg.isVersionAtLeast('6.4') && ['android', 'ios'].includes(tg.platform)); } catch (e) { return false; } };
// один сканер для отметки и викторины
function scanQR(onDone) {
  let done = false;
  try {
    tg.showScanQrPopup({ text: t('Наведите камеру на QR-код учителя') }, data => {
      if (done) return true; const r = parseQR(data); if (!r) { toast(t('Это не QR-код Teacher AJ')); return false; }
      done = true; try { tg.closeScanQrPopup(); } catch (e) {} setTimeout(() => onDone(r), 250); return true;
    });
  } catch (e) { toast(t('Сканер недоступен — введите код вручную')); }
}
async function attendMark(code) {
  try { const r = await U('attend_mark', { p_code: code }); setUser(r.user); sfx('win'); H.ok(); if (r.first) confetti();
    openSheet(`<div class="center" style="padding:10px 0"><div class="bigic pop" style="--c:var(--ok)">${I('checkc', 38)}</div><div class="h2">${r.first ? t('Вы отмечены на занятии!') : t('Вы уже отмечены')}</div><div class="sub">${r.group ? esc(r.group) + ' · ' : ''}${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}${r.first ? ' · +5 💎' : ''}</div></div>`); }
  catch (e) { fail(e); }
}
async function quizEnter(code) { $$('.sheet').forEach(x => x.close ? x.close() : x.remove()); try { const r = await U('quiz_join', { p_code: String(code).trim() }); quizPlay(r.id); } catch (e) { fail(e); } }
function handleQR(r) { if (r.k === 'att') attendMark(r.v); else quizEnter(r.v); }
// ученик: отметиться
attendScan = function () {
  const sh = openSheet(`<div class="h2">${t('Отметиться на занятии')}</div>
    ${CAN_SCAN() ? `<button class="btn" id="sc">${I('qr', 20)} ${t('Сканировать QR-код')}</button><div class="small" style="text-align:center;margin:10px 0 2px">${t('или введите 4 цифры с экрана учителя')}</div>` : `<div class="sub">${t('Введите 4 цифры с экрана учителя')}</div>`}
    <input id="ac" inputmode="numeric" maxlength="4" style="font-size:28px;text-align:center;letter-spacing:10px"><button class="btn ${CAN_SCAN() ? 'sec' : ''} mt" id="ok">${t('Отметиться')}</button>`);
  const inp = sh.querySelector('#ac');
  const sc = sh.querySelector('#sc'); if (sc) sc.onclick = () => { sh.close(); scanQR(handleQR); }; else setTimeout(() => inp.focus(), 300);
  inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ''); if (inp.value.length === 4) { sh.close(); attendMark(inp.value); } };
  sh.querySelector('#ok').onclick = () => { if (inp.value.length === 4) { sh.close(); attendMark(inp.value); } else toast(t('Введите 4 цифры')); };
};
// ученик: войти в викторину
quizJoin = function () {
  const sh = openSheet(`<div class="h2">${t('Войти в викторину')}</div>
    ${CAN_SCAN() ? `<button class="btn" id="sc">${I('qr', 20)} ${t('Сканировать QR-код')}</button><div class="small" style="text-align:center;margin:10px 0 2px">${t('или введите 6 цифр с экрана учителя')}</div>` : `<div class="sub">${t('Введите 6 цифр с экрана учителя')}</div>`}
    <input id="qc" inputmode="numeric" maxlength="6" style="font-size:28px;text-align:center;letter-spacing:8px"><button class="btn ${CAN_SCAN() ? 'sec' : ''} mt" id="ok">${t('Войти')}</button>`);
  const inp = sh.querySelector('#qc');
  const sc = sh.querySelector('#sc'); if (sc) sc.onclick = () => { sh.close(); scanQR(handleQR); }; else setTimeout(() => inp.focus(), 300);
  inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ''); };
  sh.querySelector('#ok').onclick = () => { if (inp.value.length !== 6) return toast(t('Введите 6 цифр')); sh.close(); quizEnter(inp.value); };
};
// учитель: QR со ссылкой (сканируется и приложением, и камерой телефона)
attendQR = function (s) {
  const sh = openSheet(`<div class="h2" style="text-align:center">${t('Отметка на занятии')}</div><div class="sub" style="text-align:center">${t('Ученики: «Отметиться» → «Сканировать QR-код». Или введите код:')}</div>
    <div class="qrbox">${qrSvg(qrLink('att', s.token, s.code), 280)}</div><div class="h1" style="text-align:center;font-size:48px;letter-spacing:10px">${s.code}</div><div class="small" style="text-align:center">${t('Действует до {d}', { d: s.closes })}</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><span class="badge ok" id="cnt">${I('users', 12)} …</span></div>
    <button class="btn sec mt" id="fs">${I('qr', 18)} ${t('На весь экран')}</button><button class="btn danger mt" id="cl">${t('Закрыть занятие')}</button>`);
  const upd = async () => { if (!sh.isConnected) return clearInterval(iv); try { const r = await A('admin_attend_sessions'); const x = r.items.find(z => z.id === s.id); const c = sh.querySelector('#cnt'); if (x && c) c.innerHTML = `${I('users', 12)} ${t('Отметились: {n}', { n: x.came.length })}`; } catch (e) {} };
  const iv = setInterval(upd, 4000); upd();
  sh.querySelector('#fs').onclick = () => { const ov = document.createElement('div'); ov.className = 'qrfull'; ov.innerHTML = `<div class="qrbox" style="background:#fff">${qrSvg(qrLink('att', s.token, s.code), Math.min(innerWidth, innerHeight) - 40)}</div><div style="font-size:64px;font-weight:900;letter-spacing:14px;color:#0E1A2B">${s.code}</div><div style="color:#5B6B7A">${t('Нажмите, чтобы закрыть')}</div>`; ov.onclick = () => ov.remove(); document.body.appendChild(ov); };
  sh.querySelector('#cl').onclick = async () => { try { await A('admin_attend_close', { p_id: s.id }); clearInterval(iv); sh.close(); if (live('cls')) tClass(); } catch (e) { fail(e); } };
};
// QR в лобби викторины → ссылка
const _qrSvg71 = qrSvg;
qrSvg = function (text, size) { const m = /^TAJQ:(\d+)$/.exec(text || ''); return _qrSvg71(m ? qrLink('q', m[1]) : text, size); };

// ---------- открытие по ссылке из QR / из отчёта ----------
function urlParam(k) { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } }
function startParam() { try { return (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || ''; } catch (e) { return ''; } }
const _boot71 = boot;
boot = async function () {
  const pc = urlParam('parent');
  if (pc) { setLang(localStorage.getItem('lang') || (/^uz/.test(navigator.language) ? 'uz' : 'ru')); applyTheme('light'); return parentPage(pc); }
  const att = urlParam('att'), qz = urlParam('q'), sp = startParam();
  if ((att || qz) && !IN_TG) return qrBrowserPage(att ? 'att' : 'q', att || qz, urlParam('c'));
  await _boot71();
  let r = null; if (att) r = { k: 'att', v: att }; else if (qz) r = { k: 'q', v: qz }; else if (/^(att|q)_/.test(sp)) r = parseQR('startapp=' + sp);
  if (r && S.user) setTimeout(() => handleQR(r), 900);
};
// QR отсканирован обычной камерой (вне Telegram)
function qrBrowserPage(kind, v, code) {
  setLang(localStorage.getItem('lang') || 'ru'); applyTheme(localStorage.getItem('theme') || 'dark');
  const shown = kind === 'att' ? (code || '') : v;
  app.innerHTML = `<main class="view" style="padding:calc(40px + env(safe-area-inset-top)) 20px 40px"><div class="center" style="min-height:70vh;gap:12px"><div class="bigic" style="width:90px;height:90px;border-radius:28px">${I('qr', 44)}</div>
    <h1 class="h1">${kind === 'att' ? t('Отметка на занятии') : t('Викторина')}</h1><div class="sub" style="max-width:330px">${t('Откройте Teacher AJ в Telegram и введите этот код:')}</div>
    ${shown ? `<div style="font-size:56px;font-weight:900;letter-spacing:12px">${esc(shown)}</div>` : ''}<div class="small" style="max-width:330px">${kind === 'att' ? t('Вкладка «Группа» → «Отметиться». В следующий раз сканируйте QR прямо в приложении.') : t('Вкладка «Группа» → «Викторина».')}</div></div></main>`;
}

// ---------- отчёт для родителей (страница по ссылке, без бота) ----------
async function parentPage(code) {
  app.innerHTML = `<main class="view" style="padding:calc(20px + env(safe-area-inset-top)) 16px 40px" id="pp">${skel(4, 90)}</main>`;
  let r = { ok: false }; try { r = await rpc('parent_view', { p_code: code }); } catch (e) {}
  const el = $('#pp'); if (!el) return;
  if (!r.ok) { el.innerHTML = `<div class="center" style="min-height:70vh"><div class="bigic" style="--c:var(--bad)">${I('x', 36)}</div><h1 class="h1">${t('Ссылка недействительна')}</h1><div class="sub">${t('Попросите ученика отправить новую ссылку из приложения: Профиль → Отчёты родителям.')}</div></div>`; return; }
  const DN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], mx = Math.max(1, ...r.days7.map(d => d.n)), wk = r.days7.filter(d => d.n).length;
  const verdict = r.idle === -1 ? [t('Ещё не начал(а) заниматься'), 'var(--tx2)'] : r.idle <= 1 ? [t('Занимается регулярно'), 'var(--ok)'] : r.idle <= 4 ? [t('Не занимался(ась) {n} дн.', { n: r.idle }), 'var(--warn)'] : [t('Давно не занимался(ась): {n} дн.', { n: r.idle }), 'var(--bad)'];
  const ST = { new: ['на проверке', 'acc'], graded: ['проверено', 'ok'], returned: ['на доработке', 'warn'] };
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><b class="grow c-acc">${esc(r.school)}</b><div class="seg" style="margin:0;width:auto">${['ru', 'uz'].map(l => `<button class="${LANG === l ? 'on' : ''}" data-l="${l}" style="padding:6px 12px">${l.toUpperCase()}</button>`).join('')}</div></div>
    <div class="card accent" style="margin:0 0 12px"><div class="small" style="color:inherit;opacity:.85">${t('Отчёт для родителей')}</div><b style="font-size:22px">${esc(r.first_name)} ${esc(r.last_name || '')}</b>
      <div class="small" style="color:inherit;opacity:.85">${r.group ? esc(r.group) + ' · ' : ''}${t('Уровень')}: ${LVL_NAMES[r.level - 1] || r.level}${r.last_active ? ' · ' + t('последнее занятие {d}', { d: r.last_active }) : ''}</div></div>
    <div class="card row" style="margin:0 0 12px"><span class="dot" style="background:${verdict[1]};width:12px;height:12px;border-radius:50%;display:inline-block"></span><b class="grow" style="margin-left:10px">${verdict[0]}</b>${r.streak ? `<span class="badge warn">🔥 ${r.streak}</span>` : ''}</div>
    <div class="card" style="margin:0 0 12px"><div class="row"><b class="grow">${t('Последние 7 дней')}</b><span class="small">${t('{n} из 7 дней', { n: wk })}</span></div>
      <div class="pbars">${r.days7.map(d => `<div><span class="small">${d.n || ''}</span><i style="height:${d.n / mx * 80 + 4}px;background:${d.n ? 'var(--ok)' : 'var(--line)'}"></i><span class="small">${t(DN[d.dow - 1])}</span></div>`).join('')}</div></div>
    <div class="grid2" style="margin:0 0 12px"><div class="stat"><span>${t('Уроков за 30 дней')}</span><b>${r.m30.lessons}</b></div><div class="stat"><span>${t('Дней с занятиями')}</span><b class="c-ok">${r.m30.days}/30</b></div>
      <div class="stat"><span>${t('Курс пройден')}</span><b>${r.lessons_done}/400</b></div><div class="stat"><span>${t('Слов в повторении')}</span><b>${r.words}</b></div>
      ${r.attend_total ? `<div class="stat"><span>${t('Посещение занятий')}</span><b>${r.attend}/${r.attend_total}</b></div>` : ''}<div class="stat"><span>${t('Ошибок на повторение')}</span><b class="${r.mistakes_due ? 'c-warn' : ''}">${r.mistakes_due}</b></div></div>
    ${r.tests.length ? `<div class="h" style="margin:4px 0 8px">${t('Контрольные')}</div><div class="card tight" style="margin:0 0 12px">${r.tests.map(x => `<div class="item"><div class="grow"><b>${esc(x.title)}</b><div class="small">${x.day}</div></div><span class="badge ${x.score / x.total >= .7 ? 'ok' : x.score / x.total >= .5 ? 'warn' : 'bad'}">${x.score}/${x.total}</span></div>`).join('')}</div>` : ''}
    ${r.tasks.length || r.tasks_missing ? `<div class="h" style="margin:4px 0 8px">${t('Домашние задания')}</div><div class="card tight" style="margin:0 0 12px">${r.tasks.map(x => `<div class="item"><div class="grow"><b>${esc(x.title)}</b><div class="small">${x.day}${x.feedback ? ' · ' + esc(x.feedback) : ''}</div></div><span class="badge ${(ST[x.status] || ST.new)[1]}">${x.score != null ? x.score + ' · ' : ''}${t((ST[x.status] || ST.new)[0])}</span></div>`).join('')}${r.tasks_missing ? `<div class="item"><b class="grow c-bad">${t('Не сдано заданий: {n}', { n: r.tasks_missing })}</b></div>` : ''}</div>` : ''}
    ${r.exams.length ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin:0 0 12px">${r.exams.map(x => `<span class="badge ok">${I('award', 12)} ${t('Сертификат')} ${LVL_NAMES[x - 1]}</span>`).join('')}</div>` : ''}
    <div class="card" style="margin:0 0 12px"><b>${t('Совет')}</b><div class="small" style="margin-top:4px;color:var(--tx)">${r.m30.days >= 20 ? t('Отличная регулярность! Похвалите ребёнка — это лучшая мотивация.') : r.m30.days >= 10 ? t('Хорошо, но лучше заниматься чаще: 10–15 минут каждый день дают больше, чем час раз в неделю.') : t('Занятий мало. Договоритесь о времени: 10 минут английского каждый вечер.')}</div></div>
    <div class="small" style="text-align:center">${t('Данные обновляются сразу. Сохраните эту страницу в закладки.')}</div>`;
  $$('[data-l]', el).forEach(b => b.onclick = () => { setLang(b.dataset.l); localStorage.setItem('lang', b.dataset.l); parentPage(code); });
}
const parentUrl = code => `${SITE_URL}?parent=${code}`;
parentSheet = async function () {
  let r; try { r = await U('parent_link'); } catch (e) { return fail(e); }
  const web = parentUrl(r.code), botl = r.bot ? `https://t.me/${r.bot}?start=p_${r.code}` : '';
  const sh = openSheet(`<div class="bigic" style="--c:var(--ok);margin:4px auto 10px">${I('users', 30)}</div><div class="h2" style="text-align:center">${t('Отчёты родителям')}</div>
    <div class="card" style="margin:12px 0 0"><b>1. ${t('Ссылка на отчёт')}</b><div class="small">${t('Родитель открывает ссылку и в любой момент видит ваши занятия, контрольные и домашку. Работает без бота.')}</div>
      <div class="small sel" style="word-break:break-all;margin:8px 0;color:var(--acc)">${esc(web)}</div><div class="grid2" style="margin:0"><button class="btn sm" id="sw">${I('share', 16)} ${t('Отправить')}</button><button class="btn sm sec" id="pv">${I('eye', 16)} ${t('Посмотреть')}</button></div></div>
    ${botl ? `<div class="card" style="margin:10px 0 0"><b>2. ${t('Отчёты в Telegram от бота')}</b><div class="small">${r.linked ? t('Родитель подключён: каждое воскресенье получает отчёт, а 1-го числа — итоги месяца.') : t('Родитель нажимает ссылку и «Старт» в боте — и получает отчёт каждое воскресенье.')}</div>
      <button class="btn sm sec mt" id="sb">${I('send', 16)} ${t('Отправить ссылку на бота')}</button></div>` : ''}
    <button class="btn ghost mt" id="rs">${t('Сменить ссылку (старая перестанет работать)')}</button>`);
  sh.querySelector('#sw').onclick = () => openShare(web, t('Отчёт о моих занятиях английским'));
  sh.querySelector('#pv').onclick = () => { try { tg.openLink(web); } catch (e) { window.open(web, '_blank'); } };
  const sb = sh.querySelector('#sb'); if (sb) sb.onclick = () => openShare(botl, t('Подключитесь к моим отчётам по английскому'));
  sh.querySelector('#rs').onclick = async () => { if (!(await confirmSheet(t('Сменить ссылку?'), t('Старая ссылка и подключение к боту перестанут работать.'), t('Сменить')))) return; try { await U('parent_reset'); sh.close(); parentSheet(); } catch (e) { fail(e); } };
};
// учитель: ссылка на отчёт ученика для родителя
const _userPage71 = userPage;
userPage = async function (id) {
  await _userPage71(id); const l = $$('.layer').pop(); if (!l || !adminKey()) return; const anchor = l.querySelector('#dmw') || l.querySelector('#pr'); if (!anchor || l.querySelector('#prp')) return;
  anchor.insertAdjacentHTML('afterend', `<button class="btn sec mt" id="prp">${I("link", 18)} ${t("Ссылка на отчёт для родителей")}</button>`);
  l.querySelector('#prp').onclick = async () => {
    try { const r = await A('admin_parent_link', { p_user: id }); const web = parentUrl(r.code);
      const sh = openSheet(`<div class="h2">${t('Отчёт для родителей')}</div><div class="sub">${t('Отправьте эту ссылку родителю. Он увидит занятия, контрольные, домашку и посещаемость ученика.')}</div><div class="card small sel" style="word-break:break-all;color:var(--acc)">${esc(web)}</div>
        ${r.linked ? `<div class="badge ok">${I('check', 12)} ${t('Родитель подключён к боту')}</div>` : ''}<div class="grid2" style="margin:12px 0 0"><button class="btn" id="sw">${I('share', 16)} ${t('Отправить')}</button><button class="btn sec" id="cp">${I('copy', 16)} ${t('Копировать')}</button></div><button class="btn ghost mt" id="pv">${I('eye', 16)} ${t('Посмотреть')}</button>`);
      sh.querySelector('#sw').onclick = () => openShare(web, t('Отчёт о занятиях английским'));
      sh.querySelector('#cp').onclick = () => copyText(web);
      sh.querySelector('#pv').onclick = () => { try { tg.openLink(web); } catch (e) { window.open(web, '_blank'); } };
    } catch (e) { fail(e); }
  };
};
// отчёт за месяц: ссылка для родителей прямо отсюда
const _monthReport71 = monthReport;
monthReport = async function () {
  await _monthReport71(); const l = $$('.layer').pop(); if (!l) return;
  const add = () => { if (l.querySelector('#plink')) return; const b = l.body.querySelector('#snd') || l.body.querySelector('button.btn.sec'); if (!b) return;
    b.insertAdjacentHTML('afterend', `<button class="btn sec mt" id="plink">${I('share', 18)} ${t('Ссылка на отчёт для родителей')}</button>`); l.querySelector('#plink').onclick = parentSheet; };
  add(); setTimeout(add, 800);
};

// ---------- главная: быстрые кнопки «Отметиться» и «Викторина» ----------
const _drawExtras2_71 = drawExtras2;
drawExtras2 = async function () {
  const p = _drawExtras2_71(); const x7 = $('#x7');
  if (x7 && S.user.role !== 'teacher' && !x7.querySelector('#cls7')) x7.querySelector('.tiles').insertAdjacentHTML('beforebegin', `<div class="grid2" id="cls7" style="margin:0 0 10px"><button class="btn sec" onclick="attendScan()">${I('qr', 18)} ${t('Отметиться')}</button><button class="btn sec" onclick="quizJoin()">${I('trophy', 18)} ${t('Викторина')}</button></div>`);
  return p;
};
// вкладка «Группа»: кнопки видны всегда, даже без группы
groupTab = (function (orig) { return async function () { await orig(); if (S.user.role === 'teacher' || $('#main .grid2 [onclick="quizJoin()"]')) return; const m = $('#main'); if (m) m.insertAdjacentHTML('afterbegin', `<div class="grid2" style="margin:12px 14px 0"><button class="btn sec sm" onclick="attendScan()">${I('qr', 16)} ${t('Отметиться')}</button><button class="btn sec sm" onclick="quizJoin()">${I('trophy', 16)} ${t('Викторина')}</button></div>`); }; })(groupTab);

// ---------- учитель: чат с ИИ ----------
const _tAI71 = tAI;
tAI = async function () {
  if (TAI !== 'chat') { await _tAI71(); const seg = $('#tb .seg'); if (seg && !seg.querySelector('[data-c71]')) seg.insertAdjacentHTML('afterbegin', `<button data-c71 onclick="TAI='chat';H.sel();teach()">${t('Спросить ИИ')}</button>`); return; }
  const c = await A('admin_ai_cfg'); if (!live('ai')) return;
  const seg = `<div class="seg"><button class="on">${t('Спросить ИИ')}</button>${[['cfg', 'Настройки'], ['gen', 'Создать тест'], ['plan', 'План урока']].map(([k, n]) => `<button onclick="TAI='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
  if (!c.has_key) return TB(seg + `<div class="card">${t('Сначала подключите ИИ во вкладке «Настройки».')}</div>`);
  let log = []; try { log = JSON.parse(localStorage.getItem('tAIchat') || '[]'); } catch (e) {}
  let busy = false;
  const draw = () => {
    TB(seg + `<div class="wrap"><div class="simchat" id="tch">${log.length ? log.map(m => m.r === 'u' ? `<div class="sbub me">${esc(m.t)}</div>` : `<div class="sbub"><div class="nm">AI</div>${mdLite(m.t)}</div>`).join('') : `<div class="center" style="padding:20px 0"><div class="bigic">${I('sparkle', 30)}</div><b>${t('Ваш помощник учителя')}</b><div class="sub">${t('Спросите о методике, грамматике, идеях для урока, как объяснить тему или что ответить родителям.')}</div></div>`}${busy ? `<div class="sbub">${aiDots()}</div>` : ''}</div>
      <div class="chips" style="padding:8px 0">${['Как объяснить Present Perfect подростку?', 'Идеи для разминки на 5 минут', 'Как мотивировать ученика, который пропускает?', 'Напиши сообщение родителям об успехах'].map(q => `<button data-q="${esc(t(q))}">${t(q)}</button>`).join('')}</div>
      <textarea id="tq" rows="3" placeholder="${t('Ваш вопрос…')}"></textarea><div class="grid2" style="margin:8px 0 0"><button class="btn" id="ts">${I('send', 18)} ${t('Спросить')}</button><button class="btn ghost" id="tn">${I('refresh', 18)} ${t('Новый чат')}</button></div></div>`);
    const send = async q => {
      q = (q || '').trim(); if (!q || busy) return; log.push({ r: 'u', t: q }); busy = true; draw();
      const hist = log.slice(-10, -1).map(m => (m.r === 'u' ? 'Teacher: ' : 'Assistant: ') + m.t).join('\n\n').slice(-3500);
      try { const a = await aiTeacher('chat', (hist ? 'Previous conversation:\n' + hist + '\n\n' : '') + 'Teacher: ' + q); log.push({ r: 'm', t: a }); }
      catch (e) { log.pop(); toast(aiErr(e)); }
      busy = false; try { localStorage.setItem('tAIchat', JSON.stringify(log.slice(-30))); } catch (e) {} if (live('ai') && TAI === 'chat') draw();
    };
    $('#ts').onclick = () => send($('#tq').value);
    $('#tn').onclick = () => { log = []; localStorage.removeItem('tAIchat'); draw(); };
    $$('#tb [data-q]').forEach(b => b.onclick = () => send(b.dataset.q));
  };
  draw();
};
