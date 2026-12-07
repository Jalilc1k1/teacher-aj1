// ================= Учитель v6: live-викторина, QR-посещаемость, журнал, отстающие, сообщения, несколько учителей =================
let TCL = 'quiz';
async function teach() {
  if (!adminKey()) return V(`<div class="center" style="padding:80px 20px"><div class="bigic">${I('shield', 34)}</div><b>${t('Нужен пароль учителя')}</b><button class="btn" style="max-width:260px" onclick="teacherLogin()">${t('Ввести пароль')}</button></div>`);
  if (!S.L) await loadLessons().then(L => S.L = L);
  if (typeof qrcode === 'undefined' && !$('#qrjs')) { const sc = document.createElement('script'); sc.id = 'qrjs'; sc.src = 'qr.js?v=7'; document.head.appendChild(sc); }
  if (!S.who) { try { S.who = await A('admin_whoami'); } catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); toast(t('Пароль учителя изменился, войдите снова')); return teach(); } S.who = { main: true, name: '' }; } }
  const tabs = [['over', 'chart', 'Обзор'], ['users', 'users', 'Ученики'], ['groups', 'layers', 'Группы'], ['cls', 'qr', 'Класс'], ['lessons', 'book', 'Уроки'], ['hw', 'file', 'Задания'], ['dm', 'mail', 'Сообщения']];
  if (S.who.main) tabs.push(['staff', 'shield', 'Учителя']);
  V(`<div class="wrap row"><h1 class="h1 grow">${t('Учитель')}</h1><span class="small">${esc(t(S.who.name))}</span></div><div class="chips" style="margin-top:10px;position:sticky;top:0;z-index:5;padding:6px 14px">${tabs.map(([k, ic, n]) => `<button class="${TT === k ? 'on' : ''} row" style="gap:6px;display:flex" onclick="TT='${k}';H.sel();teach()">${I(ic, 15)}${t(n)}${k === 'dm' && S.dmUnread ? ` <span class="badge bad" style="padding:0 6px">${S.dmUnread}</span>` : ''}</button>`).join('')}</div><div id="tb">${skel(4, 90)}</div>`);
  try { await ({ over: tOver, users: tUsers, groups: tGroups, lessons: tLessons, hw: tHw, cls: tClass, dm: tDm, staff: tStaff })[TT](); }
  catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); S.who = null; toast(t('Пароль учителя изменился, войдите снова')); teach(); } else TB(`<div class="card">${esc(e.message)}</div>`); }
  A('admin_dm_unread').then(r => { if (r.n !== S.dmUnread) { S.dmUnread = r.n; if (S.tab === 'teach') { const b = $$('.chips button').find(x => /teach\(\)/.test(x.getAttribute('onclick')) && x.textContent.includes(t('Сообщения'))); if (b && r.n) b.insertAdjacentHTML('beforeend', ` <span class="badge bad" style="padding:0 6px">${r.n}</span>`); } } }).catch(() => {});
}

