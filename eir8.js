// ================= v8.2: ИИ-учитель зовут Air =================
const EIR_NAMES = { 'ИИ-учитель': 'Air', 'ИИ-помощник': 'Air', 'Спросить учителя': 'Спросить Air', 'Ваш ИИ-учитель': 'Air — ваш ИИ-учитель', 'Характер ИИ-учителя': 'Характер Air' };
Object.assign(UZ, { 'Характер Air': 'Air uslubi', 'Спросить Air': "Air'dan so'rash", 'Air — ваш ИИ-учитель': "Air — sizning AI o'qituvchingiz" });
if (typeof EN !== 'undefined') Object.assign(EN, { 'Характер Air': "Air's style", 'Спросить Air': 'Ask Air', 'Air — ваш ИИ-учитель': 'Air — your AI teacher' });
const _t82 = t;
t = function (s, v) { return _t82(EIR_NAMES[s] || s, v); };
