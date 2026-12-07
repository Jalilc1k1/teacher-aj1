// ================= v7: питомец, стикеры, подарки, кланы, наставник, совместное задание, сторис, клуб, стиль, перенос, заявки, сертификаты =================
const STK = [['🐱', 'Cat'], ['🐶', 'Dog'], ['🦊', 'Fox'], ['🐼', 'Panda'], ['🐨', 'Koala'], ['🐯', 'Tiger'], ['🦁', 'Lion'], ['🐸', 'Frog'], ['🐵', 'Monkey'], ['🐧', 'Penguin'], ['🐤', 'Chick'], ['🦉', 'Owl'],
  ['🐙', 'Octopus'], ['🦋', 'Butterfly'], ['🐝', 'Bee'], ['🐢', 'Turtle'], ['🐬', 'Dolphin'], ['🍉', 'Watermelon'], ['🍎', 'Apple'], ['🍕', 'Pizza'], ['☕', 'Coffee'], ['📚', 'Books'], ['✏️', 'Pencil'], ['⚽', 'Ball'],
  ['🎸', 'Guitar'], ['🚀', 'Rocket'], ['🌈', 'Rainbow'], ['🌙', 'Moon'], ['⭐', 'Star'], ['🎧', 'Headphones'], ['🏆', 'Trophy'], ['🎨', 'Palette'], ['🗽', 'Liberty'], ['🕌', 'Registan'], ['🌋', 'Volcano'], ['🧭', 'Compass'],
  ['🦄', 'Unicorn'], ['🐉', 'Dragon'], ['👑', 'Crown'], ['💎', 'Diamond']];
const stkRar = i => i >= 36 ? ['Эпический', '#A77BFF'] : i >= 24 ? ['Редкий', '#3E8BFF'] : ['Обычный', '#8C9BA8'];
const NBADGE = { star: '⭐', crown: '👑', bolt: '⚡', heart: '❤️', book: '📚', rocket: '🚀', gem: '💎', fire: '🔥' };
const NICKS = [['gold', 'Золото', 80], ['fire', 'Огонь', 100], ['ice', 'Лёд', 100], ['neon', 'Неон', 120], ['rainbow', 'Радуга', 180]];
const PETS = { owl: ['🥚', '🐣', '🦉', '🦉', '🦉'], cat: ['🥚', '🐱', '🐱', '🐈', '🐈'], dog: ['🥚', '🐶', '🐶', '🐕', '🐕'], fox: ['🥚', '🦊', '🦊', '🦊', '🦊'], dragon: ['🥚', '🦎', '🐲', '🐉', '🐉'], panda: ['🥚', '🐼', '🐼', '🐼', '🐼'] };
const PET_STAGE = ['Яйцо', 'Малыш', 'Подросток', 'Взрослый', 'Легенда'];
const PET_WEAR = { hat: '🎩', glasses: '🕶️', scarf: '🧣', crown: '👑' };
function petEmoji() { const p = S.user && S.user.pet; if (!p) return '🥚'; const ld = S.user.lessons_done, st = ld < 5 ? 0 : ld < 30 ? 1 : ld < 100 ? 2 : ld < 250 ? 3 : 4; return (PETS[p.kind] || PETS.owl)[st]; }
const nickCls = u => u && u.nick_style ? ' nk-' + u.nick_style : '';
const badgeOf = u => u && u.badge && NBADGE[u.badge] ? ' ' + NBADGE[u.badge] : '';

// ---------- питомец ----------
async function petPage() {
  const l = openLayer(t('Мой питомец')); l.body.innerHTML = skel(2, 160);
  const draw = r => {
    const p = r.pet;
    if (!p || !p.kind) {
      let kind = 'owl';
      l.body.innerHTML = `<div class="center" style="padding:10px 0"><div style="font-size:80px">🥚</div><b style="font-size:19px">${t('Заведите питомца')}</b><div class="sub">${t('Он растёт, когда вы учитесь, и скучает, если вы пропускаете дни.')}</div></div>
        <div class="petpick">${Object.keys(PETS).map(k => `<button class="press ${k === kind ? 'on' : ''}" data-k="${k}">${PETS[k][3]}</button>`).join('')}</div>
        <label>${t('Имя питомца')}</label><input id="pn" maxlength="16" placeholder="Buddy"><button class="btn mt" id="ok">${t('Готово')}</button>`;
      $$('[data-k]', l.body).forEach(b => b.onclick = () => { kind = b.dataset.k; $$('[data-k]', l.body).forEach(x => x.classList.toggle('on', x === b)); H.sel(); });
      l.body.querySelector('#ok').onclick = async () => { try { const r2 = await U('pet_set', { p_kind: kind, p_name: l.body.querySelector('#pn').value || 'Buddy' }); S.user.pet = r2.pet; confetti(); draw(r2); } catch (e) { fail(e); } };
      return;
    }
    const em = PETS[p.kind][r.stage], mood = r.idle <= 0 ? ['Счастлив', '#2FBF71', 'Вы сегодня занимались!'] : r.idle === 1 ? ['Ждёт вас', '#F5A524', 'Пройдите урок, чтобы порадовать питомца.'] : ['Скучает', '#F2545B', 'Питомец грустит: вы давно не занимались.'];
    const nextAt = [5, 30, 100, 250][r.stage];
    l.body.innerHTML = `<div class="petstage ${r.idle > 1 ? 'sad' : ''}"><div class="petbig">${em}${p.wear && PET_WEAR[p.wear] ? `<span class="wear">${PET_WEAR[p.wear]}</span>` : ''}</div></div>
      <div class="center" style="gap:4px"><b style="font-size:22px">${esc(p.name)}</b><span class="badge" style="color:${mood[1]}">${t(mood[0])}</span><div class="sub">${t(mood[2])}</div></div>
      <div class="card" style="margin:14px 0"><div class="row"><b class="grow">${t(PET_STAGE[r.stage])}</b><span class="small">${nextAt ? t('{a}/{b} уроков до роста', { a: r.lessons, b: nextAt }) : t('Максимальный рост')}</span></div><div class="bar" style="margin-top:10px"><i style="width:${nextAt ? Math.min(100, r.lessons / nextAt * 100) : 100}%;background:var(--ok)"></i></div>
        <div class="row" style="margin-top:10px"><span class="small grow">${t('Любовь')}: ${'❤️'.repeat(Math.min(10, +(p.love || 0)))}${(p.love || 0) > 10 ? ' +' + (p.love - 10) : ''}</span></div></div>
      <button class="btn" id="fd" ${r.fed ? 'disabled' : ''}>${r.fed ? t('Питомец сыт сегодня') : `🍖 ${t('Покормить')} · 5 ${I('gem', 15)}`}</button>
      <div class="h" style="margin:16px 0 8px">${t('Аксессуары')}</div><div class="grid2" style="margin:0">${Object.entries(PET_WEAR).map(([k, e]) => { const own = r.owned.includes('pet:' + k), on = p.wear === k, pr = { hat: 40, glasses: 60, scarf: 60, crown: 150 }[k];
        return `<button class="tile press" data-w="${k}" style="min-height:90px;${on ? 'border-color:var(--ok)' : ''}"><div style="font-size:30px">${e}</div><b>${own ? (on ? t('Надето') : t('Надеть')) : `${pr} 💎`}</b></button>`; }).join('')}</div>
      <button class="btn ghost mt" id="rn">${t('Сменить питомца')}</button>`;
    l.body.querySelector('#fd').onclick = async () => { try { const r2 = await U('pet_feed'); S.user.gems -= 5; renderTop(); sfx('win'); H.ok(); draw(r2); } catch (e) { fail(e); } };
    $$('[data-w]', l.body).forEach(b => b.onclick = async () => { const k = b.dataset.w;
      try { if (!r.owned.includes('pet:' + k)) { const b2 = await U('buy2', { p_item: 'pet:' + k }); setUser(b2.user); } const r2 = await U('pet_wear', { p_item: p.wear === k ? '' : k }); S.user.pet = r2.pet; draw(r2); } catch (e) { fail(e); } });
    l.body.querySelector('#rn').onclick = () => draw({ ...r, pet: null });
  };
  try { draw(await U('pet_get')); } catch (e) { l.close(); fail(e); }
}

