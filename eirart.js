// ================= v8.2: Air — персонаж ИИ-учителя (минималистичная андроид-помощница) =================
// mood: happy | support | strict | celebrate | think
function eirSvg(mood, size) {
  mood = mood || 'happy'; size = size || 120; const id = 'e' + Math.random().toString(36).slice(2, 7);
  const eye = {
    happy: `<path d="M74 92 q8 -9 16 0" /><path d="M110 92 q8 -9 16 0" />`,
    support: `<ellipse cx="82" cy="91" rx="5" ry="6" fill="#7FE7FF" stroke="none"/><ellipse cx="118" cy="91" rx="5" ry="6" fill="#7FE7FF" stroke="none"/>`,
    strict: `<path d="M73 85 l17 4" /><path d="M127 85 l-17 4" /><rect x="77" y="92" width="10" height="5" rx="2.5" fill="#7FE7FF" stroke="none"/><rect x="113" y="92" width="10" height="5" rx="2.5" fill="#7FE7FF" stroke="none"/>`,
    celebrate: `<path d="M82 84 l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="#FFE27A" stroke="none"/><path d="M118 84 l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="#FFE27A" stroke="none"/>`,
    think: `<ellipse cx="82" cy="91" rx="5" ry="6" fill="#7FE7FF" stroke="none"/><path d="M112 92 h12" />`,
  }[mood] || '';
  const mouth = { happy: `<path d="M90 106 q10 8 20 0" />`, support: `<path d="M92 107 q8 5 16 0" />`, strict: `<path d="M93 108 h14" />`, celebrate: `<path d="M88 104 q12 12 24 0 z" fill="#7FE7FF" stroke="none"/>`, think: `<path d="M94 108 q6 -3 12 0" />` }[mood] || '';
  const arms = {
    celebrate: `<path d="M52 168 q-18 -22 -14 -48" class="${id}a"/><path d="M148 168 q18 -22 14 -48" class="${id}a"/><circle cx="38" cy="118" r="8" fill="url(#${id}b)"/><circle cx="162" cy="118" r="8" fill="url(#${id}b)"/>`,
    strict: `<path d="M150 170 q16 -16 18 -40" class="${id}a"/><circle cx="168" cy="128" r="7" fill="url(#${id}b)"/><rect x="165" y="108" width="6" height="16" rx="3" fill="url(#${id}b)"/>`,
    support: `<path d="M100 162 c-7 -9 -18 -3 -13 6 l13 12 13 -12 c5 -9 -6 -15 -13 -6z" fill="#FF8FA3"/><circle cx="84" cy="174" r="7" fill="url(#${id}b)" stroke="#CDD6E0"/><circle cx="116" cy="174" r="7" fill="url(#${id}b)" stroke="#CDD6E0"/>`,
    think: `<path d="M140 176 q-4 -24 -20 -52" class="${id}a"/><circle cx="118" cy="122" r="7" fill="url(#${id}b)"/>`,
    happy: `<path d="M148 168 q20 -14 22 -40" class="${id}a"/><circle cx="170" cy="126" r="8" fill="url(#${id}b)"/>`,
  }[mood] || '';
  const extra = mood === 'think' ? `<circle cx="150" cy="54" r="4" fill="#C9D3DE"/><circle cx="160" cy="42" r="6" fill="#C9D3DE"/><circle cx="174" cy="28" r="9" fill="#C9D3DE"/>`
    : mood === 'celebrate' ? `<g fill="#FFE27A"><circle cx="30" cy="40" r="3"/><circle cx="172" cy="36" r="3"/><circle cx="20" cy="80" r="2"/><circle cx="184" cy="72" r="2"/></g><g fill="#7FE7FF"><circle cx="52" cy="22" r="2.5"/><circle cx="150" cy="16" r="2.5"/></g>`
    : '';
  return `<svg class="eir" width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Air">
  <defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE3EA"/></linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B2230"/><stop offset="1" stop-color="#05070C"/></linearGradient>
    <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <style>.${id}a{fill:none;stroke:url(#${id}b);stroke-width:13;stroke-linecap:round}.${id}f{fill:none;stroke:#7FE7FF;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}</style></defs>
  <ellipse cx="100" cy="194" rx="58" ry="6" fill="url(#${id}s)"/>
  ${extra}
  <path d="M54 200 v-24 q0 -30 46 -30 q46 0 46 30 v24 z" fill="url(#${id}b)" stroke="#CDD6E0" stroke-width="1.5"/>
  <path d="M74 166 q26 10 52 0" fill="none" stroke="#7FE7FF" stroke-width="3" stroke-linecap="round" opacity=".9"/>
  ${arms}
  <rect x="88" y="128" width="24" height="18" rx="8" fill="#DCE3EA"/>
  <rect x="46" y="38" width="108" height="98" rx="44" fill="url(#${id}b)" stroke="#CDD6E0" stroke-width="1.5"/>
  <circle cx="100" cy="30" r="6" fill="#7FE7FF"/><rect x="98" y="30" width="4" height="10" rx="2" fill="#CDD6E0"/>
  <rect x="58" y="62" width="84" height="62" rx="28" fill="url(#${id}g)"/>
  <path d="M66 70 q12 -6 28 -6" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="4" stroke-linecap="round"/>
  <g class="${id}f">${eye}${mouth}</g>
  <circle cx="52" cy="92" r="6" fill="#E8EDF2" stroke="#CDD6E0"/><circle cx="148" cy="92" r="6" fill="#E8EDF2" stroke="#CDD6E0"/>
</svg>`;
}

