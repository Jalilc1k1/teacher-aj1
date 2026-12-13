// ================= v8: группа — план занятий, подготовка, видео, словарь группы, конспекты, опросы, переносы (ученик и учитель) =================
// ---------- ученик: вкладка «Класс» в разделе «Группа» ----------
const _groupTab8 = groupTab;
groupTab = async function () {
  if (S.gtab !== 'class') { await _groupTab8(); const seg = $('#main .seg'); if (seg && !seg.querySelector('[data-g8]')) seg.insertAdjacentHTML('beforeend', `<button data-g8 onclick="S.gtab='class';H.sel();groupTab()">${t('Класс')}</button>`); return; }
  clearInterval(CHAT.timer); $('#chatbar')?.remove();
  V(`<div class="seg">${[['chat', 'Чат'], ['tasks', 'Задания'], ['class', 'Класс']].map(([k, n]) => `<button class="${S.gtab === k ? 'on' : ''}" onclick="S.gtab='${k}';H.sel();groupTab()">${t(n)}</button>`).join('')}</div><div id="gb">${skel(3, 80)}</div>`);
  groupHub8();
};
async function groupHub8() {
  const el = $('#gb'); if (!el) return;
  let r; try { r = await U('group_info8'); } catch (e) { el.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
  if (!$('#gb')) return;
  const u = S.user, noG = !r.group && u.role !== 'teacher';
  const sec = (t1, body) => `<div class="h" style="margin:16px 14px 8px">${t1}</div>${body}`;
  const next = r.plan.find(p => p.d >= todayStr());
  el.innerHTML = `<div class="grid2" style="margin:12px 14px 0"><button class="btn sec sm" onclick="attendScan()">${I('qr', 16)} ${t('Отметиться')}</button><button class="btn sec sm" onclick="quizJoin()">${I('trophy', 16)} ${t('Викторина')}</button></div>
    ${noG ? `<div class="card" style="margin:12px 14px"><b>${t('Вы не в группе')}</b><div class="small">${t('Попросите у учителя код группы и вступите во вкладке «Чат».')}</div></div>` : ''}
    ${r.changes.length ? `<div class="card warn" style="margin:12px 14px 0">${r.changes.map(c => `<div class="row" style="gap:8px"><span>${I('bell', 16)}</span><b class="grow">${c.day}: ${c.kind === 'cancel' ? t('занятие отменено') : t('перенос на {t}', { t: esc(c.time) })}</b></div>${c.note ? `<div class="small">${esc(c.note)}</div>` : ''}`).join('')}</div>` : ''}
    ${next ? sec(t('Подготовка к следующему занятию'), `<div class="card" style="margin:0 14px"><div class="row"><div class="grow"><div class="small">${next.day}</div><b style="font-size:17px">${esc(next.topic)}</b></div></div>
      ${next.words.length ? `<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:10px">${next.words.map(w => `<span class="badge">${esc(w[0])} — ${esc(w[1])}</span>`).join('')}</div><div class="grid2" style="margin:12px 0 0"><button class="btn sm" id="pw">${I('play', 16)} ${t('Учить слова')}</button><button class="btn sm sec" id="pa">${I('plus', 16)} ${t('В повторение')}</button></div>` : ''}</div>`) : ''}
    ${r.plan.length > 1 ? sec(t('План занятий'), `<div class="card tight" style="margin:0 14px">${r.plan.map(p => `<div class="item"><b style="width:52px">${p.day}</b><span class="grow">${esc(p.topic)}</span>${p.words.length ? `<span class="badge">${p.words.length}</span>` : ''}</div>`).join('')}</div>`) : ''}
    ${r.videos.length ? sec(t('Видео-задания'), `<div class="card tight" style="margin:0 14px">${r.videos.map(v => `<div class="item press" data-v="${v.id}"><div class="ibox" style="--c:#F2545B">${I('film', 18)}</div><b class="grow">${esc(v.title)}</b>${v.done != null ? `<span class="badge ok">${v.done}/${v.total}</span>` : `<span class="badge warn">${t('новое')}</span>`}</div>`).join('')}</div>`) : ''}
    ${r.polls.length ? sec(t('Опросы'), r.polls.map(p => { const tot = Object.values(p.votes).reduce((a, b) => a + b, 0); return `<div class="card" style="margin:0 14px 10px"><div class="small">${p.teacher ? t('Учитель') : esc(p.by || '')}</div><b>${esc(p.q)}</b>${p.opts.map((o, k) => { const n = p.votes[k] || 0, pc = tot ? Math.round(n / tot * 100) : 0; return `<button class="pollopt ${p.my === k ? 'on' : ''}" data-poll="${p.id}" data-o="${k}"><i style="width:${p.my != null ? pc : 0}%"></i><span class="grow">${esc(o)}</span>${p.my != null ? `<span class="small">${pc}%</span>` : ''}</button>`; }).join('')}<div class="small" style="margin-top:4px">${t('Голосов: {n}', { n: tot })}</div></div>`; }).join('')) : ''}
    ${r.notes.length ? sec(t('Конспекты занятий'), r.notes.map(n => `<div class="card" style="margin:0 14px 10px"><div class="small">${n.day}</div><div class="sel" style="white-space:pre-wrap;margin-top:4px">${esc(n.text)}</div>${n.has_photo ? `<button class="btn sm sec mt" data-np="${n.id}">${I('image', 16)} ${t('Фото или скриншот')}</button>` : ''}</div>`).join('')) : ''}
    ${noG ? '' : sec(t('Словарь группы'), `<div class="card" style="margin:0 14px">${r.group ? `<div class="row" style="gap:6px"><input id="gwe" placeholder="word" autocapitalize="off" style="flex:1"><input id="gwr" placeholder="${t('перевод')}" style="flex:1"><button class="btn sm" id="gwa" style="width:auto">${I('plus', 16)}</button></div>` : ''}
      ${r.words.length ? `<div style="margin-top:10px">${r.words.map(w => `<div class="item" style="padding:8px 0"><button class="c-acc" data-say="${esc(w.en)}">${I('volume', 16)}</button><b class="grow" style="margin-left:8px">${esc(w.en)}</b><span class="small">${esc(w.ru)}</span>${w.mine || u.role === 'teacher' ? `<button class="c-tx2" data-gwd="${w.id}" style="margin-left:6px">${I('x', 14)}</button>` : ''}</div>`).join('')}</div><button class="btn sm sec mt" id="gws">${I('plus', 16)} ${t('Все слова в повторение')}</button>` : `<div class="small" style="margin-top:8px">${t('Добавляйте слова с занятий — они будут у всей группы.')}</div>`}</div>`)}
    ${r.group ? `<div class="wrap" style="margin-top:12px"><button class="btn ghost sm" id="npoll">${I('plus', 16)} ${t('Создать опрос')}</button></div>` : ''}<div style="height:20px"></div>`;
  const q = s => el.querySelector(s);
  if (q('#pw')) q('#pw').onclick = () => { const ws = next.words; const ex = shuffleArr(ws).slice(0, 10).map(w => { const opts = shuffleArr([w[1], ...shuffleArr(ws.filter(x => x[1] !== w[1])).slice(0, 3).map(x => x[1])]); return { t: 'mcq', p: 'Выберите перевод', q: w[0], say: w[0], opts, a: opts.indexOf(w[1]) }; });
    if (ex.length && ex[0].opts.length < 2) return toast(t('Мало слов для теста')); runPlayer({ mode: 'practice', exercises: ex, requeue: true, onFinish: async m => ({ title: t('Слова к занятию'), summary: t('Ошибок: {n}', { n: m }), icon: 'check' }) }); };
  if (q('#pa')) q('#pa').onclick = async () => { try { await U('words_seed', { p_words: next.words.map(w => ({ en: w[0], ru: w[1] })) }); toast(t('Добавлено в повторение'), true); } catch (e) { fail(e); } };
  $$('[data-v]', el).forEach(b => b.onclick = () => videoTask(r.videos.find(v => v.id === +b.dataset.v)));
  $$('[data-poll]', el).forEach(b => b.onclick = async () => { try { await U('poll_vote', { p_id: +b.dataset.poll, p_opt: +b.dataset.o }); H.sel(); groupHub8(); } catch (e) { fail(e); } });
  $$('[data-np]', el).forEach(b => b.onclick = async () => { try { const p = await U('note_photo', { p_id: +b.dataset.np }); openSheet(`<img src="${p.photo}" style="width:100%;border-radius:14px;-webkit-touch-callout:default">`); } catch (e) { fail(e); } });
  $$('[data-say]', el).forEach(b => b.onclick = () => speak(b.dataset.say));
  if (q('#gwa')) q('#gwa').onclick = async () => { try { await U('group_word_add', { p_en: q('#gwe').value, p_ru: q('#gwr').value }); groupHub8(); } catch (e) { fail(e); } };
  $$('[data-gwd]', el).forEach(b => b.onclick = async () => { try { await U('group_word_del', { p_id: +b.dataset.gwd }); groupHub8(); } catch (e) { fail(e); } });
  if (q('#gws')) q('#gws').onclick = async () => { try { await U('words_seed', { p_words: r.words.map(w => ({ en: w.en, ru: w.ru })) }); toast(t('Добавлено в повторение'), true); } catch (e) { fail(e); } };
  if (q('#npoll')) q('#npoll').onclick = () => pollSheet(async (qq, opts) => { await U('poll_create', { p_q: qq, p_opts: opts }); groupHub8(); });
}
function pollSheet(save) {
  const sh = openSheet(`<div class="h2">${t('Новый опрос')}</div><label>${t('Вопрос')}</label><input id="pq" maxlength="200"><label>${t('Варианты (каждый с новой строки)')}</label><textarea id="po" rows="4" placeholder="${t('Да\nНет')}"></textarea><button class="btn mt" id="ok">${t('Создать')}</button>`);
  sh.querySelector('#ok').onclick = async () => { const opts = sh.querySelector('#po').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6); try { await save(sh.querySelector('#pq').value, opts); sh.close(); toast(t('Опрос создан'), true); } catch (e) { fail(e); } };
}
function videoTask(v) {
  const sh = openSheet(`<div class="h2">${esc(v.title)}</div><div class="sub">${t('Посмотрите видео, затем ответьте на вопросы.')}</div><button class="btn mt" id="wt">${I('film', 18)} ${t('Смотреть видео')}</button>${v.qs.length ? `<button class="btn sec mt" id="qz">${I('check', 18)} ${t('Ответить на вопросы')} (${v.qs.length})</button>` : ''}${v.done != null ? `<div class="badge ok mt">${t('Ваш результат')}: ${v.done}/${v.total}</div>` : ''}`);
  sh.querySelector('#wt').onclick = () => { try { tg.openLink(v.url); } catch (e) { window.open(v.url, '_blank'); } };
  const qz = sh.querySelector('#qz'); if (qz) qz.onclick = () => { sh.close(); runPlayer({ mode: 'practice', exercises: v.qs.map(q => ({ t: 'mcq', p: 'Ответьте по видео', q: q.q, opts: q.opts, a: q.a })), requeue: false,
    onFinish: async m => { try { const r = await U('video_submit', { p_id: v.id, p_score: v.qs.length - m, p_total: v.qs.length }); setUser(r.user); } catch (e) {} if (S.tab === 'group') groupHub8(); return { title: t('Верно {n} из {m}', { n: v.qs.length - m, m: v.qs.length }), summary: t('Результат увидит учитель.'), icon: 'film' }; } }); };
}