// ---------- стикеры ----------
function stickersPage() {
  const l = openLayer(t('Коллекция стикеров'));
  const draw = () => {
    const my = S.user.stickers || {}, got = STK.filter((_, i) => +my[i] > 0).length;
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><div class="row"><div class="grow"><b style="font-size:18px">${got}/${STK.length}</b><div class="small" style="color:inherit;opacity:.85">${t('За каждый урок — шанс получить стикер (до 3 в день). Повторы можно дарить друзьям.')}</div></div><div style="font-size:34px">🎴</div></div></div>
      <button class="btn sec" id="buy">${I('gift', 18)} ${t('Набор из 3 стикеров')} · 30 ${I('gem', 15)}</button>
      <div class="stkgrid">${STK.map(([e, n], i) => { const c = +my[i] || 0, r = stkRar(i); return `<div class="stk ${c ? '' : 'no'}" style="--c:${r[1]}"><div class="e">${c ? e : '❔'}</div><div class="small ellip">${c ? n : '—'}</div>${c > 1 ? `<span class="cnt">×${c}</span>` : ''}</div>`; }).join('')}</div>
      <div class="row small" style="gap:10px;justify-content:center;margin-top:10px">${[0, 24, 36].map(i => `<span style="color:${stkRar(i)[1]}">● ${t(stkRar(i)[0])}</span>`).join('')}</div>`;
    l.body.querySelector('#buy').onclick = async () => { try { const r = await U('buy2', { p_item: 'stickers:3' }); setUser(r.user); stickerReveal(r.got); draw(); } catch (e) { fail(e); } };
  };
  draw();
}
function stickerReveal(ids) {
  sfx('win'); H.ok();
  openSheet(`<div class="h2" style="text-align:center">${t('Новые стикеры!')}</div><div class="row" style="justify-content:center;gap:14px;margin:18px 0">${ids.map(i => `<div class="stk pop" style="--c:${stkRar(i)[1]};width:90px"><div class="e">${STK[i][0]}</div><div class="small">${STK[i][1]}</div><div class="small" style="color:${stkRar(i)[1]}">${t(stkRar(i)[0])}</div></div>`).join('')}</div>`);
}
// после урока — шанс на стикер
const _afterLesson7 = afterLesson;
afterLesson = function (id, mode) {
  try { _afterLesson7(id, mode); } catch (e) {}
  if (mode !== 'lesson' || Math.random() > .55) return;
  setTimeout(async () => { try { const r = await U('sticker_drop'); if (r.sid != null) { setUser(r.user); toast(t('Новый стикер: {s}', { s: STK[r.sid][0] + ' ' + STK[r.sid][1] }), true); } } catch (e) {} }, 1500);
};

// ---------- подарки ----------
async function giftsPage() {
  const l = openLayer(t('Подарки')); l.body.innerHTML = skel(3, 60);
  try {
    const [inb, fr] = await Promise.all([U('gifts_inbox'), U('friends_list')]); S.user.gifts_new = 0;
    l.body.innerHTML = `<div class="h" style="margin:4px 0 8px">${t('Подарить другу')}</div>${fr.friends.length ? `<div class="card tight" style="margin:0">${fr.friends.map(f => `<div class="item press" data-f="${f.id}">${ava(f, 38)}<b class="grow">${esc(f.first_name)} ${esc(f.last_name || '')}</b><span class="c-acc">${I('gift', 20)}</span></div>`).join('')}</div>` : `<div class="sub">${t('Сначала добавьте друзей в разделе «Рейтинг → Друзья».')}</div>`}
      <div class="h" style="margin:16px 0 8px">${t('Вам подарили')}</div>${inb.items.length ? `<div class="card tight" style="margin:0">${inb.items.map(g => `<div class="item"><div style="font-size:26px">${g.kind === 'gems' ? '💎' : (STK[+g.val] || ['🎁'])[0]}</div><div class="grow"><b>${g.kind === 'gems' ? t('{n} кристаллов', { n: g.val }) : t('Стикер')}</b><div class="small">${t('от')} ${esc(g.first_name)} · ${g.day}</div></div>${g.seen ? '' : `<span class="badge ok">${t('новое')}</span>`}</div>`).join('')}</div>` : `<div class="sub">${t('Пока нет')}</div>`}`;
    $$('[data-f]', l.body).forEach(b => b.onclick = () => giftSheet(fr.friends.find(f => f.id === +b.dataset.f)));
  } catch (e) { l.close(); fail(e); }
}
function giftSheet(f) {
  const my = S.user.stickers || {}, have = STK.map((s, i) => [s, i]).filter(([, i]) => +my[i] > 0);
  const sh = openSheet(`<div class="h2">${t('Подарок для {n}', { n: esc(f.first_name) })}</div><div class="sub">${t('Кристаллы — до 100 в день. Стикер уходит из вашей коллекции.')}</div>
    <div class="grid2" style="margin:14px 0">${[5, 10, 20, 50].map(n => `<button class="btn sec" data-g="${n}">💎 ${n}</button>`).join('')}</div>
    ${have.length ? `<div class="small">${t('Или стикер')}:</div><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">${have.map(([s, i]) => `<button class="chip" data-s="${i}" style="font-size:24px">${s[0]}<span class="small"> ×${my[i]}</span></button>`).join('')}</div>` : ''}`);
  const send = async (kind, val) => { try { const r = await U('gift_send', { p_to: f.id, p_kind: kind, p_val: String(val) }); setUser(r.user); sh.close(); confetti(); toast(t('Подарок отправлен'), true); } catch (e) { fail(e); } };
  $$('[data-g]', sh).forEach(b => b.onclick = async () => { if (await confirmSheet(t('Подарить {n} кристаллов?', { n: b.dataset.g }), esc(f.first_name), t('Подарить'))) send('gems', b.dataset.g); });
  $$('[data-s]', sh).forEach(b => b.onclick = () => send('sticker', b.dataset.s));
}

// ---------- кланы ----------
async function clanPage() {
  const l = openLayer(t('Клан')); l.body.innerHTML = skel(3, 70);
  const draw = r => {
    setUser(r.user);
    if (!r.clan) {
      l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b style="font-size:17px">${t('Кланы')}</b><div class="small" style="color:inherit;opacity:.88">${t('Объединяйтесь до 30 человек. Каждую неделю кланы соревнуются по XP. Лучший клан получает 50 кристаллов и сундук каждому, кто набрал 50+ XP.')}</div></div>
        <div class="grid2" style="margin:0 0 12px"><button class="btn" id="cr">${I('plus', 18)} ${t('Создать')} · 100 ${I('gem', 14)}</button><button class="btn sec" id="cd">${I('link', 18)} ${t('Вступить по коду')}</button></div>
        <div class="h" style="margin:4px 0 8px">${t('Кланы недели')}</div>${r.list.length ? `<div class="card tight" style="margin:0">${r.list.map((c, i) => `<div class="item"><b style="width:22px">${i + 1}</b><div style="font-size:24px">${esc(c.emblem)}</div><div class="grow"><b>${esc(c.name)}</b><div class="small">${c.members}/30 · ${c.week} XP</div></div><button class="btn sm sec" data-j="${c.id}">${t('Вступить')}</button></div>`).join('')}</div>` : `<div class="sub">${t('Кланов пока нет — создайте первый!')}</div>`}`;
      l.body.querySelector('#cr').onclick = () => {
        const EM = ['🛡️', '🦁', '🐺', '🦅', '🐉', '⚡', '🔥', '🌙', '⭐', '🚀', '🎯', '🏔️'];
        let em = EM[0]; const sh = openSheet(`<div class="h2">${t('Новый клан')}</div><label>${t('Название')}</label><input id="cn" maxlength="24"><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">${EM.map(e => `<button class="chip ${e === em ? 'sel' : ''}" data-e="${e}" style="font-size:22px">${e}</button>`).join('')}</div><button class="btn mt" id="ok">${t('Создать за 100 кристаллов')}</button>`);
        $$('[data-e]', sh).forEach(b => b.onclick = () => { em = b.dataset.e; $$('[data-e]', sh).forEach(x => x.classList.toggle('sel', x === b)); });
        sh.querySelector('#ok').onclick = async () => { try { const r2 = await U('clan_create', { p_name: sh.querySelector('#cn').value, p_emblem: em }); sh.close(); confetti(); draw(r2); } catch (e) { fail(e); } };
      };
      l.body.querySelector('#cd').onclick = () => { const sh = openSheet(`<div class="h2">${t('Код клана')}</div><input id="cc" maxlength="6" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:3px;font-size:22px;text-align:center"><button class="btn mt" id="ok">${t('Вступить')}</button>`);
        sh.querySelector('#ok').onclick = async () => { try { const r2 = await U('clan_join', { p_id: null, p_code: sh.querySelector('#cc').value }); sh.close(); draw(r2); } catch (e) { fail(e); } }; };
      $$('[data-j]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('clan_join', { p_id: +b.dataset.j, p_code: null })); } catch (e) { fail(e); } });
      return;
    }
    const c = r.clan, boss = c.owner === S.user.id;
    l.body.innerHTML = `<div class="card accent center" style="margin:4px 0 12px;gap:4px"><div style="font-size:52px">${esc(c.emblem)}</div><b style="font-size:21px">${esc(c.name)}</b><div class="small" style="color:inherit;opacity:.88">${t('Место {r} · {x} XP за неделю', { r: c.rank, x: c.week })}</div>
        <div class="row" style="gap:8px;margin-top:6px"><span class="badge" style="background:rgba(255,255,255,.2);color:#fff;border:0">${t('Код')}: <b class="sel" style="letter-spacing:2px">${c.code}</b></span><button class="badge press" id="sh" style="background:rgba(255,255,255,.2);color:#fff;border:0">${I('share', 12)} ${t('Позвать')}</button></div></div>
      ${r.can_claim ? `<button class="btn" id="cl">${I('trophy', 18)} ${t('Ваш клан победил на прошлой неделе! Забрать награду')}</button>` : ''}
      <div class="h" style="margin:12px 0 8px">${t('Участники')} · ${r.members.length}/30</div><div class="card tight" style="margin:0">${r.members.map((m, i) => `<div class="item press" data-u="${m.id}"><b style="width:20px">${i + 1}</b>${ava(m, 36)}<div class="grow"><b>${esc(m.first_name)} ${esc(m.last_name || '')}</b>${m.id === c.owner ? ` <span class="badge warn">${t('глава')}</span>` : ''}<div class="small">🔥 ${m.streak}</div></div><b class="c-xp">${m.week} XP</b>${boss && m.id !== S.user.id ? `<button class="c-tx2" data-k="${m.id}" style="margin-left:6px">${I('x', 16)}</button>` : ''}</div>`).join('')}</div>
      <div class="h" style="margin:16px 0 8px">${t('Битва кланов')}</div><div class="card tight" style="margin:0">${r.top.map((x, i) => `<div class="item ${x.id === c.id ? 'on' : ''}"><b style="width:20px">${i + 1}</b><div style="font-size:22px">${esc(x.emblem)}</div><b class="grow">${esc(x.name)}</b><span class="small">${x.members} · </span><b>${x.week} XP</b></div>`).join('')}</div>
      <button class="btn ghost mt" id="lv">${t('Выйти из клана')}</button>`;
    $$('[data-u]', l.body).forEach(b => b.onclick = e => { if (e.target.closest('[data-k]')) return; userCard(+b.dataset.u); });
    $$('[data-k]', l.body).forEach(b => b.onclick = async () => { if (await confirmSheet(t('Исключить из клана?'), '', t('Исключить'), true)) try { draw(await U('clan_kick', { p_user: +b.dataset.k })); } catch (e) { fail(e); } });
    const cl = l.body.querySelector('#cl'); if (cl) cl.onclick = async () => { try { const r2 = await U('clan_claim'); confetti(); toast(t('+50 кристаллов и сундук'), true); draw(r2); } catch (e) { fail(e); } };
    l.body.querySelector('#sh').onclick = () => { const { link } = inviteText(); openShare(link, t('Вступай в мой клан «{n}» в Teacher AJ! Код: {c}', { n: c.name, c: c.code })); };
    l.body.querySelector('#lv').onclick = async () => { if (await confirmSheet(t('Выйти из клана?'), '', t('Выйти'), true)) try { const r2 = await U('clan_leave'); setUser(r2.user); draw(await U('clan_get')); } catch (e) { fail(e); } };
  };
  try { draw(await U('clan_get')); } catch (e) { l.close(); fail(e); }
}

