// ================= Ивенты года, сезонный путь, босс недели, цель, итоги недели =================
const LT = o => (o && (o[LANG] || o.ru)) || '';           // текст на языке интерфейса
const wTr = w => LANG === 'uz' && w[2] ? w[2] : w[1];      // перевод слова [en, ru, uz]
const dayNum = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5);
const todayNum = () => dayNum(todayStr());
function activeEvents() { const n = todayNum(); return (S.EV || []).filter(e => n >= dayNum(e.start) && n <= dayNum(e.end)); }
function upcomingEvent() { const n = todayNum(); return (S.EV || []).filter(e => dayNum(e.start) > n).sort((a, b) => dayNum(a.start) - dayNum(b.start))[0]; }
const evDaysLeft = e => dayNum(e.end) - todayNum();
const evPoints = st => st ? st.points : 0;

// ---------- карточки на главной ----------
async function drawEvx() {
  const el = $('#evx'); if (!el) return;
  try { if (!S.EV) S.EV = await loadEvents(); } catch (e) { return; }
  const act = activeEvents(), u = S.user; let h = '';
  for (const e of act) {
    const st = S.evst && S.evst[e.id], pts = evPoints(st), next = e.tiers.find(x => pts < x[0]) || e.tiers[e.tiers.length - 1];
    const claimable = st && e.tiers.some((x, i) => pts >= x[0] && !st.claimed.includes(i));
    h += `<div class="card evcard press" style="--ec:${e.color}" onclick="openEvent('${e.id}')"><div class="row"><div class="ibox" style="--c:${e.color}">${I(e.icon, 22)}</div>
      <div class="grow"><div class="small">${t('Ивент')} · ${t('ещё {d} дн.', { d: evDaysLeft(e) + 1 })}</div><b style="font-size:16px">${esc(LT(e.title))}</b></div>${claimable ? `<span class="badge ok">${I('gift', 12)} ${t('Награда')}</span>` : I('right', 18)}</div>
      ${e.id.startsWith('ny') ? nyCountdown() : ''}
      <div class="row" style="margin-top:10px;gap:10px"><div class="bar grow"><i style="width:${Math.min(100, pts / next[0] * 100)}%;background:${e.color}"></i></div><b style="font-size:13px">${pts}/${next[0]}</b></div></div>`;
  }
  if (!act.length) { const nx = upcomingEvent(); if (nx && dayNum(nx.start) - todayNum() <= 10) h += `<div class="card row press" onclick="openEvent('${nx.id}')"><div class="ibox" style="--c:${nx.color}">${I(nx.icon, 20)}</div><div class="grow"><b>${esc(LT(nx.title))}</b><div class="small">${t('Начнётся через {d} дн.', { d: dayNum(nx.start) - todayNum() })}</div></div>${I('right', 18)}</div>`; }
  el.innerHTML = h;
  applyFx(act[0] && act[0].fx);
  if (act.length && u.role !== 'teacher') {
    const need = act.filter(e => !S.evst || !S.evst[e.id]);
    if (need.length) { S.evst = S.evst || {}; await Promise.all(need.map(e => U('event_status', { p_id: e.id, p_from: e.start, p_to: e.end }).then(r => S.evst[e.id] = r).catch(() => {}))); if (need.some(e => S.evst[e.id])) drawEvx(); }
  }
}
function nyCountdown() {
  const now = Date.now() + 5 * 3600e3, d = new Date(now), y = d.getUTCMonth() === 11 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
  const target = Date.UTC(y, 0, 1), left = target - now;
  if (left <= 0 || left > 32 * 864e5) return '';
  const dd = Math.floor(left / 864e5), hh = Math.floor(left % 864e5 / 3600e3), mm = Math.floor(left % 3600e3 / 60e3);
  return `<div class="small" style="margin-top:8px">${I('clock', 12)} ${t('До Нового года: {d} дн. {h} ч {m} мин', { d: dd, h: hh, m: mm })}</div>`;
}

