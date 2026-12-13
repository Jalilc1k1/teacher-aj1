// ================= v8: подключение новых разделов — «Практика», главная, профиль, настройки (голос, строгость ИИ), спокойный дизайн =================
// спокойный дизайн по умолчанию: без падающих эффектов ивентов (можно включить в настройках)
if (localStorage.getItem('fx') === null) localStorage.setItem('fx', '0');

// ---------- «Практика»: новые разделы, «Похожие звуки» объединены с «Минимальными парами» ----------
PRACT.forEach(([sec, list]) => { const k = list.findIndex(x => x[0] === 'sounds'); if (k >= 0) list.splice(k, 1); });
PRACT.splice(1, 0, ['Учёба каждый день', [
  ['situ8', 'chat', 'Ситуация дня', 'Как сказать по-английски?', '#2E7CF6'], ['qday8', 'sparkle', 'Вопрос дня', 'Ответьте 2–3 предложениями', '#7B6CFF'],
  ['diary8', 'feather', 'Дневник', '3 предложения в день + проверка', '#12B886'], ['plan8', 'calendar', 'План на неделю', 'ИИ составит по вашим ошибкам', '#F5A524'],
  ['series8', 'film', 'Сериал', 'Новая серия каждую неделю', '#E8590C'], ['visual8', 'image', 'Визуальный словарь', '120 слов с картинками', '#00B8D9'],
  ['pron8', 'mic', 'Произношение по словам', 'Подсветка каждого слова', '#E0558A'], ['snaps8', 'clock', 'Мой голос: до и после', 'Запись раз в месяц', '#A77BFF'],
  ['story8', 'book', 'Моя история', 'ИИ напишет рассказ с вашими словами', '#14A39A'], ['mock8', 'ielts', 'Пробный IELTS', '4 части с оценкой', '#3E8BFF']]]);
const _gm8 = PRACT.find(x => x[0] === 'Игры'); if (_gm8) _gm8[1].unshift(
  ['escape8', 'lock', 'Квест-комната', '10 загадок, чтобы выбраться', '#F5A524'], ['detect8', 'search', 'Детектив', 'Найдите виновного', '#7B6CFF'],
  ['duel8', 'swords', 'Дуэль слов', 'Одни буквы с другом', '#E0558A'], ['puzzle8', 'dialog', 'Пазл-диалог', 'Расставьте реплики', '#2FBF71'],
  ['sixty8', 'timer', '60 секунд', 'Слова на тему голосом', '#F2545B'], ['talk8', 'chat', 'Случайная тема', 'Разговор с ИИ', '#3E8BFF'],
  ['croc8', 'smile', 'Крокодил', 'Для компании', '#E8590C'], ['auction8', 'users', 'Аукцион грамматики', 'Игра для класса', '#12B886']);
const _startPractice8 = startPractice;
startPractice = async function (k) {
  const m = { situ8: situationDay, qday8: questionDay, diary8: diaryPage, plan8: weekPlan, series8: seriesPage, visual8: visualDict, pron8: pronounce, snaps8: voiceSnaps, story8: myStory, mock8: mockIelts,
    escape8: escapeRoom, detect8: detectiveGame, duel8: letterDuel, puzzle8: dialogPuzzle, sixty8: sixtySeconds, talk8: randomTalk, croc8: crocodile, auction8: grammarAuction, sounds: pairsSounds }[k];
  if (!m) return _startPractice8(k);
  H.tap(); S.curPractice = k; if (!S.L) S.L = await loadLessons().catch(() => null);
  try { await m(); } catch (e) { fail(e); }
};

