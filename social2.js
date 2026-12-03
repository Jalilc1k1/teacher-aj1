// ================= Общение v6: рейтинги, живые дуэли, лента, чат, профиль, настройки, сообщения учителю =================
Object.assign(THEME_NAMES, { minimal: 'Минимализм', amoled: 'Чёрная AMOLED', ocean: 'Океан', forest: 'Лес', winter: 'Зима', spring: 'Весна', summer: 'Лето', autumn: 'Осень' });
Object.assign(THEME_PRICE, { ocean: 150, forest: 150, winter: -1, spring: -1, summer: -1, autumn: -1 });
Object.assign(FRAMES, { season: ['Сезон', -1], firework: ['Салют', -1], target: ['Цель', -1], film: ['Кино', -1], heart: ['Сердце', -1], tulip: ['Тюльпан', -1], moon: ['Полумесяц', -1], navruz: ['Навруз', -1], rocket: ['Ракета', -1], book: ['Книга', -1], nature: ['Природа', -1], star: ['Звезда', -1], sun: ['Солнце', -1], medal: ['Медаль', -1], plane: ['Самолёт', -1], pixel: ['Пиксель', -1], flag: ['Флаг', -1], leaf: ['Лист', -1], apple: ['Яблоко', -1], ink: ['Чернила', -1], pumpkin: ['Тыква', -1], diamond: ['Бриллиант', -1], crystal: ['Кристалл', -1], aurora: ['Северное сияние', -1] });
const COVERS = { '': 'transparent', c1: 'linear-gradient(120deg,#3E8BFF,#6A5CFF)', c2: 'linear-gradient(120deg,#2FBF71,#14A39A)', c3: 'linear-gradient(120deg,#F5A524,#F2545B)', c4: 'linear-gradient(120deg,#FF2EA6,#7B2CFF)', c5: 'linear-gradient(120deg,#00C2FF,#00E5A0)', c6: 'linear-gradient(120deg,#0E1A2B,#1D2F55)', c7: 'linear-gradient(120deg,#F49AB8,#E0558A)', c8: 'linear-gradient(120deg,#E9B949,#B8862B)' };
const TIERS = [['flame', 'Серия', u => u.streak, [7, 30, 100]], ['book', 'Уроки', u => u.lessons_done, [25, 100, 400]], ['target', 'Без ошибок', u => u.perfect, [10, 50, 150]], ['brain', 'Слова в памяти', (u, b) => b.words, [25, 150, 500]],
  ['swords', 'Победы в дуэлях', (u, b) => b.duel_wins, [3, 15, 50]], ['grid', 'Wordle', (u, b) => b.wordle, [3, 20, 60]], ['award', 'Экзамены', (u, b) => b.exams, [1, 4, 8]], ['gift', 'Ивенты', (u, b) => b.events, [1, 5, 12]], ['users', 'Друзья', (u, b) => b.friends, [1, 5, 15]]];
const SECRET = [['moon', 'Ночная сова', 'Урок после полуночи', (u, b) => b.night > 0], ['sun', 'Ранняя пташка', 'Урок до 8 утра', (u, b) => b.morning > 0], ['zap', 'Марафонец', '10 уроков за один день', (u, b) => b.max_day >= 10],
  ['grid', 'Снайпер', 'Wordle за 3 попытки', (u, b) => b.wordle3 > 0], ['heart', 'Любимчик', 'Получить 10 поздравлений', (u, b) => b.cheers >= 10], ['qr', 'Всегда на месте', '10 отметок на занятиях', (u, b) => b.attend >= 10], ['edit', 'Коллекционер', '50 своих слов', (u, b) => b.custom >= 50], ['trophy', 'Игрок викторин', '5 live-викторин', (u, b) => b.quiz >= 5]];