// ---------- эффекты (снег, лепестки…) ----------
function applyFx(fx) {
  let box = $('#efx');
  const on = fx && localStorage.getItem('fx') !== '0' && S.tab === 'learn' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!on) { box && box.remove(); return; }
  if (box && box.dataset.fx === fx) return; box && box.remove();
  box = document.createElement('div'); box.id = 'efx'; box.dataset.fx = fx; box.setAttribute('aria-hidden', 'true');
  const n = 16; let h = '';
  for (let i = 0; i < n; i++) h += `<i class="fx-${fx}" style="left:${(i * 61) % 100}%;animation-delay:${(i * 1.37) % 9}s;animation-duration:${9 + (i % 5) * 2.2}s;--s:${0.6 + (i % 4) * 0.25}"></i>`;
  box.innerHTML = h; app.appendChild(box);
}

// ---------- страница ивента ----------
async function openEvent(id) {
  if (!S.EV) S.EV = await loadEvents();
  const e = S.EV.find(x => x.id === id); if (!e) return;
  const l = openLayer(LT(e.title)); l.body.innerHTML = skel(3, 100);
  const n = todayNum(), started = n >= dayNum(e.start), ended = n > dayNum(e.end) + 3;
  const draw = async () => {
    let st = null;
    if (started && S.user.role !== 'teacher') { try { st = await U('event_status', { p_id: e.id, p_from: e.start, p_to: e.end }); S.evst = S.evst || {}; S.evst[e.id] = st; } catch (er) {} }
    if (!l.isConnected) return;
    const pts = evPoints(st), tasks = st ? st.tasks : [];
    const T = [['words', 'cards', 'Слова ивента', '10 слов: тренировка'], ['read', 'reading', 'Текст ивента', 'Прочитайте и ответьте'], ['flash', 'repeat', 'Карточки', 'Повторите слова ивента']];
    l.body.innerHTML = `<div class="evhead" style="--ec:${e.color}"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18);width:56px;height:56px;border-radius:18px">${I(e.icon, 30)}</div>
        <div><div class="small" style="color:inherit;opacity:.85">${fmtDate(e.start)} — ${fmtDate(e.end)}</div><div class="h2" style="margin:2px 0 0;color:#fff">${esc(LT(e.title))}</div><div style="opacity:.9;font-size:14px">${esc(LT(e.desc))}</div></div></div>
      ${!started ? `<div class="card">${t('Ивент начнётся {d}. Заходите!', { d: fmtDate(e.start) })}</div>` : ''}
      ${started ? `<div class="card"><div class="row"><b class="grow">${t('Ваши очки')}</b><b style="color:${e.color};font-size:20px">${pts}</b></div><div class="small">${t('Очки = опыт (XP) за время ивента + 50 за каждое задание')}</div></div>` : ''}
      <div class="h">${t('Задания')}</div><div class="card tight">${T.map(([k, ic, n, d]) => `<div class="item ${started ? 'press' : ''}" ${started ? `onclick="eventTask('${e.id}','${k}')"` : ''}><div class="ibox" style="--c:${e.color}">${I(ic, 18)}</div><div class="grow"><b>${t(n)}</b><div class="small">${t(d)} · +50</div></div>${tasks.includes(k) ? `<span class="c-ok">${I('checkc', 20)}</span>` : I('right', 18)}</div>`).join('')}</div>
      <div class="h">${t('Награды')}</div><div class="card tight">${e.tiers.map(([need, gems, item], i) => { const got = st && st.claimed.includes(i), can = st && pts >= need && !got && !ended;
        return `<div class="item"><div class="ibox" style="--c:${pts >= need ? 'var(--gold)' : 'var(--tx3)'}">${I(item ? (item.startsWith('theme') ? 'palette' : 'frame') : 'gem', 18)}</div><div class="grow"><b>${need} ${t('очков')}</b><div class="small">${rewardName(gems, item)}</div></div>${got ? `<span class="c-ok">${I('checkc', 20)}</span>` : can ? `<button class="btn sm" data-tier="${i}">${t('Забрать')}</button>` : `<span class="small">${Math.min(pts, need)}/${need}</span>`}</div>`; }).join('')}</div>
      <div class="h">${t('Слова ивента')}</div><div class="card tight">${e.words.map(w => `<div class="item press" onclick="speak(${esc(JSON.stringify(w[0]))})"><span class="c-acc">${I('volume', 16)}</span><b class="grow">${esc(w[0])}</b><span class="small">${esc(wTr(w))}</span></div>`).join('')}</div>
      ${st && st.top.length ? `<div class="h">${t('Лучшие в ивенте')}</div><div class="card tight">${st.top.map((x, i) => `<div class="item"><b style="width:22px;color:var(--tx2)">${i + 1}</b>${ava(x, 32)}<b class="grow">${esc(x.first_name)}</b><b class="c-xp">${x.xp}</b></div>`).join('')}</div>` : ''}`;
    $$('[data-tier]', l.body).forEach(b => b.onclick = async () => {
      const i = +b.dataset.tier, [need, gems, item] = e.tiers[i]; b.disabled = true;
      try { const r = await U('event_claim2', { p_id: e.id, p_from: e.start, p_to: e.end, p_tier: i, p_need: need, p_gems: gems, p_item: item }); setUser(r.user); confetti(); sfx('win'); toast(t('Награда получена'), true); if (item && item.startsWith('theme:')) offerTheme(item.slice(6)); draw(); }
      catch (er) { fail(er); b.disabled = false; }
    });
  };
  l.refresh = draw; S.evLayer = l; draw();
}
function rewardName(gems, item) {
  const parts = [];
  if (gems) parts.push(`${gems} ${t('кристаллов')}`);
  if (item) { const [k, v] = item.split(':'); parts.push(k === 'theme' ? t('Тема «{n}»', { n: t(THEME_NAMES[v] || v) }) : k === 'frame' ? t('Рамка «{n}»', { n: t((FRAMES[v] || [v])[0]) }) : v); }
  return parts.join(' + ');
}
async function offerTheme(th) { if (await confirmSheet(t('Новая тема!'), t('Включить тему «{n}» сейчас?', { n: t(THEME_NAMES[th] || th) }), t('Включить'))) setPref('theme', th).then(() => toast(t('Тема применена'), true)).catch(fail); }
async function eventTask(id, k) {
  const e = S.EV.find(x => x.id === id); if (!e) return;
  const done = async () => { try { await U('event_task', { p_id: id, p_task: k }); } catch (er) {} S.evst && delete S.evst[id]; S.evLayer && S.evLayer.isConnected && S.evLayer.refresh(); };
  const W = e.words.map(w => ({ en: w[0], ru: wTr(w) }));
  if (k === 'words') {
    const ex = [];
    const opt = (w, key) => { const o = shuffleArr([w[key], ...shuffleArr(W.filter(x => x[key] !== w[key])).slice(0, 3).map(x => x[key])]); return { opts: o, a: o.indexOf(w[key]) }; };
    shuffleArr(W).slice(0, 5).forEach(w => ex.push({ t: 'mcq', p: 'Выберите перевод', q: w.en, say: w.en, ...opt(w, 'ru') }));
    shuffleArr(W).slice(0, 5).forEach(w => ex.push({ t: 'mcq', p: 'Как это по-английски?', q: w.ru, say: w.en, ...opt(w, 'en') }));
    ex.push({ t: 'match', p: 'Соедините пары', pairs: shuffleArr(W).slice(0, 5).map(w => [w.en, w.ru]) });
    shuffleArr(W.filter(w => !w.en.includes(' '))).slice(0, 3).forEach(w => ex.push({ t: 'type', p: 'Напишите по-английски', q: w.ru, a: w.en, say: w.en }));
    runPlayer({ mode: 'event', id: 0, exercises: shuffleArr(ex), requeue: true, onFinish: async m => { await done(); return { title: t('Задание выполнено'), summary: t('+50 очков ивента. Ошибок: {m}', { m }), icon: e.icon }; } });
  } else if (k === 'read') {
    const l = openLayer(LT(e.title)); let i = 0, ok = 0;
    const draw = () => {
      if (i >= e.qs.length) { done(); return resultScreen(l, t('Текст прочитан'), t('Правильно {k} из {n}', { k: ok, n: e.qs.length }) + ' · +50', () => eventTask(id, k)); }
      const q = e.qs[i];
      l.body.innerHTML = `<div class="card sel" style="line-height:1.65;font-size:16px">${esc(e.text)}</div>${TTS ? `<button class="btn sec sm" id="rd">${I('volume', 16)} ${t('Прослушать')}</button>` : ''}<div class="h">${i + 1}/${e.qs.length}. ${esc(q.q)}</div>${q.opts.map((o, j) => `<button class="opt" data-j="${j}"><span>${esc(o)}</span></button>`).join('')}`;
      const rd = l.querySelector('#rd'); if (rd) rd.onclick = () => speak(e.text, .9);
      $$('[data-j]', l.body).forEach(b => b.onclick = () => { const j = +b.dataset.j; if (j === q.a) { ok++; sfx('ok'); b.classList.add('okk'); } else { sfx('bad'); b.classList.add('badd'); l.body.querySelector(`[data-j="${q.a}"]`).classList.add('okk'); } setTimeout(() => { i++; draw(); }, 700); });
    };
    draw();
  } else { flashcards(W, LT(e.title)); setTimeout(done, 1500); }
}

