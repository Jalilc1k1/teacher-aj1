const UZ_MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
function fmtDay8() { const d = new Date(Date.now() + 5 * 3600e3); return LANG === 'uz' ? `${d.getUTCDate()}-${UZ_MON[d.getUTCMonth()]}` : LANG === 'en' ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }) : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }); }
// ================= v8: учёба — перевод по нажатию, дневник, история из слов, пробный IELTS, произношение, «я тогда и сейчас», визуальный словарь, сериал, фраза дня, план недели, вопрос дня =================
let _c8 = null;
function loadC8() { return _c8 || (_c8 = getJSON('content8.json?v=' + JV).catch(e => { _c8 = null; throw e; })); }
const dayIdx = n => ((todayNum() % n) + n) % n;
async function rewardGame(game, score, l) { try { const r = await U('game_done', { p_game: game, p_score: score }); setUser(r.user); if (r.xp && l) toast(`+${r.xp} XP · +${r.gems} 💎`, true); return r; } catch (e) { return null; } }

// ---------- 1. перевод по нажатию ----------
let _dict8 = null;
async function dict8() {
  if (_dict8) return _dict8; const d = {};
  try { if (!S.L) S.L = await loadLessons(); S.L.levels.forEach(lv => lv.chapters.forEach(c => c.words.forEach(w => { d[w.en.toLowerCase()] = d[w.en.toLowerCase()] || w.ru; }))); } catch (e) {}
  try { const C = await loadC7(); C.news.forEach(n => n.words.forEach(w => d[w[0].toLowerCase()] = d[w[0].toLowerCase()] || w[1])); C.verbs.forEach(v => { [v[0], ...v[1].split('/'), v[2]].forEach(f => d[f] = d[f] || v[3]); }); } catch (e) {}
  try { const C = await loadC8(); C.vis.forEach(th => th.w.forEach(w => d[w[1].toLowerCase()] = d[w[1].toLowerCase()] || (LANG === 'uz' ? w[3] : w[2]))); } catch (e) {}
  return (_dict8 = d);
}
function lookup(d, w) {
  w = w.toLowerCase().replace(/[’']s$/, '');
  const tries = [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ied$/, 'y'), w.replace(/ed$/, ''), w.replace(/ed$/, 'e'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/(.)\1ing$/, '$1'), w.replace(/(.)\1ed$/, '$1'), w.replace(/er$/, ''), w.replace(/est$/, ''), w.replace(/ly$/, '')];
  for (const x of tries) if (x && d[x]) return [x, d[x]];
  return null;
}
function tapify(el) {
  if (!el || el.dataset.tap) return; el.dataset.tap = 1;
  const walk = n => { [...n.childNodes].forEach(c => {
    if (c.nodeType === 3 && /[A-Za-z]/.test(c.nodeValue)) { const f = document.createElement('span'); f.innerHTML = esc(c.nodeValue).replace(/[A-Za-z][A-Za-z’']*/g, m => `<span class="tw">${m}</span>`); c.replaceWith(f); }
    else if (c.nodeType === 1 && !/^(BUTTON|INPUT|TEXTAREA)$/.test(c.tagName)) walk(c);
  }); };
  walk(el); el.classList.add('tapzone');
  el.addEventListener('click', async e => { const s = e.target.closest('.tw'); if (!s) return; H.tap(); $$('.tw.on', el).forEach(x => x.classList.remove('on')); s.classList.add('on'); wordPop(s.textContent); });
}
async function wordPop(w) {
  const d = await dict8(), r = lookup(d, w), base = r ? r[0] : w.toLowerCase();
  speak(base);
  const sh = openSheet(`<div class="row"><b class="grow" style="font-size:24px">${esc(base)}</b><button class="c-acc" id="sp">${I('volume', 22)}</button></div>
    <div style="font-size:18px;margin:6px 0 12px">${r ? esc(r[1]) : `<span class="sub">${t('Этого слова нет в словаре курса')}</span>`}</div>
    <div class="grid2" style="margin:0">${r ? `<button class="btn sec" id="add">${I('plus', 16)} ${t('В мои слова')}</button>` : '<span></span>'}${AI_ON() ? `<button class="btn sec" id="ai">${I('sparkle', 16)} ${t('Спросить ИИ')}</button>` : ''}</div>`);
  sh.querySelector('#sp').onclick = () => speak(base);
  const a = sh.querySelector('#add'); if (a) a.onclick = async () => { try { await U('word_add', { p_en: base, p_ru: r[1] }); toast(t('Добавлено в повторение'), true); sh.close(); } catch (e) { fail(e); } };
  const ai = sh.querySelector('#ai'); if (ai) ai.onclick = () => { sh.close(); wordExplain(base); };
}
const _newsRead8 = newsRead;
newsRead = function (n, done) { _newsRead8(n, done); const l = $$('.layer').pop(); if (l) { tapify(l.querySelector('.card.sel')); l.querySelector('.card.sel').insertAdjacentHTML('beforebegin', `<div class="small" style="margin:0 2px 6px">${t('Нажмите на любое слово, чтобы увидеть перевод')}</div>`); } };

// ---------- 2. дневник ----------
async function diaryPage() {
  const l = openLayer(t('Дневник на английском')); l.body.innerHTML = skel(3, 80);
  let r; try { r = await U('diary_get'); } catch (e) { l.close(); return fail(e); }
  const draw = () => {
    const td = r.today;
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><div class="row"><div class="grow"><b>${t('Сегодня')}, ${fmtDay8()}</b><div class="small" style="color:inherit;opacity:.85">${t('Напишите 3–5 предложений: что делали, что чувствуете, что планируете.')}</div></div><div class="center" style="gap:0"><b style="font-size:24px">${r.days}</b><span class="small" style="color:inherit;opacity:.85">${t('записей')}</span></div></div></div>
      <textarea id="dt" rows="6" placeholder="Today I…">${esc(td ? td.text : (localStorage.getItem('diaryDraft') || ''))}</textarea>
      <div class="grid2" style="margin:10px 0 0"><button class="btn sec" id="sv">${I('check', 18)} ${t('Сохранить')}</button><button class="btn" id="ck">${I('sparkle', 18)} ${t('Проверить с ИИ')}</button></div>
      <div id="fx">${td && td.fix ? `<div class="card aiout" style="margin:12px 0 0">${mdLite(td.fix)}</div>` : ''}</div>
      ${r.items.filter(x => !td || x.day !== r.items[0].day || !r.today).length ? `<div class="h" style="margin:18px 0 8px">${t('Прошлые записи')}</div>` + r.items.slice(td ? 1 : 0).map(x => `<details class="card" style="margin:0 0 8px"><summary class="row"><b class="grow">${x.day}</b><span class="small ellip" style="max-width:55%">${esc(x.text.slice(0, 40))}…</span></summary><div class="sel" style="margin-top:8px">${esc(x.text)}</div>${x.fix ? `<div class="aiout small" style="margin-top:8px">${mdLite(x.fix)}</div>` : ''}</details>`).join('') : ''}`;
    const ta = l.body.querySelector('#dt'); ta.oninput = () => localStorage.setItem('diaryDraft', ta.value);
    const save = async fix => { try { const r2 = await U('diary_save', { p_text: ta.value, p_fix: fix || null }); if (r2.first) { sfx('win'); toast(t('+10 XP за запись'), true); } setUser(r2.user); r = r2; localStorage.removeItem('diaryDraft'); draw(); } catch (e) { fail(e); } };
    l.body.querySelector('#sv').onclick = () => save(null);
    l.body.querySelector('#ck').onclick = async () => {
      if ((ta.value.match(/[A-Za-z']+/g) || []).length < 6) return toast(t('Напишите хотя бы пару предложений по-английски'));
      if (!AI_ON()) return save(null);
      const b = l.body.querySelector('#ck'); b.disabled = true; l.body.querySelector('#fx').innerHTML = `<div class="card" style="margin:12px 0 0">${aiDots()}</div>`;
      try { const a = await aiRun('diary', [{ r: 'u', t: ta.value }], ''); await save(a); } catch (e) { toast(aiErr(e)); b.disabled = false; l.body.querySelector('#fx').innerHTML = ''; }
    };
  };
  draw();
}

// ---------- 3. история из моих слов ----------
async function myStory() {
  if (!AI_ON()) return toast(aiErr({ code: 'ai_off' }));
  const l = openLayer(t('История из моих слов')); l.body.innerHTML = `<div class="card">${aiDots()}<div class="small">${t('ИИ пишет историю из ваших слов…')}</div></div>`;
  let words = [];
  try { const r = await U('words_due', { p_n: 8 }); words = r.items.map(x => x.en); } catch (e) {}
  if (words.length < 5) { if (!S.L) S.L = await loadLessons(); words = words.concat(shuffleArr(levelWords(Math.max(1, S.plv || 1))).slice(0, 8 - words.length).map(w => w.en)); }
  try {
    const a = await aiRun('story', [{ r: 'u', t: 'Write the story now.' }], words.join(', ')); if (!l.isConnected) return;
    const [story, qs] = a.split(/\n-{3,}\n/);
    l.body.innerHTML = `<div class="row" style="gap:6px;flex-wrap:wrap;margin:4px 0 10px">${words.map(w => `<span class="badge acc">${esc(w)}</span>`).join('')}</div>
      <div class="card sel" id="st" style="margin:0;font-size:16.5px;line-height:1.6">${mdLite(story)}</div>${qs ? `<div class="card" style="margin:12px 0 0"><b>${t('Вопросы')}</b><div class="small" style="margin-top:6px;color:var(--tx)">${mdLite(qs)}</div></div>` : ''}
      <div class="grid2" style="margin:12px 0 0"><button class="btn sec" id="pl">${I('volume', 18)} ${t('Слушать')}</button><button class="btn sec" id="pf">${I('award', 18)} ${t('В портфолио')}</button></div><button class="btn mt" id="ag">${I('refresh', 18)} ${t('Ещё история')}</button>`;
    tapify(l.body.querySelector('#st'));
    l.body.querySelector('#pl').onclick = () => speak(story.replace(/\*\*/g, ''), .9);
    l.body.querySelector('#pf').onclick = async () => { try { await U('portfolio_add', { p_kind: 'story', p_title: t('История из моих слов'), p_content: story }); toast(t('Сохранено в портфолио'), true); } catch (e) { fail(e); } };
    l.body.querySelector('#ag').onclick = () => { l.close(); myStory(); };
    rewardGame('story', 8);
  } catch (e) { l.close(); toast(aiErr(e)); }
}

// ---------- 4. пробный IELTS ----------
const bandFrom = (k, n) => [3, 4, 5, 5.5, 6, 6.5, 7, 8, 8.5][Math.round(k / n * 8)];
async function mockIelts() {
  const C7 = await loadC7().catch(fail); if (!C7) return;
  const l = openLayer(t('Пробный IELTS'));
  let hist = { items: [] }; try { hist = await U('mock_list'); } catch (e) {}
  const R = {};
  const intro = () => {
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b style="font-size:18px">${t('Пробный экзамен')}</b><div class="small" style="color:inherit;opacity:.88">${t('4 части: Reading, Listening, Writing, Speaking. Около 40 минут. Writing и Speaking оценивает ИИ. Лучше проходить раз в месяц.')}</div></div>
      ${AI_ON() ? '' : `<div class="card warn small">${t('ИИ не подключён — Writing и Speaking будут без оценки.')}</div>`}
      <button class="btn" id="go">${I('play', 18)} ${t('Начать')}</button>
      ${hist.items.length ? `<div class="h" style="margin:18px 0 8px">${t('Мои результаты')}</div><div class="card tight" style="margin:0">${hist.items.map(x => `<div class="item"><b class="grow">${x.day}</b><span class="small">R ${+x.r} · L ${+x.l} · W ${+x.w} · S ${+x.s}</span><span class="badge acc" style="margin-left:8px">${(+x.overall).toFixed(1)}</span></div>`).join('')}</div>` : ''}`;
    l.body.querySelector('#go').onclick = reading;
  };
  const quiz = (items, onEnd) => runPlayer({ mode: 'practice', exercises: items, requeue: false, onFinish: async m => { setTimeout(() => onEnd(items.length - m, items.length), 50); return { title: t('Верно {n} из {m}', { n: items.length - m, m: items.length }), summary: t('Переходим к следующей части'), icon: 'check' }; } });
  const reading = () => {
    const arts = shuffleArr(C7.news.filter(n => n.lv === 'B2')).slice(0, 2);
    l.body.innerHTML = `<div class="badge acc">Reading · 1/4</div><div class="sub" style="margin:8px 0">${t('Прочитайте два текста, затем ответьте на 6 вопросов.')}</div>${arts.map(a => `<div class="card sel" style="margin:0 0 10px;line-height:1.55"><b>${esc(a.title)}</b><div style="margin-top:6px">${esc(a.text)}</div></div>`).join('')}<button class="btn" id="nx">${t('К вопросам')}</button>`;
    tapify(l.body);
    l.body.querySelector('#nx').onclick = () => quiz(arts.flatMap(a => a.qs.map(q => ({ t: 'mcq', p: 'Reading', q: q.q, opts: q.opts, a: q.a }))), (k, n) => { R.r = bandFrom(k, n); listening(); });
  };
  const listening = () => {
    const a = shuffleArr(C7.news.filter(n => n.lv === 'B1'))[0]; let plays = 0;
    l.body.innerHTML = `<div class="badge acc">Listening · 2/4</div><div class="sub" style="margin:8px 0">${t('Прослушайте запись (можно 2 раза), затем ответьте на вопросы. Текст не показывается.')}</div>
      <div class="center" style="padding:20px 0"><button class="play" id="pl" style="width:84px;height:84px;border-radius:50%">${I('volume', 36)}</button><div class="small" id="pc">${t('Прослушиваний: {n}/2', { n: 0 })}</div></div><button class="btn" id="nx">${t('К вопросам')}</button>`;
    l.body.querySelector('#pl').onclick = () => { if (plays >= 2) return toast(t('Можно прослушать только 2 раза')); plays++; l.body.querySelector('#pc').textContent = t('Прослушиваний: {n}/2', { n: plays }); speak(a.text, .95); };
    l.body.querySelector('#nx').onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} quiz(a.qs.map(q => ({ t: 'mcq', p: 'Listening', q: q.q, opts: q.opts, a: q.a })), (k, n) => { R.l = bandFrom(k, n); writing(); }); };
  };
  const writing = () => {
    const task = shuffleArr(C7.essays)[0]; let left = 20 * 60;
    l.body.innerHTML = `<div class="row"><span class="badge acc">Writing · 3/4</span><span class="grow"></span><span class="badge warn" id="tm">20:00</span></div><div class="card" style="margin:10px 0"><b>${esc(task)}</b><div class="small">${t('Минимум 150 слов.')}</div></div><textarea id="wt" rows="12" placeholder="${t('Напишите эссе…')}"></textarea><div class="small" id="wc" style="margin:6px 2px"></div><button class="btn mt" id="nx">${t('Сдать')}</button>`;
    const ta = l.body.querySelector('#wt'); ta.oninput = () => l.body.querySelector('#wc').textContent = t('Слов: {n}', { n: (ta.value.match(/[A-Za-z']+/g) || []).length });
    const iv = setInterval(() => { left--; const e = l.body.querySelector('#tm'); if (!e) return clearInterval(iv); e.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; if (left <= 0) { clearInterval(iv); l.body.querySelector('#nx').click(); } }, 1000);
    l.body.querySelector('#nx').onclick = async () => {
      clearInterval(iv); const txt = ta.value.trim(); R.essay = txt; R.task = task;
      if (!AI_ON() || (txt.match(/[A-Za-z']+/g) || []).length < 30) { R.w = (txt.match(/[A-Za-z']+/g) || []).length < 30 ? 3 : null; R.wf = ''; return speaking(); }
      l.body.innerHTML = `<div class="card">${aiDots()}<div class="small">${t('ИИ проверяет эссе…')}</div></div>`;
      try { const j = JSON.parse((await aiRun('band_w', [{ r: 'u', t: txt }], task)).replace(/^```(json)?|```$/g, '')); R.w = +j.band || null; R.wf = j.feedback || ''; } catch (e) { R.w = null; R.wf = aiErr(e); }
      speaking();
    };
  };
  const speaking = () => {
    const qs = shuffleArr(C7.topics).slice(0, 3), ans = ['', '', '']; let i = 0;
    const draw = () => {
      l.body.innerHTML = `<div class="badge acc">Speaking · 4/4</div><div class="card" style="margin:10px 0"><div class="small">${t('Вопрос {n} из 3', { n: i + 1 })}</div><div class="row"><b class="grow" style="font-size:17px">${esc(qs[i])}</b><button class="c-acc" id="sp">${I('volume', 20)}</button></div></div>
        ${SR ? `<div class="center" style="padding:10px 0"><button class="play" id="mic" style="width:80px;height:80px;border-radius:50%">${I('mic', 34)}</button><div class="small" id="ms">${t('Говорите 30–60 секунд. Можно нажимать несколько раз.')}</div></div>` : ''}
        <textarea id="an" rows="4" placeholder="${t('Ваш ответ')}">${esc(ans[i])}</textarea><button class="btn mt" id="nx">${i < 2 ? t('Следующий вопрос') : t('Завершить экзамен')}</button>`;
      l.body.querySelector('#sp').onclick = () => speak(qs[i]); l.body.querySelector('#an').oninput = e => ans[i] = e.target.value;
      const mic = l.body.querySelector('#mic'); if (mic) mic.onclick = async () => { mic.classList.add('rec'); try { const s = await listen('en-US'); ans[i] = (ans[i] ? ans[i] + ' ' : '') + s; l.body.querySelector('#an').value = ans[i]; } catch (e) { l.body.querySelector('#ms').textContent = e.message; } mic.classList.remove('rec'); };
      l.body.querySelector('#nx').onclick = async () => { if (i < 2) { i++; return draw(); }
        const all = qs.map((q, k) => `Q${k + 1}: ${q}\nA: ${ans[k] || '(no answer)'}`).join('\n\n');
        if (!AI_ON() || ans.join(' ').split(/\s+/).length < 15) { R.s = ans.join(' ').split(/\s+/).length < 15 ? 3 : null; R.sf = ''; return finish(); }
        l.body.innerHTML = `<div class="card">${aiDots()}<div class="small">${t('ИИ оценивает ответы…')}</div></div>`;
        try { const j = JSON.parse((await aiRun('band_s', [{ r: 'u', t: all }], '')).replace(/^```(json)?|```$/g, '')); R.s = +j.band || null; R.sf = j.feedback || ''; } catch (e) { R.s = null; R.sf = aiErr(e); }
        finish(); };
    };
    draw();
  };
  const finish = async () => {
    const parts = [R.r, R.l, R.w, R.s].map(x => x == null ? 0 : x), ov = Math.round(parts.reduce((a, b) => a + b, 0) / 4 * 2) / 2;
    try { await U('mock_save', { p_r: R.r, p_l: R.l, p_w: R.w || 0, p_s: R.s || 0 }); } catch (e) {}
    l.body.innerHTML = `<div class="center" style="gap:6px;margin:10px 0 14px"><div class="small">${t('Ваш результат')}</div><div style="font-size:58px;font-weight:900">${ov.toFixed(1)}</div><div class="small">${t('Примерный балл IELTS')}</div></div>
      <div class="grid2" style="margin:0 0 12px">${[['Reading', R.r], ['Listening', R.l], ['Writing', R.w], ['Speaking', R.s]].map(([n, v]) => `<div class="stat"><span>${n}</span><b>${v == null ? '—' : (+v).toFixed(1)}</b></div>`).join('')}</div>
      ${R.wf ? `<div class="card" style="margin:0 0 10px"><b>Writing</b><div class="small" style="margin-top:4px;color:var(--tx)">${mdLite(R.wf)}</div></div>` : ''}${R.sf ? `<div class="card" style="margin:0 0 10px"><b>Speaking</b><div class="small" style="margin-top:4px;color:var(--tx)">${mdLite(R.sf)}</div></div>` : ''}
      <div class="small" style="text-align:center;margin-bottom:10px">${t('Это ориентир, а не официальный результат.')}</div>
      <div class="grid2" style="margin:0"><button class="btn sec" id="pf">${I('award', 18)} ${t('В портфолио')}</button><button class="btn" id="ok">${t('Готово')}</button></div>`;
    l.body.querySelector('#ok').onclick = () => l.close(); sfx('win');
    l.body.querySelector('#pf').onclick = async () => { try { await U('portfolio_add', { p_kind: 'mock', p_title: `IELTS mock: ${ov.toFixed(1)}`, p_content: `Reading ${R.r ?? '—'}, Listening ${R.l ?? '—'}, Writing ${R.w ?? '—'}, Speaking ${R.s ?? '—'}\n\n${R.task || ''}\n\n${R.essay || ''}` }); toast(t('Сохранено в портфолио'), true); } catch (e) { fail(e); } };
  };
  intro();
}

// ---------- 5. произношение по словам ----------
const normW = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
async function pronounce() {
  if (!SR) return toast(t('Распознавание речи недоступно на этом устройстве'));
  const C = await loadC8().catch(fail); if (!C) return;
  const list = shuffleArr(C.situ.map(x => x[2]).concat(C.dialogs.flat().map(x => x.replace(/^[AB]: /, '')))).slice(0, 10);
  const l = openLayer(t('Произношение')); let i = 0, total = 0;
  const draw = res => {
    const s = list[i];
    l.body.innerHTML = `<div class="row"><span class="badge acc">${i + 1}/${list.length}</span><span class="grow"></span><span class="small">${t('Средний результат')}: ${i ? Math.round(total / i) : 0}%</span></div>
      <div class="card" style="margin:12px 0;font-size:21px;line-height:1.5;text-align:center" id="sn">${res ? res.html : esc(s)}</div>
      ${res ? `<div class="center"><b style="font-size:30px" class="${res.p >= 80 ? 'c-ok' : res.p >= 50 ? 'c-warn' : 'c-bad'}">${res.p}%</b><div class="small">${t('Вы сказали')}: «${esc(res.heard)}»</div></div>` : `<div class="sub" style="text-align:center">${t('Послушайте и повторите. Зелёные слова — сказаны верно, красные — нет.')}</div>`}
      <div class="row" style="justify-content:center;gap:16px;margin:16px 0"><button class="play" id="pl">${I('volume', 26)}</button><button class="play" id="mic" style="width:80px;height:80px;border-radius:50%">${I('mic', 34)}</button></div>
      ${res ? `<button class="btn" id="nx">${i < list.length - 1 ? t('Дальше') : t('Готово')}</button>` : ''}`;
    l.body.querySelector('#pl').onclick = () => speak(s, .85);
    l.body.querySelector('#mic').onclick = async () => {
      const b = l.body.querySelector('#mic'); b.classList.add('rec');
      try { const heard = await listen('en-US'), hw = new Set(normW(heard)), words = s.split(/\s+/);
        let ok = 0; const html = words.map(w => { const n = normW(w)[0]; const good = !n || hw.has(n); if (good) ok++; return `<span style="color:${good ? 'var(--ok)' : 'var(--bad)'};font-weight:${good ? 600 : 800}">${esc(w)}</span>`; }).join(' ');
        const p = Math.round(ok / words.length * 100); sfx(p >= 80 ? 'ok' : 'bad'); draw({ html, p, heard }); l._p = p;
      } catch (e) { toast(e.message); b.classList.remove('rec'); }
    };
    const nx = l.body.querySelector('#nx'); if (nx) nx.onclick = async () => { total += l._p || 0; i++; if (i < list.length) return draw(); const avg = Math.round(total / list.length); await rewardGame('pron', Math.round(avg / 6), true);
      l.body.innerHTML = `<div class="center" style="min-height:60vh"><div class="bigic pop" style="--c:var(--ok)">${I('mic', 36)}</div><h1 class="h1">${avg}%</h1><div class="sub">${t('Средняя точность произношения')}</div><button class="btn" style="max-width:300px" onclick="$$('.layer').pop().close()">${t('Готово')}</button></div>`; };
  };
  draw();
}

// ---------- 6. «Я месяц назад и сейчас» ----------
const SNAP_TEXT = 'My name is ___. I am learning English because it opens new doors. Every day I study a little, and I can already talk about my work, my family and my plans for the future.';
async function voiceSnaps() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('Запись голоса недоступна на этом устройстве'));
  const l = openLayer(t('Я тогда и сейчас')); let r = { items: [] };
  const audio = new Audio();
  const play = async id => { try { const g = await U('voice_snap_get', { p_id: id }); audio.src = g.audio; audio.play(); } catch (e) { fail(e); } };
  const draw = () => {
    const it = r.items, first = it[0], lastI = it[it.length - 1];
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Слушайте свой прогресс')}</b><div class="small" style="color:inherit;opacity:.88">${t('Раз в месяц читайте вслух один и тот же текст. Через пару месяцев сравните первую и последнюю запись — разница удивит.')}</div></div>
      <div class="card sel" style="margin:0 0 12px;font-size:17px;line-height:1.55">${esc(SNAP_TEXT)}</div>
      <button class="btn" id="rec">${I('mic', 18)} ${t('Записать (до 40 секунд)')}</button>
      ${it.length >= 2 ? `<div class="grid2" style="margin:12px 0 0"><button class="btn sec" data-p="${first.id}">${I('play', 16)} ${t('Первая')} · ${first.day}</button><button class="btn sec" data-p="${lastI.id}">${I('play', 16)} ${t('Последняя')} · ${lastI.day}</button></div>` : ''}
      ${it.length ? `<div class="h" style="margin:16px 0 8px">${t('Все записи')}</div><div class="card tight" style="margin:0">${it.slice().reverse().map(x => `<div class="item press" data-p="${x.id}"><span class="c-acc">${I('play', 18)}</span><b class="grow">${x.day}</b></div>`).join('')}</div>` : ''}`;
    $$('[data-p]', l.body).forEach(b => b.onclick = () => play(+b.dataset.p));
    l.body.querySelector('#rec').onclick = async () => {
      const b = l.body.querySelector('#rec'); let rc;
      try { rc = await recordAudio(40); } catch (e) { return toast(t('Нет доступа к микрофону')); }
      b.classList.add('danger'); b.innerHTML = `${I('stop', 18)} ${t('Остановить')}`;
      b.onclick = async () => { const blob = await rc.stop(); b.disabled = true; try { r = await U('voice_snap_add', { p_audio: await blobToData(blob) }); toast(t('Записано'), true); draw(); } catch (e) { fail(e); b.disabled = false; } };
      rc.done.then(async blob => { if (!b.disabled && b.isConnected) b.click(); });
    };
  };
  try { r = await U('voice_snaps_list'); } catch (e) {}
  l.onclose = () => audio.pause(); draw();
}

// ---------- 7, 21. визуальный словарь и «Угадай по картинке» ----------
async function visualDict() {
  const C = await loadC8().catch(fail); if (!C) return;
  const l = openLayer(t('Визуальный словарь'));
  l.body.innerHTML = `<div class="sub">${t('Слова по темам с картинками. Нажмите на слово, чтобы послушать.')}</div><button class="btn sec mt" id="qz">${I('target', 18)} ${t('Угадай по картинке')}</button>
    <div class="grid2" style="margin:12px 0 0">${C.vis.map(th => `<button class="tile press" data-th="${th.id}" style="min-height:90px"><div style="font-size:30px">${th.icon}</div><b>${esc(LT(th.title))}</b></button>`).join('')}</div>`;
  l.body.querySelector('#qz').onclick = () => pictureQuiz(C.vis.flatMap(th => th.w));
  $$('[data-th]', l.body).forEach(b => b.onclick = () => {
    const th = C.vis.find(x => x.id === b.dataset.th), l2 = openLayer(LT(th.title));
    l2.body.innerHTML = `<div class="vgrid">${th.w.map((w, i) => `<button class="vcell press" data-i="${i}"><div class="e">${w[0]}</div><b>${esc(w[1])}</b><span class="small">${esc(LANG === 'uz' ? w[3] : w[2])}</span></button>`).join('')}</div>
      <div class="grid2" style="margin:12px 0 0"><button class="btn" id="qz">${I('target', 18)} ${t('Проверить себя')}</button><button class="btn sec" id="add">${I('plus', 18)} ${t('Все в повторение')}</button></div>`;
    $$('[data-i]', l2.body).forEach(c => c.onclick = () => { speak(th.w[+c.dataset.i][1]); c.classList.add('on'); setTimeout(() => c.classList.remove('on'), 600); });
    l2.body.querySelector('#qz').onclick = () => pictureQuiz(th.w);
    l2.body.querySelector('#add').onclick = async () => { try { await U('words_seed', { p_words: th.w.map(w => ({ en: w[1], ru: LANG === 'uz' ? w[3] : w[2] })) }); toast(t('Добавлено в повторение'), true); } catch (e) { fail(e); } };
  });
}
function pictureQuiz(pool) {
  const pick = shuffleArr(pool).slice(0, 10);
  const ex = pick.map(w => { const opts = shuffleArr([w[1], ...shuffleArr(pool.filter(x => x[1] !== w[1])).slice(0, 3).map(x => x[1])]); return { t: 'mcq', p: 'Что на картинке?', q: w[0], opts, a: opts.indexOf(w[1]), say: w[1] }; });
  runPlayer({ mode: 'practice', exercises: ex, requeue: false, onFinish: async m => practiceResult('picture', 10 - m, t('Верно {n} из 10', { n: 10 - m }), t('Визуальный словарь')) });
}

// ---------- 8. сериал ----------
const SERIES_START = '2026-12-14';
async function seriesPage() {
  const C = await loadC8().catch(fail); if (!C) return;
  const open = Math.max(1, Math.min(C.series.length, Math.floor((todayNum() - dayNum(SERIES_START)) / 7) + 2));
  const read = JSON.parse(localStorage.getItem('seriesRead') || '[]');
  const l = openLayer('Silk Road Office');
  l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b style="font-size:18px">${t('Сериал на английском')}</b><div class="small" style="color:inherit;opacity:.88">${t('История Дилнозы, которая начинает работать в международной компании. Новая серия — каждую неделю.')}</div></div>
    <div class="card tight" style="margin:0">${C.series.map(e => e.n <= open ? `<div class="item press" data-e="${e.n}"><div class="ibox" style="--c:${read.includes(e.n) ? 'var(--ok)' : 'var(--acc)'}">${read.includes(e.n) ? I('check', 18) : e.n}</div><b class="grow">${esc(e.title)}</b><span class="chev">${I('right', 18)}</span></div>`
      : `<div class="item" style="opacity:.5"><div class="ibox" style="--c:var(--tx3)">${I('lock', 16)}</div><b class="grow">${t('Серия {n}', { n: e.n })}</b><span class="small">${t('откроется через {d} дн.', { d: dayNum(SERIES_START) + (e.n - 2) * 7 - todayNum() })}</span></div>`).join('')}</div>`;
  $$('[data-e]', l.body).forEach(b => b.onclick = () => {
    const e = C.series.find(x => x.n === +b.dataset.e), l2 = openLayer(e.title);
    l2.body.innerHTML = `<div class="row" style="gap:8px;margin:4px 0 10px"><button class="btn sm sec" id="pl">${I('volume', 15)} ${t('Слушать')}</button><button class="btn sm ghost" id="st">${I('stop', 15)}</button></div>
      <div class="small" style="margin:0 2px 6px">${t('Нажмите на любое слово, чтобы увидеть перевод')}</div><div class="card sel" id="tx" style="margin:0;font-size:16.5px;line-height:1.6">${esc(e.text)}</div><button class="btn mt" id="qz">${I('check', 18)} ${t('Ответить на вопросы')}</button>`;
    tapify(l2.body.querySelector('#tx'));
    l2.body.querySelector('#pl').onclick = () => speak(e.text, .9); l2.body.querySelector('#st').onclick = () => { try { speechSynthesis.cancel(); } catch (x) {} }; l2.onclose = () => { try { speechSynthesis.cancel(); } catch (x) {} };
    l2.body.querySelector('#qz').onclick = () => { try { speechSynthesis.cancel(); } catch (x) {} runPlayer({ mode: 'practice', exercises: e.qs.map(q => ({ t: 'mcq', p: 'Ответьте по тексту', q: q.q, opts: q.opts, a: q.a })), requeue: false,
      onFinish: async m => { if (!read.includes(e.n)) { read.push(e.n); localStorage.setItem('seriesRead', JSON.stringify(read)); } return practiceResult('series', (3 - m) * 4, t('Верно {n} из 3', { n: 3 - m }), t('Следующая серия — через неделю.')); } }); };
  });
}

// ---------- 9. фраза-ситуация дня ----------
async function situationDay() {
  const C = await loadC8().catch(fail); if (!C) return;
  const i = dayIdx(C.situ.length), s = C.situ[i];
  const l = openLayer(t('Фраза дня'));
  const draw = (shown, res) => {
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><div class="small" style="color:inherit;opacity:.85">${t('Ситуация')}</div><b style="font-size:19px">${esc(LANG === 'uz' ? s[1] : s[0])}</b><div class="small" style="color:inherit;opacity:.85;margin-top:6px">${t('Как вы скажете это по-английски? Подумайте, потом откройте ответ.')}</div></div>
      ${shown ? `<div class="card" style="margin:0 0 12px;font-size:19px;text-align:center"><b>${esc(s[2])}</b></div>
        <div class="row" style="justify-content:center;gap:16px;margin:10px 0"><button class="play" id="pl">${I('volume', 26)}</button>${SR ? `<button class="play" id="mic" style="width:76px;height:76px;border-radius:50%">${I('mic', 32)}</button>` : ''}</div>
        ${res ? `<div class="center"><b class="${res.p >= 70 ? 'c-ok' : 'c-warn'}" style="font-size:26px">${res.p}%</b><div class="small">«${esc(res.heard)}»</div></div>` : `<div class="small" style="text-align:center">${t('Нажмите на микрофон и повторите')}</div>`}`
      : `<button class="btn" id="sh">${I('eye', 18)} ${t('Показать ответ')}</button>`}
      <div class="h" style="margin:18px 0 8px">${t('Прошлые фразы')}</div><div class="card tight" style="margin:0">${[1, 2, 3, 4, 5, 6].map(k => C.situ[(i - k + C.situ.length) % C.situ.length]).map(x => `<div class="item press" data-say="${esc(x[2])}"><div class="grow"><div class="small">${esc(LANG === 'uz' ? x[1] : x[0])}</div><b>${esc(x[2])}</b></div><span class="c-acc">${I('volume', 18)}</span></div>`).join('')}</div>`;
    const sh = l.body.querySelector('#sh'); if (sh) sh.onclick = () => { draw(true); speak(s[2], .9); };
    const pl = l.body.querySelector('#pl'); if (pl) pl.onclick = () => speak(s[2], .9);
    const mic = l.body.querySelector('#mic'); if (mic) mic.onclick = async () => { mic.classList.add('rec'); try { const h = await listen('en-US'), hw = new Set(normW(h)), ws = normW(s[2]); const p = Math.round(ws.filter(w => hw.has(w)).length / ws.length * 100); draw(true, { p, heard: h }); if (p >= 70 && localStorage.getItem('situ' + todayNum()) !== '1') { localStorage.setItem('situ' + todayNum(), '1'); rewardGame('situation', 6, true); } } catch (e) { toast(e.message); mic.classList.remove('rec'); } };
    $$('[data-say]', l.body).forEach(b => b.onclick = () => speak(b.dataset.say, .9));
  };
  draw(false);
}

// ---------- 10. план недели от ИИ ----------
const weekKey = () => 'aiplan_' + Math.floor((todayNum() - 3) / 7);
function planGet() { try { return JSON.parse(localStorage.getItem(weekKey()) || 'null'); } catch (e) { return null; } }
async function weekPlan(force) {
  const l = openLayer(t('План недели'));
  let p = planGet();
  const DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], DR = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], today = (new Date(Date.now() + 5 * 3600e3).getUTCDay() + 6) % 7;
  const draw = () => {
    if (!p) { l.body.innerHTML = `<div class="center" style="padding:40px 10px"><div class="bigic">${I('calendar', 34)}</div><b>${t('Личный план на неделю')}</b><div class="sub">${t('ИИ посмотрит на ваши ошибки и прогресс и разложит занятия по дням.')}</div><button class="btn" id="mk" style="max-width:300px">${I('sparkle', 18)} ${t('Составить план')}</button></div>`;
      l.body.querySelector('#mk').onclick = make; return; }
    l.body.innerHTML = p.days.map((d, k) => `<div class="card" style="margin:0 0 10px;${k === today ? 'border-color:var(--acc)' : ''}"><div class="row"><b class="grow">${t(DR[k])}${k === today ? ' · ' + t('сегодня') : ''}</b><span class="small">${d.tasks.filter((_, j) => p.done[k + ':' + j]).length}/${d.tasks.length}</span></div>
      ${d.tasks.map((x, j) => `<label class="row press" style="gap:10px;margin-top:8px;align-items:flex-start"><input type="checkbox" data-c="${k}:${j}" ${p.done[k + ':' + j] ? 'checked' : ''} style="width:20px;height:20px;flex:none;margin-top:2px"><span style="${p.done[k + ':' + j] ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(x)}</span></label>`).join('')}</div>`).join('') + `<button class="btn ghost" id="mk">${I('refresh', 16)} ${t('Составить заново')}</button>`;
    $$('[data-c]', l.body).forEach(c => c.onchange = () => { p.done[c.dataset.c] = c.checked; localStorage.setItem(weekKey(), JSON.stringify(p)); H.sel(); draw(); });
    l.body.querySelector('#mk').onclick = make;
  };
  const make = async () => {
    if (!AI_ON()) return toast(aiErr({ code: 'ai_off' }));
    l.body.innerHTML = `<div class="card">${aiDots()}<div class="small">${t('ИИ составляет план…')}</div></div>`;
    let info = ''; try { const w = await U('my_weak'); info = `Mistakes by type: ${JSON.stringify(w.types)}. Due mistakes: ${w.due}. `; } catch (e) {}
    const u = S.user; info += `Level ${u.level}, streak ${u.streak}, lessons done ${u.lessons_done}, daily goal ${u.daily_goal}, words due ${u.words_due}.`;
    try { const j = JSON.parse((await aiRun('plan', [{ r: 'u', t: info }], '')).replace(/^```(json)?|```$/g, '')); if (!j.days || j.days.length < 7) throw new Error(t('ИИ ответил в неверном формате. Попробуйте ещё раз.'));
      p = { days: j.days.slice(0, 7).map(d => ({ tasks: (d.tasks || []).slice(0, 4).map(String) })), done: {} }; localStorage.setItem(weekKey(), JSON.stringify(p)); draw(); }
    catch (e) { toast(e instanceof SyntaxError ? t('ИИ ответил в неверном формате. Попробуйте ещё раз.') : aiErr(e)); p = planGet(); draw(); }
  };
  draw(); if (force && !p) make();
}

// ---------- 14. вопрос дня голосом ----------
async function questionDay() { const C = await loadC7().catch(fail); if (!C) return; if (!AI_ON()) return toast(aiErr({ code: 'ai_off' })); speakAnswer(C.topics[dayIdx(C.topics.length)]); }
