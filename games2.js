// ================= Новые игры: Wordle, Найди слова, Memory, Spelling Bee, Гонка печати, Категории =================
let _wl = null; const wordsList = () => _wl || (_wl = loadWords());

// ---------- Wordle ----------
async function wordle() {
  S.curPractice = 'game';
  const W = await wordsList().catch(() => null); if (!W) return toast(t('Нет связи с сервером. Проверьте интернет.'));
  const valid = new Set(W.valid.filter(w => w.length === 5).concat(W.wordle)), day = todayNum(), ans = W.wordle[(day * 7919 + 13) % W.wordle.length];
  const key = 'wordle_' + day, st = JSON.parse(localStorage.getItem(key) || '{"g":[]}'); let cur = '';
  const l = openLayer('Wordle');
  const score = g => { const r = Array(5).fill('b'), a = ans.split(''), used = Array(5).fill(false); for (let i = 0; i < 5; i++) if (g[i] === a[i]) { r[i] = 'g'; used[i] = true; }
    for (let i = 0; i < 5; i++) if (r[i] !== 'g') { const j = a.findIndex((c, k) => c === g[i] && !used[k]); if (j >= 0) { r[i] = 'y'; used[j] = true; } } return r; };
  const over = () => st.g.includes(ans) || st.g.length >= 6;
  const draw = async () => {
    const letters = {}; st.g.forEach(g => score(g).forEach((c, i) => { const p = letters[g[i]]; if (c === 'g' || (c === 'y' && p !== 'g') || !p) letters[g[i]] = c; }));
    let grid = ''; for (let r = 0; r < 6; r++) { const g = st.g[r] || (r === st.g.length ? cur.padEnd(5) : '     '), sc = st.g[r] ? score(st.g[r]) : null;
      grid += `<div class="wrow">${[0, 1, 2, 3, 4].map(i => `<div class="wcell ${sc ? 'w' + sc[i] : g[i].trim() ? 'wf' : ''}">${esc(g[i].trim())}</div>`).join('')}</div>`; }
    const kb = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row, k) => `<div class="kbrow">${k === 2 ? `<button class="kb wide" data-k="enter">${I('check', 16)}</button>` : ''}${row.split('').map(c => `<button class="kb ${letters[c] ? 'w' + letters[c] : ''}" data-k="${c}">${c}</button>`).join('')}${k === 2 ? `<button class="kb wide" data-k="del">⌫</button>` : ''}</div>`).join('');
    const won = st.g.includes(ans);
    l.body.innerHTML = `<div class="small" style="text-align:center">${t('Угадайте слово из 5 букв за 6 попыток. Зелёный — буква на месте, жёлтый — есть в слове.')}</div><div class="wgrid">${grid}</div>
      ${over() ? `<div class="card center" style="margin-top:10px"><b>${won ? t('Угадано за {n}!', { n: st.g.length }) : t('Слово дня: {w}', { w: ans.toUpperCase() })}</b><button class="btn sm sec" id="sp">${I('volume', 14)} ${ans}</button><div id="wo" class="small"></div><div class="small">${t('Новое слово — завтра')}</div></div>` : `<div class="kbd">${kb}</div>`}`;
    $$('[data-k]', l.body).forEach(b => b.onclick = () => press(b.dataset.k));
    const sp = l.querySelector('#sp'); if (sp) sp.onclick = () => speak(ans);
    if (over()) {
      if (!st.sent) { st.sent = 1; localStorage.setItem(key, JSON.stringify(st)); try { const r = await U('wordle_submit', { p_tries: st.g.length, p_won: won }); setUser(r.user); if (won && r.first) toast(t('+5 кристаллов'), true); } catch (e) {} qEvent('game'); }
      try { const r = await U('wordle_today'); const wo = l.querySelector('#wo'); if (wo && r.others.length) wo.innerHTML = `<div style="margin:8px 0">${t('Друзья и группа сегодня')}:</div>` + r.others.map(o => `${esc(o.first_name)}: ${o.won ? o.tries + '/6' : '✗'}`).join(' · '); } catch (e) {}
    }
  };
  const press = k => {
    if (over()) return; H.tap();
    if (k === 'del') cur = cur.slice(0, -1);
    else if (k === 'enter') {
      if (cur.length < 5) return toast(t('Нужно 5 букв'));
      if (!valid.has(cur)) { H.err(); return toast(t('Такого слова нет в словаре')); }
      st.g.push(cur); cur = ''; localStorage.setItem(key, JSON.stringify(st)); if (st.g.includes(ans)) { sfx('win'); confetti(); } else sfx(st.g.length >= 6 ? 'bad' : 'tick');
    } else if (cur.length < 5) cur += k;
    draw();
  };
  const kd = e => { if (!l.isConnected) return document.removeEventListener('keydown', kd); if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase()); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('enter'); };
  document.addEventListener('keydown', kd); l.onclose = () => document.removeEventListener('keydown', kd);
  draw();
}