// ---------- сезонный путь наград (месяц) ----------
const seasonReward = n => n === 30 ? { gems: 100, item: 'frame:season' } : n === 10 ? { chest: 1 } : n === 20 ? { chest: 2 } : n % 5 === 0 ? { gems: 25 } : { gems: 10 };
async function openSeason() {
  const l = openLayer(t('Путь наград')); l.body.innerHTML = skel(2, 120);
  const draw = async () => {
    let s; try { s = await U('season_get'); } catch (e) { l.body.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
    const lvl = Math.min(30, Math.floor(s.xp / 50)), mName = new Date(todayStr() + 'T00:00:00').toLocaleString(LANG === 'uz' ? 'uz' : LANG === 'en' ? 'en' : 'ru', { month: 'long' });
    l.body.innerHTML = `<div class="card accent"><div class="row"><div class="grow"><div class="small" style="color:inherit;opacity:.8">${t('Сезон')} · ${esc(mName)} · ${t('ещё {d} дн.', { d: s.days_left })}</div><div class="h2" style="margin:4px 0 0;color:inherit">${t('Ступень {n} из 30', { n: lvl })}</div></div><b style="font-size:22px">${s.xp} XP</b></div><div class="bar" style="margin-top:10px;background:rgba(255,255,255,.25)"><i style="width:${lvl / 30 * 100}%;background:#fff"></i></div><div class="small" style="color:inherit;opacity:.85;margin-top:8px">${t('Каждые 50 XP за месяц — новая ступень. 1-го числа путь начинается заново.')}</div></div>
      <div class="seasongrid">${Array.from({ length: 30 }, (_, k) => { const n = k + 1, rw = seasonReward(n), got = s.claimed.includes(n), can = s.xp >= n * 50 && !got;
        return `<button class="sstep ${got ? 'got' : can ? 'can' : s.xp >= n * 50 ? '' : 'lock'}" data-n="${n}" ${can ? '' : 'disabled'}><span class="small">${n}</span>${rw.item ? I('frame', 20) : rw.chest ? I('box', 20) : I('gem', 18)}<b>${rw.item ? '+100' : rw.chest ? '×' + rw.chest : '+' + rw.gems}</b>${got ? `<i class="c-ok">${I('check', 12, 3)}</i>` : ''}</button>`; }).join('')}</div>
      <div class="small wrap" style="margin-top:10px">${t('30-я ступень: 100 кристаллов и золотая рамка «Сезон».')}</div>`;
    $$('[data-n]', l.body).forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await U('season_claim', { p_tier: +b.dataset.n }); setUser(r.user); sfx('win'); H.ok(); if (+b.dataset.n % 10 === 0) confetti(); draw(); } catch (e) { fail(e); b.disabled = false; } });
  };
  draw();
}