// ---------- «Класс» ----------
async function tClass() {
  const seg = `<div class="seg">${[['quiz', 'Викторина'], ['att', 'Посещаемость'], ['book', 'Журнал'], ['lag', 'Отстающие']].map(([k, n]) => `<button class="${TCL === k ? 'on' : ''}" onclick="TCL='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
  const g = await A('admin_groups'); S.tgroups = g.groups; if (!live('cls')) return;
  if (TCL === 'quiz') {
    const r = await A('admin_quiz_list'); if (!live('cls')) return;
    TB(seg + `<div class="card accent"><b>${t('Live-викторина')}</b><div class="small" style="color:inherit;opacity:.85">${t('Как Kahoot: вы показываете код на экране, ученики входят с телефонов и отвечают на скорость. Топ-3 получают кристаллы.')}</div></div>
      <div class="grid2" style="margin:0 14px"><button class="btn" onclick="quizNew('auto')">${I('zap', 18)} ${t('Из уроков')}</button><button class="btn sec" onclick="quizNew('own')">${I('edit', 18)} ${t('Свои вопросы')}</button></div>
      ${r.items.length ? `<div class="h">${t('Прошлые викторины')}</div><div class="card tight">${r.items.map(q => `<div class="item press" onclick="quizHost(${q.id})"><div class="ibox" style="--c:${q.state === 'end' ? 'var(--tx3)' : 'var(--ok)'}">${I('trophy', 18)}</div><div class="grow"><b>${esc(q.title)}</b><div class="small">${q.at} · ${q.total} ${t('вопросов')} · ${q.players} ${t('игроков')}${q.winner ? ' · 🏆 ' + esc(q.winner) : ''}</div></div>${q.state === 'end' ? '' : `<span class="badge ok">${t('идёт')}</span>`}</div>`).join('')}</div>` : ''}`);
  } else if (TCL === 'att') {
    const r = await A('admin_attend_sessions'); if (!live('cls')) return;
    TB(seg + `<div class="card"><b>${t('Отметка по QR-коду')}</b><div class="small">${t('Откройте занятие и покажите QR на экране. Ученики сканируют его в приложении — посещаемость отмечается сама.')}</div>
        <label>${t('Группа')}</label><select id="ag" class="selx">${groupOptions()}</select><label>${t('Код действует (минут)')}</label><input id="am" type="number" inputmode="numeric" value="90"><button class="btn mt" id="ao">${I('qr', 18)} ${t('Открыть занятие')}</button></div>
      ${r.items.map(s => `<div class="card"><div class="row"><div class="grow"><b>${s.group_name ? esc(s.group_name) : t('Все ученики')}</b><div class="small">${s.at} · ${t('код')} ${s.code}${s.open ? ' · ' + t('до {d}', { d: s.closes }) : ''}</div></div>${s.open ? `<button class="btn sm" onclick="attendShow(${s.id})">${I('qr', 15)} QR</button>` : `<span class="badge">${t('закрыто')}</span>`}</div>
        <div class="row" style="margin-top:8px"><span class="c-ok">${I('checkc', 16)}</span><b style="margin-left:6px">${s.came.length}</b>${s.group_id ? `<span class="c-bad" style="margin-left:14px">${I('x', 16)}</span><b style="margin-left:6px">${s.missed.length}</b>` : ''}</div>
        <details style="margin-top:6px"><summary class="small" style="cursor:pointer">${t('Кто пришёл и кто нет')}</summary>${s.came.map(x => `<div class="small" style="color:var(--tx);margin-top:4px">✓ ${esc(x.first_name)} ${esc(x.last_name || '')} · ${x.at}</div>`).join('')}${s.missed.map(x => `<div class="small c-bad" style="margin-top:4px">✗ ${esc(x)}</div>`).join('')}</details></div>`).join('')}`);
    S.attSessions = r.items;
    $('#ao').onclick = async () => { const gv = $('#ag').value; try { const r2 = await A('admin_attend_open', { p_group: gv ? +gv : null, p_minutes: +$('#am').value || 90 }); attendQR(r2); tClass(); } catch (e) { fail(e); } };
  } else if (TCL === 'book') {
    TB(seg + `<div class="wrap"><select id="gbg" class="selx">${groupOptions(S.gbGroup)}</select></div><div id="gbt">${skel(3, 60)}</div>`);
    $('#gbg').onchange = () => { S.gbGroup = $('#gbg').value; drawGradebook(); }; drawGradebook();
  } else {
    const r = await A('admin_lagging', { p_days: S.lagDays || 3 }); if (!live('cls')) return;
    TB(seg + `<div class="seg">${[3, 7, 14].map(d => `<button class="${(S.lagDays || 3) === d ? 'on' : ''}" onclick="S.lagDays=${d};teach()">${t('{d}+ дней', { d })}</button>`).join('')}</div>
      ${r.bot.enabled ? '' : `<div class="card warn small">${t('Чтобы бот напоминал ученикам, подключите его (файл reminders в Supabase). Пока можно скопировать текст напоминания.')}</div>`}
      ${r.items.length ? `<div class="card tight">${r.items.map(x => `<div class="item"><div class="press row grow" style="gap:12px" onclick="userPage(${x.id})">${ava(x, 36)}<div class="grow"><b>${esc(x.first_name)} ${esc(x.last_name || '')}</b><div class="small">${x.days === null ? t('ещё не занимался') : t('не заходил {d} дн.', { d: x.days })}${x.group_name ? ' · ' + esc(x.group_name) : ''}</div></div></div>${r.bot.enabled && x.can_remind ? `<button class="btn sm" data-rm="${x.id}">${I('bell', 14)}</button>` : `<button class="btn sm sec" data-cp="${esc(x.first_name)}">${I('copy', 14)}</button>`}</div>`).join('')}</div>` : `<div class="center" style="padding:40px"><div class="bigic" style="--c:var(--ok)">${I('checkc', 30)}</div><b>${t('Все занимаются — отлично!')}</b></div>`}`);
    $$('[data-rm]').forEach(b => b.onclick = async () => { b.disabled = true; try { const x = await A('admin_remind', { p_user: +b.dataset.rm, p_text: '' }); toast(x.sent ? t('Напоминание отправлено') : t('Не удалось отправить — ученик должен нажать Start в боте'), x.sent); } catch (e) { fail(e); } });
    $$('[data-cp]').forEach(b => b.onclick = () => copyText(t('Привет, {n}! Ждём тебя на уроке английского 📚', { n: b.dataset.cp })));
  }
}
async function drawGradebook() {
  const gv = $('#gbg') ? $('#gbg').value : ''; let r;
  try { r = await A('admin_gradebook', { p_group: gv ? +gv : null }); } catch (e) { return fail(e); }
  const el = $('#gbt'); if (!el) return;
  if (!r.students.length) return el.innerHTML = `<div class="center" style="padding:30px"><b>${t('В группе пока нет учеников')}</b></div>`;
  const cell = (v, max) => { const p = max ? v / max : 0; return `<td><span class="gcell" style="--p:${p};background:${p >= 1 ? 'color-mix(in srgb,var(--ok) 30%,transparent)' : p > 0 ? 'color-mix(in srgb,var(--warn) 25%,transparent)' : 'color-mix(in srgb,var(--bad) 16%,transparent)'}">${v}/${max}</span></td>`; };
  el.innerHTML = `<div class="card" style="overflow:auto;padding:8px"><table class="gbook"><thead><tr><th>${t('Ученик')}</th>${r.homework.map(h => `<th title="${esc(h.title)}">${I('file', 12)} ${esc(h.title.slice(0, 14))}</th>`).join('')}${r.tests.map(x => `<th title="${esc(x.title)}">${I('timer', 12)} ${esc(x.title.slice(0, 14))}</th>`).join('')}<th>${I('qr', 12)}</th></tr></thead>
    <tbody>${r.students.map(s => `<tr><td><b>${esc(s.name)}</b></td>${r.homework.map(h => cell(Math.min(s.hw[h.id] || 0, h.total), h.total)).join('')}${r.tests.map(x => { const v = s.tests[x.id]; return v ? `<td><span class="gcell" style="background:color-mix(in srgb,${v[0] / v[1] >= .8 ? 'var(--ok)' : v[0] / v[1] >= .5 ? 'var(--warn)' : 'var(--bad)'} 25%,transparent)">${Math.round(v[0] / v[1] * 100)}%</span></td>` : '<td class="small">—</td>'; }).join('')}<td>${s.attended}</td></tr>`).join('')}</tbody></table></div>
    <div class="small wrap">${t('Зелёный — сделано полностью, жёлтый — частично, красный — не начато. Последний столбец — отметки на занятиях.')}</div>`;
}

