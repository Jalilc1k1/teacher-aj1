// ================= v8.1: бот в Telegram-группах и канале: отправка уроков, викторин, объявлений; онлайн-урок =================
// универсальное окно «Отправить в Telegram»
async function tgSend(o) {
  let tr; try { tr = await A('admin_tg_targets'); } catch (e) { return fail(e); }
  if (!tr.enabled) return toast(t('Сначала подключите бота: Учитель → Бот'));
  const dests = tr.channel ? [{ id: null, name: t('Канал школы') + ' ' + tr.channel }] : [];
  tr.groups.filter(g => g.tg).forEach(g => dests.push({ id: g.id, name: g.name + (g.tg_title ? ' · ' + g.tg_title : '') }));
  if (!dests.length) return openSheet(`<div class="h2">${t('Куда отправлять?')}</div><div class="sub">${t('Канал: добавьте бота администратором в канал и укажите его имя в «Учитель → Бот → Канал школы».')}</div><div class="sub">${t('Группа (необязательно): Учитель → Группы → «Занятия и материалы» → «Онлайн» → «Подключить Telegram-группу».')}</div>`);
  let sel = dests.find(d => d.id === o.group) || dests[0];
  const sh = openSheet(`<div class="h2">${t('Отправить в Telegram')}</div><label>${t('Куда')}</label><div class="chips" style="padding:0;flex-wrap:wrap">${dests.map((d, i) => `<button class="${d === sel ? 'on' : ''}" data-d="${i}">${esc(d.name)}</button>`).join('')}</div>
    <label>${t('Текст')}</label><textarea id="tx" rows="6">${esc(o.text || '')}</textarea>
    ${o.quiz && o.quiz.length ? `<div class="card small" style="margin:10px 0 0">${I('check', 14)} ${t('Ещё {n} вопросов-викторин (опросы Telegram)', { n: Math.min(10, o.quiz.length) })}</div>` : ''}
    ${o.btnUrl ? `<div class="small" style="margin-top:8px">${I('link', 13)} ${t('Кнопка')}: ${esc(o.btnText || '')}</div>` : ''}
    <label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="pin" style="width:20px;height:20px"> ${t('Закрепить сообщение')}</label>
    <button class="btn mt" id="go">${I('send', 18)} ${t('Отправить')}</button><div class="small" style="margin-top:8px">${t('Чтобы бот мог закреплять сообщения, сделайте его администратором группы.')}</div>`);
  $$('[data-d]', sh).forEach(b => b.onclick = () => { sel = dests[+b.dataset.d]; $$('[data-d]', sh).forEach(x => x.classList.toggle('on', x === b)); });
  sh.querySelector('#go').onclick = async () => { const b = sh.querySelector('#go'); b.disabled = true;
    try {
      const text = sh.querySelector('#tx').value.trim();
      if (text) await A('admin_tg_post', { p_group: sel.id, p_text: text, p_btn_text: o.btnText || '', p_btn_url: o.btnUrl || '', p_pin: sh.querySelector('#pin').checked });
      if (o.quiz && o.quiz.length) await A('admin_tg_quiz', { p_group: sel.id, p_title: '', p_items: o.quiz.slice(0, 10) });
      sh.close(); toast(t('Отправлено в Telegram'), true);
    } catch (e) { fail(e); b.disabled = false; } };
}
// вопросы-викторины из слов урока
function wordQuiz(words, n) {
  const pool = words.filter(w => w.en && w.ru); if (pool.length < 4) return [];
  return shuffleArr(pool.slice()).slice(0, n || 5).map(w => { const opts = shuffleArr([w.ru, ...shuffleArr(pool.filter(x => x.ru !== w.ru)).slice(0, 3).map(x => x.ru)]);
    return { q: (LANG === 'uz' ? 'Tarjimasini tanlang: ' : 'Как переводится: ') + w.en + '?', opts, a: opts.indexOf(w.ru) }; });
}
// урок из курса → в группу: слова + викторина
function tgLesson() {
  pickLesson((ch, lv) => {
    const text = `📚 ${t('Урок')}: ${ch.title} (${LVL_NAMES[lv - 1] || ''})\n\n${ch.words.map(w => `• ${w.en} — ${w.ru}`).join('\n')}\n\n${t('Повторите слова и ответьте на вопросы ниже 👇')}`;
    tgSend({ text, quiz: wordQuiz(ch.words, 5), btnText: t('Учить в приложении'), btnUrl: S.botName ? `https://t.me/${S.botName}?start=menu` : '' });
  });
}