// ---------- главная: «Сегодня» ----------
const _drawExtras2_8 = drawExtras2;
drawExtras2 = async function () {
  const p = _drawExtras2_8(); const u = S.user; if (!u || u.role === 'teacher') return p;
  const host = $('#extras2') || $('#extras'); if (!host || $('#td8')) return p;
  const plan = planGet(), today = (new Date(Date.now() + 5 * 3600e3).getUTCDay() + 6) % 7, pd = plan && plan.days && plan.days[today], pj = pd ? pd.tasks.findIndex((_, j) => !plan.done[today + ':' + j]) : -1, pt = pj >= 0 ? pd.tasks[pj] : null;
  const it = (fn, ic, c, n, d) => `<div class="item press" onclick="${fn}"><div class="ibox" style="--c:${c}">${I(ic, 18)}</div><div class="grow"><b>${t(n)}</b>${d ? `<div class="small">${d}</div>` : ''}</div><span class="chev">${I('right', 18)}</span></div>`;
  host.insertAdjacentHTML('afterbegin', `<div id="td8"><div class="h" style="margin:4px 2px 8px">${t('Сегодня')}</div><div class="card tight" style="margin:0 0 12px">
    ${pt ? it('weekPlan()', 'calendar', '#F5A524', 'План на сегодня', esc(pt)) : ''}
    ${it('situationDay()', 'chat', '#2E7CF6', 'Ситуация дня', t('Как бы вы сказали это по-английски?'))}
    ${it('questionDay()', 'sparkle', '#7B6CFF', 'Вопрос дня', t('Ответьте и сравните с другими'))}
    ${it('promisePage()', 'flag', '#12B886', 'Обещание недели', '<span id="pr8"></span>')}
    ${it('recordsPage()', 'activity', '#E0558A', 'Битва с тенью', t('Вы против себя прошлой недели'))}</div></div>`);
  U('promise_get').then(r => { const e = $('#pr8'); if (e) e.textContent = r.target ? t('{a} из {b} уроков', { a: Math.min(r.done, r.target), b: r.target }) : t('Выберите цель — получите кристаллы'); }).catch(() => {});
  return p;
};

// ---------- профиль ----------
const _me8 = me;
me = async function () {
  await _me8(); const v = $('#main'); if (!v || S.tab !== 'me' || v.querySelector('#v8me')) return; const u = S.user;
  const anchor = v.querySelector('#v7me') || v.querySelector('.card.tight'); if (!anchor) return;
  const it = (fn, ic, c, n, d) => `<div class="item press" onclick="${fn}"><div class="ibox" style="--c:${c}">${I(ic, 20)}</div><div class="grow"><b>${t(n)}</b>${d ? `<div class="small">${t(d)}</div>` : ''}</div><span class="chev">${I('right', 18)}</span></div>`;
  anchor.insertAdjacentHTML('beforebegin', `<div class="h" id="v8me">${t('Мои успехи')}</div><div class="card tight">
    ${u.role === 'teacher' ? '' : it('portfolioPage()', 'award', '#F5A524', 'Портфолио', 'Лучшие работы — видят родители')}
    ${it('recordsPage()', 'activity', '#E0558A', 'Мои рекорды', 'Серии, лучшие дни, цель месяца')}
    ${it('honorBoard()', 'crown', 'var(--gold)', 'Доска почёта', 'Лучшие ученики школы')}
    ${it("postcard('streak')", 'image', '#2E7CF6', 'Открытка достижения', 'Картинка для Telegram')}</div>
    <div class="h">${t('Общение')}</div><div class="card tight">
    ${it('buddyPage()', 'users', '#12B886', 'Напарник для разговора', 'Практика вдвоём')}
    ${it('forumPage()', 'chat', '#7B6CFF', 'Спроси сообщество', 'Вопросы и ответы учеников')}
    ${it('voiceChallenge()', 'mic', '#E8590C', 'Голосовой челлендж', 'Тема недели, ответ голосом')}
    ${it('letterDuel()', 'swords', '#E0558A', 'Дуэль слов', 'Вызовите друга')}</div>`);
};

