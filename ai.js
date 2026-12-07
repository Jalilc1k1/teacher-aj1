// ================= v7: ИИ-помощник (Google Gemini) =================
let _c7 = null;
function loadC7() { return _c7 || (_c7 = getJSON('content7.json?v=' + JV).catch(e => { _c7 = null; throw e; })); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const AI_ON = () => !!(S.user && S.user.ai);
// простое оформление ответа ИИ: **жирный**, списки, переносы строк
function mdLite(s) {
  return esc(String(s || '').trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>').replace(/^\s*[-*•]\s+/gm, '• ').replace(/(^|\s)\*(\S[^*]*?)\*(?=\s|$|[.,!?])/g, '$1<i>$2</i>').replace(/\n/g, '<br>');
}
function aiErr(e) {
  const c = e && e.code;
  if (c === 'ai_off') return t('ИИ пока не подключён. Учитель может включить его в разделе «Учитель → ИИ».');
  if (c === 'ai_limit') return t('Лимит ИИ на сегодня закончился. Завтра будет снова.');
  return (e && e.message) || t('Ошибка');
}
// отправить запрос и дождаться ответа (сервер ходит в Gemini сам, ключ не попадает в приложение)
async function aiRun(kind, msgs, ctx) {
  const r = await U('ai_ask', { p_kind: kind, p_msgs: msgs, p_ctx: ctx || '' });
  S.aiLeft = r.left;
  for (let i = 0; i < 80; i++) {
    await sleep(i < 4 ? 900 : 1500);
    const g = await U('ai_get', { p_id: r.id });
    if (g.status === 'ok') return g.text;
    if (g.status === 'error') throw new Error(g.text);
  }
  throw new Error(t('ИИ не ответил. Попробуйте ещё раз.'));
}
async function aiTeacher(kind, text, ctx) {
  const r = await A('admin_ai_ask', { p_kind: kind, p_text: text, p_ctx: ctx || '' });
  for (let i = 0; i < 80; i++) {
    await sleep(i < 4 ? 900 : 1500);
    const g = await A('admin_ai_get', { p_id: r.id });
    if (g.status === 'ok') return g.text;
    if (g.status === 'error') throw new Error(g.text);
  }
  throw new Error(t('ИИ не ответил. Попробуйте ещё раз.'));
}
const aiDots = () => `<div class="aidots"><i></i><i></i><i></i></div>`;
function aiOffCard() {
  return `<div class="card warn"><div class="row" style="align-items:flex-start"><div class="ibox" style="--c:var(--warn)">${I('sparkle', 20)}</div><div class="grow"><b>${t('ИИ ещё не подключён')}</b><div class="small">${S.user.role === 'teacher' ? t('Откройте «Учитель → ИИ» и вставьте бесплатный ключ Gemini.') : t('Попросите учителя подключить ИИ — это бесплатно.')}</div></div></div>${S.user.role === 'teacher' ? `<button class="btn sm mt" onclick="closeAllLayers();TT='ai';go('teach')">${t('Открыть настройки ИИ')}</button>` : ''}</div>`;
}
function closeAllLayers() { $$('.layer').forEach(l => l.close ? l.close() : l.remove()); $$('.sheet').forEach(s => s.close ? s.close() : s.remove()); }
// распознавание речи: язык подсказки
function listen(lang) {
  return new Promise((res, rej) => {
    let rec; try { rec = new SR(); } catch (e) { return rej(new Error(t('Распознавание речи недоступно на этом устройстве'))); }
    rec.lang = lang || 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1; let got = false;
    rec.onresult = ev => { got = true; res(ev.results[0][0].transcript); };
    rec.onerror = ev => rej(new Error(ev.error === 'not-allowed' ? t('Нет доступа к микрофону') : t('Не получилось распознать. Нажмите ещё раз.')));
    rec.onend = () => { if (!got) rej(new Error(t('Не получилось распознать. Нажмите ещё раз.'))); };
    try { rec.start(); } catch (e) { rej(new Error(t('Нет доступа к микрофону'))); }
  });
}

// ---------- главная страница ИИ ----------
async function aiHub() {
  S.curPractice = 'ai';
  const l = openLayer(t('ИИ-помощник'));
  l.body.innerHTML = skel(4, 70);
  let st = null; try { st = await U('ai_status'); } catch (e) {}
  const on = st ? st.on : AI_ON();
  const it = (k, ic, c, n, d) => `<button class="tile press" data-ai="${k}"><div class="ibox" style="--c:${c}">${I(ic, 22)}</div><div><b>${t(n)}</b><div class="small">${t(d)}</div></div></button>`;
  l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><div class="row"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I('sparkle', 22)}</div><div class="grow"><b style="font-size:17px">${t('Ваш ИИ-учитель')}</b><div class="small" style="color:inherit;opacity:.85">${t('Объяснит правило, поговорит с вами по-английски и проверит текст.')}</div></div></div>
      ${on && st ? `<div class="small" style="color:inherit;opacity:.85;margin-top:10px">${t('Сегодня осталось запросов: {n}', { n: Math.max(0, st.limit - st.used) })}</div>` : ''}</div>
    ${on ? '' : aiOffCard()}
    <div class="tiles" style="margin:0 0 10px">${it('tutor', 'chat', '#3E8BFF', 'Спросить учителя', 'Любой вопрос по английскому')}${it('talk', 'mic', '#E0558A', 'Разговор', '12 ситуаций, голосом или текстом')}
      ${it('essay', 'pen', '#7B6CFF', 'Проверка текста', 'Эссе, письмо, сочинение')}${it('speak', 'headphones', '#F5A524', 'Говорение с оценкой', 'Ответьте вслух — ИИ оценит')}
      ${it('word', 'book', '#2FBF71', 'Объясни слово', 'Значение, примеры, как запомнить')}${it('letters', 'mail', '#00B8D9', 'Шаблоны писем', 'Заполните и проверьте')}</div>
    <div class="small" style="text-align:center;margin-top:6px">${t('ИИ может ошибаться. Важные вещи уточняйте у учителя.')}</div>`;
  $$('[data-ai]', l.body).forEach(b => b.onclick = () => {
    const k = b.dataset.ai; H.tap();
    if (k === 'letters') return lettersList();
    if (!on) return toast(t('ИИ пока не подключён. Учитель может включить его в разделе «Учитель → ИИ».'));
    ({ tutor: () => aiChat('tutor'), talk: talkList, essay: essayPick, speak: speakTopics, word: wordExplain })[k]();
  });
}

// ---------- чат с ИИ (репетитор и ролевой разговор) ----------
function aiChat(kind, sc) {
  const talk = kind === 'talk', key = 'aichat_' + (talk ? 'talk_' + sc.id : 'tutor');
  let log = []; try { log = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
  if (talk && !log.length) log = [{ r: 'm', t: sc.first }];
  const l = openLayer(talk ? LT(sc.title) : t('Спросить учителя'));
  let busy = false, voice = talk && localStorage.getItem('aiVoice') !== '0';
  l.right.innerHTML = `<div class="row" style="gap:6px">${talk ? `<button class="iconbtn press" id="vo" title="voice">${I(voice ? 'volume' : 'x', 18)}</button>` : ''}<button class="iconbtn press" id="nw">${I('refresh', 18)}</button></div>`;
  const foot = document.createElement('div'); foot.className = 'lfoot'; foot.style.padding = '10px 12px calc(10px + env(safe-area-inset-bottom))';
  foot.innerHTML = `<div class="row" style="gap:8px">${SR ? `<button class="iconbtn press" id="mc" style="flex:none">${I('mic', 20)}</button>` : ''}<textarea id="tx" rows="1" style="flex:1;min-height:44px;max-height:120px;resize:none" placeholder="${talk ? t('Ответьте по-английски…') : t('Ваш вопрос…')}"></textarea><button class="btn sm" id="sd" style="flex:none;width:48px;padding:0">${I('send', 18)}</button></div>
    ${talk ? '' : `<div class="chips" style="padding:8px 0 0">${['Объясни Present Perfect', 'Чем отличается make и do?', 'Как сказать «я опаздываю»?', 'Когда ставить the?', 'Как быстро выучить слова?'].map(q => `<button data-q="${esc(t(q))}">${t(q)}</button>`).join('')}</div>`}`;
  l.appendChild(foot);
  const bub = (m, i) => {
    if (m.r === 'u') return `<div class="sbub me">${esc(m.t)}</div>`;
    let body = m.t, fix = '';
    if (talk) { const k = body.indexOf('✎'); if (k >= 0) { fix = body.slice(k + 1).trim(); body = body.slice(0, k).trim(); } }
    return `<div class="sbub"><div class="nm">${talk ? esc(sc.who || 'AI') : 'AJ · AI'}</div>${mdLite(body)}${talk ? ` <button class="c-acc" data-say="${i}">${I('volume', 14)}</button>` : ''}${fix ? `<div class="aifix">${I('edit', 13)} ${esc(fix)}</div>` : ''}</div>`;
  };
  const draw = () => {
    l.body.innerHTML = `${talk ? `<div class="small" style="text-align:center;margin:4px 0 10px">${t('Ролевая игра. Отвечайте по-английски — ИИ поправит ошибки (✎).')}</div>` : log.length ? '' : `<div class="center" style="padding:30px 10px 10px"><div class="bigic">${I('sparkle', 34)}</div><b>${t('Спросите что угодно об английском')}</b><div class="sub">${t('Правила, слова, перевод фраз, советы по учёбе.')}</div></div>`}
      <div class="simchat">${log.map(bub).join('')}${busy ? `<div class="sbub">${aiDots()}</div>` : ''}</div>`;
    l.body.scrollTop = l.body.scrollHeight;
    $$('[data-say]', l.body).forEach(b => b.onclick = () => { const m = log[+b.dataset.say]; speak(m.t.split('✎')[0]); });
  };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(log.slice(-40))); } catch (e) {} };
  const send = async txt => {
    txt = (txt || '').trim(); if (!txt || busy) return;
    log.push({ r: 'u', t: txt }); busy = true; draw(); foot.querySelector('#tx').value = ''; H.tap();
    try {
      const a = await aiRun(kind, log.slice(-14), talk ? sc.ctx : '');
      log.push({ r: 'm', t: a }); sfx('ok');
      if (talk && voice) speak(a.split('✎')[0]);
    } catch (e) { log.pop(); toast(aiErr(e)); foot.querySelector('#tx').value = txt; }
    busy = false; save(); draw();
  };
  foot.querySelector('#sd').onclick = () => send(foot.querySelector('#tx').value);
  foot.querySelector('#tx').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } };
  $$('[data-q]', foot).forEach(b => b.onclick = () => send(b.dataset.q));
  const mc = foot.querySelector('#mc'); if (mc) mc.onclick = async () => {
    mc.classList.add('rec'); H.tap();
    try { const s = await listen(talk ? 'en-US' : ({ uz: 'uz-UZ', en: 'en-US' }[LANG] || 'ru-RU')); foot.querySelector('#tx').value = s; if (talk) send(s); }
    catch (e) { toast(e.message); }
    mc.classList.remove('rec');
  };
  l.right.querySelector('#nw').onclick = async () => { if (log.length > 1 && !(await confirmSheet(t('Начать заново?'), t('История этого чата удалится.'), t('Начать заново')))) return; log = talk ? [{ r: 'm', t: sc.first }] : []; save(); draw(); };
  const vo = l.right.querySelector('#vo'); if (vo) vo.onclick = () => { voice = !voice; localStorage.setItem('aiVoice', voice ? '1' : '0'); vo.innerHTML = I(voice ? 'volume' : 'x', 18); if (!voice) try { speechSynthesis.cancel(); } catch (e) {} };
  draw(); if (talk && log.length === 1 && voice) setTimeout(() => speak(sc.first), 400);
  qEvent('practice');
}
async function talkList() {
  const C = await loadC7().catch(fail); if (!C) return;
  const l = openLayer(t('Разговор с ИИ'));
  l.body.innerHTML = `<div class="sub">${t('Выберите ситуацию. ИИ сыграет роль, а вы отвечаете голосом или текстом.')}</div><div class="card tight" style="margin-top:12px">${C.talk.map(s => `<div class="item press" data-t="${s.id}"><div class="ibox">${I(s.icon, 20)}</div><div class="grow"><b>${esc(LT(s.title))}</b><div class="small ellip">${esc(s.first)}</div></div>${localStorage.getItem('aichat_talk_' + s.id) ? `<span class="badge acc">${t('продолжить')}</span>` : ''}<span class="chev">${I('right', 18)}</span></div>`).join('')}</div>`;
  $$('[data-t]', l.body).forEach(b => b.onclick = () => aiChat('talk', C.talk.find(s => s.id === b.dataset.t)));
}

// ---------- проверка текста ----------
async function essayPick() {
  const C = await loadC7().catch(fail); if (!C) return;
  const l = openLayer(t('Проверка текста'));
  l.body.innerHTML = `<div class="sub">${t('Выберите тему или напишите на свою. ИИ поставит оценку, найдёт ошибки и покажет улучшенную версию.')}</div>
    <button class="btn sec mt" id="own">${I('edit', 18)} ${t('Своя тема или любой текст')}</button><div class="h" style="margin:16px 0 6px">${t('Темы для эссе')}</div>
    <div class="card tight" style="margin:0">${C.essays.map((e, i) => `<div class="item press" data-e="${i}"><div class="ibox" style="--c:#7B6CFF">${I('pen', 18)}</div><div class="grow small" style="color:var(--tx)">${esc(e)}</div></div>`).join('')}</div>`;
  l.body.querySelector('#own').onclick = () => essayWrite('');
  $$('[data-e]', l.body).forEach(b => b.onclick = () => essayWrite(C.essays[+b.dataset.e]));
}
function essayWrite(task, kind, initial) {
  kind = kind || 'essay';
  const key = 'aiess_' + (task || 'own').slice(0, 40);
  const l = openLayer(kind === 'letter' ? t('Проверка письма') : t('Проверка текста'));
  l.body.innerHTML = `${task ? `<div class="card" style="margin:4px 0 10px"><div class="small">${t('Задание')}</div><b>${esc(task)}</b></div>` : ''}
    <textarea id="et" rows="12" placeholder="${t('Напишите текст по-английски…')}" style="min-height:240px">${esc(initial || localStorage.getItem(key) || '')}</textarea>
    <div class="row small" style="margin:6px 2px"><span class="grow" id="wc"></span><span>${t('Рекомендуем 120–250 слов')}</span></div>
    <button class="btn mt" id="ck">${I('sparkle', 18)} ${t('Проверить с ИИ')}</button><div id="res"></div>`;
  const ta = l.body.querySelector('#et'), wc = () => { const n = (ta.value.match(/[A-Za-z']+/g) || []).length; l.body.querySelector('#wc').textContent = t('Слов: {n}', { n }); };
  ta.oninput = () => { wc(); try { localStorage.setItem(key, ta.value); } catch (e) {} }; wc();
  l.body.querySelector('#ck').onclick = async () => {
    const v = ta.value.trim(); if ((v.match(/[A-Za-z']+/g) || []).length < 8) return toast(t('Напишите хотя бы пару предложений по-английски'));
    if (!AI_ON()) return toast(aiErr({ code: 'ai_off' }));
    const b = l.body.querySelector('#ck'), res = l.body.querySelector('#res'); b.disabled = true; res.innerHTML = `<div class="card">${aiDots()}<div class="small">${t('ИИ читает ваш текст…')}</div></div>`;
    try { const a = await aiRun(kind, [{ r: 'u', t: v }], task); res.innerHTML = `<div class="card aiout">${mdLite(a)}</div>`; sfx('win'); qEvent('practice'); setTimeout(() => res.scrollIntoView({ behavior: 'smooth' }), 100); }
    catch (e) { res.innerHTML = ''; toast(aiErr(e)); }
    b.disabled = false;
  };
}

// ---------- говорение с оценкой ----------
async function speakTopics() {
  const C = await loadC7().catch(fail); if (!C) return;
  const l = openLayer(t('Говорение с оценкой'));
  l.body.innerHTML = `<div class="sub">${t('Нажмите на микрофон и отвечайте 30–60 секунд. ИИ оценит ответ, исправит ошибки и подскажет, как сказать лучше.')}</div>
    <div class="card tight" style="margin-top:12px">${C.topics.map((q, i) => `<div class="item press" data-q="${i}"><div class="ibox" style="--c:#F5A524">${I('mic', 18)}</div><b class="grow" style="font-size:14.5px">${esc(q)}</b></div>`).join('')}</div>`;
  $$('[data-q]', l.body).forEach(b => b.onclick = () => speakAnswer(C.topics[+b.dataset.q]));
}
function speakAnswer(topic) {
  const l = openLayer(t('Говорение'));
  let text = '';
  const draw = (res) => {
    l.body.innerHTML = `<div class="card" style="margin:4px 0 12px"><div class="small">${t('Вопрос')}</div><div class="row"><b class="grow" style="font-size:17px">${esc(topic)}</b><button class="c-acc" id="sp">${I('volume', 20)}</button></div></div>
      ${SR ? `<div class="center" style="padding:10px 0"><button class="play" id="mic" style="width:84px;height:84px;border-radius:50%">${I('mic', 36)}</button><div class="small" id="ms">${t('Нажмите и говорите. Можно несколько раз — текст допишется.')}</div></div>` : `<div class="card warn small">${t('Распознавание речи недоступно. Напишите ответ текстом.')}</div>`}
      <textarea id="ans" rows="5" placeholder="${t('Здесь появится ваш ответ (можно исправить)')}">${esc(text)}</textarea>
      <button class="btn mt" id="ck">${I('sparkle', 18)} ${t('Оценить ответ')}</button><div id="res">${res || ''}</div>`;
    l.body.querySelector('#sp').onclick = () => speak(topic);
    l.body.querySelector('#ans').oninput = e => text = e.target.value;
    const mic = l.body.querySelector('#mic'); if (mic) mic.onclick = async () => {
      mic.classList.add('rec'); l.body.querySelector('#ms').textContent = t('Слушаю…');
      try { const s = await listen('en-US'); text = (text ? text + ' ' : '') + s; l.body.querySelector('#ans').value = text; l.body.querySelector('#ms').textContent = t('Записано. Можно добавить ещё.'); }
      catch (e) { l.body.querySelector('#ms').textContent = e.message; }
      mic.classList.remove('rec');
    };
    l.body.querySelector('#ck').onclick = async () => {
      if ((text.match(/[A-Za-z']+/g) || []).length < 5) return toast(t('Скажите хотя бы одно-два предложения'));
      const b = l.body.querySelector('#ck'), res = l.body.querySelector('#res'); b.disabled = true; res.innerHTML = `<div class="card">${aiDots()}</div>`;
      try { const a = await aiRun('speak', [{ r: 'u', t: text }], topic); res.innerHTML = `<div class="card aiout">${mdLite(a)}</div>`; sfx('win'); qEvent('practice'); }
      catch (e) { res.innerHTML = ''; toast(aiErr(e)); }
      b.disabled = false;
    };
  };
  draw();
}

// ---------- объясни слово ----------
function wordExplain(w) {
  const sh = openSheet(`<div class="h2">${t('Объясни слово')}</div><div class="sub">${t('Английское слово или фраза')}</div><input id="ww" value="${esc(w || '')}" placeholder="e.g. take off" autocapitalize="off"><button class="btn mt" id="go">${I('sparkle', 18)} ${t('Объяснить')}</button><div id="res"></div>`);
  const go = async () => {
    const v = sh.querySelector('#ww').value.trim(); if (!v) return;
    const res = sh.querySelector('#res'); res.innerHTML = `<div class="card" style="margin:12px 0 0">${aiDots()}</div>`;
    try { const a = await aiRun('word', [{ r: 'u', t: v }], ''); res.innerHTML = `<div class="card aiout" style="margin:12px 0 0"><div class="row"><b class="grow" style="font-size:18px">${esc(v)}</b><button class="c-acc" id="sp">${I('volume', 20)}</button></div>${mdLite(a)}</div>`; res.querySelector('#sp').onclick = () => speak(v); }
    catch (e) { res.innerHTML = ''; toast(aiErr(e)); }
  };
  sh.querySelector('#go').onclick = go; sh.querySelector('#ww').onkeydown = e => { if (e.key === 'Enter') go(); };
  if (w) go();
}

// ---------- «Почему неправильно?» в уроке ----------
const _showFoot7 = showFoot;
showFoot = function (ok, sub) {
  _showFoot7(ok, sub);
  try {
    if (ok || !AI_ON() || !P || !P.cur) return;
    const e = P.cur, f = P.l.querySelector('.lfoot'), nx = f && f.querySelector('#nx'); if (!nx) return;
    const b = document.createElement('button'); b.className = 'btn ghost sm'; b.style.margin = '0 0 8px'; b.innerHTML = `${I('sparkle', 16)} ${t('Почему неправильно? (ИИ)')}`;
    nx.before(b);
    b.onclick = async () => {
      b.disabled = true; b.innerHTML = aiDots();
      const ans = e.t === 'mcq' || e.t === 'listen' ? e.opts[P.sel] : e.t === 'fix' ? e.words[P.sel] : (P.l.querySelector('#ti') || {}).value || (P.picked || []).map(i => e.words[i]).join(' ');
      const right = e.t === 'mcq' || e.t === 'listen' ? e.opts[e.a] : e.t === 'fix' ? e.words.map((w, i) => i === e.bad ? e.fix : w).join(' ') : Array.isArray(e.a) ? e.a.join(' ') : e.a;
      const q = `Exercise: ${t(e.p || '')}\nQuestion: ${e.q || e.say || ''}\n${e.opts ? 'Options: ' + e.opts.join(' / ') + '\n' : ''}Student answered: ${ans || '-'}\nCorrect answer: ${right}`;
      try { const a = await aiRun('why', [{ r: 'u', t: q }], ''); openSheet(`<div class="row"><div class="ibox">${I('sparkle', 20)}</div><div class="h2 grow" style="margin:0">${t('Объяснение')}</div></div><div class="card aiout" style="margin:12px 0 0">${mdLite(a)}</div><div class="small" style="margin-top:8px">${t('ИИ может ошибаться.')}</div>`); b.remove(); }
      catch (er) { toast(aiErr(er)); b.disabled = false; b.innerHTML = `${I('sparkle', 16)} ${t('Почему неправильно? (ИИ)')}`; }
    };
  } catch (er) {}
};