// ---------- босс недели ----------
const BOSSES = [['Ленивец', 'Lenivets', 'The Sloth', '#8C9BA8'], ['Забывака', 'Unutqoq', 'The Forgetter', '#A77BFF'], ['Дракон Грамматики', 'Grammatika ajdahosi', 'Grammar Dragon', '#F2545B'], ['Тень Прокрастинации', 'Kechiktirish soyasi', 'Shadow of Procrastination', '#5D6294'], ['Король Опечаток', 'Xatolar qiroli', 'King of Typos', '#F5A524'], ['Туман Неуверенности', 'Ishonchsizlik tumani', 'Fog of Doubt', '#00B8D9']];
async function drawBoss(el) {
  if (!el || S.user.role === 'teacher') return;
  let b; try { b = S.boss = await U('boss_get'); } catch (e) { return; }
  const bs = BOSSES[b.week % BOSSES.length], name = LANG === 'uz' ? bs[1] : LANG === 'en' ? bs[2] : bs[0], left = Math.max(0, b.hp - b.dmg), dead = left === 0;
  el.innerHTML = `<div class="card press" onclick="bossSheet()"><div class="row"><div class="ibox" style="--c:${bs[3]}">${I('swords', 20)}</div><div class="grow"><div class="small">${t('Босс недели')}${b.group ? ' · ' + t('вся группа') : ''}</div><b>${esc(name)}</b></div>${dead ? (b.claimed ? `<span class="c-ok">${I('checkc', 20)}</span>` : `<span class="badge ok">${I('gift', 12)} ${t('Награда')}</span>`) : `<b style="font-size:13px">${left} HP</b>`}</div>
    <div class="bar" style="margin-top:10px"><i style="width:${Math.min(100, left / b.hp * 100)}%;background:var(--bad)"></i></div></div>`;
}
function bossSheet() {
  const b = S.boss; if (!b) return; const bs = BOSSES[b.week % BOSSES.length], name = LANG === 'uz' ? bs[1] : LANG === 'en' ? bs[2] : bs[0], left = Math.max(0, b.hp - b.dmg);
  const sh = openSheet(`<div class="bigic" style="--c:${bs[3]};margin:4px auto 10px">${I('swords', 34)}</div><div class="h2" style="text-align:center">${esc(name)}</div>
    <div class="sub" style="text-align:center">${b.group ? t('Вся группа бьёт босса своим опытом. Каждый XP — это удар!') : t('Каждый XP за неделю — это удар по боссу. Вступите в группу, чтобы сражаться вместе.')}</div>
    <div class="card" style="margin:12px 0"><div class="row"><b class="grow">${t('Здоровье')}</b><b>${left}/${b.hp}</b></div><div class="bar" style="margin-top:8px"><i style="width:${left / b.hp * 100}%;background:var(--bad)"></i></div><div class="small" style="margin-top:8px">${t('Осталось дней: {d}', { d: b.days_left })}</div></div>
    ${b.top.length ? `<div class="card tight" style="margin:0 0 12px">${b.top.map((x, i) => `<div class="item"><b style="width:20px">${i + 1}</b><b class="grow">${esc(x.first_name)}</b><span class="c-xp">${x.xp} ${t('урона')}</span></div>`).join('')}</div>` : ''}
    ${left === 0 && !b.claimed ? `<button class="btn" id="bc">${I('gift', 18)} ${t('Забрать награду: 30 кристаллов и сундук')}</button>` : left === 0 ? `<div class="badge ok">${I('check', 13)} ${t('Награда получена')}</div>` : `<div class="small">${t('Награда за победу: 30 кристаллов и сундук')}</div>`}`);
  const bc = sh.querySelector('#bc'); if (bc) bc.onclick = async () => { try { const r = await U('boss_claim'); setUser(r.user); confetti(); sh.close(); toast(t('Босс повержен!'), true); drawBoss($('#xboss')); } catch (e) { fail(e); } };
}

