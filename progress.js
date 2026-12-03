// ================= Прогресс: задания дня, ошибки, домашка, контрольные, уроки учителя, статистика =================
const TITLES = [[0, 'Новичок', 'user'], [200, 'Студент', 'book'], [1000, 'Знаток', 'star'], [3000, 'Мастер', 'award'], [7000, 'Легенда', 'crown']];
function titleOf(xp) { let i = 0; TITLES.forEach((x, k) => { if (xp >= x[0]) i = k; }); return { name: TITLES[i][1], icon: TITLES[i][2], next: TITLES[i + 1] ? TITLES[i + 1][0] : null, nextName: TITLES[i + 1] ? TITLES[i + 1][1] : null, i }; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t2 = Math.imul(a ^ (a >>> 15), 1 | a); t2 = (t2 + Math.imul(t2 ^ (t2 >>> 7), 61 | t2)) ^ t2; return ((t2 ^ (t2 >>> 14)) >>> 0) / 4294967296; }; }
function seededShuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const QUEST_NAMES = { lessons: 'Пройдите {n} урока', xp: 'Наберите {n} XP', perfect: 'Урок без ошибок', practice: '{n} тренировки в «Практике»', review: 'Повторите «Мои ошибки»', game: 'Сыграйте в любую игру', grammar: 'Пройдите тест по грамматике', story: 'Прочитайте историю' };
const QUEST_ICONS = { lessons: 'book', xp: 'zap', perfect: 'target', practice: 'cards', review: 'repeat', game: 'puzzle', grammar: 'layers', story: 'reading' };
const PRAISE = { star: ['Молодец!', 'star'], best: ['Лучший на неделе', 'trophy'], progress: ['Большой прогресс', 'zap'], effort: ['Спасибо за старание', 'heart'], homework: ['Отличная домашка', 'checkc'] };
const qEvent = k => U('quest_event', { p_kind: k }).catch(() => {});

