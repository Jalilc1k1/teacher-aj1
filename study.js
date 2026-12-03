// ================= Учёба v6: повторение слов, свои слова, подкаст, словарь, экзамены, курсы, IELTS, разделы, симулятор =================
const trW = w => (LANG === 'uz' && w[2]) ? w[2] : w[1];
async function C6() { if (!S.C6) { S.C6 = await loadC6(); } return S.C6; }

// ---------- новые упражнения в уроках ----------
const SWAPS = { is: 'are', are: 'is', am: 'is', a: 'an', an: 'a', do: 'does', does: 'do', has: 'have', have: 'has', was: 'were', were: 'was', he: 'him', she: 'her', his: 'he', this: 'these', these: 'this', go: 'goes', goes: 'go', my: 'me', me: 'my', they: 'them', we: 'us' };
function makeFix(e, r) {
  const words = e.say.split(' ');
  const cands = words.map((w, i) => ({ i, k: w.toLowerCase().replace(/[^a-z']/g, '') })).filter(x => SWAPS[x.k]);
  let i, bad;
  if (cands.length) { const c = cands[Math.floor(r() * cands.length)]; i = c.i; bad = SWAPS[c.k]; }
  else {
    const c = words.map((w, j) => ({ i: j, k: w.replace(/[^A-Za-z]/g, '') })).filter(x => x.k.length > 3 && x.i > 0);
    if (!c.length) return null; const x = c[Math.floor(r() * c.length)]; i = x.i; bad = /s$/.test(x.k) ? x.k.slice(0, -1) : x.k + 's';
  }
  const orig = words[i], punct = (orig.match(/[^A-Za-z']+$/) || [''])[0];
  let wrong = bad + punct; if (/^[A-Z]/.test(orig)) wrong = wrong[0].toUpperCase() + wrong.slice(1);
  const w2 = words.slice(); w2[i] = wrong;
  return { t: 'fix', p: 'Найдите ошибку', words: w2, bad: i, fix: orig, say: e.say, q: e.q };
}
function enrichLesson(l) {
  const ex = l.exercises.map(e => ({ ...e }));
  if (l.kind !== 'sentences' && l.kind !== 'test') return ex;
  const r = rng(l.id * 7 + 3), ord = seededShuffle(ex.filter(e => e.t === 'order'), r); if (!ord.length) return ex;
  const add = []; const f = makeFix(ord[0], r); if (f) add.push(f);
  if (ord[1]) add.push({ t: 'trans', p: 'Переведите предложение', q: ord[1].q, a: ord[1].say, say: ord[1].say });
  if (SR && ord[2] && localStorage.getItem('noSpeak') !== '1') add.push({ t: 'speak', p: 'Скажите вслух', q: ord[2].say, ru: ord[2].q, say: ord[2].say });
  ex.splice(Math.max(1, ex.length - 2), 0, ...add);
  return ex;
}
function speakEx(L, e) {
  let rec; const st = L.querySelector('#mst');
  try { rec = new SR(); } catch (er) { return toast(t('Распознавание речи недоступно на этом устройстве')); }
  rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 3; st.textContent = t('Слушаю…'); H.tap();
  rec.onresult = ev => {
    const alts = [...ev.results[0]].map(a => norm(a.transcript)), target = norm(e.q).split(' ');
    const score = Math.max(...alts.map(a => { const got = a.split(' '); return target.filter(w => got.includes(w)).length / target.length; }));
    st.textContent = t('Услышано') + ': ' + alts[0]; P.sel = score; check();
  };
  rec.onerror = () => { st.textContent = t('Не получилось распознать. Нажмите ещё раз.'); };
  try { rec.start(); } catch (er) { toast(t('Нет доступа к микрофону')); }
}
// после урока: слова главы — в повторение
function afterLesson(id, mode) {
  if (mode !== 'lesson' || !S.L) return;
  const l = lessonAt(id); if (!l || (l.idx !== 1 && l.idx !== 2)) return;
  const ch = S.L.levels[l.level - 1].chapters[l.chapter - 1]; if (!ch) return;
  const half = Math.ceil(ch.words.length / 2), ws = l.idx === 1 ? ch.words.slice(0, half) : ch.words.slice(half);
  U('words_seed', { p_words: ws.map(w => ({ en: w.en, ru: w.ru })) }).catch(() => {});
}

// ---------- умное повторение слов ----------
function srsExercises(items) {
  const pool = items.slice(); if (S.L) S.L.levels.slice(0, 3).forEach(l => l.chapters.forEach(c => c.words.forEach(w => pool.push(w))));
  const opt = (w, key) => { const o = shuffleArr([w[key], ...shuffleArr([...new Set(pool.filter(x => x[key] !== w[key]).map(x => x[key]))]).slice(0, 3)]); return { opts: o, a: o.indexOf(w[key]) }; };
  return items.map((w, i) => i % 3 === 2 && !/\s/.test(w.en) ? { t: 'type', p: 'Напишите по-английски', q: w.ru, a: w.en, say: w.en, srs: w.en }
    : i % 2 ? { t: 'mcq', p: 'Как это по-английски?', q: w.ru, say: w.en, srs: w.en, ...opt(w, 'en') } : { t: 'mcq', p: 'Выберите перевод', q: w.en, say: w.en, srs: w.en, ...opt(w, 'ru') });
}
async function reviewWords() {
  let r; try { r = await U('words_due', { p_n: 15 }); } catch (e) { return fail(e); }
  if (!r.items.length) return toast(t('Сегодня повторять нечего'), true);
  if (!S.L) S.L = await loadLessons();
  const seen = {};
  runPlayer({ mode: 'srs', id: 0, exercises: srsExercises(r.items), requeue: false,
    onAnswer: (e, ok) => { if (e.srs && !(e.srs in seen)) { seen[e.srs] = ok; U('word_review', { p_en: e.srs, p_ok: ok }).catch(() => {}); } },
    onFinish: async m => { qEvent('review'); refreshMe(); const k = Object.values(seen).filter(Boolean).length; return { title: t('Повторение завершено'), summary: t('Правильно {k} из {n}. Слова, которые вы знаете, вернутся через 1, 3, 7 и 21 день.', { k, n: Object.keys(seen).length }), icon: 'brain' }; } });
}
// «У меня 5 минут»
async function quick5() {
  if (!S.L) S.L = await loadLessons(); if (!PROG) await loadProgress();
  let items = []; try { items = (await U('words_due', { p_n: 5 })).items; } catch (e) {}
  const ex = srsExercises(items), done = Object.keys(PROG.stars).map(Number).filter(i => i <= 400);
  const src = done.length ? done : [PROG.next || 1];
  const pool = []; shuffleArr(src).slice(0, 6).forEach(id => lessonAt(id).exercises.forEach(e => { if (e.t === 'mcq' || e.t === 'listen' || e.t === 'order') pool.push(e); }));
  const seen = {};
  runPlayer({ mode: 'quick', id: 0, exercises: ex.concat(shuffleArr(pool).slice(0, 10 - ex.length)), requeue: false,
    onAnswer: (e, ok) => { if (e.srs && !(e.srs in seen)) { seen[e.srs] = 1; U('word_review', { p_en: e.srs, p_ok: ok }).catch(() => {}); } },
    onFinish: async (m, n) => { qEvent('practice'); return { title: t('5 минут — и готово!'), summary: t('Правильно с первого раза: {k} из {n}', { k: Math.max(0, n - m), n }), icon: 'timer' }; } });
}

// ---------- свои слова ----------
async function myWordsPage() {
  const l = openLayer(t('Мои слова'));
  const draw = async () => {
    let r; try { r = await U('words_custom'); } catch (e) { l.body.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
    l.body.innerHTML = `<div class="card"><b>${t('Добавить слово')}</b><div class="small">${t('Слово из фильма, песни или с работы — оно попадёт в умное повторение')}</div>
        <div class="grid2" style="margin:10px 0 0"><input id="we" placeholder="english" autocapitalize="off" maxlength="60"><input id="wr" placeholder="${t('перевод')}" maxlength="80"></div><button class="btn mt" id="wa">${I('plus', 18)} ${t('Добавить')}</button></div>
      ${r.items.length ? `<div class="card tight">${r.items.map(w => `<div class="item"><button class="c-acc" data-sp="${esc(w.en)}">${I('volume', 18)}</button><div class="grow"><b>${esc(w.en)}</b><div class="small">${esc(w.ru)} · ${t('уровень памяти')} ${w.stage}/7</div></div><button class="iconbtn" data-del="${esc(w.en)}">${I('trash', 16)}</button></div>`).join('')}</div>`
        : `<div class="center" style="padding:30px"><div class="bigic">${I('edit', 30)}</div><b>${t('Пока нет своих слов')}</b></div>`}`;
    const add = async () => { const en = l.querySelector('#we').value.trim(), ru = l.querySelector('#wr').value.trim(); if (!en || !ru) return toast(t('Введите слово и перевод')); try { await U('word_add', { p_en: en, p_ru: ru }); H.ok(); draw(); } catch (e) { fail(e); } };
    l.querySelector('#wa').onclick = add; l.querySelector('#wr').onkeydown = e => { if (e.key === 'Enter') add(); };
    $$('[data-sp]', l.body).forEach(b => b.onclick = () => speak(b.dataset.sp));
    $$('[data-del]', l.body).forEach(b => b.onclick = async () => { try { await U('word_del', { p_en: b.dataset.del }); draw(); } catch (e) { fail(e); } });
  };
  draw();
}
async function wordsHub() {
  let r; try { r = await U('words_due', { p_n: 1 }); } catch (e) { r = { due: 0, total: 0, strong: 0, custom: 0 }; }
  const sh = openSheet(`<div class="bigic" style="--c:#A77BFF;margin:4px auto 10px">${I('brain', 32)}</div><div class="h2" style="text-align:center">${t('Умное повторение')}</div>
    <div class="sub" style="text-align:center">${t('Слова из пройденных уроков возвращаются через 1, 3, 7, 14, 30 дней — так они остаются в памяти навсегда.')}</div>
    <div class="grid3" style="margin:12px 0"><div class="stat" style="text-align:center"><b>${r.due}</b><span>${t('сегодня')}</span></div><div class="stat" style="text-align:center"><b>${r.total}</b><span>${t('всего')}</span></div><div class="stat" style="text-align:center"><b>${r.strong}</b><span>${t('выучено')}</span></div></div>
    <button class="btn" id="a">${I('repeat', 18)} ${t('Повторить сейчас')}</button><button class="btn sec mt" id="b">${I('edit', 18)} ${t('Мои слова')} (${r.custom})</button>`);
  sh.querySelector('#a').onclick = () => { sh.close(); reviewWords(); };
  sh.querySelector('#b').onclick = () => { sh.close(); myWordsPage(); };
}

// ---------- режим «Подкаст» ----------
async function podcast() {
  if (!needTTS()) return;
  if (!S.L) S.L = await loadLessons();
  const D = await loadDict6().catch(() => ({ ipa: {}, ex: {} }));
  const l = openLayer(t('Подкаст'));
  const lv = S.plv || 1, chs = S.L.levels[lv - 1].chapters;
  let src = null, i = 0, playing = false, stop = false;
  l.onclose = () => { stop = true; try { speechSynthesis.cancel(); } catch (e) {} };
  const choose = () => {
    l.body.innerHTML = `<div class="sub">${t('Приложение читает слова и примеры вслух. Можно слушать в дороге — экран должен оставаться включённым.')}</div>
      <div class="h">${t('Что слушаем')}</div><div class="card tight"><div class="item press" data-s="my"><div class="ibox" style="--c:#A77BFF">${I('brain', 18)}</div><b class="grow">${t('Мои слова на повторение')}</b>${I('right', 18)}</div>
      ${chs.map((c, k) => `<div class="item press" data-s="${k}"><div class="ibox">${I('book', 18)}</div><div class="grow"><b>${esc(c.title)}</b><div class="small">${LVL_NAMES[lv - 1]} · ${c.words.length} ${t('слов')}</div></div>${I('right', 18)}</div>`).join('')}</div>`;
    $$('[data-s]', l.body).forEach(b => b.onclick = async () => {
      if (b.dataset.s === 'my') { const r = await U('words_due', { p_n: 30 }).catch(() => null); if (!r || !r.items.length) return toast(t('Сегодня повторять нечего')); src = r.items; }
      else src = chs[+b.dataset.s].words;
      i = 0; player();
    });
  };
  const say = (txt, lang, rate) => new Promise(res => { if (stop) return res(); try { const u = new SpeechSynthesisUtterance(txt); u.lang = lang; u.rate = rate * (+(localStorage.getItem('ttsRate') || 1)); if (lang.startsWith('en')) { const v = pickVoice(); if (v) u.voice = v; } u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 9000); } catch (e) { res(); } });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const player = () => {
    const w = src[i]; if (!w) { playing = false; return choose(); }
    const ex = D.ex[w.en];
    l.body.innerHTML = `<div class="center" style="padding:20px 0 10px"><div class="small">${i + 1} / ${src.length}</div><div class="h1" style="font-size:34px;margin:10px 0 4px">${esc(w.en)}</div>${D.ipa[w.en] ? `<div class="sub">[${esc(D.ipa[w.en])}]</div>` : ''}<div class="h2" style="margin-top:12px;color:var(--tx2)">${esc(w.ru)}</div>${ex ? `<div class="card" style="margin-top:14px;text-align:left"><b>${esc(ex[0])}</b><div class="small">${esc(ex[1])}</div></div>` : ''}</div>
      <div class="row" style="justify-content:center;gap:16px;margin-top:10px"><button class="iconbtn" id="pv">${I('left', 22)}</button><button class="play" id="pp" style="width:72px;height:72px;border-radius:50%">${playing ? I('stop', 30) : I('play', 30)}</button><button class="iconbtn" id="nx">${I('right', 22)}</button></div>
      <div class="seg" style="margin-top:18px">${[['.8', t('Медленно')], ['1', t('Обычно')]].map(([v, n]) => `<button class="${(localStorage.getItem('ttsRate') || '1') === v ? 'on' : ''}" data-r="${v}">${n}</button>`).join('')}</div><button class="btn ghost mt" id="bk">${t('Выбрать другое')}</button>`;
    l.querySelector('#pp').onclick = () => { playing = !playing; if (playing) run(); else { try { speechSynthesis.cancel(); } catch (e) {} player(); } };
    l.querySelector('#nx').onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} i++; player(); if (playing) run(); };
    l.querySelector('#pv').onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} i = Math.max(0, i - 1); player(); if (playing) run(); };
    l.querySelector('#bk').onclick = () => { playing = false; try { speechSynthesis.cancel(); } catch (e) {} choose(); };
    $$('[data-r]', l.body).forEach(b => b.onclick = () => { localStorage.setItem('ttsRate', b.dataset.r); player(); });
  };
  let runId = 0;
  const run = async () => {
    const my = ++runId;
    while (playing && !stop && my === runId && src[i]) {
      const w = src[i], ex = D.ex[w.en];
      await say(w.en, 'en-US', .85); await wait(700); if (!playing || my !== runId) break;
      await say(w.en, 'en-US', .7); await wait(600);
      if (ex) { await say(ex[0], 'en-US', .9); await wait(900); }
      await wait(1200); if (!playing || my !== runId) break;
      i++; if (!src[i]) { playing = false; toast(t('Подкаст закончился'), true); qEvent('practice'); }
      player();
    }
  };
  choose();
}

// ---------- словарь с транскрипцией ----------
async function dictionaryPage() {
  if (!S.L) S.L = await loadLessons();
  const D = await loadDict6().catch(() => ({ ipa: {}, ex: {} })), all = [];
  const seen = new Set();
  S.L.levels.forEach(lv => lv.chapters.forEach(c => c.words.forEach(w => { if (!seen.has(w.en)) { seen.add(w.en); all.push({ en: w.en, ru: w.ru, lv: lv.id }); } })));
  try { (S.EV || await loadEvents()).forEach(e => e.words.forEach(w => { if (!seen.has(w[0])) { seen.add(w[0]); all.push({ en: w[0], ru: trW(w), lv: 0 }); } })); } catch (e) {}
  const l = openLayer(t('Словарь курса'));
  l.body.innerHTML = `<input id="ds" placeholder="${t('Слово по-английски или по-русски')}" autocapitalize="off" autocomplete="off"><div class="small" style="margin:8px 2px">${t('Всего слов в курсе: {n}', { n: all.length })}</div><div id="dr"></div>`;
  const draw = () => {
    const q = l.querySelector('#ds').value.trim().toLowerCase();
    const res = (q ? all.filter(w => w.en.toLowerCase().includes(q) || w.ru.toLowerCase().includes(q)) : all.slice(0, 40)).slice(0, 60);
    l.querySelector('#dr').innerHTML = res.length ? `<div class="card tight">${res.map(w => `<div class="item"><button class="c-acc" data-sp="${esc(w.en)}">${I('volume', 18)}</button><div class="grow"><b>${esc(w.en)}</b>${D.ipa[w.en] ? ` <span class="small">[${esc(D.ipa[w.en])}]</span>` : ''}<div class="small">${esc(w.ru)}${w.lv ? ' · ' + LVL_NAMES[w.lv - 1] : ''}</div>${D.ex[w.en] ? `<div class="small" style="color:var(--tx);margin-top:2px">${esc(D.ex[w.en][0])}</div>` : ''}</div><button class="iconbtn" data-add="${esc(w.en)}" data-ru="${esc(w.ru)}" aria-label="add">${I('plus', 16)}</button></div>`).join('')}</div>` : `<div class="sub">${t('Ничего не найдено')}</div>`;
    $$('[data-sp]', l.body).forEach(b => b.onclick = () => speak(b.dataset.sp));
    $$('[data-add]', l.body).forEach(b => b.onclick = async () => { try { await U('word_add', { p_en: b.dataset.add, p_ru: b.dataset.ru }); toast(t('Добавлено в «Мои слова»'), true); } catch (e) { fail(e); } });
  };
  l.querySelector('#ds').oninput = draw; draw();
}

// ---------- запись голоса: повтори за диктором ----------
async function recordAudio(maxSec = 20) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined), chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(res => rec.onstop = () => { stream.getTracks().forEach(x => x.stop()); res(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); });
  rec.start(); const tm = setTimeout(() => rec.state === 'recording' && rec.stop(), maxSec * 1000);
  return { stop: () => { clearTimeout(tm); if (rec.state === 'recording') rec.stop(); return done; }, done };
}
const blobToData = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
function voiceLab() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
  S.curPractice = 'speak';
  const items = shuffleArr(levelSentences(S.plv)).slice(0, 6), l = openLayer(t('Повтори за диктором')); let i = 0, cur = null, url = null;
  l.onclose = () => { try { cur && cur.stop(); } catch (e) {} };
  const draw = () => {
    if (i >= items.length) return resultScreen(l, t('Отличная тренировка!'), t('Вы повторили {n} фраз', { n: items.length }), voiceLab);
    const s = items[i];
    l.body.innerHTML = `<div class="row"><div class="pbar"><i style="width:${i / items.length * 100}%"></i></div><span class="small">${i + 1}/${items.length}</span></div>
      <div class="small" style="margin-top:14px">${t('1. Послушайте · 2. Запишите себя · 3. Сравните')}</div><div class="q">${esc(s.en)}</div><div class="sub">${esc(s.ru)}</div>
      <div class="grid3" style="margin-top:18px"><button class="stat press" id="h1" style="text-align:center"><span class="c-acc">${I('volume', 26)}</span><span>${t('Диктор')}</span></button>
        <button class="stat press" id="rc" style="text-align:center"><span class="c-bad">${I('mic', 26)}</span><span id="rl">${t('Запись')}</span></button>
        <button class="stat press" id="h2" style="text-align:center;${url ? '' : 'opacity:.4'}"><span class="c-ok">${I('play', 26)}</span><span>${t('Я')}</span></button></div>
      <div class="sub" style="margin-top:12px;text-align:center">${t('Сравните ритм и ударения. Повторите 2–3 раза.')}</div><button class="btn mt" id="nx">${t('Дальше')}</button>`;
    l.querySelector('#h1').onclick = () => speak(s.en, .85);
    l.querySelector('#h2').onclick = () => { if (url) new Audio(url).play().catch(() => {}); };
    l.querySelector('#rc').onclick = async () => {
      if (cur) { const b = await cur.stop(); cur = null; url && URL.revokeObjectURL(url); url = URL.createObjectURL(b); draw(); new Audio(url).play().catch(() => {}); return; }
      try { cur = await recordAudio(15); l.querySelector('#rl').textContent = t('Стоп'); H.tap(); cur.done.then(async b => { if (!cur) return; cur = null; url = URL.createObjectURL(b); draw(); }); } catch (e) { toast(t('Нет доступа к микрофону')); }
    };
    l.querySelector('#nx').onclick = () => { url && URL.revokeObjectURL(url); url = null; i++; draw(); };
  };
  draw();
}

// ---------- экзамен уровня ----------
async function levelExam(lv) {
  if (!S.L) S.L = await loadLessons();
  const ok = await confirmSheet(t('Экзамен уровня {l}', { l: LVL_NAMES[lv - 1] }), t('30 вопросов, 20 минут. Нужно 80% правильных ответов, чтобы получить сертификат.'), t('Начать'));
  if (!ok) return;
  const pool = []; for (let i = (lv - 1) * 50 + 1; i <= lv * 50; i++) lessonAt(i).exercises.forEach(e => { if (e.t === 'mcq' || e.t === 'type' || e.t === 'order' || e.t === 'listen') pool.push(e); });
  const seen = new Set(), ex = shuffleArr(pool).filter(e => { const k = e.t + (e.q || e.say); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30);
  runPlayer({ mode: 'test', id: 0, exercises: ex, requeue: false, seconds: 1200, onFinish: async (m, n, p) => {
    const answered = p.done, score = Math.max(0, answered - m), r = await U('exam_submit', { p_level: lv, p_score: score, p_total: n }); setUser(r.user);
    if (r.passed) { confetti(); setTimeout(() => certificate(lv), 900); }
    return { title: r.passed ? t('Экзамен сдан!') : t('Пока не сдан'), summary: t('Результат: {k} из {n}', { k: score, n }) + '<br>' + (r.passed ? t('Сертификат открыт в статистике.') + (r.first ? ' +100 ' + t('кристаллов') : '') : t('Нужно 80%. Повторите уроки и попробуйте снова.')), icon: r.passed ? 'award' : 'repeat' };
  } });
}

// ---------- мини-курсы ----------
async function coursesList() {
  const C = await C6(), l = openLayer(t('Мини-курсы')), ev = S.user.events || {};
  l.body.innerHTML = `<div class="sub">${t('Короткие курсы под конкретную цель: каждый день — 6 слов, 2 фразы и упражнения.')}</div>` + C.courses.map(c => { const d = ((ev['c_' + c.id] || {}).t || []).length;
    return `<div class="card press" onclick="courseView('${c.id}')"><div class="row"><div class="ibox" style="--c:${c.color}">${I(c.icon, 22)}</div><div class="grow"><b>${esc(LT(c.title))}</b><div class="small">${esc(LT(c.desc))}</div></div></div><div class="row" style="margin-top:10px;gap:10px"><div class="bar grow"><i style="width:${d / c.days.length * 100}%;background:${c.color}"></i></div><span class="small">${d}/${c.days.length}</span></div></div>`; }).join('');
}
async function courseView(id) {
  const C = await C6(), c = C.courses.find(x => x.id === id), done = ((S.user.events || {})['c_' + id] || {}).t || [];
  const l = openLayer(LT(c.title));
  l.body.innerHTML = `<div class="card tight">${c.days.map((d, k) => { const ok = done.includes('d' + (k + 1)), open = k === 0 || done.includes('d' + k) || ok;
    return `<div class="item ${open ? 'press' : ''}" ${open ? `data-d="${k}"` : ''} style="${open ? '' : 'opacity:.5'}"><div class="ibox" style="--c:${ok ? 'var(--ok)' : c.color}">${ok ? I('check', 18, 2.4) : open ? I('play', 16) : I('lock', 16)}</div><div class="grow"><div class="small">${t('День {n}', { n: k + 1 })}</div><b>${esc(LT(d.title))}</b></div></div>`; }).join('')}</div>`;
  $$('[data-d]', l.body).forEach(b => b.onclick = () => courseDay(c, +b.dataset.d, l));
}
function courseDay(c, k, parent) {
  const d = c.days[k], W = d.words.map(w => ({ en: w[0], ru: trW(w) })), Ph = d.phrases.map(p => ({ en: p[0], ru: trW(p) }));
  const l = openLayer(t('День {n}', { n: k + 1 }) + ' · ' + LT(d.title));
  l.body.innerHTML = `<div class="h" style="margin-top:4px">${t('Новые слова')}</div><div class="card tight">${W.map(w => `<div class="item press" data-sp="${esc(w.en)}"><span class="c-acc">${I('volume', 18)}</span><b class="grow">${esc(w.en)}</b><span class="small">${esc(w.ru)}</span></div>`).join('')}</div>
    <div class="h">${t('Фразы')}</div><div class="card tight">${Ph.map(p => `<div class="item press" data-sp="${esc(p.en)}"><span class="c-acc">${I('volume', 18)}</span><div class="grow"><b>${esc(p.en)}</b><div class="small">${esc(p.ru)}</div></div></div>`).join('')}</div>
    <button class="btn mt" id="go">${t('К упражнениям')}</button>`;
  $$('[data-sp]', l.body).forEach(b => b.onclick = () => speak(b.dataset.sp));
  l.querySelector('#go').onclick = () => {
    const opt = (w, key) => { const o = shuffleArr([w[key], ...shuffleArr(W.filter(x => x[key] !== w[key])).slice(0, 3).map(x => x[key])]); return { opts: o, a: o.indexOf(w[key]) }; };
    const ex = [];
    W.forEach(w => ex.push({ t: 'mcq', p: 'Выберите перевод', q: w.en, say: w.en, ...opt(w, 'ru') }));
    shuffleArr(W).slice(0, 3).forEach(w => ex.push({ t: 'mcq', p: 'Как это по-английски?', q: w.ru, say: w.en, ...opt(w, 'en') }));
    ex.push({ t: 'match', p: 'Соедините пары', pairs: shuffleArr(W).slice(0, 5).map(w => [w.en, w.ru]) });
    Ph.forEach(p => { const toks = p.en.replace(/([?.!,])/g, ' $1').split(/\s+/).filter(x => x && !/^[?.!,]$/.test(x)); ex.push({ t: 'order', p: 'Переведите на английский', q: p.ru, a: toks, words: shuffleArr(toks), say: p.en }); });
    shuffleArr(W.filter(w => !/\s/.test(w.en))).slice(0, 2).forEach(w => ex.push({ t: 'type', p: 'Напишите по-английски', q: w.ru, a: w.en, say: w.en }));
    l.close();
    runPlayer({ mode: 'course', id: 0, exercises: ex, requeue: true, onFinish: async m => {
      try { await U('event_task', { p_id: 'c_' + c.id, p_task: 'd' + (k + 1) }); } catch (e) {}
      qEvent('practice'); await refreshMe(); if (parent && parent.isConnected) { parent.close(); courseView(c.id); }
      return { title: t('День {n} пройден!', { n: k + 1 }), summary: t('Ошибок: {m}. Завтра — следующий день курса.', { m }), icon: c.icon };
    } });
  };
}

// ---------- IELTS-зона ----------
async function ieltsZone() {
  const C = await C6(), I6 = C.ielts, l = openLayer('IELTS');
  const tiles = [['p1', 'mic', 'Speaking Part 1', 'Вопросы о вас: 30 сек на ответ'], ['p2', 'timer', 'Speaking Part 2', 'Карточка: 1 мин подготовки, 2 мин речь'], ['p3', 'chat', 'Speaking Part 3', 'Вопросы для обсуждения'],
    ['w1', 'chart', 'Writing Task 1', 'Фразы для графиков'], ['w2', 'pen', 'Writing Task 2', 'Структура эссе и связки'], ['wr', 'edit', 'Пишем эссе', '40 минут, счётчик слов'], ['rd', 'reading', 'Reading', 'True / False / Not Given'], ['old', 'book', 'Reading 2', 'Тексты с вопросами']];
  l.body.innerHTML = `<div class="sub">${t('Тренировка всех частей экзамена. Записывайте свои ответы и слушайте себя.')}</div><div class="tiles" style="margin-top:12px">${tiles.map(([k, ic, n, d]) => `<button class="tile press" data-k="${k}"><div class="ibox" style="--c:#7B6CFF">${I(ic, 22)}</div><div><b>${n}</b><div class="small">${t(d)}</div></div></button>`).join('')}</div>`;
  $$('[data-k]', l.body).forEach(b => b.onclick = () => ({ p1: () => ieltsP1(I6), p2: () => ieltsP2(I6), p3: () => ieltsP3(I6), w1: () => phraseList('Writing Task 1', I6.w1), w2: () => phraseList('Writing Task 2', I6.w2, I6.plan), wr: essayPad, rd: () => ieltsRead(I6.read), old: ieltsPage })[b.dataset.k]());
}
function recButton(el) {
  let cur = null, url = null;
  el.innerHTML = `<div class="row" style="gap:10px;justify-content:center"><button class="btn sm" id="rb">${I('mic', 16)} ${t('Записать ответ')}</button><button class="btn sm sec" id="pb" style="display:none">${I('play', 16)} ${t('Послушать себя')}</button></div>`;
  const rb = el.querySelector('#rb'), pb = el.querySelector('#pb');
  rb.onclick = async () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
    if (cur) { const b = await cur.stop(); cur = null; url = URL.createObjectURL(b); pb.style.display = ''; rb.innerHTML = `${I('mic', 16)} ${t('Записать ещё раз')}`; return; }
    try { cur = await recordAudio(150); rb.innerHTML = `${I('stop', 16)} ${t('Стоп')}`; cur.done.then(b => { if (!cur) return; cur = null; url = URL.createObjectURL(b); pb.style.display = ''; rb.innerHTML = `${I('mic', 16)} ${t('Записать ещё раз')}`; }); } catch (e) { toast(t('Нет доступа к микрофону')); }
  };
  pb.onclick = () => url && new Audio(url).play().catch(() => {});
  return () => { try { cur && cur.stop(); } catch (e) {} };
}
function timerTo(el, sec, onEnd) { let left = sec; const tick = () => { if (!el.isConnected) return clearInterval(iv); el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (left-- <= 0) { clearInterval(iv); onEnd && onEnd(); } }; const iv = setInterval(tick, 1000); tick(); return () => clearInterval(iv); }
function ieltsP1(I6) {
  const topics = Object.keys(I6.p1), l = openLayer('Speaking Part 1'); let ti = Math.floor(Math.random() * topics.length), qi = 0, stopRec = null, stopT = null;
  l.onclose = () => { stopRec && stopRec(); stopT && stopT(); };
  const draw = () => {
    const qs = I6.p1[topics[ti]]; stopRec && stopRec(); stopT && stopT();
    if (qi >= qs.length) return resultScreen(l, 'Part 1', t('Тема «{n}» пройдена', { n: topics[ti] }), () => ieltsP1(I6));
    l.body.innerHTML = `<div class="chips" style="padding:0">${topics.map((x, k) => `<button class="${k === ti ? 'on' : ''}" data-t="${k}">${x}</button>`).join('')}</div><div class="small" style="margin-top:14px">${qi + 1}/${qs.length}</div><div class="q">${esc(qs[qi])}</div>
      <div class="center"><div class="h1" id="tm" style="font-size:34px">0:30</div><div class="small">${t('Отвечайте 2–3 предложениями')}</div></div><div id="rec" style="margin:14px 0"></div>
      <div class="grid2" style="margin:0"><button class="btn sec" id="hq">${I('volume', 16)} ${t('Вопрос')}</button><button class="btn" id="nx">${t('Дальше')}</button></div>`;
    stopRec = recButton(l.querySelector('#rec')); stopT = timerTo(l.querySelector('#tm'), 30);
    l.querySelector('#hq').onclick = () => speak(qs[qi]); if (TTS) setTimeout(() => speak(qs[qi]), 300);
    l.querySelector('#nx').onclick = () => { qi++; draw(); };
    $$('[data-t]', l.body).forEach(b => b.onclick = () => { ti = +b.dataset.t; qi = 0; draw(); });
  };
  S.curPractice = 'speak'; draw();
}
function ieltsP2(I6) {
  const card = I6.p2[Math.floor(Math.random() * I6.p2.length)], l = openLayer('Speaking Part 2'); let stopRec = null, stopT = null;
  l.onclose = () => { stopRec && stopRec(); stopT && stopT(); };
  const cardHtml = `<div class="card" style="border-color:#7B6CFF"><b style="font-size:17px">${esc(card.t)}</b><div class="small" style="margin-top:8px">You should say:</div>${card.b.map(x => `<div style="margin-top:4px">• ${esc(x)}</div>`).join('')}</div>`;
  const prep = () => {
    l.body.innerHTML = cardHtml + `<div class="center"><div class="small">${t('Подготовка — делайте заметки')}</div><div class="h1" id="tm" style="font-size:40px">1:00</div></div><textarea rows="5" placeholder="${t('Заметки (ключевые слова)')}"></textarea><button class="btn mt" id="go">${t('Начать говорить')}</button>`;
    stopT = timerTo(l.querySelector('#tm'), 60, talk); l.querySelector('#go').onclick = () => { stopT(); talk(); };
  };
  const talk = () => {
    const notes = l.querySelector('textarea') ? l.querySelector('textarea').value : '';
    l.body.innerHTML = cardHtml + (notes ? `<div class="card small" style="white-space:pre-wrap">${esc(notes)}</div>` : '') + `<div class="center"><div class="small">${t('Говорите 1–2 минуты')}</div><div class="h1" id="tm" style="font-size:40px">2:00</div></div><div id="rec" style="margin:12px 0"></div><button class="btn mt" id="dn">${t('Готово')}</button><button class="btn sec mt" id="an">${t('Другая карточка')}</button>`;
    stopRec = recButton(l.querySelector('#rec')); stopT = timerTo(l.querySelector('#tm'), 120, () => { sfx('tick'); toast(t('Время вышло'), true); });
    l.querySelector('#dn').onclick = () => { qEvent('practice'); l.close(); toast(t('Отличная тренировка!'), true); };
    l.querySelector('#an').onclick = () => { l.close(); ieltsP2(I6); };
  };
  S.curPractice = 'speak'; prep();
}
function ieltsP3(I6) {
  const qs = shuffleArr(I6.p3).slice(0, 5), l = openLayer('Speaking Part 3'); let i = 0, stopRec = null;
  l.onclose = () => stopRec && stopRec();
  const draw = () => {
    stopRec && stopRec(); if (i >= qs.length) return resultScreen(l, 'Part 3', t('Вы ответили на {n} вопросов', { n: qs.length }), () => ieltsP3(I6));
    l.body.innerHTML = `<div class="small">${i + 1}/${qs.length}</div><div class="q">${esc(qs[i])}</div><div class="card small">${t('Совет: дайте мнение → объясните причину → приведите пример. Используйте: I believe…, One reason is…, For example…')}</div><div id="rec" style="margin:14px 0"></div><button class="btn" id="nx">${t('Дальше')}</button>`;
    stopRec = recButton(l.querySelector('#rec')); if (TTS) setTimeout(() => speak(qs[i]), 300);
    l.querySelector('#nx').onclick = () => { i++; draw(); };
  };
  S.curPractice = 'speak'; draw();
}
function phraseList(title, items, plan) {
  const l = openLayer(title);
  l.body.innerHTML = (plan ? `<div class="h" style="margin-top:4px">${t('План эссе')}</div><div class="card">${plan.map((x, i) => `<div style="margin:4px 0">${i + 1}. ${esc(x)}</div>`).join('')}</div>` : '') + `<div class="h">${t('Полезные фразы')}</div><div class="card tight">${items.map(([en, ru]) => `<div class="item press" data-sp="${esc(en.replace(/…/g, ''))}"><span class="c-acc">${I('volume', 16)}</span><div class="grow"><b>${esc(en)}</b><div class="small">${esc(ru)}</div></div></div>`).join('')}</div>`;
  $$('[data-sp]', l.body).forEach(b => b.onclick = () => speak(b.dataset.sp));
}
function essayPad() {
  const l = openLayer(t('Пишем эссе')), saved = localStorage.getItem('essay') || '';
  l.body.innerHTML = `<div class="card small">Some people think that students should learn practical skills at school instead of academic subjects. To what extent do you agree or disagree?</div>
    <div class="row"><span class="badge warn">${I('timer', 13)} <span id="tm">40:00</span></span><span class="grow"></span><b id="wc">0</b>&nbsp;<span class="small">${t('слов (нужно 250+)')}</span></div><textarea id="es" rows="14" style="margin-top:10px" placeholder="${t('Начните писать здесь…')}">${esc(saved)}</textarea><div class="small">${t('Текст сохраняется на этом телефоне.')}</div>`;
  const ta = l.querySelector('#es'), wc = l.querySelector('#wc'); const cnt = () => { wc.textContent = (ta.value.trim().match(/\S+/g) || []).length; localStorage.setItem('essay', ta.value); };
  ta.oninput = cnt; cnt(); const st = timerTo(l.querySelector('#tm'), 2400, () => toast(t('40 минут прошло'))); l.onclose = st;
}
function ieltsRead(list) {
  const l = openLayer('Reading');
  l.body.innerHTML = `<div class="card tight">${list.map((r, i) => `<div class="item press" data-i="${i}"><div class="ibox">${I('reading', 18)}</div><b class="grow">${esc(r.title)}</b>${I('right', 18)}</div>`).join('')}</div>`;
  $$('[data-i]', l.body).forEach(b => b.onclick = () => readText(list[+b.dataset.i]));
}

// ---------- разделы: фразовые глаголы, идиомы, сленг, ложные друзья ----------
async function sectionPage(key) {
  const C = await C6(), sec = C.sections[key], items = sec.items.map(x => ({ en: x[0], ru: LANG === 'uz' ? x[2] : x[1], ex: x[3] }));
  const l = openLayer(LT(sec.title));
  l.body.innerHTML = `<div class="grid2" style="margin:0 0 10px"><button class="btn" id="qz">${I('target', 18)} ${t('Тест')}</button><button class="btn sec" id="fc">${I('cards', 18)} ${t('Карточки')}</button></div><input id="sq" placeholder="${t('Поиск')}" autocapitalize="off"><div id="sl" style="margin-top:10px"></div>`;
  const draw = () => { const q = l.querySelector('#sq').value.trim().toLowerCase(), res = items.filter(x => !q || x.en.toLowerCase().includes(q) || x.ru.toLowerCase().includes(q));
    l.querySelector('#sl').innerHTML = `<div class="card tight">${res.map(x => `<div class="item press" data-sp="${esc(x.ex || x.en)}"><span class="c-acc">${I('volume', 16)}</span><div class="grow"><b>${esc(x.en)}</b><div class="small">${esc(x.ru)}</div>${x.ex ? `<div class="small" style="color:var(--tx);margin-top:2px"><i>${esc(x.ex)}</i></div>` : ''}</div></div>`).join('')}</div>`;
    $$('[data-sp]', l.body).forEach(b => b.onclick = () => speak(b.dataset.sp)); };
  l.querySelector('#sq').oninput = draw; draw();
  l.querySelector('#fc').onclick = () => flashcards(shuffleArr(items).slice(0, 15), LT(sec.title));
  l.querySelector('#qz').onclick = () => { S.curPractice = 'practice'; const pick = shuffleArr(items).slice(0, 10);
    quiz(l, pick.map(x => { const o = shuffleArr([x.ru, ...shuffleArr(items.filter(y => y.ru !== x.ru)).slice(0, 3).map(y => y.ru)]); return { q: x.en, opts: o, a: o.indexOf(x.ru), say: x.en }; }), {}, (ok, n) => resultScreen(l, LT(sec.title), t('Правильно {k} из {n}', { k: ok, n }), () => { l.close(); sectionPage(key); })); };
}

// ---------- шпаргалки ----------
async function cheatsList() {
  const C = await C6(), l = openLayer(t('Шпаргалки'));
  l.body.innerHTML = `<div class="card tight">${C.cheats.map(c => `<div class="item press" data-c="${c.id}"><div class="ibox">${I(c.icon, 18)}</div><b class="grow">${esc(LT(c.title))}</b>${I('right', 18)}</div>`).join('')}</div><div class="card tight"><div class="item press" onclick="verbsPage()"><div class="ibox">${I('verb', 18)}</div><b class="grow">${t('Неправильные глаголы')}</b>${I('right', 18)}</div></div>`;
  $$('[data-c]', l.body).forEach(b => b.onclick = () => { const c = C.cheats.find(x => x.id === b.dataset.c), v = openLayer(LT(c.title));
    v.body.innerHTML = c.rows.map(r => `<div class="card cheat"><div class="row"><b class="grow" style="font-size:16px">${esc(r[0])}</b><span class="badge">${esc(r[2])}</span></div><div style="margin-top:6px;font-family:ui-monospace,monospace;font-size:14px">${esc(r[1])}</div><div class="small press" data-sp="${esc(r[3])}" style="margin-top:6px;color:var(--tx)">${I('volume', 13)} ${esc(r[3])}</div></div>`).join('');
    $$('[data-sp]', v.body).forEach(x => x.onclick = () => speak(x.dataset.sp)); });
}

// ---------- диалог-симулятор ----------
async function simList() {
  const C = await C6(), l = openLayer(t('Диалог-симулятор')), done = JSON.parse(localStorage.getItem('simDone') || '[]');
  l.body.innerHTML = `<div class="sub">${t('Переписка с персонажем: выбирайте ответы, как в настоящем разговоре.')}</div><div class="card tight" style="margin-top:12px">${C.sim.map(s => `<div class="item press" data-s="${s.id}"><div class="ibox" style="--c:#E0558A">${I(s.icon, 18)}</div><div class="grow"><b>${esc(LT(s.title))}</b><div class="small">${LVL_NAMES[s.level - 1]}</div></div>${done.includes(s.id) ? `<span class="c-ok">${I('checkc', 18)}</span>` : I('right', 18)}</div>`).join('')}</div>`;
  $$('[data-s]', l.body).forEach(b => b.onclick = () => simPlay(C.sim.find(x => x.id === b.dataset.s)));
}
function simPlay(s) {
  const l = openLayer(LT(s.title)), log = []; let node = 's', errs = 0, showRu = false;
  const draw = () => {
    const n = s.nodes[node];
    l.body.innerHTML = `<div class="row" style="justify-content:flex-end;margin-bottom:6px"><button class="small c-acc" id="tr">${showRu ? t('Скрыть перевод') : t('Показать перевод')}</button></div><div class="simchat">${log.map(m => `<div class="sbub ${m.me ? 'me' : ''}">${m.me ? '' : `<div class="nm">${esc(s.who)}</div>`}${esc(m.en)}${showRu && m.ru ? `<div class="small">${esc(m.ru)}</div>` : ''}</div>`).join('')}
      <div class="sbub"><div class="nm">${esc(s.who)}</div>${esc(n.b)}${showRu ? `<div class="small">${esc(n.r)}</div>` : ''}<button class="c-acc" id="sp" style="margin-left:6px">${I('volume', 14)}</button></div></div>
      ${n.end ? `<div class="center" style="margin-top:14px"><div class="h2">${errs ? t('Диалог пройден! Подсказок: {n}', { n: errs }) : t('Идеальный диалог!')}</div><button class="btn" id="ag" style="max-width:280px">${t('Ещё раз')}</button><button class="btn sec" id="ex" style="max-width:280px">${t('Готово')}</button></div>`
        : `<div class="small" style="margin:14px 0 6px">${t('Ваш ответ')}:</div>${shuffleArr(n.o.map((o, i) => ({ ...o, i }))).map(o => `<button class="opt" data-o="${o.i}"><span>${esc(o.en)}</span></button>`).join('')}`}`;
    l.body.scrollTop = l.body.scrollHeight;
    l.querySelector('#tr').onclick = () => { showRu = !showRu; draw(); };
    l.querySelector('#sp').onclick = () => speak(n.b); if (TTS && !n.end) setTimeout(() => speak(n.b), 250);
    if (n.end) { sfx('win'); const d = JSON.parse(localStorage.getItem('simDone') || '[]'); if (!d.includes(s.id)) { d.push(s.id); localStorage.setItem('simDone', JSON.stringify(d)); } qEvent('practice');
      l.querySelector('#ag').onclick = () => { l.close(); simPlay(s); }; l.querySelector('#ex').onclick = () => l.close(); return; }
    $$('[data-o]', l.body).forEach(b => b.onclick = () => { const o = n.o[+b.dataset.o];
      if (!o.ok) { errs++; sfx('bad'); H.err(); b.classList.add('badd'); const sh = openSheet(`<div class="h2">${t('Так лучше не отвечать')}</div><div class="sub">${esc(o.tip)}</div><button class="btn mt" id="ok">${t('Понятно')}</button>`); sh.querySelector('#ok').onclick = () => sh.close(); return; }
      sfx('ok'); H.ok(); log.push({ en: n.b, ru: n.r }, { en: o.en, ru: o.ru, me: 1 }); node = o.next; draw(); });
  };
  draw();
}

// ---------- истории «выбери свой путь» ----------
async function branchList() {
  const C = await C6(), l = openLayer(t('Выбери свой путь'));
  l.body.innerHTML = `<div class="sub">${t('Интерактивные истории: читаете и решаете, что сделает герой.')}</div><div class="card tight" style="margin-top:12px">${C.branch.map(b => `<div class="item press" data-b="${b.id}"><div class="ibox" style="--c:#00B8D9">${I(b.icon, 18)}</div><div class="grow"><b>${esc(LT(b.title))}</b><div class="small">${LVL_NAMES[b.level - 1]}</div></div>${I('right', 18)}</div>`).join('')}</div>`;
  $$('[data-b]', l.body).forEach(x => x.onclick = () => branchPlay(C.branch.find(b => b.id === x.dataset.b)));
}
function branchPlay(b) {
  const l = openLayer(LT(b.title)); let node = 's', ru = false, steps = 0;
  const draw = () => {
    const n = b.nodes[node];
    l.body.innerHTML = `<div class="card sel" style="font-size:17px;line-height:1.6">${esc(n.t)}</div>${ru ? `<div class="card small">${esc(n.r)}</div>` : ''}
      <div class="row" style="gap:10px;margin:0 0 10px"><button class="small c-acc" id="tr">${ru ? t('Скрыть перевод') : t('Показать перевод')}</button>${TTS ? `<button class="small c-acc" id="sp">${I('volume', 13)} ${t('Прослушать')}</button>` : ''}</div>
      ${n.end ? `<div class="center"><div class="bigic" style="--c:${n.end === 'good' ? 'var(--ok)' : 'var(--warn)'}">${I(n.end === 'good' ? 'award' : 'repeat', 30)}</div><div class="h2">${n.end === 'good' ? t('Счастливый конец!') : t('Можно лучше — попробуйте другой путь')}</div><button class="btn" id="ag" style="max-width:280px">${t('Начать заново')}</button><button class="btn sec" id="ex" style="max-width:280px">${t('Готово')}</button></div>`
        : n.c.map((c, i) => `<button class="opt" data-c="${i}"><span>${esc(c.en)}${ru ? `<div class="small">${esc(c.ru)}</div>` : ''}</span></button>`).join('')}`;
    l.querySelector('#tr').onclick = () => { ru = !ru; draw(); };
    const sp = l.querySelector('#sp'); if (sp) sp.onclick = () => speak(n.t, .9);
    if (n.end) { if (n.end === 'good') { sfx('win'); confetti(); } qEvent('story'); l.querySelector('#ag').onclick = () => { node = 's'; draw(); }; l.querySelector('#ex').onclick = () => l.close(); return; }
    $$('[data-c]', l.body).forEach(x => x.onclick = () => { H.tap(); steps++; node = n.c[+x.dataset.c].next; draw(); });
  };
  draw();
}