// ---------- учитель: управление группой ----------
const _tGroups8 = tGroups;
tGroups = async function () {
  await _tGroups8();
  (S.tgroups || []).forEach((g, i) => { const card = $$('#tb > .card')[i]; if (card && !card.querySelector('[data-gm]')) card.insertAdjacentHTML('beforeend', `<button class="btn sec sm mt" data-gm="${g.id}">${I('layers', 16)} ${t('Занятия и материалы')}</button>`); });
  $$('#tb [data-gm]').forEach(b => b.onclick = () => groupManage(+b.dataset.gm));
};
async function groupManage(gid, tab) {
  const g = (S.tgroups || []).find(x => x.id === gid) || { name: '' };
  let l = $$('.layer').pop(); if (!l || l.dataset.gm != gid) { l = openLayer(g.name); l.dataset.gm = gid; }
  tab = tab || l.dataset.tab || 'plan'; l.dataset.tab = tab;
  l.body.innerHTML = skel(3, 70);
  let r; try { r = await A('admin_group8', { p_group: gid }); } catch (e) { l.body.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
  const seg = `<div class="chips" style="padding:0 0 10px">${[['plan', 'План и слова'], ['change', 'Перенос / отмена'], ['notes', 'Конспекты'], ['video', 'Видео'], ['poll', 'Опрос']].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${t(n)}</button>`).join('')}</div>`;
  const re = () => groupManage(gid, tab);
  if (tab === 'plan') {
    l.body.innerHTML = seg + `<div class="card" style="margin:0 0 12px"><b>${t('Тема занятия')}</b><div class="small">${t('Ученики увидят тему и слова заранее и смогут подготовиться.')}</div>
      <div class="grid2" style="margin:10px 0 0"><div><label style="margin-top:0">${t('Дата')}</label><input id="pd" type="date" value="${todayStr()}"></div><div><label style="margin-top:0">${t('Тема')}</label><input id="pt" placeholder="Past Simple"></div></div>
      <label>${t('Слова (каждое с новой строки: word - перевод)')}</label><textarea id="pw" rows="4" placeholder="went - пошёл\nsaw - видел"></textarea><button class="btn mt" id="ps">${I('plus', 18)} ${t('Добавить')}</button></div>
      ${r.plan.map(p => `<div class="card row" style="margin:0 0 8px"><b style="width:52px">${p.day}</b><div class="grow"><b>${esc(p.topic)}</b>${p.words.length ? `<div class="small">${p.words.map(w => esc(w[0])).join(', ')}</div>` : ''}</div><button class="c-tx2" data-del="${p.id}">${I('trash', 16)}</button></div>`).join('')}`;
    l.body.querySelector('#ps').onclick = async () => { const words = l.body.querySelector('#pw').value.split('\n').map(x => x.split(/\s+[-—–]\s+|\t|;/)).filter(x => x[0] && x[1]).map(x => [x[0].trim(), x[1].trim()]).slice(0, 40);
      try { await A('admin_plan_save', { p_group: gid, p_day: l.body.querySelector('#pd').value, p_topic: l.body.querySelector('#pt').value, p_words: words }); toast(t('Сохранено'), true); re(); } catch (e) { fail(e); } };
    $$('[data-del]', l.body).forEach(b => b.onclick = async () => { try { await A('admin_plan_del', { p_group: gid, p_id: +b.dataset.del }); re(); } catch (e) { fail(e); } });
  } else if (tab === 'change') {
    l.body.innerHTML = seg + `<div class="card" style="margin:0 0 12px"><b>${t('Перенос или отмена занятия')}</b><div class="small">${t('Бот сразу сообщит всем ученикам группы, а в чате группы появится закреп.')}</div>
      <div class="seg" style="margin:10px 0 0"><button class="on" data-k="move">${t('Перенести')}</button><button data-k="cancel">${t('Отменить')}</button></div>
      <div class="grid2" style="margin:0"><div><label>${t('Дата занятия')}</label><input id="cd" type="date" value="${todayStr()}"></div><div id="ctw"><label>${t('Новое время')}</label><input id="ct" placeholder="19:00 / ${t('пятница')} 18:00"></div></div>
      <label>${t('Комментарий')}</label><input id="cn" placeholder="${t('Например: урок пройдёт в Google Meet')}"><button class="btn mt" id="cs">${I('send', 18)} ${t('Сообщить группе')}</button></div>
      ${r.changes.map(c => `<div class="card row" style="margin:0 0 8px"><b class="grow">${c.day}: ${c.kind === 'cancel' ? t('отмена') : t('перенос на {t}', { t: esc(c.time) })}</b><button class="c-tx2" data-del="${c.id}">${I('trash', 16)}</button></div>`).join('')}`;
    let kind = 'move'; $$('[data-k]', l.body).forEach(b => b.onclick = () => { kind = b.dataset.k; $$('[data-k]', l.body).forEach(x => x.classList.toggle('on', x === b)); l.body.querySelector('#ctw').style.display = kind === 'move' ? '' : 'none'; });
    l.body.querySelector('#cs').onclick = async () => { try { const x = await A('admin_change_save', { p_group: gid, p_day: l.body.querySelector('#cd').value, p_kind: kind, p_time: l.body.querySelector('#ct').value, p_note: l.body.querySelector('#cn').value }); toast(t('Бот отправил: {n}', { n: x.sent }), true); re(); } catch (e) { fail(e); } };
    $$('[data-del]', l.body).forEach(b => b.onclick = async () => { try { await A('admin_change_del', { p_group: gid, p_id: +b.dataset.del }); re(); } catch (e) { fail(e); } });
  } else if (tab === 'notes') {
    let photo = null;
    l.body.innerHTML = seg + `<div class="card" style="margin:0 0 12px"><b>${t('Конспект занятия')}</b><textarea id="nt" rows="5" placeholder="${t('Что прошли, домашнее задание, полезные слова…')}"></textarea>
      <div class="row" style="gap:8px;margin-top:10px"><button class="btn sm sec" id="np" style="width:auto">${I('image', 16)} ${t('Фото доски')}</button><img id="nv" style="display:none;height:44px;border-radius:8px"><span class="grow"></span><button class="btn sm" id="ns" style="width:auto">${t('Опубликовать')}</button></div></div>
      ${r.notes.map(n => `<div class="card" style="margin:0 0 8px"><div class="row"><span class="small grow">${n.day}${n.has_photo ? ' · ' + t('с фото') : ''}</span><button class="c-tx2" data-del="${n.id}">${I('trash', 16)}</button></div><div style="white-space:pre-wrap">${esc(n.text)}</div></div>`).join('')}`;
    l.body.querySelector('#np').onclick = async () => { const p = await pickPhoto(); if (!p) return; photo = p; const v = l.body.querySelector('#nv'); v.src = p; v.style.display = ''; };
    l.body.querySelector('#ns').onclick = async () => { try { await A('admin_note_save', { p_group: gid, p_text: l.body.querySelector('#nt').value, p_photo: photo }); toast(t('Опубликовано'), true); re(); } catch (e) { fail(e); } };
    $$('[data-del]', l.body).forEach(b => b.onclick = async () => { try { await A('admin_note_del', { p_group: gid, p_id: +b.dataset.del }); re(); } catch (e) { fail(e); } });
  } else if (tab === 'video') {
    l.body.innerHTML = seg + `<div class="card" style="margin:0 0 12px"><b>${t('Видео-задание')}</b><div class="small">${t('Ссылка на YouTube или любое видео и вопросы после просмотра. Результаты появятся здесь.')}</div>
      <label>${t('Название')}</label><input id="vt" placeholder="Travel vlog"><label>${t('Ссылка')}</label><input id="vu" placeholder="https://youtu.be/…" autocapitalize="off">
      <label>${t('Вопросы: вопрос, затем варианты; правильный отметьте *')}</label><textarea id="vq" rows="6" placeholder="Where did they go?\n*Paris\nRome\nLondon\n\nWhat did they eat?\n…"></textarea><button class="btn mt" id="vs">${I('plus', 18)} ${t('Добавить')}</button></div>
      ${r.videos.map(v => `<div class="card" style="margin:0 0 8px"><div class="row"><b class="grow">${esc(v.title)}</b><span class="badge">${v.n} ${t('вопр.')}</span><button class="c-tx2" data-del="${v.id}" style="margin-left:8px">${I('trash', 16)}</button></div>${v.done.length ? `<div class="small" style="margin-top:6px">${v.done.map(d => `${esc(d.first_name)} ${d.score}/${d.total}`).join(' · ')}</div>` : `<div class="small">${t('Пока никто не выполнил')}</div>`}</div>`).join('')}`;
    l.body.querySelector('#vs').onclick = async () => {
      const qs = l.body.querySelector('#vq').value.split(/\n\s*\n/).map(b => b.split('\n').map(x => x.trim()).filter(Boolean)).filter(b => b.length >= 3).map(b => { const opts = b.slice(1).map(o => o.replace(/^\*/, '').trim()); return { q: b[0], opts, a: Math.max(0, b.slice(1).findIndex(o => o.startsWith('*'))) }; });
      try { await A('admin_video_save', { p_group: gid, p_title: l.body.querySelector('#vt').value, p_url: l.body.querySelector('#vu').value.trim(), p_qs: qs }); toast(t('Сохранено'), true); re(); } catch (e) { fail(e); } };
    $$('[data-del]', l.body).forEach(b => b.onclick = async () => { try { await A('admin_video_del', { p_group: gid, p_id: +b.dataset.del }); re(); } catch (e) { fail(e); } });
  } else {
    l.body.innerHTML = seg + `<div class="card" style="margin:0"><b>${t('Опрос для группы')}</b><div class="small">${t('Например: удобное время занятия или тема для разговорного клуба. Ученики увидят его во вкладке «Группа → Класс».')}</div><button class="btn mt" id="pc">${I('plus', 18)} ${t('Создать опрос')}</button></div>`;
    l.body.querySelector('#pc').onclick = () => pollSheet(async (q, opts) => { await A('admin_poll_create', { p_group: gid, p_q: q, p_opts: opts }); });
  }
  $$('[data-t]', l.body).forEach(b => b.onclick = () => groupManage(gid, b.dataset.t));
}
