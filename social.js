// ================= Группа: чат и задания =================
let CHAT = { scope: null, last: 0, timer: null, msgs: [] };
async function groupTab() {
  const u = S.user; S.gtab = S.gtab || 'chat';
  clearInterval(CHAT.timer); $('#chatbar')?.remove();
  if (u.role === 'teacher' && !S.tgroups) { try { S.tgroups = (await A('admin_groups')).groups; } catch (e) { S.tgroups = []; } }
  V(`<div class="seg">${[['chat', 'Чат'], ['tasks', 'Задания']].map(([k, n]) => `<button class="${S.gtab === k ? 'on' : ''}" onclick="S.gtab='${k}';H.sel();groupTab()">${t(n)}</button>`).join('')}</div><div id="gb"></div>`);
  S.gtab === 'chat' ? chatView() : tasksView();
}
function chatScopes() {
  const u = S.user, a = [{ id: null, name: t('Общий чат') }];
  if (u.role === 'teacher') (S.tgroups || []).forEach(g => a.push({ id: g.id, name: g.name }));
  else if (u.group) a.push({ id: u.group.id, name: u.group.name });
  return a;
}
function chatView() {
  const u = S.user, scopes = chatScopes();
  if (CHAT.scope === undefined || !scopes.some(s => s.id === CHAT.scope)) CHAT.scope = u.group ? u.group.id : null;
  const gb = $('#gb');
  gb.innerHTML = `${u.role !== 'teacher' && !u.group ? `<div class="card row"><div class="ibox">${I('users', 20)}</div><div class="grow"><b>${t('Вступите в группу')}</b><div class="small">${t('Код группы даёт учитель')}</div></div><button class="btn sm" onclick="joinGroup()">${t('Ввести код')}</button></div>` : ''}
    ${u.group && u.role !== 'teacher' ? `<div class="wrap row" style="margin:4px 0"><span class="small grow">${t('Группа')}: <b style="color:var(--tx)">${esc(u.group.name)}</b></span><button class="small c-tx2" onclick="leaveGroup()">${t('Выйти из группы')}</button></div>` : ''}
    ${scopes.length > 1 ? `<div class="chips">${scopes.map(s => `<button class="${CHAT.scope === s.id ? 'on' : ''}" data-sc="${s.id ?? ''}">${esc(s.name)}</button>`).join('')}</div>` : ''}
    <div class="msgs" id="ms">${skel(3, 46)}</div><div style="height:70px"></div>`;
  $$('[data-sc]', gb).forEach(b => b.onclick = () => { CHAT.scope = b.dataset.sc ? +b.dataset.sc : null; H.sel(); chatView(); });
  let bar = $('#chatbar'); if (!bar) { bar = document.createElement('div'); bar.id = 'chatbar'; bar.className = 'chatbar glass'; app.appendChild(bar); }
  bar.innerHTML = `<input id="ci" placeholder="${t('Сообщение…')}" maxlength="500" enterkeyhint="send"><button class="play sm" id="cs" style="width:44px;height:44px;border-radius:14px">${I('send', 19)}</button>`;
  const send = async () => {
    const i = $('#ci'), v = i.value.trim(); if (!v) return; i.value = '';
    try { await U('chat_send', { p_group: CHAT.scope, p_text: v }); H.tap(); pollChat(); } catch (e) { i.value = v; fail(e); }
  };
  $('#cs').onclick = send; $('#ci').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
  CHAT.last = 0; CHAT.msgs = []; CHAT.day = null;
  clearInterval(CHAT.timer); CHAT.timer = setInterval(() => { if (document.visibilityState === 'visible') pollChat(); }, 4000);
  onLeave = () => { clearInterval(CHAT.timer); $('#chatbar')?.remove(); };
  pollChat(true);
}
async function pollChat(first) {
  const scope = CHAT.scope;
  try {
    const r = await U('chat_list', { p_group: scope, p_after: CHAT.last });
    if (scope !== CHAT.scope || S.tab !== 'group' || S.gtab !== 'chat') return;
    const ms = $('#ms'); if (!ms) return;
    if (first) ms.innerHTML = '';
    if (!r.messages.length) { if (first) ms.innerHTML = `<div class="center" style="padding:40px 10px"><div class="bigic">${I('chat', 32)}</div><b>${t('Пока тихо')}</b><div class="sub">${t('Напишите первое сообщение')}</div></div>`; return; }
    if (CHAT.last === 0) ms.innerHTML = '';
    const m = $('#main'), atBottom = m.scrollHeight - m.scrollTop - m.clientHeight < 120;
    let day = CHAT.day;
    r.messages.forEach(x => {
      if (x.day !== day) { day = x.day; ms.insertAdjacentHTML('beforeend', `<div class="small" style="text-align:center;margin:12px 0 4px">${x.day}</div>`); }
      const me = x.uid === S.user.id;
      ms.insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : ''}" data-id="${x.id}">${me ? '' : ava(x, 30)}<div class="bb">${me ? '' : `<div class="nm">${esc(x.first_name)}${x.role === 'teacher' ? ' · ' + t('учитель') : ''}</div>`}<span class="sel">${esc(x.text)}</span><span class="tm">${x.at}</span></div></div>`);
      CHAT.last = Math.max(CHAT.last, x.id);
    });
    CHAT.day = day;
    $$('.msg[data-id]', ms).forEach(el => { if (el._b) return; el._b = 1; let tm; el.addEventListener('touchstart', () => { tm = setTimeout(() => msgMenu(el), 550); }, { passive: true }); el.addEventListener('touchend', () => clearTimeout(tm)); el.addEventListener('contextmenu', e => { e.preventDefault(); msgMenu(el); }); });
    if (first || atBottom) m.scrollTop = m.scrollHeight;
  } catch (e) { if (first) { const ms = $('#ms'); if (ms) ms.innerHTML = `<div class="card">${esc(e.message)}</div>`; } }
}
function msgMenu(el) {
  const mine = el.classList.contains('me'); if (!mine && S.user.role !== 'teacher') return;
  H.warn();
  const sh = openSheet(`<div class="h2">${t('Сообщение')}</div><button class="btn danger mt" id="d">${I('trash', 18)} ${t('Удалить')}</button><button class="btn sec mt" id="c">${t('Отмена')}</button>`);
  sh.querySelector('#c').onclick = () => sh.close();
  sh.querySelector('#d').onclick = async () => { try { await U('chat_delete', { p_id: +el.dataset.id }); el.remove(); sh.close(); } catch (e) { fail(e); } };
}
function joinGroup() {
  const sh = openSheet(`<div class="h2">${t('Вступить в группу')}</div><div class="sub">${t('Введите 6-значный код, который дал учитель')}</div><input id="gc" class="mt" maxlength="6" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:4px;font-size:22px;text-align:center"><button class="btn mt" id="gj">${t('Вступить')}</button>`);
  sh.querySelector('#gj').onclick = async () => { try { const r = await U('group_join', { p_code: sh.querySelector('#gc').value }); setUser(r.user); sh.close(); toast(t('Вы в группе «{g}»', { g: r.user.group.name }), true); CHAT.scope = r.user.group.id; groupTab(); } catch (e) { fail(e); } };
}
async function leaveGroup() { if (!await confirmSheet(t('Выйти из группы?'), t('Вы сможете вернуться по коду.'), t('Выйти'), true)) return; try { const r = await U('group_leave'); setUser(r.user); CHAT.scope = null; groupTab(); } catch (e) { fail(e); } }