// ---------- личная цель и план ----------
function goalCard() {
  const g = S.user.goal; if (!g || !g.date || S.user.role === 'teacher') return '';
  const days = Math.max(1, dayNum(g.date) - todayNum()); let left = 0; if (g.lv && PROG) for (let i = PROG.base; i <= g.lv * 50; i++) if (!PROG.stars[i]) left++;
  const per = g.lv ? Math.ceil(left / days) : null, past = dayNum(g.date) < todayNum();
  return `<div class="card row press" onclick="goalPlanSheet()"><div class="ibox" style="--c:#3E8BFF">${I('flag', 20)}</div><div class="grow"><b>${esc(g.title)}</b><div class="small">${past ? t('Срок прошёл — поставьте новую цель') : g.lv ? (left ? t('{d} дн. · проходите {n} урок(ов) в день', { d: days, n: per }) : t('Уроки для цели пройдены!')) : t('До цели {d} дн.', { d: days })}</div></div>${I('right', 18)}</div>`;
}
function goalPlanSheet() {
  const g = S.user.goal || {}, lvOpts = LVL_NAMES.map((n, i) => `<option value="${i + 1}" ${g.lv === i + 1 ? 'selected' : ''}>${i + 1}. ${n}</option>`).join('');
  const def = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const sh = openSheet(`<div class="h2">${t('Моя цель')}</div><div class="sub">${t('Например: «Пройти Elementary к лету» или «IELTS 6.5 в мае». Приложение посчитает, сколько уроков проходить в день.')}</div>
    <label>${t('Цель')}</label><input id="gt" maxlength="60" value="${esc(g.title || '')}" placeholder="${t('Например: IELTS 6.5')}">
    <label>${t('Пройти уровень (необязательно)')}</label><select id="gl" class="selx"><option value="">—</option>${lvOpts}</select>
    <label>${t('К какой дате')}</label><input id="gd" type="date" value="${g.date || def}" min="${todayStr()}">
    <button class="btn mt" id="gs">${t('Сохранить')}</button>${g.date ? `<button class="btn ghost mt" id="gx">${t('Удалить цель')}</button>` : ''}`);
  sh.querySelector('#gs').onclick = async () => {
    const title = sh.querySelector('#gt').value.trim(), lv = +sh.querySelector('#gl').value || null, date = sh.querySelector('#gd').value;
    if (!title || !date) return toast(t('Заполните цель и дату'));
    try { await setPref('plan', JSON.stringify({ title, lv, date })); sh.close(); toast(t('Цель сохранена'), true); if (S.tab === 'learn') drawExtras2(); } catch (e) { fail(e); }
  };
  const gx = sh.querySelector('#gx'); if (gx) gx.onclick = async () => { try { await setPref('plan', ''); sh.close(); if (S.tab === 'learn') drawExtras2(); } catch (e) { fail(e); } };
}