// ---------- Найди слова ----------
function wordSearch() {
  S.curPractice = 'game';
  const N = 8, pool = shuffleArr(simpleWords(Math.max(S.plv, 2)).filter(w => /^[a-z]{3,7}$/i.test(w.en)));
  const grid = Array.from({ length: N }, () => Array(N).fill('')), placed = [];
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  for (const w of pool) {
    if (placed.length >= 6) break; const s = w.en.toLowerCase(); let ok = false;
    for (let tr = 0; tr < 60 && !ok; tr++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)], r0 = Math.floor(Math.random() * N), c0 = Math.floor(Math.random() * N);
      const cells = [...s].map((ch, i) => [r0 + dr * i, c0 + dc * i]);
      if (cells.every(([r, c], i) => r >= 0 && c >= 0 && r < N && c < N && (!grid[r][c] || grid[r][c] === s[i]))) { cells.forEach(([r, c], i) => grid[r][c] = s[i]); placed.push({ w, s, cells, found: false }); ok = true; }
    }
  }
  const abc = 'abcdefghijklmnoprstuwy'; grid.forEach(row => row.forEach((x, c) => { if (!x) row[c] = abc[Math.floor(Math.random() * abc.length)]; }));
  const l = openLayer(t('Найди слова')); let sel = [], t0 = Date.now();
  const draw = () => {
    const foundCells = new Set(placed.filter(p => p.found).flatMap(p => p.cells.map(c => c.join(','))));
    l.body.innerHTML = `<div class="small" style="text-align:center">${t('Нажмите на первую и последнюю букву слова')}</div><div class="wsgrid" style="grid-template-columns:repeat(${N},1fr)">${grid.map((row, r) => row.map((ch, c) => `<button class="wsc ${foundCells.has(r + ',' + c) ? 'f' : ''} ${sel.some(s => s[0] === r && s[1] === c) ? 's' : ''}" data-r="${r}" data-c="${c}">${ch}</button>`).join('')).join('')}</div>
      <div class="card tight">${placed.map(p => `<div class="item"><span class="${p.found ? 'c-ok' : 'c-tx3'}">${I(p.found ? 'checkc' : 'search', 18)}</span><b class="grow">${p.found ? esc(p.w.en) : '•'.repeat(p.s.length)}</b><span class="small">${esc(p.w.ru)}</span></div>`).join('')}</div>`;
    $$('[data-r]', l.body).forEach(b => b.onclick = () => tap(+b.dataset.r, +b.dataset.c));
  };
  const tap = (r, c) => {
    H.sel(); sel.push([r, c]);
    if (sel.length === 2) {
      const [a, b] = sel; sel = [];
      const hit = placed.find(p => !p.found && ((p.cells[0].join() === a.join() && p.cells[p.cells.length - 1].join() === b.join()) || (p.cells[0].join() === b.join() && p.cells[p.cells.length - 1].join() === a.join())));
      if (hit) { hit.found = true; sfx('ok'); speak(hit.w.en); } else { sfx('bad'); H.err(); }
      if (placed.every(p => p.found)) return resultScreen(l, t('Все слова найдены!'), t('Время: {s} сек', { s: Math.round((Date.now() - t0) / 1000) }), wordSearch);
    }
    draw();
  };
  draw();
}

