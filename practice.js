// ================= Практика =================
const PRACT = [
  ['Тренировки', [['cards', 'cards', 'Карточки', 'Слова с переворотом', '#3E8BFF'], ['pairs', 'puzzle', 'Пары', 'Соедините на скорость', '#2FBF71'], ['listen', 'headphones', 'Аудирование', 'Слушайте и выбирайте', '#A77BFF'],
    ['dict', 'pen', 'Диктант', 'Пишите на слух', '#F5A524'], ['speak', 'mic', 'Говорение', 'Читайте вслух', '#F2545B'], ['voicelab', 'mic', 'Повтори за диктором', 'Запишите себя и сравните', '#E0558A'], ['read', 'reading', 'Чтение', 'Тексты и вопросы', '#00B8D9'],
    ['dialog', 'dialog', 'Диалоги', 'Живые ситуации', '#E0558A'], ['sim', 'chat', 'Диалог-симулятор', 'Переписка с персонажем', '#7B6CFF'], ['verbs', 'verb', 'Неправильные глаголы', '61 глагол', '#F2545B'], ['saved', 'bookmark', 'Мой словарь', 'Сохранённые слова', '#E9B949'], ['mywords', 'edit', 'Мои слова', 'Добавьте свои слова', '#14A39A'], ['podcast', 'radio', 'Подкаст', 'Слушайте слова в дороге', '#00B8D9']]],
  ['Курсы и экзамены', [['courses', 'route', 'Мини-курсы', 'Путешествия, работа, IT…', '#14A39A'], ['ieltsz', 'ielts', 'IELTS-зона', 'Speaking, Writing, Reading', '#7B6CFF'], ['cheats', 'file', 'Шпаргалки', 'Времена, артикли, предлоги', '#F5A524']]],
  ['Материалы', [['grammar', 'layers', 'Грамматика', '40 тем с тестами', '#3E8BFF'], ['stories', 'book', 'Истории', '30 историй с переводом', '#2FBF71'], ['branch', 'compass', 'Выбери свой путь', 'Истории с выбором', '#00B8D9'], ['phrases', 'chat', 'Фразы на каждый день', 'Магазин, врач, такси…', '#E0558A'],
    ['phrasal', 'verb', 'Фразовые глаголы', '60 глаголов с примерами', '#3E8BFF'], ['idioms', 'sparkle', 'Идиомы', '40 выражений', '#A77BFF'], ['slang', 'chat', 'Современный сленг', 'Как говорят в жизни', '#FF2EA6'], ['false', 'eye', 'Ложные друзья', 'Похожие, но другие', '#F5A524'],
    ['sounds', 'headphones', 'Произношение', 'Похожие звуки', '#A77BFF'], ['proverbs', 'sparkle', 'Пословицы и цитаты', 'Вставьте слово', '#E9B949'], ['dictionary', 'search', 'Словарь курса', 'С транскрипцией', '#00B8D9']]],
  ['Игры', [['wordle', 'grid', 'Wordle', 'Слово дня за 6 попыток', '#2FBF71'], ['speed', 'timer', 'Скорость 60 сек', 'Сколько успеете?', '#E9B949'], ['hangman', 'pen', 'Виселица', 'Угадайте слово', '#F2545B'], ['crossword', 'layers', 'Кроссворд дня', 'Новый каждый день', '#3E8BFF'],
    ['anagram', 'puzzle', 'Собери слово', 'Буквы перемешаны', '#F5A524'], ['facts', 'globe', 'Правда или ложь', 'Факты о мире', '#2FBF71'], ['wsearch', 'search', 'Найди слова', 'Слова в сетке букв', '#00B8D9'], ['memory', 'cards', 'Memory', 'Найдите пары', '#A77BFF'],
    ['bee', 'sparkle', 'Spelling Bee', 'Слова из 7 букв', '#E9B949'], ['typing', 'keyboard', 'Гонка печати', 'Печатайте быстрее', '#7B6CFF'], ['cats', 'layers', 'Категории', 'Слова на тему за 60 сек', '#E0558A']]]
];
async function practice() {
  if (!S.L) { V(skel(5, 118)); await loadLessons().then(L => S.L = L); }
  if (!PROG) await loadProgress().catch(() => {});
  if (S.plv == null) S.plv = PROG ? lvOf(PROG.next) : 1;
  if (S.tab !== 'practice') return;
  V(`<div class="wrap"><h1 class="h1">${t('Практика')}</h1><div class="sub" style="margin-top:4px">${t('Тренируйтесь без потери жизней')}</div></div>
    <div class="chips" style="margin-top:12px">${S.L.levels.map(l => `<button class="${S.plv === l.id ? 'on' : ''}" onclick="S.plv=${l.id};H.sel();practice()">${l.id}. ${l.name}</button>`).join('')}</div>
    ${PRACT.map(([sec, list]) => `<div class="h" style="margin-bottom:4px">${t(sec)}</div><div class="tiles">${list.filter(x => x[0] !== 'speak' || SR).map(([k, ic, n, d, c]) => `<button class="tile press" onclick="startPractice('${k}')"><div class="ibox" style="--c:${c}">${I(ic, 22)}</div><div><b>${t(n)}</b><div class="small">${t(d)}</div></div></button>`).join('')}</div>`).join('')}
    <div class="card row"><div class="ibox" style="--c:var(--gold)">${I('timer', 20)}</div><div class="grow"><b>${t('Рекорд скорости')}</b><div class="small">${t('{n} слов за 60 секунд', { n: S.user.best_speed })}</div></div></div>`);
}
function levelWords(lv) { const a = []; S.L.levels[lv - 1].chapters.forEach(c => c.words.forEach(w => a.push(w))); return a; }
function levelSentences(lv) { const a = []; S.L.lessons.filter(l => l.level === lv).forEach(l => l.exercises.forEach(e => { if (e.t === 'order') a.push({ en: e.say, ru: e.q }); })); return a; }
function needTTS() { if (!TTS) { toast(t('Озвучка недоступна на этом устройстве')); return false; } return true; }
async function startPractice(k) {
  H.tap();
  if (!S.X) { try { S.X = await loadExtra(); } catch (e) { return fail(e); } }
  S.curPractice = k;
  if (!S.X.g6) { try { const C = await loadC6(); S.X.grammar = S.X.grammar.concat(C.grammar2); S.X.stories = S.X.stories.concat(C.stories2); S.X.g6 = 1; } catch (e) {} }
  ({ cards: () => flashcards(shuffleArr(levelWords(S.plv)).slice(0, 15), t('Карточки')), pairs: pairsGame, listen: listenGame, dict: dictGame, read: readList, dialog: dialogList, verbs: verbsPage, speed: () => speedGame(), saved: savedPage, ielts: ieltsPage,
    voicelab: voiceLab, sim: simList, mywords: myWordsPage, podcast, courses: coursesList, ieltsz: ieltsZone, cheats: cheatsList, branch: branchList,
    phrasal: () => sectionPage('phrasal'), idioms: () => sectionPage('idioms'), slang: () => sectionPage('slang'), false: () => sectionPage('false'),
    wordle, wsearch: wordSearch, memory: memoryGame, bee: spellingBee, typing: typingRace, cats: categoriesGame,
    speak: speakingGame, grammar: grammarList, stories: storiesList, phrases: phrasesList, sounds: soundsList, proverbs: proverbsGame, dictionary: dictionaryPage, hangman, crossword, anagram: anagramGame, facts: factsGame })[k]();
}
function resultScreen(l, title, sub, again) {
  sfx('win'); H.ok(); if (S.curPractice) qEvent(S.curPractice);
  l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--gold);width:92px;height:92px;border-radius:28px">${I('award', 48, 1.6)}</div><h1 class="h1">${esc(title)}</h1><div class="sub" style="font-size:15px">${sub}</div>
    <button class="btn" id="ag" style="max-width:300px;margin-top:10px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:300px">${t('Готово')}</button></div>`;
  l.querySelector('#ag').onclick = () => { l.close(); again(); }; l.querySelector('#ex').onclick = () => l.close();
}

// ---------- Карточки ----------
function flashcards(words, title) {
  if (!words.length) return toast(t('Нет слов для повторения'));
  const l = openLayer(title); let q = words.slice(), known = 0, i0 = words.length;
  const draw = () => {
    if (!q.length) return resultScreen(l, t('Карточки пройдены'), t('Вы знаете {k} из {n} слов', { k: known, n: i0 }), () => flashcards(shuffleArr(words), title));
    const w = q[0];
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${Math.round((i0 - q.length) / i0 * 100)}%"></i></div><span class="small">${i0 - q.length + 1}/${i0}</span></div>
      <div class="flash" id="fc"><div class="in"><div class="face"><div class="small">${t('Нажмите, чтобы перевернуть')}</div><div class="w" style="margin:18px 0">${esc(w.en)}</div><button class="play sm" id="sp">${I('volume', 20)}</button></div><div class="face back"><div class="small">${t('Перевод')}</div><div class="w" style="margin-top:14px">${esc(w.ru)}</div><div class="sub" style="margin-top:8px">${esc(w.en)}</div></div></div></div>
      <div class="row" style="justify-content:center;margin:8px 0 16px"><button class="${isSaved(w.en) ? 'c-acc' : 'c-tx2'} row" id="bm" style="gap:6px;font-size:14px">${isSaved(w.en) ? IF('bookmark', 18) : I('bookmark', 18)} ${t('В словарь')}</button></div>
      <div class="grid2" style="margin:0"><button class="btn sec" id="no">${I('repeat', 18)} ${t('Повторить')}</button><button class="btn ok" id="yes">${I('check', 18)} ${t('Знаю')}</button></div>
      <div class="small" style="text-align:center;margin-top:12px">${t('Можно свайпать: вправо — знаю, влево — повторить')}</div>`;
    const fc = l.querySelector('#fc');
    fc.onclick = e => { if (e.target.closest('#sp')) return; fc.classList.toggle('fl'); H.sel(); };
    l.querySelector('#sp').onclick = () => speak(w.en);
    if (TTS) setTimeout(() => speak(w.en), 250);
    const yes = () => { known++; q.shift(); sfx('ok'); draw(); }, no = () => { q.push(q.shift()); H.tap(); draw(); };
    l.querySelector('#yes').onclick = yes; l.querySelector('#no').onclick = no;
    l.querySelector('#bm').onclick = async () => { const r = await U('toggle_word', { p_en: w.en, p_ru: w.ru }).catch(fail); if (r) { S.user.saved = r.saved; H.sel(); const b = l.querySelector('#bm'), on = isSaved(w.en); b.className = (on ? 'c-acc' : 'c-tx2') + ' row'; b.innerHTML = (on ? IF('bookmark', 18) : I('bookmark', 18)) + ' ' + t('В словарь'); } };
    let x0 = null, dx = 0; const card = fc.querySelector('.in');
    fc.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; dx = 0; card.style.transition = 'none'; }, { passive: true });
    fc.addEventListener('touchmove', e => { if (x0 === null) return; dx = e.touches[0].clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)${fc.classList.contains('fl') ? ' rotateY(180deg)' : ''}`; }, { passive: true });
    fc.addEventListener('touchend', () => { card.style.transition = ''; card.style.transform = ''; if (dx > 90) yes(); else if (dx < -90) no(); x0 = null; });
  };
  draw();
}

// ---------- Пары ----------
function pairsGame() {
  const pool = shuffleArr(levelWords(S.plv)), rounds = [pool.slice(0, 5), pool.slice(5, 10), pool.slice(10, 15)];
  const l = openLayer(t('Пары')); let r = 0, miss = 0; const t0 = Date.now(); let timer;
  l.onclose = () => clearInterval(timer);
  const draw = () => {
    if (r >= rounds.length) { clearInterval(timer); const sec = Math.round((Date.now() - t0) / 1000); return resultScreen(l, t('Все пары найдены'), t('Время: {s} сек · ошибок: {m}', { s: sec, m: miss }), pairsGame); }
    const ws = rounds[r], left = shuffleArr(ws), right = shuffleArr(ws); let sel = null, found = 0;
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${r / rounds.length * 100}%"></i></div><span class="badge" id="tm">0:00</span></div><div class="sub" style="margin:14px 0">${t('Раунд {r} из 3 · нажмите слово и перевод', { r: r + 1 })}</div>
      <div class="mgrid">${left.map((w, k) => `<button class="opt" data-l="${esc(w.en)}">${esc(w.en)}</button><button class="opt" data-r="${esc(right[k].en)}">${esc(right[k].ru)}</button>`).join('')}</div>`;
    $$('.opt', l).forEach(b => b.onclick = () => {
      if (b.classList.contains('dim')) return; H.sel();
      const side = b.dataset.l !== undefined ? 'l' : 'r';
      if (sel && sel.side === side) sel.b.classList.remove('sel');
      if (!sel || sel.side === side) { sel = { side, b }; b.classList.add('sel'); return; }
      const a = sel.b, key = x => x.dataset.l ?? x.dataset.r; sel = null;
      if (key(a) === key(b)) { sfx('ok'); [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('dim'); }); if (TTS) speak(key(a)); if (++found === ws.length) { r++; setTimeout(draw, 350); } }
      else { sfx('bad'); H.err(); miss++; [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('badd'); setTimeout(() => x.classList.remove('badd'), 400); }); }
    });
  };
  timer = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000), el = l.querySelector('#tm'); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500);
  draw();
}

