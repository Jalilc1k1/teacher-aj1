// ================= Панель учителя =================
let TT = 'over', USORT = 'xp', UQ = '', UGF = 'all', SUBF = 'new', CHM = 'lessons', TLV = 1, ATTG = null;
const LV7 = ['Не начали', 'Starter', 'Beginner', 'Elementary', 'Pre-Int', 'Intermediate', 'Upper-Int', 'Everyday', 'Advanced'];
let TLS = 'stats', THW = 'subs';
function lname(id) { if (!id) return t('Урок учителя'); const l = S.L && S.L.lessons[id - 1]; return l ? `${l.level_name} · ${l.chapter_title} · ${t(l.title)}` : t('Урок') + ' ' + id; }
const hbar = (n, v, mx, col) => `<div class="hb"><span class="t ellip">${n}</span><span class="tr"><i style="width:${mx ? Math.round(v / mx * 100) : 0}%;background:${col}"></i></span><b>${v}</b></div>`;
function barsSvg(vals, labels, color, h = 140) {
  const W = 340, pad = 22, top = 16, n = vals.length, mx = Math.max(2, ...vals), bw = (W - pad) / n;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${h + 30}">`;
  for (let k = 0; k <= 2; k++) { const y = top + (h - top) * k / 2; s += `<line x1="${pad}" x2="${W}" y1="${y}" y2="${y}" style="stroke:var(--line)" stroke-dasharray="3 4"/><text x="0" y="${y + 4}" font-size="10" style="fill:var(--tx3)">${Math.round(mx * (1 - k / 2))}</text>`; }
  vals.forEach((v, i) => {
    const bh = v ? Math.max(4, (h - top) * v / mx) : 2, x = pad + i * bw + bw * .2, y = h - bh;
    s += `<rect x="${x}" y="${y}" width="${bw * .6}" height="${bh}" rx="4" style="fill:${v ? color : 'var(--line)'}"/>`;
    if (v && n <= 14) s += `<text x="${x + bw * .3}" y="${y - 4}" font-size="9.5" text-anchor="middle" style="fill:var(--tx2)" font-weight="700">${v}</text>`;
    if ((n - 1 - i) % 3 === 0) s += `<text x="${x + bw * .3}" y="${h + 16}" font-size="9.5" text-anchor="middle" style="fill:var(--tx3)">${labels[i]}</text>`;
  });
  return s + '</svg>';
}
async function teach() {
  if (!adminKey()) return V(`<div class="center" style="padding:80px 20px"><div class="bigic">${I('shield', 34)}</div><b>${t('Нужен пароль учителя')}</b><button class="btn" style="max-width:260px" onclick="teacherLogin()">${t('Ввести пароль')}</button></div>`);
  if (!S.L) await loadLessons().then(L => S.L = L);
  V(`<div class="wrap row"><h1 class="h1 grow">${t('Учитель')}</h1></div><div class="chips" style="margin-top:10px;position:sticky;top:0;z-index:5;padding:6px 14px">${[['over', 'chart', 'Обзор'], ['users', 'users', 'Ученики'], ['groups', 'layers', 'Группы'], ['lessons', 'book', 'Уроки'], ['hw', 'file', 'Задания']].map(([k, ic, n]) => `<button class="${TT === k ? 'on' : ''} row" style="gap:6px;display:flex" onclick="TT='${k}';H.sel();teach()">${I(ic, 15)}${t(n)}</button>`).join('')}</div><div id="tb">${skel(4)}</div>`);
  try { await ({ over: tOver, users: tUsers, groups: tGroups, lessons: tLessons, hw: tHw })[TT](); }
  catch (e) { if (/пароль|parol/i.test(e.message)) { saveAdminKey(''); toast(t('Пароль учителя изменился, войдите снова')); teach(); } else TB(`<div class="card">${esc(e.message)}</div>`); }
}
const TB = h => { const el = $('#tb'); if (el) el.innerHTML = h; };
const live = k => S.tab === 'teach' && TT === k;