// ---------- рейтинг ----------
async function rank() {
  V(`<div class="wrap"><h1 class="h1">${t('Рейтинг')}</h1></div><div class="chips" style="margin-top:8px">${[['league', 'Лига'], ['all', 'Все'], ['group', 'Группа'], ['friends', 'Друзья'], ['duels', 'Дуэли'], ['battle', 'Битва групп']].map(([k, n]) => `<button class="${RSC === k ? 'on' : ''}" onclick="RSC='${k}';H.sel();rank()">${t(n)}</button>`).join('')}</div><div id="rk">${skel(5, 60)}</div>`);
  try {
    if (RSC === 'league') return leagueView();
    if (RSC === 'friends') return friendsView();
    if (RSC === 'duels') return duelsView();
    if (RSC === 'battle') return battleView();
    const r = await U('leaderboard2', { p_scope: RSC }); if (S.tab !== 'rank') return;
    const el = $('#rk'); if (!el) return;
    if (RSC === 'group' && !S.user.group) return el.innerHTML = `<div class="center" style="padding:50px 20px"><div class="bigic">${I('users', 32)}</div><b>${t('Вы не в группе')}</b><button class="btn sm" onclick="S.gtab='chat';go('group');joinGroup()">${t('Ввести код группы')}</button></div>`;
    if (!r.top.length) return el.innerHTML = `<div class="center" style="padding:50px 20px"><div class="bigic">${I('trophy', 32)}</div><b>${t('Пока пусто')}</b><div class="sub">${t('Пройдите урок, чтобы попасть в рейтинг')}</div></div>`;
    el.innerHTML = `<div class="card tight">${r.top.map((x, i) => `<div class="item press ${x.id === r.me ? 'on' : ''}" onclick="userCard(${x.id})"><b style="width:24px;color:${i < 3 ? ['var(--gold)', '#B9C3CC', '#D08A55'][i] : 'var(--tx2)'}">${i + 1}</b>${ava(x, 38)}<div class="grow"><b class="ellip" style="display:block">${esc(x.first_name)}${x.id === r.me ? ' · ' + t('вы') : ''}</b><div class="small">${t(titleOf(x.xp).name)} · <span class="c-fire">${IF('flame', 11)}</span> ${x.streak}</div></div><b class="c-xp">${x.xp}</b></div>`).join('')}</div>`;
  } catch (e) { fail(e); }
}
async function battleView() {
  const r = await U('groups_battle'), el = $('#rk'); if (!el || RSC !== 'battle') return;
  const mx = Math.max(1, ...r.groups.map(g => g.xp));
  el.innerHTML = `<div class="card accent"><b>${t('Битва групп')}</b><div class="small" style="color:inherit;opacity:.85">${t('Какая группа наберёт больше опыта за неделю? До конца: {d} дн.', { d: r.days_left })}</div></div>
    ${r.groups.length ? `<div class="card tight">${r.groups.map((g, i) => `<div class="item ${g.mine ? 'on' : ''}"><b style="width:24px">${i + 1}</b><div class="grow"><b>${esc(g.name)}${g.mine ? ' · ' + t('ваша') : ''}</b><div class="bar" style="margin-top:6px"><i style="width:${g.xp / mx * 100}%;background:${i === 0 ? 'var(--gold)' : 'var(--acc)'}"></i></div><div class="small">${g.members} ${t('учеников')} · ${t('в среднем {n} XP', { n: Math.round(g.xp / Math.max(1, g.members)) })}</div></div><b class="c-xp">${g.xp}</b></div>`).join('')}</div>` : `<div class="center" style="padding:40px"><b>${t('Пока нет групп')}</b></div>`}`;
}
async function duelsView() {
  const [d, tr] = await Promise.all([U('duel_top'), U('tourney_top')]), el = $('#rk'); if (!el || RSC !== 'duels') return;
  el.innerHTML = `<div class="card accent press" onclick="liveDuel()"><div class="row"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I('swords', 22)}</div><div class="grow"><b>${t('Живая дуэль')}</b><div class="small" style="color:inherit;opacity:.85">${t('Соперник в реальном времени · 60 секунд · +10 кристаллов за победу')}</div></div>${I('right', 18)}</div></div>
    <div class="card"><div class="row"><div class="ibox" style="--c:var(--gold)">${I('trophy', 20)}</div><div class="grow"><b>${t('Турнир выходного дня')}</b><div class="small">${tr.active ? t('Идёт сейчас! Лучший результат в «Скорость 60 сек» за субботу и воскресенье.') : t('Проходит по субботам и воскресеньям. Призы: 100, 60 и 30 кристаллов.')}</div></div></div>
      ${tr.prize ? `<button class="btn mt" id="tp">${I('gift', 18)} ${t('Забрать приз: {n} кристаллов', { n: tr.prize })}</button>` : ''}${tr.active ? `<button class="btn mt" onclick="S.curPractice='speed';speedGame()">${I('timer', 18)} ${t('Играть')}</button>` : ''}
      ${tr.items.length ? `<div style="margin-top:10px">${tr.items.slice(0, 10).map((x, i) => `<div class="row" style="margin-top:6px"><b style="width:22px">${i + 1}</b>${ava(x, 28)}<span class="grow">${esc(x.first_name)}</span><b>${x.best}</b></div>`).join('')}</div>` : tr.last.length ? `<div class="small" style="margin-top:10px">${t('Победители прошлых выходных')}: ${tr.last.map((x, i) => `${i + 1}. ${esc(x.first_name)} (${x.best})`).join(' · ')}</div>` : ''}</div>
    <div class="h" style="margin-bottom:6px">${t('Рейтинг дуэлянтов')}</div>
    ${d.items.length ? `<div class="card tight">${d.items.map((x, i) => `<div class="item press ${x.id === S.user.id ? 'on' : ''}" onclick="userCard(${x.id})"><b style="width:24px;color:var(--tx2)">${i + 1}</b>${ava(x, 36)}<div class="grow"><b>${esc(x.first_name)}</b><div class="small">${t('{w} побед из {g}', { w: x.wins, g: x.games })}</div></div><b class="c-xp">${x.pts}</b></div>`).join('')}</div>` : `<div class="center" style="padding:30px"><b>${t('Дуэлей пока не было')}</b></div>`}`;
  const tp = $('#tp'); if (tp) tp.onclick = async () => { try { const r = await U('tourney_claim'); setUser(r.user); confetti(); toast(t('+{n} кристаллов', { n: r.gems }), true); duelsView(); } catch (e) { fail(e); } };
}