// ---------- блоки на главной ----------
async function drawExtras2() {
  const el = $('#extras2'); if (!el) return;
  const u = S.user; let h = '';
  // тест на уровень для новичков
  if (u.lessons_done === 0 && (u.start_level || 1) === 1 && u.role !== 'teacher' && !localStorage.getItem('placed_' + u.id))
    h += `<div class="card row press" onclick="placementTest()"><div class="ibox" style="--c:var(--ok)">${I('target', 20)}</div><div class="grow"><b>${t('Уже знаете английский?')}</b><div class="small">${t('Пройдите тест на уровень — 18 вопросов')}</div></div><button class="c-tx2" onclick="event.stopPropagation();localStorage.setItem('placed_${u.id}',1);drawExtras2()">${I('x', 18)}</button></div>`;
  // ближайшее занятие группы и время занятий
  const nc = nextClass(); if (nc) h += `<div class="card row"><div class="ibox" style="--c:#00B8D9">${I('calendar', 20)}</div><div class="grow"><b>${t('Следующее занятие')}</b><div class="small">${esc(u.group.name)} · ${nc}</div></div></div>`;
  const st = studyBanner(); if (st) h += st;
  h += goalCard();
  if (u.role !== 'teacher') h += `<div class="tiles" style="margin-top:0"><button class="tile press" onclick="quick5()"><div class="ibox" style="--c:var(--ok)">${I('timer', 22)}</div><div><b>${t('У меня 5 минут')}</b><div class="small">${t('Быстрая тренировка')}</div></div></button><button class="tile press" onclick="wordsHub()"><div class="ibox" style="--c:#A77BFF">${I('brain', 22)}</div><div><b>${t('Повторение слов')}</b><div class="small">${u.words_due ? t('{n} к повторению сегодня', { n: u.words_due }) : t('Умные карточки')}</div></div></button><button class="tile press" onclick="openSeason()"><div class="ibox" style="--c:var(--gold)">${I('route', 22)}</div><div><b>${t('Путь наград')}</b><div class="small">${t('30 ступеней за месяц')}</div></div></button><button class="tile press" onclick="podcast()"><div class="ibox" style="--c:#00B8D9">${I('radio', 22)}</div><div><b>${t('Подкаст')}</b><div class="small">${t('Слушать слова в дороге')}</div></div></button></div>`;
  if (u.dm_unread > 0) h += `<div class="card accent row press" onclick="dmView()"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I('mail', 20)}</div><div class="grow"><b>${t('Новое сообщение от учителя')}</b></div>${I('right', 18)}</div>`;
  h += `<div id="xboss"></div><div id="xq"></div><div id="xm"></div><div id="xh"></div><div id="xc"></div>`;
  el.innerHTML = h; drawBoss($('#xboss')); setTimeout(maybeWeekSummary, 1200);
  if (u.mistakes_due > 0) $('#xm').innerHTML = `<div class="card row press" onclick="reviewMistakes()"><div class="ibox" style="--c:var(--bad)">${I('repeat', 20)}</div><div class="grow"><b>${t('Мои ошибки')}</b><div class="small">${t('{n} к повторению сегодня', { n: u.mistakes_due })}</div></div>${I('right', 18)}</div>`;
  try {
    const [q, hw, ts, cl] = await Promise.all([U('quests_get'), U('homework_list'), U('tests_list'), U('custom_list')]);
    if (!$('#xq')) return;
    S.quests = q; drawQuests();
    S.hw = hw.items; S.tests = ts.items; S.custom = cl.lessons;
    $('#xh').innerHTML = hw.items.filter(x => x.done < x.total).map(x => { const late = x.due < todayStr(); return `<div class="card press ${late ? 'warn' : ''}" onclick="openHomework(${x.id})"><div class="row"><div class="ibox" style="--c:var(--warn)">${I('file', 20)}</div><div class="grow"><b>${t('Домашка')}: ${esc(x.title)}</b><div class="small">${late ? t('Просрочено') : t('до {d}', { d: fmtDate(x.due) })} · ${x.done}/${x.total}</div></div>${I('right', 18)}</div><div class="bar" style="margin-top:10px"><i style="width:${x.done / x.total * 100}%;background:var(--warn)"></i></div></div>`; }).join('') +
      ts.items.filter(x => !x.result).map(x => `<div class="card accent press" onclick="startTest(${x.id})"><div class="row"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I('timer', 20)}</div><div class="grow"><b>${t('Контрольная')}: ${esc(x.title)}</b><div class="small" style="color:inherit;opacity:.8">${x.n} ${t('вопросов')} · ${x.minutes} ${t('мин')}</div></div>${I('right', 18)}</div></div>`).join('');
    $('#xc').innerHTML = cl.lessons.length ? `<div class="h" style="margin-bottom:6px">${t('Уроки учителя')}</div><div class="card tight">${cl.lessons.map(c => `<div class="item press" onclick="startCustom(${c.id})"><div class="ibox" style="--c:#A77BFF">${I('edit', 18)}</div><div class="grow"><b>${esc(c.title)}</b><div class="small">${c.data.words.length} ${t('слов')}${c.data.sents && c.data.sents.length ? ' · ' + c.data.sents.length + ' ' + t('предложений') : ''}</div></div>${c.stars ? stars(c.stars) : `<span class="badge acc">${t('Новое')}</span>`}</div>`).join('')}</div>` : '';
  } catch (e) {}
  if (u.praises_new > 0 && !S.praiseShown) showPraises();
}
const todayStr = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const fmtDate = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) : '';
function nextClass() {
  const g = S.user.group; if (!g || !g.schedule || !g.schedule.length) return null;
  const now = new Date(); let best = null;
  for (const s of g.schedule) for (let add = 0; add < 8; add++) {
    const d = new Date(now); d.setDate(now.getDate() + add); const wd = (d.getDay() + 6) % 7 + 1;
    if (wd !== +s.d) continue; const [hh, mm] = s.t.split(':'); d.setHours(+hh, +mm, 0, 0);
    if (d > now && (!best || d < best)) best = d;
  }
  if (!best) return null;
  const same = best.toDateString() === now.toDateString(), tom = new Date(now); tom.setDate(now.getDate() + 1);
  const day = same ? t('сегодня') : best.toDateString() === tom.toDateString() ? t('завтра') : t(DAYS[(best.getDay() + 6) % 7]);
  return `${day}, ${String(best.getHours()).padStart(2, '0')}:${String(best.getMinutes()).padStart(2, '0')}`;
}
function studyBanner() {
  const u = S.user; if (!u.study_time || u.today >= u.daily_goal || u.role === 'teacher') return '';
  const [hh, mm] = u.study_time.split(':').map(Number), now = new Date(), d = new Date(now); d.setHours(hh, mm, 0, 0);
  const diff = Math.round((d - now) / 60000);
  const txt = diff > 0 ? t('Ваше время занятий {t} — через {h} ч {m} мин', { t: u.study_time, h: Math.floor(diff / 60), m: diff % 60 }) : t('Ваше время занятий {t} — пора заниматься!', { t: u.study_time });
  return `<div class="card row"><div class="ibox" style="--c:var(--gold)">${I('clock', 20)}</div><div class="grow small" style="color:var(--tx)">${txt}</div></div>`;
}
function drawQuests() {
  const el = $('#xq'), q = S.quests; if (!el || !q) return;
  const done = q.list.filter(x => x.claimed).length;
  el.innerHTML = `<div class="card"><div class="row"><div class="ibox" style="--c:var(--acc)">${I('target', 20)}</div><div class="grow"><b>${t('Задания дня')}</b><div class="small">${q.bonus ? t('Все выполнены — сундук получен') : t('Выполните все 3 — получите сундук')}</div></div><span class="badge">${done}/3</span></div>
    ${q.list.map((x, i) => { const ok = x.prog >= x.goal; return `<div class="row" style="margin-top:12px"><span class="c-tx2">${I(QUEST_ICONS[x.k] || 'target', 18)}</span><div class="grow"><div style="font-size:14px">${t(QUEST_NAMES[x.k], { n: x.goal })}</div><div class="bar" style="margin-top:6px;height:6px"><i style="width:${Math.min(100, x.prog / x.goal * 100)}%;background:${ok ? 'var(--ok)' : 'var(--acc)'}"></i></div></div>
      ${x.claimed ? `<span class="c-ok">${I('checkc', 22)}</span>` : ok ? `<button class="btn sm" onclick="claimQuest(${i})">+${x.r} ${I('gem', 12)}</button>` : `<span class="small">${Math.min(x.prog, x.goal)}/${x.goal}</span>`}</div>`; }).join('')}</div>`;
}
async function claimQuest(i) {
  try { const r = await U('quest_claim', { p_i: i }); setUser(r.user); sfx('win'); toast(t('+{n} кристаллов', { n: r.reward }), true); if (r.bonus) { confetti(); setTimeout(() => toast(t('Все задания выполнены — сундук ваш!'), true), 1200); } S.quests = await U('quests_get'); drawQuests(); drawExtras(); } catch (e) { fail(e); }
}
async function showPraises() {
  S.praiseShown = true;
  try {
    const r = await U('praises_seen'); if (!r.items.length) return;
    confetti(); sfx('win');
    openSheet(`<div class="h2" style="text-align:center">${t('Учитель вас похвалил!')}</div>` + r.items.map(p => { const k = PRAISE[p.kind] || PRAISE.star; return `<div class="card row" style="margin:10px 0"><div class="ibox" style="--c:var(--gold)">${I(k[1], 22)}</div><div class="grow"><b>${t(k[0])}</b>${p.note ? `<div class="small">${esc(p.note)}</div>` : ''}</div><span class="badge acc">+10 ${I('gem', 11)}</span></div>`; }).join('') + `<button class="btn mt" onclick="goBack()">${t('Спасибо!')}</button>`);
    refreshMe();
  } catch (e) {}
}