// ---------- голос озвучки: мужской / женский ----------
const VOICE_F = /female|samantha|serena|karen|moira|tessa|victoria|zira|aria|jenny|libby|sonia|susan|allison|ava|kate|fiona|hazel|emma|joanna|salli|kimberly|google us english$/i;
const VOICE_M = /male|daniel|arthur|alex\b|fred|david|mark|guy|ryan|aaron|rishi|oliver|george|james|thomas|tom\b|matthew|joey|brian|google uk english male/i;
pickVoice = function () {
  const vs = speechSynthesis.getVoices(), gb = localStorage.getItem('ttsAcc') === 'gb', re = gb ? /en[-_]GB/i : /en[-_]US/i, g = localStorage.getItem('ttsGender') || 'f';
  const en = vs.filter(v => re.test(v.lang)), anyEn = vs.filter(v => /^en/i.test(v.lang));
  const want = v => g === 'm' ? (VOICE_M.test(v.name) && !/female/i.test(v.name)) : (VOICE_F.test(v.name) && !VOICE_M.test(v.name.replace(/female/i, '')));
  return en.find(want) || anyEn.find(want) || en.find(v => /Google|Natural|Premium/i.test(v.name)) || en[0] || anyEn[0];
};
speak = function (text, rate = .92) {
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = localStorage.getItem('ttsAcc') === 'gb' ? 'en-GB' : 'en-US'; u.rate = rate * (+(localStorage.getItem('ttsRate') || 1));
    const v = pickVoice(); if (v) u.voice = v;
    const g = localStorage.getItem('ttsGender') || 'f', isM = v && VOICE_M.test(v.name) && !/female/i.test(v.name);
    if (g === 'm' && !isM) u.pitch = .72; else if (g === 'f' && isM) u.pitch = 1.25;
    speechSynthesis.speak(u);
  } catch (e) {}
};

// ---------- настройки: голос, ИИ, эффекты ----------
const _settings8 = settingsSheet;
settingsSheet = function () {
  _settings8(); const sh = $$('.sheet').pop(); if (!sh) return;
  const g = localStorage.getItem('ttsGender') || 'f';
  const first = sh.querySelector('.card.tight') || sh.querySelector('#tt'); if (!first) return;
  first.insertAdjacentHTML('beforebegin', `<div class="card" style="margin:10px 0 0"><b>${t('Голос озвучки')}</b><div class="seg" style="margin:8px 0 0">${[['f', 'Женский'], ['m', 'Мужской']].map(([k, n]) => `<button class="${g === k ? 'on' : ''}" data-vg="${k}">${t(n)}</button>`).join('')}</div>
      <div class="small" style="margin-top:6px">${t('Если на телефоне нет нужного голоса, мы изменим тон доступного.')}</div></div>
    <div class="card" style="margin:10px 0 0"><b>${t('Характер ИИ-учителя')}</b><div class="seg" style="margin:8px 0 0">${[['strict', 'Строгий, но добрый'], ['soft', 'Мягкий']].map(([k, n]) => `<button data-st="${k}">${t(n)}</button>`).join('')}</div>
      <div class="small" style="margin-top:6px">${t('Строгий: не пропускает ошибки и требует точности, но всегда вежлив и поддерживает.')}</div></div>`);
  $$('[data-vg]', sh).forEach(b => b.onclick = () => { localStorage.setItem('ttsGender', b.dataset.vg); $$('[data-vg]', sh).forEach(x => x.classList.toggle('on', x === b)); H.sel(); speak('Hello! Nice to meet you.'); });
  const setSt = v => $$('[data-st]', sh).forEach(x => x.classList.toggle('on', x.dataset.st === v));
  U('my_prefs8').then(r => setSt(r.ai_style)).catch(() => setSt('strict'));
  $$('[data-st]', sh).forEach(b => b.onclick = async () => { setSt(b.dataset.st); H.sel(); try { await U('set_pref2', { p_key: 'ai_style', p_val: b.dataset.st }); toast(t('Сохранено'), true); } catch (e) { fail(e); } });
};