// ---------- живая дуэль ----------
async function liveDuel() {
  if (!S.L) S.L = await loadLessons(); if (!PROG) await loadProgress().catch(() => {});
  const lvl = Math.min(6, PROG ? lvOf(PROG.next || 300) : 1);
  const l = openLayer(t('Живая дуэль')); let m = null, stop = false, t0 = Date.now();
  l.onclose = () => { stop = true; if (m && m.start_in === null) U('live_cancel', { p_id: m.id }).catch(() => {}); };
  l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pulse" style="--c:var(--acc)">${I('swords', 40)}</div><h1 class="h1">${t('Ищем соперника…')}</h1><div class="sub" id="ws">${t('Обычно это занимает до 30 секунд')}</div><button class="btn sec" id="bot" style="max-width:280px;display:none">${t('Играть с ботом')}</button></div>`;
  const bot = l.querySelector('#bot'); bot.onclick = () => { stop = true; if (m) U('live_cancel', { p_id: m.id }).catch(() => {}); liveGame(l, { seed: Math.floor(Math.random() * 1e9), lvl, bot: true, opp: { first_name: 'Bot AJ', color: 'c4' } }); };
  try { m = await U('live_find', { p_lvl: lvl }); } catch (e) { fail(e); return l.close(); }
  while (!stop && l.isConnected) {
    if (m.start_in !== null) return liveGame(l, m);
    if (Date.now() - t0 > 12000) bot.style.display = '';
    if (Date.now() - t0 > 40000) { stop = true; U('live_cancel', { p_id: m.id }).catch(() => {}); l.querySelector('#ws').textContent = t('Соперник не найден. Сыграйте с ботом или позовите друга.'); return; }
    await new Promise(r => setTimeout(r, 1500)); if (stop) return;
    try { m = await U('live_poll', { p_id: m.id }); } catch (e) {}
  }
}
function liveGame(l, m) {
  const R = rng(m.seed), words = seededShuffle(levelWords(m.lvl), R), pool = words.slice();
  let i = 0, score = 0, opp = 0, end = 0, poll, tick, botT;
  const startAt = Date.now() + Math.max(0, m.start_in || 3000);
  l.onclose = () => { clearInterval(poll); clearInterval(tick); clearInterval(botT); };
  const head = () => `<div class="row" style="gap:10px;margin-bottom:12px"><div class="grow center" style="gap:2px">${ava(S.user, 36)}<b>${score}</b></div><span class="badge warn" style="font-size:16px">${I('timer', 15)} <span id="tm">60</span></span><div class="grow center" style="gap:2px">${ava(m.opp || {}, 36)}<b id="op">${opp}</b></div></div>`;
  const q = () => {
    const w = words[i % words.length], o = seededShuffle([w.ru, ...seededShuffle(pool.filter(x => x.ru !== w.ru), R).slice(0, 3).map(x => x.ru)], R);
    l.body.innerHTML = head() + `<div class="q" style="text-align:center;font-size:28px">${esc(w.en)}</div>${o.map((x, k) => `<button class="opt" data-k="${k}"><span>${esc(x)}</span></button>`).join('')}`;
    $$('[data-k]', l.body).forEach(b => b.onclick = () => { if (!end) return; const good = o[+b.dataset.k] === w.ru; if (good) { score++; sfx('ok'); if (!m.bot) U('live_score', { p_id: m.id, p_score: score }).catch(() => {}); } else { sfx('bad'); H.err(); } i++; q(); });
  };
  const finish = async () => {
    clearInterval(poll); clearInterval(tick); clearInterval(botT);
    let r = { my: score, opp, win: score > opp, draw: score === opp, gems: 0 };
    if (!m.bot) { await new Promise(x => setTimeout(x, 2500)); try { r = await U('live_finish', { p_id: m.id }); setUser(r.user); } catch (e) {} }
    if (r.win) confetti(); qEvent('game');
    resultScreen(l, r.draw ? t('Ничья!') : r.win ? t('Победа!') : t('Поражение'), t('Ваш счёт: {s} · соперник: {o}', { s: r.my, o: r.opp }) + (r.gems ? `<br>+${r.gems} ${t('кристаллов')}` : ''), liveDuel);
  };
  const countdown = () => { const left = Math.ceil((startAt - Date.now()) / 1000); if (left > 0) { l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="row" style="gap:18px">${ava(S.user, 56)}<b style="font-size:22px">VS</b>${ava(m.opp || {}, 56)}</div><b>${esc((m.opp || {}).first_name || '')}</b><div class="h1" style="font-size:64px">${left}</div></div>`; return setTimeout(countdown, 250); }
    end = Date.now() + 60000; q();
    tick = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)), el = l.querySelector('#tm'); if (el) el.textContent = s; if (s <= 0) finish(); }, 250);
    if (m.bot) { const sp = 2600 + Math.random() * 1400; botT = setInterval(() => { if (Math.random() < .8) opp++; const el = l.querySelector('#op'); if (el) el.textContent = opp; }, sp); }
    else poll = setInterval(async () => { try { const p = await U('live_poll', { p_id: m.id }); opp = p.opp_score; const el = l.querySelector('#op'); if (el) el.textContent = opp; } catch (e) {} }, 1500);
  };
  countdown();
}

// ---------- друзья: общая серия, лента, профиль ----------
const _friendsView = friendsView;
friendsView = async function () {
  await _friendsView(); const el = $('#rk'); if (!el || RSC !== 'friends') return;
  el.insertAdjacentHTML('afterbegin', `<div class="grid2" style="margin:8px 14px 0"><button class="btn sec sm" onclick="feedView()">${I('activity', 16)} ${t('Лента друзей')}</button><button class="btn sec sm" onclick="liveDuel()">${I('swords', 16)} ${t('Живая дуэль')}</button></div>`);
  try { const st = await U('friends_streaks'); $$('[onclick^="friendMenu("]', el).forEach(x => { const id = x.getAttribute('onclick').match(/\d+/)[0], n = st[id]; if (n > 0) x.querySelector('.small')?.insertAdjacentHTML('beforeend', ` · <span class="badge ok" style="padding:1px 6px">${I('users', 10)} ${t('вместе {n} дн.', { n })}</span>`); }); } catch (e) {}
};
const _friendMenu = friendMenu;
friendMenu = async function (id) {
  await _friendMenu(id); const sh = $$('.sheet').pop(); if (!sh) return;
  sh.querySelector('#dl')?.insertAdjacentHTML('beforebegin', `<button class="btn sec mt" id="pf">${I('user', 18)} ${t('Профиль')}</button>`);
  sh.querySelector('#pf').onclick = () => { sh.close(); userCard(id); };
  sh.querySelector('.sub')?.insertAdjacentHTML('afterend', `<div class="small" style="margin-top:6px">${t('Общая серия растёт, когда вы оба занимаетесь в один день.')}</div>`);
};
async function feedView() {
  const l = openLayer(t('Лента друзей')); l.body.innerHTML = skel(4, 70);
  const txt = x => ({ level: t('прошёл(а) уровень {l}!', { l: LVL_NAMES[(x.data.level || 1) - 1] }), exam: t('сдал(а) экзамен уровня {l} и получил(а) сертификат!', { l: LVL_NAMES[(x.data.level || 1) - 1] }), streak: t('держит серию {n} дней!', { n: x.data.n }), event: t('получил(а) награду ивента!') })[x.kind] || '';
  const ic = { level: 'award', exam: 'award', streak: 'flame', event: 'gift' };
  const draw = async () => {
    let r; try { r = await U('friends_feed'); } catch (e) { l.body.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
    l.body.innerHTML = r.items.length ? r.items.map(x => `<div class="card"><div class="row">${ava(x, 40)}<div class="grow"><b>${esc(x.first_name)}${x.mine ? ' · ' + t('вы') : ''}</b> ${txt(x)}<div class="small">${x.at}</div></div><span class="c-gold">${I(ic[x.kind] || 'star', 20)}</span></div>
      <div class="row" style="margin-top:10px"><span class="small grow">${x.cheers ? t('Поздравили: {n}', { n: x.cheers }) : ''}</span>${x.mine ? '' : `<button class="btn sm ${x.cheered ? 'sec' : ''}" data-c="${x.id}" ${x.cheered ? 'disabled' : ''}>👏 ${x.cheered ? t('Поздравлено') : t('Поздравить')}</button>`}</div></div>`).join('')
      : `<div class="center" style="padding:40px 20px"><div class="bigic">${I('activity', 30)}</div><b>${t('Пока тихо')}</b><div class="sub">${t('Здесь появятся успехи друзей и группы: новые уровни, сертификаты, серии.')}</div></div>`;
    $$('[data-c]', l.body).forEach(b => b.onclick = async () => { b.disabled = true; try { await U('feed_cheer', { p_id: +b.dataset.c }); sfx('ok'); H.ok(); draw(); } catch (e) { fail(e); } });
  };
  draw();
}
async function userCard(id) {
  if (id === S.user.id) return go('me');
  const sh = openSheet(`<div id="uc">${skel(2, 80)}</div>`);
  try {
    const u = await U('user_card', { p_id: id }), el = sh.querySelector('#uc'), L = LEAGUES[u.league || 0];
    el.innerHTML = `<div class="ucover" style="background:${COVERS[u.cover] || COVERS.c6}"></div><div class="center" style="margin-top:-46px;gap:6px">${ava(u, 84)}<b style="font-size:19px">${esc(u.first_name)} ${esc(u.last_name || '')}</b><div class="sub">@${esc(u.nick)}${u.group ? ' · ' + esc(u.group) : ''}</div>${u.bio ? `<div style="text-align:center;max-width:320px">${esc(u.bio)}</div>` : ''}<span class="badge warn">${I(titleOf(u.xp).icon, 12)} ${t(titleOf(u.xp).name)}</span></div>
      <div class="grid3" style="margin:14px 0 0"><div class="stat" style="text-align:center"><b>${u.xp}</b><span>XP</span></div><div class="stat" style="text-align:center"><b>${u.streak}</b><span>${t('серия')}</span></div><div class="stat" style="text-align:center"><b>${u.lessons_done}</b><span>${t('уроков')}</span></div></div>
      <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><span class="badge" style="color:${L[1]}">${I('shield', 12)} ${t(L[0])}</span>${u.exams.map(x => `<span class="badge ok">${I('award', 12)} ${LVL_NAMES[x - 1]}</span>`).join('')}</div>
      ${u.friend ? '' : `<button class="btn mt" id="af">${I('plus', 18)} ${t('Добавить в друзья')}</button>`}`;
    const af = el.querySelector('#af'); if (af) af.onclick = async () => { try { await U('friend_add', { p_nick: u.nick }); toast(t('Друг добавлен'), true); sh.close(); } catch (e) { fail(e); } };
  } catch (e) { fail(e); sh.close(); }
}

// ---------- чат группы: ответы, реакции, голосовые, закреп ----------
const REACTS = ['👍', '❤️', '😂', '🔥', '👏', '😮'];
function chatView() {
  const u = S.user, scopes = chatScopes();
  if (CHAT.scope === undefined || !scopes.some(s => s.id === CHAT.scope)) CHAT.scope = u.group ? u.group.id : null;
  const gb = $('#gb');
  gb.innerHTML = `${u.role !== 'teacher' && !u.group ? `<div class="card row"><div class="ibox">${I('users', 20)}</div><div class="grow"><b>${t('Вступите в группу')}</b><div class="small">${t('Код группы даёт учитель')}</div></div><button class="btn sm" onclick="joinGroup()">${t('Ввести код')}</button></div>` : ''}
    ${u.group && u.role !== 'teacher' ? `<div class="wrap row" style="margin:4px 0"><span class="small grow">${t('Группа')}: <b style="color:var(--tx)">${esc(u.group.name)}</b></span><button class="small c-tx2" onclick="leaveGroup()">${t('Выйти из группы')}</button></div>` : ''}
    ${scopes.length > 1 ? `<div class="chips">${scopes.map(s => `<button class="${CHAT.scope === s.id ? 'on' : ''}" data-sc="${s.id ?? ''}">${esc(s.name)}</button>`).join('')}</div>` : ''}
    <div id="pin"></div><div class="msgs" id="ms">${skel(3, 46)}</div><div style="height:${CHAT.reply ? 120 : 76}px" id="msp"></div>`;
  $$('[data-sc]', gb).forEach(b => b.onclick = () => { CHAT.scope = b.dataset.sc ? +b.dataset.sc : null; CHAT.reply = null; H.sel(); chatView(); });
  let bar = $('#chatbar'); if (!bar) { bar = document.createElement('div'); bar.id = 'chatbar'; app.appendChild(bar); } bar.className = 'chatbar glass cb2';
  const drawBar = () => {
    bar.innerHTML = `${CHAT.reply ? `<div class="replybar"><span class="c-acc">${I('reply', 14)}</span><div class="grow ellip small"><b>${esc(CHAT.reply.name)}</b>: ${esc(CHAT.reply.text)}</div><button id="rx">${I('x', 16)}</button></div>` : ''}<div class="row" style="gap:8px;width:100%">
      <button class="iconbtn" id="vm" style="width:44px;height:44px;border-radius:14px">${I('mic', 19)}</button><input id="ci" placeholder="${t('Сообщение…')}" maxlength="500" enterkeyhint="send"><button class="play sm" id="cs" style="width:44px;height:44px;border-radius:14px">${I('send', 19)}</button></div>`;
    const rx = bar.querySelector('#rx'); if (rx) rx.onclick = () => { CHAT.reply = null; drawBar(); };
    const send = async (audio) => {
      const i = $('#ci'), v = i.value.trim(); if (!v && !audio) return; i.value = '';
      try { await U('chat_send2', { p_group: CHAT.scope, p_text: v, p_reply: CHAT.reply ? CHAT.reply.id : null, p_audio: audio || null }); CHAT.reply = null; drawBar(); H.tap(); pollChat(); } catch (e) { i.value = v; fail(e); }
    };
    $('#cs').onclick = () => send(); $('#ci').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
    const vm = $('#vm'); let rec = null;
    vm.onclick = async () => {
      if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
      if (rec) { const b = await rec.stop(); rec = null; vm.classList.remove('rec'); if (b.size > 450000) return toast(t('Голосовое слишком длинное')); send(await blobToData(b)); return; }
      try { rec = await recordAudio(45); vm.classList.add('rec'); toast(t('Запись… нажмите ещё раз, чтобы отправить'), true); rec.done.then(async b => { if (!rec) return; rec = null; vm.classList.remove('rec'); send(await blobToData(b)); }); } catch (e) { toast(t('Нет доступа к микрофону')); }
    };
  };
  drawBar();
  CHAT.last = 0; CHAT.day = null;
  clearInterval(CHAT.timer); CHAT.timer = setInterval(() => { if (document.visibilityState === 'visible') pollChat(); }, 4000);
  onLeave = () => { clearInterval(CHAT.timer); $('#chatbar')?.remove(); };
  pollChat(true);
}
const reactHtml = (id, r) => { const e = Object.entries(r || {}); return e.length ? `<div class="reacts">${e.map(([k, v]) => `<button class="rc ${v.includes(S.user.id) ? 'me' : ''}" data-rm="${id}" data-e="${k}">${k} ${v.length}</button>`).join('')}</div>` : ''; };
async function pollChat(first) {
  const scope = CHAT.scope;
  try {
    const r = await U('chat_list2', { p_group: scope, p_after: CHAT.last });
    if (scope !== CHAT.scope || S.tab !== 'group' || S.gtab !== 'chat') return;
    const ms = $('#ms'); if (!ms) return;
    const pin = $('#pin'); if (pin) pin.innerHTML = r.pinned ? `<div class="card row" style="margin:6px 14px;padding:10px 14px;border-color:var(--warn)"><span class="c-warn">${I('pin', 16)}</span><div class="grow small" style="color:var(--tx);white-space:pre-wrap">${esc(r.pinned)}</div></div>` : '';
    if (first) ms.innerHTML = '';
    Object.entries(r.reacts || {}).forEach(([id, re]) => { const bb = ms.querySelector(`.msg[data-id="${id}"] .bb`); if (bb) { bb.querySelector('.reacts')?.remove(); bb.insertAdjacentHTML('beforeend', reactHtml(id, re)); } });
    if (!r.messages.length) { if (first) ms.innerHTML = `<div class="center" style="padding:40px 10px"><div class="bigic">${I('chat', 32)}</div><b>${t('Пока тихо')}</b><div class="sub">${t('Напишите первое сообщение')}</div></div>`; bindMsgs(ms); return; }
    if (CHAT.last === 0) ms.innerHTML = '';
    const m = $('#main'), atBottom = m.scrollHeight - m.scrollTop - m.clientHeight < 140;
    let day = CHAT.day;
    r.messages.forEach(x => {
      if (x.day !== day) { day = x.day; ms.insertAdjacentHTML('beforeend', `<div class="small" style="text-align:center;margin:12px 0 4px">${x.day}</div>`); }
      const me = x.uid === S.user.id;
      ms.insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : ''}" data-id="${x.id}" data-name="${esc(x.first_name)}" data-text="${esc((x.text || '🎤').slice(0, 80))}">${me ? '' : ava(x, 30)}<div class="bb">${me ? '' : `<div class="nm">${esc(x.first_name)}${x.role === 'teacher' ? ' · ' + t('учитель') : ''}</div>`}${x.reply ? `<div class="rq"><b>${esc(x.reply.name || '')}</b> ${esc(x.reply.text)}</div>` : ''}${x.voice ? `<button class="vplay" data-v="${x.id}">${I('play', 16)} ${t('Голосовое')}</button>` : ''}${x.text ? `<span class="sel">${esc(x.text)}</span>` : ''}<span class="tm">${x.at}</span>${reactHtml(x.id, x.reactions)}</div></div>`);
      CHAT.last = Math.max(CHAT.last, x.id);
    });
    CHAT.day = day; bindMsgs(ms);
    if (first || atBottom) m.scrollTop = m.scrollHeight;
  } catch (e) { if (first) { const ms = $('#ms'); if (ms) ms.innerHTML = `<div class="card">${esc(e.message)}</div>`; } }
}
function bindMsgs(ms) {
  $$('.msg[data-id]', ms).forEach(el => { if (el._b) return; el._b = 1; let tm; el.addEventListener('touchstart', () => { tm = setTimeout(() => msgMenu(el), 500); }, { passive: true }); el.addEventListener('touchend', () => clearTimeout(tm)); el.addEventListener('touchmove', () => clearTimeout(tm), { passive: true }); el.addEventListener('contextmenu', e => { e.preventDefault(); msgMenu(el); }); });
  ms.onclick = async e => {
    const rc = e.target.closest('[data-rm]'); if (rc) { try { const r = await U('chat_react', { p_id: +rc.dataset.rm, p_emoji: rc.dataset.e }); const bb = rc.closest('.bb'); bb.querySelector('.reacts')?.remove(); bb.insertAdjacentHTML('beforeend', reactHtml(rc.dataset.rm, r.reactions)); H.sel(); } catch (er) { fail(er); } return; }
    const vp = e.target.closest('[data-v]'); if (vp) { vp.disabled = true; try { const r = await U('chat_audio', { p_id: +vp.dataset.v }); if (r.audio) await new Audio(r.audio).play(); } catch (er) { toast(t('Не удалось воспроизвести')); } vp.disabled = false; }
  };
}
function msgMenu(el) {
  H.warn(); const id = +el.dataset.id, mine = el.classList.contains('me');
  const sh = openSheet(`<div class="reactpick">${REACTS.map(r => `<button data-r="${r}">${r}</button>`).join('')}</div><button class="btn sec mt" id="rp">${I('reply', 18)} ${t('Ответить')}</button>${mine || S.user.role === 'teacher' ? `<button class="btn danger mt" id="d">${I('trash', 18)} ${t('Удалить')}</button>` : ''}<button class="btn ghost mt" id="c">${t('Отмена')}</button>`);
  $$('[data-r]', sh).forEach(b => b.onclick = async () => { sh.close(); try { const r = await U('chat_react', { p_id: id, p_emoji: b.dataset.r }); const bb = el.querySelector('.bb'); bb.querySelector('.reacts')?.remove(); bb.insertAdjacentHTML('beforeend', reactHtml(id, r.reactions)); } catch (e) { fail(e); } });
  sh.querySelector('#rp').onclick = () => { sh.close(); CHAT.reply = { id, name: el.dataset.name, text: el.dataset.text }; chatView(); setTimeout(() => $('#ci')?.focus(), 200); };
  sh.querySelector('#c').onclick = () => sh.close();
  const d = sh.querySelector('#d'); if (d) d.onclick = async () => { try { await U('chat_delete', { p_id: id }); el.remove(); sh.close(); } catch (e) { fail(e); } };
}