// ---------- итоги недели ----------
async function weekSummary(auto) {
  let s; try { s = await U('summary_week'); } catch (e) { if (!auto) fail(e); return; }
  const cmp = (a, b) => b ? (a >= b ? `<span class="c-ok">▲ ${a - b}</span>` : `<span class="c-bad">▼ ${b - a}</span>`) : '';
  const row = (ic, n, a, b) => `<div class="item"><div class="ibox">${I(ic, 18)}</div><b class="grow">${t(n)}</b><b>${a}</b><span class="small" style="min-width:52px;text-align:right">${cmp(a, b)}</span></div>`;
  const sh = openSheet(`<div class="bigic" style="--c:var(--gold);margin:4px auto 10px">${I('chart', 32)}</div><div class="h2" style="text-align:center">${auto ? t('Итоги прошлой недели') : t('Итоги недели')}</div>
    <div class="card tight" style="margin:12px 0">${auto ? row('zap', 'Опыт (XP)', s.last.xp, 0) + row('book', 'Уроков', s.last.lessons, 0) + row('calendar', 'Дней с занятиями', s.last.days, 0)
      : row('zap', 'Опыт (XP)', s.this.xp, s.last.xp) + row('book', 'Уроков', s.this.lessons, s.last.lessons) + row('calendar', 'Дней с занятиями', s.this.days, s.last.days)}
      ${row('brain', 'Слов в повторении', s.words, 0)}${row('flame', 'Серия', s.streak, 0)}</div>
    <div class="sub" style="text-align:center">${(auto ? s.last.days : s.this.days) >= 5 ? t('Отличная неделя! Так держать.') : t('Попробуйте заниматься хотя бы 5 дней в неделю — так слова запоминаются лучше.')}</div>
    <button class="btn mt" id="ok">${t('Отлично')}</button>`);
  sh.querySelector('#ok').onclick = () => sh.close();
}
function maybeWeekSummary() {
  const u = S.user; if (!u || u.role === 'teacher' || u.lessons_done < 3) return;
  const wk = Math.floor((todayNum() - dayNum('2024-01-01')) / 7), d = new Date(todayStr() + 'T00:00:00Z').getUTCDay();
  if ((d === 1 || d === 2) && localStorage.getItem('wsum') != wk && !$('.sheet') && !$('.layer')) { localStorage.setItem('wsum', wk); weekSummary(true); }
}