// ---------- тест на уровень ----------
async function placementTest() {
  if (!S.X) S.X = await loadExtra();
  const items = S.X.placement.map(p => ({ t: 'mcq', p: 'Выберите правильный вариант', q: p.q, opts: p.opts, a: p.a, lv: p.lv }));
  const right = {};
  runPlayer({ mode: 'placement', exercises: items, requeue: false, onAnswer: (e, ok) => { if (ok) right[e.lv] = (right[e.lv] || 0) + 1; },
    onFinish: async () => {
      let L = 1; for (let lv = 1; lv <= 6; lv++) { if ((right[lv] || 0) >= 2) L = Math.min(6, lv + 1); else break; }
      localStorage.setItem('placed_' + S.user.id, 1);
      const r = await U('set_start_level', { p_level: L }); setUser(r.user); PROG = null; S.lv = L;
      return { title: t('Ваш уровень: {l}', { l: LVL_NAMES[L - 1] }), icon: 'target', summary: L > 1 ? t('Уроки до уровня {l} открыты — можно начинать сразу с него.', { l: LVL_NAMES[L - 1] }) : t('Начнём с самого начала — так будет надёжнее.') };
    } });
}

// ---------- «Мои ошибки» ----------
async function reviewMistakes() {
  try {
    const r = await U('mistakes_due'); if (!r.items.length) return toast(t('Сегодня повторять нечего'), true);
    let ok = 0;
    runPlayer({ mode: 'review', exercises: r.items.map(i => ({ ...i.ex, _mid: i.id })), requeue: false,
      onAnswer: (e, good) => { if (good) ok++; U('mistake_review', { p_id: e._mid, p_ok: good }).catch(() => {}); },
      onFinish: async (m, total) => { qEvent('review'); await refreshMe(); return { title: t('Повторение завершено'), icon: 'repeat', summary: t('Правильно {k} из {n}. Слова, которые вы знаете, вернутся через 1, 3, 7 и 21 день.', { k: ok, n: total }) }; } });
  } catch (e) { fail(e); }
}