// ---------- Air в приложении ----------
const eirSay = (mood, text, size) => `<div class="eirsay"><div class="eirpic">${eirSvg(mood, size || 72)}</div><div class="eirbub"><b>Air</b><div>${text}</div></div></div>`;
// раздел ИИ: портрет Air вместо значка
const _aiHub82 = aiHub;
aiHub = async function () { const r = await _aiHub82.apply(this, arguments); const l = $$('.layer').pop(); const ib = l && l.querySelector('.card.accent .ibox'); if (ib) { ib.outerHTML = `<div class="eirpic" style="flex:none">${eirSvg('happy', 68)}</div>`; } return r; };
// итог тренировки и игры: Air радуется
const _resultScreen82 = resultScreen;
resultScreen = function (l) { _resultScreen82.apply(this, arguments); const b = l && l.body && l.body.querySelector('.bigic.pop'); if (b) b.outerHTML = `<div class="pop">${eirSvg('celebrate', 130)}</div>`; };
const _gameEnd82 = gameEnd;
gameEnd = function (l) { _gameEnd82.apply(this, arguments); const b = l && l.body && l.body.querySelector('.bigic.pop'); if (b) b.outerHTML = `<div class="pop">${eirSvg('celebrate', 130)}</div>`; };
// закончились жизни: Air поддерживает
const _noHearts82 = noHearts;
noHearts = function () { _noHearts82(); const sh = $$('.sheet').pop(); const b = sh && sh.querySelector('.bigic'), sub = sh && sh.querySelector('.sub'); if (b) b.remove(); if (sub) sub.insertAdjacentHTML('afterend', '<div style="margin:14px 0 4px">' + eirSay('support', t('Ошибки — это часть учёбы. Пока жизни восстанавливаются, повторите слова или сыграйте в тренировку — там жизни не тратятся.'), 80) + '</div>'); };
// главная: если серия прервалась — Air подбадривает (раз в день)
const _drawExtras2_82 = drawExtras2;
drawExtras2 = async function () {
  const p = _drawExtras2_82(); const u = S.user, host = $('#extras2') || $('#extras');
  const k = 'eirSup' + new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  if (u && u.role !== 'teacher' && host && !$('#eir82') && !u.streak && u.lessons_done > 0 && !localStorage.getItem(k)) {
    host.insertAdjacentHTML('afterbegin', `<div class="card" id="eir82" style="margin:0 0 12px">${eirSay('support', t('Серия прервалась — это не страшно. Один короткий урок сегодня, и мы снова в пути. Я рядом.'))}<button class="btn sm ghost" style="margin-top:6px" onclick="localStorage.setItem('${k}',1);this.closest('.card').remove()">${t('Спасибо, Air')}</button></div>`);
  }
  return p;
};
// ИИ-чат: Air встречает
const _aiChat82 = aiChat;
aiChat = function (kind, sc) { const r = _aiChat82.apply(this, arguments); if (kind !== 'talk') { const l = $$('.layer').pop(); const tryPut = () => { const e = l && l.body && l.body.querySelector('.center .bigic'); if (e) e.outerHTML = eirSvg('happy', 110); }; tryPut(); setTimeout(tryPut, 50); } return r; };
// настройки: строгость Air с картинками
const _settings82 = settingsSheet;
settingsSheet = function () { _settings82(); const sh = $$('.sheet').pop(); if (!sh) return; $$('[data-st]', sh).forEach(b => { b.style.display = 'flex'; b.style.flexDirection = 'column'; b.style.alignItems = 'center'; b.insertAdjacentHTML('afterbegin', eirSvg(b.dataset.st === 'soft' ? 'support' : 'strict', 54)); }); };