async function tasksView() {
  const gb = $('#gb'); gb.innerHTML = skel(3);
  try {
    const { tasks } = await U('tasks_list'); S.tasks = tasks; if (S.tab !== 'group' || S.gtab !== 'tasks') return;
    const st = x => !x.status ? `<span class="badge acc">${t('Новое')}</span>` : x.status === 'graded' ? `<span class="badge ok">${x.score}/100</span>` : `<span class="badge warn">${t('На проверке')}</span>`;
    gb.innerHTML = tasks.length ? tasks.map(x => `<div class="card press" onclick="taskOpen(${x.id})"><div class="row"><div class="ibox" style="--c:${/IELTS/.test(x.title) ? '#14A39A' : 'var(--acc)'}">${I(/голос|Speaking/i.test(x.title) ? 'mic' : 'file', 19)}</div><div class="grow"><b class="ellip" style="display:block">${esc(x.title)}</b><div class="small">${t('до {n} XP', { n: x.xp })}</div></div>${st(x)}</div></div>`).join('')
      : `<div class="center" style="padding:60px 20px"><div class="bigic">${I('file', 32)}</div><b>${t('Заданий пока нет')}</b><div class="sub">${t('Учитель добавит их здесь')}</div></div>`;
  } catch (e) { gb.innerHTML = `<div class="card">${esc(e.message)}</div>`; }
}
function taskOpen(id) {
  const x = S.tasks.find(a => a.id === id), locked = x.status === 'graded', canRec = !!(navigator.mediaDevices && window.MediaRecorder);
  let audio = null, rec = null, chunks = [], t0 = 0, tmr;
  const sh = openSheet(`<div class="h2">${esc(x.title)}</div><div class="sel" style="white-space:pre-wrap;margin:8px 0 12px;line-height:1.55">${esc(x.body)}</div>
    ${x.feedback ? `<div class="card" style="margin:0 0 12px"><div class="small">${t('Комментарий учителя')}</div>${esc(x.feedback)}</div>` : ''}
    <textarea id="tt" rows="5" placeholder="${t('Ваш ответ…')}" ${locked ? 'disabled' : ''}>${esc(x.text || '')}</textarea>
    ${locked ? `<div class="badge ok mt">${t('Оценка')}: ${x.score}/100</div>` : `
      ${canRec ? `<div class="card row" style="margin:12px 0 0"><button class="play sm" id="rb">${I('mic', 20)}</button><div class="grow"><b id="rs">${x.has_audio ? t('Голосовой ответ уже отправлен') : t('Голосовой ответ')}</b><div class="small" id="rt">${t('Нажмите, чтобы записать (до 2 минут)')}</div></div></div><audio id="ap" controls style="width:100%;margin-top:10px;display:none"></audio>` : ''}
      <button class="btn mt" id="sb">${t('Отправить учителю')}</button>`}`, () => { try { rec && rec.state === 'recording' && rec.stop(); } catch (e) {} clearInterval(tmr); });
  const rb = sh.querySelector('#rb');
  if (rb) rb.onclick = async () => {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mt = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
      rec = new MediaRecorder(stream, mt ? { mimeType: mt, audioBitsPerSecond: 24000 } : undefined); chunks = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => { stream.getTracks().forEach(tr => tr.stop()); clearInterval(tmr); const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); const fr = new FileReader(); fr.onload = () => { audio = fr.result; const ap = sh.querySelector('#ap'); ap.src = audio; ap.style.display = 'block'; }; fr.readAsDataURL(blob); rb.innerHTML = I('mic', 20); sh.querySelector('#rs').textContent = t('Запись готова'); sh.querySelector('#rt').textContent = t('Можно прослушать и отправить'); };
      rec.start(); t0 = Date.now(); rb.innerHTML = I('stop', 20); sh.querySelector('#rs').textContent = t('Идёт запись…'); H.tap();
      tmr = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); sh.querySelector('#rt').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · ${t('нажмите, чтобы остановить')}`; if (s >= 120) rec.stop(); }, 500);
    } catch (e) { toast(t('Нет доступа к микрофону')); }
  };
  const b = sh.querySelector('#sb');
  if (b) b.onclick = async () => { b.disabled = true; try { await U('task_submit2', { p_task: id, p_text: sh.querySelector('#tt').value, p_audio: audio }); sh.close(); toast(t('Отправлено учителю'), true); tasksView(); } catch (e) { fail(e); b.disabled = false; } };
}

// ================= Рейтинг: лига, все, группа, друзья =================
let RSC = 'league';
const LEAGUES = [['Бронза', '#C9884F'], ['Серебро', '#B9C3CC'], ['Золото', '#E9B949'], ['Сапфир', '#3E8BFF'], ['Алмаз', '#7FE3FF']];
async function rank() {
  V(`<div class="wrap"><h1 class="h1">${t('Рейтинг')}</h1></div><div class="seg">${[['league', 'Лига'], ['all', 'Все'], ['group', 'Группа'], ['friends', 'Друзья']].map(([k, n]) => `<button class="${RSC === k ? 'on' : ''}" onclick="RSC='${k}';H.sel();rank()">${t(n)}</button>`).join('')}</div><div id="rk">${skel(5, 60)}</div>`);
  try {
    if (RSC === 'league') return leagueView();
    if (RSC === 'friends') return friendsView();
    const r = await U('leaderboard2', { p_scope: RSC }); if (S.tab !== 'rank') return;
    const el = $('#rk'); if (!el) return;
    if (RSC === 'group' && !S.user.group) return el.innerHTML = `<div class="center" style="padding:50px 20px"><div class="bigic">${I('users', 32)}</div><b>${t('Вы не в группе')}</b><button class="btn sm" onclick="S.gtab='chat';go('group');joinGroup()">${t('Ввести код группы')}</button></div>`;
    if (!r.top.length) return el.innerHTML = `<div class="center" style="padding:50px 20px"><div class="bigic">${I('trophy', 32)}</div><b>${t('Пока пусто')}</b><div class="sub">${t('Пройдите урок, чтобы попасть в рейтинг')}</div></div>`;
    const p = r.top.slice(0, 3), H3 = [92, 70, 56], C3 = ['var(--gold)', '#B9C3CC', '#D08A55'];
    el.innerHTML = `<div class="row" style="justify-content:center;align-items:flex-end;gap:10px;margin:18px 14px 8px">${[1, 0, 2].map(i => p[i] ? `<div class="col" style="flex:1;align-items:center;gap:6px">${ava(p[i], i ? 48 : 60)}<b class="ellip" style="max-width:100%;font-size:13.5px">${esc(p[i].first_name)}</b><span class="small">${p[i].xp} XP</span><div style="width:100%;height:${H3[i]}px;border-radius:14px 14px 4px 4px;background:linear-gradient(180deg,color-mix(in srgb,${C3[i]} 45%,transparent),color-mix(in srgb,${C3[i]} 8%,transparent));border:1px solid color-mix(in srgb,${C3[i]} 50%,transparent);display:flex;justify-content:center;padding-top:8px;font-weight:800;font-size:20px">${i + 1}</div></div>` : '<div style="flex:1"></div>').join('')}</div>
      <div class="card tight">${r.top.map((x, i) => `<div class="item ${x.id === r.me ? 'on' : ''}"><b style="width:24px;color:var(--tx2)">${i + 1}</b>${ava(x, 38)}<div class="grow"><b class="ellip" style="display:block">${esc(x.first_name)}${x.id === r.me ? ' · ' + t('вы') : ''}</b><div class="small">${t(titleOf(x.xp).name)} · <span class="c-fire">${IF('flame', 11)}</span> ${x.streak}</div></div><b class="c-xp">${x.xp}</b></div>`).join('')}</div>`;
  } catch (e) { fail(e); }
}
async function leagueView() {
  const r = await U('league_get'), el = $('#rk'); if (!el || RSC !== 'league') return;
  const L = LEAGUES[r.league], me = r.top.findIndex(x => x.id === r.me);
  el.innerHTML = `<div class="card" style="text-align:center;background:linear-gradient(160deg,color-mix(in srgb,${L[1]} 26%,transparent),transparent 70%),var(--surface);border-color:color-mix(in srgb,${L[1]} 45%,transparent)">
      <div class="bigic" style="--c:${L[1]};margin:0 auto 8px">${I('shield', 36)}</div><b style="font-size:21px">${t('Лига')}: ${t(L[0])}</b><div class="sub">${t('До конца недели: {d} дн.', { d: r.days_left })}</div>
      <div class="row" style="justify-content:center;gap:6px;margin-top:12px">${LEAGUES.map((x, i) => `<span style="width:28px;height:6px;border-radius:3px;background:${i <= r.league ? x[1] : 'var(--line)'}"></span>`).join('')}</div>
      <div class="small" style="margin-top:12px">${r.up ? t('Наберите {n} XP за неделю, чтобы перейти в лигу «{l}».', { n: r.up, l: t(LEAGUES[r.league + 1][0]) }) : t('Вы в высшей лиге!')}${r.down ? ' ' + t('Меньше {n} XP — спуск на лигу ниже.', { n: r.down }) : ''}</div>
      ${r.prev !== null && r.prev !== undefined && r.prev !== r.league ? `<div class="badge ${r.league > r.prev ? 'ok' : 'bad'} mt">${r.league > r.prev ? t('Повышение!') : t('Понижение')}</div>` : ''}</div>
    <div class="h" style="margin-bottom:6px">${t('XP за эту неделю')}</div>
    <div class="card tight">${r.top.length ? r.top.map((x, i) => `<div class="item ${x.id === r.me ? 'on' : ''}"><b style="width:24px;color:var(--tx2)">${i + 1}</b>${ava(x, 38)}<div class="grow"><b class="ellip" style="display:block">${esc(x.first_name)}${x.id === r.me ? ' · ' + t('вы') : ''}</b><div class="small">@${esc(x.nick)}</div></div>${r.up && x.xp >= r.up ? `<span class="c-ok">${I('zap', 16)}</span>` : ''}<b class="c-xp">${x.xp}</b></div>`).join('') : `<div class="item sub">${t('Пока пусто')}</div>`}</div>`;
}
async function friendsView() {
  const r = await U('friends_list'), el = $('#rk'); if (!el || RSC !== 'friends') return; S.friends = r.friends;
  const pend = r.duels.filter(d => !d.mine && d.b_score === null), others = r.duels.filter(d => !(!d.mine && d.b_score === null));
  el.innerHTML = `<div class="wrap row" style="gap:8px;margin-top:6px"><input id="fn" placeholder="${t('Ник друга')}" autocapitalize="off"><button class="btn sm" id="fa" style="padding:12px 16px">${I('plus', 18)}</button></div>
    ${pend.map(d => `<div class="card accent row"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I('zap', 20)}</div><div class="grow"><b>${t('{n} вызывает на дуэль!', { n: esc(d.other) })}</b><div class="small" style="color:inherit;opacity:.8">${t('Его счёт: {s}. Сможете больше?', { s: d.a_score })}</div></div><button class="btn sm" style="background:#fff;color:var(--acc)" onclick="acceptDuel(${d.id})">${t('Играть')}</button></div>`).join('')}
    <div class="h" style="margin-bottom:6px">${t('Друзья')}</div>
    ${r.friends.length ? `<div class="card tight">${r.friends.map(f => `<div class="item"><div class="press row grow" style="gap:12px" onclick="friendMenu(${f.id})">${ava(f, 40)}<div class="grow"><b class="ellip" style="display:block">${esc(f.first_name)} ${esc(f.last_name || '')}</b><div class="small">${t('{x} XP за неделю', { x: f.week })} · <span class="c-fire">${IF('flame', 11)}</span> ${f.streak} · ${ago(f.last_day)}</div></div></div><button class="btn sm sec" onclick="startDuel(${f.id})">${I('zap', 15)} ${t('Дуэль')}</button></div>`).join('')}</div>`
      : `<div class="center" style="padding:30px 20px"><div class="bigic">${I('users', 32)}</div><b>${t('Добавьте друзей по нику')}</b><div class="sub">${t('Смотрите их серию и опыт, вызывайте на дуэли.')}</div></div>`}
    ${others.length ? `<div class="h" style="margin-bottom:6px">${t('Дуэли')}</div><div class="card tight">${others.map(d => { const my = d.mine ? d.a_score : d.b_score, their = d.mine ? d.b_score : d.a_score, wait = d.b_score === null;
      return `<div class="item"><div class="ibox" style="--c:${wait ? 'var(--tx3)' : my > their ? 'var(--ok)' : my < their ? 'var(--bad)' : 'var(--warn)'}">${I(wait ? 'clock' : my > their ? 'trophy' : 'zap', 18)}</div><div class="grow"><b>${t('с {n}', { n: esc(d.other) })}</b><div class="small">${d.day} · ${wait ? t('ждём соперника') : my > their ? t('победа') : my < their ? t('поражение') : t('ничья')}</div></div><b>${my}${wait ? '' : ' : ' + their}</b></div>`; }).join('')}</div>` : ''}`;
  $('#fa').onclick = async () => { const v = $('#fn').value.trim(); if (!v) return; try { await U('friend_add', { p_nick: v }); toast(t('Друг добавлен'), true); friendsView(); } catch (e) { fail(e); } };
  $('#fn').onkeydown = e => { if (e.key === 'Enter') $('#fa').click(); };
  S.duels = r.duels;
}
async function friendMenu(id) {
  const f = S.friends.find(x => x.id === id);
  const sh = openSheet(`<div class="center" style="padding:4px 0">${ava(f, 64)}<b style="font-size:18px">${esc(f.first_name)} ${esc(f.last_name || '')}</b><div class="sub">@${esc(f.nick)} · ${f.xp} XP · ${t(titleOf(f.xp).name)}</div></div><button class="btn mt" id="dl">${I('zap', 18)} ${t('Вызвать на дуэль')}</button><button class="btn ghost mt" id="rm">${t('Удалить из друзей')}</button>`);
  sh.querySelector('#dl').onclick = () => { sh.close(); startDuel(id); };
  sh.querySelector('#rm').onclick = async () => { try { await U('friend_remove', { p_id: id }); sh.close(); friendsView(); } catch (e) { fail(e); } };
}
async function startDuel(fid) {
  const f = S.friends.find(x => x.id === fid); if (!S.L) S.L = await loadLessons(); if (!PROG) await loadProgress().catch(() => {});
  const seed = Math.floor(Math.random() * 1e6), lvl = Math.min(6, PROG ? lvOf(PROG.next || 300) : 1);
  speedGame({ seed, lvl, text: t('Дуэль с {n}: 60 секунд на скорость. Потом {n} сыграет на тех же словах.', { n: f.first_name }),
    onScore: async (score, l) => { try { await U('duel_create', { p_friend: fid, p_seed: seed, p_lvl: lvl, p_score: score }); } catch (e) { fail(e); } resultScreen(l, t('Вызов отправлен'), t('Ваш счёт: {s}. Ждём, сколько наберёт {n}.', { s: score, n: f.first_name }), () => startDuel(fid)); } });
}
async function acceptDuel(id) {
  const d = (S.duels || []).find(x => x.id === id); if (!d) return; if (!S.L) S.L = await loadLessons();
  speedGame({ seed: d.seed, lvl: d.lvl, text: t('Дуэль с {n}: те же слова, 60 секунд. Его счёт: {s}.', { n: d.other, s: d.a_score }),
    onScore: async (score, l) => { try { const r = await U('duel_answer', { p_id: id, p_score: score }); setUser(r.user); if (r.won) confetti();
      resultScreen(l, r.draw ? t('Ничья!') : r.won ? t('Победа! +10 кристаллов') : t('Поражение'), t('Ваш счёт: {s} · соперник: {o}', { s: score, o: r.a_score }), () => { RSC = 'friends'; go('rank', true); }); } catch (e) { fail(e); l.close(); } } });
}

// ================= Профиль =================
const BADGES = [['award', 'Первый урок', u => u.lessons_done >= 1], ['book', '10 уроков', u => u.lessons_done >= 10], ['layers', '50 уроков', u => u.lessons_done >= 50], ['star', '100 уроков', u => u.lessons_done >= 100], ['ielts', 'Весь курс', u => u.lessons_done >= 400],
  ['flame', 'Серия 7 дней', u => u.streak >= 7], ['crown', 'Серия 30 дней', u => u.streak >= 30], ['target', '10 без ошибок', u => u.perfect >= 10], ['zap', '1000 XP', u => u.xp >= 1000], ['timer', 'Скорость 20+', u => u.best_speed >= 20], ['bookmark', 'Словарь 20+', u => (u.saved || []).length >= 20], ['users', 'В группе', u => !!u.group]];
async function me() {
  const draw = () => {
    const u = S.user, into = u.xp % 100, got = BADGES.filter(b => b[2](u)).length;
    V(`<div class="center" style="padding:12px 14px 4px;gap:8px">${ava(u, 92)}<h1 class="h1" style="margin-top:6px">${esc(u.first_name)} ${esc(u.last_name || '')}</h1><div class="sub">@${esc(u.nick)}${u.role === 'teacher' ? ' · ' + t('Учитель') : ''}${u.group ? ' · ' + esc(u.group.name) : ''}</div><span class="badge warn">${I(titleOf(u.xp).icon, 12)} ${t(titleOf(u.xp).name)}</span>
      <button class="badge acc press" onclick="customize()">${I('palette', 13)} ${t('Оформление профиля')}</button></div>
      <div class="card"><div class="row"><b class="grow">${t('Уровень')} ${u.level}</b><span class="small">${into}/100 XP</span></div><div class="bar" style="margin-top:10px"><i style="width:${into}%;background:var(--gold)"></i></div>
        <div class="row" style="margin-top:14px"><b class="grow">${t('Курс')}</b><span class="small">${u.lessons_done}/400</span></div><div class="bar" style="margin-top:10px"><i style="width:${u.lessons_done / 4}%;background:var(--ok)"></i></div></div>
      <div class="grid2"><div class="stat"><span class="c-fire">${IF('flame', 20)}</span><b>${u.streak}</b><span>${t('дней подряд')}</span></div><div class="stat"><span class="c-xp">${IF('zap', 20)}</span><b>${u.xp}</b><span>${t('всего XP')}</span></div>
        <div class="stat"><span class="c-ok">${I('target', 20)}</span><b>${u.perfect}</b><span>${t('уроков без ошибок')}</span></div><div class="stat"><span class="c-acc">${I('timer', 20)}</span><b>${u.best_speed}</b><span>${t('рекорд скорости')}</span></div></div>
      <div class="card tight">
        <div class="item press" onclick="statsPage()"><div class="ibox" style="--c:var(--ok)">${I('chart', 20)}</div><div class="grow"><b>${t('Моя статистика')}</b><div class="small">${t('Календарь, сертификаты, похвала')}</div></div><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="openShop()"><div class="ibox" style="--c:var(--acc2)">${I('bag', 20)}</div><b class="grow">${t('Магазин')}</b><span class="badge">${I('gem', 12)} ${u.gems}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="invite()"><div class="ibox" style="--c:var(--ok)">${I('gift', 20)}</div><div class="grow"><b>${t('Пригласить друга')}</b><div class="small">${t('+50 кристаллов вам и другу')}</div></div><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="shareStreak()"><div class="ibox" style="--c:#FF8A3D">${I('share', 20)}</div><div class="grow"><b>${t('Поделиться серией')}</b><div class="small">${t('В сторис или чат Telegram')}</div></div><span class="chev">${I('right', 18)}</span></div>
      </div>
      <div class="h">${t('Настройки')}</div>
      <div class="card tight">
        <div class="item press" onclick="langSheet()"><div class="ibox">${I('globe', 20)}</div><b class="grow">${t('Язык')}</b><span class="small">${LANG === 'uz' ? "O'zbekcha" : 'Русский'}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="themeSheet()"><div class="ibox" style="--c:#A77BFF">${I('palette', 20)}</div><b class="grow">${t('Тема')}</b><span class="small">${t(THEME_NAMES[u.theme] || 'Тёмная')}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="goalSheet()"><div class="ibox" style="--c:var(--ok)">${I('target', 20)}</div><b class="grow">${t('Цель на день')}</b><span class="small">${u.daily_goal} ${t('уроков')}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="studyTimeSheet()"><div class="ibox" style="--c:var(--gold)">${I('clock', 20)}</div><b class="grow">${t('Время занятий')}</b><span class="small">${u.study_time || t('не задано')}</span><span class="chev">${I('right', 18)}</span></div>
        ${u.role === 'teacher' ? '' : `<div class="item press" onclick="placementTest()"><div class="ibox" style="--c:#00B8D9">${I('target', 20)}</div><b class="grow">${t('Тест на уровень')}</b><span class="chev">${I('right', 18)}</span></div>`}
        <div class="item"><div class="ibox" style="--c:var(--warn)">${I('volume', 20)}</div><b class="grow">${t('Звуки')}</b><button class="toggle ${SET.sound ? 'on' : ''}" onclick="SET.sound=!SET.sound;this.classList.toggle('on',SET.sound);H.sel()"></button></div>
      </div>
      <div class="h">${t('Достижения')} <span class="sub">${got}/${BADGES.length}</span></div>
      <div class="grid3">${BADGES.map(([ic, n, f]) => `<div class="stat" style="text-align:center;padding:12px 6px;${f(u) ? '' : 'opacity:.35'}"><div class="ibox" style="margin:0 auto;--c:${f(u) ? 'var(--gold)' : 'var(--tx3)'}">${I(ic, 20)}</div><div style="font-size:12px;margin-top:8px">${t(n)}</div></div>`).join('')}</div>
      ${u.role === 'teacher' ? '' : `<div class="wrap" style="margin-top:18px"><button class="btn sec" onclick="teacherLogin()">${I('shield', 18)} ${t('Вход для учителя')}</button></div>`}
      <div class="small" style="text-align:center;margin:18px">Teacher AJ · v4</div>`, true);
  };
  draw(); await refreshMe(); if (S.tab === 'me') draw();
}
const THEME_NAMES = { dark: 'Тёмная', light: 'Светлая', neon: 'Неон', sakura: 'Сакура', space: 'Космос' };
const THEME_PRICE = { neon: 150, sakura: 150, space: 200 };
function langSheet() {
  const sh = openSheet(`<div class="h2">${t('Язык')}</div><div class="card tight" style="margin:10px 0 0">${[['ru', 'Русский'], ['uz', "O'zbekcha"]].map(([k, n]) => `<div class="item press" data-l="${k}"><b class="grow">${n}</b>${LANG === k ? `<span class="c-acc">${I('check', 20)}</span>` : ''}</div>`).join('')}</div><div class="small mt">${t('Переводы слов в уроках пока на русском.')}</div>`);
  $$('[data-l]', sh).forEach(b => b.onclick = async () => { try { await setPref('lang', b.dataset.l); sh.close(); shell(); } catch (e) { fail(e); } });
}
function themeSheet() {
  const u = S.user, own = th => th === 'dark' || th === 'light' || u.owned.includes('theme:' + th);
  const bgs = { dark: 'linear-gradient(135deg,#0A1016,#1d3350)', light: 'linear-gradient(135deg,#F2F5F8,#cfe0f7)', neon: 'linear-gradient(135deg,#07060E,#FF2EA6 60%,#00E5FF)', sakura: 'linear-gradient(135deg,#FFF6F8,#F49AB8)', space: 'radial-gradient(1px 1px at 30% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 60%,#fff,transparent),linear-gradient(135deg,#05071A,#4b3bbf)' };
  const sh = openSheet(`<div class="h2">${t('Тема оформления')}</div><div class="grid2" style="margin:12px 0 0">${Object.keys(THEMES).map(th => `<button class="shopit press ${u.theme === th ? 'on' : ''}" data-th="${th}"><div class="swatch" style="background:${bgs[th]}"></div><b style="display:block;margin-top:8px;font-size:14px">${t(THEME_NAMES[th])}</b><span class="small">${u.theme === th ? t('Выбрана') : own(th) ? t('Есть') : `${I('gem', 11)} ${THEME_PRICE[th]}`}</span></button>`).join('')}</div>`);
  $$('[data-th]', sh).forEach(b => b.onclick = async () => {
    const th = b.dataset.th;
    try {
      if (!own(th)) { if (!await confirmSheet(t('Купить тему «{n}»?', { n: t(THEME_NAMES[th]) }), t('Стоимость: {p} кристаллов', { p: THEME_PRICE[th] }), t('Купить'))) return; const r = await U('buy', { p_item: 'theme:' + th }); setUser(r.user); }
      await setPref('theme', th); sh.close(); me(); toast(t('Тема применена'), true);
    } catch (e) { fail(e); }
  });
}
function goalSheet() {
  const sh = openSheet(`<div class="h2">${t('Цель на день')}</div><div class="sub">${t('Сколько уроков проходить каждый день')}</div><div class="card tight" style="margin:12px 0 0">${[[1, 'Легко'], [3, 'Нормально'], [5, 'Серьёзно'], [10, 'Интенсив']].map(([n, d]) => `<div class="item press" data-g="${n}"><div class="grow"><b>${n} ${t('уроков')}</b><div class="small">${t(d)}</div></div>${S.user.daily_goal === n ? `<span class="c-acc">${I('check', 20)}</span>` : ''}</div>`).join('')}</div>`);
  $$('[data-g]', sh).forEach(b => b.onclick = async () => { try { await setPref('goal', b.dataset.g); sh.close(); me(); } catch (e) { fail(e); } });
}
const FRAMES = { '': ['Без рамки', 0], gold: ['Золото', 100], neon: ['Неон', 80], sakura: ['Сакура', 80], fire: ['Огонь', 120], snow: ['Снежная', -1] };
const COLOR_PRICE = { c5: 30, c6: 30, c7: 40, c8: 60 };
function customize() {
  const sh = openSheet('<div id="cz"></div>');
  const draw = () => {
    const u = S.user;
    sh.querySelector('#cz').innerHTML = `<div class="center" style="padding:4px 0 10px">${ava(u, 84)}</div>
      <div class="h2">${t('Цвет аватара')}</div><div class="shopgrid" style="grid-template-columns:repeat(4,1fr);margin:8px 0 16px">${Object.keys(COLORS).map(c => { const own = !COLOR_PRICE[c] || u.owned.includes('color:' + c); return `<button class="shopit press ${u.color === c ? 'on' : ''}" data-c="${c}"><div class="ava" style="--s:40px;margin:0 auto;background:linear-gradient(135deg,${COLORS[c][0]},${COLORS[c][1]})"></div><div class="small" style="margin-top:6px">${u.color === c ? '✓' : own ? t('Есть') : I('gem', 10) + ' ' + COLOR_PRICE[c]}</div></button>`; }).join('')}</div>
      <div class="h2">${t('Рамка')}</div><div class="shopgrid" style="margin:8px 0 0">${Object.entries(FRAMES).map(([f, [n, p]]) => { const own = f === '' || u.owned.includes('frame:' + f); if (p < 0 && !own) return `<div class="shopit" style="opacity:.5"><div class="ava f-${f}" style="--s:36px;margin:6px auto;background:var(--line)"></div><b style="font-size:12px">${t(n)}</b><div class="small">${t('Награда события')}</div></div>`;
        return `<button class="shopit press ${u.frame === f ? 'on' : ''}" data-f="${f}"><div class="ava ${f ? 'f-' + f : ''}" style="--s:36px;margin:6px auto;background:var(--line)"></div><b style="font-size:12px">${t(n)}</b><div class="small">${u.frame === f ? t('Выбрана') : own ? t('Есть') : I('gem', 10) + ' ' + p}</div></button>`; }).join('')}</div>`;
    $$('[data-c]', sh).forEach(b => b.onclick = async () => { const c = b.dataset.c; try { if (COLOR_PRICE[c] && !S.user.owned.includes('color:' + c)) { if (!await confirmSheet(t('Купить цвет?'), t('Стоимость: {p} кристаллов', { p: COLOR_PRICE[c] }), t('Купить'))) return; setUser((await U('buy', { p_item: 'color:' + c })).user); } await setPref('color', c); H.ok(); draw(); } catch (e) { fail(e); } });
    $$('[data-f]', sh).forEach(b => b.onclick = async () => { const f = b.dataset.f; try { if (f && !S.user.owned.includes('frame:' + f)) { if (!await confirmSheet(t('Купить рамку «{n}»?', { n: t(FRAMES[f][0]) }), t('Стоимость: {p} кристаллов', { p: FRAMES[f][1] }), t('Купить'))) return; setUser((await U('buy', { p_item: 'frame:' + f })).user); } await setPref('frame', f); H.ok(); draw(); } catch (e) { fail(e); } });
  };
  draw(); const oc = sh.close; sh.close = () => { oc(); if (S.tab === 'me') me(); };
}
function inviteText() {
  const link = (typeof BOT_LINK !== 'undefined' && BOT_LINK) ? BOT_LINK : '';
  return { link, text: t('Учу английский в Teacher AJ. Присоединяйся! При регистрации укажи код {c} — получим по 50 кристаллов.', { c: S.user.nick }) };
}
function invite() {
  const { link, text } = inviteText();
  const sh = openSheet(`<div class="bigic" style="--c:var(--ok);margin:4px auto 12px">${I('gift', 34)}</div><div class="h2" style="text-align:center">${t('Пригласите друга')}</div><div class="sub" style="text-align:center">${t('Друг вводит ваш код при регистрации — и вы оба получаете по 50 кристаллов.')}</div>
    <div class="card row" style="margin:16px 0 0"><div class="grow"><div class="small">${t('Ваш код')}</div><b style="font-size:22px;letter-spacing:.5px" class="sel">${esc(S.user.nick)}</b></div><button class="iconbtn press" id="cp">${I('copy', 18)}</button></div>
    <button class="btn mt" id="sh">${I('share', 18)} ${t('Отправить в Telegram')}</button>`);
  sh.querySelector('#cp').onclick = () => copyText(S.user.nick);
  sh.querySelector('#sh').onclick = () => openShare(link, text);
}
function copyText(s) { (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast(t('Скопировано'), true)).catch(() => { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(t('Скопировано'), true); } catch (e) {} ta.remove(); }); }
function openShare(link, text) {
  const url = 'https://t.me/share/url?url=' + encodeURIComponent(link || ' ') + '&text=' + encodeURIComponent(text);
  try { if (tg && tg.openTelegramLink && IN_TG) return tg.openTelegramLink(url); } catch (e) {}
  window.open(url, '_blank');
}
function shareStreak() {
  const u = S.user, text = t('{n} дней подряд учу английский в Teacher AJ!', { n: u.streak }), img = new URL('share.png', location.href).href;
  const sh = openSheet(`<div class="h2">${t('Поделиться серией')}</div><div class="card accent" style="margin:12px 0;text-align:center;padding:24px"><span class="c-fire">${IF('flame', 44)}</span><div style="font-size:40px;font-weight:800">${u.streak}</div><div class="sub">${t('дней подряд')}</div></div>
    ${tg && tg.shareToStory && tg.isVersionAtLeast && tg.isVersionAtLeast('7.8') ? `<button class="btn" id="st">${t('В сторис Telegram')}</button>` : ''}<button class="btn sec mt" id="ch">${t('Отправить в чат')}</button>`);
  const st = sh.querySelector('#st'); if (st) st.onclick = () => { try { tg.shareToStory(img, { text: text + ' 🔥' }); } catch (e) { fail(e); } };
  sh.querySelector('#ch').onclick = () => openShare(inviteText().link, text + ' ' + t('Мой код: {c}', { c: u.nick }));
}

// ================= Магазин =================
function openShop() {
  const l = openLayer(t('Магазин'));
  const draw = () => {
    const u = S.user, it = (ic, col, k, n, d, p) => `<div class="item"><div class="ibox" style="--c:${col}">${ic}</div><div class="grow"><b>${t(n)}</b><div class="small">${d}</div></div><button class="btn sm press" data-b="${k}">${I('gem', 14)} ${p}</button></div>`;
    const nx = u.role === 'teacher' ? t('У учителя жизни бесконечные') : u.hearts >= 5 ? t('Жизни полные') : t('+1 жизнь через {m} мин', { m: Math.ceil(u.next_heart_in / 60000) });
    l.body.innerHTML = `<div class="card accent row" style="margin:0 0 12px"><div class="grow"><div class="small" style="color:inherit;opacity:.8">${t('Ваши кристаллы')}</div><div style="font-size:30px;font-weight:800" class="row">${I('gem', 26)} ${u.gems}</div></div><div style="text-align:right"><div class="row c-heart" style="justify-content:flex-end;gap:4px">${IF('heart', 16)} <b style="color:var(--tx)">${hearts()}/5</b></div><div class="small">${nx}</div></div></div>
      <div class="grid2" style="margin:0 0 4px"><button class="tile press" id="wh" ${u.spin_ready ? '' : 'style="opacity:.5"'}><div class="ibox" style="--c:var(--gold)">${I('wheel', 22)}</div><div><b>${t('Колесо удачи')}</b><div class="small">${u.spin_ready ? t('Доступно') : t('Завтра снова')}</div></div></button>
        <button class="tile press" id="cb" ${u.chests ? '' : 'style="opacity:.5"'}><div class="ibox" style="--c:var(--acc2)">${I('box', 22)}</div><div><b>${t('Сундуки')}: ${u.chests}</b><div class="small">${t('За каждый новый урок')}</div></div></button></div>
      <div class="h" style="margin:18px 2px 8px">${t('Бонусы')}</div><div class="card tight" style="margin:0">
        ${it(IF('heart', 20), 'var(--bad)', 'heart', 'Одна жизнь', t('+1 жизнь'), 10)}${it(IF('heart', 20), 'var(--bad)', 'hearts_full', 'Все жизни', t('Сразу 5 жизней'), 40)}
        ${it(IF('zap', 20), 'var(--gold)', 'boost', 'Двойной опыт', u.boost_left > 0 ? t('Активно ещё {m} мин', { m: Math.ceil(u.boost_left / 60000) }) : t('x2 XP на 1 час'), 30)}${it(I('snow', 20), '#7FC8FF', 'freeze', 'Заморозка серии', t('Спасёт серию при пропуске ({n}/2)', { n: u.freezes }), 25)}</div>
      <div class="h" style="margin:18px 2px 8px">${t('Оформление')}</div><div class="card tight" style="margin:0">
        <div class="item press" id="th"><div class="ibox" style="--c:#A77BFF">${I('palette', 20)}</div><div class="grow"><b>${t('Темы')}</b><div class="small">${t('Неон, Сакура, Космос')}</div></div><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" id="fr"><div class="ibox" style="--c:var(--gold)">${I('frame', 20)}</div><div class="grow"><b>${t('Рамки и цвета аватара')}</b><div class="small">${t('Золото, Неон, Сакура, Огонь')}</div></div><span class="chev">${I('right', 18)}</span></div></div>
      <div class="small" style="margin:16px 4px">${t('Кристаллы даются за новые уроки, сундуки, колесо удачи, рекорды и приглашения друзей.')}</div>`;
    $$('[data-b]', l).forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await U('buy', { p_item: b.dataset.b }); setUser(r.user); toast(t('Куплено'), true); draw(); } catch (e) { fail(e); b.disabled = false; } });
    l.querySelector('#wh').onclick = () => u.spin_ready ? openWheel() : toast(t('Колесо уже крутили сегодня'));
    l.querySelector('#cb').onclick = () => u.chests ? openChest(draw) : toast(t('Пройдите новый урок, чтобы получить сундук'));
    l.querySelector('#th').onclick = themeSheet; l.querySelector('#fr').onclick = customize;
  };
  draw(); refreshMe().then(() => l.isConnected && draw());
  const ob = l._back; setBack(l, () => { ob(); if (S.tab === 'me') me(); if (S.tab === 'learn') drawExtras(); });
}

// ================= Вход учителя =================
function teacherLogin() {
  const sh = openSheet(`<div class="h2">${t('Вход для учителя')}</div><div class="sub">${t('Введите пароль учителя')}</div><input id="tp" type="password" class="mt" autocomplete="off"><button class="btn mt" id="tb1">${t('Войти')}</button>`);
  const inp = sh.querySelector('#tp'); setTimeout(() => inp.focus(), 300);
  const goIn = async () => { try { const r = await U('claim_teacher', { p_key: inp.value }); saveAdminKey(inp.value); sh.close(); setUser(r.user); S.tab = 'teach'; shell(); toast(t('Добро пожаловать, учитель'), true); } catch (e) { fail(e); } };
  sh.querySelector('#tb1').onclick = goIn; inp.onkeydown = e => { if (e.key === 'Enter') goIn(); };
}
