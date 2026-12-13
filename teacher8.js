// ================= v8: учитель — бот, аналитика, баллы на уроке, слайды, рабочий лист, проверка голоса ИИ; страница школы; несколько детей у родителя =================
let TAN = 'risk';
teach = async function () {
  if (!adminKey()) return V(`<div class="center" style="padding:80px 20px"><div class="bigic">${I('shield', 34)}</div><b>${t('Нужен пароль учителя')}</b><button class="btn" style="max-width:260px" onclick="teacherLogin()">${t('Ввести пароль')}</button></div>`);
  if (!S.L) await loadLessons().then(L => S.L = L);
  ensureQR();
  if (!S.who) { try { S.who = await A('admin_whoami'); } catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); toast(t('Пароль учителя изменился, войдите снова')); return teach(); } S.who = { main: true, name: '' }; } }
  const tabs = [['over', 'chart', 'Обзор'], ['users', 'users', 'Ученики'], ['groups', 'layers', 'Группы'], ['cls', 'qr', 'Класс'], ['an', 'activity', 'Аналитика'], ['lessons', 'book', 'Уроки'], ['hw', 'file', 'Задания'], ['school', 'school', 'Школа'], ['ai', 'sparkle', 'ИИ'], ['bot', 'send', 'Бот'], ['dm', 'mail', 'Сообщения']];
  if (S.who.main) tabs.push(['staff', 'shield', 'Учителя']);
  V(`<div class="wrap row"><h1 class="h1 grow">${t('Учитель')}</h1><span class="small">${esc(t(S.who.name))}</span></div><div class="chips" style="margin-top:10px;position:sticky;top:0;z-index:5;padding:6px 14px">${tabs.map(([k, ic, n]) => `<button class="${TT === k ? 'on' : ''} row" style="gap:6px;display:flex" onclick="TT='${k}';H.sel();teach()">${I(ic, 15)}${t(n)}${k === 'dm' && S.dmUnread ? ` <span class="badge bad" style="padding:0 6px">${S.dmUnread}</span>` : ''}</button>`).join('')}</div><div id="tb">${skel(3)}</div>`);
  try { await ({ over: tOver, users: tUsers, groups: tGroups, lessons: tLessons, hw: tHw, cls: tClass, dm: tDm, staff: tStaff, school: tSchool, ai: tAI, an: tAnalytics, bot: tBot })[TT](); }
  catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); S.who = null; toast(t('Пароль учителя изменился, войдите снова')); teach(); } else TB(`<div class="card">${esc(e.message)}</div>`); }
  A('admin_dm_unread').then(r => { S.dmUnread = r.n; }).catch(() => {});
};

