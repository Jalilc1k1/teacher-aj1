// ================= v7: учитель — ИИ, школа (оплата, заявки, рассылка, клуб, банк заданий, сертификат), фото-домашка =================
let TSC = 'pay', TAI = 'cfg';
teach = async function () {
  if (!adminKey()) return V(`<div class="center" style="padding:80px 20px"><div class="bigic">${I('shield', 34)}</div><b>${t('Нужен пароль учителя')}</b><button class="btn" style="max-width:260px" onclick="teacherLogin()">${t('Ввести пароль')}</button></div>`);
  if (!S.L) await loadLessons().then(L => S.L = L);
  ensureQR();
  if (!S.who) { try { S.who = await A('admin_whoami'); } catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); toast(t('Пароль учителя изменился, войдите снова')); return teach(); } S.who = { main: true, name: '' }; } }
  const tabs = [['over', 'chart', 'Обзор'], ['users', 'users', 'Ученики'], ['groups', 'layers', 'Группы'], ['cls', 'qr', 'Класс'], ['lessons', 'book', 'Уроки'], ['hw', 'file', 'Задания'], ['school', 'school', 'Школа'], ['ai', 'sparkle', 'ИИ'], ['dm', 'mail', 'Сообщения']];
  if (S.who.main) tabs.push(['staff', 'shield', 'Учителя']);
  V(`<div class="wrap row"><h1 class="h1 grow">${t('Учитель')}</h1><span class="small">${esc(t(S.who.name))}</span></div><div class="chips" style="margin-top:10px;position:sticky;top:0;z-index:5;padding:6px 14px">${tabs.map(([k, ic, n]) => `<button class="${TT === k ? 'on' : ''} row" style="gap:6px;display:flex" onclick="TT='${k}';H.sel();teach()">${I(ic, 15)}${t(n)}${k === 'dm' && S.dmUnread ? ` <span class="badge bad" style="padding:0 6px">${S.dmUnread}</span>` : ''}</button>`).join('')}</div><div id="tb">${skel(3)}</div>`);
  try { await ({ over: tOver, users: tUsers, groups: tGroups, lessons: tLessons, hw: tHw, cls: tClass, dm: tDm, staff: tStaff, school: tSchool, ai: tAI })[TT](); }
  catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); S.who = null; toast(t('Пароль учителя изменился, войдите снова')); teach(); } else TB(`<div class="card">${esc(e.message)}</div>`); }
  A('admin_dm_unread').then(r => { S.dmUnread = r.n; }).catch(() => {});
};

