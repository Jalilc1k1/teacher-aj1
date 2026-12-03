// ================= Учёба: главная, уровни, главы, урок =================
let PROG = null; // { stars: {id: n}, next }
async function loadProgress() {
  const [L, p] = await Promise.all([loadLessons(), U('progress_get')]);
  S.L = L; const base = ((p.start_level || 1) - 1) * 50 + 1; let next = 0;
  for (const x of L.lessons) if (x.id >= base && !p.stars[x.id]) { next = x.id; break; }
  if (!next) for (const x of L.lessons) if (!p.stars[x.id]) { next = x.id; break; }
  PROG = { stars: p.stars, next: next || 0, base };
  return PROG;
}
const lvOf = id => Math.floor((id - 1) / 50) + 1;
const lessonAt = id => S.L.lessons[id - 1];
const isOpen = id => S.user.role === 'teacher' || id <= PROG.base || id === PROG.next || !!PROG.stars[id] || !!PROG.stars[id - 1];
function recalcNext() { let n = 0; for (let i = PROG.base; i <= 400; i++) if (!PROG.stars[i]) { n = i; break; } if (!n) for (let i = 1; i <= 400; i++) if (!PROG.stars[i]) { n = i; break; } PROG.next = n; }

async function learn() {
  if (!PROG) V(skel(1, 90) + skel(1, 120) + skel(3));
  else drawLearn(true);
  try {
    await loadProgress();
    if (S.lv === null) S.lv = lvOf(PROG.next || 400);
    if (S.tab === 'learn') drawLearn(!!$('#lvls'));
    Promise.all([Promise.resolve(null), U('announcement_get').catch(() => null)]).then(([ev, an]) => { S.ev = ev; S.ann = an; if (S.tab === 'learn') { drawExtras(); maybeAnnounce(); } });
  } catch (e) { if (!PROG) V(`<div class="center" style="padding:60px 20px"><b>${esc(e.message)}</b><button class="btn sm" onclick="learn()">${t('Повторить')}</button></div>`); }
}
function drawLearn(keep) {
  const u = S.user, nx = PROG.next ? lessonAt(PROG.next) : null;
  const kinds = { words: 'Слова', review: 'Повторение', sentences: 'Предложения', test: 'Тест главы' };
  let h = `<div class="wrap row" style="margin:6px 0 4px"><div class="grow"><div class="sub">${t('Цель на сегодня')}: ${u.today}/${u.daily_goal} ${t('уроков')}</div><h1 class="h1">${t('Привет')}, ${esc(u.first_name)}</h1></div>${ring(u.today, u.daily_goal, 58, u.today >= u.daily_goal ? 'var(--ok)' : 'var(--acc)')}</div>`;
  if (!nx) h += `<div class="card accent"><div class="h2">${t('Курс пройден полностью')}</div><div class="sub">${t('Повторяйте уроки и тренируйтесь в разделе «Практика».')}</div></div>`;
  else h += `<div class="card accent press" onclick="lessonSheet(${nx.id})"><div class="row"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${IF('play', 18)}</div><div class="grow"><div class="small" style="color:inherit;opacity:.8">${t('Продолжить')} · ${esc(nx.level_name)}</div><b style="font-size:16px;display:block" class="ellip">${t('Глава')} ${nx.chapter}: ${esc(nx.chapter_title)} — ${t(nx.title)}</b></div>${I('right', 20)}</div></div>`;
  h += `<div id="extras2"></div><div id="extras"></div>`;
  h += `<div class="h" style="margin-bottom:6px">${t('Уровни')}</div><div class="lvls" id="lvls">${S.L.levels.map(l => {
    let n = 0; for (let i = (l.id - 1) * 50 + 1; i <= l.id * 50; i++) if (PROG.stars[i]) n++;
    return `<button class="lv press ${S.lv === l.id ? 'on' : ''}" style="--lc:${LCOL[l.id]}" onclick="S.lv=${l.id};H.sel();drawLearn(true)"><div class="n">${t('Уровень')} ${l.id}</div><b>${l.name}</b><div class="bar"><i style="width:${n * 2}%;background:${LCOL[l.id]}"></i></div><div class="small" style="margin-top:6px">${n}/50</div></button>`; }).join('')}</div>`;
  const lv = S.L.levels[S.lv - 1];
  lv.chapters.forEach((c, ci) => {
    const ids = [1, 2, 3, 4, 5].map(k => (S.lv - 1) * 50 + ci * 5 + k), got = ids.filter(i => PROG.stars[i]).length;
    h += `<div class="card chap"><div class="row"><div class="grow"><div class="small">${t('Глава')} ${ci + 1} · ${got}/5</div><div class="h2" style="margin:2px 0 0">${esc(c.title)}</div></div><button class="iconbtn press" onclick="vocab(${S.lv},${ci + 1})" aria-label="words">${I('book', 19)}</button></div>
      <div class="bar" style="margin:12px 0 6px"><i style="width:${got * 20}%;background:${LCOL[S.lv]}"></i></div>
      ${ids.map(id => { const l = lessonAt(id), st = PROG.stars[id] || 0, open = isOpen(id), cur = id === PROG.next && !st;
        return `<div class="lesson press ${st ? 'done' : cur ? 'cur' : open ? '' : 'lock'}" onclick="lessonSheet(${id})"><div class="st">${st ? I('check', 18, 2.4) : cur ? IF('play', 14) : open ? I('play', 15) : I('lock', 15)}</div><div class="grow"><b style="font-size:15px">${t(l.title)}</b><div class="small">${t(kinds[l.kind])} · ${l.exercises.length} ${t('заданий')}</div></div>${st ? stars(st) : cur ? `<span class="badge acc">${t('Сейчас')}</span>` : ''}</div>`; }).join('')}</div>`;
  });
  const m = $('#main'), y = m.scrollTop; V(h, true);
  m.scrollTop = keep ? y : (scrollMem.learn || 0);
  drawExtras(); drawExtras2();
}
function wordOfDay() {
  const pool = []; const maxLv = PROG ? Math.min(6, lvOf(PROG.next || 300)) : 1;
  S.L.levels.slice(0, maxLv).forEach(l => l.chapters.forEach(c => c.words.forEach(w => pool.push(w))));
  const day = Math.floor((Date.now() + 5 * 3600e3) / 864e5); return pool[(day * 7919) % pool.length];
}
const isSaved = en => (S.user.saved || []).some(x => x.en === en);
function drawExtras() {
  const el = $('#extras'); if (!el || !S.L) return; const u = S.user; let h = '';
  if (S.ann && S.ann.id && localStorage.getItem('annSeen') != S.ann.id) h += `<div class="card warn"><div class="row" style="align-items:flex-start"><div class="ibox" style="--c:var(--warn)">${I('bell', 20)}</div><div class="grow"><b>${t('Объявление учителя')}</b> <span class="small">${S.ann.at}</span><div class="sel" style="margin-top:4px;white-space:pre-wrap;font-weight:600">${esc(S.ann.text)}</div></div><button class="c-tx2" onclick="localStorage.setItem('annSeen',${S.ann.id});H.tap();drawExtras()">${I('x', 18)}</button></div></div>`;
  const tiles = [];
  if (u.spin_ready) tiles.push(`<button class="tile press" onclick="openWheel()"><div class="ibox" style="--c:var(--gold)">${I('wheel', 22)}</div><div><b>${t('Колесо удачи')}</b><div class="small">${t('Бесплатно раз в день')}</div></div></button>`);
  if (u.chests > 0) tiles.push(`<button class="tile press" onclick="openChest()"><div class="ibox" style="--c:var(--acc2)">${I('box', 22)}</div><div><b>${t('Сундуки')}: ${u.chests}</b><div class="small">${t('Откройте награду')}</div></div></button>`);
  const w = wordOfDay();
  tiles.push(`<button class="tile press" onclick="speak(${esc(JSON.stringify(w.en))})" style="${tiles.length % 2 ? '' : 'grid-column:span 2'}"><div class="row"><div class="ibox">${I('sparkle', 20)}</div><div class="small grow">${t('Слово дня')}</div><span class="c-acc">${I('volume', 20)}</span></div><div><b style="font-size:20px;margin-top:10px">${esc(w.en)}</b><div class="sub">${esc(w.ru)}</div></div></button>`);
  h += `<div class="tiles">${tiles.join('')}</div>`;
  const ev = S.ev;
  if (ev) {
    if (ev.active) h += `<div class="card"><div class="row"><div class="ibox" style="--c:#7FC8FF">${I('snow', 22)}</div><div class="grow"><b>${t('Зимний марафон')}</b><div class="small">${t('до')} ${ev.end} · ${t('пройдите {n} уроков', { n: ev.goal })}</div></div><b>${Math.min(ev.progress, ev.goal)}/${ev.goal}</b></div><div class="bar" style="margin-top:12px"><i style="width:${Math.min(100, ev.progress / ev.goal * 100)}%;background:#7FC8FF"></i></div>
      <div class="small" style="margin-top:8px">${t('Награда: 300 кристаллов и рамка «Снежная»')}</div>${ev.claimed ? `<div class="badge ok mt">${I('check', 13)} ${t('Награда получена')}</div>` : ev.progress >= ev.goal ? `<button class="btn mt" onclick="claimEvent()">${t('Забрать награду')}</button>` : ''}</div>`;
    else if (ev.days_to_start > 0 && ev.days_to_start <= 14) h += `<div class="card"><div class="row"><div class="ibox" style="--c:#7FC8FF">${I('snow', 22)}</div><div class="grow"><b>${t('Зимний марафон')}</b><div class="small">${t('Начнётся {d}. Награда: 300 кристаллов и рамка «Снежная»', { d: ev.start })}</div></div></div></div>`;
  }
  el.innerHTML = h + '<div id="evx"></div>'; drawEvx();
}
function maybeAnnounce() {
  const a = S.ann; if (!a || !a.id || S.user.role === 'teacher' || S.annShown || localStorage.getItem('annSeen') == a.id) return;
  if (S.tab !== 'learn' || $('.layer') || $('.sheet')) return; // не мешаем уроку или открытому окну
  S.annShown = true;
  const sh = openSheet(`<div class="bigic" style="--c:var(--warn);margin:4px auto 12px">${I('bell', 34)}</div><div class="h2" style="text-align:center">${t('Объявление учителя')}</div><div class="sub" style="text-align:center">${a.at}</div><div class="card sel" style="margin:14px 0;white-space:pre-wrap">${esc(a.text)}</div><button class="btn" id="ok">${t('Понятно')}</button>`,
    () => { localStorage.setItem('annSeen', a.id); drawExtras(); });
  sh.querySelector('#ok').onclick = () => sh.close();
}
async function claimEvent() { try { const r = await U('event_claim'); setUser(r.user); confetti(); toast(t('Награда получена'), true); learn(); } catch (e) { fail(e); } }