// ---------- Универсальный тест (аудирование, чтение, IELTS, скорость) ----------
function quiz(l, items, opts, onDone) {
  let i = 0, ok = 0;
  const draw = () => {
    if (i >= items.length) return onDone(ok, items.length);
    const it = items[i]; let ans = false;
    l.body.innerHTML = `${opts.head ? opts.head() : ''}${opts.fast ? '' : `<div class="row"><div class="pbar"><i style="width:${i / items.length * 100}%"></i></div><span class="small">${i + 1}/${items.length}</span></div>`}
      ${it.say && opts.listen ? `<div class="center" style="padding:20px 0"><button class="play" id="sp">${I('volume', 30)}</button></div>` : `<div class="q" style="font-size:${it.q.length > 60 ? 18 : 22}px">${esc(it.q)}</div>`}
      ${it.opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${k + 1}</span><span>${esc(o)}</span></button>`).join('')}<div id="fbk"></div>`;
    const sp = l.querySelector('#sp'); if (sp) { sp.onclick = () => speak(it.say); setTimeout(() => speak(it.say), 250); }
    $$('.opt', l).forEach(b => b.onclick = () => {
      if (ans) return; ans = true; const k = +b.dataset.k, good = k === it.a;
      $$('.opt', l).forEach((x, j) => { if (j === it.a) x.classList.add('okk'); else if (j === k) x.classList.add('badd'); });
      if (good) { ok++; sfx('ok'); H.ok(); } else { sfx('bad'); H.err(); }
      if (opts.fast) { i++; setTimeout(draw, good ? 250 : 650); return; }
      l.querySelector('#fbk').innerHTML = `${it.explain ? `<div class="sub" style="margin:4px 0 10px">${esc(it.explain)}</div>` : ''}<button class="btn ${good ? 'ok' : 'danger'}" id="nx">${t('Дальше')}</button>`;
      l.querySelector('#nx').onclick = () => { i++; draw(); };
    });
  };
  draw();
}
function listenGame() {
  if (!needTTS()) return;
  const pool = levelWords(S.plv), items = shuffleArr(pool).slice(0, 8).map(w => { const o = shuffleArr([w.en, ...shuffleArr(pool.filter(x => x.en !== w.en)).slice(0, 3).map(x => x.en)]); return { q: w.en, say: w.en, opts: o, a: o.indexOf(w.en), explain: w.en + ' — ' + w.ru }; });
  const l = openLayer(t('Аудирование'));
  quiz(l, items, { listen: true }, (ok, n) => resultScreen(l, t('Аудирование'), t('Правильно {k} из {n}', { k: ok, n }), listenGame));
}
function dictGame() {
  if (!needTTS()) return;
  const items = shuffleArr(levelSentences(S.plv)).slice(0, 5), l = openLayer(t('Диктант')); let i = 0, ok = 0;
  const draw = () => {
    if (i >= items.length) return resultScreen(l, t('Диктант'), t('Правильно {k} из {n}', { k: ok, n: items.length }), dictGame);
    const s = items[i];
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${i / items.length * 100}%"></i></div><span class="small">${i + 1}/${items.length}</span></div>
      <div class="center" style="padding:20px 0"><button class="play" id="sp">${I('volume', 30)}</button><button class="small c-acc" id="sl">${t('Медленнее')}</button></div>
      <textarea id="ti" rows="3" placeholder="${t('Напишите предложение')}" spellcheck="false"></textarea><div id="fbk" style="margin-top:12px"><button class="btn" id="ck">${t('Проверить')}</button></div>`;
    l.querySelector('#sp').onclick = () => speak(s.en); l.querySelector('#sl').onclick = () => speak(s.en, .6); setTimeout(() => speak(s.en), 300);
    l.querySelector('#ck').onclick = () => {
      const v = norm(l.querySelector('#ti').value), a = norm(s.en), good = v === a || lev(v, a) <= Math.max(1, Math.floor(a.length / 18));
      if (good) { ok++; sfx('ok'); H.ok(); } else { sfx('bad'); H.err(); }
      l.querySelector('#fbk').innerHTML = `<div class="card" style="margin:0 0 12px;border-color:${good ? 'var(--ok)' : 'var(--bad)'}"><b class="${good ? 'c-ok' : ''}" style="${good ? '' : 'color:var(--bad)'}">${good ? t('Верно') : t('Правильно')}:</b> ${esc(s.en)}<div class="sub">${esc(s.ru)}</div></div><button class="btn" id="nx">${t('Дальше')}</button>`;
      l.querySelector('#nx').onclick = () => { i++; draw(); };
    };
  };
  draw();
}

