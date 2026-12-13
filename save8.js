// ================= v8.1: кнопка «Скачать» работает везде (Telegram, телефон, компьютер); отчёт родителям картинкой; QR картинкой =================
const FN_URL = () => `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1/tg-bot`;
let _botOn = null;
async function botOn() { if (_botOn === null) { try { const r = await rpc('bot_info'); _botOn = !!(r && r.enabled); if (r && r.name) S.botName = r.name; } catch (e) { _botOn = false; } } return _botOn; }
async function hostImg(src, name, opt) {
  const r = opt && opt.parent ? await rpc('img_put_parent', { p_code: opt.parent, p_png: src, p_name: name })
    : (S.user ? await U('img_put', { p_png: src, p_name: name }) : await A('img_put_admin', { p_png: src, p_name: name }));
  return `${FN_URL()}?img=${r.id}&n=${encodeURIComponent(name)}`;
}
const IS_MOBILE = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
async function saveImage(src, name, opt) {
  name = (name || 'teacher-aj.png').replace(/[^A-Za-z0-9._-]/g, '') || 'teacher-aj.png';
  H.tap();
  // 1) внутри Telegram: родное окно загрузки (Telegram 8.0+) или открыть картинку во внешнем браузере
  if (IN_TG && await botOn()) {
    try {
      const url = await hostImg(src, name, opt);
      if (tg.downloadFile && tg.isVersionAtLeast && tg.isVersionAtLeast('8.0')) { tg.downloadFile({ url, file_name: name }, ok => { if (ok) toast(t('Сохраняется в загрузки телефона'), true); }); return; }
      tg.openLink(url); return;
    } catch (e) { /* дальше — обычные способы */ }
  }
  try {
    const blob = await (await fetch(src)).blob(), file = new File([blob], name, { type: blob.type || 'image/png' });
    // 2) телефон: меню «Поделиться» → «Сохранить изображение»
    if (IS_MOBILE() && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    // 3) компьютер и остальные: обычная загрузка файла
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.dataset.raw = '1'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    toast(t('Картинка скачана'), true);
    // во встроенном браузере Telegram загрузка может не сработать — даём ссылку на файл
    if (/Telegram/i.test(navigator.userAgent) && await botOn()) { try { const url = await hostImg(src, name, opt); setTimeout(() => { location.href = url; }, 400); } catch (e) {} }
  } catch (e) { toast(t('Нажмите на картинку и удерживайте, чтобы сохранить')); }
}
// все кнопки «Скачать» в приложении (сертификат, открытка, рабочий лист…) идут через saveImage
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[download]'); if (!a || a.dataset.raw) return;
  const href = a.getAttribute('href') || ''; if (!/^data:image\//.test(href)) return;
  e.preventDefault(); saveImage(href, a.getAttribute('download'), a.dataset.parent ? { parent: a.dataset.parent } : null);
}, true);
function imgSheet(url, title, name, hint, opt) {
  const sh = openSheet(`<div class="h2">${esc(title)}</div><img src="${url}" style="width:100%;border-radius:14px;margin:10px 0;-webkit-touch-callout:default;user-select:auto">
    <button class="btn" id="dl8">${I('file', 18)} ${t('Скачать картинку')}</button>${navigator.share ? `<button class="btn sec mt" id="sh8">${I('share', 18)} ${t('Поделиться')}</button>` : ''}
    <div class="small" style="text-align:center;margin-top:8px">${hint || t('Если кнопка не сработала — нажмите на картинку и удерживайте.')}</div>`);
  sh.querySelector('#dl8').onclick = () => saveImage(url, name, opt);
  const s8 = sh.querySelector('#sh8'); if (s8) s8.onclick = async () => { try { const b = await (await fetch(url)).blob(); const f = new File([b], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else await navigator.share({ text: title }); } catch (e) {} };
  return sh;
}

// ---------- отчёт для родителей картинкой ----------
function drawParentReport(r) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1500; const x = c.getContext('2d');
  const F = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`, DN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  x.fillStyle = '#F4F6FA'; x.fillRect(0, 0, 1080, 1500);
  const g = x.createLinearGradient(0, 0, 1080, 380); g.addColorStop(0, '#16325C'); g.addColorStop(1, '#2E7CF6'); x.fillStyle = g; x.fillRect(0, 0, 1080, 380);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = F(700, 30); x.fillText((r.school || 'Teacher AJ') + ' · ' + t('Отчёт для родителей'), 70, 90);
  x.fillStyle = '#fff'; x.font = F(800, 68); x.fillText(`${r.first_name} ${r.last_name || ''}`.trim().slice(0, 26), 70, 185);
  x.font = F(600, 32); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(`${r.group ? r.group + ' · ' : ''}${t('Уровень')}: ${LVL_NAMES[r.level - 1] || r.level}`, 70, 245);
  const today = new Date(Date.now() + 5 * 3600e3), ds = `${String(today.getUTCDate()).padStart(2, '0')}.${String(today.getUTCMonth() + 1).padStart(2, '0')}.${today.getUTCFullYear()}`;
  x.fillText(t('Дата') + ': ' + ds, 70, 300);
  const verdict = r.idle === -1 ? [t('Ещё не начал(а) заниматься'), '#8C9BA8'] : r.idle <= 1 ? [t('Занимается регулярно'), '#12B886'] : r.idle <= 4 ? [t('Не занимался(ась) {n} дн.', { n: r.idle }), '#F5A524'] : [t('Давно не занимался(ась): {n} дн.', { n: r.idle }), '#F2545B'];
  const card = (cx, cy, w, h) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx, cy, w, h, 26); x.fill(); };
  card(50, 330, 980, 100); x.fillStyle = verdict[1]; x.beginPath(); x.arc(105, 380, 14, 0, 7); x.fill(); x.fillStyle = '#1B2430'; x.font = F(800, 36); x.fillText(verdict[0], 140, 393);
  if (r.streak) { x.textAlign = 'right'; x.fillStyle = '#E8590C'; x.font = F(800, 34); x.fillText('🔥 ' + r.streak, 990, 393); x.textAlign = 'left'; }
  // 7 дней
  card(50, 455, 980, 330); x.fillStyle = '#1B2430'; x.font = F(800, 32); x.fillText(t('Последние 7 дней'), 90, 510);
  const mx = Math.max(1, ...r.days7.map(d => d.n)); r.days7.forEach((d, i) => { const bx = 100 + i * 130, h = d.n ? Math.max(14, d.n / mx * 170) : 8;
    x.fillStyle = d.n ? '#12B886' : '#E3E8EF'; x.beginPath(); x.roundRect(bx, 730 - h, 70, h, 12); x.fill();
    x.fillStyle = '#8C9BA8'; x.font = F(600, 24); x.textAlign = 'center'; x.fillText(t(DN[d.dow - 1]), bx + 35, 765); if (d.n) { x.fillStyle = '#1B2430'; x.fillText(String(d.n), bx + 35, 720 - h); } x.textAlign = 'left'; });
  // цифры
  const stats = [[t('Уроков за 30 дней'), r.m30.lessons], [t('Дней с занятиями'), r.m30.days + '/30'], [t('Курс пройден'), r.lessons_done + '/400'], [t('Слов в повторении'), r.words]];
  if (r.attend_total) stats.push([t('Посещение занятий'), r.attend + '/' + r.attend_total]); stats.push([t('Ошибок на повторение'), r.mistakes_due]);
  stats.slice(0, 6).forEach((s, i) => { const cx = 50 + (i % 3) * 333, cy = 810 + Math.floor(i / 3) * 170; card(cx, cy, 313, 150);
    x.fillStyle = '#1B2430'; x.font = F(800, 50); x.fillText(String(s[1]), cx + 30, cy + 75); x.fillStyle = '#8C9BA8'; x.font = F(600, 23); x.fillText(String(s[0]).slice(0, 24), cx + 30, cy + 118); });
  // контрольные и домашка
  let y = 1170; card(50, y, 980, 250);
  x.fillStyle = '#1B2430'; x.font = F(800, 30); x.fillText(t('Контрольные'), 90, y + 55);
  const tests = (r.tests || []).slice(0, 3); x.font = F(600, 26);
  if (!tests.length) { x.fillStyle = '#8C9BA8'; x.fillText('—', 90, y + 100); }
  tests.forEach((tt, i) => { x.fillStyle = '#1B2430'; x.fillText(String(tt.title).slice(0, 30), 90, y + 100 + i * 42); x.textAlign = 'right'; x.fillStyle = tt.score / Math.max(1, tt.total) >= .7 ? '#12B886' : '#F5A524'; x.fillText(`${tt.score}/${tt.total}`, 560, y + 100 + i * 42); x.textAlign = 'left'; });
  x.fillStyle = '#1B2430'; x.font = F(800, 30); x.fillText(t('Домашние задания'), 620, y + 55);
  const done = (r.tasks || []).filter(z => z.status === 'graded').length; x.font = F(600, 26); x.fillStyle = '#12B886'; x.fillText(t('Сдано') + ': ' + (r.tasks || []).length, 620, y + 100);
  x.fillStyle = '#1B2430'; x.fillText(t('Проверено') + ': ' + done, 620, y + 142); if (r.tasks_missing) { x.fillStyle = '#F2545B'; x.fillText(t('Не сдано') + ': ' + r.tasks_missing, 620, y + 184); }
  x.fillStyle = '#8C9BA8'; x.font = F(600, 24); x.fillText('Teacher AJ · ' + t('онлайн-школа английского'), 70, 1465);
  return c.toDataURL('image/png');
}
async function parentReportImage(code, r) {
  if (!r) { try { r = await rpc('parent_view', { p_code: code }); } catch (e) { return fail(e); } }
  if (!r || !r.ok) return toast(t('Ссылка недействительна'));
  const url = drawParentReport(r);
  imgSheet(url, t('Отчёт для родителей'), `report-${(r.first_name || 'student').replace(/[^A-Za-z0-9]/g, '') || 'student'}.png`, null, { parent: code });
}
// страница родителя: кнопка «Сохранить картинкой»
const _parentPage81 = parentPage;
parentPage = async function (code) {
  await _parentPage81(code); const el = $('#pp'); if (!el || el.querySelector('#pimg')) return;
  const top = el.querySelector('.card.accent'); if (!top) return;
  top.insertAdjacentHTML('afterend', `<button class="btn" id="pimg" style="margin:0 0 12px">${I('image', 18)} ${t('Сохранить отчёт картинкой')}</button>`);
  el.querySelector('#pimg').onclick = () => parentReportImage(code);
};
// ученик: «Отчёты родителям» → картинка
const _parentSheet81 = parentSheet;
parentSheet = async function () {
  await _parentSheet81(); const sh = $$('.sheet').pop(); if (!sh || sh.querySelector('#pimg')) return;
  const rs = sh.querySelector('#rs'); if (!rs) return;
  rs.insertAdjacentHTML('beforebegin', `<button class="btn sec mt" id="pimg">${I('image', 18)} ${t('Отчёт картинкой — сохранить и отправить')}</button>`);
  sh.querySelector('#pimg').onclick = async () => { try { const r = await U('parent_link'); parentReportImage(r.code); } catch (e) { fail(e); } };
};
// учитель: отчёт ученика (старый) — кнопка «Скачать»
const _parentReport81 = parentReport;
parentReport = function (u, d) {
  _parentReport81(u, d); const sh = $$('.sheet').pop(); if (!sh) return; const img = sh.querySelector('img'); if (!img || sh.querySelector('#dl8')) return;
  img.insertAdjacentHTML('afterend', `<button class="btn" id="dl8">${I('file', 18)} ${t('Скачать картинку')}</button>`);
  sh.querySelector('#dl8').onclick = () => saveImage(img.src, 'report.png');
};

// ---------- QR-код картинкой (для чата Zoom/Telegram или печати) ----------
function qrPng(text, caption, sub) {
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), cell = Math.floor(760 / (n + 8)), size = cell * (n + 8);
  const c = document.createElement('canvas'); c.width = 900; c.height = size + 330; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); const ox = (900 - size) / 2 + cell * 4, oy = 40 + cell * 4;
  x.fillStyle = '#0E1A2B'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + k * cell, oy + r * cell, cell, cell);
  x.textAlign = 'center'; x.font = '800 64px Manrope, system-ui, sans-serif'; x.fillText(caption || '', 450, size + 140);
  x.font = '600 30px Manrope, system-ui, sans-serif'; x.fillStyle = '#556'; x.fillText(sub || '', 450, size + 200); x.fillText('Teacher AJ', 450, size + 260);
  return c.toDataURL('image/png');
}
const _attendQR81 = attendQR;
attendQR = function (s) {
  _attendQR81(s); const sh = $$('.sheet').pop(); if (!sh || sh.querySelector('#qdl')) return; const fs = sh.querySelector('#fs'); if (!fs) return;
  fs.insertAdjacentHTML('afterend', `<div class="grid2" style="margin:10px 0 0"><button class="btn sec" id="qdl">${I('file', 18)} ${t('QR картинкой')}</button><button class="btn sec" id="qtg">${I('send', 18)} ${t('В Telegram-группу')}</button></div>`);
  sh.querySelector('#qdl').onclick = () => { try { saveImage(qrPng(qrLink('att', s.token, s.code), s.code, t('Отметка на занятии')), `qr-${s.code}.png`); } catch (e) { fail(e); } };
  sh.querySelector('#qtg').onclick = () => tgSend({ text: `📍 ${t('Отметьтесь на уроке')}\n${t('Код')}: ${s.code}`, btnText: t('Я на уроке'), btnUrl: S.botName ? `https://t.me/${S.botName}?start=att_${s.token}` : '', group: s.group_id || null });
};