// ---------- знакомство с приложением ----------
function onboard(force) {
  if (!force && (localStorage.getItem('onb') || (S.user && (S.user.role === 'teacher' || S.user.lessons_done > 0)))) return;
  localStorage.setItem('onb', '1');
  const SL = [['home', 'var(--acc)', 'Добро пожаловать!', '400 уроков от Starter до Advanced. Проходите по 1–3 урока в день — серия и кристаллы растут.'],
    ['brain', '#A77BFF', 'Слова не забываются', 'Слова из уроков возвращаются через 1, 3, 7 и 30 дней. Кнопка «Повторение слов» на главной.'],
    ['target', 'var(--ok)', 'Практика и игры', 'Wordle, кроссворд, дуэли, IELTS-зона, мини-курсы, диалоги с персонажами — во вкладке «Практика».'],
    ['gift', 'var(--gold)', 'Ивенты весь год', 'Новый год, Навруз, лето, неделя загадок… В каждом ивенте — свои слова, задания и награды.'],
    ['users', '#00B8D9', 'Группа и друзья', 'Чат группы, отметка на занятии по QR, викторины учителя, рейтинг и живые дуэли.']];
  let i = 0;
  const ov = document.createElement('div'); ov.className = 'onb'; app.appendChild(ov);
  const close = () => { ov.remove(); popBack(close); };
  const draw = () => { const [ic, c, h, d] = SL[i];
    ov.innerHTML = `<div class="onbc glass"><div class="bigic pop" style="--c:${c};width:84px;height:84px;border-radius:26px;margin:0 auto">${I(ic, 42)}</div><h1 class="h1" style="text-align:center;margin-top:14px">${t(h)}</h1><div class="sub" style="text-align:center;font-size:15px">${t(d)}</div>
      <div class="row" style="justify-content:center;gap:6px;margin:16px 0">${SL.map((_, k) => `<span style="width:${k === i ? 22 : 8}px;height:8px;border-radius:4px;background:${k === i ? c : 'var(--line)'};transition:.2s"></span>`).join('')}</div>
      <button class="btn" id="nx">${i < SL.length - 1 ? t('Дальше') : t('Начать')}</button>${i < SL.length - 1 ? `<button class="btn ghost mt" id="sk">${t('Пропустить')}</button>` : ''}</div>`;
    ov.querySelector('#nx').onclick = () => { H.tap(); if (++i >= SL.length) close(); else draw(); };
    const sk = ov.querySelector('#sk'); if (sk) sk.onclick = close; };
  pushBack(close); draw();
}