// ---------- Чтение ----------
function readList() {
  const l = openLayer(t('Чтение'));
  l.body.innerHTML = `<div class="sub" style="margin-bottom:6px">${t('Прочитайте текст и ответьте на вопросы')}</div>` + S.X.reading.map((r, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:${LCOL[r.level]}">${I('reading', 20)}</div><div class="grow"><b>${esc(r.title)}</b><div class="small">${LVL_NAMES[r.level - 1]} · ${r.q.length} ${t('вопроса')}</div></div>${I('right', 18)}</div>`).join('');
  $$('[data-i]', l).forEach(c => c.onclick = () => readText(S.X.reading[+c.dataset.i]));
}
function readText(r) {
  const l = openLayer(r.title);
  l.body.innerHTML = `<span class="badge">${LVL_NAMES[r.level - 1]}</span><div class="sel" style="font-size:17px;line-height:1.65;font-weight:500;margin:14px 0 18px">${esc(r.text)}</div>${TTS ? `<button class="btn sec" id="rd">${I('volume', 18)} ${t('Прослушать текст')}</button>` : ''}<button class="btn mt" id="go">${t('К вопросам')}</button>`;
  const rd = l.querySelector('#rd'); if (rd) rd.onclick = () => speak(r.text, .95);
  l.onclose = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  l.querySelector('#go').onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} quiz(l, r.q, {}, (ok, n) => resultScreen(l, t('Чтение'), t('Правильно {k} из {n}', { k: ok, n }), () => readText(r))); };
}