// ---------- Memory ----------
function memoryGame() {
  S.curPractice = 'game';
  const words = shuffleArr(levelWords(S.plv)).slice(0, 6), cards = shuffleArr(words.flatMap((w, i) => [{ i, s: w.en, en: 1 }, { i, s: w.ru }]));
  const l = openLayer('Memory'); let open = [], done = new Set(), moves = 0, lock = false;
  const draw = () => {
    l.body.innerHTML = `<div class="row"><span class="small grow">${t('Найдите пары: слово и перевод')}</span><b class="small">${t('Ходов')}: ${moves}</b></div><div class="memgrid">${cards.map((c, k) => `<button class="memc ${done.has(c.i) ? 'ok' : open.includes(k) ? 'op' : ''}" data-k="${k}"><span>${done.has(c.i) || open.includes(k) ? esc(c.s) : ''}</span></button>`).join('')}</div>`;
    $$('[data-k]', l.body).forEach(b => b.onclick = () => flip(+b.dataset.k));
  };
  const flip = k => {
    if (lock || open.includes(k) || done.has(cards[k].i)) return; H.tap(); open.push(k); if (cards[k].en) speak(cards[k].s); draw();
    if (open.length === 2) { moves++; const [a, b] = open; lock = true;
      setTimeout(() => { if (cards[a].i === cards[b].i) { done.add(cards[a].i); sfx('ok'); } else sfx('bad'); open = []; lock = false; draw();
        if (done.size === words.length) resultScreen(l, t('Все пары найдены'), t('Ходов: {n}', { n: moves }), memoryGame); }, 700); }
  };
  draw();
}

// ---------- Spelling Bee ----------
async function spellingBee() {
  S.curPractice = 'game';
  const W = await wordsList().catch(() => null); if (!W) return toast(t('Нет связи с сервером. Проверьте интернет.'));
  const day = todayNum(), r = rng(day * 31 + 7);
  const pangrams = W.valid.filter(w => w.length >= 7 && new Set(w).size === 7 && !/s/.test(w));
  let letters, center, answers;
  for (let k = 0; k < 40; k++) {
    const p = pangrams[Math.floor(r() * pangrams.length)]; letters = [...new Set(p)]; center = letters[Math.floor(r() * 7)];
    const set = new Set(letters); answers = W.valid.filter(w => w.length >= 4 && w.includes(center) && [...w].every(c => set.has(c)));
    if (answers.length >= 12 && answers.length <= 60) break;
  }
  const key = 'bee_' + day, found = JSON.parse(localStorage.getItem(key) || '[]'); let cur = '', outer = letters.filter(c => c !== center);
  const pts = w => w.length === 4 ? 1 : w.length + (new Set(w).size === 7 ? 7 : 0), total = () => found.reduce((a, w) => a + pts(w), 0), max = answers.reduce((a, w) => a + pts(w), 0);
  const l = openLayer('Spelling Bee');
  const draw = () => {
    const hex = (c, k, ctr) => `<button class="hex ${ctr ? 'ctr' : ''}" data-c="${c}" style="--k:${k}">${c}</button>`;
    l.body.innerHTML = `<div class="small" style="text-align:center">${t('Составьте слова из 4+ букв. Центральная буква обязательна. Слово со всеми 7 буквами — бонус!')}</div>
      <div class="row" style="margin-top:8px"><b class="grow">${t('Очки')}: ${total()} / ${max}</b><span class="small">${found.length} ${t('слов')}</span></div><div class="bar" style="margin:6px 0 10px"><i style="width:${total() / max * 100}%;background:var(--gold)"></i></div>
      <div class="beein">${esc(cur.toUpperCase()) || '&nbsp;'}</div><div class="hive">${hex(center, 0, 1)}${outer.map((c, k) => hex(c, k + 1)).join('')}</div>
      <div class="row" style="gap:8px;justify-content:center"><button class="btn sm sec" id="del">⌫</button><button class="btn sm sec" id="mix">${I('refresh', 15)}</button><button class="btn sm" id="ok">${t('Ввод')}</button></div>
      <div class="card small" style="margin-top:12px;line-height:1.8">${found.length ? found.slice().sort().map(esc).join(' · ') : t('Найденные слова появятся здесь')}</div>`;
    $$('[data-c]', l.body).forEach(b => b.onclick = () => { H.tap(); cur += b.dataset.c; draw(); });
    l.querySelector('#del').onclick = () => { cur = cur.slice(0, -1); draw(); };
    l.querySelector('#mix').onclick = () => { outer = shuffleArr(outer); draw(); };
    l.querySelector('#ok').onclick = enter;
  };
  const enter = () => {
    const w = cur; cur = '';
    if (w.length < 4) toast(t('Слишком короткое слово'));
    else if (!w.includes(center)) toast(t('Нужна центральная буква'));
    else if (found.includes(w)) toast(t('Уже найдено'));
    else if (!answers.includes(w)) { H.err(); toast(t('Такого слова нет в словаре')); }
    else { found.push(w); localStorage.setItem(key, JSON.stringify(found)); sfx(new Set(w).size === 7 ? 'win' : 'ok'); H.ok(); speak(w); if (found.length === 5) qEvent('game'); }
    draw();
  };
  draw();
}

