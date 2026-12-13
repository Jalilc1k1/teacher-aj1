// ================= v8: игры — квест-комната, детектив, «Крокодил», дуэль слов, пазл-диалог, «60 секунд», аукцион грамматики, случайная тема =================
let gameEnd = (l, title, sub, again, game, score) => {
  l.body.innerHTML = `<div class="center" style="min-height:70vh;gap:8px"><div class="bigic pop" style="--c:var(--acc)">${I('award', 40)}</div><h1 class="h1">${title}</h1><div class="sub">${sub}</div><div id="rw"></div>
    <button class="btn" id="ag" style="max-width:300px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
  l.body.querySelector('#ag').onclick = () => { l.close(); again(); }; l.body.querySelector('#ex').onclick = () => l.close();
  if (game) U('game_done', { p_game: game, p_score: score }).then(r => { setUser(r.user); if (r.xp) l.body.querySelector('#rw').innerHTML = `<div class="row" style="justify-content:center;gap:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; }).catch(() => {});
  qEvent('game');
};

// ---------- 15. квест-комната ----------
async function escapeRoom() {
  const C = await loadC8().catch(fail); if (!C) return;
  const l = openLayer(t('Квест-комната')); let i = +(localStorage.getItem('escRoom') || 0), hints = 0, start = Date.now();
  if (i >= C.rooms.length) i = 0;
  const draw = msg => {
    const r = C.rooms[i];
    l.body.innerHTML = `<div class="rooms">${C.rooms.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"></i>`).join('')}</div>
      <div class="center" style="margin:14px 0"><div class="bigic" style="--c:var(--warn)">${I('lock', 32)}</div><div class="small">${t('Комната {n} из {m}', { n: i + 1, m: C.rooms.length })}</div></div>
      <div class="card" style="margin:0 0 12px;font-size:19px;text-align:center"><b>${esc(r.q)}</b></div>${msg ? `<div class="small c-bad" style="text-align:center">${esc(msg)}</div>` : ''}
      <input id="ea" placeholder="${t('Ответ по-английски')}" autocapitalize="off" autocomplete="off"><div class="grid2" style="margin:10px 0 0"><button class="btn sec" id="hn">${I('sparkle', 16)} ${t('Подсказка')}</button><button class="btn" id="ok">${t('Открыть дверь')}</button></div>
      <div id="hint"></div>`;
    const inp = l.body.querySelector('#ea'); setTimeout(() => inp.focus(), 100);
    const go = () => { const a = inp.value.trim().toLowerCase().replace(/[.!?]$/, ''); if (!a) return;
      if (r.a.includes(a)) { sfx('ok'); H.ok(); i++; localStorage.setItem('escRoom', i); if (i >= C.rooms.length) { localStorage.setItem('escRoom', 0); return gameEnd(l, t('Вы выбрались!'), t('Все 10 комнат за {m} мин, подсказок: {h}', { m: Math.max(1, Math.round((Date.now() - start) / 60000)), h: hints }), escapeRoom, 'escape', Math.max(5, 20 - hints * 2)); } draw(); }
      else { sfx('bad'); H.err(); draw(t('Дверь не открылась. Попробуйте ещё.')); } };
    l.body.querySelector('#ok').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    l.body.querySelector('#hn').onclick = () => { hints++; l.body.querySelector('#hint').innerHTML = `<div class="card" style="margin:12px 0 0">${I('sparkle', 14)} ${esc(r.hint)}</div>`; };
  };
  draw();
}

// ---------- 16. детектив ----------
async function detectiveGame() {
  const C = await loadC8().catch(fail); if (!C) return;
  const solved = JSON.parse(localStorage.getItem('detSolved') || '[]');
  const l = openLayer(t('Детектив'));
  l.body.innerHTML = `<div class="sub">${t('Внимательно прочитайте историю и найдите, кто виноват. Нажмите на слово, чтобы увидеть перевод.')}</div><div class="card tight" style="margin-top:12px">${C.detect.map(d => `<div class="item press" data-d="${d.id}"><div class="ibox" style="--c:${solved.includes(d.id) ? 'var(--ok)' : '#7B6CFF'}">${I(solved.includes(d.id) ? 'check' : 'search', 18)}</div><b class="grow">${esc(d.title)}</b><span class="chev">${I('right', 18)}</span></div>`).join('')}</div>`;
  $$('[data-d]', l.body).forEach(b => b.onclick = () => {
    const d = C.detect.find(x => x.id === b.dataset.d), l2 = openLayer(d.title);
    l2.body.innerHTML = `<div class="card sel" id="tx" style="margin:4px 0 12px;font-size:16px;line-height:1.6">${esc(d.text)}</div><div class="h" style="margin:0 0 8px">${t('Кто виноват?')}</div>${d.suspects.map((s, k) => `<button class="opt" data-s="${k}"><span class="k">${k + 1}</span><span>${esc(s)}</span></button>`).join('')}<div id="res"></div>`;
    tapify(l2.body.querySelector('#tx'));
    $$('[data-s]', l2.body).forEach(o => o.onclick = () => { const k = +o.dataset.s, ok = k === d.a; $$('[data-s]', l2.body).forEach(x => x.disabled = true); $$('[data-s]', l2.body)[d.a].classList.add('okk'); if (!ok) o.classList.add('badd'); sfx(ok ? 'win' : 'bad');
      l2.body.querySelector('#res').innerHTML = `<div class="card" style="margin:12px 0 0"><b class="${ok ? 'c-ok' : 'c-bad'}">${ok ? t('Верно, детектив!') : t('Не угадали.')}</b><div class="small" style="margin-top:6px;color:var(--tx)">${esc(d.why)}</div></div>`;
      if (ok && !solved.includes(d.id)) { solved.push(d.id); localStorage.setItem('detSolved', JSON.stringify(solved)); rewardGame('detective', 12, true); } });
  });
}

// ---------- 17. «Крокодил» (на одном телефоне) ----------
async function crocodile() {
  if (!S.L) S.L = await loadLessons();
  const pool = shuffleArr(levelWords(Math.max(2, Math.min(8, (S.plv || 2)))).concat(levelWords(Math.max(1, (S.plv || 2) - 1)))).filter(w => /^[a-z ]{3,16}$/i.test(w.en));
  const l = openLayer(t('Крокодил')); let teams = [0, 0], turn = 0, i = 0, tm;
  const stop = () => clearInterval(tm); const oc = l.close; l.close = () => { stop(); oc(); };
  const intro = () => { stop();
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Как играть')}</b><div class="small" style="color:inherit;opacity:.88">${t('Две команды. Игрок видит слово и объясняет его по-английски, не называя само слово. За 60 секунд угадайте как можно больше.')}</div></div>
      <div class="grid2" style="margin:0 0 12px"><div class="stat ${turn === 0 ? 'on' : ''}"><span>${t('Команда 1')}</span><b>${teams[0]}</b></div><div class="stat ${turn === 1 ? 'on' : ''}"><span>${t('Команда 2')}</span><b>${teams[1]}</b></div></div>
      <button class="btn" id="go">${I('play', 18)} ${t('Ход команды {n}', { n: turn + 1 })}</button>`;
    l.body.querySelector('#go').onclick = round; };
  const round = () => {
    let left = 60, got = 0;
    const draw = () => { const w = pool[i % pool.length];
      l.body.innerHTML = `<div class="row"><span class="badge acc">${t('Команда {n}', { n: turn + 1 })}</span><span class="grow"></span><span class="badge warn">${I('timer', 13)} <span id="tl">${left}</span></span></div>
        <div class="center" style="min-height:42vh"><div style="font-size:44px;font-weight:900">${esc(w.en)}</div><div class="small">${esc(w.ru)}</div></div>
        <div class="grid2" style="margin:0"><button class="btn sec" id="sk">${t('Пропустить')}</button><button class="btn" id="ok">${I('check', 18)} ${t('Угадали')}</button></div>`;
      l.body.querySelector('#ok').onclick = () => { got++; i++; sfx('ok'); H.ok(); draw(); };
      l.body.querySelector('#sk').onclick = () => { i++; H.tap(); draw(); }; };
    draw(); stop(); tm = setInterval(() => { left--; const e = l.body.querySelector('#tl'); if (e) e.textContent = left; if (left <= 0) { stop(); sfx('win'); teams[turn] += got; toast(t('Угадано: {n}', { n: got }), true); turn = 1 - turn; if (got) rewardGame('croc', got); intro(); } }, 1000);
  };
  intro();
}