function lessonSheet(id) {
  const l = lessonAt(id), st = PROG.stars[id] || 0;
  if (!isOpen(id)) { H.warn(); return toast(t('Сначала пройдите предыдущие уроки')); }
  const kinds = { words: 'Новые слова и пары', review: 'Повторение, аудирование и письмо', sentences: 'Предложения и диктант', test: 'Проверка всей главы' };
  const sh = openSheet(`<div class="small">${esc(l.level_name)} · ${t('Глава')} ${l.chapter}: ${esc(l.chapter_title)}</div><div class="h2" style="font-size:21px;margin:4px 0 2px">${t(l.title)}</div><div class="sub">${t(kinds[l.kind])} · ${l.exercises.length} ${t('заданий')}</div>
    <div class="grid2" style="margin:16px 0"><div class="stat"><span>${t('Лучший результат')}</span><b>${st ? stars(st, 18) : '—'}</b></div><div class="stat"><span>${t('Награда')}</span><b style="font-size:17px">${st ? '+5 XP' : t('до') + ' 25 XP'}</b></div></div>
    <button class="btn" id="st">${st ? t('Пройти ещё раз') : t('Начать урок')}</button>`);
  sh.querySelector('#st').onclick = () => { sh.close(); startLesson(id); };
}
async function vocab(lv, ch) {
  if (!S.L) await loadLessons().then(L => S.L = L);
  const c = S.L.levels[lv - 1].chapters[ch - 1];
  const sh = openSheet(`<div class="h2">${esc(c.title)}</div><div class="sub" style="margin-bottom:8px">${t('Нажмите на слово, чтобы послушать. Закладка — в «Мой словарь».')}</div><div class="card tight" style="margin:0">` +
    c.words.map(w => `<div class="item"><button class="grow row press" style="text-align:left" data-say="${esc(w.en)}"><span class="c-acc">${I('volume', 18)}</span><span><b>${esc(w.en)}</b><div class="small">${esc(w.ru)}</div></span></button><button class="${isSaved(w.en) ? 'c-acc' : 'c-tx2'}" data-bm="${esc(w.en)}" data-ru="${esc(w.ru)}">${isSaved(w.en) ? IF('bookmark', 20) : I('bookmark', 20)}</button></div>`).join('') + '</div>');
  sh.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { H.tap(); speak(b.dataset.say); });
  sh.querySelectorAll('[data-bm]').forEach(b => b.onclick = async () => { H.sel(); const r = await U('toggle_word', { p_en: b.dataset.bm, p_ru: b.dataset.ru }).catch(fail); if (!r) return; S.user.saved = r.saved; const on = isSaved(b.dataset.bm); b.className = on ? 'c-acc' : 'c-tx2'; b.innerHTML = on ? IF('bookmark', 20) : I('bookmark', 20); });
}