// ---------- вкладка «Бот»: группы, урок, объявление ----------
const _tBot81 = tBot;
tBot = async function () {
  await _tBot81(); if (!live('bot')) return; const tb = $('#tb'); if (!tb || tb.querySelector('#tg81')) return;
  let tr; try { tr = await A('admin_tg_targets'); } catch (e) { return; } if (!tr.enabled || !live('bot')) return;
  const first = tb.querySelector('.grid2') || tb.firstElementChild;
  first.insertAdjacentHTML('afterend', `<div id="tg81"><div class="card"><b>${t('Telegram-группы уроков')}</b><div class="small">${t('Бот пишет в группу: напоминание за час со ссылкой на урок, кнопку «Я на уроке», тему и слова, конспект, переносы, видео-задания.')}</div>
      <div style="margin-top:10px">${tr.groups.map(g => `<div class="item press" data-gm="${g.id}" style="padding:8px 0"><span class="${g.tg ? 'c-ok' : 'c-tx2'}">${I(g.tg ? 'checkc' : 'link', 18)}</span><div class="grow" style="margin-left:8px"><b>${esc(g.name)}</b><div class="small">${g.tg ? esc(g.tg_title || t('подключена')) : t('не подключена — нажмите')}${g.link ? ' · ' + t('есть ссылка на урок') : ''}</div></div><span class="chev">${I('right', 18)}</span></div>`).join('') || `<div class="small">${t('Сначала создайте группу во вкладке «Группы».')}</div>`}</div></div>
    <div class="grid2" style="margin:0 14px 12px"><button class="tile press" id="tl81"><div class="ibox" style="--c:#2E7CF6">${I('book', 20)}</div><b>${t('Отправить урок')}</b><span class="small">${t('слова + викторина')}</span></button>
      <button class="tile press" id="ta81"><div class="ibox" style="--c:#F5A524">${I('bell', 20)}</div><b>${t('Объявление')}</b><span class="small">${t('в группу или канал')}</span></button></div></div>`);
  $$('[data-gm]', tb).forEach(b => b.onclick = async () => { if (!S.tgroups) { const g = await A('admin_groups'); S.tgroups = g.groups; } groupManage(+b.dataset.gm, 'online'); });
  $('#tl81').onclick = tgLesson; $('#ta81').onclick = () => tgSend({ text: '' });
};

