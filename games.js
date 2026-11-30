// ================= Новые разделы практики и игры =================
function allWords(maxLv) { const a = [], seen = new Set(); S.L.levels.slice(0, maxLv || 8).forEach(l => l.chapters.forEach(c => c.words.forEach(w => { if (!seen.has(w.en)) { seen.add(w.en); a.push(w); } }))); return a; }
const simpleWords = lv => allWords(lv).filter(w => /^[a-z]{3,9}$/i.test(w.en));

// ---------- Грамматика ----------
function grammarList() {
  const l = openLayer(t('Грамматика'));
  l.body.innerHTML = `<div class="sub" style="margin-bottom:6px">${t('Короткая теория с примерами и тест из 5 вопросов')}</div>` + S.X.grammar.map((g, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:${LCOL[g.level]}">${I('layers', 20)}</div><div class="grow"><b>${esc(g.title)}</b><div class="small">${LVL_NAMES[g.level - 1]}</div></div>${I('right', 18)}</div>`).join('');
  $$('[data-i]', l).forEach(c => c.onclick = () => grammarTopic(S.X.grammar[+c.dataset.i]));
}
function grammarTopic(g) {
  const l = openLayer(g.title);
  l.body.innerHTML = `<span class="badge">${LVL_NAMES[g.level - 1]}</span><div class="sel" style="white-space:pre-wrap;line-height:1.6;font-size:16px;font-weight:500;margin:14px 0">${esc(g.theory)}</div>
    <div class="h2">${t('Примеры')}</div><div class="card tight" style="margin:8px 0 16px">${g.ex.map(([en, ru]) => `<div class="item press" data-s="${esc(en)}"><span class="c-acc">${I('volume', 18)}</span><div class="grow"><b>${esc(en)}</b><div class="small">${esc(ru)}</div></div></div>`).join('')}</div>
    <button class="btn" id="go">${t('Проверить себя')}</button>`;
  $$('[data-s]', l).forEach(b => b.onclick = () => speak(b.dataset.s));
  l.querySelector('#go').onclick = () => { S.curPractice = 'grammar'; quiz(l, g.q, {}, (ok, n) => resultScreen(l, t('Грамматика'), t('Правильно {k} из {n}', { k: ok, n }), () => grammarTopic(g))); };
}

// ---------- Истории с переводом по нажатию ----------
function storiesList() {
  const l = openLayer(t('Истории'));
  l.body.innerHTML = `<div class="sub" style="margin-bottom:6px">${t('Нажмите на любое слово, чтобы увидеть перевод')}</div>` + S.X.stories.map((s, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:${LCOL[s.level]}">${I('reading', 20)}</div><div class="grow"><b>${esc(s.title)}</b><div class="small">${LVL_NAMES[s.level - 1]}</div></div>${I('right', 18)}</div>`).join('');
  $$('[data-i]', l).forEach(c => c.onclick = () => storyRead(S.X.stories[+c.dataset.i]));
}
function storyRead(st) {
  const l = openLayer(st.title), dict = {}; allWords().forEach(w => dict[w.en.toLowerCase()] = w.ru);
  Object.entries(st.gloss).forEach(([k, v]) => dict[k.toLowerCase()] = v);
  const html = st.text.split(/([A-Za-z][A-Za-z'’-]*)/).map((w, i) => i % 2 ? `<span class="tw" style="border-bottom:1px dashed var(--line);cursor:pointer">${esc(w)}</span>` : esc(w)).join('');
  l.body.innerHTML = `<span class="badge">${LVL_NAMES[st.level - 1]}</span><div style="font-size:18px;line-height:1.75;font-weight:500;margin:14px 0 18px">${html}</div>
    ${TTS ? `<button class="btn sec" id="rd">${I('volume', 18)} ${t('Прослушать')}</button>` : ''}<button class="btn mt" id="dn">${t('Прочитано')}</button><div id="pop"></div>`;
  l.onclose = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  const rd = l.querySelector('#rd'); if (rd) rd.onclick = () => speak(st.text, .92);
  l.querySelector('#dn').onclick = () => { qEvent('story'); toast(t('Отлично! История прочитана'), true); l.close(); };
  $$('.tw', l).forEach(s => s.onclick = () => {
    const raw = s.textContent, w = raw.toLowerCase().replace(/[’]/g, "'"), base = [w, w.replace(/'s$/, ''), w.replace(/(ies)$/, 'y'), w.replace(/(es|s|ed|ing|d)$/, ''), w.replace(/(ed|ing)$/, 'e')].find(x => dict[x]);
    H.sel(); speak(raw);
    const ru = base ? dict[base] : null;
    const sh = openSheet(`<div class="row"><button class="play sm" id="sp">${I('volume', 20)}</button><div class="grow"><b style="font-size:22px">${esc(raw)}</b><div class="sub">${ru ? esc(ru) : t('Перевода нет в словаре курса')}</div></div></div>${ru ? `<button class="btn sec mt" id="bm">${I('bookmark', 18)} ${t('В словарь')}</button>` : ''}`);
    sh.querySelector('#sp').onclick = () => speak(raw);
    const bm = sh.querySelector('#bm'); if (bm) bm.onclick = async () => { const r = await U('toggle_word', { p_en: base, p_ru: ru }).catch(fail); if (r) { S.user.saved = r.saved; toast(isSaved(base) ? t('Добавлено в словарь') : t('Убрано из словаря'), true); sh.close(); } };
  });
}

// ---------- Фразы на каждый день ----------
function phrasesList() {
  const l = openLayer(t('Фразы на каждый день'));
  l.body.innerHTML = S.X.phrases.map((p, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:#00B8D9">${I(p.icon, 20)}</div><div class="grow"><b>${t(p.title)}</b><div class="small">${p.items.length} ${t('фраз')}</div></div>${I('right', 18)}</div>`).join('');
  $$('[data-i]', l).forEach(c => c.onclick = () => {
    const p = S.X.phrases[+c.dataset.i], x = openLayer(t(p.title));
    x.body.innerHTML = `<div class="card tight" style="margin:0 0 14px">${p.items.map(([en, ru]) => `<div class="item press" data-s="${esc(en)}"><span class="c-acc">${I('volume', 18)}</span><div class="grow"><b>${esc(en)}</b><div class="small">${esc(ru)}</div></div></div>`).join('')}</div><button class="btn" id="qz">${I('target', 18)} ${t('Проверить себя')}</button>`;
    $$('[data-s]', x).forEach(b => b.onclick = () => { H.tap(); speak(b.dataset.s); });
    x.querySelector('#qz').onclick = () => { S.curPractice = 'phrases'; const items = shuffleArr(p.items).map(([en, ru]) => { const o = shuffleArr([en, ...shuffleArr(p.items.filter(z => z[0] !== en)).slice(0, 2).map(z => z[0])]); return { q: ru, opts: o, a: o.indexOf(en), explain: en }; }); quiz(x, items, {}, (ok, n) => resultScreen(x, t(p.title), t('Правильно {k} из {n}', { k: ok, n }), () => c.click())); };
  });
}

// ---------- Произношение: похожие звуки ----------
function soundsList() {
  if (!needTTS()) return;
  const l = openLayer(t('Произношение'));
  l.body.innerHTML = `<div class="sub" style="margin-bottom:6px">${t('Послушайте и выберите, какое слово прозвучало')}</div>` + S.X.pairs.map((p, i) => `<div class="card press row" style="margin:10px 0" data-i="${i}"><div class="ibox" style="--c:#A77BFF">${I('headphones', 20)}</div><div class="grow"><b>${esc(p.title)}</b><div class="small">${esc(p.tip)}</div></div>${I('right', 18)}</div>`).join('');
  $$('[data-i]', l).forEach(c => c.onclick = () => {
    const p = S.X.pairs[+c.dataset.i], x = openLayer(p.title); S.curPractice = 'sounds';
    const items = shuffleArr(p.pairs.flatMap(([a, b]) => [[a, b, a], [a, b, b]])).slice(0, 10).map(([a, b, said]) => ({ q: said, say: said, opts: [a, b], a: said === a ? 0 : 1, explain: `${a} / ${b}` }));
    x.body.innerHTML = `<div class="card" style="margin:0 0 12px">${esc(p.tip)}</div><button class="btn" id="go">${t('Начать')}</button>`;
    x.querySelector('#go').onclick = () => quiz(x, items, { listen: true }, (ok, n) => resultScreen(x, t('Произношение'), t('Правильно {k} из {n}', { k: ok, n }), () => c.click()));
  });
}

// ---------- Пословицы ----------
function proverbsGame() {
  S.curPractice = 'proverbs';
  const l = openLayer(t('Пословицы и цитаты')), items = shuffleArr(S.X.proverbs).slice(0, 10).map(p => { const o = shuffleArr(p.opts); return { q: p.q, opts: o, a: o.indexOf(p.a), explain: p.q.replace('___', p.a) + ' — ' + p.ru }; });
  quiz(l, items, {}, (ok, n) => resultScreen(l, t('Пословицы и цитаты'), t('Правильно {k} из {n}', { k: ok, n }), proverbsGame));
}

// ---------- Словарь-поиск ----------
function dictionaryPage() {
  const l = openLayer(t('Словарь курса')), index = [];
  S.L.levels.forEach(lv => lv.chapters.forEach((c, ci) => c.words.forEach(w => index.push({ ...w, lv: lv.id, lvName: lv.name, ch: ci + 1, chTitle: c.title }))));
  l.body.innerHTML = `<input id="ds" placeholder="${t('Слово по-английски или по-русски')}" autocapitalize="off"><div class="small" style="margin:8px 2px" id="dc"></div><div class="card tight" style="margin:0" id="dl"></div>`;
  const draw = q => {
    q = q.trim().toLowerCase(); const res = q ? index.filter(w => w.en.toLowerCase().includes(q) || w.ru.toLowerCase().includes(q)).slice(0, 60) : [];
    l.querySelector('#dc').textContent = q ? t('Найдено: {n}', { n: res.length }) : t('Всего слов в курсе: {n}', { n: index.length });
    l.querySelector('#dl').innerHTML = res.map(w => `<div class="item"><button class="c-acc" data-s="${esc(w.en)}">${I('volume', 18)}</button><div class="grow"><b>${esc(w.en)}</b> — ${esc(w.ru)}<div class="small">${w.lvName} · ${t('Глава')} ${w.ch}: ${esc(w.chTitle)}</div></div><button class="${isSaved(w.en) ? 'c-acc' : 'c-tx2'}" data-bm="${esc(w.en)}" data-ru="${esc(w.ru)}">${isSaved(w.en) ? IF('bookmark', 18) : I('bookmark', 18)}</button></div>`).join('');
    $$('[data-s]', l).forEach(b => b.onclick = () => speak(b.dataset.s));
    $$('[data-bm]', l).forEach(b => b.onclick = async () => { const r = await U('toggle_word', { p_en: b.dataset.bm, p_ru: b.dataset.ru }).catch(fail); if (r) { S.user.saved = r.saved; H.sel(); draw(l.querySelector('#ds').value); } });
  };
  l.querySelector('#ds').oninput = e => draw(e.target.value); draw(''); setTimeout(() => l.querySelector('#ds')?.focus(), 300);
}

// ---------- Говорение ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function speakingGame() {
  if (!SR) return toast(t('Распознавание речи недоступно на этом устройстве'));
  S.curPractice = 'speak';
  const items = shuffleArr(levelSentences(S.plv)).slice(0, 5), l = openLayer(t('Говорение')); let i = 0, ok = 0, rec = null;
  l.onclose = () => { try { rec && rec.abort(); } catch (e) {} };
  const draw = () => {
    if (i >= items.length) return resultScreen(l, t('Говорение'), t('Правильно {k} из {n}', { k: ok, n: items.length }), speakingGame);
    const s = items[i];
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${i / items.length * 100}%"></i></div><span class="small">${i + 1}/${items.length}</span></div><div class="small" style="margin-top:14px">${t('Прочитайте вслух')}</div><div class="q">${esc(s.en)}</div><div class="sub">${esc(s.ru)}</div>
      <div class="center" style="padding:24px 0"><button class="play" id="mic" style="width:84px;height:84px;border-radius:50%">${I('mic', 36)}</button><div class="small" id="st">${t('Нажмите и говорите')}</div>${TTS ? `<button class="small c-acc" id="hear">${I('volume', 14)} ${t('Послушать образец')}</button>` : ''}</div><div id="fbk"></div>`;
    const hr = l.querySelector('#hear'); if (hr) hr.onclick = () => speak(s.en, .85);
    l.querySelector('#mic').onclick = () => {
      try { rec = new SR(); } catch (e) { return toast(t('Распознавание речи недоступно на этом устройстве')); }
      rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 3;
      l.querySelector('#st').textContent = t('Слушаю…'); H.tap();
      rec.onresult = ev => {
        const alts = [...ev.results[0]].map(a => norm(a.transcript)), target = norm(s.en).split(' ');
        const score = Math.max(...alts.map(a => { const got = a.split(' '); return target.filter(w => got.includes(w)).length / target.length; }));
        const good = score >= .8; if (good) { ok++; sfx('ok'); H.ok(); } else { sfx('bad'); H.err(); }
        l.querySelector('#fbk').innerHTML = `<div class="card" style="margin:0 0 12px;border-color:${good ? 'var(--ok)' : 'var(--bad)'}"><b>${good ? t('Отлично сказано!') : t('Попробуйте ещё раз')}</b> · ${Math.round(score * 100)}%<div class="small">${t('Услышано')}: «${esc(alts[0] || '')}»</div></div><button class="btn" id="nx">${good ? t('Дальше') : t('Пропустить')}</button>`;
        l.querySelector('#nx').onclick = () => { i++; draw(); };
      };
      rec.onerror = () => { const st = l.querySelector('#st'); if (st) st.textContent = t('Не получилось распознать. Нажмите ещё раз.'); };
      rec.onend = () => { const st = l.querySelector('#st'); if (st && st.textContent === t('Слушаю…')) st.textContent = t('Нажмите и говорите'); };
      try { rec.start(); } catch (e) { toast(t('Нет доступа к микрофону')); }
    };
  };
  draw();
}

// ---------- Виселица ----------
function hangman() {
  S.curPractice = 'hangman';
  const pool = simpleWords(Math.max(S.plv, 2)), w = pool[Math.floor(Math.random() * pool.length)], word = w.en.toLowerCase();
  const l = openLayer(t('Виселица')); const got = new Set(); let miss = 0; const MAX = 7;
  const parts = ['<line x1="20" y1="190" x2="120" y2="190"/>', '<line x1="50" y1="190" x2="50" y2="20"/><line x1="50" y1="20" x2="130" y2="20"/><line x1="130" y1="20" x2="130" y2="45"/>', '<circle cx="130" cy="62" r="17"/>', '<line x1="130" y1="79" x2="130" y2="128"/>', '<line x1="130" y1="92" x2="108" y2="112"/>', '<line x1="130" y1="92" x2="152" y2="112"/>', '<line x1="130" y1="128" x2="112" y2="160"/><line x1="130" y1="128" x2="148" y2="160"/>'];
  const draw = () => {
    const shown = [...word].map(ch => got.has(ch) ? ch : '_').join(' '), win = [...word].every(ch => got.has(ch)), lose = miss >= MAX;
    l.body.innerHTML = `<div class="row"><span class="badge">${t('Подсказка')}: ${esc(w.ru)}</span><span class="grow"></span><span class="badge ${miss > 4 ? 'bad' : ''}">${MAX - miss} ${t('попыток')}</span></div>
      <svg viewBox="0 0 180 200" style="width:160px;display:block;margin:14px auto;stroke:var(--tx);stroke-width:4;stroke-linecap:round;fill:none">${parts.slice(0, miss).join('')}</svg>
      <div style="text-align:center;font-size:30px;font-weight:800;letter-spacing:4px;margin:6px 0 18px">${lose ? esc(word) : shown}</div>
      ${win || lose ? `<div class="center" style="padding:0"><b style="font-size:20px;color:${win ? 'var(--ok)' : 'var(--bad)'}">${win ? t('Вы угадали!') : t('Не угадали')}</b><button class="btn" id="ag" style="max-width:260px">${t('Ещё слово')}</button></div>`
        : `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${'abcdefghijklmnopqrstuvwxyz'.split('').map(ch => `<button class="chip" data-c="${ch}" style="padding:10px 0;font-size:16px;${got.has(ch) ? 'opacity:.25;pointer-events:none' : ''}">${ch.toUpperCase()}</button>`).join('')}</div>`}`;
    $$('[data-c]', l).forEach(b => b.onclick = () => { const ch = b.dataset.c; got.add(ch); if (word.includes(ch)) { sfx('ok'); H.sel(); } else { miss++; sfx('bad'); H.err(); } draw(); });
    const ag = l.querySelector('#ag'); if (ag) { if (win) { confetti(); qEvent('hangman'); speak(word); } ag.onclick = () => { l.close(); hangman(); }; }
  };
  draw();
}

// ---------- Кроссворд дня ----------
function buildCrossword(words) {
  const placed = [], grid = new Map(), key = (r, c) => r + ',' + c;
  const can = (w, r, c, dr, dc) => {
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = r + dr * i, cc = c + dc * i, cell = grid.get(key(rr, cc));
      if (cell) { if (cell !== w[i]) return -1; cross++; }
      else if (grid.get(key(rr + dc, cc + dr)) || grid.get(key(rr - dc, cc - dr))) return -1;
    }
    if (grid.get(key(r - dr, c - dc)) || grid.get(key(r + dr * w.length, c + dc * w.length))) return -1;
    return cross;
  };
  const put = (w, r, c, dr, dc, clue) => { for (let i = 0; i < w.length; i++) grid.set(key(r + dr * i, c + dc * i), w[i]); placed.push({ w, r, c, dr, dc, clue }); };
  for (const { en, ru } of words) {
    const w = en.toLowerCase();
    if (!placed.length) { put(w, 0, 0, 0, 1, ru); continue; }
    let best = null;
    for (const [k, ch] of grid) { const [r0, c0] = k.split(',').map(Number);
      for (let i = 0; i < w.length; i++) if (w[i] === ch) for (const [dr, dc] of [[1, 0], [0, 1]]) { const r = r0 - dr * i, c = c0 - dc * i, s = can(w, r, c, dr, dc); if (s > 0 && (!best || s > best.s)) best = { r, c, dr, dc, s }; } }
    if (best) put(w, best.r, best.c, best.dr, best.dc, ru);
    if (placed.length >= 7) break;
  }
  const rs = [...grid.keys()].map(k => +k.split(',')[0]), cs = [...grid.keys()].map(k => +k.split(',')[1]);
  const r0 = Math.min(...rs), c0 = Math.min(...cs);
  placed.forEach(p => { p.r -= r0; p.c -= c0; });
  return { placed, rows: Math.max(...rs) - r0 + 1, cols: Math.max(...cs) - c0 + 1 };
}
function crossword() {
  S.curPractice = 'crossword';
  const day = Math.floor((Date.now() + 5 * 3600e3) / 864e5), r = rng(day * 31 + S.plv);
  const cw = buildCrossword(seededShuffle(simpleWords(Math.max(S.plv, 2)).filter(w => w.en.length >= 4 && w.en.length <= 8), r).slice(0, 40));
  const l = openLayer(t('Кроссворд дня')), solved = new Set(); let sel = 0;
  const draw = () => {
    const cells = {}; cw.placed.forEach((p, i) => { for (let k = 0; k < p.w.length; k++) { const key = (p.r + p.dr * k) + ',' + (p.c + p.dc * k); cells[key] = cells[key] || { ch: p.w[k], words: [] }; cells[key].words.push(i); if (k === 0) cells[key].n = i + 1; } });
    const size = Math.min(34, Math.floor((Math.min(window.innerWidth, 560) - 44 - 2 * (cw.cols - 1)) / cw.cols));
    let g = `<div style="display:grid;grid-template-columns:repeat(${cw.cols},${size}px);gap:2px;justify-content:center;margin:6px 0 16px">`;
    for (let rr = 0; rr < cw.rows; rr++) for (let cc = 0; cc < cw.cols; cc++) { const c = cells[rr + ',' + cc];
      g += c ? `<div style="height:${size}px;border-radius:6px;position:relative;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${size * .5}px;background:${c.words.includes(sel) ? 'color-mix(in srgb,var(--acc) 30%,var(--surface2))' : 'var(--surface2)'};border:1px solid var(--line)">${c.n ? `<span style="position:absolute;top:1px;left:3px;font-size:9px;color:var(--tx3)">${c.n}</span>` : ''}${c.words.some(i => solved.has(i)) ? c.ch.toUpperCase() : ''}</div>` : `<div></div>`; }
    g += '</div>';
    const done = solved.size === cw.placed.length;
    l.body.innerHTML = g + (done ? `<div class="center" style="padding:0"><b style="font-size:20px;color:var(--ok)">${t('Кроссворд решён!')}</b><button class="btn" id="ex" style="max-width:260px">${t('Готово')}</button></div>`
      : `<div class="card" style="margin:0 0 10px"><div class="small">${sel + 1}. ${cw.placed[sel].dr ? t('по вертикали') : t('по горизонтали')} · ${cw.placed[sel].w.length} ${t('букв')}</div><b style="font-size:17px">${esc(cw.placed[sel].clue)}</b><div class="row mt"><input id="ca" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${t('Ответ по-английски')}"><button class="btn sm" id="ck">${I('check', 18)}</button></div></div>
        <div class="card tight" style="margin:0">${cw.placed.map((p, i) => `<div class="item press ${i === sel ? 'on' : ''}" data-w="${i}"><b style="width:22px">${i + 1}</b><div class="grow">${esc(p.clue)}</div>${solved.has(i) ? `<span class="c-ok">${I('check', 18)}</span>` : `<span class="small">${p.w.length}</span>`}</div>`).join('')}</div>`);
    $$('[data-w]', l).forEach(b => b.onclick = () => { sel = +b.dataset.w; H.sel(); draw(); });
    const ck = l.querySelector('#ck'), ca = l.querySelector('#ca');
    if (ck) { const go = () => { if (norm(ca.value) === cw.placed[sel].w) { solved.add(sel); sfx('ok'); H.ok(); speak(cw.placed[sel].w); const nx = cw.placed.findIndex((_, i) => !solved.has(i)); if (nx >= 0) sel = nx; else { confetti(); qEvent('crossword'); } draw(); } else { sfx('bad'); H.err(); ca.classList.remove('shake'); void ca.offsetWidth; ca.classList.add('shake'); } }; ck.onclick = go; ca.onkeydown = e => { if (e.key === 'Enter') go(); }; }
    const ex = l.querySelector('#ex'); if (ex) ex.onclick = () => l.close();
  };
  draw();
}

// ---------- Собери слово ----------
function anagramGame() {
  S.curPractice = 'anagram';
  const pool = simpleWords(Math.max(S.plv, 2)).filter(w => w.en.length >= 4 && w.en.length <= 8);
  const l = openLayer(t('Собери слово')); let score = 0, timer, end, stopped = false;
  l.onclose = () => { stopped = true; clearInterval(timer); };
  l.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic" style="--c:#F5A524;width:92px;height:92px;border-radius:28px">${I('puzzle', 48, 1.6)}</div><h1 class="h1">${t('Собери слово')}</h1><div class="sub">${t('Собирайте слова из перемешанных букв. 90 секунд.')}</div><button class="btn" id="go" style="max-width:280px;margin-top:10px">${t('Старт')}</button></div>`;
  const next = () => {
    if (stopped) return;
    const w = pool[Math.floor(Math.random() * pool.length)], word = w.en.toLowerCase(); let letters = shuffleArr([...word]); while (letters.join('') === word) letters = shuffleArr([...word]);
    const picked = [];
    const draw = () => {
      l.body.innerHTML = `<div class="row"><span class="badge warn">${I('timer', 13)} <span id="tl">${Math.max(0, Math.ceil((end - Date.now()) / 1000))}</span></span><span class="grow"></span><span class="badge ok">${t('Счёт')}: ${score}</span></div>
        <div class="sub" style="text-align:center;margin:20px 0 6px">${esc(w.ru)}</div><div class="ans" style="justify-content:center;min-height:60px">${picked.map(i => `<span class="chip">${letters[i].toUpperCase()}</span>`).join('')}</div>
        <div class="bank">${letters.map((ch, i) => `<button class="chip" data-i="${i}" style="min-width:44px;${picked.includes(i) ? 'opacity:.2;pointer-events:none' : ''}">${ch.toUpperCase()}</button>`).join('')}</div>
        <div class="grid2" style="margin:16px 0 0"><button class="btn sec" id="cl">${t('Стереть')}</button><button class="btn sec" id="sk">${t('Пропустить')}</button></div>`;
      $$('[data-i]', l).forEach(b => b.onclick = () => { picked.push(+b.dataset.i); H.sel(); if (picked.length === word.length) { if (picked.map(i => letters[i]).join('') === word) { score++; sfx('ok'); H.ok(); speak(word); setTimeout(next, 300); return; } sfx('bad'); H.err(); picked.length = 0; } draw(); });
      l.querySelector('#cl').onclick = () => { picked.length = 0; draw(); }; l.querySelector('#sk').onclick = next;
    };
    draw();
  };
  l.querySelector('#go').onclick = () => {
    end = Date.now() + 90000; next();
    timer = setInterval(() => { const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)), el = l.querySelector('#tl'); if (el) el.textContent = left; if (left <= 0) { clearInterval(timer); stopped = true; resultScreen(l, t('Время вышло'), t('Собрано слов: {n}', { n: score }), anagramGame); } }, 300);
  };
}

// ---------- Правда или ложь ----------
function factsGame() {
  S.curPractice = 'facts';
  const l = openLayer(t('Правда или ложь')), items = shuffleArr(S.X.facts).slice(0, 10).map(f => ({ q: f.q, opts: ['True', 'False'], a: f.a ? 0 : 1, explain: f.ru }));
  quiz(l, items, {}, (ok, n) => resultScreen(l, t('Правда или ложь'), t('Правильно {k} из {n}', { k: ok, n }), factsGame));
}