// ---------- 18. дуэль слов (одинаковые буквы, с другом) ----------
const LD_VOW = 'AEIOU', LD_CON = 'BCDFGHKLMNPRSTW';
function ldLetters() { const v = shuffleArr(LD_VOW.split('')).slice(0, 3), c = []; for (let k = 0; k < 4; k++) c.push(LD_CON[Math.floor(Math.random() * LD_CON.length)]); return shuffleArr(v.concat(c)).join(''); }
async function letterDuel() {
  const l = openLayer(t('Дуэль слов')); l.body.innerHTML = skel(3, 70);
  let r, fr; try { [r, fr] = await Promise.all([U('ld_list'), U('friends_list')]); } catch (e) { l.close(); return fail(e); }
  l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Одинаковые буквы — кто больше слов?')}</b><div class="small" style="color:inherit;opacity:.88">${t('Вы и друг получаете одни и те же 7 букв и 90 секунд. Длинные слова дают больше очков. Победитель получает 10 кристаллов.')}</div></div>
    ${fr.friends.length ? `<div class="h" style="margin:0 0 8px">${t('Вызвать друга')}</div><div class="card tight" style="margin:0 0 12px">${fr.friends.map(f => `<div class="item press" data-f="${f.id}">${ava(f, 34)}<b class="grow">${esc(f.first_name)}</b><span class="c-acc">${I('swords', 18)}</span></div>`).join('')}</div>` : `<div class="sub">${t('Сначала добавьте друзей в разделе «Рейтинг → Друзья».')}</div>`}
    ${r.items.length ? `<div class="h" style="margin:0 0 8px">${t('Дуэли')}</div><div class="card tight" style="margin:0">${r.items.map(d => `<div class="item ${d.my == null ? 'press' : ''}" data-d="${d.my == null ? d.id : ''}" data-l="${d.letters}">${ava(d, 32)}<div class="grow"><b>${esc(d.first_name)}</b><div class="small" style="letter-spacing:2px">${d.letters}</div></div>
      ${d.my == null ? `<span class="badge warn">${t('ваш ход')}</span>` : d.his == null ? `<span class="small">${t('ждём соперника')} · ${d.my}</span>` : `<span class="badge ${d.my > d.his ? 'ok' : d.my < d.his ? 'bad' : ''}">${d.my} : ${d.his}</span>`}</div>`).join('')}</div>` : ''}`;
  $$('[data-f]', l.body).forEach(b => b.onclick = async () => { const letters = ldLetters(); try { const c = await U('ld_create', { p_friend: +b.dataset.f, p_letters: letters }); ldPlay(c.id, letters); } catch (e) { fail(e); } });
  $$('[data-d]', l.body).forEach(b => { if (b.dataset.d) b.onclick = () => ldPlay(+b.dataset.d, b.dataset.l); });
}
async function ldPlay(id, letters) {
  const W = await wordsList().catch(() => null); if (!W) return toast(t('Нет связи с сервером. Проверьте интернет.'));
  const valid = new Set(W.valid), l = openLayer(t('Дуэль слов')); const found = []; let left = 90, cur = '', tm, score = 0;
  const can = w => { const pool = letters.toLowerCase().split(''); for (const ch of w) { const k = pool.indexOf(ch); if (k < 0) return false; pool.splice(k, 1); } return true; };
  const stop = () => clearInterval(tm); const oc = l.close; l.close = () => { stop(); oc(); };
  const draw = msg => {
    l.body.innerHTML = `<div class="row"><span class="badge acc">${t('Очки')}: ${score}</span><span class="grow"></span><span class="badge warn">${I('timer', 13)} <span id="tl">${left}</span></span></div>
      <div class="ldcur">${esc(cur.toUpperCase()) || '&nbsp;'}</div>${msg ? `<div class="small c-bad" style="text-align:center">${esc(msg)}</div>` : ''}
      <div class="ldrow">${letters.split('').map((c, k) => `<button class="ldl" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="grid2" style="margin:10px 0"><button class="btn sec" id="bk">${I('left', 18)}</button><button class="btn" id="ok">${t('Слово')}</button></div>
      <div class="row" style="flex-wrap:wrap;gap:6px">${found.map(w => `<span class="badge ok">${w} +${w.length * w.length}</span>`).join('')}</div>`;
    $$('[data-c]', l.body).forEach(b => b.onclick = () => { const nw = cur + b.dataset.c.toLowerCase(); if (can(nw)) { cur = nw; H.tap(); draw(); } });
    l.body.querySelector('#bk').onclick = () => { cur = cur.slice(0, -1); draw(); };
    l.body.querySelector('#ok').onclick = () => { if (cur.length < 3) return draw(t('Минимум 3 буквы')); if (found.includes(cur)) return draw(t('Это слово уже было')); if (!valid.has(cur)) { sfx('bad'); return draw(t('Не знаю такого слова')); } found.push(cur); score += cur.length * cur.length; sfx('ok'); cur = ''; draw(); };
  };
  draw(); tm = setInterval(async () => { left--; const e = l.body.querySelector('#tl'); if (e) e.textContent = left; if (left <= 0) { stop(); try { const r = await U('ld_play', { p_id: id, p_words: found, p_score: score }); const d = r.items.find(x => x.id === id);
    gameEnd(l, t('Очки: {n}', { n: score }), d && d.his != null ? (d.my > d.his ? t('Вы победили! +10 кристаллов') : d.my < d.his ? t('Соперник набрал {n}', { n: d.his }) : t('Ничья')) : t('Ждём, когда сыграет соперник'), letterDuel, 'ld', Math.min(20, Math.round(score / 5))); } catch (er) { fail(er); l.close(); } } }, 1000);
}

// ---------- 19. пазл-диалог ----------
async function dialogPuzzle() {
  const C = await loadC8().catch(fail); if (!C) return;
  const d = shuffleArr(C.dialogs)[0], l = openLayer(t('Пазл-диалог')); let picked = [], mistakes = 0; const order = shuffleArr(d.map((_, i) => i));
  const draw = () => {
    l.body.innerHTML = `<div class="sub">${t('Расставьте реплики разговора по порядку: нажимайте на них по очереди.')}</div>
      <div class="simchat" style="margin:12px 0">${picked.map(i => `<div class="sbub ${d[i].startsWith('B') ? 'me' : ''}">${esc(d[i].replace(/^[AB]: /, ''))}</div>`).join('')}</div>
      ${order.filter(i => !picked.includes(i)).map(i => `<button class="opt" data-i="${i}"><span>${esc(d[i].replace(/^[AB]: /, ''))}</span></button>`).join('')}`;
    $$('[data-i]', l.body).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === picked.length) { picked.push(i); sfx('ok'); H.ok(); speak(d[i].replace(/^[AB]: /, '')); if (picked.length === d.length) return setTimeout(() => gameEnd(l, t('Диалог собран!'), t('Ошибок: {n}', { n: mistakes }), dialogPuzzle, 'puzzle', Math.max(3, 12 - mistakes * 2)), 900); draw(); } else { mistakes++; sfx('bad'); H.err(); b.classList.add('badd'); setTimeout(() => b.classList.remove('badd'), 500); } });
  };
  draw();
}