// ---------- сообщения учителю ----------
async function dmView() {
  const l = openLayer(t('Сообщения учителю')); let timer;
  l.onclose = () => clearInterval(timer);
  l.body.innerHTML = `<div class="msgs" id="dms">${skel(3, 46)}</div><div style="height:80px"></div>`;
  const bar = document.createElement('div'); bar.className = 'chatbar glass'; bar.style.bottom = 'calc(12px + env(safe-area-inset-bottom))';
  bar.innerHTML = `<button class="iconbtn" id="vm" style="width:44px;height:44px;border-radius:14px">${I('mic', 19)}</button><input id="di" placeholder="${t('Вопрос учителю…')}" maxlength="1000" enterkeyhint="send"><button class="play sm" id="ds" style="width:44px;height:44px;border-radius:14px">${I('send', 19)}</button>`; l.appendChild(bar);
  const draw = async () => {
    let r; try { r = await U('dm_list'); } catch (e) { return; } const box = l.querySelector('#dms'); if (!box) return;
    box.innerHTML = r.items.length ? r.items.map(x => `<div class="msg ${x.from_teacher ? '' : 'me'}"><div class="bb">${x.from_teacher ? `<div class="nm">${esc(x.tname || t('Учитель'))}</div>` : ''}${x.voice ? `<button class="vplay" data-v="${x.id}">${I('play', 16)} ${t('Голосовое')}</button>` : ''}${x.text ? `<span class="sel">${esc(x.text)}</span>` : ''}<span class="tm">${x.at}</span></div></div>`).join('')
      : `<div class="center" style="padding:40px 10px"><div class="bigic">${I('mail', 30)}</div><b>${t('Задайте вопрос учителю')}</b><div class="sub">${t('Сообщение увидит только учитель.')}</div></div>`;
    $$('[data-v]', box).forEach(b => b.onclick = async () => { const a = await U('dm_audio', { p_id: +b.dataset.v }).catch(() => null); if (a && a.audio) new Audio(a.audio).play().catch(() => {}); });
    l.body.scrollTop = l.body.scrollHeight; if (S.user.dm_unread) refreshMe();
  };
  const send = async audio => { const i = bar.querySelector('#di'), v = i.value.trim(); if (!v && !audio) return; i.value = ''; try { await U('dm_send', { p_text: v, p_audio: audio || null }); H.tap(); draw(); } catch (e) { i.value = v; fail(e); } };
  bar.querySelector('#ds').onclick = () => send(); bar.querySelector('#di').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
  let rec = null; const vm = bar.querySelector('#vm');
  vm.onclick = async () => { if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
    if (rec) { const b = await rec.stop(); rec = null; vm.classList.remove('rec'); send(await blobToData(b)); return; }
    try { rec = await recordAudio(45); vm.classList.add('rec'); rec.done.then(async b => { if (!rec) return; rec = null; vm.classList.remove('rec'); send(await blobToData(b)); }); } catch (e) { toast(t('Нет доступа к микрофону')); } };
  draw(); timer = setInterval(() => { if (document.visibilityState === 'visible') draw(); }, 6000);
}