// ---------- QR ----------
function qrSvg(text, size = 260) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), c = Math.floor(size / (n + 4)); return q.createSvgTag(c, c * 2); } catch (e) { return ''; } }
function attendQR(s) {
  const sh = openSheet(`<div class="h2" style="text-align:center">${t('Отметка на занятии')}</div><div class="sub" style="text-align:center">${t('Ученики: вкладка «Группа» → «Отметиться». Или введите код:')}</div>
    <div class="qrbox">${qrSvg('TAJ:' + s.token, 280)}</div><div class="h1" style="text-align:center;font-size:44px;letter-spacing:8px">${s.code}</div><div class="small" style="text-align:center">${t('Действует до {d}', { d: s.closes })}</div>
    <button class="btn danger mt" id="cl">${t('Закрыть занятие')}</button>`);
  sh.querySelector('#cl').onclick = async () => { try { await A('admin_attend_close', { p_id: s.id }); sh.close(); if (live('cls')) tClass(); } catch (e) { fail(e); } };
}
function attendShow(id) { const s = (S.attSessions || []).find(x => x.id === id); if (s) attendQR(s); }
// ученик
async function attendScan() {
  const mark = async code => { try { const r = await U('attend_mark', { p_code: code }); setUser(r.user); sfx('win'); H.ok(); toast(r.first ? t('Вы отмечены на занятии! +5 кристаллов') : t('Вы уже отмечены'), true); } catch (e) { fail(e); } };
  const ask = () => { const sh = openSheet(`<div class="h2">${t('Отметиться на занятии')}</div><div class="sub">${t('Введите 4 цифры с экрана учителя')}</div><input id="ac" inputmode="numeric" maxlength="4" style="font-size:28px;text-align:center;letter-spacing:10px"><button class="btn mt" id="ok">${t('Отметиться')}</button>`);
    const inp = sh.querySelector('#ac'); setTimeout(() => inp.focus(), 300); sh.querySelector('#ok').onclick = () => { if (inp.value.length === 4) { sh.close(); mark(inp.value); } }; };
  try { if (tg && tg.showScanQrPopup && tg.isVersionAtLeast && tg.isVersionAtLeast('6.4')) { tg.showScanQrPopup({ text: t('Наведите камеру на QR-код учителя') }, data => { if (data && /^TAJ:/.test(data)) { tg.closeScanQrPopup(); mark(data); return true; } }); setTimeout(() => {}, 0); return; } } catch (e) {}
  ask();
}

