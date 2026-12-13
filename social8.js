// ================= v8: мотивация и общение — обещание недели, открытки, напоминание другу, доска почёта, рекорды, цель месяца, напарник, сообщество, голосовой челлендж, оценка занятия, портфолио =================
// ---------- 25. обещание недели ----------
async function promisePage() {
  const l = openLayer(t('Обещание недели')); l.body.innerHTML = skel(2, 90);
  const draw = r => {
    if (r.user) setUser(r.user);
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Пообещайте себе')}</b><div class="small" style="color:inherit;opacity:.88">${t('Выберите, сколько уроков пройдёте до воскресенья. Выполните — получите кристаллы (4 за каждый урок цели). Ничего не теряете, если не получится.')}</div></div>
      ${r.last && r.last.target ? `<div class="card small" style="margin:0 0 12px">${t('Прошлая неделя')}: ${r.last.done}/${r.last.target} ${r.last.done >= r.last.target ? '✓' : ''}</div>` : ''}
      ${r.target ? `<div class="card center" style="margin:0 0 12px;gap:6px"><div class="small">${t('Ваше обещание')}</div><b style="font-size:40px">${Math.min(r.done, r.target)}/${r.target}</b><div class="bar" style="width:100%"><i style="width:${Math.min(100, r.done / r.target * 100)}%;background:var(--ok)"></i></div></div>
        ${r.claimed ? `<div class="badge ok">${I('check', 13)} ${t('Награда получена')}</div>` : r.done >= r.target ? `<button class="btn" id="cl">${I('gift', 18)} ${t('Забрать {n} кристаллов', { n: r.target * 4 })}</button>` : `<div class="sub" style="text-align:center">${t('Осталось уроков: {n}', { n: r.target - r.done })}</div>`}`
      : `<div class="grid2" style="margin:0">${[5, 10, 15, 20].map(n => `<button class="tile press" data-n="${n}" style="min-height:90px"><b style="font-size:28px">${n}</b><span class="small">${t('уроков')} · +${n * 4} 💎</span></button>`).join('')}</div>`}`;
    $$('[data-n]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('promise_set', { p_target: +b.dataset.n })); toast(t('Обещание принято'), true); } catch (e) { fail(e); } });
    const cl = l.body.querySelector('#cl'); if (cl) cl.onclick = async () => { try { const r2 = await U('promise_claim'); sfx('win'); confetti(); draw(r2); } catch (e) { fail(e); } };
  };
  try { draw(await U('promise_get')); } catch (e) { l.close(); fail(e); }
}

// ---------- 26. открытки достижений ----------
function postcard(kind) {
  if (kind === 'streak' && !S.user.streak) kind = S.user.lessons_done ? 'lessons' : 'xp';
  const u = S.user, items = { streak: [`${u.streak}`, t('дней подряд')], lessons: [`${u.lessons_done}`, t('уроков пройдено')], level: [LVL_NAMES[Math.max(0, (u.start_level || 1) - 1)] || 'A1', t('мой уровень')], xp: [`${u.xp}`, t('очков опыта')] };
  const [big, sub] = items[kind] || items.lessons;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#0E1A2B'); g.addColorStop(1, '#22406E'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 3; x.strokeRect(60, 60, 960, 1230);
  const F = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`; x.textAlign = 'center';
  x.fillStyle = '#6AA8FF'; x.font = F(700, 44); x.fillText('Teacher AJ', 540, 200);
  x.fillStyle = '#fff'; x.font = F(900, 260); x.fillText(big, 540, 700);
  x.fillStyle = '#B7C3CE'; x.font = F(700, 64); x.fillText(sub, 540, 810);
  x.fillStyle = '#fff'; x.font = F(800, 58); x.fillText(`${u.first_name} ${u.last_name || ''}`.trim(), 540, 1040);
  x.fillStyle = '#8C9BA8'; x.font = F(600, 36); x.fillText(new Date().toLocaleDateString('ru-RU'), 540, 1110);
  const url = c.toDataURL('image/png');
  openSheet(`<div class="h2">${t('Открытка')}</div><div class="chips" style="padding:0 0 10px">${[['streak', 'Серия'], ['lessons', 'Уроки'], ['xp', 'Опыт']].map(([k, n]) => `<button class="${k === kind ? 'on' : ''}" onclick="$$('.sheet').pop().close();postcard('${k}')">${t(n)}</button>`).join('')}</div>
    <img src="${url}" style="width:100%;border-radius:16px;-webkit-touch-callout:default;user-select:auto"><div class="sub">${t('Нажмите на картинку и удерживайте, чтобы сохранить или отправить в Telegram.')}</div><a class="btn mt" download="teacher-aj.png" href="${url}">${I('file', 18)} ${t('Скачать')}</a>`);
}

// ---------- 28. доска почёта ----------
async function honorBoard() {
  const l = openLayer(t('Доска почёта')); l.body.innerHTML = skel(3, 70);
  try {
    const r = await U('honor_board'); if (!l.isConnected) return;
    const row = (x, right) => `<div class="item press" onclick="userCard(${x.id})">${ava(x, 38)}<b class="grow">${esc(x.first_name)} ${esc(x.last_name || '')}</b>${right}</div>`;
    l.body.innerHTML = `${r.month.length ? `<div class="h" style="margin:4px 0 8px">${t('Лучшие прошлого месяца')}</div><div class="card tight" style="margin:0 0 12px">${r.month.map((x, i) => row(x, `<span class="badge ${i ? '' : 'warn'}">${i + 1} · ${x.xp} XP</span>`)).join('')}</div>` : ''}
      ${r.streaks.length ? `<div class="h" style="margin:4px 0 8px">${t('Самые длинные серии')}</div><div class="card tight" style="margin:0 0 12px">${r.streaks.map(x => row(x, `<span class="badge">${x.streak} ${t('дн.')}</span>`)).join('')}</div>` : ''}
      <div class="h" style="margin:4px 0 8px">${t('Выпускники уровней')}</div>${r.certs.length ? `<div class="card tight" style="margin:0">${r.certs.map(x => row(x, `<span class="badge ok">${I('award', 12)} ${LVL_NAMES[x.level - 1]}</span><span class="small" style="margin-left:6px">${x.day}</span>`)).join('')}</div>` : `<div class="sub">${t('Пока никто не сдал экзамен уровня. Будьте первым!')}</div>`}`;
  } catch (e) { l.close(); fail(e); }
}

// ---------- 23, 30, 31. личные рекорды, тень, цель месяца ----------
async function recordsPage() {
  const l = openLayer(t('Мои рекорды')); l.body.innerHTML = skel(3, 80);
  const draw = r => {
    const DN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], th = r.shadow.this, ls = r.shadow.last, mx = Math.max(1, ...th, ...ls), tw = th.reduce((a, b) => a + b, 0), lw = ls.reduce((a, b) => a + b, 0), mg = r.mgoal;
    l.body.innerHTML = `<div class="card" style="margin:4px 0 12px"><div class="row"><b class="grow">${t('Битва с тенью')}</b><span class="small">${t('эта неделя')} ${tw} XP · ${t('прошлая')} ${lw} XP</span></div>
        <div class="shadowbars">${th.map((v, k) => `<div><i class="sh" style="height:${ls[k] / mx * 90 + 2}px"></i><i class="me" style="height:${v / mx * 90 + 2}px"></i><span class="small">${t(DN[k])}</span></div>`).join('')}</div>
        <div class="small" style="margin-top:6px">${tw > lw ? t('Вы обгоняете себя прошлой недели на {n} XP!', { n: tw - lw }) : t('До прошлой недели осталось {n} XP', { n: lw - tw })}</div></div>
      <div class="card" style="margin:0 0 12px"><div class="row"><b class="grow">${t('Цель на месяц')}</b><button class="btn sm ghost" id="mg" style="width:auto">${mg ? t('Изменить') : t('Поставить')}</button></div>
        ${mg ? `<div class="row" style="margin-top:8px"><span class="grow">${t({ words: 'Новых слов', lessons: 'Уроков', days: 'Дней с занятиями' }[mg.k])}</span><b>${Math.min(mg.done, mg.t)}/${mg.t}</b></div><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, mg.done / mg.t * 100)}%;background:var(--ok)"></i></div>` : `<div class="small" style="margin-top:4px">${t('Например: 200 новых слов или 20 дней с занятиями.')}</div>`}</div>
      <div class="grid2" style="margin:0">${[[t('Лучшая серия'), `${r.best_streak} ${t('дн.')}`], [t('Лучший день'), r.best_day ? `${r.best_day.n} ${t('уроков')}` : '—', r.best_day && r.best_day.d], [t('Лучшая неделя'), r.best_week ? `${r.best_week.xp} XP` : '—', r.best_week && t('с {d}', { d: r.best_week.d })], [t('Скорость'), `${r.best_speed}`], [t('Уроков'), r.lessons], [t('На 3 звезды'), r.perfect], [t('Слов'), r.words], [t('Записей в дневнике'), r.diary]].map(([a, b, c]) => `<div class="stat"><span>${a}</span><b>${b}</b>${c ? `<div class="small">${c}</div>` : ''}</div>`).join('')}</div>
      <button class="btn sec mt" onclick="postcard('streak')">${I('image', 18)} ${t('Сделать открытку')}</button>`;
    l.body.querySelector('#mg').onclick = () => { let k = 'words'; const sh = openSheet(`<div class="h2">${t('Цель на месяц')}</div><div class="seg">${[['words', 'Слова'], ['lessons', 'Уроки'], ['days', 'Дни']].map(([a, n], i) => `<button class="${i ? '' : 'on'}" data-k="${a}">${t(n)}</button>`).join('')}</div><label>${t('Сколько')}</label><input id="mt" type="number" inputmode="numeric" value="100"><button class="btn mt" id="ok">${t('Сохранить')}</button>`);
      $$('[data-k]', sh).forEach(b => b.onclick = () => { k = b.dataset.k; $$('[data-k]', sh).forEach(x => x.classList.toggle('on', x === b)); sh.querySelector('#mt').value = { words: 100, lessons: 40, days: 20 }[k]; });
      sh.querySelector('#ok').onclick = async () => { try { draw(await U('mgoal_set', { p_kind: k, p_target: +sh.querySelector('#mt').value })); sh.close(); } catch (e) { fail(e); } }; };
  };
  try { draw(await U('records')); } catch (e) { l.close(); fail(e); }
}

// ---------- 27. напомнить другу ----------
async function nudgeFriend(id, name) { try { const r = await U('nudge', { p_to: id }); toast(r.bot ? t('Напоминание отправлено {n}', { n: name }) : t('Друг ещё не подключил бота — напомните ему лично'), r.bot); } catch (e) { fail(e); } }
const _userCard8 = userCard;
userCard = async function (id) { await _userCard8(id); const sh = $$('.sheet').pop(), el = sh && sh.querySelector('#uc'); if (!el) return;
  const wait = () => { const g = el.querySelector('#gf'); if (!g) return setTimeout(wait, 150); if (el.querySelector('#nd')) return; const nm = (el.querySelector('b') || {}).textContent || '';
    g.parentElement.insertAdjacentHTML('afterend', `<div class="grid2" style="margin:8px 0 0"><button class="btn ghost" id="nd">${I('bell', 16)} ${t('Напомнить')}</button><button class="btn ghost" id="dl">${I('swords', 16)} ${t('Дуэль слов')}</button></div>`);
    el.querySelector('#nd').onclick = () => nudgeFriend(id, nm.split(' ')[0]); el.querySelector('#dl').onclick = async () => { const letters = ldLetters(); try { const c = await U('ld_create', { p_friend: id, p_letters: letters }); sh.close(); ldPlay(c.id, letters); } catch (e) { fail(e); } }; };
  setTimeout(wait, 100); };

// ---------- 32. напарник для разговора ----------
async function buddyPage() {
  const l = openLayer(t('Напарник для разговора')); l.body.innerHTML = skel(3, 70);
  const draw = async () => {
    let r; try { r = await U('buddy_list'); } catch (e) { l.close(); return fail(e); }
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Практикуйтесь вдвоём')}</b><div class="small" style="color:inherit;opacity:.88">${t('Включите «Ищу напарника» — вас увидят ученики вашего уровня. Переписывайтесь по-английски и договаривайтесь о звонке.')}</div></div>
      <div class="card row" style="margin:0 0 12px"><b class="grow">${t('Ищу напарника')}</b><button class="toggle ${r.on ? 'on' : ''}" id="tg"></button></div>
      ${r.chats.length ? `<div class="h" style="margin:4px 0 8px">${t('Переписки')}</div><div class="card tight" style="margin:0 0 12px">${r.chats.map(c => `<div class="item press" data-c="${c.id}">${ava(c, 38)}<b class="grow">${esc(c.first_name)} ${esc(c.last_name || '')}</b>${c.unread ? `<span class="badge bad">${c.unread}</span>` : ''}<span class="chev">${I('right', 18)}</span></div>`).join('')}</div>` : ''}
      <div class="h" style="margin:4px 0 8px">${t('Ищут напарника вашего уровня')}</div>${r.items.length ? `<div class="card tight" style="margin:0">${r.items.map(x => `<div class="item press" data-c="${x.id}">${ava(x, 38)}<div class="grow"><b>${esc(x.first_name)} ${esc(x.last_name || '')}</b><div class="small">${LVL_NAMES[x.lv - 1] || ''}${x.bio ? ' · ' + esc(x.bio).slice(0, 40) : ''}</div></div><span class="c-acc">${I('chat', 18)}</span></div>`).join('')}</div>` : `<div class="sub">${r.on ? t('Пока никого нет. Как только кто-то включит поиск, он появится здесь.') : t('Включите поиск, чтобы увидеть других.')}</div>`}`;
    l.body.querySelector('#tg').onclick = async () => { try { const x = await U('set_pref2', { p_key: 'buddy', p_val: r.on ? '0' : '1' }); setUser(x.user); draw(); } catch (e) { fail(e); } };
    $$('[data-c]', l.body).forEach(b => b.onclick = () => buddyChat(+b.dataset.c, draw));
  };
  draw();
}
async function buddyChat(id, back) {
  const l = openLayer(t('Переписка')); let busy = false, iv;
  const foot = document.createElement('div'); foot.className = 'lfoot'; foot.style.padding = '10px 12px calc(10px + env(safe-area-inset-bottom))';
  foot.innerHTML = `<div class="row" style="gap:8px"><input id="bm" placeholder="${t('Пишите по-английски…')}" style="flex:1"><button class="btn sm" id="bs" style="width:48px;padding:0">${I('send', 18)}</button></div>`; l.appendChild(foot);
  const draw = r => { if (r.with) l.querySelector('.ltitle') && (l.querySelector('.ltitle').textContent = r.with.first_name);
    l.body.innerHTML = `<div class="simchat">${r.items.map(m => `<div class="sbub ${m.mine ? 'me' : ''}">${esc(m.text)}<div class="small" style="opacity:.6;margin-top:2px">${m.tm}</div></div>`).join('') || `<div class="sub" style="text-align:center">${t('Напишите первым: представьтесь и предложите тему.')}</div>`}</div>`; l.body.scrollTop = l.body.scrollHeight; };
  const load = async () => { try { draw(await U('buddy_chat', { p_with: id })); } catch (e) {} };
  const send = async () => { const v = foot.querySelector('#bm').value.trim(); if (!v || busy) return; busy = true; try { draw(await U('buddy_send', { p_to: id, p_text: v })); foot.querySelector('#bm').value = ''; } catch (e) { fail(e); } busy = false; };
  foot.querySelector('#bs').onclick = send; foot.querySelector('#bm').onkeydown = e => { if (e.key === 'Enter') send(); };
  iv = setInterval(() => { if (!l.isConnected) return clearInterval(iv); load(); }, 5000); l.onclose = () => { clearInterval(iv); back && back(); };
  load();
}