// ---------- Диалоги ----------
function dialogList() {
  const l = openLayer(t('Диалоги'));
  l.body.innerHTML = `<div class="sub" style="margin-bottom:6px">${t('Выбирайте правильные реплики в разговоре')}</div>` + S.X.dialogues.map((d, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:${LCOL[d.level]}">${I('dialog', 20)}</div><div class="grow"><b>${esc(d.title)}</b><div class="small">${LVL_NAMES[d.level - 1]} · ${esc(d.ru)}</div></div>${I('right', 18)}</div>`).join('');
  $$('[data-i]', l).forEach(c => c.onclick = () => dialogPlay(S.X.dialogues[+c.dataset.i]));
}
function dialogPlay(d) {
  const l = openLayer(d.title); let i = 0, ok = 0;
  l.body.innerHTML = `<div class="msgs" id="dm" style="padding:0"></div><div id="dc"></div>`;
  const dm = l.querySelector('#dm'), dc = l.querySelector('#dc');
  const add = (me, en, ru) => { dm.insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : ''}"><div class="bb">${esc(en)}<div class="small" style="color:inherit;opacity:.75;margin-top:3px">${esc(ru)}</div></div></div>`); l.body.scrollTop = l.body.scrollHeight; };
  const step = () => {
    if (i >= d.steps.length) { dc.innerHTML = ''; return setTimeout(() => resultScreen(l, t('Диалог завершён'), t('Правильных ответов: {k} из {n}', { k: ok, n: d.steps.filter(s => s.choose).length }), () => dialogPlay(d)), 700); }
    const s = d.steps[i];
    if (s.npc) { add(false, s.npc, s.ru); if (TTS) speak(s.npc); i++; return setTimeout(step, 700); }
    let tried = false;
    dc.innerHTML = `<div class="small" style="margin:10px 0 8px">${t('Ваш ответ:')}</div>` + s.choose.map((c, k) => `<button class="opt" data-k="${k}" style="font-size:15px">${esc(c)}</button>`).join('');
    $$('[data-k]', dc).forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      if (k === s.a) { if (!tried) ok++; sfx('ok'); H.ok(); dc.innerHTML = ''; add(true, s.choose[k], s.ru); if (TTS) speak(s.choose[k]); i++; setTimeout(step, 600); }
      else { tried = true; sfx('bad'); H.err(); b.classList.add('badd'); b.classList.add('dim'); }
    });
    l.body.scrollTop = l.body.scrollHeight;
  };
  step();
}