// ---------- Live-викторина ----------
function quizNew(kind) {
  const l = openLayer(t('Новая викторина'));
  if (kind === 'auto') {
    l.body.innerHTML = `<label>${t('Название')}</label><input id="qt" maxlength="80" value="${t('Викторина')}">${lessonPicker(1, 20)}<div class="grid2" style="margin:0"><div><label>${t('Вопросов')}</label><input id="qn" type="number" inputmode="numeric" value="10"></div><div><label>${t('Секунд на вопрос')}</label><input id="qs" type="number" inputmode="numeric" value="20"></div></div><button class="btn mt" id="go">${t('Создать и открыть')}</button>`;
    l.querySelector('#go').onclick = async () => {
      const a = +l.querySelector('#lf').value, b = +l.querySelector('#lt').value, n = Math.max(1, Math.min(40, +l.querySelector('#qn').value || 10)), pool = [];
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) lessonAt(i).exercises.forEach(e => { if (e.t === 'mcq') pool.push({ q: e.q, opts: e.opts, a: e.a }); });
      const seen = new Set(), qs = shuffleArr(pool).filter(x => !seen.has(x.q) && seen.add(x.q)).slice(0, n);
      if (!qs.length) return toast(t('В этих уроках нет вопросов'));
      try { const r = await A('admin_quiz_create', { p_title: l.querySelector('#qt').value, p_questions: qs, p_seconds: +l.querySelector('#qs').value || 20 }); l.close(); quizHost(r.id); } catch (e) { fail(e); }
    };
  } else {
    let qs = [{ q: '', opts: ['', '', '', ''], a: 0 }];
    const draw = () => {
      l.body.innerHTML = `<label>${t('Название')}</label><input id="qt" maxlength="80" value="${esc(l._title || t('Викторина'))}">${qs.map((q, i) => `<div class="card"><div class="row"><b class="grow">${t('Вопрос')} ${i + 1}</b>${qs.length > 1 ? `<button class="iconbtn" data-rm="${i}">${I('trash', 15)}</button>` : ''}</div><input data-q="${i}" value="${esc(q.q)}" placeholder="${t('Текст вопроса')}" style="margin-top:8px">
        ${q.opts.map((o, k) => `<div class="row" style="gap:8px;margin-top:6px"><button class="toggle ${q.a === k ? 'on' : ''}" data-a="${i}:${k}" title="${t('правильный')}"></button><input data-o="${i}:${k}" value="${esc(o)}" placeholder="${t('Вариант')} ${k + 1}"></div>`).join('')}</div>`).join('')}
        <button class="btn sec" id="add">${I('plus', 18)} ${t('Ещё вопрос')}</button><label>${t('Секунд на вопрос')}</label><input id="qs" type="number" value="20"><button class="btn mt" id="go">${t('Создать и открыть')}</button><div class="small mt">${t('Переключатель слева отмечает правильный ответ.')}</div>`;
      $$('[data-q]', l.body).forEach(x => x.oninput = () => qs[+x.dataset.q].q = x.value);
      $$('[data-o]', l.body).forEach(x => x.oninput = () => { const [i, k] = x.dataset.o.split(':').map(Number); qs[i].opts[k] = x.value; });
      $$('[data-a]', l.body).forEach(x => x.onclick = () => { const [i, k] = x.dataset.a.split(':').map(Number); qs[i].a = k; l._title = l.querySelector('#qt').value; draw(); });
      $$('[data-rm]', l.body).forEach(x => x.onclick = () => { qs.splice(+x.dataset.rm, 1); l._title = l.querySelector('#qt').value; draw(); });
      l.querySelector('#add').onclick = () => { l._title = l.querySelector('#qt').value; qs.push({ q: '', opts: ['', '', '', ''], a: 0 }); draw(); };
      l.querySelector('#go').onclick = async () => {
        const clean = qs.map(q => { const opts = q.opts.map(o => o.trim()), keep = opts.map((o, k) => o ? k : -1).filter(k => k >= 0); return { q: q.q.trim(), opts: keep.map(k => opts[k]), a: keep.indexOf(q.a) }; }).filter(q => q.q && q.opts.length >= 2 && q.a >= 0);
        if (!clean.length) return toast(t('Заполните хотя бы один вопрос с двумя вариантами и правильным ответом'));
        try { const r = await A('admin_quiz_create', { p_title: l.querySelector('#qt').value, p_questions: clean, p_seconds: +l.querySelector('#qs').value || 20 }); l.close(); quizHost(r.id); } catch (e) { fail(e); }
      };
    };
    draw();
  }
}
function quizHost(id) {
  const l = openLayer(t('Викторина')); let timer, busy = false, autoNext = false;
  l.onclose = () => clearInterval(timer);
  const COLORS4 = ['#F2545B', '#3E8BFF', '#F5A524', '#2FBF71'];
  const draw = async () => {
    if (busy) return; let s; try { s = await A('admin_quiz_state', { p_id: id }); } catch (e) { return; } if (!l.isConnected) return;
    const q = s.q, mx = Math.max(1, ...Object.values(s.dist || {}));
    let h = `<div class="row"><b class="grow">${esc(s.title)}</b><span class="badge">${I('users', 12)} ${s.players}</span></div>`;
    if (s.state === 'lobby') h += `<div class="center" style="padding:14px 0"><div class="small">${t('Ученики: вкладка «Группа» → «Викторина» → код')}</div><div class="h1" style="font-size:56px;letter-spacing:10px">${s.code}</div><div class="qrbox">${qrSvg('TAJQ:' + s.code, 200)}</div></div><div class="card small" style="line-height:1.8">${s.names.length ? s.names.map(esc).join(' · ') : t('Ждём игроков…')}</div><button class="btn" id="nx" ${s.players ? '' : 'disabled'}>${I('play', 18)} ${t('Начать')}</button>`;
    else if (s.state === 'q' || s.state === 'reveal') {
      h += `<div class="row" style="margin-top:6px"><span class="small grow">${t('Вопрос {i} из {n}', { i: s.qi + 1, n: s.total })}</span>${s.state === 'q' ? `<span class="badge warn">${I('timer', 13)} ${Math.ceil(s.left / 1000)}</span>` : ''}</div><div class="q" style="font-size:24px">${esc(q.q)}</div>
        <div class="grid2" style="margin:0">${q.opts.map((o, k) => `<div class="qopt ${s.state === 'reveal' ? (k === q.a ? 'okk' : 'dim') : ''}" style="--qc:${COLORS4[k]}"><b>${esc(o)}</b>${s.state === 'reveal' ? `<div class="bar" style="margin-top:8px;background:rgba(255,255,255,.25)"><i style="width:${(s.dist[k] || 0) / mx * 100}%;background:#fff"></i></div><span class="small" style="color:#fff">${s.dist[k] || 0}</span>` : ''}</div>`).join('')}</div>
        <div class="small" style="margin-top:10px">${t('Ответили: {a} из {n}', { a: s.answered, n: s.players })}</div>
        ${s.state === 'reveal' ? `<div class="card tight">${s.top.slice(0, 5).map((x, i) => `<div class="item"><b style="width:22px">${i + 1}</b><b class="grow">${esc(x.first_name)}</b><b class="c-xp">${x.score}</b></div>`).join('')}</div>` : ''}
        <button class="btn mt" id="nx">${s.state === 'q' ? t('Показать ответ') : s.qi + 1 < s.total ? t('Следующий вопрос') : t('Итоги')}</button>`;
      if (s.state === 'q' && (s.left <= 0 || (s.players && s.answered >= s.players)) && !autoNext) { autoNext = true; setTimeout(() => { autoNext = false; next(); }, 900); }
    } else h += `<div class="center" style="padding:14px 0"><div class="bigic" style="--c:var(--gold)">${I('trophy', 34)}</div><div class="h2">${t('Итоги викторины')}</div></div><div class="card tight">${s.top.map((x, i) => `<div class="item"><b style="width:26px;color:${['var(--gold)', '#B9C3CC', '#D08A55'][i] || 'var(--tx2)'}">${i + 1}</b><b class="grow">${esc(x.first_name)} ${esc(x.last_name || '')}</b><b class="c-xp">${x.score}</b></div>`).join('')}</div><div class="small wrap">${t('Топ-3 получили 30, 20 и 10 кристаллов.')}</div>`;
    l.body.innerHTML = h;
    const nx = l.querySelector('#nx'); if (nx) nx.onclick = next;
    if (s.state === 'end') clearInterval(timer);
  };
  const next = async () => { busy = true; try { await A('admin_quiz_next', { p_id: id }); sfx('tick'); } catch (e) { fail(e); } busy = false; draw(); };
  draw(); timer = setInterval(draw, 1500);
}
// ученик
function quizJoin() {
  const sh = openSheet(`<div class="h2">${t('Войти в викторину')}</div><div class="sub">${t('Введите 6 цифр с экрана учителя')}</div><input id="qc" inputmode="numeric" maxlength="6" style="font-size:28px;text-align:center;letter-spacing:8px"><button class="btn mt" id="ok">${t('Войти')}</button>`);
  const inp = sh.querySelector('#qc'); setTimeout(() => inp.focus(), 300);
  sh.querySelector('#ok').onclick = async () => { try { const r = await U('quiz_join', { p_code: inp.value.trim() }); sh.close(); quizPlay(r.id); } catch (e) { fail(e); } };
}
function quizPlay(id) {
  const l = openLayer(t('Викторина')); let timer, lastKey = '';
  l.onclose = () => clearInterval(timer);
  const COLORS4 = ['#F2545B', '#3E8BFF', '#F5A524', '#2FBF71'];
  const draw = async () => {
    let s; try { s = await U('quiz_poll', { p_id: id }); } catch (e) { return; } if (!l.isConnected) return;
    const key = s.state + s.qi + (s.my ? 'a' : ''); if (key === lastKey && s.state !== 'lobby') return; lastKey = key;
    let h = `<div class="row"><b class="grow">${esc(s.title)}</b><span class="badge acc">${s.score} ${t('очков')}</span></div>`;
    if (s.state === 'lobby') h += `<div class="center" style="min-height:60vh"><div class="bigic pulse">${I('trophy', 36)}</div><h1 class="h1">${t('Вы в игре!')}</h1><div class="sub">${t('Ждём, когда учитель начнёт. Игроков: {n}', { n: s.players })}</div></div>`;
    else if (s.state === 'q') h += s.my ? `<div class="center" style="min-height:60vh"><div class="bigic">${I('clock', 34)}</div><h1 class="h1">${t('Ответ принят')}</h1><div class="sub">${t('Ждём остальных…')}</div></div>`
      : `<div class="small" style="margin-top:8px">${t('Вопрос {i} из {n}', { i: s.qi + 1, n: s.total })}</div><div class="q" style="font-size:22px">${esc(s.q.q)}</div><div class="grid2" style="margin:0">${s.q.opts.map((o, k) => `<button class="qopt press" style="--qc:${COLORS4[k]}" data-k="${k}"><b>${esc(o)}</b></button>`).join('')}</div>`;
    else if (s.state === 'reveal') { const ok = s.my && s.my.choice === s.q.a; h += `<div class="center" style="min-height:50vh"><div class="bigic" style="--c:${ok ? 'var(--ok)' : 'var(--bad)'}">${I(ok ? 'checkc' : 'x', 36)}</div><h1 class="h1">${ok ? t('Верно! +{p}', { p: s.my.pts }) : s.my ? t('Неверно') : t('Нет ответа')}</h1><div class="sub">${t('Правильно')}: <b>${esc(s.q.opts[s.q.a])}</b></div><div class="sub">${t('Ваше место: {r} из {n}', { r: s.rank || '—', n: s.players })}</div></div>`; if (ok) sfx('ok'); }
    else { h += `<div class="center" style="padding:20px 0"><div class="bigic" style="--c:var(--gold)">${I('trophy', 36)}</div><h1 class="h1">${t('Ваше место: {r}', { r: s.rank || '—' })}</h1><div class="sub">${s.score} ${t('очков')}</div></div><div class="card tight">${(s.top || []).map((x, i) => `<div class="item"><b style="width:22px">${i + 1}</b><b class="grow">${esc(x.first_name)}</b><b>${x.score}</b></div>`).join('')}</div><button class="btn" id="ex">${t('Готово')}</button>`; clearInterval(timer); if (s.rank && s.rank <= 3) confetti(); qEvent('game'); }
    l.body.innerHTML = h;
    $$('[data-k]', l.body).forEach(b => b.onclick = async () => { $$('[data-k]', l.body).forEach(x => x.disabled = true); b.classList.add('sel'); H.tap(); try { await U('quiz_answer', { p_id: id, p_qi: s.qi, p_choice: +b.dataset.k }); } catch (e) { toast(e.message); } lastKey = ''; draw(); });
    const ex = l.querySelector('#ex'); if (ex) ex.onclick = () => l.close();
  };
  draw(); timer = setInterval(draw, 1200);
}