// ---------- домашка, контрольные, уроки учителя ----------
function openHomework(id) {
  const h = S.hw.find(x => x.id === id); if (!h) return;
  if (h.custom_id) return startCustom(h.custom_id);
  if (h.kind === 'weekly') { toast(t('Пройдите {n} любых уроков на этой неделе. Сделано: {d}', { n: h.total, d: h.done }), true); return PROG.next ? lessonSheet(PROG.next) : null; }
  for (let i = h.l_from; i <= h.l_to; i++) if (!PROG.stars[i]) { if (isOpen(i)) return lessonSheet(i); return toast(t('Сначала пройдите урок {n}', { n: lessonAt(i - 1) ? lessonAt(i - 1).title : i - 1 })); }
}
function testExercises(x) {
  const r = rng(x.seed), pool = [];
  for (let i = x.l_from; i <= x.l_to; i++) lessonAt(i).exercises.forEach(e => { if (e.t === 'mcq' || e.t === 'type') pool.push(e); });
  const seen = new Set(); return seededShuffle(pool, r).filter(e => { const k = e.q; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, x.n);
}
async function startTest(id) {
  const x = S.tests.find(z => z.id === id); if (!x) return;
  if (!S.L) S.L = await loadLessons();
  if (!await confirmSheet(t('Начать контрольную?'), t('{n} вопросов, {m} минут. Сдать можно только один раз.', { n: x.n, m: x.minutes }), t('Начать'))) return;
  let ok = 0; const t0 = Date.now();
  runPlayer({ mode: 'test', exercises: testExercises(x), requeue: false, seconds: x.minutes * 60, onAnswer: (e, good) => { if (good) ok++; },
    onFinish: async (m, total) => { await U('test_submit', { p_id: id, p_score: ok, p_total: total, p_seconds: Math.round((Date.now() - t0) / 1000) }); return { title: t('Контрольная сдана'), icon: 'checkc', summary: t('Результат: {k} из {n}. Учитель увидит его в своей панели.', { k: ok, n: total }) }; } });
}
function customExercises(c) {
  const W = c.data.words.map(([en, ru]) => ({ en, ru })), Ss = (c.data.sents || []).filter(x => x[0] && x[1]);
  const extra = []; if (S.L) S.L.levels[0].chapters.forEach(ch => ch.words.forEach(w => extra.push(w)));
  const pool = W.length >= 4 ? W : W.concat(shuffleArr(extra).slice(0, 4 - W.length));
  const opt = (w, key) => { const o = shuffleArr([w[key], ...shuffleArr(pool.filter(x => x[key] !== w[key])).slice(0, 3).map(x => x[key])]); return { opts: o, a: o.indexOf(w[key]) }; };
  const ex = [];
  shuffleArr(W).slice(0, 6).forEach(w => ex.push({ t: 'mcq', p: 'Выберите перевод', q: w.en, say: w.en, ...opt(w, 'ru') }));
  shuffleArr(W).slice(0, 6).forEach(w => ex.push({ t: 'mcq', p: 'Как это по-английски?', q: w.ru, say: w.en, ...opt(w, 'en') }));
  ex.push({ t: 'match', p: 'Соедините пары', pairs: shuffleArr(W).slice(0, 4).map(w => [w.en, w.ru]) });
  shuffleArr(W).slice(0, 3).forEach(w => ex.push({ t: 'type', p: 'Напишите по-английски', q: w.ru, a: w.en, say: w.en }));
  Ss.slice(0, 4).forEach(([en, ru]) => ex.push({ t: 'order', p: 'Переведите на английский', q: ru, words: shuffleArr(en.trim().split(/\s+/)), a: en.trim().split(/\s+/), say: en }));
  return ex;
}
async function startCustom(id) {
  if (!S.custom) { const r = await U('custom_list').catch(fail); if (!r) return; S.custom = r.lessons; }
  const c = S.custom.find(x => x.id === id); if (!c) return toast(t('Урок не найден'));
  runPlayer({ mode: 'custom', id, exercises: customExercises(c), requeue: true, onFinish: async m => U('custom_done', { p_id: id, p_mistakes: m }) });
}

// ---------- статистика, сертификаты ----------
function wordsLearned() { if (!PROG || !S.L) return 0; let n = 0; S.L.lessons.forEach(l => { if (PROG.stars[l.id] && (l.idx === 1 || l.idx === 2)) n += 4; }); return n; }
function completedLevels() { if (!PROG || !S.L) return []; return S.L.levels.filter(l => { for (let i = (l.id - 1) * 50 + 1; i <= l.id * 50; i++) if (!PROG.stars[i]) return false; return true; }); }
async function statsPage() {
  const l = openLayer(t('Моя статистика')); l.body.innerHTML = skel(3, 120);
  try {
    if (!PROG) await loadProgress();
    const s = await U('stats_get'), u = S.user, days = s.days;
    const end = new Date(Date.now() + 5 * 3600e3); end.setUTCHours(0, 0, 0, 0);
    const start = new Date(end); start.setUTCDate(end.getUTCDate() - 7 * 17 - ((end.getUTCDay() + 6) % 7));
    let cells = '', active = 0;
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) { const k = d.toISOString().slice(0, 10), n = days[k] || 0; if (n) active++; cells += `<i title="${k}: ${n}" style="${n ? `background:color-mix(in srgb,var(--ok) ${Math.min(100, 30 + n * 18)}%,transparent)` : ''}"></i>`; }
    const tl = titleOf(u.xp), certs = completedLevels();
    const month = []; for (let i = 29; i >= 0; i--) { const d = new Date(end); d.setUTCDate(end.getUTCDate() - i); const k = d.toISOString().slice(0, 10); month.push(days[k] || 0); }
    l.body.innerHTML = `<div class="card accent row" style="margin:0 0 12px"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I(tl.icon, 22)}</div><div class="grow"><div class="small" style="color:inherit;opacity:.8">${t('Звание')}</div><b style="font-size:18px">${t(tl.name)}</b>${tl.next ? `<div class="small" style="color:inherit;opacity:.8">${t('До «{n}»: {x} XP', { n: t(tl.nextName), x: tl.next - u.xp })}</div>` : ''}</div></div>
      <div class="grid2" style="margin:0 0 12px"><div class="stat"><span>${t('Слов выучено')}</span><b>${wordsLearned()}</b></div><div class="stat"><span>${t('XP за 30 дней')}</span><b class="c-xp">${s.month_xp}</b></div><div class="stat"><span>${t('Дней с занятиями')}</span><b class="c-ok">${active}</b></div><div class="stat"><span>${t('Уроков учителя')}</span><b>${s.custom_done}</b></div></div>
      <div class="card" style="margin:0 0 12px"><b>${t('Календарь занятий')}</b><div class="small">${t('последние 18 недель')}</div><div style="display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;gap:3px;margin-top:10px;overflow-x:auto" class="cal">${cells}</div></div>
      <div class="card" style="margin:0 0 12px"><b>${t('Уроки за 30 дней')}</b>${barsSvg(month, month.map((_, i) => { const d = new Date(end); d.setUTCDate(end.getUTCDate() - 29 + i); return d.toISOString().slice(8, 10); }), 'var(--acc)', 110)}</div>
      <div class="h" style="margin:18px 0 8px">${t('Сертификаты')}</div>${certs.length ? `<div class="card tight" style="margin:0">${certs.map(c => (u.exams || []).includes(c.id) ? `<div class="item press" data-cert="${c.id}"><div class="ibox" style="--c:${LCOL[c.id]}">${I('award', 20)}</div><b class="grow">${c.name}</b><span class="chev">${I('right', 18)}</span></div>` : `<div class="item press" onclick="levelExam(${c.id})"><div class="ibox" style="--c:var(--warn)">${I('timer', 20)}</div><div class="grow"><b>${c.name}</b><div class="small">${t('Сдайте экзамен уровня, чтобы получить сертификат')}</div></div><span class="badge warn">${t('Экзамен')}</span></div>`).join('')}</div><button class="btn sec mt" onclick="weekSummary()">${I('chart', 18)} ${t('Итоги недели')}</button>` : `<div class="sub">${t('Пройдите все 50 уроков уровня и сдайте экзамен, чтобы получить сертификат.')}</div>`}
      <div class="h" style="margin:18px 0 8px">${t('Похвала учителя')}</div>${s.praises.length ? `<div class="card tight" style="margin:0">${s.praises.map(p => { const k = PRAISE[p.kind] || PRAISE.star; return `<div class="item"><div class="ibox" style="--c:var(--gold)">${I(k[1], 18)}</div><div class="grow"><b>${t(k[0])}</b>${p.note ? `<div class="small">${esc(p.note)}</div>` : ''}</div><span class="small">${p.day}</span></div>`; }).join('')}</div>` : `<div class="sub">${t('Пока нет')}</div>`}`;
    $$('[data-cert]', l).forEach(b => b.onclick = () => certificate(+b.dataset.cert));
  } catch (e) { l.close(); fail(e); }
}
function certificate(lv) {
  const u = S.user, lvl = S.L.levels[lv - 1], c = document.createElement('canvas'); c.width = 1600; c.height = 1130; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1600, 1130); g.addColorStop(0, '#0E1A2B'); g.addColorStop(1, '#1D2F55'); x.fillStyle = g; x.fillRect(0, 0, 1600, 1130);
  x.strokeStyle = LCOL[lv]; x.lineWidth = 6; x.strokeRect(50, 50, 1500, 1030); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 2; x.strokeRect(70, 70, 1460, 990);
  const F = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`; x.textAlign = 'center';
  x.fillStyle = '#6AA8FF'; x.font = F(700, 40); x.fillText('Teacher AJ', 800, 190);
  x.fillStyle = '#fff'; x.font = F(800, 96); x.fillText(t('СЕРТИФИКАТ'), 800, 330);
  x.fillStyle = '#B7C3CE'; x.font = F(600, 36); x.fillText(t('подтверждает, что'), 800, 430);
  x.fillStyle = '#fff'; x.font = F(800, 80); x.fillText(`${u.first_name} ${u.last_name || ''}`.trim(), 800, 550);
  x.fillStyle = '#B7C3CE'; x.font = F(600, 36); x.fillText(t('успешно прошёл(а) все 50 уроков уровня'), 800, 650);
  x.fillStyle = LCOL[lv]; x.font = F(800, 72); x.fillText(lvl.name, 800, 760);
  x.fillStyle = '#8C9BA8'; x.font = F(600, 30); x.fillText(new Date().toLocaleDateString('ru-RU') + '  ·  @' + u.nick, 800, 900);
  const url = c.toDataURL('image/png');
  openSheet(`<div class="h2">${t('Сертификат')}: ${lvl.name}</div><img src="${url}" style="width:100%;border-radius:14px;margin:10px 0;-webkit-touch-callout:default;user-select:auto"><div class="sub">${t('Нажмите на картинку и удерживайте, чтобы сохранить или отправить.')}</div><a class="btn mt" download="certificate-${lv}.png" href="${url}">${I('file', 18)} ${t('Скачать')}</a>`);
}
function studyTimeSheet() {
  const cur = S.user.study_time || '';
  const sh = openSheet(`<div class="h2">${t('Время занятий')}</div><div class="sub">${t('Во сколько вы обычно занимаетесь? Приложение покажет обратный отсчёт, а бот (если подключён учителем) напомнит.')}</div>
    <div class="chips" style="padding:0;margin:14px 0 10px;flex-wrap:wrap">${['07:00', '09:00', '13:00', '18:00', '20:00', '22:00'].map(v => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${v}</button>`).join('')}</div>
    <input id="stv" type="time" value="${esc(cur)}"><button class="btn mt" id="sv">${t('Сохранить')}</button><button class="btn ghost mt" id="off">${t('Не напоминать')}</button>`);
  $$('[data-v]', sh).forEach(b => b.onclick = () => { sh.querySelector('#stv').value = b.dataset.v; H.sel(); });
  sh.querySelector('#sv').onclick = async () => { try { await setPref('study_time', sh.querySelector('#stv').value); sh.close(); toast(t('Сохранено'), true); if (S.tab === 'me') me(); } catch (e) { fail(e); } };
  sh.querySelector('#off').onclick = async () => { try { await setPref('study_time', ''); sh.close(); if (S.tab === 'me') me(); } catch (e) { fail(e); } };
}