// ---------- Неправильные глаголы ----------
function verbsPage() {
  const l = openLayer(t('Неправильные глаголы')); let q = '';
  const draw = () => {
    const list = S.X.verbs.filter(v => !q || (v.v1 + v.v2 + v.v3 + v.ru).toLowerCase().includes(q.toLowerCase()));
    l.querySelector('#vl').innerHTML = list.map(v => `<div class="item press" data-s="${esc(v.v1 + ', ' + v.v2.replace('/', ', ') + ', ' + v.v3)}"><div class="grow"><b>${esc(v.v1)}</b> · ${esc(v.v2)} · ${esc(v.v3)}<div class="small">${esc(v.ru)}</div></div><span class="c-acc">${I('volume', 18)}</span></div>`).join('') || `<div class="item sub">${t('Ничего не найдено')}</div>`;
    $$('[data-s]', l).forEach(x => x.onclick = () => speak(x.dataset.s, .85));
  };
  l.body.innerHTML = `<button class="btn" id="qz">${I('target', 18)} ${t('Тренировка: 10 глаголов')}</button><input id="vs" class="mt" placeholder="${t('Поиск')}"><div class="card tight" style="margin:12px 0" id="vl"></div>`;
  l.querySelector('#vs').oninput = e => { q = e.target.value; draw(); };
  l.querySelector('#qz').onclick = verbsQuiz; draw();
}
function verbsQuiz() {
  const items = shuffleArr(S.X.verbs).slice(0, 10), l = openLayer(t('Неправильные глаголы')); let i = 0, ok = 0;
  const draw = () => {
    if (i >= items.length) return resultScreen(l, t('Тренировка завершена'), t('Правильно {k} из {n}', { k: ok, n: items.length }), verbsQuiz);
    const v = items[i];
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${i * 10}%"></i></div><span class="small">${i + 1}/10</span></div><div class="q">${esc(v.v1)} <span class="sub" style="font-size:16px">— ${esc(v.ru)}</span></div>
      <label>Past Simple (V2)</label><input id="a2" autocapitalize="off" autocorrect="off" spellcheck="false"><label>Past Participle (V3)</label><input id="a3" autocapitalize="off" autocorrect="off" spellcheck="false"><div id="fbk" class="mt"><button class="btn" id="ck">${t('Проверить')}</button></div>`;
    setTimeout(() => l.querySelector('#a2')?.focus(), 300);
    l.querySelector('#ck').onclick = () => {
      const a2 = norm(l.querySelector('#a2').value), a3 = norm(l.querySelector('#a3').value);
      const g = v.v2.split('/').some(x => norm(x) === a2) && norm(v.v3) === a3;
      if (g) { ok++; sfx('ok'); H.ok(); } else { sfx('bad'); H.err(); }
      if (TTS) speak(`${v.v1}, ${v.v2.replace('/', ', ')}, ${v.v3}`, .85);
      l.querySelector('#fbk').innerHTML = `<div class="card" style="margin:0 0 12px;border-color:${g ? 'var(--ok)' : 'var(--bad)'}"><b>${esc(v.v1)} · ${esc(v.v2)} · ${esc(v.v3)}</b></div><button class="btn" id="nx">${t('Дальше')}</button>`;
      l.querySelector('#nx').onclick = () => { i++; draw(); };
    };
  };
  draw();
}

// ---------- Скорость 60 секунд ----------
function speedGame(duel) {
  const lvl = duel ? duel.lvl : S.plv, R = duel ? rng(duel.seed) : Math.random;
  const pool = []; for (let lv = 1; lv <= lvl; lv++) pool.push(...levelWords(lv));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const l = openLayer(duel ? t('Дуэль') : t('Скорость 60 сек')); let score = 0, end = 0, timer, stopped = false;
  l.onclose = () => { stopped = true; clearInterval(timer); };
  l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic" style="--c:var(--gold);width:92px;height:92px;border-radius:28px">${I('timer', 48, 1.6)}</div><h1 class="h1">${t('60 секунд')}</h1><div class="sub">${duel ? esc(duel.text) : t('Выбирайте правильный перевод как можно быстрее. Рекорд: {n}', { n: S.user.best_speed })}</div><button class="btn" id="go" style="max-width:280px;margin-top:10px">${t('Старт')}</button></div>`;
  l.querySelector('#go').onclick = () => {
    end = Date.now() + 60000;
    const head = () => `<div class="row" style="margin-bottom:10px"><span class="badge warn" id="tl">${I('timer', 13)} 60</span><span class="grow"></span><span class="badge ok">${t('Счёт')}: ${score}</span></div>`;
    const next = () => {
      if (stopped) return;
      const w = pool[Math.floor(R() * pool.length)], o = shuf([w.ru, ...shuf(pool.filter(x => x.ru !== w.ru)).slice(0, 3).map(x => x.ru)]);
      quiz(l, [{ q: w.en, opts: o, a: o.indexOf(w.ru) }], { fast: true, head }, (ok) => { score += ok; if (Date.now() < end) next(); });
    };
    timer = setInterval(async () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)), el = l.querySelector('#tl'); if (el) el.innerHTML = I('timer', 13) + ' ' + left;
      if (left <= 0 && duel) { clearInterval(timer); stopped = true; return duel.onScore(score, l); }
      if (left <= 0) { clearInterval(timer); stopped = true; try { U('tourney_submit', { p_score: score }).catch(() => {}); const r = await U('save_speed', { p_score: score }); setUser(r.user); resultScreen(l, r.record ? t('Новый рекорд!') : t('Время вышло'), t('Ваш счёт: {s} · рекорд: {b}', { s: score, b: r.best }) + (r.record ? '<br>+5 ' + t('кристаллов') : ''), speedGame); } catch (e) { fail(e); } }
    }, 250);
    next();
  };
}