// ---------- сообщения ----------
async function tDm() {
  const r = await A('admin_dm_threads'); if (!live('dm')) return;
  TB(r.items.length ? `<div class="card tight">${r.items.map(x => `<div class="item press" onclick="tDmOpen(${x.id})">${ava(x, 40)}<div class="grow"><b>${esc(x.first_name)} ${esc(x.last_name || '')}</b><div class="small ellip">${esc(x.last_text)}</div></div><div style="text-align:right"><div class="small">${x.at}</div>${x.unread ? `<span class="badge bad">${x.unread}</span>` : ''}</div></div>`).join('')}</div>`
    : `<div class="center" style="padding:40px 20px"><div class="bigic">${I('mail', 30)}</div><b>${t('Сообщений пока нет')}</b><div class="sub">${t('Ученики могут написать вам из профиля. Вы тоже можете написать ученику с его страницы.')}</div></div>`);
}
async function tDmOpen(uid) {
  const l = openLayer(t('Сообщения')); let timer; l.onclose = () => { clearInterval(timer); if (live('dm')) tDm(); };
  l.body.innerHTML = `<div class="msgs" id="dms"></div><div style="height:80px"></div>`;
  const bar = document.createElement('div'); bar.className = 'chatbar glass'; bar.style.bottom = 'calc(12px + env(safe-area-inset-bottom))';
  bar.innerHTML = `<button class="iconbtn" id="vm" style="width:44px;height:44px;border-radius:14px">${I('mic', 19)}</button><input id="di" placeholder="${t('Сообщение…')}" maxlength="1000" enterkeyhint="send"><button class="play sm" id="ds" style="width:44px;height:44px;border-radius:14px">${I('send', 19)}</button>`; l.appendChild(bar);
  const draw = async () => { let r; try { r = await A('admin_dm_list', { p_user: uid }); } catch (e) { return; } const box = l.querySelector('#dms'); if (!box) return;
    box.innerHTML = r.items.length ? r.items.map(x => `<div class="msg ${x.from_teacher ? 'me' : ''}"><div class="bb">${x.voice ? `<button class="vplay" data-v="${x.id}">${I('play', 16)} ${t('Голосовое')}</button>` : ''}${x.text ? `<span class="sel">${esc(x.text)}</span>` : ''}<span class="tm">${x.at}</span></div></div>`).join('') : `<div class="sub" style="text-align:center;padding:30px">${t('Напишите ученику первым')}</div>`;
    $$('[data-v]', box).forEach(b => b.onclick = async () => { const a = await A('admin_dm_audio', { p_id: +b.dataset.v }).catch(() => null); if (a && a.audio) new Audio(a.audio).play().catch(() => {}); });
    l.body.scrollTop = l.body.scrollHeight; };
  const send = async audio => { const i = bar.querySelector('#di'), v = i.value.trim(); if (!v && !audio) return; i.value = ''; try { await A('admin_dm_send', { p_user: uid, p_text: v, p_audio: audio || null }); H.tap(); draw(); } catch (e) { i.value = v; fail(e); } };
  bar.querySelector('#ds').onclick = () => send(); bar.querySelector('#di').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
  let rec = null; const vm = bar.querySelector('#vm');
  vm.onclick = async () => { if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
    if (rec) { const b = await rec.stop(); rec = null; vm.classList.remove('rec'); send(await blobToData(b)); return; }
    try { rec = await recordAudio(45); vm.classList.add('rec'); rec.done.then(async b => { if (!rec) return; rec = null; vm.classList.remove('rec'); send(await blobToData(b)); }); } catch (e) { toast(t('Нет доступа к микрофону')); } };
  draw(); timer = setInterval(draw, 6000);
}