// ---------- наставник ----------
async function mentorPage() {
  const l = openLayer(t('Наставник')); l.body.innerHTML = skel(2, 80);
  const draw = r => {
    const m = r.mentor;
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Учитесь вместе')}</b><div class="small" style="color:inherit;opacity:.88">${t('Сильный ученик помогает новичку. Если ученик набрал 100 XP за неделю — оба получают по 25 кристаллов.')}</div></div>
      <div class="h" style="margin:4px 0 8px">${t('Мой наставник')}</div>
      ${m ? `<div class="card row" style="margin:0">${ava(m, 44)}<div class="grow"><b>${esc(m.first_name)} ${esc(m.last_name || '')}</b><div class="small">${m.active ? t('Ваш XP за неделю: {n}/100', { n: m.week }) : t('Ждём, когда наставник примет заявку')}</div>${m.active ? `<div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, m.week)}%;background:var(--ok)"></i></div>` : ''}</div></div>
        <div class="row" style="gap:8px;margin-top:8px">${m.active && m.week >= 100 && !m.claimed ? `<button class="btn" id="mc" style="flex:2">${t('Забрать +25')} ${I('gem', 15)}</button>` : ''}${m.claimed ? `<span class="badge ok">${t('Бонус недели получен')}</span>` : ''}<button class="btn ghost sm" id="me" style="flex:1">${t('Отказаться')}</button></div>`
        : `<div class="card" style="margin:0"><div class="small">${t('Введите ник ученика, который сильнее вас (на 300+ XP).')}</div><div class="row" style="gap:8px;margin-top:8px"><input id="mn" placeholder="@nick" autocapitalize="off"><button class="btn sm" id="mr" style="width:auto">${t('Попросить')}</button></div></div>`}
      <div class="h" style="margin:16px 0 8px">${t('Мои ученики')}</div>${r.mentees.length ? `<div class="card tight" style="margin:0">${r.mentees.map(x => `<div class="item">${ava(x, 38)}<div class="grow"><b>${esc(x.first_name)} ${esc(x.last_name || '')}</b><div class="small">${x.active ? `${x.week}/100 XP · 🔥 ${x.streak}` : t('Просит стать наставником')}</div></div>
          ${x.active ? (x.week >= 100 && !x.claimed ? `<button class="btn sm" data-c="${x.id}" style="width:auto">+25 ${I('gem', 13)}</button>` : x.claimed ? `<span class="c-ok">${I('checkc', 18)}</span>` : '') : `<button class="btn sm" data-a="${x.id}" style="width:auto">${t('Принять')}</button><button class="c-tx2" data-d="${x.id}" style="margin-left:6px">${I('x', 18)}</button>`}</div>`).join('')}</div>` : `<div class="sub">${r.xp >= 300 ? t('Пока никто не попросил. Поделитесь своим ником с новичками!') : t('Станьте сильнее — и сможете помогать другим.')}</div>`}`;
    const q = s => l.body.querySelector(s);
    if (q('#mr')) q('#mr').onclick = async () => { try { draw(await U('mentor_request', { p_nick: q('#mn').value })); toast(t('Заявка отправлена'), true); } catch (e) { fail(e); } };
    if (q('#mc')) q('#mc').onclick = async () => { try { draw(await U('mentor_claim', { p_mentee: null })); confetti(); refreshMe(); } catch (e) { fail(e); } };
    if (q('#me')) q('#me').onclick = async () => { if (await confirmSheet(t('Отказаться от наставника?'), '', t('Да'), true)) try { draw(await U('mentor_end', { p_other: null })); } catch (e) { fail(e); } };
    $$('[data-a]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('mentor_accept', { p_mentee: +b.dataset.a, p_ok: true })); } catch (e) { fail(e); } });
    $$('[data-d]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('mentor_accept', { p_mentee: +b.dataset.d, p_ok: false })); } catch (e) { fail(e); } });
    $$('[data-c]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('mentor_claim', { p_mentee: +b.dataset.c })); confetti(); refreshMe(); } catch (e) { fail(e); } });
  };
  try { draw(await U('mentor_get')); } catch (e) { l.close(); fail(e); }
}

// ---------- совместное задание ----------
async function coopPage() {
  const l = openLayer(t('Задание с другом')); l.body.innerHTML = skel(2, 90);
  const draw = async r => {
    if (r.user) setUser(r.user);
    if (!r.coop) {
      const fr = await U('friends_list').catch(() => ({ friends: [] }));
      l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>${t('Неделя вдвоём')}</b><div class="small" style="color:inherit;opacity:.88">${t('Выберите друга. Если каждый из вас пройдёт 7 уроков до воскресенья — оба получат 60 кристаллов и сундук.')}</div></div>
        ${fr.friends.length ? `<div class="card tight" style="margin:0">${fr.friends.map(f => `<div class="item press" data-f="${f.id}">${ava(f, 38)}<b class="grow">${esc(f.first_name)} ${esc(f.last_name || '')}</b><button class="btn sm" style="width:auto">${t('Позвать')}</button></div>`).join('')}</div>` : `<div class="sub">${t('Сначала добавьте друзей в разделе «Рейтинг → Друзья».')}</div>`}`;
      $$('[data-f]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('coop_start', { p_friend: +b.dataset.f })); toast(t('Задание началось!'), true); } catch (e) { fail(e); } });
      return;
    }
    const c = r.coop, g = r.goal, done = c.me >= g && c.him >= g;
    l.body.innerHTML = `<div class="card center" style="margin:4px 0 12px;gap:10px"><div class="row" style="gap:18px">${ava(S.user, 64)}<span style="font-size:26px">🤝</span>${ava(c.friend, 64)}</div><b>${t('Вы и {n}', { n: esc(c.friend.first_name) })}</b><div class="small">${t('По 7 уроков каждому до конца недели')}</div></div>
      <div class="card" style="margin:0 0 12px"><div class="row"><b class="grow">${t('Вы')}</b><span>${Math.min(c.me, g)}/${g}</span></div><div class="bar" style="margin:8px 0 14px"><i style="width:${Math.min(100, c.me / g * 100)}%;background:var(--acc)"></i></div>
        <div class="row"><b class="grow">${esc(c.friend.first_name)}</b><span>${Math.min(c.him, g)}/${g}</span></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, c.him / g * 100)}%;background:var(--ok)"></i></div></div>
      ${c.claimed ? `<div class="badge ok">${I('check', 13)} ${t('Награда получена')}</div>` : done ? `<button class="btn" id="cl">${I('gift', 18)} ${t('Забрать 60 кристаллов и сундук')}</button>` : `<div class="sub">${t('Награда откроется, когда вы оба пройдёте по 7 уроков.')}</div>`}`;
    const cl = l.body.querySelector('#cl'); if (cl) cl.onclick = async () => { try { const r2 = await U('coop_claim'); confetti(); draw(r2); } catch (e) { fail(e); } };
  };
  try { await draw(await U('coop_get')); } catch (e) { l.close(); fail(e); }
}

// ---------- сторис ----------
const STBG = ['linear-gradient(135deg,#3E8BFF,#6A5CFF)', 'linear-gradient(135deg,#2FBF71,#14A39A)', 'linear-gradient(135deg,#F5A524,#F2545B)', 'linear-gradient(135deg,#FF2EA6,#7B2CFF)', 'linear-gradient(135deg,#00C2FF,#00E5A0)', 'linear-gradient(135deg,#0E1A2B,#1D2F55)', 'linear-gradient(135deg,#E9B949,#B8862B)', 'linear-gradient(135deg,#F49AB8,#E0558A)'];
async function storiesStrip(el) {
  if (!el) return;
  try {
    const r = await U('stories_list'); S.stories = r; const by = {};
    r.items.forEach(s => { (by[s.user_id] = by[s.user_id] || []).push(s); });
    const users = Object.values(by);
    el.innerHTML = `<div class="stories"><button class="st press" onclick="storyNew()"><div class="ring0 add">${I('plus', 22)}</div><span>${t('Моя')}</span></button>${users.map(a => { const u = a[0], seen = a.every(s => s.seen || s.mine); return `<button class="st press" data-su="${u.user_id}"><div class="ring0 ${seen ? 'seen' : ''}">${ava(u, 52)}</div><span class="ellip">${esc(u.first_name)}</span></button>`; }).join('')}</div>`;
    $$('[data-su]', el).forEach(b => b.onclick = () => storyView(by[b.dataset.su]));
  } catch (e) { el.innerHTML = ''; }
}
function storyNew() {
  let bg = 0;
  const ideas = [t('Прошёл(а) сегодня {n} уроков! 💪', { n: S.user.today }), t('Серия {n} дней 🔥', { n: S.user.streak }), 'Today I learned a new word: ', t('Кто со мной на дуэль? ⚔️')];
  const sh = openSheet(`<div class="h2">${t('Новая сторис')}</div><div class="sub">${t('Видна друзьям и группе 24 часа.')}</div><div class="storyprev" id="pv" style="background:${STBG[0]}"><textarea id="st" maxlength="160" placeholder="${t('Чем похвастаетесь?')}"></textarea></div>
    <div class="row" style="gap:6px;margin:10px 0">${STBG.map((g, i) => `<button class="press" data-bg="${i}" style="width:30px;height:30px;border-radius:50%;background:${g};border:2px solid ${i ? 'transparent' : '#fff'}"></button>`).join('')}</div>
    <div class="chips" style="padding:0;flex-wrap:wrap">${ideas.map(x => `<button data-i="${esc(x)}">${esc(x)}</button>`).join('')}</div><button class="btn mt" id="ok">${t('Опубликовать')}</button>`);
  $$('[data-bg]', sh).forEach(b => b.onclick = () => { bg = +b.dataset.bg; sh.querySelector('#pv').style.background = STBG[bg]; $$('[data-bg]', sh).forEach(x => x.style.borderColor = x === b ? '#fff' : 'transparent'); });
  $$('[data-i]', sh).forEach(b => b.onclick = () => { sh.querySelector('#st').value = b.dataset.i; });
  sh.querySelector('#ok').onclick = async () => { try { await U('story_post', { p_text: sh.querySelector('#st').value, p_bg: bg }); sh.close(); toast(t('Сторис опубликована'), true); storiesStrip($('#x7st')); } catch (e) { fail(e); } };
}
function storyView(list) {
  let i = 0; const ov = document.createElement('div'); ov.className = 'storyov'; app.appendChild(ov);
  const close = () => { ov.remove(); popBack(close); clearTimeout(tm); storiesStrip($('#x7st')); }; pushBack(close); let tm;
  const draw = () => {
    const s = list[i]; if (!s) return close(); if (!s.mine) U('story_view', { p_id: s.id }).catch(() => {});
    ov.innerHTML = `<div class="storyin" style="background:${STBG[s.bg] || STBG[0]}"><div class="row" style="gap:4px">${list.map((_, k) => `<i style="flex:1;height:3px;border-radius:2px;background:${k <= i ? '#fff' : 'rgba(255,255,255,.35)'}"></i>`).join('')}</div>
      <div class="row" style="gap:10px;margin-top:12px">${ava(s, 36)}<b class="grow">${esc(s.first_name)}</b><span class="small" style="color:#fff;opacity:.8">${s.tm}</span><button id="x" style="color:#fff">${I('x', 24)}</button></div>
      <div class="storytxt">${esc(s.text)}</div>${s.mine ? `<div class="row" style="justify-content:space-between"><span class="small" style="color:#fff">${I('eye', 14)} ${s.views}</span><button class="small" id="del" style="color:#fff">${I('trash', 16)} ${t('Удалить')}</button></div>` : ''}</div>`;
    ov.querySelector('#x').onclick = e => { e.stopPropagation(); close(); };
    const d = ov.querySelector('#del'); if (d) d.onclick = async e => { e.stopPropagation(); try { await U('story_delete', { p_id: s.id }); close(); } catch (er) { fail(er); } };
    clearTimeout(tm); tm = setTimeout(() => { i++; draw(); }, 5000);
  };
  ov.onclick = e => { const x = e.clientX / window.innerWidth; i = x < .3 ? Math.max(0, i - 1) : i + 1; draw(); };
  draw();
}

// ---------- разговорный клуб ----------
async function clubsPage() {
  const l = openLayer(t('Разговорный клуб')); l.body.innerHTML = skel(2, 90);
  const draw = r => {
    l.body.innerHTML = `<div class="card accent" style="margin:4px 0 12px"><b>Speaking club</b><div class="small" style="color:inherit;opacity:.88">${t('Живые встречи для разговорной практики. Запишитесь — бот напомнит за час.')}</div></div>
      ${r.items.length ? r.items.map(c => `<div class="card" style="margin:0 0 10px"><div class="row"><div class="ibox" style="--c:#E0558A">${I('chat', 20)}</div><div class="grow"><b>${esc(c.title)}</b><div class="small">${t(DAYS[c.dow - 1] || '')} · ${c.at}${c.place ? ' · ' + esc(c.place) : ''}</div></div></div>
        ${c.descr ? `<div class="small" style="margin-top:8px;color:var(--tx)">${esc(c.descr)}</div>` : ''}<div class="row" style="margin-top:10px"><div class="row grow" style="gap:0">${c.people.slice(0, 6).map(p => `<span style="margin-right:-8px">${ava(p, 26)}</span>`).join('')}<span class="small" style="margin-left:14px">${c.n}/${c.cap}</span></div>
        <button class="btn sm ${c.joined ? 'sec' : ''}" data-c="${c.id}" data-on="${c.joined ? 0 : 1}" style="width:auto">${c.joined ? t('Я не приду') : t('Записаться')}</button></div></div>`).join('') : `<div class="center" style="padding:40px 10px"><div class="bigic">${I('chat', 32)}</div><b>${t('Пока встреч нет')}</b><div class="sub">${t('Учитель скоро добавит расписание клуба.')}</div></div>`}`;
    $$('[data-c]', l.body).forEach(b => b.onclick = async () => { try { draw(await U('club_join', { p_id: +b.dataset.c, p_on: b.dataset.on === '1' })); H.ok(); } catch (e) { fail(e); } });
  };
  try { draw(await U('clubs_list')); } catch (e) { l.close(); fail(e); }
}

// ---------- магазин стиля ----------
function shop7() {
  const l = openLayer(t('Стиль профиля'));
  const draw = () => {
    const u = S.user, own = k => (u.owned || []).includes(k);
    const btn = (k, price, on) => own(k) ? `<button class="btn sm ${on ? '' : 'sec'}" data-use="${k}" style="width:auto">${on ? t('Выбрано') : t('Выбрать')}</button>` : `<button class="btn sm" data-buy="${k}" style="width:auto">${price} ${I('gem', 13)}</button>`;
    l.body.innerHTML = `<div class="card accent row" style="margin:4px 0 12px"><div class="grow"><div class="small" style="color:inherit;opacity:.8">${t('Ваши кристаллы')}</div><b style="font-size:26px">${u.gems} 💎</b></div>${ava(u, 56)}</div>
      <div class="h" style="margin:4px 0 8px">${t('Цвет ника')}</div><div class="card tight" style="margin:0">${NICKS.map(([k, n, p]) => `<div class="item"><b class="grow nk-${k}" style="font-size:17px">${esc(u.first_name)}</b><span class="small" style="margin-right:8px">${t(n)}</span>${btn('nick:' + k, p, u.nick_style === k)}</div>`).join('')}
        ${u.nick_style ? `<div class="item"><b class="grow">${t('Обычный')}</b><button class="btn sm sec" data-use="nick:" style="width:auto">${t('Выбрать')}</button></div>` : ''}</div>
      <div class="h" style="margin:16px 0 8px">${t('Значок рядом с именем')}</div><div class="grid2" style="margin:0">${Object.entries(NBADGE).map(([k, e]) => { const p = { star: 40, crown: 120, bolt: 50, heart: 40, book: 40, rocket: 70, gem: 90, fire: 60 }[k]; return `<div class="stat row" style="gap:8px"><span style="font-size:26px" class="grow">${e}</span>${btn('badge:' + k, p, u.badge === k)}</div>`; }).join('')}</div>
      ${u.badge ? `<button class="btn ghost sm mt" data-use="badge:">${t('Убрать значок')}</button>` : ''}
      <div class="h" style="margin:16px 0 8px">${t('Анимированные рамки')}</div><div class="grid2" style="margin:0">${[['aurora', 'Аврора', 200], ['pulse', 'Пульс', 150], ['rainbow', 'Радуга', 250], ['orbit', 'Орбита', 220]].map(([k, n, p]) => `<div class="stat center" style="gap:8px">${ava({ ...u, frame: k }, 54)}<b style="font-size:14px;margin:0">${t(n)}</b>${(u.owned || []).includes('frame:' + k) ? `<button class="btn sm ${u.frame === k ? '' : 'sec'}" data-fr="${k}">${u.frame === k ? t('Выбрано') : t('Выбрать')}</button>` : `<button class="btn sm" data-buy="frame:${k}">${p} ${I('gem', 13)}</button>`}</div>`).join('')}</div>`;
    $$('[data-buy]', l.body).forEach(b => b.onclick = async () => { if (!(await confirmSheet(t('Купить?'), '', t('Купить')))) return; try { const r = await U('buy2', { p_item: b.dataset.buy }); setUser(r.user); sfx('win'); draw(); } catch (e) { fail(e); } });
    $$('[data-use]', l.body).forEach(b => b.onclick = async () => { const [k, v] = b.dataset.use.split(':'); try { const r = await U('set_pref2', { p_key: k === 'nick' ? 'nick_style' : 'badge', p_val: v || '' }); setUser(r.user); draw(); } catch (e) { fail(e); } });
    $$('[data-fr]', l.body).forEach(b => b.onclick = async () => { try { await setPref('frame', b.dataset.fr); draw(); } catch (e) { fail(e); } });
  };
  draw();
}
const _openShop7 = openShop;
openShop = function () { _openShop7(); const l = $$('.layer').pop(); if (!l) return; const add = () => { const b = l.body; if (!b || b.querySelector('#s7')) return; b.insertAdjacentHTML('beforeend', `<div class="card row press" id="s7" style="margin:14px 0 0"><div class="ibox" style="--c:#FF2EA6">${I('sparkle', 20)}</div><div class="grow"><b>${t('Стиль профиля')}</b><div class="small">${t('Цвет ника, значки, анимированные рамки')}</div></div><span class="chev">${I('right', 18)}</span></div><div class="card row press" id="s8" style="margin:10px 0 0"><div class="ibox" style="--c:#A77BFF">🎴</div><div class="grow"><b>${t('Стикеры')}</b><div class="small">${t('Набор из 3 стикеров')}</div></div><span class="chev">${I('right', 18)}</span></div>`); b.querySelector('#s7').onclick = shop7; b.querySelector('#s8').onclick = stickersPage; };
  add(); new MutationObserver(add).observe(l.body, { childList: true }); };

// ---------- перенос прогресса ----------
async function transferSheet() {
  try {
    const r = await U('transfer_make');
    openSheet(`<div class="h2">${t('Перенос прогресса')}</div><div class="sub">${t('Откройте приложение на новом аккаунте Telegram, на экране регистрации нажмите «У меня есть код переноса» и введите код. Код действует 15 минут.')}</div>
      <div class="card center" style="margin:16px 0 0"><b class="sel" style="font-size:38px;letter-spacing:8px">${r.code}</b></div><div class="small" style="margin-top:10px">${t('Весь прогресс, кристаллы и друзья перейдут на новый аккаунт. Старый аккаунт останется пустым.')}</div>`);
  } catch (e) { fail(e); }
}
function transferClaimSheet() {
  const sh = openSheet(`<div class="h2">${t('Код переноса')}</div><div class="sub">${t('На старом аккаунте: Профиль → Настройки приложения → Перенести прогресс.')}</div><input id="tc" inputmode="numeric" maxlength="6" style="font-size:26px;letter-spacing:6px;text-align:center"><button class="btn mt" id="ok">${t('Перенести')}</button>`);
  sh.querySelector('#ok').onclick = async () => {
    const code = sh.querySelector('#tc').value.trim(); if (!code) return;
    let id = tgId(); if (!id) { const n = prompt(t('Ник для этого устройства (латиницей)')); if (!n) return; localStorage.setItem('devUser', n); id = tgId(); }
    try { await rpc('transfer_claim', { p_tg: id, p_code: code }); sh.close(); toast(t('Прогресс перенесён!'), true); setTimeout(() => location.reload(), 900); } catch (e) { fail(e); }
  };
}

// ---------- заявка на пробный урок ----------
function leadForm() {
  const tu = tgUserObj() || {};
  const sh = openSheet(`<div class="h2">${t('Пробный урок')}</div><div class="sub">${t('Оставьте контакты — учитель свяжется с вами и подберёт группу.')}</div>
    <label>${t('Имя')}</label><input id="ln" value="${esc((S.user && S.user.first_name) || tu.first_name || '')}"><label>${t('Телефон')}</label><input id="lp" type="tel" placeholder="+998 __ ___ __ __">
    <label>${t('Ваш уровень')}</label><select id="ll" class="selx">${['Не знаю', 'Начинающий', 'Немного знаю', 'Средний', 'Хороший'].map(x => `<option>${t(x)}</option>`).join('')}</select>
    <label>${t('Удобное время')}</label><div class="chips" style="padding:0;flex-wrap:wrap" id="lt">${['Утро', 'День', 'Вечер', 'Выходные'].map(x => `<button data-v="${t(x)}">${t(x)}</button>`).join('')}</div>
    <label>${t('Комментарий')}</label><textarea id="lc" rows="2" placeholder="${t('Цель: IELTS, работа, путешествия…')}"></textarea><button class="btn mt" id="ok">${t('Отправить заявку')}</button>`);
  const tm = new Set(); $$('[data-v]', sh).forEach(b => b.onclick = () => { tm.has(b.dataset.v) ? tm.delete(b.dataset.v) : tm.add(b.dataset.v); b.classList.toggle('on'); });
  sh.querySelector('#ok').onclick = async () => {
    try { await rpc('lead_create', { p_tg: tgId(), p_name: sh.querySelector('#ln').value, p_phone: sh.querySelector('#lp').value, p_level: sh.querySelector('#ll').value, p_time: [...tm].join(', '), p_note: sh.querySelector('#lc').value });
      sh.close(); openSheet(`<div class="center" style="padding:10px 0"><div class="bigic pop" style="--c:var(--ok)">${I('checkc', 36)}</div><div class="h2">${t('Заявка отправлена!')}</div><div class="sub">${t('Учитель скоро свяжется с вами.')}</div></div>`); }
    catch (e) { fail(e); }
  };
}

// ---------- сертификат с подписью и QR-проверкой ----------
const SITE_URL = (location.origin + location.pathname).replace(/index\.html$/, '');
certificate = async function (lv) {
  const u = S.user, lvl = S.L.levels[lv - 1];
  let info = { code: '', school: 'Teacher AJ', sign: '', date: new Date().toLocaleDateString('ru-RU') };
  try { info = await U('cert_code', { p_level: lv }); } catch (e) {}
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1130; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1600, 1130); g.addColorStop(0, '#0E1A2B'); g.addColorStop(1, '#1D2F55'); x.fillStyle = g; x.fillRect(0, 0, 1600, 1130);
  x.strokeStyle = LCOL[lv]; x.lineWidth = 6; x.strokeRect(50, 50, 1500, 1030); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 2; x.strokeRect(70, 70, 1460, 990);
  const F = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`; x.textAlign = 'center';
  x.fillStyle = '#6AA8FF'; x.font = F(700, 40); x.fillText(info.school || 'Teacher AJ', 800, 180);
  x.fillStyle = '#fff'; x.font = F(800, 92); x.fillText(t('СЕРТИФИКАТ'), 800, 310);
  x.fillStyle = '#B7C3CE'; x.font = F(600, 34); x.fillText(t('подтверждает, что'), 800, 400);
  x.fillStyle = '#fff'; x.font = F(800, 76); x.fillText(`${u.first_name} ${u.last_name || ''}`.trim(), 800, 510);
  x.fillStyle = '#B7C3CE'; x.font = F(600, 34); x.fillText(t('прошёл(а) все 50 уроков и сдал(а) экзамен уровня'), 800, 600);
  x.fillStyle = LCOL[lv]; x.font = F(800, 70); x.fillText(lvl.name, 800, 705);
  x.textAlign = 'left'; x.fillStyle = '#8C9BA8'; x.font = F(600, 26); x.fillText(t('Дата') + ': ' + (info.date || ''), 140, 880);
  if (info.code) { x.fillText(t('Код проверки') + ': ' + info.code, 140, 925); x.font = F(500, 22); x.fillText(SITE_URL.replace(/^https?:\/\//, '') + '?cert=' + info.code, 140, 965); }
  if (info.sign) { x.textAlign = 'center'; x.strokeStyle = '#8C9BA8'; x.lineWidth = 2; x.beginPath(); x.moveTo(640, 900); x.lineTo(960, 900); x.stroke(); x.fillStyle = '#fff'; x.font = 'italic 600 40px Georgia, serif'; x.fillText(info.sign, 800, 885); x.fillStyle = '#8C9BA8'; x.font = F(600, 22); x.fillText(t('Учитель'), 800, 935); }
  if (info.code && typeof qrcode !== 'undefined') { try { const q = qrcode(0, 'M'); q.addData(SITE_URL + '?cert=' + info.code); q.make(); const n = q.getModuleCount(), s = 200 / n; x.fillStyle = '#fff'; x.fillRect(1240, 780, 220, 220); x.fillStyle = '#0E1A2B'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(1250 + k * s, 790 + r * s, s + .5, s + .5); } catch (e) {} }
  const url = c.toDataURL('image/png');
  openSheet(`<div class="h2">${t('Сертификат')}: ${lvl.name}</div><img src="${url}" style="width:100%;border-radius:14px;margin:10px 0;-webkit-touch-callout:default;user-select:auto"><div class="sub">${t('Нажмите на картинку и удерживайте, чтобы сохранить или отправить. По QR-коду любой может проверить, что сертификат настоящий.')}</div><a class="btn mt" download="certificate-${lv}.png" href="${url}">${I('file', 18)} ${t('Скачать')}</a>`);
};
function ensureQR() { if (typeof qrcode === 'undefined' && !$('#qrjs')) { const sc = document.createElement('script'); sc.id = 'qrjs'; sc.src = 'qr.js?v=7'; document.head.appendChild(sc); } }
async function certVerify(code) {
  app.innerHTML = `<main class="view" style="padding:calc(40px + env(safe-area-inset-top)) 20px 40px"><div class="center" id="cv">${skel(1, 200)}</div></main>`;
  let r = { ok: false }; try { r = await rpc('cert_check', { p_code: code }); } catch (e) {}
  $('#cv').innerHTML = r.ok ? `<div class="bigic pop" style="--c:var(--ok);width:90px;height:90px;border-radius:28px">${I('checkc', 46)}</div><h1 class="h1">${t('Сертификат настоящий')}</h1>
      <div class="card" style="width:100%;max-width:420px;margin-top:10px"><div class="item"><span class="small grow">${t('Ученик')}</span><b>${esc(r.first_name)} ${esc(r.last_name || '')}</b></div><div class="item"><span class="small grow">${t('Уровень')}</span><b>${LVL_NAMES[r.level - 1]}</b></div><div class="item"><span class="small grow">${t('Экзамен')}</span><b>${r.score}/${r.total}</b></div><div class="item"><span class="small grow">${t('Дата')}</span><b>${r.date}</b></div><div class="item"><span class="small grow">${t('Школа')}</span><b>${esc(r.school)}</b></div>${r.sign ? `<div class="item"><span class="small grow">${t('Учитель')}</span><b>${esc(r.sign)}</b></div>` : ''}</div>`
    : `<div class="bigic" style="--c:var(--bad);width:90px;height:90px;border-radius:28px">${I('x', 46)}</div><h1 class="h1">${t('Сертификат не найден')}</h1><div class="sub">${t('Проверьте код: {c}', { c: esc(code) })}</div>`;
  $('#cv').insertAdjacentHTML('beforeend', `<button class="btn sec mt" style="max-width:300px" onclick="location.href=location.pathname">${t('Открыть приложение')}</button>`);
}
// запуск: проверка сертификата по ссылке, автотема
const _boot7 = boot;
boot = async function () {
  let code = null; try { code = new URLSearchParams(location.search).get('cert'); const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param; if (!code && sp && /^cert_/.test(sp)) code = sp.slice(5); } catch (e) {}
  applyA11y();
  if (code) { setLang(localStorage.getItem('lang') || 'ru'); applyTheme(localStorage.getItem('theme') || 'dark'); return certVerify(code); }
  await _boot7(); ensureQR();
  setInterval(() => { if (S.user && localStorage.getItem('autoDark') === '1') applyTheme(S.user.theme); }, 10 * 60e3);
};
// экран регистрации: заявка, перенос
const _register7 = register;
register = function () {
  try { localStorage.setItem('v7new', '1'); } catch (e) {}
  _register7();
  const m = $('main.view'); if (!m) return;
  m.insertAdjacentHTML('beforeend', `<div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost sm" onclick="leadForm()" style="flex:1">${I('calendar', 16)} ${t('Пробный урок')}</button><button class="btn ghost sm" onclick="transferClaimSheet()" style="flex:1">${I('refresh', 16)} ${t('У меня есть код переноса')}</button></div>`);
};
// автотёмная тема вечером, удобный шрифт, контраст
const DARKS = ['dark', 'amoled', 'neon', 'space', 'ocean', 'forest', 'winter', 'autumn'];
const _applyTheme7 = applyTheme;
applyTheme = function (th) { const h = new Date(Date.now() + 5 * 3600e3).getUTCHours(); if (localStorage.getItem('autoDark') === '1' && (h >= 19 || h < 7) && !DARKS.includes(th)) th = 'dark'; _applyTheme7(th); };
function applyA11y() { const d = document.documentElement.dataset; d.dys = localStorage.getItem('dys') === '1' ? '1' : ''; d.hc = localStorage.getItem('hc') === '1' ? '1' : ''; }
const _settings7 = settingsSheet;
settingsSheet = function () {
  _settings7(); const sh = $$('.sheet').pop(); if (!sh) return;
  const tgl = (k, on) => `<button class="toggle ${on ? 'on' : ''}" data-t7="${k}"></button>`;
  sh.querySelector('#tt').insertAdjacentHTML('beforebegin', `<div class="card tight" style="margin:10px 0 0">
    <div class="item"><div class="grow"><b>${t('Тёмная тема вечером')}</b><div class="small">${t('С 19:00 до 7:00 автоматически')}</div></div>${tgl('autoDark', localStorage.getItem('autoDark') === '1')}</div>
    <div class="item"><div class="grow"><b>${t('Удобный шрифт')}</b><div class="small">${t('Крупнее интервалы — легче читать (дислексия)')}</div></div>${tgl('dys', localStorage.getItem('dys') === '1')}</div>
    <div class="item"><div class="grow"><b>${t('Высокий контраст')}</b><div class="small">${t('Ярче текст и рамки')}</div></div>${tgl('hc', localStorage.getItem('hc') === '1')}</div>
    <div class="item"><div class="grow"><b>${t('Слово дня в Telegram')}</b><div class="small">${t('Бот пришлёт слово каждое утро в 8:00')}</div></div>${tgl('wod', !!S.user.wod)}</div></div>
    <div class="card tight" style="margin:10px 0 0"><div class="item press" id="hs"><div class="ibox">${I('home', 18)}</div><b class="grow">${t('Добавить на главный экран')}</b></div><div class="item press" id="tr"><div class="ibox" style="--c:var(--warn)">${I('refresh', 18)}</div><div class="grow"><b>${t('Перенести прогресс')}</b><div class="small">${t('На другой аккаунт Telegram')}</div></div></div></div>`);
  $$('[data-t7]', sh).forEach(b => b.onclick = async () => { const k = b.dataset.t7, on = !b.classList.contains('on'); b.classList.toggle('on', on); H.sel();
    if (k === 'wod') { try { const r = await U('set_pref2', { p_key: 'wod', p_val: on ? '1' : '0' }); setUser(r.user); } catch (e) { fail(e); b.classList.toggle('on', !on); } return; }
    localStorage.setItem(k, on ? '1' : '0'); applyA11y(); if (k === 'autoDark') applyTheme(S.user.theme); });
  sh.querySelector('#hs').onclick = () => { try { if (tg && tg.addToHomeScreen && tg.isVersionAtLeast('8.0')) tg.addToHomeScreen(); else toast(t('Обновите Telegram, чтобы добавить на главный экран')); } catch (e) { toast(t('Обновите Telegram, чтобы добавить на главный экран')); } };
  sh.querySelector('#tr').onclick = () => { sh.close(); transferSheet(); };
};

// ---------- карточка пользователя: клан, значок, питомец, подарок ----------
userCard = async function (id) {
  if (id === S.user.id) return go('me');
  const sh = openSheet(`<div id="uc">${skel(2, 80)}</div>`);
  try {
    const u = await U('user_card', { p_id: id }), el = sh.querySelector('#uc'), L = LEAGUES[u.league || 0];
    el.innerHTML = `<div class="ucover" style="background:${COVERS[u.cover] || COVERS.c6}"></div><div class="center" style="margin-top:-46px;gap:6px">${ava(u, 84)}<b style="font-size:19px" class="${nickCls(u)}">${esc(u.first_name)} ${esc(u.last_name || '')}${badgeOf(u)}</b><div class="sub">@${esc(u.nick)}${u.group ? ' · ' + esc(u.group) : ''}</div>${u.bio ? `<div style="text-align:center;max-width:320px">${esc(u.bio)}</div>` : ''}
      <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center"><span class="badge warn">${I(titleOf(u.xp).icon, 12)} ${t(titleOf(u.xp).name)}</span>${u.clan ? `<span class="badge acc">${esc(u.clan.emblem)} ${esc(u.clan.name)}</span>` : ''}${u.pet && u.pet.kind ? `<span class="badge">${PETS[u.pet.kind][2]} ${esc(u.pet.name)}</span>` : ''}</div></div>
      <div class="grid3" style="margin:14px 0 0"><div class="stat" style="text-align:center"><b>${u.xp}</b><span>XP</span></div><div class="stat" style="text-align:center"><b>${u.streak}</b><span>${t('серия')}</span></div><div class="stat" style="text-align:center"><b>${u.lessons_done}</b><span>${t('уроков')}</span></div></div>
      <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><span class="badge" style="color:${L[1]}">${I('shield', 12)} ${t(L[0])}</span>${u.exams.map(x => `<span class="badge ok">${I('award', 12)} ${LVL_NAMES[x - 1]}</span>`).join('')}${u.stickers ? `<span class="badge">🎴 ${u.stickers}</span>` : ''}</div>
      ${u.friend ? `<div class="grid2" style="margin:12px 0 0"><button class="btn sec" id="gf">${I('gift', 18)} ${t('Подарить')}</button><button class="btn sec" id="cp">🤝 ${t('Задание вдвоём')}</button></div>` : `<button class="btn mt" id="af">${I('plus', 18)} ${t('Добавить в друзья')}</button>`}`;
    const af = el.querySelector('#af'); if (af) af.onclick = async () => { try { await U('friend_add', { p_nick: u.nick }); toast(t('Друг добавлен'), true); sh.close(); } catch (e) { fail(e); } };
    const gf = el.querySelector('#gf'); if (gf) gf.onclick = () => giftSheet(u);
    const cp = el.querySelector('#cp'); if (cp) cp.onclick = async () => { try { await U('coop_start', { p_friend: u.id }); sh.close(); coopPage(); } catch (e) { fail(e); } };
  } catch (e) { fail(e); sh.close(); }
};

// ---------- профиль: новые разделы ----------
const _me7 = me;
me = async function () {
  await _me7();
  const v = $('#main'); if (!v || S.tab !== 'me') return; const u = S.user;
  const h1 = v.querySelector('.h1'); if (h1 && !h1.dataset.v7) { h1.dataset.v7 = 1; if (u.nick_style) h1.classList.add('nk-' + u.nick_style); if (u.badge && NBADGE[u.badge]) h1.insertAdjacentText('beforeend', ' ' + NBADGE[u.badge]); }
  const firstCard = v.querySelector('.card.tight'); if (!firstCard || v.querySelector('#v7me')) return;
  const it = (fn, ic, c, n, d, badge) => `<div class="item press" onclick="${fn}"><div class="ibox" style="--c:${c}">${/^[a-z]+$/.test(ic) ? I(ic, 20) : ic}</div><div class="grow"><b>${t(n)}</b>${d ? `<div class="small">${d}</div>` : ''}</div>${badge || ''}<span class="chev">${I('right', 18)}</span></div>`;
  const nst = Object.keys(u.stickers || {}).filter(k => +u.stickers[k] > 0).length;
  firstCard.insertAdjacentHTML('beforebegin', `<div class="h" id="v7me">${t('Сообщество и награды')}</div><div class="card tight">
    ${it('petPage()', petEmoji(), '#2FBF71', 'Мой питомец', u.pet && u.pet.kind ? esc(u.pet.name) : t('Заведите питомца'))}
    ${it('clanPage()', u.clan ? esc(u.clan.emblem) : 'shield', '#7B6CFF', 'Клан', u.clan ? esc(u.clan.name) : t('Вступите или создайте свой'))}
    ${it('stickersPage()', '🎴', '#A77BFF', 'Стикеры', `${nst}/${STK.length}`)}
    ${it('giftsPage()', 'gift', '#E0558A', 'Подарки', t('Дарите кристаллы и стикеры друзьям'), u.gifts_new ? `<span class="badge bad">${u.gifts_new}</span>` : '')}
    ${u.role === 'teacher' ? '' : it('mentorPage()', 'users', '#00B8D9', 'Наставник', t('Учитесь вместе с сильным учеником'))}
    ${u.role === 'teacher' ? '' : it('coopPage()', '🤝', '#F5A524', 'Задание с другом', t('7 уроков каждому — 60 кристаллов'))}
    ${it('clubsPage()', 'chat', '#E0558A', 'Разговорный клуб', t('Живые встречи для практики'))}
    ${it('shop7()', 'sparkle', '#FF2EA6', 'Стиль профиля', t('Цвет ника, значки, рамки'))}</div>
    <div class="h">${t('Отчёты')}</div><div class="card tight">
    ${u.role === 'teacher' ? '' : it('monthReport()', 'chart', '#2FBF71', 'Отчёт за месяц', t('Для вас и родителей'))}
    ${u.role === 'teacher' ? '' : it('weakSpots()', 'target', '#F2545B', 'Мой разбор ошибок', t('Что даётся труднее всего'))}
    ${it('wrappedYear()', 'sparkle', '#3E8BFF', 'Итоги года', t('Ваш год в цифрах'))}
    ${u.fee ? it('myPaySheet()', 'file', '#E9B949', 'Оплата обучения', u.paid ? t('Этот месяц оплачен') : t('Этот месяц не оплачен'), u.paid ? `<span class="c-ok">${I('checkc', 18)}</span>` : `<span class="badge warn">!</span>`) : ''}
    ${it('leadForm()', 'calendar', '#14A39A', 'Записать друга на пробный урок', '')}</div>`);
};
async function myPaySheet() {
  try { const r = await U('my_payments'); openSheet(`<div class="h2">${t('Оплата обучения')}</div><div class="sub">${t('Стоимость в месяц')}: <b>${(r.fee || 0).toLocaleString('ru-RU')}</b> ${t('сум')}</div>${r.items.length ? `<div class="card tight" style="margin:14px 0 0">${r.items.map(p => `<div class="item"><b class="grow">${p.month}</b><span class="small">${p.day}</span><span class="badge ok" style="margin-left:8px">${p.amount.toLocaleString('ru-RU')}</span></div>`).join('')}</div>` : `<div class="sub mt">${t('Оплат пока нет')}</div>`}<div class="small" style="margin-top:10px">${t('Отметки об оплате ставит учитель.')}</div>`); }
  catch (e) { fail(e); }
}

// ---------- главная: новые карточки ----------
const _drawExtras2_7 = drawExtras2;
drawExtras2 = async function () {
  const p = _drawExtras2_7(); const el = $('#extras2'); if (!el) return p;
  const u = S.user, d = new Date(Date.now() + 5 * 3600e3), m = d.getUTCMonth(), y = m === 0 ? d.getUTCFullYear() - 1 : d.getUTCFullYear();
  let h = `<div id="x7st"></div>`;
  if (((m === 11 && d.getUTCDate() >= 10) || m === 0) && !localStorage.getItem('wrappedSeen' + y) && u.role !== 'teacher') h += `<div class="card accent row press" onclick="wrappedYear(${y})"><div class="ibox" style="--c:#fff;background:rgba(255,255,255,.18)">${I('sparkle', 22)}</div><div class="grow"><b>${t('Ваши итоги {y} года', { y })}</b><div class="small" style="color:inherit;opacity:.85">${t('Уроки, серии, лучший месяц и место в школе')}</div></div><span class="chev">${I('right', 18)}</span></div>`;
  if (u.gifts_new) h += `<div class="card row press" onclick="giftsPage()"><div class="ibox" style="--c:#E0558A">${I('gift', 20)}</div><div class="grow"><b>${t('Вам подарок!')}</b><div class="small">${t('Откройте, чтобы посмотреть')}</div></div></div>`;
  h += `<div class="tiles" style="margin-top:0">${u.ai ? `<button class="tile press" onclick="aiHub()"><div class="ibox" style="--c:#7B6CFF">${I('sparkle', 22)}</div><div><b>${t('ИИ-учитель')}</b><div class="small">${t('Спросите или поговорите')}</div></div></button>` : ''}
    <button class="tile press" onclick="petPage()"><div class="ibox" style="--c:#2FBF71;font-size:24px">${petEmoji()}</div><div><b>${u.pet && u.pet.kind ? esc(u.pet.name) : t('Питомец')}</b><div class="small">${u.pet && u.pet.kind ? (u.last_day_ok === false ? '' : t('Растёт с каждым уроком')) : t('Заведите питомца')}</div></div></button>
    <button class="tile press" onclick="adventureMap()"><div class="ibox" style="--c:#F5A524">${I('map', 22)}</div><div><b>${t('Карта')}</b><div class="small">${t('Острова уровней')}</div></div></button>
    <button class="tile press" onclick="searchAll()"><div class="ibox" style="--c:#00B8D9">${I('search', 22)}</div><div><b>${t('Поиск')}</b><div class="small">${t('Слова, уроки, темы')}</div></div></button></div>`;
  const box = document.createElement('div'); box.id = 'x7'; box.innerHTML = h; const old = $('#x7'); if (old) old.remove(); el.prepend(box);
  storiesStrip($('#x7st'));
  return p;
};

// ---------- «Что нового в v7» (один раз) ----------
function whatsNew7(force) {
  if (!S.user || (!force && localStorage.getItem('v7new'))) return; localStorage.setItem('v7new', '1');
  const it = (ic, c, n, d) => `<div class="item"><div class="ibox" style="--c:${c}">${I(ic, 18)}</div><div class="grow"><b>${t(n)}</b><div class="small">${t(d)}</div></div></div>`;
  openSheet(`<div class="h2">${t('Что нового')}</div><div class="sub">${t('Большое обновление Teacher AJ')}</div><div class="card tight" style="margin:12px 0 0">
    ${S.user.ai ? it('sparkle', '#7B6CFF', 'ИИ-учитель', 'Спросите о правиле, поговорите по-английски, проверьте эссе') : ''}
    ${it('trophy', '#E9B949', 'Новые игры', 'Миллионер, Башня, Цепочка слов, Морской бой, Эмодзи')}
    ${it('clock', '#3E8BFF', 'Машина времени и AJ News', 'Времена из блоков и новости каждую неделю')}
    ${it('smile', '#2FBF71', 'Питомец и стикеры', 'Растут и собираются, пока вы учитесь')}
    ${it('shield', '#A77BFF', 'Кланы, наставники, сторис', 'Учитесь вместе с друзьями')}</div><button class="btn mt" id="ok">${t('Понятно')}</button>`).querySelector('#ok').onclick = () => $$('.sheet').pop().close();
}
const _shell7 = shell;
shell = function () { _shell7(); setTimeout(() => { if (!$('.sheet') && !$('.layer') && !$('.onb')) whatsNew7(); }, 2500); };