// ---------- группа: вкладка «Онлайн» (ссылка на урок + Telegram-группа) ----------
const _groupManage81 = groupManage;
groupManage = async function (gid, tab) {
  if (tab !== 'online') {
    await _groupManage81(gid, tab); const l = $$('.layer').pop(); if (!l) return;
    const chips = l.body.querySelector('.chips'); if (chips && !chips.querySelector('[data-t="online"]')) { chips.insertAdjacentHTML('afterbegin', `<button data-t="online">${I('wifi', 13)} ${t('Онлайн')}</button>`); chips.querySelector('[data-t="online"]').onclick = () => groupManage(gid, 'online'); }
    // кнопки «В Telegram» у темы занятия
    if ((l.dataset.tab || tab) === 'plan') { let r; try { r = await A('admin_group8', { p_group: gid }); } catch (e) { return; }
      $$('[data-del]', l.body).forEach(b => { const p = r.plan.find(x => x.id === +b.dataset.del); if (!p || b.previousElementSibling && b.previousElementSibling.dataset.tgp) return;
        b.insertAdjacentHTML('beforebegin', `<button class="c-acc" data-tgp="${p.id}" style="margin-right:10px">${I('send', 16)}</button>`); });
      $$('[data-tgp]', l.body).forEach(b => b.onclick = () => { const p = r.plan.find(x => x.id === +b.dataset.tgp); const ws = p.words.map(w => ({ en: w[0], ru: w[1] }));
        tgSend({ group: gid, text: `📚 ${p.day} — ${p.topic}\n\n${ws.map(w => `• ${w.en} — ${w.ru}`).join('\n')}`, quiz: wordQuiz(ws, 5) }); }); }
    return;
  }
  const g = (S.tgroups || []).find(x => x.id === gid) || { name: '' };
  let l = $$('.layer').pop(); if (!l || l.dataset.gm != gid) { l = openLayer(g.name); l.dataset.gm = gid; } l.dataset.tab = 'online';
  l.body.innerHTML = skel(2, 80);
  let tr; try { tr = await A('admin_tg_targets'); } catch (e) { l.body.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
  const gg = tr.groups.find(x => x.id === gid) || {};
  const seg = `<div class="chips" style="padding:0 0 10px"><button class="on">${I('wifi', 13)} ${t('Онлайн')}</button>${[['plan', 'План и слова'], ['change', 'Перенос / отмена'], ['notes', 'Конспекты'], ['video', 'Видео'], ['poll', 'Опрос']].map(([k, n]) => `<button data-t="${k}">${t(n)}</button>`).join('')}</div>`;
  l.body.innerHTML = seg + `<div class="card" style="margin:0 0 12px"><b>${t('Ссылка на онлайн-урок')}</b><div class="small">${t('Zoom, Google Meet или видеочат Telegram. Ученики увидят кнопку «Войти на урок» в приложении, а бот пришлёт её в группу за час до урока.')}</div>
      <div class="row" style="gap:8px;margin-top:8px"><input id="ll" placeholder="https://meet.google.com/…" value="${esc(gg.link || '')}" style="flex:1" autocapitalize="off"><button class="btn sm" id="ls" style="width:auto">${t('Сохранить')}</button></div></div>
    <div class="card" style="margin:0 0 12px"><div class="row"><b class="grow">${t('Telegram-группа')}</b>${gg.tg ? `<span class="badge ok">${I('check', 12)} ${esc(gg.tg_title || t('подключена'))}</span>` : ''}</div>
      ${!tr.enabled ? `<div class="small">${t('Сначала подключите бота: Учитель → Бот')}</div>` : gg.tg ? `<div class="small">${t('Бот пишет в эту группу автоматически: напоминание за час, отметка на уроке, тема и слова, конспект, переносы, видео-задания.')}</div>
        <div class="grid2" style="margin:10px 0 0"><button class="btn sm" id="tsend">${I('send', 16)} ${t('Написать в группу')}</button><button class="btn sm ghost" id="tun">${t('Отключить')}</button></div>`
      : `<ol class="small" style="color:var(--tx);padding-left:18px;line-height:1.7;margin:8px 0"><li>${t('Добавьте бота @{b} в Telegram-группу урока (лучше администратором).', { b: esc(tr.bot || '') })}</li><li>${t('Нажмите кнопку ниже — получите код.')}</li><li>${t('Отправьте в группу команду, которую покажет приложение.')}</li></ol>
        <button class="btn sm" id="tlink">${I('link', 16)} ${t('Подключить Telegram-группу')}</button><div id="tcode"></div>`}</div>`;
  $$('[data-t]', l.body).forEach(b => b.onclick = () => groupManage(gid, b.dataset.t));
  l.body.querySelector('#ls').onclick = async () => { try { await A('admin_group_online', { p_group: gid, p_link: l.body.querySelector('#ll').value }); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
  const tl = l.body.querySelector('#tlink'); if (tl) tl.onclick = async () => { try { const r = await A('admin_tg_linkcode', { p_group: gid }); const cmd = `/link ${r.code}`;
    l.body.querySelector('#tcode').innerHTML = `<div class="card" style="margin:10px 0 0;text-align:center"><div class="small">${t('Отправьте в группу (действует 30 минут):')}</div><b class="sel" style="font-size:30px;letter-spacing:2px">${cmd}</b><div class="grid2" style="margin:10px 0 0"><button class="btn sm sec" id="tcp">${I('copy', 16)} ${t('Копировать')}</button><button class="btn sm sec" id="tre">${I('refresh', 16)} ${t('Проверить')}</button></div></div>`;
    l.body.querySelector('#tcp').onclick = () => copyText(cmd); l.body.querySelector('#tre').onclick = () => groupManage(gid, 'online'); } catch (e) { fail(e); } };
  const ts = l.body.querySelector('#tsend'); if (ts) ts.onclick = () => tgSend({ group: gid, text: '' });
  const tu = l.body.querySelector('#tun'); if (tu) tu.onclick = async () => { if (!(await confirmSheet(t('Отключить Telegram-группу?'), t('Бот выйдет из группы и перестанет туда писать.'), t('Отключить'), true))) return; try { await A('admin_tg_unlink', { p_group: gid }); groupManage(gid, 'online'); } catch (e) { fail(e); } };
};

// ---------- живая викторина: ссылка в Telegram-группу ----------
const _quizHost81 = quizHost;
quizHost = async function (id) {
  await _quizHost81(id); const l = $$('.layer').pop(); if (!l || !l.right || l.right.querySelector('#qtg')) return;
  l.right.insertAdjacentHTML('afterbegin', `<button class="iconbtn press" id="qtg" title="Telegram">${I('send', 18)}</button>`);
  l.right.querySelector('#qtg').onclick = async () => { try { const s = await A('admin_quiz_state', { p_id: id }); tgSend({ text: `🏆 ${t('Викторина')}: ${s.title}\n${t('Код')}: ${s.code}`, btnText: t('Войти в викторину'), btnUrl: S.botName ? `https://t.me/${S.botName}?start=q_${s.code}` : '' }); } catch (e) { fail(e); } };
};
// ---------- домашка → в Telegram ----------
const _tHw81 = tHw;
tHw = async function () {
  await _tHw81(); if (!live('hw')) return;
  $$('#tb [onclick^="delTask("]').forEach(b => { if (b.previousElementSibling && b.previousElementSibling.dataset.tgh) return; const it = b.closest('.item'); const title = it && it.querySelector('b') ? it.querySelector('b').textContent : '';
    b.insertAdjacentHTML('beforebegin', `<button class="c-acc" data-tgh="1" style="margin-right:12px">${I('send', 17)}</button>`);
    b.previousElementSibling.onclick = () => tgSend({ text: `📝 ${t('Новое домашнее задание')}: ${title}\n${t('Сдайте его в приложении')} 👇`, btnText: t('Открыть Teacher AJ'), btnUrl: S.botName ? `https://t.me/${S.botName}?start=menu` : '' }); });
};

// ---------- ученик: кнопка «Войти на урок» во вкладке «Группа» ----------
const _groupHub81 = groupHub8;
groupHub8 = async function () {
  await _groupHub81(); const el = $('#gb'); if (!el || el.querySelector('#ol81')) return;
  let r; try { r = await U('my_lesson_link'); } catch (e) { return; } if (!r.link || !$('#gb')) return;
  el.insertAdjacentHTML('afterbegin', `<div class="wrap" style="margin-top:12px" id="ol81"><button class="btn">${I('play', 18)} ${t('Войти на онлайн-урок')}</button></div>`);
  el.querySelector('#ol81 button').onclick = () => { try { tg.openLink(r.link); } catch (e) { window.open(r.link, '_blank'); } };
};