// ---------- Обзор ----------
async function tOver() {
  const s = await A('admin_overview'); S.over = s; if (!live('over')) return;
  const k = (ic, c, v, n, d) => `<div class="stat"><div class="ibox" style="--c:${c};width:34px;height:34px;border-radius:10px">${I(ic, 17)}</div><b>${v}</b><span>${t(n)}</span>${d ? `<div class="d">${d}</div>` : ''}</div>`;
  const lvMax = Math.max(...s.levels), hrMax = Math.max(1, ...s.hours);
  TB(`<div class="grid3" style="grid-template-columns:repeat(4,1fr)">${[['bell', 'Объявление', 'annSheet()'], ['gift', 'Бонус всем', 'giftAll()'], ['copy', 'Список', 'copyList()'], ['refresh', 'Обновить', 'S.usersAll=null;teach()']].map(([ic, n, f]) => `<button class="stat press" style="text-align:center;padding:12px 4px" onclick="${f}"><div class="ibox" style="margin:0 auto;width:36px;height:36px">${I(ic, 18)}</div><div style="font-size:11.5px;margin-top:6px;color:var(--tx2)">${t(n)}</div></button>`).join('')}</div>
    <div class="grid2">${k('users', 'var(--acc)', s.students, 'учеников', s.new_7d ? '+' + s.new_7d + ' ' + t('за неделю') : '')}${k('eye', 'var(--ok)', s.active_today, 'активны сегодня', s.active_7d + ' ' + t('за 7 дней'))}
      ${k('book', '#A77BFF', s.lessons_total, 'уроков пройдено', '+' + s.lessons_7d + ' ' + t('за неделю'))}${k('star', 'var(--gold)', s.avg_stars, 'средняя оценка', s.perfect_pct + '% ' + t('без ошибок'))}
      ${k('zap', 'var(--gold)', s.xp_total, 'XP всего', '+' + s.xp_7d + ' ' + t('за неделю'))}${k('file', 'var(--warn)', s.pending, 'ждут проверки', s.tasks + ' ' + t('заданий'))}</div>
    ${s.pending ? `<div class="card warn row press" onclick="TT='hw';SUBF='new';teach()"><div class="ibox" style="--c:var(--warn)">${I('file', 20)}</div><div class="grow"><b>${t('{n} ответов ждут проверки', { n: s.pending })}</b><div class="small">${t('Открыть задания')}</div></div>${I('right', 18)}</div>` : ''}
    <div class="card"><b>${t('Активность за 14 дней')}</b><div class="chips" style="padding:0;margin:10px 0">${[['lessons', 'Уроки'], ['students', 'Ученики'], ['xp', 'XP'], ['new', 'Новые']].map(([m, n]) => `<button class="${CHM === m ? 'on' : ''}" data-m="${m}">${t(n)}</button>`).join('')}</div><div id="och"></div></div>
    <div class="card"><b>${t('Где сейчас ученики')}</b><div class="small" style="margin-bottom:4px">${t('по самому дальнему уроку')}</div>${s.levels.map((n, i) => hbar(t(LV7[i]), n, lvMax, LCOL[i])).join('')}</div>
    <div class="card tight"><div style="padding:10px 16px 4px"><b>${t('Лучшие за неделю')}</b></div>${s.top_week.length ? s.top_week.map((x, i) => `<div class="item press" onclick="userPage(${x.id})"><b style="width:20px;color:var(--tx2)">${i + 1}</b>${ava(x, 36)}<div class="grow"><b>${esc(x.first_name)}</b><div class="small">${x.lessons} ${t('уроков')}</div></div><b class="c-xp">+${x.xp}</b></div>`).join('') : `<div class="item sub">${t('За неделю пока никто не занимался')}</div>`}</div>
    <div class="card"><b>${t('Когда занимаются')}</b><div class="small">${t('по часам, за 30 дней')}</div><div style="display:flex;align-items:flex-end;gap:2px;height:64px;margin-top:10px">${s.hours.map((c, h) => `<div title="${h}:00 — ${c}" style="flex:1;border-radius:3px 3px 0 0;height:${c ? Math.max(8, c / hrMax * 100) : 4}%;background:${c ? 'var(--acc)' : 'var(--line)'}"></div>`).join('')}</div><div class="row small" style="justify-content:space-between;margin-top:4px"><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div></div>
    ${s.inactive_3d ? `<div class="card row press" onclick="TT='users';USORT='old';teach()"><div class="ibox" style="--c:var(--tx2)">${I('clock', 20)}</div><div class="grow"><b>${t('{n} учеников не заходили 3+ дня', { n: s.inactive_3d })}</b><div class="small">${t('Напомните им о занятиях')}</div></div>${I('right', 18)}</div>` : ''}`);
  $$('[data-m]').forEach(b => b.onclick = () => { CHM = b.dataset.m; H.sel(); $$('[data-m]').forEach(x => x.classList.toggle('on', x === b)); drawOChart(); });
  drawOChart();
}
function drawOChart() { const s = S.over, el = $('#och'); if (!el) return; const col = { lessons: 'var(--ok)', students: 'var(--acc)', xp: 'var(--gold)', new: '#A77BFF' }[CHM]; const v = s.days.map(d => d[CHM]); el.innerHTML = barsSvg(v, s.days.map(d => d.d.slice(0, 5)), col) + `<div class="small" style="text-align:center">${t('Всего за 14 дней')}: <b style="color:var(--tx)">${v.reduce((a, b) => a + b, 0)}</b></div>`; }
function annSheet() {
  const sh = openSheet(`<div class="h2">${t('Объявление для учеников')}</div><div class="sub">${t('Появится у всех учеников при входе. Пустое поле — убрать объявление.')}</div><textarea id="at" rows="4" maxlength="500" class="mt" placeholder="${t('Например: завтра в 18:00 контрольная')}">${esc(S.ann && S.ann.text || '')}</textarea><button class="btn mt" id="ap">${t('Опубликовать')}</button>`);
  sh.querySelector('#ap').onclick = async () => { const v = sh.querySelector('#at').value; try { await A('admin_announce', { p_text: v }); S.ann = null; sh.close(); toast(v.trim() ? t('Объявление опубликовано') : t('Объявление убрано'), true); } catch (e) { fail(e); } };
}
function giftAll() {
  const sh = openSheet(`<div class="h2">${t('Бонус всем ученикам')}</div><div class="chips" style="padding:0;margin:12px 0 8px">${[5, 10, 20, 50].map(v => `<button data-g="${v}">${v}</button>`).join('')}</div><input id="ga" type="number" inputmode="numeric" value="10"><button class="btn mt" id="gb">${t('Выдать кристаллы всем')}</button>`);
  $$('[data-g]', sh).forEach(b => b.onclick = () => { sh.querySelector('#ga').value = b.dataset.g; H.sel(); });
  sh.querySelector('#gb').onclick = async () => { try { const r = await A('admin_gift_all', { p_gems: +sh.querySelector('#ga').value || 0 }); sh.close(); S.usersAll = null; toast(t('Выдано ученикам: {n}', { n: r.count }), true); } catch (e) { fail(e); } };
}
async function copyList() {
  try {
    const us = (await A('admin_users')).users.filter(u => u.role !== 'teacher');
    const txt = 'Teacher AJ · ' + new Date().toLocaleDateString('ru-RU') + '\n' + us.map((u, i) => `${i + 1}. ${u.first_name} ${u.last_name || ''} @${u.nick}${u.group_name ? ' [' + u.group_name + ']' : ''} — ${t('уроков')} ${u.lessons}, XP ${u.xp}, ${t('серия')} ${u.streak}, ${ago(u.last_day)}`).join('\n');
    const sh = openSheet(`<div class="h2">${t('Список учеников')}</div><textarea rows="10" readonly class="mt" style="font-size:13px">${esc(txt)}</textarea><button class="btn mt" id="cb">${I('copy', 18)} ${t('Скопировать')}</button>`);
    sh.querySelector('#cb').onclick = () => copyText(txt);
  } catch (e) { fail(e); }
}