// ---------- Мой словарь ----------
function savedPage() {
  const l = openLayer(t('Мой словарь'));
  const draw = () => {
    const s = S.user.saved || [];
    l.body.innerHTML = s.length ? `<button class="btn" id="fc">${I('cards', 18)} ${t('Учить карточками')} (${s.length})</button><div class="card tight" style="margin:12px 0">${s.map(w => `<div class="item"><button class="grow row" style="text-align:left" data-say="${esc(w.en)}"><span class="c-acc">${I('volume', 18)}</span><span><b>${esc(w.en)}</b><div class="small">${esc(w.ru)}</div></span></button><button class="c-tx2" data-del="${esc(w.en)}">${I('trash', 18)}</button></div>`).join('')}</div>`
      : `<div class="center" style="padding:60px 10px"><div class="bigic">${I('bookmark', 34)}</div><b>${t('Словарь пуст')}</b><div class="sub">${t('Сохраняйте слова значком закладки в карточках и списках слов глав.')}</div></div>`;
    const fc = l.querySelector('#fc'); if (fc) fc.onclick = () => flashcards(shuffleArr(s), t('Мой словарь'));
    $$('[data-say]', l).forEach(b => b.onclick = () => speak(b.dataset.say));
    $$('[data-del]', l).forEach(b => b.onclick = async () => { const w = s.find(x => x.en === b.dataset.del); const r = await U('toggle_word', { p_en: w.en, p_ru: w.ru }).catch(fail); if (r) { S.user.saved = r.saved; H.sel(); draw(); } });
  };
  draw();
}