// ---------- учителя (только главный) ----------
async function tStaff() {
  const [r, g] = await Promise.all([A('admin_teachers'), A('admin_groups')]); S.tgroups = g.groups; if (!live('staff')) return;
  TB(`<div class="card"><b>${t('Добавить учителя')}</b><div class="small">${t('У каждого учителя свой пароль. Он видит только свои группы и их учеников. Вы видите всех.')}</div>
      <label>${t('Имя')}</label><input id="sn" maxlength="60"><label>${t('Пароль (минимум 6 символов)')}</label><input id="sp" maxlength="40" autocomplete="off"><button class="btn mt" id="sa">${I('plus', 18)} ${t('Добавить')}</button></div>
    ${r.items.length ? `<div class="card tight">${r.items.map(x => `<div class="item"><div class="ibox">${I('user', 18)}</div><div class="grow"><b>${esc(x.name)}</b><div class="small">${t('пароль')}: <span class="sel">${esc(x.pass)}</span> · ${x.groups} ${t('групп')} · ${x.students} ${t('учеников')}</div></div><button class="iconbtn" data-del="${x.id}">${I('trash', 16)}</button></div>`).join('')}</div>` : ''}
    <div class="h">${t('Чьи группы')}</div><div class="card tight">${g.groups.map(x => `<div class="item"><b class="grow">${esc(x.name)}</b><select class="selx" style="width:auto;max-width:55%" data-g="${x.id}"><option value="">${t('Главный учитель')}</option>${r.items.map(tt => `<option value="${tt.id}" ${x.tid === tt.id ? 'selected' : ''}>${esc(tt.name)}</option>`).join('')}</select></div>`).join('') || `<div class="item sub">${t('Групп пока нет')}</div>`}</div>`);
  $('#sa').onclick = async () => { try { await A('admin_teacher_add', { p_name: $('#sn').value, p_pass: $('#sp').value }); toast(t('Учитель добавлен'), true); tStaff(); } catch (e) { fail(e); } };
  $$('[data-del]').forEach(b => b.onclick = async () => { if (!await confirmSheet(t('Удалить учителя?'), t('Его группы перейдут к вам.'), t('Удалить'), true)) return; try { await A('admin_teacher_delete', { p_id: +b.dataset.del }); tStaff(); } catch (e) { fail(e); } });
  $$('[data-g]').forEach(s => s.onchange = async () => { try { await A('admin_group_tid', { p_group: +s.dataset.g, p_tid: s.value ? +s.value : null }); toast(t('Сохранено'), true); } catch (e) { fail(e); } });
}