// ---------- 20. «60 секунд» ----------
async function sixtySeconds() {
  const C = await loadC8().catch(fail); if (!C) return;
  const topic = shuffleArr(C.topics60)[0], l = openLayer(t('60 секунд')); const said = new Set(); let left = 60, tm, rec = null, on = false;
  const stop = () => { clearInterval(tm); try { rec && rec.stop(); } catch (e) {} on = false; }; const oc = l.close; l.close = () => { stop(); oc(); };
  const W = await wordsList().catch(() => null); const valid = W ? new Set(W.valid) : null;
  const add = s => normW(s).forEach(w => { if (w.length >= 3 && (!valid || valid.has(w))) said.add(w); });
  const draw = () => {
    l.body.innerHTML = `<div class="row"><span class="badge acc">${t('Слов')}: ${said.size}</span><span class="grow"></span><span class="badge warn">${I('timer', 13)} <span id="tl">${left}</span></span></div>
      <div class="center" style="margin:18px 0"><div class="small">${t('Тема')}</div><b style="font-size:30px">${esc(topic)}</b><div class="small">${t('Назовите как можно больше английских слов на эту тему')}</div></div>
      ${SR ? `<div class="center"><button class="play ${on ? 'rec' : ''}" id="mic" style="width:84px;height:84px;border-radius:50%">${I('mic', 36)}</button></div>` : ''}
      <div class="row" style="gap:6px"><input id="sw" placeholder="${t('или напишите слово')}" autocapitalize="off" style="flex:1"><button class="btn sm" id="sa" style="width:auto">${I('plus', 16)}</button></div>
      <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:12px">${[...said].map(w => `<span class="badge ok">${esc(w)}</span>`).join('')}</div>`;
    const mic = l.body.querySelector('#mic'); if (mic) mic.onclick = () => { if (on) return; startRec(); };
    const inp = l.body.querySelector('#sw'), sa = () => { add(inp.value); inp.value = ''; draw(); }; l.body.querySelector('#sa').onclick = sa; inp.onkeydown = e => { if (e.key === 'Enter') sa(); };
  };
  const startRec = () => { try { rec = new SR(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = false; rec.onresult = e => { for (let k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) add(e.results[k][0].transcript); draw(); }; rec.onend = () => { if (on && left > 0) { try { rec.start(); } catch (x) {} } }; rec.start(); on = true; draw(); } catch (e) { toast(t('Распознавание речи недоступно на этом устройстве')); } };
  draw(); tm = setInterval(() => { left--; const e = l.body.querySelector('#tl'); if (e) e.textContent = left; if (left <= 0) { stop(); gameEnd(l, t('Слов: {n}', { n: said.size }), t('Тема: {t}', { t: topic }), sixtySeconds, 'sixty', said.size); } }, 1000);
}

// ---------- 22. аукцион грамматики (для класса, на проекторе) ----------
async function grammarAuction() {
  const C = await loadC8().catch(fail); if (!C) return;
  const l = openLayer(t('Аукцион грамматики')); let teams = 3, pts = [], i = 0, list = shuffleArr(C.auction).slice(0, 10), bids = [];
  const setup = () => { l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Игра для класса')}</b><div class="small" style="color:inherit;opacity:.88">${t('У каждой команды 100 очков. Показывается предложение: команды решают, верное ли оно, и ставят очки. Угадали — очки удваиваются, ошиблись — сгорают. Кристаллы не используются.')}</div></div>
      <label>${t('Сколько команд')}</label><div class="chips" style="padding:0">${[2, 3, 4].map(n => `<button class="${teams === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div><button class="btn mt" id="go">${I('play', 18)} ${t('Начать')}</button>`;
    $$('[data-n]', l.body).forEach(b => b.onclick = () => { teams = +b.dataset.n; setup(); }); l.body.querySelector('#go').onclick = () => { pts = Array(teams).fill(100); round(); }; };
  const round = () => {
    const s = list[i]; bids = Array(teams).fill(null).map(() => ({ v: 0, say: null }));
    const draw = () => { l.body.innerHTML = `<div class="row"><span class="badge acc">${t('Предложение {n}/{m}', { n: i + 1, m: list.length })}</span></div><div class="card" style="margin:12px 0;font-size:26px;text-align:center;line-height:1.35"><b>${esc(s[0])}</b></div>
      ${pts.map((p, k) => `<div class="card" style="margin:0 0 8px"><div class="row"><b class="grow">${t('Команда {n}', { n: k + 1 })} · ${p}</b><span class="badge">${t('ставка')}: ${bids[k].v}</span></div>
        <div class="row" style="gap:6px;margin-top:8px">${[10, 20, 50].map(v => `<button class="chip ${bids[k].v === v ? 'on' : ''}" data-b="${k}:${v}" ${p < v ? 'disabled' : ''}>${v}</button>`).join('')}<span class="grow"></span><button class="chip ${bids[k].say === true ? 'on' : ''}" data-s="${k}:1">✓ ${t('верно')}</button><button class="chip ${bids[k].say === false ? 'on' : ''}" data-s="${k}:0">✗ ${t('ошибка')}</button></div></div>`).join('')}
      <button class="btn mt" id="rv">${t('Показать ответ')}</button>`;
      $$('[data-b]', l.body).forEach(b => b.onclick = () => { const [k, v] = b.dataset.b.split(':').map(Number); bids[k].v = v; draw(); });
      $$('[data-s]', l.body).forEach(b => b.onclick = () => { const [k, v] = b.dataset.s.split(':').map(Number); bids[k].say = !!v; draw(); });
      l.body.querySelector('#rv').onclick = reveal; };
    const reveal = () => { bids.forEach((b, k) => { if (b.say === null || !b.v) return; pts[k] += b.say === s[1] ? b.v : -b.v; });
      l.body.innerHTML = `<div class="card" style="margin:12px 0;text-align:center"><div style="font-size:22px">${esc(s[0])}</div><b class="${s[1] ? 'c-ok' : 'c-bad'}" style="font-size:20px">${s[1] ? t('Верно!') : t('Ошибка')}</b>${s[2] ? `<div style="font-size:20px;margin-top:8px">✓ ${esc(s[2])}</div>` : ''}</div>
        <div class="grid2" style="margin:0 0 12px">${pts.map((p, k) => `<div class="stat"><span>${t('Команда {n}', { n: k + 1 })}</span><b>${p}</b></div>`).join('')}</div><button class="btn" id="nx">${i < list.length - 1 ? t('Следующее предложение') : t('Итоги')}</button>`;
      sfx('ok'); l.body.querySelector('#nx').onclick = () => { i++; if (i < list.length) round(); else { const w = pts.indexOf(Math.max(...pts)); confetti(); l.body.innerHTML = `<div class="center" style="min-height:60vh"><div class="bigic pop" style="--c:var(--gold)">${I('trophy', 40)}</div><h1 class="h1">${t('Победила команда {n}', { n: w + 1 })}</h1><div class="sub">${pts.map((p, k) => `${t('Команда {n}', { n: k + 1 })}: ${p}`).join(' · ')}</div><button class="btn" style="max-width:300px" onclick="$$('.layer').pop().close()">${t('Готово')}</button></div>`; } }; };
    draw();
  };
  setup();
}

// ---------- 24. случайная тема для разговора с ИИ ----------
const RANDOM_TOPICS = ['your favourite holiday', 'a film you watched recently', 'your dream job', 'life in Tashkent', 'healthy habits', 'social media', 'a person you admire', 'travelling abroad', 'learning languages', 'your weekend', 'technology in 10 years', 'food in Uzbekistan', 'sport', 'music you like', 'a difficult day', 'saving money'];
async function randomTalk() {
  if (!AI_ON()) return toast(aiErr({ code: 'ai_off' }));
  const topic = shuffleArr(RANDOM_TOPICS)[0];
  localStorage.removeItem('aichat_talk_rnd');
  aiChat('talk', { id: 'rnd', title: { ru: t('Тема: {t}', { t: topic }), uz: t('Тема: {t}', { t: topic }), en: 'Topic: ' + topic }, ctx: `A friendly conversation partner talking with the student about: ${topic}. Ask open questions about the topic.`, first: `Let's talk about ${topic}! What can you tell me about it?` });
}