// ---------- Гонка печати ----------
function typingRace() {
  S.curPractice = 'game';
  const items = shuffleArr(levelSentences(Math.min(S.plv, 6))).slice(0, 5), l = openLayer(t('Гонка печати')); let i = 0, t0 = 0, chars = 0, errs = 0;
  const draw = () => {
    if (i >= items.length) { const sec = (Date.now() - t0) / 1000, wpm = Math.round(chars / 5 / (sec / 60)); const best = +(localStorage.getItem('wpm') || 0); if (wpm > best) localStorage.setItem('wpm', wpm);
      return resultScreen(l, t('{n} слов в минуту', { n: wpm }), t('Ошибок: {e} · рекорд: {b}', { e: errs, b: Math.max(best, wpm) }), typingRace); }
    const s = items[i].en;
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${i / items.length * 100}%"></i></div><span class="small">${i + 1}/${items.length}</span></div><div class="small" style="margin-top:14px">${t('Напечатайте как можно быстрее')}</div><div class="q" id="tg" style="font-family:ui-monospace,monospace;font-size:19px">${esc(s)}</div><input id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
    const ti = l.querySelector('#ti'), tg = l.querySelector('#tg'); setTimeout(() => ti.focus(), 200);
    ti.oninput = () => { if (!t0) t0 = Date.now(); const v = ti.value; let k = 0; while (k < v.length && v[k] === s[k]) k++;
      tg.innerHTML = `<span class="c-ok">${esc(s.slice(0, k))}</span>${k < v.length ? `<span class="c-bad" style="text-decoration:underline">${esc(s.slice(k, v.length) || ' ')}</span>` : ''}${esc(s.slice(Math.max(k, v.length)))}`;
      if (v.length > k && !ti._e) { errs++; ti._e = 1; H.err(); } if (v.length === k) ti._e = 0;
      if (v === s) { chars += s.length; sfx('ok'); i++; draw(); } };
  };
  draw();
}

// ---------- Категории ----------
function categoriesGame() {
  S.curPractice = 'game';
  const chs = []; S.L.levels.slice(0, Math.max(3, S.plv)).forEach(lv => lv.chapters.forEach(c => { if (c.words.length >= 6) chs.push(c); }));
  const ch = chs[Math.floor(Math.random() * chs.length)], ok = new Map(ch.words.map(w => [w.en.toLowerCase(), w])), got = new Set();
  const l = openLayer(t('Категории')); let left = 60, iv;
  l.onclose = () => clearInterval(iv);
  l.body.innerHTML = `<div class="card accent"><div class="small" style="color:inherit;opacity:.8">${t('Тема')}</div><div class="h2" style="margin:2px 0 0;color:inherit">${esc(ch.title)}</div><div class="small" style="color:inherit;opacity:.85">${t('Напишите по-английски как можно больше слов из этой темы за 60 секунд')}</div></div>
    <div class="row"><span class="badge warn">${I('timer', 13)} <span id="tm">60</span></span><span class="grow"></span><b>${t('Найдено')}: <span id="n">0</span>/${ok.size}</b></div><input id="ci" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-top:10px" enterkeyhint="done" placeholder="${t('слово и Enter')}"><div id="gl" class="card small" style="line-height:1.9">${t('Подсказка')}: ${esc(ch.words[0].ru)}…</div>`;
  const ci = l.querySelector('#ci'); setTimeout(() => ci.focus(), 300);
  const fin = () => { clearInterval(iv); resultScreen(l, t('Время вышло'), t('Вы вспомнили {k} из {n} слов', { k: got.size, n: ok.size }) + `<div class="small" style="margin-top:8px">${ch.words.map(w => (got.has(w.en.toLowerCase()) ? '✓ ' : '') + esc(w.en)).join(' · ')}</div>`, categoriesGame); };
  ci.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const v = norm(ci.value); ci.value = '';
    const w = ok.get(v); if (w && !got.has(v)) { got.add(v); sfx('ok'); H.ok(); l.querySelector('#n').textContent = got.size; l.querySelector('#gl').innerHTML = [...got].map(x => `<b>${esc(x)}</b> — ${esc(ok.get(x).ru)}`).join('<br>'); if (got.size === ok.size) fin(); } else { sfx('bad'); H.err(); } };
  iv = setInterval(() => { left--; const tm = l.querySelector('#tm'); if (tm) tm.textContent = left; if (left <= 0) fin(); }, 1000);
}
