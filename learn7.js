// ================= v7: учёба — машина времени, газета, письма, пары звуков, 150+ глаголов, разбор ошибок, поиск, карта, итоги года, отчёт =================
async function practiceResult(game, score, title, sub) {
  let extra = '';
  try { const r = await U('game_done', { p_game: game, p_score: score }); setUser(r.user); if (r.xp || r.gems) extra = `<div class="row" style="justify-content:center;gap:8px;margin-top:8px"><span class="badge warn">+${r.xp} XP</span><span class="badge acc">+${r.gems} ${I('gem', 12)}</span></div>`; } catch (e) {}
  qEvent('practice');
  return { title, summary: sub + extra, icon: 'award' };
}

// ---------- Машина времени ----------
function tenseItem(C, tk, mode) {
  const s = C.subj[Math.floor(Math.random() * C.subj.length)], v = C.tv[Math.floor(Math.random() * C.tv.length)];
  const S0 = s[0], third = !['I', 'You', 'We', 'They'].includes(S0), plural = ['You', 'We', 'They'].includes(S0);
  const sl = S0 === 'I' ? 'I' : S0.toLowerCase(); const [base, s3, past, pp, ing, ru, obj] = v;
  const be = S0 === 'I' ? 'am' : plural ? 'are' : 'is', was = plural ? 'were' : 'was', has = third ? 'has' : 'have';
  const T = {
    ps: { a: [S0, third ? s3 : base, obj, 'every day'], n: [S0, third ? "doesn't" : "don't", base, obj], q: [third ? 'Does' : 'Do', sl, base, obj + '?'] },
    pc: { a: [S0, be, ing, obj, 'now'], n: [S0, S0 === 'I' ? 'am not' : plural ? "aren't" : "isn't", ing, obj, 'now'], q: [be[0].toUpperCase() + be.slice(1), sl, ing, obj, 'now?'] },
    past: { a: [S0, past, obj, 'yesterday'], n: [S0, "didn't", base, obj, 'yesterday'], q: ['Did', sl, base, obj, 'yesterday?'] },
    fut: { a: [S0, 'will', base, obj, 'tomorrow'], n: [S0, "won't", base, obj, 'tomorrow'], q: ['Will', sl, base, obj, 'tomorrow?'] },
    pp: { a: [S0, has, 'already', pp, obj], n: [S0, has + "n't", pp, obj, 'yet'], q: [has[0].toUpperCase() + has.slice(1), sl, pp, obj, 'yet?'] },
    pastc: { a: [S0, was, ing, obj, 'at 5 pm yesterday'], n: [S0, was + "n't", ing, obj, 'at 5 pm yesterday'], q: [was[0].toUpperCase() + was.slice(1), sl, ing, obj, 'at 5 pm yesterday?'] }
  }[tk][mode];
  const pool = [base, s3, past, pp, ing, 'is', 'are', 'do', 'does', 'did', 'will', 'has', 'have', 'was', 'were', 'am'].filter(x => !T.includes(x));
  const extra = shuffleArr([...new Set(pool)]).slice(0, 2);
  const tn = C.tenses.find(x => x[0] === tk), mn = { a: t('утверждение'), n: t('отрицание'), q: t('вопрос') }[mode];
  return { t: 'order', p: 'Соберите предложение', q: `${tn[1]} · ${mn}: ${t(s[1])} / ${t(ru)} / ${obj}`, hint: t(tn[2]), words: shuffleArr(T.concat(extra)), a: T, say: T.join(' ') };
}
async function tenseMachine() {
  const C = await loadC7().catch(fail); if (!C) return;
  const l = openLayer(t('Машина времени'));
  const sel = new Set(JSON.parse(localStorage.getItem('tmSel') || '["ps","past","fut"]'));
  const draw = () => {
    l.body.innerHTML = `<div class="sub">${t('Выберите времена и соберите 12 предложений из блоков. Осторожно: 2 лишних блока!')}</div>
      <div class="card tight" style="margin-top:12px">${C.tenses.map(x => `<div class="item press" data-tk="${x[0]}"><div class="ibox" style="--c:${sel.has(x[0]) ? 'var(--ok)' : 'var(--tx3)'}">${sel.has(x[0]) ? I('check', 18) : I('clock', 18)}</div><div class="grow"><b>${x[1]}</b><div class="small">${t(x[2])} · ${x[3]}</div></div></div>`).join('')}</div>
      <button class="btn mt" id="go" ${sel.size ? '' : 'disabled'}>${I('play', 18)} ${t('Начать')}</button>`;
    $$('[data-tk]', l.body).forEach(b => b.onclick = () => { const k = b.dataset.tk; sel.has(k) ? sel.delete(k) : sel.add(k); localStorage.setItem('tmSel', JSON.stringify([...sel])); H.sel(); draw(); });
    l.body.querySelector('#go').onclick = () => {
      const ks = [...sel], ex = Array.from({ length: 12 }, (_, i) => tenseItem(C, ks[i % ks.length], i % 4 === 3 ? 'q' : i % 4 === 2 ? 'n' : 'a'));
      runPlayer({ mode: 'practice', exercises: shuffleArr(ex), requeue: false, onFinish: async m => practiceResult('tense', 12 - m, m ? t('Верно {n} из 12', { n: 12 - m }) : t('Идеально!'), t('Времена: {t}', { t: ks.map(k => C.tenses.find(x => x[0] === k)[1]).join(', ') })) });
    };
  };
  draw();
}