// ---------- IELTS ----------
function ieltsPage() {
  const l = openLayer('IELTS');
  l.body.innerHTML = `<div class="sub">${t('Подготовка к экзамену IELTS: Reading здесь, Writing и Speaking проверяет учитель.')}</div>
    <div class="h" style="margin:18px 0 8px">Reading · True / False / Not Given</div>` + S.X.ielts.map((r, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:#14A39A">${I('reading', 20)}</div><div class="grow"><b>${esc(r.title)}</b><div class="small">${r.q.length} ${t('утверждений')}</div></div>${I('right', 18)}</div>`).join('') +
    `<div class="h" style="margin:18px 0 8px">Writing · Speaking</div><div class="card press row" style="margin:10px 0" id="wt"><div class="ibox" style="--c:#14A39A">${I('pen', 20)}</div><div class="grow"><b>${t('Задания учителю')}</b><div class="small">${t('Эссе и устный ответ голосом — во вкладке «Группа» → «Задания»')}</div></div>${I('right', 18)}</div>`;
  $$('[data-i]', l).forEach(c => c.onclick = () => {
    const r = S.X.ielts[+c.dataset.i], x = openLayer(r.title), TF = ['True', 'False', 'Not Given'];
    x.body.innerHTML = `<div class="sel" style="font-size:16.5px;line-height:1.65;font-weight:500;margin-bottom:16px">${esc(r.text)}</div><button class="btn" id="go">${t('К вопросам')}</button>`;
    x.querySelector('#go').onclick = () => quiz(x, r.q.map(q => ({ q: q.q, opts: TF, a: q.a })), {}, (ok, n) => resultScreen(x, 'IELTS Reading', t('Правильно {k} из {n}', { k: ok, n }) + `<br>Band ≈ ${[4, 4.5, 5, 6, 7, 8][Math.round(ok / n * 5)]}`, () => c.click()));
  });
  l.querySelector('#wt').onclick = () => { l.close(); S.gtab = 'tasks'; go('group'); };
}