// ---------- родители ----------
async function parentSheet() {
  let r; try { r = await U('parent_link'); } catch (e) { return fail(e); }
  if (!r.bot) return openSheet(`<div class="h2">${t('Отчёты родителям')}</div><div class="sub">${t('Эта функция заработает, когда учитель подключит бота школы.')}</div>`);
  const link = `https://t.me/${r.bot}?start=p_${r.code}`;
  const sh = openSheet(`<div class="bigic" style="--c:var(--ok);margin:4px auto 10px">${I('users', 30)}</div><div class="h2" style="text-align:center">${t('Отчёты родителям')}</div>
    <div class="sub" style="text-align:center">${r.linked ? t('Родитель подключён. Каждое воскресенье он получает отчёт о ваших занятиях.') : t('Отправьте ссылку маме или папе. Когда они нажмут «Старт» в боте, каждое воскресенье будут получать отчёт о ваших занятиях.')}</div>
    <div class="card small" style="word-break:break-all">${esc(link)}</div><button class="btn" id="sh">${I('share', 18)} ${t('Отправить ссылку')}</button>${r.linked ? `<button class="btn ghost mt" id="ul">${t('Отключить родителя')}</button>` : ''}`);
  sh.querySelector('#sh').onclick = () => openShare(link, t('Подключитесь к моим отчётам по английскому'));
  const ul = sh.querySelector('#ul'); if (ul) ul.onclick = async () => { await U('parent_unlink').catch(fail); sh.close(); toast(t('Готово'), true); };
}