// ---------- Ученики ----------
async function tUsers() {
  const [r, g] = await Promise.all([S.usersAll ? null : A('admin_users'), A('admin_groups')]);
  if (r) S.usersAll = r.users; S.tgroups = g.groups; if (!live('users')) return;
  TB(`<div class="wrap" style="margin-top:8px"><input id="uq" placeholder="${t('Поиск по имени или нику')}" value="${esc(UQ)}"></div>
    <div class="chips" style="margin-top:10px">${[['xp', 'XP'], ['lessons', 'Уроки'], ['streak', 'Серия'], ['recent', 'Недавние'], ['old', 'Давно не были']].map(([k, n]) => `<button data-s="${k}" class="${USORT === k ? 'on' : ''}">${t(n)}</button>`).join('')}</div>
    ${S.tgroups.length ? `<div class="chips" style="margin-top:8px"><button data-g="all" class="${UGF === 'all' ? 'on' : ''}">${t('Все группы')}</button>${S.tgroups.map(g => `<button data-g="${g.id}" class="${UGF == g.id ? 'on' : ''}">${esc(g.name)}</button>`).join('')}<button data-g="none" class="${UGF === 'none' ? 'on' : ''}">${t('Без группы')}</button></div>` : ''}
    <div class="small wrap" style="margin-top:10px" id="uc"></div><div class="card tight" id="ul"></div>`);
  $('#uq').oninput = e => { UQ = e.target.value; drawUsers(); };
  $$('[data-s]').forEach(b => b.onclick = () => { USORT = b.dataset.s; H.sel(); $$('[data-s]').forEach(x => x.classList.toggle('on', x === b)); drawUsers(); });
  $$('#tb [data-g]').forEach(b => b.onclick = () => { UGF = b.dataset.g; H.sel(); $$('#tb [data-g]').forEach(x => x.classList.toggle('on', x === b)); drawUsers(); });
  drawUsers();
}
function drawUsers() {
  let us = S.usersAll.filter(u => (!UQ || (u.first_name + ' ' + (u.last_name || '') + ' ' + u.nick).toLowerCase().includes(UQ.toLowerCase())) && (UGF === 'all' || (UGF === 'none' ? !u.group_id : u.group_id == UGF)));
  const key = { xp: u => -u.xp, lessons: u => -u.lessons, streak: u => -u.streak, recent: u => -(u.last_day ? Date.parse(u.last_day) : 0), old: u => (u.last_day ? Date.parse(u.last_day) : 0) }[USORT];
  us = us.slice().sort((a, b) => key(a) - key(b));
  $('#uc').textContent = t('Найдено: {n}', { n: us.length });
  $('#ul').innerHTML = us.length ? us.map(u => { const lv = u.max_lesson ? lvOf(u.max_lesson) : 0;
    return `<div class="item press" onclick="userPage(${u.id})">${ava(u, 42)}<div class="grow"><div class="row" style="gap:6px"><b class="ellip">${esc(u.first_name)} ${esc(u.last_name || '')}</b>${u.role === 'teacher' ? `<span class="badge acc">${t('учитель')}</span>` : ''}</div>
      <div class="small ellip"><span style="color:${LCOL[lv]}">${t(LV7[lv])}</span> · ${ago(u.last_day)}${u.group_name ? ' · ' + esc(u.group_name) : ''}</div><div class="bar" style="margin-top:6px;height:5px"><i style="width:${u.lessons / 4}%;background:var(--ok)"></i></div></div>
      <div style="text-align:right;font-size:12.5px"><b class="c-xp">${u.xp}</b><div class="small">${u.lessons} · ${u.streak}${I('flame', 10)}</div></div></div>`; }).join('') : `<div class="item sub">${t('Никого не найдено')}</div>`;
}
async function userPage(id) {
  const l = openLayer(t('Ученик')); l.body.innerHTML = skel(4);
  try {
    const d = await A('admin_user', { p_user: id }); const u = d.user, lv = d.max_lesson ? lvOf(d.max_lesson) : 0;
    if (!S.tgroups) S.tgroups = (await A('admin_groups')).groups;
    const grp = S.tgroups.find(g => S.usersAll && S.usersAll.find(x => x.id === id && x.group_id === g.id));
    l.querySelector('.lhead b').textContent = `${u.first_name} ${u.last_name || ''}`;
    l.body.innerHTML = `<div class="center" style="padding:6px 0 8px;gap:6px">${ava(u, 78)}<div class="sub">@${esc(u.nick)} · ${t('с')} ${u.created} · ${ago(u.last_day)}</div><div class="row" style="gap:6px"><span class="badge" style="color:${LCOL[lv]}">${t(LV7[lv])}</span>${grp ? `<span class="badge acc">${esc(grp.name)}</span>` : ''}${u.role === 'teacher' ? `<span class="badge acc">${t('учитель')}</span>` : ''}</div></div>
      <div class="grid3" style="margin:10px 0">${[['XP', u.xp, 'c-xp'], [t('уроков'), d.done, ''], [t('серия'), u.streak, 'c-fire'], [t('оценка'), d.avg_stars, ''], [t('без ошибок'), d.perfect, 'c-ok'], [t('кристаллы'), u.gems, 'c-gem']].map(([n, v, c]) => `<div class="stat" style="text-align:center;padding:12px 4px"><b class="${c}" style="margin:0">${v}</b><span>${n}</span></div>`).join('')}</div>
      <div class="card" style="margin:10px 0"><b>${t('Прогресс по уровням')}</b><div style="margin-top:6px">${d.by_level.map((n, i) => hbar(LVL_NAMES[i], n, 50, LCOL[i + 1])).join('')}</div></div>
      <div class="card" style="margin:10px 0"><b>${t('Уроки за 14 дней')}</b>${barsSvg(d.days.map(x => x.n), d.days.map(x => x.d), 'var(--ok)', 100)}</div>
      <div class="card tight" style="margin:10px 0"><div style="padding:10px 16px 2px"><b>${t('Последние уроки')}</b></div>${d.recent.length ? d.recent.map(r => `<div class="item"><div class="grow"><div class="ellip" style="font-size:13.5px">${esc(lname(r.id))}</div><div class="small">${r.at}</div></div>${stars(r.stars || 0, 11)}<b class="c-xp" style="font-size:13px">+${r.xp}</b></div>`).join('') : `<div class="item sub">${t('Ещё не занимался')}</div>`}</div>
      <div class="card" style="margin:10px 0"><div class="row"><b class="grow">${t('Заметка учителя')}</b><span class="small">${t('видна только учителям')}</span></div><textarea id="nt" rows="3" class="mt" placeholder="${t('Например: хорошо читает, путает времена')}">${esc(d.note || '')}</textarea><button class="btn sec sm mt" id="ns">${t('Сохранить заметку')}</button></div>
      <div class="small" style="margin:4px 2px">${t('Похвал')}: ${d.praises} · ${t('ошибок в повторении')}: ${d.mistakes}</div>
      <div class="col" style="gap:10px;margin-top:14px"><button class="btn ok" id="pr">${I('star', 18)} ${t('Похвалить')}</button><button class="btn" id="rp">${I('file', 18)} ${t('Отчёт для родителей')}</button><button class="btn sec" id="g1">${I('gift', 18)} ${t('Наградить')}</button><button class="btn sec" id="gg">${I('layers', 18)} ${t('Группа')}</button>
        <button class="btn sec" id="g2">${IF('heart', 16)} ${t('Восстановить жизни')}</button><button class="btn sec" id="g3">${u.role === 'teacher' ? t('Сделать учеником') : t('Сделать учителем')}</button>${u.id !== S.user.id ? `<button class="btn ghost" id="g4">${I('trash', 18)} ${t('Удалить ученика')}</button>` : ''}</div>`;
    const reload = () => { S.usersAll = null; l.close(); userPage(id); };
    l.querySelector('#rp').onclick = () => parentReport(u, d);
    l.querySelector('#ns').onclick = async () => { try { await A('admin_note_set', { p_user: id, p_text: l.querySelector('#nt').value }); toast(t('Сохранено'), true); } catch (e) { fail(e); } };
    l.querySelector('#pr').onclick = () => {
      const sh = openSheet(`<div class="h2">${t('Похвалить {n}', { n: esc(u.first_name) })}</div><div class="sub">${t('Ученик увидит похвалу при входе и получит +10 кристаллов.')}</div><div class="card tight" style="margin:12px 0">${Object.entries(PRAISE).map(([k, v]) => `<div class="item press" data-k="${k}"><div class="ibox" style="--c:var(--gold)">${I(v[1], 18)}</div><b class="grow">${t(v[0])}</b></div>`).join('')}</div><input id="pn" placeholder="${t('Комментарий (необязательно)')}" maxlength="200">`);
      $$('[data-k]', sh).forEach(b => b.onclick = async () => { try { await A('admin_praise', { p_user: id, p_kind: b.dataset.k, p_note: sh.querySelector('#pn').value }); sh.close(); toast(t('Похвала отправлена'), true); reload(); } catch (e) { fail(e); } });
    };
    l.querySelector('#g1').onclick = () => {
      const sh = openSheet(`<div class="h2">${t('Награда для {n}', { n: esc(u.first_name) })}</div><label>${t('Кристаллы')}</label><input id="gg1" type="number" inputmode="numeric" value="10"><label>XP</label><input id="gx" type="number" inputmode="numeric" value="0"><button class="btn mt" id="ok">${t('Выдать')}</button>`);
      sh.querySelector('#ok').onclick = async () => { try { await A('admin_gift', { p_user: id, p_gems: +sh.querySelector('#gg1').value || 0, p_xp: +sh.querySelector('#gx').value || 0, p_hearts: false }); sh.close(); toast(t('Награда выдана'), true); reload(); } catch (e) { fail(e); } };
    };
    l.querySelector('#gg').onclick = () => {
      const sh = openSheet(`<div class="h2">${t('Группа ученика')}</div><div class="card tight" style="margin:10px 0 0"><div class="item press" data-gid=""><b class="grow">${t('Без группы')}</b></div>${S.tgroups.map(g => `<div class="item press" data-gid="${g.id}"><b class="grow">${esc(g.name)}</b><span class="small">${g.students}</span></div>`).join('')}</div>`);
      $$('[data-gid]', sh).forEach(b => b.onclick = async () => { try { await A('admin_set_group', { p_user: id, p_group: b.dataset.gid ? +b.dataset.gid : null }); sh.close(); toast(t('Сохранено'), true); reload(); } catch (e) { fail(e); } });
    };
    l.querySelector('#g2').onclick = async () => { try { await A('admin_gift', { p_user: id, p_gems: 0, p_xp: 0, p_hearts: true }); toast(t('Жизни восстановлены'), true); } catch (e) { fail(e); } };
    l.querySelector('#g3').onclick = async () => { try { await A('admin_role', { p_user: id, p_role: u.role === 'teacher' ? 'student' : 'teacher' }); toast(t('Сохранено'), true); reload(); } catch (e) { fail(e); } };
    const g4 = l.querySelector('#g4'); if (g4) g4.onclick = async () => { if (!await confirmSheet(t('Удалить {n}?', { n: u.first_name }), t('Весь прогресс ученика удалится навсегда.'), t('Удалить'), true)) return; try { await A('admin_user_delete', { p_user: id }); l.close(); S.usersAll = null; toast(t('Ученик удалён'), true); if (live('users')) teach(); } catch (e) { fail(e); } };
  } catch (e) { l.close(); fail(e); }
}
function parentReport(u, d) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#0E1A2B'); g.addColorStop(1, '#1D2F55'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  const F = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`;
  x.fillStyle = '#6AA8FF'; x.font = F(700, 34); x.fillText('Teacher AJ', 80, 110);
  x.fillStyle = '#8C9BA8'; x.font = F(600, 30); x.fillText(t('Отчёт об успеваемости') + ' · ' + new Date().toLocaleDateString('ru-RU'), 80, 160);
  x.fillStyle = '#fff'; x.font = F(800, 72); x.fillText(`${u.first_name} ${u.last_name || ''}`.trim(), 80, 270);
  const lv = d.max_lesson ? lvOf(d.max_lesson) : 0; x.fillStyle = LCOL[lv]; x.font = F(700, 36); x.fillText(t('Уровень') + ': ' + t(LV7[lv]), 80, 330);
  const box = (bx, by, val, lab, col) => { x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect(bx, by, 290, 190, 28); x.fill(); x.fillStyle = col; x.font = F(800, 70); x.fillText(String(val), bx + 32, by + 105); x.fillStyle = '#B7C3CE'; x.font = F(600, 28); x.fillText(lab, bx + 32, by + 155); };
  box(80, 400, d.done + '/400', t('уроков пройдено'), '#fff'); box(395, 400, u.xp, t('очков опыта'), '#E9B949'); box(710, 400, u.streak, t('дней подряд'), '#FF8A3D');
  box(80, 620, d.avg_stars, t('средняя оценка из 3'), '#fff'); box(395, 620, d.perfect, t('уроков без ошибок'), '#2FBF71'); box(710, 620, d.days.reduce((a, b) => a + b.n, 0), t('уроков за 2 недели'), '#6AA8FF');
  x.fillStyle = '#fff'; x.font = F(700, 34); x.fillText(t('Активность за 14 дней'), 80, 900);
  const mx = Math.max(1, ...d.days.map(z => z.n)); d.days.forEach((z, i) => { const h = z.n ? Math.max(10, z.n / mx * 220) : 6; x.fillStyle = z.n ? '#2FBF71' : 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(80 + i * 66, 1170 - h, 46, h, 10); x.fill(); x.fillStyle = '#8C9BA8'; x.font = F(600, 20); if (i % 2 === 1) x.fillText(z.d, 70 + i * 66, 1205); });
  x.fillStyle = '#8C9BA8'; x.font = F(600, 26); x.fillText(t('Сформировано учителем в Teacher AJ'), 80, 1290);
  const url = c.toDataURL('image/png');
  openSheet(`<div class="h2">${t('Отчёт для родителей')}</div><img src="${url}" style="width:100%;border-radius:16px;margin:10px 0;-webkit-touch-callout:default;user-select:auto"><div class="sub">${t('Нажмите на картинку и удерживайте, чтобы сохранить или переслать родителям.')}</div><a class="btn mt" download="report-${esc(u.nick)}.png" href="${url}">${I('file', 18)} ${t('Скачать')}</a>`);
}