// ================= Плеер урока =================
let P = null;
const norm = s => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"«»—-]/g, ' ').replace(/\s+/g, ' ').trim();
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
const hearts = () => S.user.role === 'teacher' ? '∞' : S.user.hearts;
function shuffleArr(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Универсальный плеер упражнений: урок, «Мои ошибки», контрольная, урок учителя.
// cfg: { mode, id, exercises, hearts, requeue, seconds, onAnswer(e, ok), onFinish(mistakes,total,P) }
function runPlayer(cfg) {
  const l = openLayer('', 'up');
  let ex = cfg.exercises.map(e => ({ ...e }));
  if (!TTS) ex = ex.filter(e => e.t !== 'listen' && e.t !== 'dict');
  P = { cfg, mode: cfg.mode || 'lesson', id: cfg.id, l, total: ex.length, q: ex, done: 0, mistakes: 0, wrongIds: new Set(), combo: 0, st: 'ask', sel: null, picked: [], finishing: false, t0: Date.now() };
  setBack(l, askQuit);
  const oc = l.close; l.close = () => { oc(); clearInterval(P && P.timer); try { tg.disableClosingConfirmation(); } catch (e) {} };
  try { tg.enableClosingConfirmation(); } catch (e) {}
  if (cfg.seconds) { P.end = Date.now() + cfg.seconds * 1000; P.timer = setInterval(() => { if (!P || !P.l.isConnected) return; const left = Math.max(0, Math.ceil((P.end - Date.now()) / 1000)), el = P.l.querySelector('#tmr'); if (el) el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (left <= 0) { clearInterval(P.timer); P.timeUp = true; finish(); } }, 500); }
  if (!ex.length) { l.close(); return toast(t('Нет заданий')); }
  nextEx();
}
async function startLesson(id) {
  try { await U('check_start', { p_lesson: id }); }
  catch (e) { if (e.code === 'no_hearts') noHearts(); else fail(e); return; }
  runPlayer({ mode: 'lesson', id, exercises: enrichLesson(lessonAt(id)), hearts: true, requeue: true });
}
function noHearts() {
  const u = S.user, mins = Math.ceil((u.next_heart_in || 0) / 60000) || 30;
  const sh = openSheet(`<div class="bigic" style="--c:var(--bad);margin:4px auto 12px">${IF('heart', 34)}</div><div class="h2" style="text-align:center">${t('Жизни закончились')}</div><div class="sub" style="text-align:center">${t('Новая жизнь через {m} мин. Или восстановите сейчас.', { m: mins })}</div>
    <button class="btn mt" id="a1">${t('Восстановить все')} · 40 ${I('gem', 16)}</button><button class="btn sec mt" id="a2">${t('Подождать')}</button>`);
  sh.querySelector('#a1').onclick = async () => { try { const r = await U('buy', { p_item: 'hearts_full' }); setUser(r.user); sh.close(); toast(t('Жизни восстановлены'), true); } catch (e) { fail(e); } };
  sh.querySelector('#a2').onclick = () => sh.close();
}
function nextEx() { if (!P) return; if (!P.q.length) return finish(); P.cur = P.q[0]; P.st = 'ask'; P.sel = null; P.picked = []; P.matched = 0; P.mMiss = 0; renderEx(); }
function renderEx() {
  const e = P.cur, L = P.l, eng = e.say && e.q === e.say;
  const right = P.cfg.seconds ? `<span class="badge warn" style="font-size:14px">${I('timer', 14)} <span id="tmr">${(()=>{const l=Math.max(0,Math.ceil((P.end-Date.now())/1000));return Math.floor(l/60)+':'+String(l%60).padStart(2,'0')})()}</span></span>` : P.cfg.hearts ? `<span class="row c-heart" style="gap:4px;font-size:15px">${IF('heart', 17)}<span>${hearts()}</span></span>` : `<span class="small">${P.done + 1}/${P.total}</span>`;
  L.querySelector('.lhead b').innerHTML = `<div class="row" style="gap:10px"><div class="pbar"><i style="width:${Math.round(P.done / P.total * 100)}%"></i></div>${right}</div>`;
  let b = `<div class="small" style="text-transform:uppercase;letter-spacing:.6px;font-weight:800">${t(e.p)}</div>`;
  if (P.combo >= 3 && P.mode !== 'test') b += `<div class="badge warn" style="margin-top:8px">${IF('flame', 12)} ${t('{n} подряд', { n: P.combo })}</div>`;
  if (e.t === 'mcq') {
    if (e.img) b += `<img src="${e.img}" class="qimg">`; if (e.audio) b += `<button class="btn sec sm" id="qa" style="margin-top:8px">${I('play', 16)} ${t('Прослушать')}</button>`;
    b += `<div class="row" style="margin:10px 0 18px">${eng ? `<button class="play sm" id="sp">${I('volume', 22)}</button>` : ''}<div class="q grow" style="margin:0">${esc(e.q)}</div></div>` + (e.hint ? `<div class="sub" style="margin:-6px 0 16px">${esc(e.hint)}</div>` : '') +
      e.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`).join('');
  } else if (e.t === 'listen') {
    b += `<div class="center" style="padding:18px 0 22px"><button class="play" id="sp">${I('volume', 30)}</button><button class="small c-acc" id="slow" style="margin-top:4px">${t('Медленнее')}</button></div>` + e.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`).join('');
  } else if (e.t === 'type') {
    b += `<div class="q">${esc(e.q)}</div><input id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${t('Ответ по-английски')}">`;
  } else if (e.t === 'dict') {
    b += `<div class="center" style="padding:14px 0 18px"><button class="play" id="sp">${I('volume', 30)}</button><button class="small c-acc" id="slow" style="margin-top:4px">${t('Медленнее')}</button></div><textarea id="ti" rows="3" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="${t('Напишите предложение')}"></textarea>`;
  } else if (e.t === 'match') {
    const left = e.pairs.map((p, i) => ({ i, s: p[0] })), rt = shuffleArr(e.pairs.map((p, i) => ({ i, s: p[1] })));
    P.mL = null; P.mR = null;
    b += `<div class="mgrid" style="margin-top:16px">${left.map((x, k) => `<button class="opt" data-ml="${x.i}">${esc(x.s)}</button><button class="opt" data-mr="${rt[k].i}">${esc(rt[k].s)}</button>`).join('')}</div>`;
  } else if (e.t === 'fix') {
    b += `<div class="sub" style="margin:10px 0 4px">${t('Нажмите на слово с ошибкой')}</div><div class="bank" style="justify-content:flex-start;margin-top:12px">${e.words.map((w, i) => `<button class="chip" data-fx="${i}">${esc(w)}</button>`).join('')}</div>`;
  } else if (e.t === 'trans') {
    b += `<div class="q">${esc(e.q)}</div><textarea id="ti" rows="3" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="${t('Перевод на английский')}"></textarea>`;
  } else if (e.t === 'speak') {
    b += `<div class="q">${esc(e.q)}</div><div class="sub">${esc(e.ru || '')}</div><div class="center" style="padding:18px 0 6px"><button class="play" id="mic" style="width:80px;height:80px;border-radius:50%">${I('mic', 34)}</button><div class="small" id="mst">${t('Нажмите и говорите')}</div>${TTS ? `<button class="small c-acc" id="sp">${I('volume', 14)} ${t('Послушать образец')}</button>` : ''}</div>`;
  } else {
    b += `<div class="q">${esc(e.q)}</div><div class="ans" id="ans"></div><div class="bank">${e.words.map((w, i) => `<button class="chip" data-w="${i}">${esc(w)}</button>`).join('')}</div>`;
  }
  L.body.innerHTML = b; L.body.scrollTop = 0;
  let ft = L.querySelector('.lfoot'); if (!ft) { ft = document.createElement('div'); L.appendChild(ft); }
  ft.className = 'lfoot'; ft.innerHTML = e.t === 'match' ? `<div class="sub" style="text-align:center">${t('Нажмите на слово и его перевод')}</div>` : `<button class="btn" id="chk" disabled>${t('Проверить')}</button>`;
  if (e.t === 'speak') ft.innerHTML = `<button class="btn sec" id="skp">${t('Не могу говорить сейчас')}</button>`;
  const chk = ft.querySelector('#chk'); if (chk) chk.onclick = check;
  const skp = ft.querySelector('#skp'); if (skp) skp.onclick = () => { if (P.st !== 'ask') return; P.q.shift(); P.done++; P.total = Math.max(P.done, P.total); nextEx(); };
  const mic = L.querySelector('#mic'); if (mic) mic.onclick = () => speakEx(L, e);
  const qa = L.querySelector('#qa'); if (qa) qa.onclick = () => new Audio(e.audio).play().catch(() => {});
  $$('[data-fx]', L).forEach(x => x.onclick = () => { if (P.st !== 'ask') return; H.sel(); P.sel = +x.dataset.fx; $$('[data-fx]', L).forEach(y => y.classList.toggle('sel', y === x)); chk.disabled = false; });
  const sp = L.querySelector('#sp'); if (sp) { sp.onclick = () => { H.tap(); speak(e.say); }; if (e.t !== 'speak') setTimeout(() => speak(e.say), 300); }
  const sl = L.querySelector('#slow'); if (sl) sl.onclick = () => speak(e.say, .6);
  $$('.opt[data-i]', L).forEach(x => x.onclick = () => pick(+x.dataset.i));
  $$('[data-w]', L).forEach(x => x.onclick = () => tok(+x.dataset.w));
  $$('[data-ml],[data-mr]', L).forEach(x => x.onclick = () => matchTap(x));
  const ti = L.querySelector('#ti');
  if (ti) { ti.oninput = () => { P.sel = ti.value.trim() ? 1 : null; chk.disabled = !P.sel; }; ti.onkeydown = ev => { if (ev.key === 'Enter' && e.t === 'type') { ev.preventDefault(); if (P.st === 'ask' && P.sel) check(); } }; if (e.t === 'type') setTimeout(() => ti.focus(), 350); }
}
function pick(i) { if (P.st !== 'ask') return; H.sel(); P.sel = i; $$('.opt[data-i]', P.l).forEach((b, j) => b.classList.toggle('sel', i === j)); P.l.querySelector('#chk').disabled = false; }
function tok(i) {
  if (P.st !== 'ask') return; H.sel();
  const b = P.l.querySelector(`[data-w="${i}"]`), ans = P.l.querySelector('#ans');
  if (P.picked.includes(i)) { P.picked = P.picked.filter(x => x !== i); b.classList.remove('used'); ans.querySelector(`[data-a="${i}"]`)?.remove(); }
  else { P.picked.push(i); b.classList.add('used'); const c = document.createElement('button'); c.className = 'chip'; c.dataset.a = i; c.textContent = P.cur.words[i]; c.onclick = () => tok(i); ans.appendChild(c); }
  P.sel = P.picked.length ? 1 : null; P.l.querySelector('#chk').disabled = !P.sel;
}
function matchTap(b) {
  if (P.st !== 'ask' || b.classList.contains('dim')) return; H.sel();
  const side = b.dataset.ml !== undefined ? 'L' : 'R';
  $$(side === 'L' ? '[data-ml]' : '[data-mr]', P.l).forEach(x => x.classList.remove('sel'));
  b.classList.add('sel'); P['m' + side] = b;
  if (P.mL && P.mR) {
    const a = P.mL, c = P.mR; P.mL = P.mR = null;
    if (a.dataset.ml === c.dataset.mr) {
      sfx('ok'); H.ok(); [a, c].forEach(x => { x.classList.remove('sel'); x.classList.add('okk'); setTimeout(() => { x.classList.remove('okk'); x.classList.add('dim'); }, 350); });
      speak(P.cur.pairs[+a.dataset.ml][0]);
      if (++P.matched === P.cur.pairs.length) { P.st = 'done'; const e = P.q.shift(); P.done++; P.combo++; P.cfg.onAnswer && P.cfg.onAnswer(e, P.mMiss === 0); setTimeout(() => showFoot(true, t('Все пары найдены')), 400); }
    } else {
      sfx('bad'); H.err(); P.mistakes++; P.mMiss++; P.combo = 0;
      [a, c].forEach(x => { x.classList.remove('sel'); x.classList.add('badd'); setTimeout(() => x.classList.remove('badd'), 450); });
    }
  }
}
document.addEventListener('keydown', ev => {
  if (!P || !P.l.isConnected || $('.sheet')) return;
  if ((P.cur.t === 'mcq' || P.cur.t === 'listen') && P.st === 'ask' && /^[1-4]$/.test(ev.key)) pick(+ev.key - 1);
  if (ev.key === 'Enter' && ev.target.tagName !== 'INPUT' && !(ev.target.tagName === 'TEXTAREA' && !ev.ctrlKey && P.st === 'ask')) { if (P.st === 'ask' && P.sel !== null) check(); else if (P.st === 'done') P.l.querySelector('#nx')?.click(); }
});
async function check() {
  const e = P.cur; if (P.st !== 'ask' || P.sel === null) return; P.st = 'done';
  let ok, right, note = '';
  if (e.t === 'mcq' || e.t === 'listen') {
    ok = P.sel === e.a; right = e.opts[e.a];
    $$('.opt[data-i]', P.l).forEach((b, j) => { b.classList.remove('sel'); if (j === e.a) b.classList.add('okk'); else if (j === P.sel) b.classList.add('badd'); });
  } else if (e.t === 'type' || e.t === 'dict') {
    const ti = P.l.querySelector('#ti'), v = norm(ti.value), a = norm(e.a); right = e.a; ti.disabled = true;
    ok = v === a;
    const tol = e.t === 'dict' ? Math.max(1, Math.floor(a.length / 18)) : a.length >= 5 ? 1 : 0;
    if (!ok && tol && lev(v, a) <= tol) { ok = true; note = t('Почти! Правильно: {a}', { a: e.a }); }
  } else if (e.t === 'fix') {
    ok = P.sel === e.bad; right = e.words.map((w, i) => i === e.bad ? e.fix : w).join(' ');
    $$('[data-fx]', P.l).forEach((b, j) => { b.classList.remove('sel'); if (j === e.bad) b.classList.add('okk'); else if (j === P.sel) b.classList.add('badd'); });
  } else if (e.t === 'trans') {
    const ti = P.l.querySelector('#ti'), v = norm(ti.value), a = norm(e.a); right = e.a; ti.disabled = true;
    ok = v === a; if (!ok && lev(v, a) <= Math.max(2, Math.floor(a.length / 12))) { ok = true; note = t('Почти! Правильно: {a}', { a: e.a }); }
  } else if (e.t === 'speak') { right = e.q; ok = P.sel >= .7; note = Math.round(P.sel * 100) + '%';
  } else { right = e.a.join(' '); ok = norm(P.picked.map(i => e.words[i]).join(' ')) === norm(right); }
  P.cfg.onAnswer && P.cfg.onAnswer(e, ok);
  if (ok) { sfx('ok'); H.ok(); P.q.shift(); P.done++; P.combo++; }
  else {
    sfx('bad'); H.err(); P.mistakes++; P.combo = 0;
    if (P.cfg.requeue) P.q.push(P.q.shift()); else { P.q.shift(); P.done++; }
    P.l.body.classList.remove('shake'); void P.l.body.offsetWidth; P.l.body.classList.add('shake');
    if (P.mode === 'lesson') {
      U('log_mistake', { p_lesson: P.id, p_q: e.q || e.say || '' }).catch(() => {});
      U('mistake_add', { p_k: P.id + ':' + (e.q || e.say || '').slice(0, 120), p_ex: e }).catch(() => {});
    }
    if (P.cfg.hearts && S.user.role !== 'teacher') { S.user.hearts = Math.max(0, S.user.hearts - 1); U('heart_lost').then(r => setUser(r.user)).catch(() => {}); }
  }
  if (e.say && e.t !== 'speak' && (e.t !== 'listen' || ok)) setTimeout(() => speak(e.say), 150);
  showFoot(ok, ok ? (note || (e.t !== 'mcq' || e.hint ? esc(e.say || '') + (e.hint && e.t === 'dict' ? `<div class="sub">${esc(e.hint)}</div>` : '') : '')) : `${t('Правильно')}: <b>${esc(right)}</b>${e.hint ? `<div class="sub">${esc(e.hint)}</div>` : ''}`);
}
function showFoot(ok, sub) {
  const L = P.l, f = L.querySelector('.lfoot');
  L.querySelector('.pbar i').style.width = Math.round(P.done / P.total * 100) + '%';
  const hs = L.querySelector('.lhead .c-heart span'); if (hs) hs.textContent = hearts();
  const out = !ok && P.cfg.hearts && S.user.role !== 'teacher' && S.user.hearts <= 0;
  f.className = 'lfoot ' + (ok ? 'okf' : 'badf');
  f.innerHTML = `<div class="fb">${ok ? I('checkc', 22) : I('x', 22)} ${ok ? t(['Отлично', 'Верно', 'Правильно', 'Хорошо'][Math.floor(Math.random() * 4)]) : t('Неправильно')}</div><div class="fs">${sub || ''}</div><button class="btn ${ok ? 'ok' : 'danger'}" id="nx">${t('Продолжить')}</button>`;
  f.querySelector('#nx').onclick = () => { H.tap(); if (out) { P.l.close(); P = null; refreshMe(); noHearts(); } else nextEx(); };
}
function askQuit() {
  const test = P && P.mode === 'test';
  const sh = openSheet(`<div class="h2">${test ? t('Завершить контрольную?') : t('Выйти из урока?')}</div><div class="sub">${test ? t('Неотвеченные вопросы будут засчитаны как ошибки.') : t('Прогресс этого урока не сохранится.')}</div><button class="btn mt" id="st">${t('Продолжить')}</button><button class="btn ghost mt" id="ex">${test ? t('Завершить') : t('Выйти')}</button>`);
  sh.querySelector('#st').onclick = () => sh.close();
  sh.querySelector('#ex').onclick = () => { sh.close(); if (!P) return; if (test) { P.timeUp = true; finish(); } else { P.l.close(); P = null; } renderTop(); };
}
async function finish() {
  if (!P || P.finishing) return; P.finishing = true; clearInterval(P.timer);
  const L = P.l, mistakes = P.mistakes, total = P.total;
  L.querySelector('.lfoot')?.remove();
  L.body.innerHTML = `<div class="center" style="height:100%">${I('refresh', 30)}<b>${t('Сохраняем…')}</b></div>`;
  let r;
  try { r = P.cfg.onFinish ? await P.cfg.onFinish(mistakes, total, P) : await U('complete_lesson', { p_lesson: P.id, p_mistakes: mistakes }); }
  catch (e) { L.body.innerHTML = `<div class="center" style="height:100%"><b>${esc(e.message)}</b><button class="btn" id="rt" style="max-width:240px">${t('Повторить')}</button></div>`; L.querySelector('#rt').onclick = () => { P.finishing = false; finish(); }; return; }
  const end = () => { H.tap(); L.close(); P = null; if (S.tab === 'learn') { learn(); setTimeout(maybeAnnounce, 400); } };
  L.querySelector('.lhead b').innerHTML = '';
  const ft = document.createElement('div'); ft.className = 'lfoot'; L.appendChild(ft);
  if (r && r.summary) { // свой экран итогов (ошибки, контрольная)
    sfx('win'); H.ok();
    L.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--gold);width:96px;height:96px;border-radius:30px">${I(r.icon || 'award', 52, 1.6)}</div><h1 class="h1" style="margin-top:6px">${esc(r.title)}</h1><div class="sub" style="font-size:15px">${r.summary}</div></div>`;
    ft.innerHTML = `<button class="btn" id="cn">${t('Готово')}</button>`; ft.querySelector('#cn').onclick = end; setBack(L, end);
    try { tg.disableClosingConfirmation(); } catch (e) {} return;
  }
  setUser(r.user); sfx('win'); H.ok(); if (r.stars === 3) confetti(); try { afterLesson(P.id, P.mode); } catch (e) {}
  if (P.mode === 'lesson' && PROG) { PROG.stars[P.id] = Math.max(PROG.stars[P.id] || 0, r.stars); recalcNext(); }
  const acc = Math.round(total / (total + mistakes) * 100), u = r.user;
  L.body.innerHTML = `<div class="center" style="min-height:100%"><div class="bigic pop" style="--c:var(--gold);width:96px;height:96px;border-radius:30px">${I('award', 52, 1.6)}</div>
    <h1 class="h1" style="margin-top:6px">${r.stars === 3 ? t('Без ошибок!') : t('Урок пройден')}</h1>${stars(r.stars, 26)}
    <div class="grid3" style="width:100%;margin:12px 0"><div class="stat"><span>${t('Опыт')}</span><b class="c-xp">+${r.xp}</b></div><div class="stat"><span>${t('Кристаллы')}</span><b class="c-gem">+${r.gems}</b></div><div class="stat"><span>${t('Точность')}</span><b class="c-ok">${acc}%</b></div></div>
    <div class="card" style="width:100%;margin:0"><div class="row">${ring(u.today, u.daily_goal, 52, u.today >= u.daily_goal ? 'var(--ok)' : 'var(--acc)')}<div class="grow" style="text-align:left"><b>${u.today >= u.daily_goal ? t('Цель дня выполнена') : t('Цель дня')}</b><div class="small">${t('Серия')}: ${u.streak} ${t('дн.')}</div></div></div></div></div>`;
  ft.innerHTML = `${u.chests > 0 ? `<button class="btn sec" id="ch" style="margin-bottom:10px">${I('box', 20)} ${t('Открыть сундук')} (${u.chests})</button>` : ''}<button class="btn" id="cn">${t('Продолжить')}</button>`;
  ft.querySelector('#cn').onclick = end; setBack(L, end);
  const ch = ft.querySelector('#ch'); if (ch) ch.onclick = () => openChest(() => { const n = S.user.chests; if (n > 0) ch.innerHTML = `${I('box', 20)} ${t('Открыть сундук')} (${n})`; else ch.remove(); });
  try { tg.disableClosingConfirmation(); } catch (e) {}
}