// ---------- AJ News ----------
async function newsPage() {
  const C = await loadC7().catch(fail); if (!C) return;
  const wk = Math.max(0, Math.floor((todayNum() - dayNum('2026-11-30')) / 7)), issue = wk % 5 + 1, lv = S.newsLv || 'A2';
  const l = openLayer('AJ News');
  const read = JSON.parse(localStorage.getItem('newsRead') || '[]');
  const draw = () => {
    const cur = C.news.filter(n => n.id.startsWith('n' + issue)), arch = C.news.filter(n => !n.id.startsWith('n' + issue));
    const card = n => `<div class="card press" data-n="${n.id}" style="margin:0 0 10px"><div class="row"><span class="badge ${n.lv === 'A2' ? 'ok' : n.lv === 'B1' ? 'acc' : 'warn'}">${n.lv}</span><span class="grow"></span>${read.includes(n.id) ? `<span class="c-ok">${I('checkc', 18)}</span>` : ''}</div><div class="h2" style="margin:8px 0 4px">${esc(n.title)}</div><div class="small ellip2">${esc(n.text.slice(0, 120))}…</div></div>`;
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 14px"><div class="small" style="color:inherit;opacity:.85">${t('Выпуск недели')} №${wk + 1}</div><b style="font-size:20px">${t('Новости на простом английском')}</b><div class="small" style="color:inherit;opacity:.85">${t('Каждую неделю — 3 статьи: A2, B1 и B2. Читайте, слушайте и отвечайте на вопросы.')}</div></div>
      ${cur.map(card).join('')}<div class="h" style="margin:18px 0 8px">${t('Архив')}</div>${arch.map(card).join('')}`;
    $$('[data-n]', l.body).forEach(b => b.onclick = () => newsRead(C.news.find(n => n.id === b.dataset.n), () => { if (!read.includes(b.dataset.n)) { read.push(b.dataset.n); localStorage.setItem('newsRead', JSON.stringify(read)); } draw(); }));
  };
  draw();
}
function newsRead(n, done) {
  const l = openLayer(n.title);
  let body = esc(n.text);
  n.words.slice().sort((a, b) => b[0].length - a[0].length).forEach(w => { const re = new RegExp('\\b(' + w[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+') + ')\\b', 'i'); body = body.replace(re, '<b class="c-acc">$1</b>'); });
  l.body.innerHTML = `<div class="row" style="gap:8px;margin:4px 0 10px"><span class="badge acc">${n.lv}</span><button class="btn sm sec" id="pl">${I('volume', 15)} ${t('Слушать')}</button><button class="btn sm ghost" id="st">${I('stop', 15)}</button></div>
    <div class="card sel" style="margin:0;font-size:16.5px;line-height:1.6">${body}</div>
    <div class="h" style="margin:16px 0 8px">${t('Слова статьи')}</div><div class="card tight" style="margin:0">${n.words.map(w => `<div class="item press" data-w="${esc(w[0])}"><span class="c-acc">${I('volume', 16)}</span><b class="grow">${esc(w[0])}</b><span class="small">${esc(wTr(w))}</span></div>`).join('')}</div>
    <button class="btn mt" id="qz">${I('check', 18)} ${t('Ответить на вопросы')}</button>`;
  l.body.querySelector('#pl').onclick = () => speak(n.text, .9);
  l.body.querySelector('#st').onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  $$('[data-w]', l.body).forEach(b => b.onclick = () => speak(b.dataset.w));
  l.onclose = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  l.body.querySelector('#qz').onclick = () => {
    try { speechSynthesis.cancel(); } catch (e) {}
    U('words_seed', { p_words: n.words.map(w => ({ en: w[0], ru: w[1] })) }).catch(() => {});
    runPlayer({ mode: 'practice', exercises: n.qs.map(q => ({ t: 'mcq', p: 'Ответьте по тексту', q: q.q, opts: q.opts, a: q.a })), requeue: false,
      onFinish: async m => { done && done(); return practiceResult('news', (3 - m) * 4, m ? t('Верно {n} из 3', { n: 3 - m }) : t('Всё верно!'), t('Слова статьи добавлены в повторение.')); } });
  };
}

// ---------- шаблоны писем ----------
async function lettersList() {
  const C = await loadC7().catch(fail); if (!C) return;
  const l = openLayer(t('Шаблоны писем'));
  l.body.innerHTML = `<div class="sub">${t('Готовые письма на английском: заполните поля — и письмо готово. Можно проверить его с ИИ.')}</div><div class="card tight" style="margin-top:12px">${C.letters.map(x => `<div class="item press" data-l="${x.id}"><div class="ibox" style="--c:#00B8D9">${I(x.icon, 20)}</div><b class="grow">${esc(LT(x.title))}</b><span class="chev">${I('right', 18)}</span></div>`).join('')}</div>`;
  $$('[data-l]', l.body).forEach(b => b.onclick = () => letterFill(C.letters.find(x => x.id === b.dataset.l)));
}
function letterFill(x) {
  const LK = { position: 'Должность', name: 'Кому (имя)', where: 'Где увидели вакансию', years: 'Опыт (лет)', field: 'Сфера работы', skills: 'Ваши навыки', company: 'Компания', achievement: 'Ваше достижение', me: 'Ваше имя', order: 'Номер заказа', item: 'Товар', date: 'Дата', problem: 'Проблема', want: 'Что вы хотите', dates: 'Даты', room: 'Тип номера', nights: 'Сколько ночей', question: 'Вопрос', for: 'За что спасибо', feeling: 'Ваши чувства', detail: 'Подробность', action: 'Что сделал человек', plan: 'План', time: 'Время', task: 'Задание', reason: 'Причина', done: 'Что уже сделано', deadline: 'Срок', day: 'День', ask: 'Что спросить', promise: 'Обещание', event: 'Событие', place: 'Место', adj: 'Какой вы', role: 'Профессия', langs: 'Языки', goal: 'Цель' };
  const keys = []; x.text.replace(/\{\{(\w+)\|([^}]*)\}\}/g, (m, k, h) => { if (!keys.find(z => z[0] === k)) keys.push([k, h]); });
  const vals = JSON.parse(localStorage.getItem('letter_' + x.id) || '{}');
  const l = openLayer(LT(x.title));
  const fill = () => x.text.replace(/\{\{(\w+)\|([^}]*)\}\}/g, (m, k, h) => vals[k] || h);
  const prev = () => { l.body.querySelector('#pv').innerHTML = esc(x.text).replace(/\{\{(\w+)\|([^}]*)\}\}/g, (m, k, h) => `<b class="${vals[k] ? 'c-ok' : 'c-acc'}">${esc(vals[k] || h)}</b>`).replace(/\n/g, '<br>'); };
  l.body.innerHTML = `<div class="sub">${t('Замените синие части своими словами (по-английски).')}</div>
    ${keys.map(([k, h]) => `<label>${LK[k] ? t(LK[k]) : esc(h)}</label><input data-k="${k}" value="${esc(vals[k] || '')}" placeholder="${esc(h)}">`).join('')}
    <div class="h" style="margin:16px 0 8px">${t('Готовое письмо')}</div><div class="card sel" id="pv" style="margin:0;line-height:1.55"></div>
    <div class="grid2" style="margin:12px 0 0"><button class="btn sec" id="cp">${I('copy', 18)} ${t('Копировать')}</button><button class="btn" id="ai">${I('sparkle', 18)} ${t('Проверить с ИИ')}</button></div>`;
  $$('[data-k]', l.body).forEach(i => i.oninput = () => { vals[i.dataset.k] = i.value.trim(); localStorage.setItem('letter_' + x.id, JSON.stringify(vals)); prev(); });
  l.body.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(fill()); toast(t('Скопировано'), true); } catch (e) { toast(t('Не удалось скопировать')); } qEvent('practice'); };
  l.body.querySelector('#ai').onclick = () => { if (!AI_ON()) return toast(aiErr({ code: 'ai_off' })); essayWrite(x.kind, 'letter', fill()); };
  prev();
}

// ---------- минимальные пары ----------
async function pairsSounds() {
  if (!needTTS()) return;
  const C = await loadC7().catch(fail); if (!C) return;
  const ex = shuffleArr(C.pairs).slice(0, 12).map(p => { const k = Math.random() < .5 ? 0 : 1; return { t: 'listen', p: 'Какое слово прозвучало?', say: p[k], opts: [`${p[0]} — ${p[2]}`, `${p[1]} — ${p[3]}`], a: k }; });
  runPlayer({ mode: 'practice', exercises: ex, requeue: false, onFinish: async m => practiceResult('pairs', 12 - m, t('Верно {n} из 12', { n: 12 - m }), t('Похожие звуки: ship/sheep, think/sink, live/leave…')) });
}

// ---------- 150+ неправильных глаголов ----------
async function verbs150() {
  const C = await loadC7().catch(fail); if (!C) return;
  const l = openLayer(t('Неправильные глаголы'));
  let lv = +(localStorage.getItem('v150lv') || 1), q = '';
  const draw = () => {
    const list = C.verbs.filter(v => (lv === 0 || v[5] === lv) && (!q || v[0].includes(q) || v[3].includes(q) || v[4].includes(q)));
    l.body.innerHTML = `<div class="seg" style="margin:4px 0 10px">${[[1, 'Базовые'], [2, 'Средние'], [3, 'Продвинутые'], [0, 'Все']].map(([k, n]) => `<button class="${lv === k ? 'on' : ''}" data-lv="${k}">${t(n)}</button>`).join('')}</div>
      <input id="vq" placeholder="${t('Поиск глагола…')}" value="${esc(q)}" autocapitalize="off">
      <div class="grid2" style="margin:10px 0"><button class="btn" id="tr">${I('play', 18)} ${t('Тренировка')}</button><button class="btn sec" id="sp">${I('volume', 18)} ${t('Слушать все')}</button></div>
      <div class="small" style="margin:0 2px 6px">${t('Глаголов: {n}', { n: list.length })}</div>
      <div class="card tight" style="margin:0">${list.map(v => `<div class="item press" data-v="${v[0]}"><div class="grow"><b>${v[0]} · ${v[1]} · ${v[2]}</b><div class="small">${esc(LANG === 'uz' ? v[4] : v[3])}</div></div><span class="c-acc">${I('volume', 18)}</span></div>`).join('')}</div>`;
    $$('[data-lv]', l.body).forEach(b => b.onclick = () => { lv = +b.dataset.lv; localStorage.setItem('v150lv', lv); H.sel(); draw(); });
    const vq = l.body.querySelector('#vq'); vq.oninput = () => { q = vq.value.trim().toLowerCase(); const p = vq.selectionStart; draw(); const n = l.body.querySelector('#vq'); n.focus(); n.setSelectionRange(p, p); };
    $$('[data-v]', l.body).forEach(b => b.onclick = () => { const v = C.verbs.find(x => x[0] === b.dataset.v); speak(`${v[0]}, ${v[1].replace('/', ', ')}, ${v[2]}`, .85); });
    l.body.querySelector('#sp').onclick = () => speak(list.slice(0, 20).map(v => `${v[0]}, ${v[1].replace('/', ', ')}, ${v[2]}`).join('. '), .85);
    l.body.querySelector('#tr').onclick = () => {
      const pool = list.length >= 4 ? list : C.verbs, pick = shuffleArr(pool).slice(0, 12);
      const ex = pick.map((v, i) => {
        const form = i % 2 ? 2 : 1, right = v[form], name = form === 1 ? 'Past Simple' : 'Past Participle (V3)';
        if (i % 3 === 2 && !right.includes('/')) return { t: 'type', p: 'Напишите форму', q: `${v[0]} (${LANG === 'uz' ? v[4] : v[3]}) → ${name}`, a: right, say: `${v[0]}, ${v[1].replace('/', ', ')}, ${v[2]}` };
        const opts = shuffleArr([...new Set([right, v[0] + 'ed', form === 1 ? v[2] : v[1], shuffleArr(C.verbs)[0][form]])].filter(Boolean)).slice(0, 4);
        if (!opts.includes(right)) opts[0] = right;
        return { t: 'mcq', p: 'Выберите форму', q: `${v[0]} → ${name}`, opts, a: opts.indexOf(right), say: `${v[0]}, ${v[1].replace('/', ', ')}, ${v[2]}` };
      });
      runPlayer({ mode: 'practice', exercises: ex, requeue: false, onFinish: async m => practiceResult('verbs', 12 - m, t('Верно {n} из 12', { n: 12 - m }), t('Повторяйте глаголы каждый день по 5 минут.')) });
    };
  };
  draw();
}

// ---------- Мой разбор ошибок ----------
const EX_NAMES = { mcq: 'Выбор ответа', listen: 'Аудирование', type: 'Перевод слова', dict: 'Диктант', match: 'Пары слов', order: 'Порядок слов', fix: 'Найди ошибку', trans: 'Перевод предложения', speak: 'Говорение', other: 'Другое' };
async function weakSpots() {
  const l = openLayer(t('Мой разбор ошибок')); l.body.innerHTML = skel(3, 90);
  try {
    if (!S.L) S.L = await loadLessons();
    const r = await U('my_weak'); if (!l.isConnected) return;
    if (!r.total) { l.body.innerHTML = `<div class="center" style="padding:60px 10px"><div class="bigic" style="--c:var(--ok)">${I('checkc', 34)}</div><b>${t('Ошибок пока нет')}</b><div class="sub">${t('Когда вы ошибаетесь в уроках, здесь появится разбор: какие темы и задания даются труднее всего.')}</div></div>`; return; }
    const types = Object.entries(r.types).sort((a, b) => b[1] - a[1]), mx = Math.max(...types.map(x => x[1]));
    const lvls = Object.entries(r.levels).sort((a, b) => b[1] - a[1]);
    const worst = types[0] && t(EX_NAMES[types[0][0]] || types[0][0]);
    l.body.innerHTML = `<div class="grid2" style="margin:4px 0 12px"><div class="stat"><span>${t('Всего ошибок')}</span><b class="c-bad">${r.total}</b></div><div class="stat"><span>${t('Повторить сегодня')}</span><b class="c-acc">${r.due}</b></div></div>
      <div class="card accent" style="margin:0 0 12px"><b>${t('Совет')}</b><div class="small" style="color:inherit;opacity:.9">${t('Труднее всего вам даётся: «{x}». Повторяйте ошибки каждый день — через 3 правильных ответа ошибка уходит из списка.', { x: worst })}</div></div>
      ${r.due ? `<button class="btn" onclick="reviewMistakes()">${I('repeat', 18)} ${t('Повторить ошибки ({n})', { n: r.due })}</button>` : ''}
      <div class="h" style="margin:16px 0 8px">${t('По типам заданий')}</div><div class="card" style="margin:0">${types.map(([k, n]) => `<div class="row" style="margin:6px 0"><span class="grow small" style="color:var(--tx)">${t(EX_NAMES[k] || k)}</span><b>${n}</b></div><div class="bar"><i style="width:${n / mx * 100}%;background:var(--bad)"></i></div>`).join('')}</div>
      ${lvls.length ? `<div class="h" style="margin:16px 0 8px">${t('По уровням')}</div><div class="card tight" style="margin:0">${lvls.map(([k, n]) => `<div class="item"><div class="ibox" style="--c:${LCOL[k] || 'var(--acc)'}">${k}</div><b class="grow">${S.L.levels[k - 1] ? S.L.levels[k - 1].name : k}</b><span class="badge bad">${n}</span></div>`).join('')}</div>` : ''}
      ${r.lessons.length ? `<div class="h" style="margin:16px 0 8px">${t('Уроки, которые стоит пройти ещё раз')}</div><div class="card tight" style="margin:0">${r.lessons.map(x => { const ls = lessonAt(x.id); return ls ? `<div class="item press" data-ls="${x.id}"><div class="ibox">${I('book', 18)}</div><div class="grow"><b>${t(ls.title)}</b><div class="small">${esc(ls.level_name)} · ${t('Глава')} ${ls.chapter}</div></div><span class="badge bad">${x.n}</span></div>` : ''; }).join('')}</div>` : ''}
      ${AI_ON() ? `<button class="btn sec mt" id="plan">${I('sparkle', 18)} ${t('Попросить ИИ составить план')}</button>` : ''}`;
    $$('[data-ls]', l.body).forEach(b => b.onclick = async () => { if (!PROG) await loadProgress(); lessonSheet(+b.dataset.ls); });
    const pl = l.body.querySelector('#plan'); if (pl) pl.onclick = () => {
      const msg = `Мои ошибки в приложении: ${types.map(([k, n]) => `${EX_NAMES[k] || k}: ${n}`).join(', ')}. Последние: ${r.recent.slice(0, 5).map(x => (x.ex.q || x.ex.say || '')).filter(Boolean).join(' | ')}. Составь мне короткий план занятий на неделю, чтобы исправить слабые места.`;
      const key = 'aichat_tutor'; const log = JSON.parse(localStorage.getItem(key) || '[]'); localStorage.setItem(key, JSON.stringify(log));
      aiChat('tutor'); setTimeout(() => { const ta = $('.layer:last-child #tx'); if (ta) { ta.value = msg; ta.closest('.lfoot').querySelector('#sd').click(); } }, 300);
    };
  } catch (e) { l.close(); fail(e); }
}

// ---------- поиск по приложению ----------
function searchAll() {
  const l = openLayer(t('Поиск'));
  l.body.innerHTML = `<input id="sq" placeholder="${t('Слово, урок, тема, игра…')}" autocapitalize="off" autocomplete="off" style="margin-top:4px"><div id="sr"><div class="sub" style="margin-top:14px">${t('Ищет по урокам, словам курса, грамматике, глаголам и разделам практики. Пишите по-английски или по-русски.')}</div></div>`;
  const inp = l.body.querySelector('#sq'); setTimeout(() => inp.focus(), 300);
  let idx = null;
  const build = async () => {
    if (!S.L) S.L = await loadLessons(); if (!S.X) S.X = await loadExtra().catch(() => null);
    const C = await loadC7().catch(() => null);
    const a = [];
    S.L.lessons.forEach(x => a.push({ k: 'lesson', id: x.id, s: (t(x.title) + ' ' + x.chapter_title + ' ' + x.level_name).toLowerCase(), n: t(x.title), d: `${x.level_name} · ${t('Глава')} ${x.chapter}: ${x.chapter_title}` }));
    const seen = new Set(); S.L.levels.forEach(lv => lv.chapters.forEach(c => c.words.forEach(w => { if (seen.has(w.en)) return; seen.add(w.en); a.push({ k: 'word', en: w.en, s: (w.en + ' ' + w.ru).toLowerCase(), n: w.en, d: w.ru + ' · ' + lv.name }); })));
    if (S.X) (S.X.grammar || []).forEach((g, i) => a.push({ k: 'gram', i, s: (g.title + ' ' + (g.sub || '')).toLowerCase(), n: g.title, d: t('Грамматика') }));
    if (C) C.verbs.forEach(v => a.push({ k: 'verb', s: (v[0] + ' ' + v[1] + ' ' + v[2] + ' ' + v[3]).toLowerCase(), n: `${v[0]} · ${v[1]} · ${v[2]}`, d: v[3], say: `${v[0]}, ${v[1]}, ${v[2]}` }));
    PRACT.forEach(([sec, list]) => list.forEach(([k, ic, n, d]) => a.push({ k: 'prac', id: k, ic, s: (t(n) + ' ' + t(d) + ' ' + n).toLowerCase(), n: t(n), d: t(sec) })));
    return a;
  };
  const run = async () => {
    const q = inp.value.trim().toLowerCase(), box = l.body.querySelector('#sr'); if (q.length < 2) return;
    idx = idx || await build();
    const res = idx.filter(x => x.s.includes(q)).sort((a, b) => (b.s.startsWith(q) - a.s.startsWith(q)) || a.s.length - b.s.length).slice(0, 60);
    const ic = { lesson: 'book', word: 'volume', gram: 'layers', verb: 'verb', prac: 'target' };
    box.innerHTML = res.length ? `<div class="card tight" style="margin-top:12px">${res.map((x, i) => `<div class="item press" data-r="${i}"><div class="ibox">${I(x.ic || ic[x.k], 18)}</div><div class="grow"><b>${esc(x.n)}</b><div class="small">${esc(x.d)}</div></div></div>`).join('')}</div>` : `<div class="sub" style="margin-top:14px">${t('Ничего не найдено')}</div>`;
    $$('[data-r]', box).forEach(b => b.onclick = async () => {
      const x = res[+b.dataset.r]; H.tap();
      if (x.k === 'lesson') { if (!PROG) await loadProgress(); lessonSheet(x.id); }
      else if (x.k === 'word') { speak(x.en); if (AI_ON()) wordExplain(x.en); }
      else if (x.k === 'verb') speak(x.say, .85);
      else if (x.k === 'gram') grammarTopic(S.X.grammar[x.i]);
      else if (x.k === 'prac') startPractice(x.id);
    });
  };
  let tm; inp.oninput = () => { clearTimeout(tm); tm = setTimeout(run, 200); };
}

// ---------- карта приключений ----------
async function adventureMap() {
  if (!PROG) await loadProgress().catch(() => {}); if (!PROG) return;
  const l = openLayer(t('Карта приключений'));
  const isl = ['🏝️', '🌴', '🏔️', '🌋', '🏰', '🗻', '🌆', '🚀'], W = 360, step = 150, Hh = step * 8 + 80;
  const pos = i => ({ x: i % 2 ? W * .7 : W * .3, y: Hh - 80 - i * step });
  let path = ''; for (let i = 0; i < 8; i++) { const p = pos(i); path += (i ? ` S ${(pos(i - 1).x + p.x) / 2 + (i % 2 ? 60 : -60)} ${p.y + step / 2}, ${p.x} ${p.y}` : `M ${p.x} ${p.y}`); }
  const cur = lvOf(PROG.next || 400);
  const nodes = S.L.levels.map((lv, i) => {
    let n = 0; for (let k = i * 50 + 1; k <= (i + 1) * 50; k++) if (PROG.stars[k]) n++;
    const p = pos(i), done = n === 50, here = i + 1 === cur;
    return `<g class="press" data-lv="${i + 1}" style="cursor:pointer"><circle cx="${p.x}" cy="${p.y}" r="46" fill="${done ? LCOL[i + 1] : 'var(--surface2)'}" stroke="${LCOL[i + 1]}" stroke-width="4" opacity="${n || here ? 1 : .55}"/>
      <text x="${p.x}" y="${p.y + 12}" text-anchor="middle" font-size="36">${isl[i]}</text>
      <text x="${p.x}" y="${p.y + 70}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--tx)">${lv.name}</text><text x="${p.x}" y="${p.y + 88}" text-anchor="middle" font-size="12" fill="var(--tx2)">${n}/50</text>
      ${here ? `<text x="${p.x + 40}" y="${p.y - 34}" font-size="30">${petEmoji()}</text>` : ''}</g>`;
  }).join('');
  l.body.innerHTML = `<div class="sub" style="text-align:center">${t('Каждый остров — уровень курса. Пройдите 50 уроков, чтобы открыть следующий.')}</div><svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:420px;display:block;margin:0 auto"><path d="${path}" fill="none" stroke="var(--line)" stroke-width="8" stroke-dasharray="2 14" stroke-linecap="round"/>${nodes}</svg>`;
  $$('[data-lv]', l.body).forEach(g => g.onclick = () => { S.lv = +g.dataset.lv; l.close(); go('learn'); });
  setTimeout(() => { const p = pos(cur - 1); l.body.scrollTop = Math.max(0, p.y / Hh * l.body.scrollHeight - 250); }, 60);
}

// ---------- итоги года ----------
async function wrappedYear(y) {
  y = y || (new Date(Date.now() + 5 * 3600e3).getUTCMonth() === 0 ? new Date().getUTCFullYear() - 1 : new Date().getUTCFullYear());
  const l = openLayer(t('Итоги {y} года', { y })); l.body.innerHTML = skel(2, 200);
  let r; try { r = await U('wrapped', { p_year: y }); } catch (e) { l.close(); return fail(e); }
  const MONN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const top = r.total_users ? Math.max(1, Math.round(r.rank / r.total_users * 100)) : 100;
  const slides = [
    ['#3E8BFF', 'sparkle', t('Ваш {y} год с английским', { y }), t('{n}, посмотрим, чего вы добились!', { n: r.first_name })],
    ['#2FBF71', 'book', `${r.lessons}`, t('уроков и тренировок пройдено · {x} XP', { x: r.xp })],
    ['#F5A524', 'flame', `${r.days}`, t('дней с занятиями. Лучшая серия — {n} дн. подряд', { n: r.best_streak })],
    ['#7B6CFF', 'calendar', r.top_month ? t(MONN[+r.top_month - 1]) : '—', t('ваш самый активный месяц') + (r.top_hour != null ? ' · ' + t('чаще всего вы учились в {h}:00', { h: r.top_hour }) : '')],
    ['#E0558A', 'brain', `${r.words}`, t('слов в повторении · {p} уроков на 3 звезды', { p: r.perfect })],
    ['#E9B949', 'trophy', t('Топ {p}%', { p: top }), t('среди учеников школы · место {r} из {n}', { r: r.rank, n: r.total_users })],
    ['#00B8D9', 'award', `${r.exams + r.events}`, t('экзаменов и ивентов · {w} побед в Wordle · {s} стикеров', { w: r.wordle, s: r.stickers })],
    ['#3E8BFF', 'rocket', t('Вперёд в {y}!', { y: y + 1 }), t('Новый год — новые уровни. Мы гордимся вами!')]
  ];
  let i = 0;
  const draw = () => {
    const [c, ic, big, sub] = slides[i];
    l.body.innerHTML = `<div class="wrapped" style="--c:${c}"><div class="row" style="gap:4px;margin-bottom:16px">${slides.map((_, k) => `<i style="flex:1;height:4px;border-radius:2px;background:${k <= i ? '#fff' : 'rgba(255,255,255,.3)'}"></i>`).join('')}</div>
      <div class="center pop" style="flex:1"><div class="bigic" style="--c:#fff;background:rgba(255,255,255,.18);width:96px;height:96px;border-radius:30px">${I(ic, 48)}</div><div style="font-size:${String(big).length > 8 ? 34 : 56}px;font-weight:900;letter-spacing:-1px;margin-top:10px">${esc(big)}</div><div style="font-size:17px;opacity:.92;max-width:300px">${esc(sub)}</div></div>
      <div class="row" style="gap:10px">${i ? `<button class="btn sec" id="pv" style="flex:1">${I('left', 18)}</button>` : ''}<button class="btn" id="nx" style="flex:3;background:#fff;color:${c}">${i < slides.length - 1 ? t('Дальше') : t('Готово')}</button></div></div>`;
    l.body.querySelector('#nx').onclick = () => { H.tap(); if (i < slides.length - 1) { i++; draw(); } else { confetti(); l.close(); } };
    const pv = l.body.querySelector('#pv'); if (pv) pv.onclick = () => { i--; draw(); };
    if (i === slides.length - 1) confetti();
  };
  draw(); localStorage.setItem('wrappedSeen' + y, '1');
}

// ---------- отчёт за месяц ----------
async function monthReport() {
  const l = openLayer(t('Отчёт за месяц')); l.body.innerHTML = skel(3, 80);
  try {
    const r = await U('report_month'); if (!l.isConnected) return;
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><div class="small" style="color:inherit;opacity:.85">${t('Последние 30 дней')}</div><b style="font-size:20px">${esc(r.first_name)} ${esc(r.last_name || '')}</b>${r.group ? `<div class="small" style="color:inherit;opacity:.85">${t('Группа')}: ${esc(r.group)}</div>` : ''}</div>
      <div class="grid2" style="margin:0 0 12px"><div class="stat"><span>${t('Уроков')}</span><b>${r.lessons}</b></div><div class="stat"><span>${t('Дней с занятиями')}</span><b class="c-ok">${r.days}/30</b></div>
        <div class="stat"><span>XP</span><b class="c-xp">${r.xp}</b></div><div class="stat"><span>${t('Серия')}</span><b class="c-fire">${r.streak}</b></div>
        <div class="stat"><span>${t('Курс пройден')}</span><b>${r.done_total}/400</b></div><div class="stat"><span>${t('Посещений по QR')}</span><b>${r.attend}</b></div></div>
      ${r.tests.length ? `<div class="h" style="margin:4px 0 8px">${t('Контрольные')}</div><div class="card tight" style="margin:0 0 12px">${r.tests.map(x => `<div class="item"><b class="grow">${esc(x.title)}</b><span class="badge ${x.score / x.total >= .7 ? 'ok' : 'warn'}">${x.score}/${x.total}</span></div>`).join('')}</div>` : ''}
      <div class="card" style="margin:0 0 12px"><b>${t('Оценка активности')}</b><div class="bar" style="margin:10px 0 6px"><i style="width:${Math.min(100, r.days / 30 * 100 * 1.5)}%;background:var(--ok)"></i></div><div class="small">${r.days >= 20 ? t('Отлично! Занимается почти каждый день.') : r.days >= 10 ? t('Хорошо, но можно чаще: цель — 20 дней в месяц.') : t('Мало занятий. Попробуйте хотя бы 10 минут в день.')}</div></div>
      ${r.parent ? `<button class="btn" id="snd" ${r.sent_today ? 'disabled' : ''}>${I('send', 18)} ${r.sent_today ? t('Отчёт сегодня уже отправлен') : t('Отправить родителю в Telegram')}</button>` : `<button class="btn sec" onclick="parentSheet()">${I('users', 18)} ${t('Подключить родителя')}</button>`}`;
    const s = l.body.querySelector('#snd'); if (s) s.onclick = async () => { s.disabled = true; try { await U('report_send'); toast(t('Отчёт отправлен'), true); s.textContent = t('Отчёт сегодня уже отправлен'); } catch (e) { fail(e); s.disabled = false; } };
  } catch (e) { l.close(); fail(e); }
}

// ---------- новые разделы в «Практике» ----------
PRACT.unshift(['ИИ и новое', [['ai', 'sparkle', 'ИИ-учитель', 'Чат, разговор, проверка', '#7B6CFF'], ['tense', 'clock', 'Машина времени', 'Собери предложение во времени', '#3E8BFF'],
  ['news', 'file', 'AJ News', 'Новости недели A2–B2', '#2FBF71'], ['letters', 'mail', 'Шаблоны писем', 'Email, резюме, жалоба', '#00B8D9'],
  ['pairs7', 'headphones', 'Минимальные пары', 'ship или sheep?', '#A77BFF'], ['weak', 'target', 'Мой разбор ошибок', 'Слабые места', '#F2545B']]]);
PRACT.forEach(([sec, list]) => { const v = list.find(x => x[0] === 'verbs'); if (v) { v[2] = 'Неправильные глаголы'; v[3] = '154 глагола, 3 уровня'; } });
const _gm = PRACT.find(x => x[0] === 'Игры'); if (_gm) _gm[1].unshift(['millionaire', 'trophy', 'Миллионер', '15 вопросов до победы', '#E9B949'], ['tower', 'layers', 'Башня', 'Игра на выживание', '#3E8BFF'],
  ['chain', 'link', 'Цепочка слов', 'Против компьютера', '#2FBF71'], ['emoji', 'smile', 'Эмодзи-загадки', 'Угадай слово', '#F5A524'], ['battle', 'target', 'Морской бой', 'Отвечай и стреляй', '#00B8D9']);
const _startPractice7 = startPractice;
startPractice = async function (k) {
  const m = { ai: aiHub, tense: tenseMachine, news: newsPage, letters: lettersList, pairs7: pairsSounds, weak: weakSpots, verbs: verbs150,
    millionaire, tower: towerGame, chain: chainGame, emoji: emojiGame, battle: battleGame }[k];
  if (!m) return _startPractice7(k);
  H.tap(); S.curPractice = k; if (!S.X) { try { S.X = await loadExtra(); } catch (e) {} }
  try { await m(); } catch (e) { fail(e); }
};