// ---------- еженедельная домашка, свои вопросы, медиа уроков ----------
const _tHome = tHome;
tHome = async function () { await _tHome(); const w = $('#tb .wrap'); if (w && live('hw')) w.insertAdjacentHTML('beforeend', `<button class="btn sec mt" onclick="newWeekly()">${I('repeat', 18)} ${t('Еженедельная домашка')}</button>`); };
function newWeekly() {
  const sh = openSheet(`<div class="h2">${t('Еженедельная домашка')}</div><div class="sub">${t('Каждую неделю ученики должны пройти N любых уроков. Счётчик обнуляется в понедельник — создавать заново не нужно.')}</div>
    <label>${t('Название')}</label><input id="wt" value="${t('Уроки за неделю')}" maxlength="120"><label>${t('Для кого')}</label><select id="wg" class="selx">${groupOptions()}</select><label>${t('Уроков в неделю')}</label><input id="wn" type="number" inputmode="numeric" value="5"><button class="btn mt" id="ws">${t('Задать')}</button>`);
  sh.querySelector('#ws').onclick = async () => { const g = sh.querySelector('#wg').value; try { await A('admin_homework_weekly', { p_group: g ? +g : null, p_title: sh.querySelector('#wt').value, p_n: +sh.querySelector('#wn').value || 5 }); sh.close(); toast(t('Домашка задана'), true); tHome(); } catch (e) { fail(e); } };
}
const _tTests = tTests;
tTests = async function () { await _tTests(); const w = $('#tb .wrap'); if (w && live('hw')) w.insertAdjacentHTML('beforeend', `<button class="btn sec mt" onclick="newTestOwn()">${I('edit', 18)} ${t('Контрольная со своими вопросами')}</button>`); $$('#tb .card .small').forEach(x => { if (/уроки 0–0|0–0/.test(x.textContent)) x.innerHTML = x.innerHTML.replace(/[^·]*0–0/, ' ' + t('свои вопросы')); }); };
async function pickImage() {
  return new Promise(res => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = () => { const f = inp.files[0]; if (!f) return res(null); const img = new Image(); img.onload = () => { const s = Math.min(1, 520 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); URL.revokeObjectURL(img.src); }; img.onerror = () => res(null); img.src = URL.createObjectURL(f); }; inp.click(); });
}
function newTestOwn() {
  const l = openLayer(t('Контрольная со своими вопросами')); let qs = [{ q: '', opts: ['', '', ''], a: 0 }];
  const draw = () => {
    const keep = { title: l.querySelector('#xt')?.value, m: l.querySelector('#xm')?.value, g: l.querySelector('#xg')?.value };
    l.body.innerHTML = `<label>${t('Название')}</label><input id="xt" maxlength="120" value="${esc(keep.title || '')}"><label>${t('Для кого')}</label><select id="xg" class="selx">${groupOptions(keep.g)}</select><label>${t('Минут')}</label><input id="xm" type="number" value="${keep.m || 10}">
      ${qs.map((q, i) => `<div class="card"><div class="row"><b class="grow">${t('Вопрос')} ${i + 1}</b><button class="iconbtn" data-img="${i}" title="${t('Картинка')}">${I('image', 16)}</button><button class="iconbtn ${q.recording ? 'rec' : ''}" data-au="${i}" title="${t('Аудио')}">${I('mic', 16)}</button>${qs.length > 1 ? `<button class="iconbtn" data-rm="${i}">${I('trash', 15)}</button>` : ''}</div>
        ${q.img ? `<img src="${q.img}" class="qimg"><button class="small c-bad" data-ximg="${i}">${t('Убрать картинку')}</button>` : ''}${q.audio ? `<div class="row small" style="gap:8px;margin-top:6px"><button class="c-acc" data-pa="${i}">${I('play', 14)} ${t('Аудио')}</button><button class="c-bad" data-xau="${i}">${I('x', 12)}</button></div>` : ''}
        <input data-q="${i}" value="${esc(q.q)}" placeholder="${t('Текст вопроса')}" style="margin-top:8px">${q.opts.map((o, k) => `<div class="row" style="gap:8px;margin-top:6px"><button class="toggle ${q.a === k ? 'on' : ''}" data-a="${i}:${k}"></button><input data-o="${i}:${k}" value="${esc(o)}" placeholder="${t('Вариант')} ${k + 1}"></div>`).join('')}${q.opts.length < 4 ? `<button class="small c-acc" data-ao="${i}" style="margin-top:6px">+ ${t('вариант')}</button>` : ''}</div>`).join('')}
      <button class="btn sec" id="add">${I('plus', 18)} ${t('Ещё вопрос')}</button><button class="btn mt" id="go">${t('Создать')}</button><div class="small mt">${t('Переключатель слева отмечает правильный ответ. К вопросу можно добавить картинку или записать аудио.')}</div>`;
    $$('[data-q]', l.body).forEach(x => x.oninput = () => qs[+x.dataset.q].q = x.value);
    $$('[data-o]', l.body).forEach(x => x.oninput = () => { const [i, k] = x.dataset.o.split(':').map(Number); qs[i].opts[k] = x.value; });
    $$('[data-a]', l.body).forEach(x => x.onclick = () => { const [i, k] = x.dataset.a.split(':').map(Number); qs[i].a = k; draw(); });
    $$('[data-ao]', l.body).forEach(x => x.onclick = () => { qs[+x.dataset.ao].opts.push(''); draw(); });
    $$('[data-rm]', l.body).forEach(x => x.onclick = () => { qs.splice(+x.dataset.rm, 1); draw(); });
    $$('[data-img]', l.body).forEach(x => x.onclick = async () => { const d = await pickImage(); if (d) { qs[+x.dataset.img].img = d; draw(); } });
    $$('[data-ximg]', l.body).forEach(x => x.onclick = () => { delete qs[+x.dataset.ximg].img; draw(); });
    $$('[data-xau]', l.body).forEach(x => x.onclick = () => { delete qs[+x.dataset.xau].audio; draw(); });
    $$('[data-pa]', l.body).forEach(x => x.onclick = () => new Audio(qs[+x.dataset.pa].audio).play().catch(() => {}));
    $$('[data-au]', l.body).forEach(x => x.onclick = async () => { const q = qs[+x.dataset.au];
      if (q.rec) { const b = await q.rec.stop(); delete q.rec; q.recording = false; q.audio = await blobToData(b); draw(); return; }
      try { q.rec = await recordAudio(20); q.recording = true; draw(); toast(t('Запись… нажмите ещё раз, чтобы остановить'), true); q.rec.done.then(async b => { if (!q.rec) return; delete q.rec; q.recording = false; q.audio = await blobToData(b); draw(); }); } catch (e) { toast(t('Нет доступа к микрофону')); } });
    l.querySelector('#add').onclick = () => { qs.push({ q: '', opts: ['', '', ''], a: 0 }); draw(); };
    l.querySelector('#go').onclick = async () => {
      const clean = qs.map(q => { const opts = q.opts.map(o => o.trim()), keepI = opts.map((o, k) => o ? k : -1).filter(k => k >= 0); const r = { q: q.q.trim(), opts: keepI.map(k => opts[k]), a: keepI.indexOf(q.a) }; if (q.img) r.img = q.img; if (q.audio) r.audio = q.audio; return r; }).filter(q => (q.q || q.img || q.audio) && q.opts.length >= 2 && q.a >= 0);
      if (!clean.length) return toast(t('Заполните хотя бы один вопрос с двумя вариантами и правильным ответом'));
      const g = l.querySelector('#xg').value;
      try { await A('admin_test_create2', { p_group: g ? +g : null, p_title: l.querySelector('#xt').value, p_questions: clean, p_minutes: +l.querySelector('#xm').value || 10 }); l.close(); toast(t('Контрольная создана'), true); tTests(); } catch (e) { fail(e); }
    };
  };
  draw();
}
const _customEditor = customEditor;
customEditor = function (id) {
  _customEditor(id); if (!id) return; const l = $$('.layer').pop(); if (!l) return;
  const box = document.createElement('div'); box.className = 'card'; box.innerHTML = `<b>${t('Фото и голос учителя')}</b><div class="small">${t('Ученики увидят картинку и услышат вашу запись перед упражнениями.')}</div><div id="mm" class="small" style="margin-top:8px">…</div>
    <div class="grid2" style="margin:10px 0 0"><button class="btn sm sec" id="mi">${I('image', 15)} ${t('Фото')}</button><button class="btn sm sec" id="ma">${I('mic', 15)} ${t('Голос')}</button></div><button class="btn sm mt" id="ms">${t('Сохранить медиа')}</button>`;
  l.body.appendChild(box); let img = null, audio = null, rec = null;
  const show = () => { box.querySelector('#mm').innerHTML = `${img ? `<img src="${img}" class="qimg">` : t('Фото нет')} · ${audio ? `<button class="c-acc" id="mp">${I('play', 13)} ${t('Послушать')}</button>` : t('Голоса нет')}`; const mp = box.querySelector('#mp'); if (mp) mp.onclick = () => new Audio(audio).play().catch(() => {}); };
  A('admin_custom_media_get', { p_id: id }).then(r => { img = r.img || null; audio = r.audio || null; show(); }).catch(() => show());
  box.querySelector('#mi').onclick = async () => { const d = await pickImage(); if (d) { img = d; show(); } };
  box.querySelector('#ma').onclick = async () => { const b = box.querySelector('#ma');
    if (rec) { const bl = await rec.stop(); rec = null; b.classList.remove('rec'); audio = await blobToData(bl); show(); return; }
    try { rec = await recordAudio(60); b.classList.add('rec'); toast(t('Запись… нажмите ещё раз, чтобы остановить'), true); rec.done.then(async bl => { if (!rec) return; rec = null; b.classList.remove('rec'); audio = await blobToData(bl); show(); }); } catch (e) { toast(t('Нет доступа к микрофону')); } };
  box.querySelector('#ms').onclick = async () => { try { await A('admin_custom_media', { p_id: id, p_img: img || '', p_audio: audio || '' }); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
};
// ученик: медиа перед уроком учителя и свои вопросы в контрольной
const _startCustom = startCustom;
startCustom = async function (id) {
  let m = {}; try { m = await U('custom_media_get', { p_id: id }); } catch (e) {}
  if (!m.img && !m.audio) return _startCustom(id);
  const sh = openSheet(`<div class="h2">${t('Урок учителя')}</div>${m.img ? `<img src="${m.img}" class="qimg" style="max-height:260px">` : ''}${m.audio ? `<button class="btn sec mt" id="pa">${I('play', 18)} ${t('Послушать учителя')}</button>` : ''}<button class="btn mt" id="go">${t('К упражнениям')}</button>`);
  const pa = sh.querySelector('#pa'); if (pa) pa.onclick = () => new Audio(m.audio).play().catch(() => {});
  sh.querySelector('#go').onclick = () => { sh.close(); _startCustom(id); };
};
const _testExercises = testExercises;
testExercises = function (x) {
  if (!x.questions) return _testExercises(x);
  return x.questions.map(q => ({ t: 'mcq', p: 'Выберите правильный вариант', q: q.q || '', opts: q.opts, a: q.a, img: q.img, audio: q.audio }));
};
// вкладка «Группа» у ученика: отметка и викторина
const _groupTab = groupTab;
groupTab = async function () {
  await _groupTab(); if (S.user.role === 'teacher') return;
  $('#main .seg')?.insertAdjacentHTML('afterend', `<div class="grid2" style="margin:8px 14px 0"><button class="btn sec sm" onclick="attendScan()">${I('qr', 16)} ${t('Отметиться')}</button><button class="btn sec sm" onclick="quizJoin()">${I('trophy', 16)} ${t('Викторина')}</button></div>`);
};
// страница ученика у учителя: написать сообщение
const _userPage = userPage;
userPage = async function (id) {
  await _userPage(id); const l = $$('.layer').pop(); const pr = l && l.querySelector('#pr');
  if (pr) pr.insertAdjacentHTML('afterend', `<button class="btn sec" id="dmw">${I('mail', 18)} ${t('Написать ученику')}</button>`), l.querySelector('#dmw').onclick = () => tDmOpen(id);
};