// ---------- 33. спроси сообщество ----------
async function forumPage() {
  const l = openLayer(t('Спроси сообщество'));
  const draw = async () => {
    let r; try { r = await U('forum_list'); } catch (e) { l.close(); return fail(e); }
    l.body.innerHTML = `<div class="card" style="margin:4px 0 12px"><b>${t('Задайте вопрос по английскому')}</b><textarea id="fq" rows="2" placeholder="${t('Например: когда использовать used to?')}"></textarea><button class="btn sm mt" id="fa">${I('send', 16)} ${t('Спросить')}</button></div>
      ${r.items.map(q => `<div class="card press" data-q="${q.id}" style="margin:0 0 8px"><div class="row" style="gap:8px">${ava(q, 28)}<span class="small grow">${esc(q.first_name)} · ${q.day}</span>${q.solved ? `<span class="badge ok">${I('check', 12)} ${t('решено')}</span>` : ''}<span class="badge">${q.answers}</span></div><div style="margin-top:6px">${esc(q.text)}</div></div>`).join('') || `<div class="sub">${t('Вопросов пока нет — задайте первый!')}</div>`}`;
    l.body.querySelector('#fa').onclick = async () => { try { await U('forum_ask', { p_text: l.body.querySelector('#fq').value }); toast(t('Вопрос опубликован'), true); draw(); } catch (e) { fail(e); } };
    $$('[data-q]', l.body).forEach(b => b.onclick = () => forumQ(+b.dataset.q, draw));
  };
  draw();
}
async function forumQ(id, back) {
  const l = openLayer(t('Вопрос')); l.onclose = back;
  const draw = r => {
    const q = r.q, canBest = q.mine || r.teacher;
    l.body.innerHTML = `<div class="card" style="margin:4px 0 12px"><div class="row" style="gap:8px">${ava(q, 30)}<span class="small grow">${esc(q.first_name)} · ${q.day}</span>${q.mine || r.teacher ? `<button class="c-tx2" id="dq">${I('trash', 16)}</button>` : ''}</div><div style="font-size:17px;margin-top:8px">${esc(q.text)}</div></div>
      ${r.answers.map(a => `<div class="card" style="margin:0 0 8px;${q.best === a.id ? 'border-color:var(--ok)' : ''}"><div class="row" style="gap:8px">${ava(a, 26)}<span class="small grow">${esc(a.first_name)}${a.teacher ? ' · ' + t('учитель') : ''} · ${a.day}</span>${q.best === a.id ? `<span class="badge ok">${t('лучший ответ')}</span>` : canBest && !a.mine ? `<button class="badge press" data-b="${a.id}">${I('check', 12)} ${t('лучший')}</button>` : ''}${a.mine || r.teacher ? `<button class="c-tx2" data-da="${a.id}" style="margin-left:6px">${I('x', 14)}</button>` : ''}</div><div class="sel" style="margin-top:6px;white-space:pre-wrap">${esc(a.text)}</div></div>`).join('')}
      <div class="card" style="margin:0"><textarea id="an" rows="2" placeholder="${t('Ваш ответ')}"></textarea><button class="btn sm mt" id="as">${I('send', 16)} ${t('Ответить')}</button><div class="small" style="margin-top:6px">${t('За лучший ответ — 10 кристаллов.')}</div></div>`;
    l.body.querySelector('#as').onclick = async () => { try { draw(await U('forum_answer', { p_id: id, p_text: l.body.querySelector('#an').value })); } catch (e) { fail(e); } };
    $$('[data-b]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('forum_best', { p_q: id, p_a: +b.dataset.b })); sfx('win'); } catch (e) { fail(e); } });
    $$('[data-da]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('forum_del', { p_q: id, p_a: +b.dataset.da })); } catch (e) { fail(e); } });
    const dq = l.body.querySelector('#dq'); if (dq) dq.onclick = async () => { if (await confirmSheet(t('Удалить вопрос?'), '', t('Удалить'), true)) try { await U('forum_del', { p_q: id, p_a: null }); l.close(); } catch (e) { fail(e); } };
  };
  try { draw(await U('forum_get', { p_id: id })); } catch (e) { l.close(); fail(e); }
}

// ---------- 34. голосовой челлендж недели ----------
const VCH_TOPICS = ['Describe your perfect weekend.', 'What would you change in your city?', 'Talk about a skill you are proud of.', 'Describe a meal you love and how to cook it.', 'What is the best advice you have ever received?', 'Describe a place you want to visit and why.', 'What makes a good friend?', 'Talk about a book, film or series you recommend.'];
async function voiceChallenge() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
  const l = openLayer(t('Голосовой челлендж')); const audio = new Audio(); l.onclose = () => audio.pause();
  const draw = r => {
    const topic = VCH_TOPICS[r.wk % VCH_TOPICS.length];
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><div class="small" style="color:inherit;opacity:.85">${t('Тема недели')}</div><b style="font-size:19px">${esc(topic)}</b><div class="small" style="color:inherit;opacity:.85;margin-top:6px">${t('Запишите ответ до 60 секунд. Слушайте других и отмечайте лучшие. Победитель — в воскресенье.')}</div></div>
      ${r.winner ? `<div class="card small" style="margin:0 0 12px">${I('trophy', 14)} ${t('Победитель прошлой недели')}: <b>${esc(r.winner.first_name)} ${esc(r.winner.last_name || '')}</b> · ${r.winner.likes} ❤</div>` : ''}
      <button class="btn" id="rec">${I('mic', 18)} ${r.mine ? t('Перезаписать мой ответ') : t('Записать ответ')}</button>
      <div class="h" style="margin:16px 0 8px">${t('Ответы ({n})', { n: r.items.length })}</div>${r.items.length ? `<div class="card tight" style="margin:0">${r.items.map(x => `<div class="item">${ava(x, 34)}<b class="grow">${esc(x.first_name)}${x.mine ? ' · ' + t('вы') : ''}</b><button class="c-acc" data-p="${x.id}">${I('play', 20)}</button>${x.mine ? `<span class="badge" style="margin-left:8px">${x.likes} ❤</span>` : `<button class="badge press ${x.liked ? 'bad' : ''}" data-l="${x.id}" style="margin-left:8px">${x.likes} ❤</button>`}</div>`).join('')}</div>` : `<div class="sub">${t('Будьте первым!')}</div>`}`;
    $$('[data-p]', l.body).forEach(b => b.onclick = async () => { try { const g = await U('vch_get', { p_id: +b.dataset.p }); audio.src = g.audio; audio.play(); } catch (e) { fail(e); } });
    $$('[data-l]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('vch_like', { p_id: +b.dataset.l })); H.sel(); } catch (e) { fail(e); } });
    l.body.querySelector('#rec').onclick = async () => { const b = l.body.querySelector('#rec'); let rc; try { rc = await recordAudio(60); } catch (e) { return toast(t('Нет доступа к микрофону')); }
      b.classList.add('danger'); b.innerHTML = `${I('stop', 18)} ${t('Остановить')}`;
      b.onclick = async () => { const blob = await rc.stop(); b.disabled = true; try { draw(await U('vch_add', { p_audio: await blobToData(blob) })); toast(t('Ответ опубликован'), true); } catch (e) { fail(e); b.disabled = false; } };
      rc.done.then(() => { if (!b.disabled && b.isConnected) b.click(); }); };
  };
  try { draw(await U('vch_list')); } catch (e) { l.close(); fail(e); }
}

// ---------- 37. оценка занятия после отметки ----------
const _attendMark8 = attendMark;
attendMark = async function (code) {
  try { const r = await U('attend_mark', { p_code: code }); setUser(r.user); sfx('win'); H.ok();
    const sh = openSheet(`<div class="center" style="padding:6px 0"><div class="bigic pop" style="--c:var(--ok)">${I('checkc', 38)}</div><div class="h2">${r.first ? t('Вы отмечены на занятии!') : t('Вы уже отмечены')}</div><div class="sub">${r.group ? esc(r.group) + ' · ' : ''}${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}${r.first ? ' · +5 💎' : ''}</div></div>
      ${r.rated ? '' : `<div class="card" style="margin:12px 0 0"><b>${t('Как вам занятие?')}</b><div class="small">${t('Анонимно — учитель увидит только среднюю оценку.')}</div><div class="rstars" style="margin:10px 0">${[1, 2, 3, 4, 5].map(k => `<button data-s="${k}">★</button>`).join('')}</div><input id="rc" placeholder="${t('Комментарий (необязательно)')}"><button class="btn sm mt" id="rs" disabled>${t('Отправить')}</button></div>`}`);
    let st = 0; $$('[data-s]', sh).forEach(b => b.onclick = () => { st = +b.dataset.s; $$('[data-s]', sh).forEach(x => x.classList.toggle('on', +x.dataset.s <= st)); sh.querySelector('#rs').disabled = false; });
    const rs = sh.querySelector('#rs'); if (rs) rs.onclick = async () => { try { await U('lesson_rate', { p_session: r.session, p_stars: st, p_comment: sh.querySelector('#rc').value }); sh.close(); toast(t('Спасибо за оценку!'), true); } catch (e) { fail(e); } };
  } catch (e) { fail(e); }
};

// ---------- 46. портфолио ----------
async function portfolioPage() {
  const l = openLayer(t('Портфолио')); l.body.innerHTML = skel(3, 70);
  const KN = { essay: 'Эссе', diary: 'Дневник', story: 'История', speak: 'Говорение', mock: 'Пробный IELTS' };
  const draw = r => {
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Мои лучшие работы')}</b><div class="small" style="color:inherit;opacity:.88">${t('Сохраняйте сюда эссе, истории и результаты экзаменов. Родители видят портфолио в отчёте.')}</div></div>
      <div class="grid2" style="margin:0 0 12px"><div class="stat"><span>${t('Сертификаты')}</span><b>${r.certs.length}</b></div><div class="stat"><span>${t('Пробный IELTS')}</span><b>${r.mock ? (+r.mock).toFixed(1) : '—'}</b></div><div class="stat"><span>${t('Голосовые записи')}</span><b>${r.snaps}</b></div><div class="stat"><span>${t('Работ')}</span><b>${r.items.length}</b></div></div>
      ${r.items.map(x => `<details class="card" style="margin:0 0 8px"><summary class="row"><span class="badge">${t(KN[x.kind] || x.kind)}</span><b class="grow" style="margin-left:8px">${esc(x.title)}</b><span class="small">${x.day}</span></summary><div class="sel" style="white-space:pre-wrap;margin-top:8px">${esc(x.content)}</div><button class="btn sm ghost mt" data-d="${x.id}">${I('trash', 14)} ${t('Удалить')}</button></details>`).join('') || `<div class="sub">${t('Пока пусто. Проверьте эссе с ИИ и нажмите «В портфолио».')}</div>`}`;
    $$('[data-d]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('portfolio_del', { p_id: +b.dataset.d })); } catch (e) { fail(e); } });
  };
  try { draw(await U('portfolio_list')); } catch (e) { l.close(); fail(e); }
}
// кнопка «В портфолио» в проверке эссе и говорения
const _essayWrite8 = essayWrite;
essayWrite = function (task, kind, initial) { _essayWrite8(task, kind, initial); const l = $$('.layer').pop(); if (!l) return;
  new MutationObserver(() => { const out = l.body.querySelector('#res .aiout'); if (out && !l.body.querySelector('#pf8')) { out.insertAdjacentHTML('afterend', `<button class="btn sec mt" id="pf8">${I('award', 18)} ${t('В портфолио')}</button>`);
    l.body.querySelector('#pf8').onclick = async () => { try { await U('portfolio_add', { p_kind: 'essay', p_title: (task || t('Свободная тема')).slice(0, 100), p_content: l.body.querySelector('#et').value + '\n\n— AI —\n' + out.innerText }); toast(t('Сохранено в портфолио'), true); } catch (e) { fail(e); } }; } }).observe(l.body, { childList: true, subtree: true }); };