// ================= Сундук и колесо удачи =================
function openChest(after) {
  const sh = openSheet(`<div class="center" style="padding:10px 0"><div class="bigic chestbox" id="cb" style="--c:var(--acc2);width:110px;height:110px;border-radius:32px">${I('box', 60, 1.5)}</div><b id="ct" style="font-size:18px">${t('Открываем…')}</b><div class="sub" id="cs"></div></div><button class="btn" id="cok" disabled>${t('Забрать')}</button>`, after);
  setTimeout(async () => {
    try {
      const r = await U('open_chest'); setUser(r.user);
      const map = { gems: ['gem', 'var(--acc2)', t('+{n} кристаллов', { n: r.amount })], heart: ['heart', 'var(--bad)', t('+1 жизнь')], boost: ['zap', 'var(--gold)', t('Двойной опыт на 30 минут')] }[r.kind];
      const cb = sh.querySelector('#cb'); cb.classList.remove('chestbox'); cb.classList.add('pop'); cb.style.setProperty('--c', map[1]); cb.innerHTML = r.kind === 'heart' ? IF('heart', 56) : I(map[0], 56, 1.6);
      sh.querySelector('#ct').textContent = map[2]; sh.querySelector('#cs').textContent = r.user.chests ? t('Осталось сундуков: {n}', { n: r.user.chests }) : '';
      sfx('win'); H.ok(); if (r.amount >= 50) confetti();
      const b = sh.querySelector('#cok'); b.disabled = false; b.onclick = () => sh.close();
    } catch (e) { sh.close(); fail(e); }
  }, 1500);
}
const WHEEL = [['5', 'gem'], ['1', 'heart'], ['10', 'gem'], ['x2', 'zap'], ['15', 'gem'], ['1', 'snow'], ['25', 'gem'], ['50', 'gem']];
function openWheel() {
  const segs = WHEEL.map((w, i) => {
    const a0 = (i * 45 - 90) * Math.PI / 180, a1 = ((i + 1) * 45 - 90) * Math.PI / 180, am = ((i + .5) * 45 - 90) * Math.PI / 180;
    const x0 = 100 + 96 * Math.cos(a0), y0 = 100 + 96 * Math.sin(a0), x1 = 100 + 96 * Math.cos(a1), y1 = 100 + 96 * Math.sin(a1), tx = 100 + 64 * Math.cos(am), ty = 100 + 64 * Math.sin(am);
    return `<path d="M100 100 L${x0} ${y0} A96 96 0 0 1 ${x1} ${y1} Z" style="fill:${i % 2 ? 'var(--surface2)' : 'color-mix(in srgb,var(--acc) 30%,var(--surface2))'};stroke:var(--line)"/><text x="${tx}" y="${ty + 5}" text-anchor="middle" font-size="15" font-weight="800" style="fill:var(--tx)" transform="rotate(${(i + .5) * 45} ${tx} ${ty})">${w[0]}</text>`;
  }).join('');
  const legend = { gem: t('кристаллы'), heart: t('жизнь'), zap: t('двойной опыт 30 мин'), snow: t('заморозка серии') };
  const sh = openSheet(`<div class="h2" style="text-align:center">${t('Колесо удачи')}</div><div class="sub" style="text-align:center">${t('Бесплатно один раз в день')}</div>
    <div class="wheel"><div class="ptr"></div><svg viewBox="0 0 200 200" id="wh"><circle cx="100" cy="100" r="98" style="fill:none;stroke:var(--line);stroke-width:2"/>${segs}<circle cx="100" cy="100" r="14" style="fill:var(--acc)"/></svg></div>
    <div class="small" style="text-align:center;margin-bottom:10px">5/10/15/25/50 — ${legend.gem} · 1 — ${legend.heart} · x2 — ${legend.zap} · ❄ — ${legend.snow}</div>
    <button class="btn" id="spin">${t('Крутить')}</button>`);
  const b = sh.querySelector('#spin');
  b.onclick = async () => {
    b.disabled = true;
    try {
      const r = await U('spin_wheel'); const i = r.index;
      sh.querySelector('#wh').style.transform = `rotate(${360 * 6 - (i * 45 + 22.5)}deg)`;
      let n = 0; const tk = setInterval(() => { sfx('tick'); if (++n > 18) clearInterval(tk); }, 200);
      setTimeout(() => {
        setUser(r.user); sfx('win'); H.ok(); const w = WHEEL[i];
        const txt = w[1] === 'gem' ? t('+{n} кристаллов', { n: w[0] }) : w[1] === 'heart' ? t('+1 жизнь') : w[1] === 'zap' ? t('Двойной опыт на 30 минут') : t('+1 заморозка серии');
        b.disabled = false; b.textContent = txt; b.onclick = () => sh.close(); if (+w[0] >= 25) confetti();
        if (S.tab === 'learn') drawExtras();
      }, 4100);
    } catch (e) { b.disabled = false; fail(e); }
  };
}