// ---------- Группы и посещаемость ----------
async function tGroups() {
  const g = await A('admin_groups'); S.tgroups = g.groups; if (!live('groups')) return;
  TB(`<div class="wrap" style="margin-top:8px"><button class="btn" onclick="newGroup()">${I('plus', 18)} ${t('Создать группу')}</button></div>
    ${g.groups.length ? g.groups.map(x => `<div class="card"><div class="row"><div class="ibox">${I('layers', 20)}</div><div class="grow"><b>${esc(x.name)}</b><div class="small">${t('Учеников')}: ${x.students} · ${t('сегодня')}: ${x.active_today} · ${t('средний XP')}: ${x.avg_xp}</div>${(x.schedule || []).length ? `<div class="small" style="margin-top:2px">${I('clock', 11)} ${x.schedule.map(z => t(DAYS[z.d - 1]) + ' ' + z.t).join(', ')}</div>` : ''}</div></div>
      <div class="row" style="margin-top:12px"><div class="grow"><div class="small">${t('Код для учеников')}</div><b class="sel" style="font-size:22px;letter-spacing:3px">${x.code}</b></div><button class="iconbtn press" onclick="copyText('${x.code}')">${I('copy', 18)}</button><button class="iconbtn press" onclick="scheduleSheet(${x.id})">${I('clock', 18)}</button><button class="iconbtn press" onclick="ATTG=${x.id};drawAttendance()">${I('calendar', 18)}</button><button class="iconbtn press c-tx2" onclick="delGroup(${x.id})">${I('trash', 18)}</button></div></div>`).join('')
      : `<div class="center" style="padding:40px 20px"><div class="bigic">${I('layers', 32)}</div><b>${t('Групп пока нет')}</b><div class="sub">${t('Создайте группу и дайте ученикам код — они вступят во вкладке «Группа».')}</div></div>`}
    <div class="h">${t('Журнал посещаемости')}</div><div class="chips"><button data-ag="" class="${ATTG === null ? 'on' : ''}">${t('Все ученики')}</button>${g.groups.map(x => `<button data-ag="${x.id}" class="${ATTG === x.id ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div><div class="card" id="att">${skel(1, 120)}</div>`);
  $$('[data-ag]').forEach(b => b.onclick = () => { ATTG = b.dataset.ag ? +b.dataset.ag : null; H.sel(); $$('[data-ag]').forEach(z => z.classList.toggle('on', z === b)); drawAttendance(); });
  drawAttendance();
}
async function drawAttendance() {
  const el = $('#att'); if (!el) return; el.innerHTML = skel(1, 100);
  try {
    const a = await A('admin_attendance', { p_group: ATTG }); if (!$('#att')) return;
    $$('[data-ag]').forEach(z => z.classList.toggle('on', (z.dataset.ag ? +z.dataset.ag : null) === ATTG));
    $('#att').innerHTML = a.rows.length ? `<div class="att" style="margin-bottom:6px"><span class="small">${t('Ученик')}</span>${a.days.map((d, i) => `<span class="small" style="text-align:center;font-size:9px">${i % 2 ? '' : d.slice(0, 2)}</span>`).join('')}</div>` + a.rows.map(r => `<div class="att" style="margin:4px 0"><span class="ellip" style="font-size:12.5px">${esc(r.first_name)} <span class="small">${r.total}</span></span>${r.d.map(n => `<i style="${n ? `background:color-mix(in srgb,var(--ok) ${Math.min(100, 35 + n * 20)}%,transparent)` : ''}" title="${n}"></i>`).join('')}</div>`).join('') + `<div class="small" style="margin-top:10px">${t('Зелёный — занимался в этот день. Цифра — уроков за 14 дней.')}</div>` : `<div class="sub">${t('Нет учеников')}</div>`;
  } catch (e) { $('#att').innerHTML = esc(e.message); }
}
function newGroup() {
  const sh = openSheet(`<div class="h2">${t('Новая группа')}</div><label>${t('Название')}</label><input id="gn" maxlength="60" placeholder="${t('Например: Вечерняя группа')}"><button class="btn mt" id="gc">${t('Создать')}</button>`);
  setTimeout(() => sh.querySelector('#gn')?.focus(), 300);
  sh.querySelector('#gc').onclick = async () => { try { const r = await A('admin_group_create', { p_tg: tgId(), p_name: sh.querySelector('#gn').value }); sh.close(); S.tgroups = null; toast(t('Группа создана. Код: {c}', { c: r.code }), true); teach(); } catch (e) { fail(e); } };
}
async function delGroup(id) { if (!await confirmSheet(t('Удалить группу?'), t('Ученики останутся, но выйдут из группы. Чат группы удалится.'), t('Удалить'), true)) return; try { await A('admin_group_delete', { p_id: id }); S.tgroups = null; S.usersAll = null; toast(t('Группа удалена'), true); teach(); } catch (e) { fail(e); } }

// ---------- Уроки и ошибки ----------
async function tLessons() {
  if (TLS === 'custom') return tCustom();
  const [d, m] = await Promise.all([A('admin_lessons'), A('admin_mistakes')]); S.al = d; S.am = m.items; if (!live('lessons')) return; drawLessons();
}
const segTL = () => `<div class="seg">${[['stats', 'Статистика'], ['custom', 'Свои уроки']].map(([k, n]) => `<button class="${TLS === k ? 'on' : ''}" onclick="TLS='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
const segHW = () => `<div class="seg">${[['subs', 'Ответы'], ['home', 'Домашка'], ['tests', 'Контрольные']].map(([k, n]) => `<button class="${THW === k ? 'on' : ''}" onclick="THW='${k}';H.sel();teach()">${t(n)}</button>`).join('')}</div>`;
async function tCustom() {
  const [r, g] = await Promise.all([A('admin_custom_list'), A('admin_groups')]); S.acustom = r.lessons; S.tgroups = g.groups; if (!live('lessons')) return;
  TB(segTL() + `<div class="wrap"><button class="btn" onclick="customEditor()">${I('plus', 18)} ${t('Создать урок')}</button></div>
    <div class="small wrap" style="margin-top:10px">${t('Напишите слова и предложения — приложение само сделает упражнения: перевод, пары, письмо и сборку фраз.')}</div>
    ${r.lessons.length ? `<div class="card tight">${r.lessons.map(c => `<div class="item"><div class="ibox" style="--c:#A77BFF">${I('edit', 18)}</div><div class="grow press" onclick="customEditor(${c.id})"><b>${esc(c.title)}</b><div class="small">${c.data.words.length} ${t('слов')} · ${c.group_name ? esc(c.group_name) : t('для всех')} · ${t('прошли')}: ${c.done}</div></div><button class="c-tx2" onclick="delCustom(${c.id})">${I('trash', 18)}</button></div>`).join('')}</div>`
      : `<div class="center" style="padding:30px 20px"><div class="bigic">${I('edit', 30)}</div><b>${t('Своих уроков пока нет')}</b></div>`}`);
}
function groupOptions(sel) { return `<option value="">${t('Все ученики')}</option>` + (S.tgroups || []).map(g => `<option value="${g.id}" ${sel == g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join(''); }
function customEditor(id) {
  const c = id ? S.acustom.find(x => x.id === id) : null;
  const words = c ? c.data.words.map(w => w.join(' = ')).join('\n') : '', sents = c ? (c.data.sents || []).map(w => w.join(' = ')).join('\n') : '';
  const l = openLayer(c ? t('Редактировать урок') : t('Новый урок'));
  l.body.innerHTML = `<label>${t('Название')}</label><input id="ct" value="${esc(c ? c.title : '')}" maxlength="120" placeholder="${t('Например: Погода')}">
    <label>${t('Для кого')}</label><select id="cg" style="width:100%;padding:12px;border-radius:14px;background:var(--surface);color:var(--tx);border:1px solid var(--line);font:inherit">${groupOptions(c && c.group_id)}</select>
    <label>${t('Слова — каждое с новой строки: english = перевод')}</label><textarea id="cw" rows="8" placeholder="sunny = солнечно&#10;rainy = дождливо&#10;windy = ветрено&#10;cloudy = облачно">${esc(words)}</textarea>
    <label>${t('Предложения (необязательно): english = перевод')}</label><textarea id="cs" rows="4" placeholder="It is sunny today = Сегодня солнечно">${esc(sents)}</textarea>
    <button class="btn mt" id="sv">${t('Сохранить урок')}</button>`;
  l.querySelector('#sv').onclick = async () => {
    const parse = v => v.split('\n').map(x => x.split('=').map(z => z.trim())).filter(x => x.length >= 2 && x[0] && x[1]).map(x => [x[0], x.slice(1).join('=').trim()]);
    const w = parse(l.querySelector('#cw').value), s2 = parse(l.querySelector('#cs').value), g = l.querySelector('#cg').value;
    if (w.length < 4) return toast(t('Нужно минимум 4 слова в формате: слово = перевод'));
    try { await A('admin_custom_save', { p_id: id || null, p_title: l.querySelector('#ct').value, p_group: g ? +g : null, p_data: { words: w, sents: s2 } }); l.close(); toast(t('Урок сохранён'), true); teach(); } catch (e) { fail(e); }
  };
}
async function delCustom(id) { if (!await confirmSheet(t('Удалить урок?'), t('Результаты учеников по нему тоже удалятся.'), t('Удалить'), true)) return; try { await A('admin_custom_delete', { p_id: id }); teach(); } catch (e) { fail(e); } }
function scheduleSheet(gid) {
  const g = S.tgroups.find(x => x.id === gid); let sch = (g.schedule || []).slice();
  const sh = openSheet(`<div class="h2">${t('Расписание')}: ${esc(g.name)}</div><div class="sub">${t('Ученики группы увидят, когда следующее занятие.')}</div><div id="sl" class="mt"></div>
    <div class="row mt" style="gap:8px"><select id="sd" style="flex:1;padding:12px;border-radius:14px;background:var(--surface);color:var(--tx);border:1px solid var(--line);font:inherit">${DAYS.map((d, i) => `<option value="${i + 1}">${t(d)}</option>`).join('')}</select><input id="stt" type="time" value="18:00" style="flex:1"><button class="btn sm" id="sa">${I('plus', 18)}</button></div>
    <button class="btn mt" id="ss">${t('Сохранить')}</button>`);
  const draw = () => { sh.querySelector('#sl').innerHTML = sch.length ? `<div class="card tight" style="margin:0">${sch.map((z, i) => `<div class="item"><b class="grow">${t(DAYS[z.d - 1])} · ${z.t}</b><button class="c-tx2" data-i="${i}">${I('trash', 18)}</button></div>`).join('')}</div>` : `<div class="sub">${t('Занятия не заданы')}</div>`; $$('[data-i]', sh).forEach(b => b.onclick = () => { sch.splice(+b.dataset.i, 1); draw(); }); };
  sh.querySelector('#sa').onclick = () => { const v = sh.querySelector('#stt').value; if (!v) return; sch.push({ d: +sh.querySelector('#sd').value, t: v }); sch.sort((a, b) => a.d - b.d || a.t.localeCompare(b.t)); H.sel(); draw(); };
  sh.querySelector('#ss').onclick = async () => { try { await A('admin_group_schedule', { p_id: gid, p_schedule: sch }); sh.close(); toast(t('Расписание сохранено'), true); teach(); } catch (e) { fail(e); } };
  draw();
}
function drawLessons() {
  const d = S.al, by = {}; d.lessons.forEach(x => by[x.id] = x); const st = Math.max(1, d.students), lv = S.L.levels[TLV - 1];
  const col = a => a >= 2.6 ? 'color-mix(in srgb,var(--ok) 30%,transparent)' : a >= 2 ? 'color-mix(in srgb,var(--warn) 30%,transparent)' : a ? 'color-mix(in srgb,var(--bad) 30%,transparent)' : 'transparent';
  let h = segTL() + `<div class="card tight"><div style="padding:10px 16px 4px"><b>${t('Частые ошибки')}</b><div class="small">${t('Вопросы, на которых ошибаются чаще всего')}</div></div>${S.am.length ? S.am.slice(0, 10).map(x => `<div class="item"><div class="grow"><b class="ellip" style="display:block;font-size:14px">${esc(x.q)}</b><div class="small ellip">${esc(lname(x.id))}</div></div><span class="badge bad">${x.n}×</span></div>`).join('') : `<div class="item sub">${t('Пока нет данных')}</div>`}</div>
    <div class="h">${t('Прогресс по главам')}</div><div class="chips">${S.L.levels.map(l => `<button class="${TLV === l.id ? 'on' : ''}" onclick="TLV=${l.id};H.sel();drawLessons()">${l.id}. ${l.name}</button>`).join('')}</div>
    <div class="small wrap" style="margin-top:8px">${t('Цвет — средняя оценка (зелёный — легко, красный — трудно). Цифра — сколько учеников прошли.')}</div>`;
  lv.chapters.forEach((c, ci) => {
    const ids = [1, 2, 3, 4, 5].map(k => (TLV - 1) * 50 + ci * 5 + k), fin = (by[ids[4]] || {}).n || 0, rated = ids.map(i => by[i]).filter(Boolean);
    const avg = rated.length ? (rated.reduce((a, x) => a + x.avg * x.n, 0) / rated.reduce((a, x) => a + x.n, 0)).toFixed(1) : '—';
    h += `<div class="card"><div class="row"><b class="grow">${ci + 1}. ${esc(c.title)}</b><span class="badge">${IF('star', 11)} ${avg}</span></div><div class="small" style="margin-top:4px">${t('закончили главу')}: ${fin} ${t('из')} ${d.students}</div><div class="bar" style="margin-top:8px;height:6px"><i style="width:${fin / st * 100}%;background:var(--ok)"></i></div>
      <div class="heat">${ids.map((id, k) => { const x = by[id]; return `<div style="background:${col(x && x.avg)}"><b style="font-size:14px">${x ? x.n : 0}</b><br>${t(['Слова 1', 'Слова 2', 'Повтор', 'Фразы', 'Тест'][k])}</div>`; }).join('')}</div></div>`;
  });
  TB(h);
}

// ---------- Задания ----------
async function tHw() {
  if (THW === 'home') return tHome();
  if (THW === 'tests') return tTests();
  const [{ submissions: ss }, { tasks: ts }] = await Promise.all([A('admin_submissions'), A('admin_tasks')]); S.subs = ss; if (!live('hw')) return;
  const nNew = ss.filter(s => s.status === 'new').length, list = ss.filter(s => SUBF === 'all' || (SUBF === 'new' ? s.status === 'new' : s.status === 'graded'));
  TB(segHW() + `<div class="wrap" style="margin-top:8px"><button class="btn" onclick="newTask()">${I('plus', 18)} ${t('Новое задание')}</button></div>
    <div class="h">${t('Ответы учеников')}</div><div class="seg">${[['new', t('Новые') + ` (${nNew})`], ['graded', t('Проверенные')], ['all', t('Все')]].map(([k, n]) => `<button class="${SUBF === k ? 'on' : ''}" onclick="SUBF='${k}';H.sel();tHw()">${n}</button>`).join('')}</div>
    ${list.length ? list.map(s => `<div class="card press" onclick="gradeSheet(${s.id})"><div class="row"><b class="grow ellip">${esc(s.first_name)} ${esc(s.last_name || '')}</b>${s.has_audio ? `<span class="badge acc">${I('mic', 11)} ${t('голос')}</span>` : ''}${s.status === 'graded' ? `<span class="badge ok">${s.score}/100</span>` : `<span class="badge warn">${t('новый')}</span>`}</div><div class="small">${esc(s.title)}</div>${s.text ? `<div class="ellip" style="margin-top:6px">${esc(s.text)}</div>` : ''}</div>`).join('') : `<div class="sub wrap">${SUBF === 'new' ? t('Все ответы проверены') : t('Пока пусто')}</div>`}
    <div class="h">${t('Мои задания')}</div><div class="card tight">${ts.length ? ts.map(x => `<div class="item"><div class="grow"><b class="ellip" style="display:block">${esc(x.title)}</b><div class="small">${x.created} · ${x.xp} XP · ${t('ответов')}: ${x.answers}${x.pending ? ` · <span style="color:var(--warn)">${t('новых')}: ${x.pending}</span>` : ''}</div></div><button class="c-tx2" onclick="delTask(${x.id})">${I('trash', 18)}</button></div>`).join('') : `<div class="item sub">${t('Заданий пока нет')}</div>`}</div>`);
}
function newTask() {
  const sh = openSheet(`<div class="h2">${t('Новое задание')}</div><label>${t('Заголовок')}</label><input id="nt" maxlength="120"><label>${t('Текст задания')}</label><textarea id="nb" rows="4"></textarea><label>${t('Максимум XP')}</label><div class="chips" style="padding:0;margin-bottom:8px">${[20, 50, 100].map(v => `<button data-x="${v}">${v}</button>`).join('')}</div><input id="nx" type="number" inputmode="numeric" value="50"><button class="btn mt" id="pb">${t('Опубликовать')}</button>`);
  $$('[data-x]', sh).forEach(b => b.onclick = () => { sh.querySelector('#nx').value = b.dataset.x; H.sel(); });
  sh.querySelector('#pb').onclick = async () => { try { await A('admin_task', { p_title: sh.querySelector('#nt').value, p_body: sh.querySelector('#nb').value, p_xp: +sh.querySelector('#nx').value || 50 }); sh.close(); toast(t('Задание опубликовано'), true); tHw(); } catch (e) { fail(e); } };
}
async function delTask(id) { if (!await confirmSheet(t('Удалить задание?'), t('Ответы учеников на него тоже удалятся.'), t('Удалить'), true)) return; try { await A('admin_task_delete', { p_id: id }); toast(t('Удалено'), true); tHw(); } catch (e) { fail(e); } }
async function gradeSheet(id) {
  const s = S.subs.find(x => x.id === id);
  const sh = openSheet(`<div class="h2">${esc(s.title)}</div><div class="sub">${esc(s.first_name)} · @${esc(s.nick)}</div>${s.text ? `<div class="card sel" style="margin:12px 0;white-space:pre-wrap">${esc(s.text)}</div>` : ''}
    ${s.has_audio ? `<div id="au" class="mt">${skel(1, 40)}</div>` : ''}
    <label>${t('Оценка')}</label><div class="chips" style="padding:0;margin-bottom:8px">${[100, 80, 60, 40, 20].map(v => `<button data-sc="${v}">${v}</button>`).join('')}</div><input id="sc" type="number" inputmode="numeric" value="${s.score ?? 100}">
    <label>${t('Комментарий')}</label><input id="fb" value="${esc(s.feedback || '')}"><button class="btn mt" id="gb">${s.status === 'graded' ? t('Обновить оценку') : t('Поставить оценку')}</button>`);
  if (s.has_audio) A('admin_sub_audio', { p_id: id }).then(r => { const el = sh.querySelector('#au'); if (el) el.innerHTML = `<audio controls src="${esc(r.audio)}" style="width:100%"></audio>`; }).catch(fail);
  $$('[data-sc]', sh).forEach(b => b.onclick = () => { sh.querySelector('#sc').value = b.dataset.sc; H.sel(); });
  sh.querySelector('#gb').onclick = async () => { try { const r = await A('admin_grade', { p_id: id, p_score: +sh.querySelector('#sc').value || 0, p_feedback: sh.querySelector('#fb').value }); sh.close(); toast(r.award ? t('Ученик получил +{n} XP', { n: r.award }) : t('Сохранено'), true); tHw(); } catch (e) { fail(e); } };
}

// ---------- Домашка с дедлайном ----------
async function tHome() {
  const [r, g, c] = await Promise.all([A('admin_homework_list'), A('admin_groups'), A('admin_custom_list')]); S.tgroups = g.groups; S.acustom = c.lessons; if (!live('hw')) return;
  TB(segHW() + `<div class="wrap"><button class="btn" onclick="newHomework()">${I('plus', 18)} ${t('Задать домашку')}</button></div>
    ${r.items.length ? r.items.map(h => { const done = h.students.filter(s => s.done >= h.total).length, late = h.due < todayStr();
      return `<div class="card"><div class="row"><div class="grow"><b>${esc(h.title)}</b><div class="small">${h.kind === 'weekly' ? t('{n} уроков в неделю', { n: h.total }) : h.custom_id ? t('урок учителя') : t('уроки {a}–{b}', { a: h.l_from, b: h.l_to })} · ${h.group_name ? esc(h.group_name) : t('все')} · ${t('до {d}', { d: fmtDate(h.due) })}${late ? ' · ' + t('срок прошёл') : ''}</div></div><button class="c-tx2" onclick="delHomework(${h.id})">${I('trash', 18)}</button></div>
        <div class="row" style="margin-top:10px"><div class="bar grow"><i style="width:${h.students.length ? done / h.students.length * 100 : 0}%;background:var(--ok)"></i></div><b style="font-size:13px">${done}/${h.students.length}</b></div>
        <details style="margin-top:8px"><summary class="small" style="cursor:pointer">${t('Кто сделал и кто нет')}</summary>${h.students.map(s => `<div class="row" style="margin-top:8px;font-size:14px"><span class="${s.done >= h.total ? 'c-ok' : 'c-tx2'}">${I(s.done >= h.total ? 'checkc' : 'clock', 16)}</span><span class="grow">${esc(s.first_name)} ${esc(s.last_name || '')}</span><span class="small">${s.done}/${h.total}</span></div>`).join('') || `<div class="small">${t('Нет учеников')}</div>`}</details></div>`; }).join('')
      : `<div class="center" style="padding:30px 20px"><div class="bigic">${I('file', 30)}</div><b>${t('Домашки пока нет')}</b></div>`}`);
}
function lessonPicker(selFrom, selTo) {
  const opts = sel => S.L.lessons.filter(l => l.idx === 1 || l.idx === 5).map(l => `<option value="${l.id}" ${sel == l.id ? 'selected' : ''}>${l.id}. ${l.level_name} · ${esc(l.chapter_title)} · ${t(l.title)}</option>`).join('');
  return `<label>${t('С урока')}</label><select id="lf" class="selx">${opts(selFrom)}</select><label>${t('По урок')}</label><select id="lt" class="selx">${opts(selTo || 5)}</select>`;
}
function newHomework() {
  const l = openLayer(t('Новая домашка'));
  l.body.innerHTML = `<label>${t('Название')}</label><input id="ht" maxlength="120" placeholder="${t('Например: Глава 2 до пятницы')}"><label>${t('Для кого')}</label><select id="hg" class="selx">${groupOptions()}</select>
    <label>${t('Что сделать')}</label><div class="seg" style="margin:0"><button class="on" data-k="l">${t('Уроки курса')}</button><button data-k="c">${t('Урок учителя')}</button></div><div id="hk"></div>
    <label>${t('Срок')}</label><input id="hd" type="date" value="${new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)}"><button class="btn mt" id="hs">${t('Задать')}</button>`;
  let kind = 'l'; const drawK = () => { l.querySelector('#hk').innerHTML = kind === 'l' ? lessonPicker(1, 5) : (S.acustom.length ? `<label>${t('Урок учителя')}</label><select id="hc" class="selx">${S.acustom.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select>` : `<div class="sub mt">${t('Сначала создайте свой урок во вкладке «Уроки»')}</div>`); };
  $$('[data-k]', l).forEach(b => b.onclick = () => { kind = b.dataset.k; $$('[data-k]', l).forEach(x => x.classList.toggle('on', x === b)); drawK(); }); drawK();
  l.querySelector('#hs').onclick = async () => {
    const g = l.querySelector('#hg').value, args = { p_group: g ? +g : null, p_title: l.querySelector('#ht').value, p_due: l.querySelector('#hd').value || null, p_from: null, p_to: null, p_custom: null };
    if (kind === 'l') { args.p_from = +l.querySelector('#lf').value; args.p_to = +l.querySelector('#lt').value; } else { const c = l.querySelector('#hc'); if (!c) return; args.p_custom = +c.value; }
    try { await A('admin_homework_create', args); l.close(); toast(t('Домашка задана'), true); teach(); } catch (e) { fail(e); }
  };
}
async function delHomework(id) { if (!await confirmSheet(t('Удалить домашку?'), '', t('Удалить'), true)) return; try { await A('admin_homework_delete', { p_id: id }); teach(); } catch (e) { fail(e); } }

// ---------- Контрольные ----------
async function tTests() {
  const [r, g] = await Promise.all([A('admin_tests'), A('admin_groups')]); S.tgroups = g.groups; if (!live('hw')) return;
  TB(segHW() + `<div class="wrap"><button class="btn" onclick="newTest()">${I('plus', 18)} ${t('Создать контрольную')}</button></div>
    ${r.items.length ? r.items.map(x => { const avg = x.results.length ? Math.round(x.results.reduce((a, b) => a + b.score / b.total, 0) / x.results.length * 100) : null;
      return `<div class="card"><div class="row"><div class="grow"><b>${esc(x.title)}</b><div class="small">${t('уроки {a}–{b}', { a: x.l_from, b: x.l_to })} · ${x.n} ${t('вопросов')} · ${x.minutes} ${t('мин')} · ${x.group_name ? esc(x.group_name) : t('все')}</div></div><span class="badge ${x.active ? 'ok' : ''}">${x.active ? t('открыта') : t('закрыта')}</span></div>
        <div class="row mt" style="gap:8px"><span class="small grow">${t('Сдали')}: ${x.results.length}${avg !== null ? ' · ' + t('средний результат') + ': ' + avg + '%' : ''}</span><button class="btn sm sec" onclick="toggleTest(${x.id})">${x.active ? t('Закрыть') : t('Открыть')}</button><button class="c-tx2" onclick="delTest(${x.id})">${I('trash', 18)}</button></div>
        ${x.results.length ? `<details style="margin-top:8px"><summary class="small" style="cursor:pointer">${t('Результаты')}</summary>${x.results.map((s, i) => `<div class="row" style="margin-top:8px;font-size:14px"><b style="width:20px">${i + 1}</b><span class="grow">${esc(s.first_name)} ${esc(s.last_name || '')}</span><b class="${s.score / s.total >= .8 ? 'c-ok' : ''}">${s.score}/${s.total}</b><span class="small">${Math.floor(s.seconds / 60)}:${String(s.seconds % 60).padStart(2, '0')}</span></div>`).join('')}</details>` : ''}</div>`; }).join('')
      : `<div class="center" style="padding:30px 20px"><div class="bigic">${I('timer', 30)}</div><b>${t('Контрольных пока нет')}</b><div class="sub">${t('Вопросы создаются автоматически из выбранных уроков.')}</div></div>`}`);
}
function newTest() {
  const l = openLayer(t('Новая контрольная'));
  l.body.innerHTML = `<label>${t('Название')}</label><input id="xt" maxlength="120" placeholder="${t('Например: Контрольная по уровню Starter')}"><label>${t('Для кого')}</label><select id="xg" class="selx">${groupOptions()}</select>${lessonPicker(1, 50)}
    <div class="grid2" style="margin:0"><div><label>${t('Вопросов')}</label><input id="xn" type="number" inputmode="numeric" value="15"></div><div><label>${t('Минут')}</label><input id="xm" type="number" inputmode="numeric" value="10"></div></div><button class="btn mt" id="xs">${t('Создать')}</button>`;
  l.querySelector('#xs').onclick = async () => {
    const g = l.querySelector('#xg').value;
    try { await A('admin_test_create', { p_group: g ? +g : null, p_title: l.querySelector('#xt').value, p_from: +l.querySelector('#lf').value, p_to: +l.querySelector('#lt').value, p_n: +l.querySelector('#xn').value || 15, p_minutes: +l.querySelector('#xm').value || 10 }); l.close(); toast(t('Контрольная создана'), true); teach(); } catch (e) { fail(e); }
  };
}
async function toggleTest(id) { try { await A('admin_test_toggle', { p_id: id }); teach(); } catch (e) { fail(e); } }
async function delTest(id) { if (!await confirmSheet(t('Удалить контрольную?'), t('Результаты учеников тоже удалятся.'), t('Удалить'), true)) return; try { await A('admin_test_delete', { p_id: id }); teach(); } catch (e) { fail(e); } }