// ---------- настройки приложения ----------
function settingsSheet() {
  const fs = localStorage.getItem('fs') || '1', rate = localStorage.getItem('ttsRate') || '1', acc = localStorage.getItem('ttsAcc') || 'us';
  const tg = (k, on) => `<button class="toggle ${on ? 'on' : ''}" data-tg="${k}"></button>`;
  const sh = openSheet(`<div class="h2">${t('Настройки приложения')}</div>
    <div class="small" style="margin-top:10px">${t('Размер текста')}</div><div class="seg" style="margin:6px 0 0">${[['.92', 'A−'], ['1', 'A'], ['1.1', 'A+'], ['1.2', 'A++']].map(([v, n]) => `<button class="${fs === v ? 'on' : ''}" data-fs="${v}">${n}</button>`).join('')}</div>
    <div class="small" style="margin-top:14px">${t('Озвучка: скорость')}</div><div class="seg" style="margin:6px 0 0">${[['.75', t('Медленно')], ['1', t('Обычно')], ['1.15', t('Быстро')]].map(([v, n]) => `<button class="${rate === v ? 'on' : ''}" data-rt="${v}">${n}</button>`).join('')}</div>
    <div class="small" style="margin-top:14px">${t('Озвучка: акцент')}</div><div class="seg" style="margin:6px 0 0">${[['us', '🇺🇸 American'], ['gb', '🇬🇧 British']].map(([v, n]) => `<button class="${acc === v ? 'on' : ''}" data-ac="${v}">${n}</button>`).join('')}</div>
    <div class="card tight" style="margin:14px 0 0">
      <div class="item"><b class="grow">${t('Звуки')}</b>${tg('sound', SET.sound)}</div>
      <div class="item"><b class="grow">${t('Вибрация')}</b>${tg('vib', localStorage.getItem('vib') !== '0')}</div>
      <div class="item"><div class="grow"><b>${t('Эффекты ивентов')}</b><div class="small">${t('Снег, лепестки, листья на главной')}</div></div>${tg('fx', localStorage.getItem('fx') !== '0')}</div>
      <div class="item"><div class="grow"><b>${t('Задания «Скажите вслух»')}</b><div class="small">${t('Выключите, если нельзя говорить')}</div></div>${tg('speak', localStorage.getItem('noSpeak') !== '1')}</div>
    </div><button class="btn sec mt" id="tt">${I('volume', 18)} ${t('Проверить голос')}</button><button class="btn ghost mt" id="tour">${t('Показать знакомство с приложением')}</button>`);
  $$('[data-fs]', sh).forEach(b => b.onclick = () => { localStorage.setItem('fs', b.dataset.fs); applyFont(); $$('[data-fs]', sh).forEach(x => x.classList.toggle('on', x === b)); });
  $$('[data-rt]', sh).forEach(b => b.onclick = () => { localStorage.setItem('ttsRate', b.dataset.rt); $$('[data-rt]', sh).forEach(x => x.classList.toggle('on', x === b)); speak('Hello! How are you today?'); });
  $$('[data-ac]', sh).forEach(b => b.onclick = () => { localStorage.setItem('ttsAcc', b.dataset.ac); $$('[data-ac]', sh).forEach(x => x.classList.toggle('on', x === b)); speak('Hello! How are you today?'); });
  $$('[data-tg]', sh).forEach(b => b.onclick = () => { const k = b.dataset.tg, on = !b.classList.contains('on'); b.classList.toggle('on', on);
    if (k === 'sound') SET.sound = on; if (k === 'vib') localStorage.setItem('vib', on ? '1' : '0'); if (k === 'fx') { localStorage.setItem('fx', on ? '1' : '0'); applyFx(null); } if (k === 'speak') localStorage.setItem('noSpeak', on ? '0' : '1'); H.sel(); });
  sh.querySelector('#tt').onclick = () => speak('Hello! How are you today?');
  sh.querySelector('#tour').onclick = () => { sh.close(); onboard(true); };
}
function langSheet() {
  const sh = openSheet(`<div class="h2">${t('Язык')}</div><div class="card tight" style="margin:10px 0 0">${[['ru', 'Русский', ''], ['uz', "O'zbekcha", ''], ['en', 'English', t('Режим погружения: меню на английском, переводы слов — на русском')]].map(([k, n, d]) => `<div class="item press" data-l="${k}"><div class="grow"><b>${n}</b>${d ? `<div class="small">${d}</div>` : ''}</div>${LANG === k ? `<span class="c-acc">${I('check', 20)}</span>` : ''}</div>`).join('')}</div>`);
  $$('[data-l]', sh).forEach(b => b.onclick = async () => { try { await setPref('lang', b.dataset.l); sh.close(); shell(); } catch (e) { fail(e); } });
}
function themeSheet() {
  const u = S.user, free = ['dark', 'light', 'minimal', 'amoled'], own = th => free.includes(th) || u.owned.includes('theme:' + th);
  const bgs = { dark: 'linear-gradient(135deg,#0A1016,#1d3350)', light: 'linear-gradient(135deg,#F2F5F8,#cfe0f7)', minimal: 'linear-gradient(135deg,#FFFFFF,#EDEDED)', amoled: 'linear-gradient(135deg,#000,#1a1a1a)', neon: 'linear-gradient(135deg,#07060E,#FF2EA6 60%,#00E5FF)', sakura: 'linear-gradient(135deg,#FFF6F8,#F49AB8)', space: 'radial-gradient(1px 1px at 30% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 60%,#fff,transparent),linear-gradient(135deg,#05071A,#4b3bbf)',
    ocean: 'linear-gradient(135deg,#04121F,#0B4F6C 60%,#2EC4B6)', forest: 'linear-gradient(135deg,#0B140E,#1E4D2B 60%,#7FB069)', winter: 'linear-gradient(135deg,#0B1424,#3B6EA8 60%,#DDEFFF)', spring: 'linear-gradient(135deg,#F3FBF4,#A8E6A3 60%,#F49AB8)', summer: 'linear-gradient(135deg,#FFF8EC,#FFD166 60%,#FF8C42)', autumn: 'linear-gradient(135deg,#1A0F08,#8C3B12 60%,#E9A23B)' };
  const sh = openSheet(`<div class="h2">${t('Тема оформления')}</div><div class="grid2" style="margin:12px 0 0">${Object.keys(THEMES).map(th => { const p = THEME_PRICE[th], ev = p === -1 && !own(th);
    return `<button class="shopit press ${u.theme === th ? 'on' : ''}" data-th="${th}" ${ev ? 'style="opacity:.55"' : ''}><div class="swatch" style="background:${bgs[th]}"></div><b style="display:block;margin-top:8px;font-size:14px">${t(THEME_NAMES[th])}</b><span class="small">${u.theme === th ? t('Выбрана') : own(th) ? t('Есть') : ev ? t('Награда ивента') : `${I('gem', 11)} ${p}`}</span></button>`; }).join('')}</div>`);
  $$('[data-th]', sh).forEach(b => b.onclick = async () => {
    const th = b.dataset.th;
    try {
      if (!own(th)) { if (THEME_PRICE[th] === -1) return toast(t('Эту тему можно получить только в ивенте')); if (!await confirmSheet(t('Купить тему «{n}»?', { n: t(THEME_NAMES[th]) }), t('Стоимость: {p} кристаллов', { p: THEME_PRICE[th] }), t('Купить'))) return; const r = await U('buy', { p_item: 'theme:' + th }); setUser(r.user); }
      await setPref('theme', th); sh.close(); me(); toast(t('Тема применена'), true);
    } catch (e) { fail(e); }
  });
}
function bioSheet() {
  const u = S.user;
  const sh = openSheet(`<div class="h2">${t('О себе')}</div><textarea id="bi" rows="3" maxlength="140" placeholder="${t('Например: Учу английский для IELTS. Люблю футбол.')}">${esc(u.bio || '')}</textarea>
    <div class="small" style="margin-top:12px">${t('Обложка профиля')}</div><div class="covers">${Object.entries(COVERS).map(([k, v]) => `<button class="cov ${u.cover === k ? 'on' : ''}" data-cv="${k}" style="background:${k ? v : 'var(--surface)'}">${k ? '' : '∅'}</button>`).join('')}</div><button class="btn mt" id="sv">${t('Сохранить')}</button>`);
  let cv = u.cover || '';
  $$('[data-cv]', sh).forEach(b => b.onclick = () => { cv = b.dataset.cv; $$('[data-cv]', sh).forEach(x => x.classList.toggle('on', x === b)); });
  sh.querySelector('#sv').onclick = async () => { try { await setPref('bio', sh.querySelector('#bi').value); await setPref('cover', cv); sh.close(); me(); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
}

// ---------- профиль ----------
async function me() {
  const draw = () => {
    const u = S.user, into = u.xp % 100, b = S.bst || {}, tiers = TIERS.map(([ic, n, f, th]) => { const v = f(u, b) || 0; let k = 0; th.forEach((x, i) => { if (v >= x) k = i + 1; }); return { ic, n, v, k, next: th[k] }; });
    const secret = SECRET.map(([ic, n, d, f]) => ({ ic, n, d, got: !!f(u, b) }));
    V(`<div class="ucover" style="background:${COVERS[u.cover] || 'transparent'};${u.cover ? '' : 'height:8px'}"></div>
      <div class="center" style="padding:${u.cover ? '0' : '12px'} 14px 4px;gap:8px;${u.cover ? 'margin-top:-48px' : ''}">${ava(u, 92)}<h1 class="h1" style="margin-top:6px">${esc(u.first_name)} ${esc(u.last_name || '')}</h1><div class="sub">@${esc(u.nick)}${u.role === 'teacher' ? ' · ' + t('Учитель') : ''}${u.group ? ' · ' + esc(u.group.name) : ''}</div>
      ${u.bio ? `<div style="text-align:center;max-width:340px">${esc(u.bio)}</div>` : ''}<span class="badge warn">${I(titleOf(u.xp).icon, 12)} ${t(titleOf(u.xp).name)}</span>
      <div class="row" style="gap:8px"><button class="badge acc press" onclick="customize()">${I('palette', 13)} ${t('Оформление')}</button><button class="badge acc press" onclick="bioSheet()">${I('edit', 13)} ${t('О себе')}</button></div></div>
      <div class="card"><div class="row"><b class="grow">${t('Уровень')} ${u.level}</b><span class="small">${into}/100 XP</span></div><div class="bar" style="margin-top:10px"><i style="width:${into}%;background:var(--gold)"></i></div>
        <div class="row" style="margin-top:14px"><b class="grow">${t('Курс')}</b><span class="small">${u.lessons_done}/400</span></div><div class="bar" style="margin-top:10px"><i style="width:${u.lessons_done / 4}%;background:var(--ok)"></i></div></div>
      <div class="grid2"><div class="stat"><span class="c-fire">${IF('flame', 20)}</span><b>${u.streak}</b><span>${t('дней подряд')}</span></div><div class="stat"><span class="c-xp">${IF('zap', 20)}</span><b>${u.xp}</b><span>${t('всего XP')}</span></div>
        <div class="stat"><span class="c-ok">${I('brain', 20)}</span><b>${u.words_total || 0}</b><span>${t('слов в повторении')}</span></div><div class="stat"><span class="c-acc">${I('award', 20)}</span><b>${(u.exams || []).length}</b><span>${t('сертификатов')}</span></div></div>
      <div class="card tight">
        <div class="item press" onclick="statsPage()"><div class="ibox" style="--c:var(--ok)">${I('chart', 20)}</div><div class="grow"><b>${t('Моя статистика')}</b><div class="small">${t('Календарь, сертификаты, итоги недели')}</div></div><span class="chev">${I('right', 18)}</span></div>
        ${u.role === 'teacher' ? '' : `<div class="item press" onclick="dmView()"><div class="ibox" style="--c:#00B8D9">${I('mail', 20)}</div><div class="grow"><b>${t('Сообщения учителю')}</b><div class="small">${t('Личный вопрос учителю')}</div></div>${u.dm_unread ? `<span class="badge bad">${u.dm_unread}</span>` : ''}<span class="chev">${I('right', 18)}</span></div>`}
        <div class="item press" onclick="goalPlanSheet()"><div class="ibox" style="--c:#3E8BFF">${I('flag', 20)}</div><div class="grow"><b>${t('Моя цель')}</b><div class="small">${u.goal ? esc(u.goal.title) : t('Поставьте цель и получите план')}</div></div><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="openSeason()"><div class="ibox" style="--c:var(--gold)">${I('route', 20)}</div><b class="grow">${t('Путь наград')}</b><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="openShop()"><div class="ibox" style="--c:var(--acc2)">${I('bag', 20)}</div><b class="grow">${t('Магазин')}</b><span class="badge">${I('gem', 12)} ${u.gems}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="invite()"><div class="ibox" style="--c:var(--ok)">${I('gift', 20)}</div><div class="grow"><b>${t('Пригласить друга')}</b><div class="small">${t('+50 кристаллов вам и другу')}</div></div><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="shareStreak()"><div class="ibox" style="--c:#FF8A3D">${I('share', 20)}</div><div class="grow"><b>${t('Поделиться серией')}</b><div class="small">${t('В сторис или чат Telegram')}</div></div><span class="chev">${I('right', 18)}</span></div>
        ${u.role === 'teacher' ? '' : `<div class="item press" onclick="parentSheet()"><div class="ibox" style="--c:#2FBF71">${I('users', 20)}</div><div class="grow"><b>${t('Отчёты родителям')}</b><div class="small">${t('Раз в неделю через бота')}</div></div><span class="chev">${I('right', 18)}</span></div>`}
      </div>
      <div class="h">${t('Настройки')}</div>
      <div class="card tight">
        <div class="item press" onclick="langSheet()"><div class="ibox">${I('globe', 20)}</div><b class="grow">${t('Язык')}</b><span class="small">${{ uz: "O'zbekcha", en: 'English' }[LANG] || 'Русский'}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="themeSheet()"><div class="ibox" style="--c:#A77BFF">${I('palette', 20)}</div><b class="grow">${t('Тема')}</b><span class="small">${t(THEME_NAMES[u.theme] || 'Тёмная')}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="goalSheet()"><div class="ibox" style="--c:var(--ok)">${I('target', 20)}</div><b class="grow">${t('Цель на день')}</b><span class="small">${u.daily_goal} ${t('уроков')}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="studyTimeSheet()"><div class="ibox" style="--c:var(--gold)">${I('clock', 20)}</div><b class="grow">${t('Время занятий')}</b><span class="small">${u.study_time || t('не задано')}</span><span class="chev">${I('right', 18)}</span></div>
        <div class="item press" onclick="settingsSheet()"><div class="ibox" style="--c:var(--warn)">${I('sliders', 20)}</div><div class="grow"><b>${t('Настройки приложения')}</b><div class="small">${t('Шрифт, озвучка, звук, вибрация')}</div></div><span class="chev">${I('right', 18)}</span></div>
        ${u.role === 'teacher' ? '' : `<div class="item press" onclick="placementTest()"><div class="ibox" style="--c:#00B8D9">${I('target', 20)}</div><b class="grow">${t('Тест на уровень')}</b><span class="chev">${I('right', 18)}</span></div>`}
      </div>
      <div class="h">${t('Достижения')}</div>
      <div class="grid3">${tiers.map(x => `<div class="stat" style="text-align:center;padding:12px 6px"><div class="ibox" style="margin:0 auto;--c:${['var(--tx3)', '#D08A55', '#B9C3CC', 'var(--gold)'][x.k]}">${I(x.ic, 20)}</div><div style="font-size:12px;margin-top:8px">${t(x.n)}</div><div class="small">${x.next ? `${x.v}/${x.next}` : '★★★'}</div></div>`).join('')}</div>
      <div class="h">${t('Классические')} <span class="sub">${BADGES.filter(bb => bb[2](u)).length}/${BADGES.length}</span></div>
      <div class="grid3">${BADGES.map(([ic, n, f]) => `<div class="stat" style="text-align:center;padding:12px 6px;${f(u) ? '' : 'opacity:.35'}"><div class="ibox" style="margin:0 auto;--c:${f(u) ? 'var(--gold)' : 'var(--tx3)'}">${I(ic, 20)}</div><div style="font-size:12px;margin-top:8px">${t(n)}</div></div>`).join('')}</div>
      <div class="h">${t('Секретные')} <span class="sub">${secret.filter(x => x.got).length}/${secret.length}</span></div>
      <div class="grid3">${secret.map(x => `<div class="stat" style="text-align:center;padding:12px 6px;${x.got ? '' : 'opacity:.4'}"><div class="ibox" style="margin:0 auto;--c:${x.got ? '#A77BFF' : 'var(--tx3)'}">${I(x.got ? x.ic : 'lock', 20)}</div><div style="font-size:12px;margin-top:8px">${x.got ? t(x.n) : '???'}</div>${x.got ? `<div class="small">${t(x.d)}</div>` : ''}</div>`).join('')}</div>
      ${u.role === 'teacher' ? '' : `<div class="wrap" style="margin-top:18px"><button class="btn sec" onclick="teacherLogin()">${I('shield', 18)} ${t('Вход для учителя')}</button></div>`}
      <div class="small" style="text-align:center;margin:18px">Teacher AJ · v6</div>`, true);
  };
  draw(); await Promise.all([refreshMe(), U('badges_stats').then(b => S.bst = b).catch(() => {})]); if (S.tab === 'me') draw();
}