// ---------- ИИ ----------
async function tAI() {
  const seg = `<div class="seg">${[['cfg', 'Настройки'], ['gen', 'Создать тест'], ['plan', 'План урока']].map(([k, n]) => `<button class="${TAI === k ? 'on' : ''}" onclick="TAI='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
  const c = await A('admin_ai_cfg'); if (!live('ai')) return;
  if (TAI === 'cfg') {
    TB(seg + `<div class="card ${c.has_key ? '' : 'accent'}"><div class="row"><div class="ibox" style="--c:${c.has_key ? 'var(--ok)' : '#fff'};${c.has_key ? '' : 'background:rgba(255,255,255,.18)'}">${I(c.has_key ? 'checkc' : 'sparkle', 22)}</div><div class="grow"><b style="font-size:17px">${c.has_key ? t('ИИ подключён') : t('Подключите ИИ бесплатно')}</b><div class="small" style="${c.has_key ? '' : 'color:inherit;opacity:.88'}">${c.has_key ? t('Ключ …{k} · модель {m}', { k: c.key_tail, m: c.model }) : t('Нужен бесплатный ключ Google Gemini. Его видит только база — ученики и приложение ключ не получают.')}</div></div></div></div>
      ${c.net ? '' : `<div class="card warn small">${t('В Supabase не включено расширение pg_net. Запустите файл update-v8.sql ещё раз или включите pg_net: Database → Extensions.')}</div>`}
      ${S.who.main ? `<div class="card"><b>${t('Как получить ключ (2 минуты)')}</b><div class="small" style="margin-top:6px;line-height:1.6">1. ${t('Откройте aistudio.google.com и войдите через Google-аккаунт.')}<br>2. ${t('Нажмите «Get API key» → «Create API key».')}<br>3. ${t('Нажмите на значок копирования рядом с ключом и вставьте ниже. Новые ключи начинаются с AQ. — это нормально.')}</div>
        <button class="btn sec sm mt" id="op">${I('link', 16)} aistudio.google.com</button>
        <label>${t('Ключ Gemini')}</label><input id="ak" type="password" placeholder="${c.has_key ? '••••••••' + c.key_tail : 'AQ.…'}" autocomplete="off"><div class="grid2" style="margin:10px 0 0"><button class="btn" id="sk">${t('Сохранить ключ')}</button>${c.has_key ? `<button class="btn ghost" id="dk">${t('Удалить ключ')}</button>` : `<span></span>`}</div></div>
        <div class="card"><b>${t('Ограничения')}</b><label>${t('Запросов на ученика в день')}</label><div class="chips" style="padding:0">${[10, 25, 50, 100].map(n => `<button class="${c.daily === n ? 'on' : ''}" data-d="${n}">${n}</button>`).join('')}</div>
          <div class="item" style="padding:12px 0 0;border:0"><div class="grow"><b>${t('ИИ включён для учеников')}</b></div><button class="toggle ${c.enabled ? 'on' : ''}" id="en"></button></div>
          <label>${t('Модель')}</label><select id="md" class="selx">${['gemini-flash-lite-latest', 'gemini-flash-latest', c.model].filter((v, i, a) => v && a.indexOf(v) === i).map(m => `<option ${m === c.model ? 'selected' : ''}>${m}</option>`).join('')}<option value="__">${t('Другая…')}</option></select>
          <div class="small" style="margin-top:6px">${t('Flash-Lite — быстрее и больше бесплатных запросов. Flash — умнее, но лимит меньше.')}</div></div>` : `<div class="card small">${t('Ключ и настройки меняет только главный учитель.')}</div>`}
      <div class="grid2"><div class="stat"><span>${t('Запросов сегодня')}</span><b>${c.today}</b></div><div class="stat"><span>${t('За 7 дней')}</span><b>${c.week}</b></div></div>
      ${c.errors ? `<div class="card warn small"><b>${t('Ошибок за сутки: {n}', { n: c.errors })}</b><div>${esc(c.last_error || '')}</div></div>` : ''}
      ${c.top.length ? `<div class="h">${t('Чаще всего пользуются')}</div><div class="card tight">${c.top.map(x => `<div class="item"><b class="grow">${esc(x.first_name)} ${esc(x.last_name || '')}</b><span class="badge">${x.n}</span></div>`).join('')}</div>` : ''}
      ${c.has_key ? `<button class="btn sec" style="margin:0 14px;width:calc(100% - 28px)" id="ts">${I('sparkle', 18)} ${t('Проверить работу ИИ')}</button>` : ''}`);
    const q = s => $('#tb ' + s);
    if (q('#op')) q('#op').onclick = () => { try { tg.openLink('https://aistudio.google.com/apikey'); } catch (e) { window.open('https://aistudio.google.com/apikey'); } };
    const set = async (k, v, msg) => { try { await A('admin_ai_set', { p_k: k, p_v: v }); const r = await U('me'); if (r.user) setUser(r.user); if (msg) toast(msg, true); teach(); } catch (e) { fail(e); } };
    if (q('#sk')) q('#sk').onclick = () => { const v = q('#ak').value.trim(); if (/\s/.test(v) || v.length < 20) return toast(t('Ключ слишком короткий — скопируйте его целиком')); set('key', v, t('Ключ сохранён')); };
    if (q('#dk')) q('#dk').onclick = async () => { if (await confirmSheet(t('Удалить ключ?'), t('ИИ перестанет работать у всех.'), t('Удалить'), true)) set('key', '', t('Ключ удалён')); };
    $$('#tb [data-d]').forEach(b => b.onclick = () => set('daily', b.dataset.d));
    if (q('#en')) q('#en').onclick = () => set('enabled', c.enabled ? '0' : '1');
    if (q('#md')) q('#md').onchange = e => { let v = e.target.value; if (v === '__') { v = prompt(t('Название модели (например gemini-3.5-flash-lite)')); if (!v) return teach(); } set('model', v.trim(), t('Сохранено')); };
    if (q('#ts')) q('#ts').onclick = async () => { const b = q('#ts'); b.disabled = true; b.innerHTML = aiDots(); try { const a = await aiTeacher('chat', 'Say hello to the teacher in one short sentence in Russian and confirm you are working.'); openSheet(`<div class="h2">${t('ИИ работает')}</div><div class="card aiout" style="margin:10px 0 0">${mdLite(a)}</div>`); } catch (e) { toast(aiErr(e)); } b.disabled = false; b.innerHTML = `${I('sparkle', 18)} ${t('Проверить работу ИИ')}`; };
  } else if (TAI === 'gen') {
    if (!c.has_key) return TB(seg + `<div class="card">${t('Сначала подключите ИИ во вкладке «Настройки».')}</div>`);
    TB(seg + `<div class="card"><b>${t('Тест за минуту')}</b><div class="small">${t('Опишите тему — ИИ составит вопросы с вариантами ответов. Вы проверите их и отправите группе как контрольную или запустите как live-викторину.')}</div>
      <label>${t('Тема')}</label><input id="gt" placeholder="${t('Например: Past Simple, неправильные глаголы')}"><label>${t('Уровень')}</label><select id="gl" class="selx">${['A1', 'A2', 'B1', 'B2', 'C1'].map(x => `<option>${x}</option>`).join('')}</select>
      <label>${t('Сколько вопросов')}</label><div class="chips" style="padding:0">${[5, 10, 15].map(n => `<button data-n="${n}" class="${n === 10 ? 'on' : ''}">${n}</button>`).join('')}</div>
      <button class="btn mt" id="go">${I('sparkle', 18)} ${t('Создать вопросы')}</button></div><div id="gq"></div>`);
    let n = 10; $$('#tb [data-n]').forEach(b => b.onclick = () => { n = +b.dataset.n; $$('#tb [data-n]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#go').onclick = async () => {
      const topic = $('#gt').value.trim(); if (!topic) return toast(t('Введите тему'));
      const b = $('#go'); b.disabled = true; $('#gq').innerHTML = `<div class="card">${aiDots()}<div class="small">${t('ИИ составляет вопросы…')}</div></div>`;
      try {
        const raw = await aiTeacher('gen', `Create ${n} multiple-choice questions for English learners, level ${$('#gl').value}. Topic: ${topic}. Each question has exactly 4 options.`, 'ru');
        let qs = JSON.parse(raw.replace(/^```(json)?|```$/g, '').trim()); if (!Array.isArray(qs)) qs = qs.questions || [];
        qs = qs.filter(x => x && x.q && Array.isArray(x.opts) && x.opts.length >= 2).map(x => ({ q: String(x.q), opts: x.opts.slice(0, 4).map(String), a: Math.max(0, Math.min(3, +x.a || 0)) }));
        if (!qs.length) throw new Error(t('ИИ вернул пустой ответ. Попробуйте ещё раз.'));
        drawGen(qs, topic);
      } catch (e) { $('#gq').innerHTML = ''; toast(e instanceof SyntaxError ? t('ИИ ответил в неверном формате. Попробуйте ещё раз.') : aiErr(e)); }
      b.disabled = false;
    };
  } else {
    if (!c.has_key) return TB(seg + `<div class="card">${t('Сначала подключите ИИ во вкладке «Настройки».')}</div>`);
    TB(seg + `<div class="card"><b>${t('План урока')}</b><div class="small">${t('ИИ подготовит мини-урок: цель, слова, объяснение, упражнения и задание на говорение.')}</div>
      <label>${t('Тема и группа')}</label><textarea id="pt" rows="3" placeholder="${t('Например: Present Perfect для взрослых A2, 60 минут')}"></textarea><button class="btn mt" id="go">${I('sparkle', 18)} ${t('Подготовить план')}</button></div><div id="pr"></div>`);
    $('#go').onclick = async () => { const v = $('#pt').value.trim(); if (!v) return; const b = $('#go'); b.disabled = true; $('#pr').innerHTML = `<div class="card">${aiDots()}</div>`;
      try { const a = await aiTeacher('lesson', v); $('#pr').innerHTML = `<div class="card aiout sel">${mdLite(a)}</div><div class="wrap"><button class="btn sec" id="cp">${I('copy', 18)} ${t('Копировать')}</button></div>`; $('#cp').onclick = () => copyText(a); }
      catch (e) { $('#pr').innerHTML = ''; toast(aiErr(e)); } b.disabled = false; };
  }
}
function drawGen(qs, topic) {
  $('#gq').innerHTML = `<div class="h">${t('Вопросы ({n})', { n: qs.length })}</div>${qs.map((q, i) => `<div class="card"><div class="row"><b class="grow">${i + 1}. ${esc(q.q)}</b><button class="c-tx2" data-del="${i}">${I('trash', 16)}</button></div>${q.opts.map((o, k) => `<div class="small" style="margin-top:4px;${k === q.a ? 'color:var(--ok);font-weight:800' : ''}">${k === q.a ? '✓' : '·'} ${esc(o)}</div>`).join('')}</div>`).join('')}
    <div class="card"><label style="margin-top:0">${t('Для кого')}</label><select id="gg" class="selx">${groupOptions()}</select><label>${t('Минут на контрольную')}</label><input id="gm" type="number" value="${Math.max(5, qs.length * 2)}">
      <div class="grid2" style="margin:12px 0 0"><button class="btn" id="ts">${I('file', 18)} ${t('Контрольная')}</button><button class="btn sec" id="qz">${I('trophy', 18)} ${t('Викторина')}</button></div></div>`;
  $$('#gq [data-del]').forEach(b => b.onclick = () => { qs.splice(+b.dataset.del, 1); drawGen(qs, topic); });
  $('#ts').onclick = async () => { try { const gv = $('#gg').value; await A('admin_test_create2', { p_group: gv ? +gv : null, p_title: topic, p_questions: qs, p_minutes: +$('#gm').value || 15 }); toast(t('Контрольная создана'), true); TT = 'hw'; teach(); } catch (e) { fail(e); } };
  $('#qz').onclick = async () => { try { const r = await A('admin_quiz_create', { p_title: topic, p_questions: qs, p_seconds: 20 }); TT = 'cls'; TCL = 'quiz'; teach(); setTimeout(() => quizHost(r.id), 300); } catch (e) { fail(e); } };
}

// ---------- Школа ----------
async function tSchool() {
  const seg = `<div class="chips" style="margin:8px 0">${[['pay', 'Оплата'], ['leads', 'Заявки'], ['bc', 'Рассылка'], ['club', 'Клуб'], ['bank', 'Банк заданий'], ['cert', 'Сертификат']].map(([k, n]) => `<button class="${TSC === k ? 'on' : ''}" onclick="TSC='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
  if (TSC === 'pay') {
    const m = S.payMonth || todayStr().slice(0, 7), r = await A('admin_pay_list', { p_month: m }); if (!live('school')) return;
    const months = []; const d = new Date(todayStr()); for (let i = -2; i <= 1; i++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1)); months.push(x.toISOString().slice(0, 7)); }
    const paid = r.items.filter(x => x.paid), debt = r.items.filter(x => !x.paid && x.fee);
    TB(seg + `<div class="seg">${months.map(x => `<button class="${x === m ? 'on' : ''}" data-m="${x}">${x.slice(5)}.${x.slice(2, 4)}</button>`).join('')}</div>
      <div class="grid2"><div class="stat"><span>${t('Собрано')}</span><b class="c-ok">${r.sum.toLocaleString('ru-RU')}</b></div><div class="stat"><span>${t('Не оплатили')}</span><b class="c-bad">${debt.length}</b><div class="small">${debt.reduce((a, x) => a + (x.fee || 0), 0).toLocaleString('ru-RU')} ${t('сум')}</div></div></div>
      ${debt.length ? `<div class="wrap"><button class="btn sec" id="rm">${I('bell', 18)} ${t('Напомнить должникам через бота')}</button></div>` : ''}
      <div class="small wrap" style="margin-top:10px">${t('Нажмите на ученика, чтобы отметить оплату или задать стоимость в месяц.')}</div>
      <div class="card tight">${r.items.map(x => `<div class="item press" data-u="${x.id}"><div class="grow"><b>${esc(x.first_name)} ${esc(x.last_name || '')}</b><div class="small">${x.group_name ? esc(x.group_name) + ' · ' : ''}${x.fee ? x.fee.toLocaleString('ru-RU') + ' ' + t('сум/мес') : t('стоимость не задана')}</div></div>${x.paid ? `<span class="badge ok">${x.paid.toLocaleString('ru-RU')} · ${x.paid_at}</span>` : x.fee ? `<span class="badge bad">${t('не оплачено')}</span>` : ''}</div>`).join('') || `<div class="item small">${t('Учеников пока нет')}</div>`}</div>`);
    $$('#tb [data-m]').forEach(b => b.onclick = () => { S.payMonth = b.dataset.m; teach(); });
    const rm = $('#rm'); if (rm) rm.onclick = async () => { try { const r2 = await A('admin_pay_remind', { p_month: m }); toast(r2.sent ? t('Отправлено: {n}', { n: r2.sent }) : t('Бот не подключён или у учеников нет Telegram'), !!r2.sent); } catch (e) { fail(e); } };
    $$('#tb [data-u]').forEach(b => b.onclick = () => {
      const x = r.items.find(z => z.id === +b.dataset.u);
      const sh = openSheet(`<div class="h2">${esc(x.first_name)} ${esc(x.last_name || '')}</div><div class="sub">${t('Месяц')}: ${m}</div>
        <label>${t('Стоимость в месяц (сум)')}</label><input id="fe" type="number" inputmode="numeric" value="${x.fee || ''}" placeholder="400000">
        <label>${t('Оплачено (сум)')}</label><input id="am" type="number" inputmode="numeric" value="${x.paid || x.fee || ''}"><label>${t('Заметка')}</label><input id="nt" value="${esc(x.note || '')}" placeholder="${t('наличные, карта…')}">
        <button class="btn mt" id="ok">${I('check', 18)} ${t('Отметить оплату')}</button>${x.paid ? `<button class="btn ghost mt" id="un">${t('Снять отметку')}</button>` : ''}<button class="btn sec mt" id="sf">${t('Сохранить только стоимость')}</button>`);
      const fee = async () => { const f = +sh.querySelector('#fe').value || 0; if (f !== (x.fee || 0)) await A('admin_fee_set', { p_user: x.id, p_fee: f }); };
      sh.querySelector('#ok').onclick = async () => { try { await fee(); await A('admin_pay_set', { p_user: x.id, p_month: m, p_amount: +sh.querySelector('#am').value || 0, p_note: sh.querySelector('#nt').value }); sh.close(); toast(t('Сохранено'), true); teach(); } catch (e) { fail(e); } };
      const un = sh.querySelector('#un'); if (un) un.onclick = async () => { try { await A('admin_pay_set', { p_user: x.id, p_month: m, p_amount: 0, p_note: '' }); sh.close(); teach(); } catch (e) { fail(e); } };
      sh.querySelector('#sf').onclick = async () => { try { await fee(); sh.close(); teach(); } catch (e) { fail(e); } };
    });
  } else if (TSC === 'leads') {
    const r = await A('admin_leads'); if (!live('school')) return;
    const ST = { new: ['Новая', 'acc'], called: ['Позвонили', 'warn'], came: ['Пришёл', 'ok'], no: ['Отказ', 'bad'] };
    TB(seg + `<div class="card small">${t('Заявки на пробный урок приходят с экрана регистрации и из профиля учеников. Если бот подключён, он сразу пришлёт вам уведомление.')}</div>
      ${r.items.map(x => `<div class="card"><div class="row"><div class="grow"><b>${esc(x.name)}</b> <span class="badge ${ST[x.status][1]}">${t(ST[x.status][0])}</span><div class="small">${x.day}${x.level ? ' · ' + esc(x.level) : ''}${x.time_pref ? ' · ' + esc(x.time_pref) : ''}</div></div><a class="btn sm" href="tel:${esc(x.phone.replace(/[^0-9+]/g, ''))}" style="width:auto">${I('send', 15)} ${esc(x.phone)}</a></div>
        ${x.note ? `<div class="small" style="margin-top:6px;color:var(--tx)">${esc(x.note)}</div>` : ''}<div class="chips" style="padding:8px 0 0">${Object.entries(ST).map(([k, v]) => `<button class="${x.status === k ? 'on' : ''}" data-l="${x.id}" data-s="${k}">${t(v[0])}</button>`).join('')}<button data-l="${x.id}" data-s="delete">${I('trash', 14)}</button></div></div>`).join('') || `<div class="card center"><div class="sub">${t('Заявок пока нет')}</div></div>`}`);
    $$('#tb [data-l]').forEach(b => b.onclick = async () => { if (b.dataset.s === 'delete' && !(await confirmSheet(t('Удалить заявку?'), '', t('Удалить'), true))) return; try { await A('admin_lead_set', { p_id: +b.dataset.l, p_status: b.dataset.s }); teach(); } catch (e) { fail(e); } });
  } else if (TSC === 'bc') {
    const g = await A('admin_groups'); S.tgroups = g.groups; if (!live('school')) return;
    TB(seg + `<div class="card"><b>${t('Рассылка')}</b><div class="small">${t('Сообщение придёт ученикам в Telegram от бота. Можно также показать его в приложении.')}</div>
      <label>${t('Кому')}</label><select id="bg" class="selx">${groupOptions()}</select><label>${t('Текст')}</label><textarea id="bt" rows="5" maxlength="1500" placeholder="${t('Например: завтра занятие переносится на 18:00')}"></textarea>
      <div class="item" style="padding:12px 0 0;border:0"><div class="grow"><b>${t('Показать и в приложении')}</b><div class="small">${t('Объявление на главной (для всех) или закреп в чате группы')}</div></div><button class="toggle on" id="ba"></button></div>
      <button class="btn mt" id="bs">${I('send', 18)} ${t('Отправить')}</button></div>`);
    $('#ba').onclick = e => e.currentTarget.classList.toggle('on');
    $('#bs').onclick = async () => { const gv = $('#bg').value, txt = $('#bt').value.trim(); if (!txt) return toast(t('Введите текст'));
      if (!(await confirmSheet(t('Отправить рассылку?'), txt.slice(0, 120), t('Отправить')))) return;
      try { const r = await A('admin_broadcast', { p_group: gv ? +gv : null, p_text: txt, p_app: $('#ba').classList.contains('on') }); toast(t('Бот отправил {n} из {m}', { n: r.sent, m: r.total }), true); $('#bt').value = ''; } catch (e) { fail(e); } };
  } else if (TSC === 'club') {
    const [r, g] = await Promise.all([A('admin_clubs'), A('admin_groups')]); S.tgroups = g.groups; if (!live('school')) return;
    TB(seg + `<div class="card"><b>${t('Новая встреча Speaking club')}</b><label>${t('Тема')}</label><input id="ct" placeholder="Travel stories"><label>${t('Описание')}</label><input id="cd" placeholder="${t('Что обсуждаем, что подготовить')}">
      <div class="grid2" style="margin:0"><div><label>${t('Дата и время')}</label><input id="ca" type="datetime-local"></div><div><label>${t('Мест')}</label><input id="cc" type="number" value="12"></div></div>
      <label>${t('Где')}</label><input id="cp" placeholder="${t('Ссылка на Zoom, Google Meet или Telegram')}"><label>${t('Для кого')}</label><select id="cg" class="selx">${groupOptions()}</select><button class="btn mt" id="cs">${I('plus', 18)} ${t('Добавить')}</button></div>
      ${r.items.map(c => `<div class="card" style="${c.upcoming ? '' : 'opacity:.6'}"><div class="row"><div class="grow"><b>${esc(c.title)}</b><div class="small">${c.at}${c.place ? ' · ' + esc(c.place) : ''}${c.group_name ? ' · ' + esc(c.group_name) : ''}</div></div><span class="badge acc">${c.people.length}/${c.cap}</span><button class="c-tx2" data-cd="${c.id}" style="margin-left:8px">${I('trash', 16)}</button></div>${c.people.length ? `<div class="small" style="margin-top:6px">${c.people.map(p => esc(p.first_name + ' ' + (p.last_name || ''))).join(', ')}</div>` : ''}</div>`).join('')}`);
    $('#cs').onclick = async () => { const at = $('#ca').value; if (!at) return toast(t('Укажите дату и время')); try { const gv = $('#cg').value; await A('admin_club_save', { p_title: $('#ct').value, p_descr: $('#cd').value, p_at: at, p_place: $('#cp').value, p_group: gv ? +gv : null, p_cap: +$('#cc').value || 12 }); toast(t('Встреча добавлена'), true); teach(); } catch (e) { fail(e); } };
    $$('#tb [data-cd]').forEach(b => b.onclick = async () => { if (await confirmSheet(t('Удалить встречу?'), '', t('Удалить'), true)) try { await A('admin_club_delete', { p_id: +b.dataset.cd }); teach(); } catch (e) { fail(e); } });
  } else if (TSC === 'bank') {
    const [r, tests, g] = await Promise.all([A('admin_bank'), A('admin_tests'), A('admin_groups')]); S.tgroups = g.groups; if (!live('school')) return;
    TB(seg + `<div class="card small">${t('Общий банк контрольных всех учителей школы. Поделитесь своей контрольной — и коллеги смогут скопировать её для своих групп.')}</div>
      <div class="h">${t('Мои контрольные')}</div><div class="card tight">${(tests.items || []).map(x => `<div class="item"><b class="grow">${esc(x.title)}</b><button class="btn sm ${x.shared ? '' : 'sec'}" data-sh="${x.id}" data-on="${x.shared ? 0 : 1}" style="width:auto">${x.shared ? t('В банке ✓') : t('Поделиться')}</button></div>`).join('') || `<div class="item small">${t('Пока нет контрольных')}</div>`}</div>
      <div class="h">${t('Банк заданий')}</div><div class="card tight">${r.items.map(x => `<div class="item"><div class="grow"><b>${esc(x.title)}</b><div class="small">${esc(x.tname || '')} · ${x.own ? t('{n} своих вопросов', { n: x.own }) : t('уроки {a}–{b}', { a: x.l_from, b: x.l_to })}</div></div><button class="btn sm" data-cp="${x.id}" style="width:auto">${I('copy', 15)}</button></div>`).join('') || `<div class="item small">${t('Банк пока пуст')}</div>`}</div>`);
    $$('#tb [data-sh]').forEach(b => b.onclick = async () => { try { await A('admin_test_share', { p_id: +b.dataset.sh, p_on: b.dataset.on === '1' }); teach(); } catch (e) { fail(e); } });
    $$('#tb [data-cp]').forEach(b => b.onclick = () => { const sh = openSheet(`<div class="h2">${t('Скопировать для группы')}</div><select id="gg" class="selx">${groupOptions()}</select><button class="btn mt" id="ok">${t('Скопировать')}</button>`);
      sh.querySelector('#ok').onclick = async () => { try { const gv = sh.querySelector('#gg').value; await A('admin_bank_copy', { p_id: +b.dataset.cp, p_group: gv ? +gv : null }); sh.close(); toast(t('Контрольная добавлена'), true); } catch (e) { fail(e); } }; });
  } else {
    const r = await A('admin_cert_cfg', { p_school: null, p_sign: null }); if (!live('school')) return;
    TB(seg + `<div class="card"><b>${t('Сертификаты учеников')}</b><div class="small">${t('Название школы и подпись появятся на сертификате. На каждом сертификате есть QR-код — по нему любой может проверить, что он настоящий.')}</div>
      ${S.who.main ? `<label>${t('Название школы')}</label><input id="cs" value="${esc(r.school)}" maxlength="40"><label>${t('Подпись учителя (имя)')}</label><input id="cn" value="${esc(r.sign)}" maxlength="40" placeholder="J. Alimov"><button class="btn mt" id="ok">${t('Сохранить')}</button>` : `<div class="small mt">${t('Меняет только главный учитель.')}</div>`}</div>
      <div class="card"><b>${t('Проверить сертификат')}</b><div class="row" style="gap:8px;margin-top:8px"><input id="cc" placeholder="${t('Код из 10 символов')}" autocapitalize="characters"><button class="btn sm" id="ck" style="width:auto">${t('Проверить')}</button></div><div id="cr"></div></div>`);
    const ok = $('#ok'); if (ok) ok.onclick = async () => { try { await A('admin_cert_cfg', { p_school: $('#cs').value, p_sign: $('#cn').value }); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
    $('#ck').onclick = async () => { const r2 = await rpc('cert_check', { p_code: $('#cc').value }).catch(() => ({ ok: false })); $('#cr').innerHTML = r2.ok ? `<div class="badge ok mt">${I('check', 13)} ${esc(r2.first_name)} ${esc(r2.last_name || '')} · ${LVL_NAMES[r2.level - 1]} · ${r2.date}</div>` : `<div class="badge bad mt">${t('Сертификат не найден')}</div>`; };
  }
}

// ---------- фото в задании (ученик) и проверка (учитель) ----------
function pickPhoto() {
  return new Promise(res => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = () => { const f = inp.files[0]; if (!f) return res(null);
    const img = new Image(); img.onload = () => { const s = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); URL.revokeObjectURL(img.src); };
    img.onerror = () => res(null); img.src = URL.createObjectURL(f); }; inp.click(); });
}
const _taskOpen7 = taskOpen;
taskOpen = function (id) {
  _taskOpen7(id); const sh = $$('.sheet').pop(), sb = sh && sh.querySelector('#sb'); if (!sb) return;
  let photo = null;
  sb.insertAdjacentHTML('beforebegin', `<div class="card row" style="margin:12px 0 0"><button class="play sm" id="ph">${I('image', 20)}</button><div class="grow"><b id="phs">${t('Фото тетради')}</b><div class="small">${t('Сфотографируйте решение — учитель увидит фото')}</div></div></div><img id="phv" style="display:none;width:100%;border-radius:14px;margin-top:10px">`);
  sh.querySelector('#ph').onclick = async () => { const p = await pickPhoto(); if (!p) return; photo = p; const v = sh.querySelector('#phv'); v.src = p; v.style.display = 'block'; sh.querySelector('#phs').textContent = t('Фото прикреплено'); };
  const old = sb.onclick;
  sb.onclick = async () => {
    if (!photo) return old();
    sb.disabled = true;
    const audio = (sh.querySelector('#ap') && sh.querySelector('#ap').src && sh.querySelector('#ap').src.startsWith('data:')) ? sh.querySelector('#ap').src : null;
    try { await U('task_submit3', { p_task: id, p_text: sh.querySelector('#tt').value, p_audio: audio, p_photo: photo }); sh.close(); toast(t('Отправлено учителю'), true); tasksView(); } catch (e) { fail(e); sb.disabled = false; }
  };
};
const _gradeSheet7 = gradeSheet;
gradeSheet = async function (id) {
  await _gradeSheet7(id); const sh = $$('.sheet').pop(); if (!sh) return; const s = S.subs.find(x => x.id === id);
  const lbl = sh.querySelector('label'); if (!lbl) return;
  lbl.insertAdjacentHTML('beforebegin', `<div id="phx"></div>${AI_ON() && s && s.text ? `<button class="btn ghost sm" id="aich" style="margin-top:10px">${I('sparkle', 16)} ${t('Подсказка ИИ по оценке')}</button><div id="aiq"></div>` : ''}`);
  A('admin_sub_photo', { p_id: id }).then(r => { if (r.photo) sh.querySelector('#phx').innerHTML = `<img src="${r.photo}" style="width:100%;border-radius:14px;margin-top:10px;-webkit-touch-callout:default">`; }).catch(() => {});
  const b = sh.querySelector('#aich'); if (b) b.onclick = async () => { b.disabled = true; b.innerHTML = aiDots();
    try { const a = await aiTeacher('sub', `Task: ${s.title}\n\nStudent answer:\n${s.text}`); sh.querySelector('#aiq').innerHTML = `<div class="card aiout" style="margin:10px 0 0">${mdLite(a)}</div>`; const m = a.match(/(?:Оценка|Score|Baho)[^0-9]{0,12}(\d{1,3})/i); if (m) sh.querySelector('#sc').value = Math.min(100, +m[1]); b.remove(); }
    catch (e) { toast(aiErr(e)); b.disabled = false; b.innerHTML = `${I('sparkle', 16)} ${t('Подсказка ИИ по оценке')}`; } };
};
