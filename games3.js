// ================= v7: игры — Миллионер, Башня, Цепочка слов, Эмодзи, Морской бой =================
function lessonMcqs(lv) {
  const a = []; S.L.lessons.filter(l => l.level === lv).forEach(l => l.exercises.forEach(e => { if (e.t === 'mcq' && e.opts && e.opts.length >= 3 && !e.img) a.push(e); }));
  return a;
}
function wordQ(lv, dir) {
  const ws = levelWords(Math.max(1, Math.min(8, lv))), w = ws[Math.floor(Math.random() * ws.length)], others = shuffleArr(ws.filter(x => x.en !== w.en && x.ru !== w.ru)).slice(0, 3);
  const en = dir === undefined ? Math.random() < .5 : dir, opts = shuffleArr([w, ...others]);
  return { q: en ? w.en : w.ru, say: w.en, opts: opts.map(o => en ? o.ru : o.en), a: opts.indexOf(w) };
}
async function needL() { if (!S.L) { try { S.L = await loadLessons(); } catch (e) { fail(e); return false; } } return true; }

// ---------- Кто хочет стать миллионером ----------
const MIL = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
async function millionaire() {
  if (!(await needL())) return;
  const qs = MIL.map((_, i) => { const lv = Math.min(8, 1 + Math.floor(i / 2)), pool = lessonMcqs(lv); const e = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (e) { const o = e.opts.map((x, k) => ({ x, k })), keep = shuffleArr(o.filter(z => z.k !== e.a)).slice(0, 3).concat(o[e.a]), sh = shuffleArr(keep); return { p: e.p, q: e.q, say: e.say, opts: sh.map(z => z.x), a: sh.findIndex(z => z.k === e.a) }; }
    const w = wordQ(lv); return { p: 'Выберите перевод', ...w }; });
  const l = openLayer(t('Кто хочет стать миллионером'));
  let i = 0, life = { half: 1, hall: 1, skip: 1 }, hidden = [], hall = null, over = false;
  const safe = n => n >= 10 ? MIL[9] : n >= 5 ? MIL[4] : 0;
  const end = async (won) => {
    over = true; const prize = won ? MIL[14] : safe(i), score = won ? 15 : i;
    l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--gold);width:96px;height:96px;border-radius:30px">${I('trophy', 50)}</div><h1 class="h1">${won ? t('Вы миллионер!') : t('Игра окончена')}</h1><div class="sub" style="font-size:16px">${t('Ваш выигрыш')}: <b class="c-gold">${prize.toLocaleString('ru-RU')}</b> ${t('очков')}</div><div id="rw"></div>
      <button class="btn" id="ag" style="max-width:300px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
    if (won) confetti(); sfx(won ? 'win' : 'bad');
    l.querySelector('#ag').onclick = () => { l.close(); millionaire(); }; l.querySelector('#ex').onclick = () => l.close();
    try { const r = await U('game_done', { p_game: 'millionaire', p_score: score }); setUser(r.user); if (r.xp) l.querySelector('#rw').innerHTML = `<div class="row" style="justify-content:center;gap:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; } catch (e) {}
    qEvent('game');
  };
  const draw = () => {
    const q = qs[i];
    l.body.innerHTML = `<div class="row" style="gap:6px;margin:2px 0 10px">${[['half', '50:50'], ['hall', t('Зал')], ['skip', t('Замена')]].map(([k, n]) => `<button class="btn sm ${life[k] ? 'sec' : 'ghost'}" data-lf="${k}" ${life[k] ? '' : 'disabled style="opacity:.35;text-decoration:line-through"'}>${n}</button>`).join('')}<span class="grow"></span><span class="badge warn">${t('Вопрос')} ${i + 1}/15</span></div>
      <div class="milladder">${MIL.map((m, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''} ${k === 4 || k === 9 ? 's' : ''}"></i>`).join('')}</div>
      <div class="center" style="margin:12px 0"><div class="small">${t('На кону')}</div><b class="c-gold" style="font-size:28px">${MIL[i].toLocaleString('ru-RU')}</b></div>
      <div class="card" style="margin:0 0 12px"><div class="small">${esc(t(q.p || ''))}</div><div class="row"><b class="grow" style="font-size:19px">${esc(q.q)}</b>${q.say && TTS ? `<button class="c-acc" id="sp">${I('volume', 20)}</button>` : ''}</div></div>
      ${q.opts.map((o, k) => `<button class="opt" data-o="${k}" ${hidden.includes(k) ? 'style="visibility:hidden"' : ''}><span class="k">${'ABCD'[k]}</span><span class="grow">${esc(o)}</span>${hall ? `<span class="small">${hall[k]}%</span>` : ''}</button>`).join('')}
      ${i ? `<button class="btn ghost mt" id="take">${t('Забрать {n} очков', { n: MIL[i - 1].toLocaleString('ru-RU') })}</button>` : ''}`;
    const sp = l.querySelector('#sp'); if (sp) sp.onclick = () => speak(q.say);
    $$('[data-lf]', l.body).forEach(b => b.onclick = () => {
      const k = b.dataset.lf; if (!life[k]) return; life[k] = 0; H.tap();
      if (k === 'half') hidden = shuffleArr([0, 1, 2, 3].filter(x => x !== q.a && x < q.opts.length)).slice(0, 2);
      if (k === 'hall') { const p = q.opts.map((_, x) => x === q.a ? 40 + Math.floor(Math.random() * 30) : Math.floor(Math.random() * 15)); const s = p.reduce((a, b) => a + b, 0); hall = p.map(x => Math.round(x / s * 100)); }
      if (k === 'skip') { const lv = Math.min(8, 1 + Math.floor(i / 2)); qs[i] = { p: 'Выберите перевод', ...wordQ(lv) }; hidden = []; hall = null; }
      draw();
    });
    const tk = l.querySelector('#take'); if (tk) tk.onclick = async () => { if (await confirmSheet(t('Забрать выигрыш?'), t('Игра закончится, вы получите {n} очков.', { n: MIL[i - 1].toLocaleString('ru-RU') }), t('Забрать'))) { over = true; endTake(i, MIL[i - 1]); } };
    $$('[data-o]', l.body).forEach(b => b.onclick = () => {
      if (over || l.body.dataset.lock) return; l.body.dataset.lock = 1; const k = +b.dataset.o; b.classList.add('sel'); H.sel();
      setTimeout(() => {
        const ok = k === q.a; $$('[data-o]', l.body)[q.a].classList.add('okk'); if (!ok) b.classList.add('badd');
        sfx(ok ? 'ok' : 'bad'); ok ? H.ok() : H.err();
        setTimeout(() => { delete l.body.dataset.lock; if (!ok) return end(false); hidden = []; hall = null; i++; if (i >= 15) return end(true); draw(); }, 900);
      }, 700);
    });
  };
  const endTake = async (score, prize) => {
    l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--gold);width:96px;height:96px;border-radius:30px">${I('trophy', 50)}</div><h1 class="h1">${t('Хорошее решение!')}</h1><div class="sub" style="font-size:16px">${t('Ваш выигрыш')}: <b class="c-gold">${prize.toLocaleString('ru-RU')}</b> ${t('очков')}</div><div id="rw"></div><button class="btn" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
    l.querySelector('#ex').onclick = () => l.close(); sfx('win');
    try { const r = await U('game_done', { p_game: 'millionaire', p_score: score }); setUser(r.user); if (r.xp) l.querySelector('#rw').innerHTML = `<div class="row" style="justify-content:center;gap:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; } catch (e) {}
  };
  draw();
}

// ---------- Башня (на выживание) ----------
async function towerGame() {
  if (!(await needL())) return;
  const l = openLayer(t('Башня'));
  let floor = 0, lives = 3, timer = null, left = 0, q = null, best = +(localStorage.getItem('towerBest') || 0);
  const stop = () => clearInterval(timer); const oc = l.close; l.close = () => { stop(); oc(); };
  const next = () => {
    const lv = 1 + Math.floor(floor / 5); q = wordQ(lv); left = Math.max(5, 10 - Math.floor(floor / 10)); draw();
    stop(); timer = setInterval(() => { left--; const el = l.querySelector('#tl'); if (el) el.textContent = left; if (left <= 0) { stop(); answer(-1); } }, 1000);
  };
  const draw = () => {
    l.body.innerHTML = `<div class="row" style="margin:4px 0 10px"><span class="row c-heart" style="gap:2px">${[0, 1, 2].map(k => k < lives ? IF('heart', 18) : I('heart', 18)).join('')}</span><span class="grow"></span><span class="badge warn">${I('timer', 13)} <span id="tl">${left}</span></span></div>
      <div class="tower">${Array.from({ length: Math.min(floor, 8) }, (_, k) => `<i style="--w:${70 - k * 4}%"></i>`).reverse().join('')}</div>
      <div class="center" style="margin:8px 0 12px"><div class="small">${t('Этаж')}</div><b style="font-size:34px">${floor}</b><div class="small">${t('Рекорд')}: ${best}</div></div>
      <div class="card" style="margin:0 0 12px;text-align:center"><b style="font-size:22px">${esc(q.q)}</b></div>
      ${q.opts.map((o, k) => `<button class="opt" data-o="${k}"><span class="k">${k + 1}</span><span>${esc(o)}</span></button>`).join('')}`;
    $$('[data-o]', l.body).forEach(b => b.onclick = () => answer(+b.dataset.o));
  };
  const answer = k => {
    stop(); const ok = k === q.a; const bs = $$('[data-o]', l.body); if (bs[q.a]) bs[q.a].classList.add('okk'); if (!ok && bs[k]) bs[k].classList.add('badd');
    sfx(ok ? 'ok' : 'bad'); ok ? H.ok() : H.err(); if (ok) { floor++; if (TTS) speak(q.say); } else lives--;
    setTimeout(() => { if (lives <= 0) return over(); next(); }, ok ? 450 : 900);
  };
  const over = async () => {
    stop(); if (floor > best) { best = floor; localStorage.setItem('towerBest', best); }
    l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--acc2);width:96px;height:96px;border-radius:30px">${I('layers', 50)}</div><h1 class="h1">${t('Этаж {n}', { n: floor })}</h1><div class="sub">${t('Рекорд')}: ${best}</div><div id="rw"></div>
      <button class="btn" id="ag" style="max-width:300px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
    l.querySelector('#ag').onclick = () => { l.close(); towerGame(); }; l.querySelector('#ex').onclick = () => l.close(); sfx('win');
    try { const r = await U('game_done', { p_game: 'tower', p_score: floor }); setUser(r.user); if (r.xp) l.querySelector('#rw').innerHTML = `<div class="row" style="justify-content:center;gap:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; } catch (e) {}
    qEvent('game');
  };
  next();
}

// ---------- Цепочка слов ----------
async function chainGame() {
  const W = await wordsList().catch(() => null); if (!W) return toast(t('Нет связи с сервером. Проверьте интернет.'));
  if (!(await needL())) return;
  const course = []; S.L.levels.forEach(lv => lv.chapters.forEach(c => c.words.forEach(w => { const x = w.en.toLowerCase().trim(); if (/^[a-z]{3,10}$/.test(x)) course.push(x); })));
  const common = [...new Set(course.concat(W.wordle.filter(w => !/^[A-Z]/.test(w))))], valid = new Set(W.valid.filter(w => w.length >= 3).concat(common));
  const l = openLayer(t('Цепочка слов'));
  const used = new Set(), log = []; let cur = shuffleArr(course.length ? course : common)[0], tl = 90, score = 0, strikes = 0, timer;
  used.add(cur); log.push({ w: cur, me: 0 });
  const last = w => w.replace(/[^a-z]/g, '').slice(-1);
  const stop = () => clearInterval(timer); const oc = l.close; l.close = () => { stop(); oc(); };
  const draw = (msg) => {
    l.body.innerHTML = `<div class="row" style="margin:4px 0 8px"><span class="badge acc">${t('Ваши слова')}: ${score}</span><span class="grow"></span><span class="badge ${strikes ? 'bad' : ''}">${'✗'.repeat(strikes)}${'·'.repeat(3 - strikes)}</span><span class="badge warn" style="margin-left:6px">${I('timer', 13)} <span id="tl">${tl}</span></span></div>
      <div class="small">${t('Напишите английское слово на последнюю букву. Повторять нельзя. 3 ошибки — конец.')}</div>
      <div class="chainlog">${log.slice(-12).map(x => `<span class="chip ${x.me ? 'okk' : ''}">${esc(x.w)}</span>`).join('<span class="c-tx2">→</span>')}</div>
      <div class="center" style="margin:10px 0"><div class="small">${t('Слово на букву')}</div><b style="font-size:48px;text-transform:uppercase" class="c-acc">${last(cur)}</b></div>
      ${msg ? `<div class="small c-bad" style="text-align:center;margin-bottom:6px">${esc(msg)}</div>` : ''}
      <input id="cw" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${last(cur)}…"><button class="btn mt" id="ok">${t('Ответить')}</button>`;
    const inp = l.body.querySelector('#cw'); setTimeout(() => inp.focus(), 50);
    const go = () => {
      const w = inp.value.trim().toLowerCase(); if (!w) return;
      let err = null;
      if (w[0] !== last(cur)) err = t('Слово должно начинаться на «{l}»', { l: last(cur) });
      else if (used.has(w)) err = t('Это слово уже было');
      else if (!valid.has(w)) err = t('Не знаю такого слова');
      if (err) { strikes++; sfx('bad'); H.err(); if (strikes >= 3) return over(); return draw(err); }
      used.add(w); log.push({ w, me: 1 }); score++; sfx('ok'); H.ok(); tl = Math.min(90, tl + 4);
      const cand = common.filter(x => x[0] === last(w) && !used.has(x)); const c = cand[Math.floor(Math.random() * Math.min(cand.length, 300))];
      if (!c) { log.push({ w: '🏳️', me: 0 }); return over(true); }
      used.add(c); log.push({ w: c, me: 0 }); cur = c; draw();
    };
    l.body.querySelector('#ok').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  };
  const over = async (win) => {
    stop();
    l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--ok);width:96px;height:96px;border-radius:30px">${I('link', 50)}</div><h1 class="h1">${win ? t('Компьютер сдался!') : t('Слов: {n}', { n: score })}</h1><div class="sub">${t('Цепочка')}: ${log.length}</div><div id="rw"></div>
      <button class="btn" id="ag" style="max-width:300px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
    l.querySelector('#ag').onclick = () => { l.close(); chainGame(); }; l.querySelector('#ex').onclick = () => l.close(); sfx('win');
    try { const r = await U('game_done', { p_game: 'chain', p_score: score }); setUser(r.user); if (r.xp) l.querySelector('#rw').innerHTML = `<div class="row" style="justify-content:center;gap:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; } catch (e) {}
    qEvent('game');
  };
  draw(); timer = setInterval(() => { tl--; const el = l.querySelector('#tl'); if (el) el.textContent = tl; if (tl <= 0) over(); }, 1000);
}

// ---------- Угадай по эмодзи ----------
async function emojiGame() {
  const C = await loadC7().catch(fail); if (!C) return;
  const all = C.emoji.map(x => x[1]);
  const ex = shuffleArr(C.emoji).slice(0, 10).map(([e, a]) => { const opts = shuffleArr([a, ...shuffleArr(all.filter(x => x !== a)).slice(0, 3)]); return { t: 'mcq', p: 'Что зашифровано?', q: e, opts, a: opts.indexOf(a), say: a }; });
  runPlayer({ mode: 'practice', exercises: ex, requeue: false, onFinish: async m => practiceResult('emoji', 10 - m, t('Угадано {n} из 10', { n: 10 - m }), t('Эмодзи-загадки: слова и выражения')) });
}

// ---------- Морской бой со словами ----------
async function battleGame() {
  if (!(await needL())) return;
  const N = 6, ships = [3, 2, 2, 1, 1], grid = Array(N * N).fill(0), shot = Array(N * N).fill(0);
  ships.forEach((len, si) => { for (let tries = 0; tries < 200; tries++) { const h = Math.random() < .5, r = Math.floor(Math.random() * (h ? N : N - len + 1)), c = Math.floor(Math.random() * (h ? N - len + 1 : N)); const cells = Array.from({ length: len }, (_, k) => h ? r * N + c + k : (r + k) * N + c);
    if (cells.every(x => !grid[x] && ![-N - 1, -N, -N + 1, -1, 1, N - 1, N, N + 1].some(d => { const y = x + d; return y >= 0 && y < N * N && Math.abs((y % N) - (x % N)) <= 1 && grid[y] && !cells.includes(y); }))) { cells.forEach(x => grid[x] = si + 1); break; } } });
  const l = openLayer(t('Морской бой'));
  let ammo = 0, shots = 22, q = null, lv = Math.max(1, S.plv || 1);
  const hits = () => grid.filter((g, k) => g && shot[k]).length, total = grid.filter(Boolean).length;
  const sunk = si => grid.every((g, k) => g !== si || shot[k]);
  const draw = (msg) => {
    if (!ammo && !q) q = wordQ(lv);
    l.body.innerHTML = `<div class="row" style="margin:4px 0 8px"><span class="badge acc">${t('Снарядов')}: ${shots}</span><span class="grow"></span><span class="badge ok">${t('Попаданий')}: ${hits()}/${total}</span></div>
      <div class="bsgrid">${grid.map((g, k) => `<button class="bs ${shot[k] ? (g ? (sunk(g) ? 'sunk' : 'hit') : 'miss') : ''}" data-c="${k}" ${shot[k] || !ammo ? 'disabled' : ''}>${shot[k] ? (g ? '✹' : '•') : ''}</button>`).join('')}</div>
      ${ammo ? `<div class="card accent center" style="margin:12px 0 0"><b>${t('Огонь! Выберите клетку')}</b></div>` : `<div class="small" style="margin:12px 0 6px">${msg ? `<span class="c-bad">${esc(msg)}</span> ` : ''}${t('Ответьте правильно, чтобы получить выстрел')}</div><div class="card" style="margin:0 0 10px;text-align:center"><b style="font-size:20px">${esc(q.q)}</b></div>
        <div class="grid2" style="margin:0">${q.opts.map((o, k) => `<button class="opt" data-o="${k}" style="margin:0">${esc(o)}</button>`).join('')}</div>`}`;
    $$('[data-o]', l.body).forEach(b => b.onclick = () => { const ok = +b.dataset.o === q.a; if (ok) { ammo = 1; sfx('ok'); H.ok(); if (TTS) speak(q.say); q = null; draw(); } else { sfx('bad'); H.err(); shots--; q = null; if (shots <= 0) return over(); draw(t('Неверно! −1 снаряд.')); } });
    $$('[data-c]', l.body).forEach(b => b.onclick = () => { const k = +b.dataset.c; if (!ammo || shot[k]) return; shot[k] = 1; ammo = 0; shots--; const g = grid[k];
      if (g) { sfx('ok'); H.ok(); if (sunk(g)) toast(t('Корабль потоплен!'), true); } else { H.tap(); }
      if (hits() === total || shots <= 0) return over(); draw(); });
  };
  const over = async () => {
    const win = hits() === total, sc = win ? 10 + shots : hits();
    l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:${win ? 'var(--ok)' : 'var(--warn)'};width:96px;height:96px;border-radius:30px">${I('target', 50)}</div><h1 class="h1">${win ? t('Флот потоплен!') : t('Снаряды закончились')}</h1><div class="sub">${t('Попаданий')}: ${hits()}/${total}</div><div id="rw"></div>
      <button class="btn" id="ag" style="max-width:300px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
    if (win) confetti(); l.querySelector('#ag').onclick = () => { l.close(); battleGame(); }; l.querySelector('#ex').onclick = () => l.close();
    try { const r = await U('game_done', { p_game: 'battle', p_score: sc }); setUser(r.user); if (r.xp) l.querySelector('#rw').innerHTML = `<div class="row" style="justify-content:center;gap:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; } catch (e) {}
    qEvent('game');
  };
  draw();
}