// ---------- Бот ----------
async function tBot() {
  const r = await A('admin_bot_status'); if (!live('bot')) return;
  const fnUrl = `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1/tg-bot`;
  if (r.name) S.botName = r.name;
  if (!r.enabled) {
    TB(`<div class="card accent"><b style="font-size:17px">${t('Подключите Telegram-бота')}</b><div class="small" style="color:inherit;opacity:.88">${t('Бот напоминает о занятиях и домашке, повторяет с учениками слова, даёт мини-тесты, отвечает как ИИ-учитель и присылает отчёты родителям.')}</div></div>
      ${S.who.main ? `<div class="card"><b>${t('Как подключить')}</b><ol class="small" style="color:var(--tx);padding-left:18px;margin:8px 0;line-height:1.6">
          <li>${t('Сначала создайте функцию «tg-bot» в Supabase (инструкция в архиве обновления).')}</li>
          <li>${t('В Telegram откройте @BotFather → /newbot → придумайте имя → скопируйте токен.')}</li>
          <li>${t('Вставьте токен сюда сами и нажмите «Подключить». Никому его не отправляйте.')}</li></ol>
        <label>${t('Токен бота')}</label><input id="bt" type="password" autocomplete="off" placeholder="123456789:AA…">
        <button class="btn mt" id="bs">${I('send', 18)} ${t('Подключить')}</button>
        <div class="small" style="margin-top:8px">${t('Токен хранится только в базе. Приложение и ученики его не видят.')}</div></div>
        ${!r.net ? `<div class="card warn small">${t('В Supabase не включено расширение pg_net: Database → Extensions → pg_net → Enable.')}</div>` : ''}` : `<div class="card small">${t('Подключить бота может только главный учитель.')}</div>`}`);
    const bs = $('#bs'); if (bs) bs.onclick = async () => { const tok = $('#bt').value.trim(); if (!tok) return toast(t('Вставьте токен')); bs.disabled = true; bs.innerHTML = aiDots();
      try { await A('admin_bot_setup', { p_token: tok, p_fn_url: fnUrl, p_app_url: SITE_URL }); $('#bt').value = ''; toast(t('Бот подключён. Проверяем…'), true); setTimeout(() => live('bot') && teach(), 2500); } catch (e) { fail(e); bs.disabled = false; bs.innerHTML = `${I('send', 18)} ${t('Подключить')}`; } };
    return;
  }
  const ok = r.webhook && !r.error, errFresh = r.error && r.error_at && (Date.now() / 1000 - r.error_at) < 3600;
  TB(`<div class="card ${ok || !errFresh ? '' : 'warn'}"><div class="row"><div class="ibox" style="--c:${ok || !errFresh ? 'var(--ok)' : 'var(--warn)'}">${I(ok || !errFresh ? 'checkc' : 'zap', 22)}</div><div class="grow"><b style="font-size:17px">${r.name ? '@' + esc(r.name) : t('Бот подключён')}</b>
        <div class="small">${!r.webhook ? t('Ждём ответ Telegram… обновите через несколько секунд') : errFresh ? t('Ошибка: {e}', { e: r.error }) : t('Работает. Сообщений в очереди: {n}', { n: r.pending || 0 })}</div></div><button class="iconbtn press" onclick="teach()">${I('refresh', 18)}</button></div>
      ${errFresh && /401|403|404|Unauthorized|Not Found/i.test(r.error || '') ? `<div class="small" style="margin-top:8px;color:var(--tx)">${t('Проверьте: функция «tg-bot» создана и опубликована (Deploy), а «Enforce JWT verification» выключен.')}</div>` : ''}</div>
    <div class="grid2" style="margin:0 14px 12px"><div class="stat"><span>${t('Учеников в боте')}</span><b>${r.students}</b></div><div class="stat"><span>${t('Родителей в боте')}</span><b>${r.parents}</b></div></div>
    ${r.name ? `<div class="card"><b>${t('Ссылка на бота')}</b><div class="small sel" style="color:var(--acc);margin:6px 0">https://t.me/${esc(r.name)}</div><div class="grid2" style="margin:0"><button class="btn sm" id="sh">${I('share', 16)} ${t('Отправить')}</button><button class="btn sm sec" id="cp">${I('copy', 16)} ${t('Копировать')}</button></div></div>` : ''}
    <div class="card"><b>${t('Что делает бот')}</b><div class="small" style="color:var(--tx);line-height:1.6;margin-top:6px">• ${t('напоминает о занятии, домашке и серии')}<br>• ${t('слова на повторение и мини-тест прямо в чате')}<br>• ${t('ИИ-учитель: отвечает текстом и на голосовые')}<br>• ${t('отметка на занятии по QR-коду')}<br>• ${t('родителям — отчёт каждое воскресенье')}<br>• ${t('заявки на пробный урок приходят вам')}</div></div>
    <div class="card"><b>${t('Канал школы')}</b><div class="small">${t('Бот будет публиковать в канал слово дня (08:00) и итоги недели (воскресенье). Добавьте бота в канал администратором и укажите имя канала.')}</div>
      <div class="row" style="gap:8px;margin-top:8px"><input id="ch" placeholder="@my_school" value="${esc(r.channel || '')}" style="flex:1"><button class="btn sm" id="chs" style="width:auto">${t('Сохранить')}</button></div></div>
    ${S.who.main ? `<div class="card"><b>${t('Сменить токен')}</b><div class="small">${t('Если токен попал к посторонним: в @BotFather → /revoke получите новый и вставьте здесь.')}</div><div class="row" style="gap:8px;margin-top:8px"><input id="bt" type="password" autocomplete="off" placeholder="123456789:AA…" style="flex:1"><button class="btn sm" id="bs" style="width:auto">${t('Обновить')}</button></div>
      <button class="btn ghost sm mt" id="off">${t('Отключить бота')}</button></div>` : ''}`);
  const link = r.name ? `https://t.me/${r.name}` : '';
  if ($('#sh')) $('#sh').onclick = () => openShare(link, t('Наш бот для занятий английским'));
  if ($('#cp')) $('#cp').onclick = () => copyText(link);
  $('#chs').onclick = async () => { try { await A('admin_channel_set', { p_ch: $('#ch').value }); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
  const bs = $('#bs'); if (bs) bs.onclick = async () => { const tok = $('#bt').value.trim(); if (!tok) return; try { await A('admin_bot_setup', { p_token: tok, p_fn_url: fnUrl, p_app_url: SITE_URL }); $('#bt').value = ''; toast(t('Токен обновлён'), true); setTimeout(() => live('bot') && teach(), 2500); } catch (e) { fail(e); } };
  const off = $('#off'); if (off) off.onclick = async () => { if (!(await confirmSheet(t('Отключить бота?'), t('Напоминания и отчёты перестанут приходить.'), t('Отключить'), true))) return; try { await A('admin_bot_off'); teach(); } catch (e) { fail(e); } };
}

// ---------- Аналитика ----------
async function tAnalytics() {
  const seg = `<div class="seg">${[['risk', 'Риск ухода'], ['hours', 'Часы'], ['rate', 'Оценки занятий']].map(([k, n]) => `<button class="${TAN === k ? 'on' : ''}" onclick="TAN='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
  if (TAN === 'risk') {
    const r = await A('admin_risk'); if (!live('an')) return;
    TB(seg + `<div class="card small">${t('Ученики, которые реже занимаются, чем раньше, давно не заходили или не сдали домашку. Чем выше процент — тем выше риск, что ученик бросит.')}</div>
      ${r.items.length ? `<div class="card tight">${r.items.map(x => `<div class="item"><div class="grow press" onclick="userPage(${x.id})"><b>${esc(x.first_name)} ${esc(x.last_name || '')}</b><div class="small">${x.group_name ? esc(x.group_name) + ' · ' : ''}${x.idle >= 99 ? '' : t('не заходил {n} дн.', { n: x.idle }) + ' · '}${t('неделя: {a}, раньше: {b}', { a: x.w1, b: Math.round(x.w2 / 2) })}</div></div>
        <span class="badge ${x.score >= 70 ? 'bad' : 'warn'}">${x.score}%</span>${x.has_tg ? `<button class="iconbtn press" data-n="${x.id}" style="margin-left:6px">${I('bell', 16)}</button>` : ''}</div>`).join('')}</div>` : `<div class="card center" style="gap:6px"><div class="bigic" style="--c:var(--ok)">${I('checkc', 30)}</div><b>${t('Все занимаются стабильно')}</b></div>`}`);
    $$('[data-n]').forEach(b => b.onclick = async () => { try { const x = await A('admin_nudge', { p_user: +b.dataset.n }); toast(x.sent ? t('Напоминание отправлено') : t('Бот не подключён или ученик не запускал бота'), !!x.sent); if (x.sent) b.disabled = true; } catch (e) { fail(e); } });
  } else if (TAN === 'hours') {
    const g = await A('admin_groups'); S.tgroups = g.groups; const r = await A('admin_hours', { p_group: S.anGroup ? +S.anGroup : null }); if (!live('an')) return;
    const M = {}; let mx = 1; r.cells.forEach(([d, h, n]) => { M[d + '_' + h] = n; mx = Math.max(mx, n); });
    const DN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], hrs = []; for (let h = 6; h <= 23; h++) hrs.push(h);
    let best = null; r.cells.forEach(c => { if (!best || c[2] > best[2]) best = c; });
    TB(seg + `<div class="wrap"><select id="hg" class="selx">${groupOptions(S.anGroup)}</select></div>
      <div class="card"><b>${t('Когда ученики занимаются')}</b><div class="small">${t('За последние 30 дней. Чем темнее клетка — тем больше занятий.')}${best ? ' ' + t('Пик: {d}, {h}:00.', { d: t(DN[best[0] - 1]), h: best[1] }) : ''}</div>
        <div class="hmap" style="margin-top:10px"><div></div>${DN.map(d => `<div class="small" style="text-align:center">${t(d)}</div>`).join('')}${hrs.map(h => `<div class="small">${h}</div>${[1, 2, 3, 4, 5, 6, 7].map(d => { const n = M[d + '_' + h] || 0; return `<i title="${n}" style="background:${n ? `color-mix(in srgb, var(--acc) ${Math.round(15 + n / mx * 85)}%, transparent)` : 'var(--line)'}"></i>`; }).join('')}`).join('')}</div>
        <div class="small" style="margin-top:8px">${t('Совет: ставьте напоминания и дедлайны домашки за час до пика.')}</div></div>`);
    $('#hg').onchange = () => { S.anGroup = $('#hg').value; teach(); };
  } else {
    const r = await A('admin_rates'); if (!live('an')) return;
    TB(seg + `<div class="card row"><div class="grow"><b>${t('Средняя оценка за 30 дней')}</b><div class="small">${t('Ученики оценивают занятие анонимно после отметки по QR-коду.')}</div></div><b style="font-size:30px" class="c-warn">${r.avg ? (+r.avg).toFixed(1) + '★' : '—'}</b></div>
      ${r.items.map(x => `<div class="card"><div class="row"><b class="grow">${x.group_name ? esc(x.group_name) : t('Все ученики')} · ${x.day}</b><span class="badge warn">${x.avg}★ · ${x.n}</span></div>${x.comments.length ? `<div class="small" style="margin-top:6px;color:var(--tx)">${x.comments.map(c => '«' + esc(c) + '»').join('<br>')}</div>` : ''}</div>`).join('') || `<div class="sub wrap">${t('Оценок пока нет')}</div>`}`);
  }
}

// ---------- Класс: баллы активности, слайды, рабочий лист ----------
const _tClass8 = tClass;
tClass = async function () {
  await _tClass8(); if (!live('cls')) return; const tb = $('#tb'); if (!tb) return;
  if (TCL === 'att' && S.attSessions) {
    const cards = $$('#tb > .card').slice(1);
    cards.forEach((c, i) => { const s = S.attSessions[i]; if (!s || !s.came || !s.came.length) return;
      c.insertAdjacentHTML('beforeend', `<button class="btn sm ghost mt" data-pts="${s.id}">${I('plus', 14)} ${t('Баллы активности')}</button>`); });
    $$('[data-pts]', tb).forEach(b => b.onclick = () => pointsSheet(+b.dataset.pts));
  }
  tb.insertAdjacentHTML('beforeend', `<div class="h">${t('Для урока')}</div><div class="grid2" style="margin:0 14px 14px">
    <button class="tile press" id="sl8"><div class="ibox" style="--c:#2E7CF6">${I('frame', 20)}</div><b>${t('Слайды слов')}</b><span class="small">${t('для показа экрана')}</span></button>
    <button class="tile press" id="ws8"><div class="ibox" style="--c:#12B886">${I('file', 20)}</div><b>${t('Рабочий лист')}</b><span class="small">${t('картинка для печати')}</span></button>
    <button class="tile press" id="au8"><div class="ibox" style="--c:#F5A524">${I('swords', 20)}</div><b>${t('Аукцион грамматики')}</b><span class="small">${t('игра командами')}</span></button>
    <button class="tile press" id="cr8"><div class="ibox" style="--c:#E8590C">${I('smile', 20)}</div><b>${t('Крокодил')}</b><span class="small">${t('объясни слово')}</span></button></div>`);
  $('#sl8').onclick = () => pickLesson(slides);
  $('#ws8').onclick = () => pickLesson(worksheet);
  $('#au8').onclick = grammarAuction; $('#cr8').onclick = crocodile;
};
async function pointsSheet(sid) {
  const sh = openSheet(`<div class="h2">${t('Баллы активности')}</div><div class="small">${t('Ставьте плюс за хороший ответ на уроке. Каждый плюс даёт ученику 1 кристалл.')}</div><div id="pl">${skel(3, 50)}</div>`);
  const draw = r => { sh.querySelector('#pl').innerHTML = `<div class="card tight" style="margin:10px 0 0">${r.items.map(x => `<div class="item"><b class="grow">${esc(x.first_name)} ${esc(x.last_name || '')}</b><button class="iconbtn press" data-d="${x.id}:-1">−</button><b style="min-width:34px;text-align:center;font-size:18px">${x.pts}</b><button class="iconbtn press" data-d="${x.id}:1" style="color:var(--ok)">${I('plus', 18)}</button></div>`).join('')}</div>`;
    $$('[data-d]', sh).forEach(b => b.onclick = async () => { const [u, d] = b.dataset.d.split(':').map(Number); H.tap(); try { draw(await A('admin_points', { p_session: sid, p_user: u, p_delta: d })); } catch (e) { fail(e); } }); };
  try { draw(await A('admin_points', { p_session: sid, p_user: null, p_delta: 0 })); } catch (e) { fail(e); sh.close(); }
}
function pickLesson(fn) {
  let lv = S.plv || 1;
  const sh = openSheet(`<div class="h2">${t('Выберите тему')}</div><div class="chips" style="padding:0 0 8px" id="lvs"></div><div id="chs"></div>`);
  const draw = () => { sh.querySelector('#lvs').innerHTML = S.L.levels.map(l => `<button class="${l.id === lv ? 'on' : ''}" data-l="${l.id}">${LVL_NAMES[l.id - 1] || l.id}</button>`).join('');
    sh.querySelector('#chs').innerHTML = `<div class="card tight" style="margin:0">${S.L.levels[lv - 1].chapters.map((c, i) => `<div class="item press" data-c="${i}"><b class="grow">${esc(c.title)}</b><span class="small">${c.words.length}</span></div>`).join('')}</div>`;
    $$('[data-l]', sh).forEach(b => b.onclick = () => { lv = +b.dataset.l; draw(); });
    $$('[data-c]', sh).forEach(b => b.onclick = () => { const c = S.L.levels[lv - 1].chapters[+b.dataset.c]; sh.close(); fn(c, lv); }); };
  draw();
}
function slides(ch) {
  const W = ch.words; let i = -1, hide = false;
  const ov = document.createElement('div'); ov.className = 'slides'; document.body.appendChild(ov);
  try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } catch (e) {}
  const close = () => { ov.remove(); document.removeEventListener('keydown', key); try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {} };
  const draw = () => { const w = W[i];
    ov.innerHTML = `<button class="sx" id="x">${I('x', 26)}</button><div class="sbody">${i < 0 ? `<div class="stitle">${esc(ch.title)}</div><div class="ssub">${W.length} ${t('слов')}</div>` : `<div class="sword">${esc(w.en)}</div><div class="ssub" style="visibility:${hide ? 'hidden' : 'visible'}">${esc(w.ru)}</div>`}</div>
      <div class="snav"><button id="pv">${I('left', 28)}</button><span>${i + 1}/${W.length}</span><button id="hd">${I('eye', 24)}</button>${i >= 0 ? `<button id="sp">${I('volume', 24)}</button>` : ''}<button id="nx">${I('right', 28)}</button></div>`;
    ov.querySelector('#x').onclick = close; ov.querySelector('#pv').onclick = () => go(-1); ov.querySelector('#nx').onclick = () => go(1);
    ov.querySelector('#hd').onclick = () => { hide = !hide; draw(); }; const sp = ov.querySelector('#sp'); if (sp) sp.onclick = () => speak(W[i].en); };
  const go = d => { i = Math.max(-1, Math.min(W.length - 1, i + d)); draw(); if (i >= 0 && d > 0) speak(W[i].en); };
  const key = e => { if (e.key === 'ArrowRight' || e.key === ' ') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key); draw();
}
function worksheet(ch, lv) {
  const W = shuffleArr(ch.words.slice()).slice(0, 10), R = shuffleArr(W.slice());
  const c = document.createElement('canvas'); c.width = 1240; c.height = 1754; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#111'; x.textBaseline = 'alphabetic';
  const F = (w, s) => `${w} ${s}px Manrope, Arial, sans-serif`;
  x.font = F(800, 46); x.fillText(ch.title, 90, 140); x.font = F(500, 26); x.fillStyle = '#555'; x.fillText(`${LVL_NAMES[lv - 1] || ''} · Teacher AJ`, 90, 185);
  x.fillText(t('Имя') + ': ______________________    ' + t('Дата') + ': ____________', 90, 245);
  x.fillStyle = '#111'; x.font = F(700, 32); x.fillText('1. ' + t('Соедините слово и перевод'), 90, 330);
  x.font = F(500, 30); W.forEach((w, k) => { const y = 390 + k * 52; x.fillText(`${k + 1}. ${w.en}`, 110, y); x.fillText(`${String.fromCharCode(97 + k)}) ${R[k].ru}`, 650, y); });
  let y0 = 390 + W.length * 52 + 70; x.font = F(700, 32); x.fillText('2. ' + t('Переведите на английский'), 90, y0);
  x.font = F(500, 30); shuffleArr(W.slice()).slice(0, 5).forEach((w, k) => { const y = y0 + 60 + k * 64; x.fillText(`${k + 1}. ${w.ru} — `, 110, y); x.fillRect(560, y + 6, 560, 2); });
  y0 += 60 + 5 * 64 + 50; x.font = F(700, 32); x.fillText('3. ' + t('Составьте 3 предложения с новыми словами'), 90, y0);
  for (let k = 0; k < 3; k++) x.fillRect(110, y0 + 70 + k * 70, 1010, 2);
  x.font = F(500, 22); x.fillStyle = '#888'; x.fillText(t('Ответы к заданию 1') + ': ' + W.map((w, k) => `${k + 1}-${String.fromCharCode(97 + R.indexOf(w))}`).join('  '), 90, 1700);
  const url = c.toDataURL('image/png');
  openSheet(`<div class="h2">${t('Рабочий лист')}</div><img src="${url}" style="width:100%;border-radius:10px;border:1px solid var(--line);-webkit-touch-callout:default;user-select:auto"><div class="small">${t('Ответы — мелко внизу листа, их можно отрезать.')}</div>
    <div class="grid2" style="margin:10px 0 0"><a class="btn" download="worksheet.png" href="${url}">${I('file', 18)} ${t('Скачать')}</a><button class="btn sec" id="nw">${I('refresh', 18)} ${t('Другой вариант')}</button></div>`).querySelector('#nw').onclick = () => { $$('.sheet').pop().close(); worksheet(ch, lv); };
}

// ---------- проверка голосовой домашки ИИ ----------
const _gradeSheet8 = gradeSheet;
gradeSheet = async function (id) {
  await _gradeSheet8(id); const sh = $$('.sheet').pop(); if (!sh) return; const s = (S.subs || []).find(x => x.id === id);
  if (!s || !s.has_audio || !AI_ON() || sh.querySelector('#aia')) return;
  const lbl = sh.querySelector('label'); if (!lbl) return;
  lbl.insertAdjacentHTML('beforebegin', `<button class="btn ghost sm" id="aia" style="margin-top:10px">${I('headphones', 16)} ${t('ИИ послушает запись')}</button><div id="aiaq"></div>`);
  const b = sh.querySelector('#aia'); b.onclick = async () => { b.disabled = true; b.innerHTML = aiDots();
    try { const r = await A('admin_ai_audio', { p_sub: id }); let a = null;
      for (let i = 0; i < 80 && !a; i++) { await sleep(i < 4 ? 1200 : 1800); const g = await A('admin_ai_get', { p_id: r.id }); if (g.status === 'ok') a = g.text; else if (g.status === 'error') throw new Error(g.text); }
      if (!a) throw new Error(t('ИИ не ответил. Попробуйте ещё раз.'));
      sh.querySelector('#aiaq').innerHTML = `<div class="card aiout" style="margin:10px 0 0">${mdLite(a)}</div>`;
      const m = a.match(/(?:Оценка|Score|Baho)[^0-9]{0,12}(\d{1,3})/i), sc = sh.querySelector('#sc') || sh.querySelector('input[type=number]'); if (m && sc) sc.value = Math.min(100, +m[1]);
      b.remove(); }
    catch (e) { toast(aiErr(e)); b.disabled = false; b.innerHTML = `${I('headphones', 16)} ${t('ИИ послушает запись')}`; } };
};

// ---------- страница школы: редактирование (вкладка «Школа» → «Сертификат») ----------
const _tSchool8 = tSchool;
tSchool = async function () {
  await _tSchool8(); if (TSC !== 'cert' || !live('school')) return;
  let p = {}; try { p = await rpc('school_page'); } catch (e) {}
  const url = `${SITE_URL}?school=1`;
  $('#tb').insertAdjacentHTML('beforeend', `<div class="card"><b>${t('Страница школы')}</b><div class="small">${t('Публичная страница для новых учеников: о школе, онлайн-группы и расписание, учителя, кнопка записи на пробный урок.')}</div>
    <label>${t('О школе')}</label><textarea id="sa" rows="3">${esc(p.about || '')}</textarea><label>${t('Телефон')}</label><input id="sp" value="${esc(p.phone || '')}" placeholder="+998 90 123 45 67">
    <div class="grid2" style="margin:12px 0 0"><button class="btn sm" id="ss">${t('Сохранить')}</button><button class="btn sm sec" id="so">${I('link', 16)} ${t('Открыть')}</button></div><button class="btn ghost sm mt" id="sc">${I('copy', 16)} ${t('Копировать ссылку')}</button></div>`);
  $('#ss').onclick = async () => { try { await A('admin_school_set', { p_about: $('#sa').value, p_phone: $('#sp').value, p_address: '' }); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
  $('#so').onclick = () => { try { tg.openLink(url); } catch (e) { window.open(url, '_blank'); } };
  $('#sc').onclick = () => copyText(url);
};
async function schoolPage() {
  setLang(localStorage.getItem('lang') || (/^uz/.test(navigator.language) ? 'uz' : 'ru')); applyTheme('light');
  app.innerHTML = `<main class="view" style="padding:calc(20px + env(safe-area-inset-top)) 16px 40px" id="sp">${skel(4, 90)}</main>`;
  let r = null; try { r = await rpc('school_page'); } catch (e) {} const el = $('#sp'); if (!el) return;
  if (!r) { el.innerHTML = `<div class="sub">${t('Нет связи с сервером. Проверьте интернет.')}</div>`; return; }
  const DN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], sched = s => (s || []).map(x => `${t(DN[(x.d || x.day || 1) - 1])} ${x.t || x.time || ''}`).join(', ');
  const bot = r.bot ? `https://t.me/${r.bot}` : '';
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><b class="grow c-acc">Teacher AJ</b><div class="seg" style="margin:0;width:auto">${['ru', 'uz'].map(l => `<button class="${LANG === l ? 'on' : ''}" data-l="${l}" style="padding:6px 12px">${l.toUpperCase()}</button>`).join('')}</div></div>
    <div class="card accent" style="margin:0 0 12px"><b style="font-size:26px">${esc(r.school)}</b><div style="margin-top:4px;opacity:.9">${I('wifi', 14)} ${t('Все уроки онлайн — учитесь из любой точки')}</div>${r.about ? `<div style="margin-top:8px;opacity:.92;white-space:pre-wrap">${esc(r.about)}</div>` : ''}</div>
    <div class="grid3" style="margin:0 0 12px"><div class="stat" style="text-align:center"><b>${r.students}</b><span>${t('учеников')}</span></div><div class="stat" style="text-align:center"><b>${r.lessons}</b><span>${t('уроков пройдено')}</span></div><div class="stat" style="text-align:center"><b>${r.certs}</b><span>${t('сертификатов')}</span></div></div>
    ${r.groups.length ? `<div class="h" style="margin:4px 0 8px">${t('Группы и расписание')}</div><div class="card tight" style="margin:0 0 12px">${r.groups.map(g => `<div class="item"><div class="grow"><b>${esc(g.name)}</b><div class="small">${esc(sched(g.schedule)) || t('расписание уточняйте')}</div></div><span class="small">${g.n} ${t('уч.')}</span></div>`).join('')}</div>` : ''}
    ${r.teachers.length ? `<div class="h" style="margin:4px 0 8px">${t('Учителя')}</div><div class="card" style="margin:0 0 12px">${r.teachers.map(n => `<div>${I('user', 14)} ${esc(n)}</div>`).join('')}</div>` : ''}
    <div class="card" style="margin:0 0 12px"><b>${t('Что внутри')}</b><div class="small" style="color:var(--tx);line-height:1.6;margin-top:6px">• ${t('400 уроков от A1 до C2 и подготовка к IELTS')}<br>• ${t('ИИ-учитель: проверка текстов и разговорная практика')}<br>• ${t('Telegram-бот: слова, тесты, напоминания')}<br>• ${t('отчёты для родителей')}</div></div>
    ${r.phone ? `<div class="card" style="margin:0 0 12px">${r.phone ? `<a href="tel:${esc(r.phone.replace(/\s/g, ''))}" class="row c-acc" style="gap:8px">${I('chat', 16)} ${esc(r.phone)}</a>` : ''}</div>` : ''}
    ${bot ? `<a class="btn" href="${bot}?start=trial">${I('send', 18)} ${t('Записаться на пробный урок')}</a>` : ''}`;
  $$('[data-l]', el).forEach(b => b.onclick = () => { setLang(b.dataset.l); localStorage.setItem('lang', b.dataset.l); schoolPage(); });
}

// ---------- родитель: портфолио, пробный IELTS, несколько детей ----------
const _parentPage8 = parentPage;
parentPage = async function (code) {
  await _parentPage8(code); const el = $('#pp'); if (!el) return;
  let r = null; try { r = await rpc('parent_view', { p_code: code }); } catch (e) {} if (!r || !r.ok) return;
  let kids = []; try { kids = JSON.parse(localStorage.getItem('pkids') || '[]'); } catch (e) {}
  kids = kids.filter(k => k.code !== code); kids.unshift({ code, name: r.first_name }); kids = kids.slice(0, 6); localStorage.setItem('pkids', JSON.stringify(kids));
  const top = el.querySelector('.card.accent');
  if (kids.length > 1 && top) top.insertAdjacentHTML('beforebegin', `<div class="chips" style="padding:0 0 10px">${kids.map(k => `<button class="${k.code === code ? 'on' : ''}" data-k="${esc(k.code)}">${esc(k.name)}</button>`).join('')}</div>`);
  $$('[data-k]', el).forEach(b => b.onclick = () => { history.replaceState(null, '', `?parent=${b.dataset.k}`); parentPage(b.dataset.k); });
  const tip = [...el.querySelectorAll('.card')].pop(); const KN = { essay: 'Эссе', diary: 'Дневник', story: 'История', speak: 'Говорение', mock: 'Пробный IELTS' };
  const extra = `${r.mock || r.diary_days ? `<div class="grid2" style="margin:0 0 12px">${r.mock ? `<div class="stat"><span>${t('Пробный IELTS')}</span><b>${(+r.mock.overall).toFixed(1)}</b><div class="small">${r.mock.day}</div></div>` : ''}${r.diary_days ? `<div class="stat"><span>${t('Дневник на английском')}</span><b>${r.diary_days}</b><div class="small">${t('записей за 30 дней')}</div></div>` : ''}</div>` : ''}
    ${r.portfolio && r.portfolio.length ? `<div class="h" style="margin:4px 0 8px">${t('Портфолио')}</div>${r.portfolio.map(x => `<details class="card" style="margin:0 0 8px"><summary class="row"><span class="badge">${t(KN[x.kind] || x.kind)}</span><b class="grow" style="margin-left:8px">${esc(x.title)}</b><span class="small">${x.day}</span></summary><div style="white-space:pre-wrap;margin-top:8px">${esc(x.content)}</div></details>`).join('')}` : ''}
    <div class="card small" style="margin:0 0 12px">${t('Есть ещё ребёнок в школе? Откройте его ссылку на этом же телефоне — дети появятся сверху переключателем.')}</div>`;
  if (tip) tip.insertAdjacentHTML('afterend', extra);
};

// ---------- ссылки: школа по ссылке, QR через бота ----------
const _boot8 = boot;
boot = async function () {
  if (urlParam('school')) return schoolPage();
  await _boot8();
  rpc('bot_info').then(r => { if (r && r.name) S.botName = r.name; }).catch(() => {});
};
const _qrLink8 = qrLink;
qrLink = function (kind, v, extra) { return S.botName ? `https://t.me/${S.botName}?start=${kind}_${v}` : _qrLink8(kind, v, extra); };
const _parseQR8 = parseQR;
parseQR = function (s) { const m = String(s || '').match(/[?&]start=(att|q)_([A-Za-z0-9]+)/); return m ? { k: m[1], v: m[2] } : _parseQR8(s); };
