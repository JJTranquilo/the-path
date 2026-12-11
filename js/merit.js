// The ten bases of merit (dasa puññakiriyavatthu): good deeds, the sīla log, a private rubric, and the lotuses.
// The rubric that colours the lotuses is internal by design: it is never shown as a number anywhere.
import { $, $$, esc, uid, addD, nice, weekStart, dowOf, fmtTime, zNow } from './core.js';
import { S, day, editDay, blocksFor, isDone, visitOf, notesOn, allNotes, setTick, saveSettings, upo, preceptBlock, lapsesOf, takenOf, mendedOf, silSetOf, newNote } from './store.js';
import { familyOf, silSet, DHUT } from './data.js';
import { sheet, closeSheet, toast, buzz } from './ui.js';

export const hooks = { openNote: null };
const today = () => zNow().date;
const sv = d => `<svg viewBox="0 0 24 24" class="ico" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

// ---------- the ten bases ----------
// [key, name, pāli, what it is, icon, presets [title, note], suggestions for "to whom"]
import { skillOfDay } from './skills.js';
export const BASES = [
  ['dana', 'Giving', 'Dāna', 'Giving freely: material things, the Dhamma, and freedom from fear.', sv('<rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M3 7.5h18V11H3zM12 7.5V20M12 7.5c-1.6-3.2-5.6-3.4-5.2-.6.2 1.2 2.6.6 5.2.6zM12 7.5c1.6-3.2 5.6-3.4 5.2-.6-.2 1.2-2.6.6-5.2.6z"/>'), [
    ['Alms food to the Sangha', 'At home, at a temple or on the alms round.'], ['Requisites to the Sangha', 'Robes, medicine, lodging or the eight requisites.'], ['Flowers, lamps or incense', 'At a shrine, a stupa or the Bodhi tree.'], ['An offering at Ruwanwelisaya', 'Flowers, oil lamps or a pahan pūjā at the Mahā Stūpa.'], ['Food or help for someone in need', ''], ['A gift to parents or family', ''], ['Food or care for animals', 'A stray dog fed, a bird given water. Every living being counts (AN 3.57).'], ['Money to a temple or charity', ''], ['A Dhamma book or teaching', 'The gift of the Dhamma excels all gifts (Dhp 354).'], ['The gift of fearlessness', 'Forgave, protected, or set someone at ease.'], ['Blood or organ donation', '']],
    ['The Sangha', 'A temple', 'Someone in need', 'Parents', 'Family', 'Friends', 'Animals', 'A charity']],
  ['sila', 'Virtue', 'Sīla', 'Restraint of body and speech: the precepts, kept and mended.', sv('<path d="M12 3l7 3v5.2c0 4.6-3 7.8-7 9.8-4-2-7-5.2-7-9.8V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'), [
    ['Held back a harsh word', ''], ['Told the truth when it cost something', ''], ['Honest in work and trade', ''], ['Guarded the senses', ''], ['Declined an intoxicant', ''], ['Spared a living being', 'Rescued, or let an insect or animal go.']], []],
  ['bhavana', 'Meditation', 'Bhāvanā', 'Developing the mind: calm, insight and the protective meditations.', sv('<circle cx="12" cy="6.5" r="2.4"/><path d="M12 9.5v4.5M8.5 12.5l3.5 1.5 3.5-1.5M4.5 19.5c1.8-3.4 13.2-3.4 15 0"/>'), [
    ['An extra sit', ''], ['A long sit (30 minutes or more)', ''], ['Walking meditation', ''], ['Mettā for a difficult person', ''], ['Recollection of Lord Buddha', ''], ['A day of retreat', '']], []],
  ['apacayana', 'Reverence', 'Apacāyana', 'Honouring what deserves honour: the Triple Gem, parents, teachers and elders.', sv('<path d="M12 2.8v2.4M10.6 5.2h2.8l.8 3.3H9.8zM5 19a7 7 0 0 1 14 0zM3 19.5h18M8.6 8.5h6.8"/>'), [
    ['Worshipped at a stupa', ''], ['Worshipped at the Bodhi tree', ''], ['Bowed to parents or elders', ''], ['Paid respects to a monk', ''], ['Offered pūjā at home', ''], ['Walked around a stupa', 'Keeping it on the right.']], []],
  ['veyyavacca', 'Service', 'Veyyāvacca', 'Helping with one\'s own hands, unasked.', sv('<path d="M15 3.5l-4.2 9.3M7.2 12.5h7.3l2.5 8H4.6zM8.5 16.5l-.6 4M12 16.5v4M15.4 16.5l.6 4"/>'), [
    ['Swept a temple or stupa terrace', ''], ['Cleaned a shrine or Bodhi terrace', ''], ['Helped at a dansal or almsgiving', ''], ['Served the Sangha', ''], ['Cared for parents or the sick', ''], ['Volunteered in the community', '']],
    ['A temple', 'The Sangha', 'Parents', 'The sick', 'The community']],
  ['pattidana', 'Sharing merit', 'Pattidāna', 'Dedicating the good done to others, living and departed.', sv('<path d="M12 3.5c3.2 4.2 5.2 6.8 5.2 9.4a5.2 5.2 0 0 1-10.4 0c0-2.6 2-5.2 5.2-9.4z"/><path d="M9.6 13.6a2.6 2.6 0 0 0 2.4 2.2"/>'), [
    ['Shared merit at worship', ''], ['Shared merit with departed relatives', ''], ['Shared merit with devas and all beings', ''], ['Shared the day\'s merit', 'At the close of the day.']],
    ['Departed relatives', 'Parents', 'Devas', 'All beings']],
  ['anumodana', 'Rejoicing', 'Anumodanā', 'Rejoicing in the good others do: sādhu, gladly and sincerely.', sv('<path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5"/><circle cx="12" cy="12" r="2.2"/>'), [
    ['Rejoiced in others\' merit', ''], ['Said sādhu to a good deed', ''], ['Rejoiced at an almsgiving or ordination', ''], ['Rejoiced at worship', '']], []],
  ['dhammasavana', 'Listening', 'Dhammassavana', 'Listening to and reading the Dhamma with attention.', sv('<path d="M7.5 10a4.5 4.5 0 1 1 9 0c0 3.2-3.2 3.6-3.2 6.8a2.7 2.7 0 0 1-5.4 0"/><path d="M10.4 10.2a1.6 1.6 0 0 1 3.2 0"/>'), [
    ['Listened to a sermon', ''], ['Read a sutta', ''], ['Attended a Dhamma class', ''], ['Listened to pirith', '']], []],
  ['dhammadesana', 'Teaching', 'Dhammadesanā', 'Sharing the Dhamma, simply and at the right time.', sv('<path d="M4 5h16v11H9.5L5 19.5V16H4z"/><path d="M8 9h8M8 12.2h5"/>'), [
    ['Explained the Dhamma to someone', ''], ['Shared a teaching', ''], ['Taught a child a verse or practice', ''], ['Wrote about the Dhamma', '']],
    ['A friend', 'Family', 'A child', 'Colleagues']],
  ['ditthujukamma', 'Right view', 'Diṭṭhujukamma', 'Straightening one\'s views: seeing kamma and its fruit clearly.', sv('<path d="M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>'), [
    ['Let go of a wrong view', ''], ['Reflected on kamma and its fruit', ''], ['Recollected the Triple Gem with confidence', ''], ['Set aside a superstition', '']], []],
];
export const BASE = Object.fromEntries(BASES.map(b => [b[0], b]));
const ORDER = BASES.map(b => b[0]);
// Weekly reference points for the balance lotus. Internal; tuned so an ordinary steady week opens every petal.
const TARGET = { dana: 2, sila: 6, bhavana: 14, apacayana: 7, veyyavacca: 2, pattidana: 5, anumodana: 5, dhammasavana: 4, dhammadesana: 1, ditthujukamma: 4 };

// Scheduled practices count automatically. Personal blocks stay uncounted, except the Sovereign recollections.
export function baseOfBlock(b) {
  const t = (b.title || '') + ' ' + (b.k || '');
  if (/sovereign|buddhanussati|buddhānussati|arahang/i.test(t)) return 'bhavana';
  const f = familyOf(b);
  return { precepts: 'sila', worship: 'apacayana', metta: 'bhavana', anapana: 'bhavana', kasina: 'bhavana', body: 'bhavana', death: 'bhavana', dhamma: 'dhammasavana', checkin: 'ditthujukamma' }[f] || null;
}

// ---------- deeds ----------
export const deedsOf = d => day(d).deeds || [];
export function addDeed(d, x) { const id = uid('d'); editDay(d, r => { r.deeds = [...(r.deeds || []), { id, ts: Date.now(), ...x }]; }); return id; }
export function removeDeed(d, id) { editDay(d, r => { r.deeds = (r.deeds || []).filter(z => z.id !== id); }); }
export function updateDeed(d, id, patch) { editDay(d, r => { r.deeds = (r.deeds || []).map(z => z.id === id ? { ...z, ...patch } : z); }); }
const quickLog = (d, base, title, extra = {}) => {
  const id = addDeed(d, { base, title, ...extra }); buzz(12);
  toast(`${title} · Sādhu`, 4500, { label: 'Undo', fn: () => removeDeed(d, id) });
  return id;
};
// Usual deeds float to the top: the most used in the last 90 days, then gentle defaults.
export function pinnedDeeds() {
  const from = addD(today(), -90), c = {};
  for (const [d, r] of Object.entries(S.days)) if (d >= from) for (const x of r.deeds || []) { if (x.src === 'close') continue; const k = x.base + '|' + x.title; c[k] = (c[k] || 0) + 1; }
  const top = Object.entries(c).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k.split('|'));
  for (const def of [['pattidana', 'Shared merit at worship'], ['anumodana', 'Rejoiced in others\' merit']]) if (!top.some(x => x[0] === def[0] && x[1] === def[1])) top.push(def);
  return top.slice(0, 6);
}
const myPresets = base => (S.settings.myDeeds || []).filter(x => x.base === base);
function rememberPreset(base, title) {
  if (BASE[base][5].some(p => p[0].toLowerCase() === title.toLowerCase()) || myPresets(base).some(p => p.t.toLowerCase() === title.toLowerCase())) return;
  saveSettings({ myDeeds: [...(S.settings.myDeeds || []), { base, t: title }] });
}

// ---------- sīla ----------
const TOPIC = { 'Not killing': 'Harming life', 'Not taking what is not given': 'Taking', 'No sexual misconduct': 'Sexual conduct', 'Celibacy': 'Celibacy', 'Not lying': 'False speech', 'No intoxicants': 'Intoxicants', 'No food after noon': 'Food after noon', 'No entertainment, garlands, scents or adornment': 'Entertainment and adornment', 'No dancing, singing, music or shows': 'Entertainment', 'No garlands, scents, ointments or adornment': 'Adornment', 'No high or luxurious seats and beds': 'High seats', 'Dwelling with a mind of mettā (the Sri Lankan ninth)': 'Mettā', 'Not accepting gold, silver or money': 'Money' };
const FIVE = [['Not killing', 'Pāṇātipātā veramaṇī sikkhāpadaṃ samādiyāmi'], ['Not taking what is not given', 'Adinnādānā veramaṇī sikkhāpadaṃ samādiyāmi'], ['No sexual misconduct', 'Kāmesu micchācārā veramaṇī sikkhāpadaṃ samādiyāmi'], ['Not lying', 'Musāvādā veramaṇī sikkhāpadaṃ samādiyāmi'], ['No intoxicants', 'Surāmerayamajjapamādaṭṭhānā veramaṇī sikkhāpadaṃ samādiyāmi']];
export const preceptsFor = n => n === 5 ? FIVE : silSet(n);
export const topicOf = p => TOPIC[p] || p;
export function silaState(d) { if (!preceptBlock(d) || !takenOf(d)) return 'none'; return mendedOf(d) ? 'mended' : 'kept'; }
export const silaMark = (st, cls = '') => `<svg viewBox="0 0 24 24" class="smark ${cls} st-${st}" aria-hidden="true"><circle cx="12" cy="12" r="9.2" class="r"/>${st === 'kept' ? '<circle cx="12" cy="12" r="9.2" class="f"/>' : st === 'mended' ? '<path d="M12 2.8a9.2 9.2 0 0 0 0 18.4z" class="f"/><path d="M12 2.8v18.4" class="seam"/>' : ''}</svg>`;
const lapseSummary = d => { const c = {}; for (const l of lapsesOf(d)) c[l.p] = (c[l.p] || 0) + 1; return Object.entries(c).map(([p, n]) => n > 1 ? `${p} ×${n}` : p).join(', '); };
export function silaLine(d) {
  const st = silaState(d), n = silSetOf(d), set = { 5: 'Five', 8: 'Eight', 9: 'Nine', 10: 'Ten' }[n] || n;
  if (st === 'kept') return `${set} precepts · kept`;
  if (st === 'mended') return `${set} precepts · mended · ${lapseSummary(d)}`;
  return `${set} precepts`;
}
export function silaPanel(d, { list = false } = {}) {
  const st = silaState(d), n = silSetOf(d), x = day(d), dh = x.dhut || {}, ng = x.night || {}, ls = lapsesOf(d);
  const head = { kept: ['Kept', 'Observed cleanly today.'], mended: ['Mended', `Broken and retaken: ${esc(lapseSummary(d))}.`], none: ['Not yet taken', 'Take the precepts to begin the day\'s sīla.'] }[st];
  const counts = {}; for (const l of ls) counts[l.p] = (counts[l.p] || 0) + 1;
  return `<div class="sila" data-sila="${d}">
    <div class="sila-top">${silaMark(st, 'big')}<div><b>${head[0]}</b><small>${head[1]}</small></div>${st === 'none' ? '<button type="button" class="btn sm" data-sila-take="1">Take the precepts</button>' : ''}</div>
    <p class="ne-lbl">Precepts</p>
    <div class="sgb four" role="group" aria-label="Number of precepts">${[[5, 'Five'], [8, 'Eight'], [9, 'Nine'], [10, 'Ten']].map(([v, l]) => `<button type="button" data-sila-set="${v}" aria-pressed="${v === n}"><span>${l}</span></button>`).join('')}</div>
    ${st !== 'none' ? `<p class="ne-lbl">A lapse? Tap the precept. Retaking it is recorded with it.</p>
    <div class="fchips wrap">${preceptsFor(n).map(p => { const tp = topicOf(p[0]); return `<button type="button" class="fchip ${counts[tp] ? 'lap' : ''}" data-sila-lapse="${esc(tp)}" aria-pressed="false"><span>${esc(tp)}${counts[tp] > 1 ? `<small>×${counts[tp]}</small>` : ''}</span></button>`; }).join('')}</div>
    ${ls.length ? `<div class="lapses">${ls.map((l, i) => `<div class="lapse">${silaMark('mended')}<span><b>${esc(l.p)}</b><small>Retaken at ${fmtTime(l.at)}</small></span><button type="button" class="ib2" data-sila-unlapse="${i}" aria-label="Remove this lapse">${sv('<path d="M7 7l10 10M17 7L7 17"/>')}</button></div>`).join('')}</div>` : ''}` : ''}
    <p class="ne-lbl">Lay dhutangas</p>
    <div class="fchips wrap">${DHUT.map(z => `<button type="button" class="fchip" data-sila-dhut="${z[0]}" aria-pressed="${!!dh[z[0]]}" title="${esc(z[3])}"><span>${esc(z[1])}</span></button>`).join('')}</div>
    ${dh.nes ? `<div class="grid2 night">${[['sat', 'Hours sat'], ['walked', 'Hours walked'], ['stood', 'Hours stood'], ['dozed', 'Dozes']].map(z => `<label class="tf"><input type="number" min="0" step="0.5" inputmode="decimal" data-night="${z[0]}" value="${esc(ng[z[0]] ?? '')}" placeholder=" "><span>${z[1]}</span></label>`).join('')}</div>` : ''}
    ${list ? `<details class="sila-list"><summary>The ${n} precepts</summary><ol class="precepts">${preceptsFor(n).map(p => `<li>${esc(p[0])}<span class="pali">${esc(p[1])}</span></li>`).join('')}</ol></details>` : ''}
  </div>`;
}
export function silaClick(e, d) {
  const t = e.target, b = preceptBlock(d);
  if (t.closest('[data-sila-take]')) { if (b) { setTick(d, b, true); buzz(14); toast('Precepts taken. Sādhu.'); } return true; }
  const st = t.closest('[data-sila-set]'); if (st) { editDay(d, x => { x.sil = +st.dataset.silaSet; }); return true; }
  const lp = t.closest('[data-sila-lapse]'); if (lp) {
    editDay(d, x => { x.sila = { ...(x.sila || {}) }; x.sila.lapses = [...(x.sila.lapses || []), { p: lp.dataset.silaLapse, at: Date.now() }]; });
    if (b) setTick(d, b, true); buzz([10, 40, 10]); toast(`${lp.dataset.silaLapse}: noted, and retaken.`); return true;
  }
  const ul = t.closest('[data-sila-unlapse]'); if (ul) { editDay(d, x => { x.sila = { ...(x.sila || {}) }; x.sila.lapses = (x.sila.lapses || []).filter((_, i) => i !== +ul.dataset.silaUnlapse); }); if (b && takenOf(d)) setTick(d, b, true); return true; }
  const dh = t.closest('[data-sila-dhut]'); if (dh) { editDay(d, x => { x.dhut = { ...(x.dhut || {}) }; x.dhut[dh.dataset.silaDhut] = !x.dhut[dh.dataset.silaDhut]; }); return true; }
  return !!t.closest('.sila');
}

// ---------- counting and the private rubric ----------
export function basesOf(d) {
  const c = {}; const add = (k, n = 1) => { if (k) c[k] = (c[k] || 0) + n; };
  for (const b of blocksFor(d)) if (isDone(d, b)) add(baseOfBlock(b));
  const v = visitOf(d); if (v.ruwan) add('apacayana'); add('apacayana', (v.temples || []).length);
  const dh = day(d).dhut || {}; add('sila', Object.values(dh).filter(Boolean).length);
  for (const n of notesOn(d)) if ((n.tag === 'sermon' || n.tag === 'discussion') && !n.block) add('dhammasavana');
  for (const x of deedsOf(d)) add(x.base);
  return c;
}
export function special(d) {
  const v = visitOf(d), u = upo(d), st = silaState(d);
  return { ruwan: !!v.ruwan, temple: (v.temples || []).length > 0, upoKept: !!u && st !== 'none' && silSetOf(d) >= 8, dana: deedsOf(d).some(x => x.base === 'dana'), mended: st === 'mended', notes: notesOn(d).length > 0 };
}
export function radiance(d) {
  const bl = blocksFor(d).filter(b => baseOfBlock(b)), done = bl.filter(b => isDone(d, b)).length;
  const c = basesOf(d), distinct = Object.keys(c).length, sp = special(d), deeds = deedsOf(d).length;
  const r = 0.42 * (bl.length ? done / bl.length : 0) + 0.33 * Math.min(1, distinct / 6) + 0.10 * Math.min(1, deeds / 3) + (sp.ruwan ? 0.07 : 0) + (sp.temple ? 0.03 : 0) + (sp.upoKept ? 0.05 : 0);
  return Math.max(0.18, Math.min(1, r));
}
export const hasMerit = d => { const x = day(d); return Object.values(x.ticks || {}).some(v => v === true) || deedsOf(d).length > 0 || visitOf(d).ruwan || (visitOf(d).temples || []).length > 0; };
export function weekCounts(ws) {
  const c = {}, td = today(); let days = 0;
  for (let i = 0; i < 7; i++) { const d = addD(ws, i); if (d > td) break; days++; for (const [k, n] of Object.entries(basesOf(d))) c[k] = (c[k] || 0) + n; }
  return { c, days };
}
const intensity = (c, k) => Math.min(1, (c[k] || 0) / TARGET[k]);

// ---------- the gentle nudge ----------
// At most two a day (before and after 2 pm), only for a base that is well behind its usual pace this week,
// worded as an invitation. Dismissing or acting on it quiets that half of the day.
const NUDGE = {
  dana: ['A small gift today: food, flowers or a little time.', 'Add'],
  sila: ['One small restraint today: a word held back, a creature spared.', 'Add'],
  bhavana: ['A short sit today. Ten quiet minutes is enough.', 'Add'],
  apacayana: ['A moment of reverence: a bow, a flower, a lamp at the shrine.', 'Add'],
  veyyavacca: ['Some help with one\'s own hands today, unasked.', 'Add'],
  pattidana: ['Share the day\'s merit with all beings before sleep.', 'Add'],
  anumodana: ['Rejoice in someone else\'s good deed today. Sādhu.', 'Add'],
  dhammasavana: ['A sutta or a sermon today, even a short one.', 'Read'],
  dhammadesana: ['A line of Dhamma shared with someone, at the right moment.', 'Add'],
  ditthujukamma: ['A few minutes with kamma and its fruit: what is done is inherited.', 'Add'],
};
const NKEY = 'tp-nudge';
const nudgeSlot = (d, z) => d + '|' + (z.min < 840 ? 0 : 1);
const quieted = () => { try { return JSON.parse(localStorage.getItem(NKEY) || '[]'); } catch (_) { return []; } };
export function quietNudge(d, z) { try { const q = quieted().filter(x => x >= addD(d, -2)); q.push(nudgeSlot(d, z)); localStorage.setItem(NKEY, JSON.stringify(q)); } catch (_) {} }
export function nudgeFor(d, z) {
  if (d !== today() || z.min < 300) return null; // not before 5 am
  if (quieted().includes(nudgeSlot(d, z))) return null;
  const ws = weekStart(d), { c, days } = weekCounts(ws), pace = days / 7;
  const lag = ORDER.map(k => { const want = TARGET[k] * pace, have = c[k] || 0; return { k, gap: (want - have) / TARGET[k], have, want }; })
    .filter(x => x.have < x.want * 0.5 && x.have < TARGET[x.k]).sort((a, b) => b.gap - a.gap);
  if (!lag.length) return null;
  const pick = lag[((dowOf(d) * 2) + (z.min < 840 ? 0 : 1)) % Math.min(2, lag.length)];
  const [line, act] = NUDGE[pick.k], b = BASE[pick.k];
  return { base: pick.k, label: `${b[2]} · ${b[1]}`, line, act };
}

// ---------- colour ----------
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const petal = t => t < 0.55 ? mix('#f2e4be', '#e3b456', t / 0.55) : mix('#e3b456', '#d4801f', (t - 0.55) / 0.45);

// ---------- lotus drawing ----------
// One petal, pointing up from the origin, length 1; a broader petal for the balance lotus.
export const LOTUS_DEFS = `<defs>
  <path id="lp" d="M0 0C.27-.24.31-.7 0-1C-.31-.7-.27-.24 0 0Z" vector-effect="non-scaling-stroke"/>
  <path id="lpb" d="M0 0C.27-.2.33-.7 0-1C-.33-.7-.27-.2 0 0Z" vector-effect="non-scaling-stroke"/>
  <path id="lpv" d="M0-.14C.02-.4.02-.65 0-.88" vector-effect="non-scaling-stroke"/>
  <radialGradient id="lhalo"><stop offset="0" stop-color="#f6d27c" stop-opacity=".55"/><stop offset=".55" stop-color="#e8b65a" stop-opacity=".22"/><stop offset="1" stop-color="#e8b65a" stop-opacity="0"/></radialGradient>
</defs>`;
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n, i)).join('');
// A day's lotus, centred on the origin at unit size. `fine` adds the inner details for larger drawings.
// Three lotuses of the canon (MN 26): golden for an ordinary day of practice, white (puṇḍarīka) for Ruwanwelisaya,
// blue (uppala) for another temple. Fullness shows in size and glow, so the colour can say where the day was spent.
function palette(t, sp) {
  if (sp.ruwan) return { kind: 'white', col: mix('#f4ecdc', '#fffdf8', 0.35 + 0.65 * t), inner: mix('#f6e3ad', '#e9b84e', t), fleck: sp.temple };
  if (sp.temple) return { kind: 'blue', col: mix('#b4cbee', '#4a78c6', t), inner: mix('#e2ecfa', '#a7c2ec', t) };
  const col = petal(t); return { kind: 'gold', col, inner: mix(col, '#fff8e8', 0.45) };
}
export function lotusDay(d, { fine = true } = {}) {
  const t = radiance(d), sp = special(d), P = palette(t, sp);
  const n = fine ? 8 : 6, col = P.col, inner = P.inner;
  return `${sp.ruwan ? `<circle r="1.65" fill="url(#lhalo)" opacity="${(0.55 + 0.45 * t).toFixed(2)}"/>` : ''}
    <g class="lpo ${P.kind}">${ring(n, (a, i) => `<use href="#lp" transform="rotate(${a})" fill="${P.fleck && i === 0 ? '#6f97d6' : col}"/>`)}</g>
    ${fine ? `<g class="lpi">${ring(8, a => `<use href="#lp" transform="rotate(${a + 22.5}) scale(.64)" fill="${inner}"/>`)}</g>` : ''}
    ${sp.upoKept ? `<g class="pearl">${ring(n, a => `<circle cx="0" cy="-.93" r="${fine ? .055 : .08}" transform="rotate(${a})"/>`)}</g>` : ''}
    ${sp.mended ? '<path class="seam" d="M-.06 -.28L.05 -.44L-.04 -.6L.04 -.78" transform="rotate(-45)"/>' : ''}
    <circle r="${fine ? .2 : .24}" class="pod"/>
    ${fine ? ring(6, a => `<circle cx="0" cy="-.1" r=".025" class="seed" transform="rotate(${a})"/>`) : ''}
    ${sp.dana ? '<path class="jewel" d="M0 -.11L.075 0L0 .11L-.075 0Z"/>' : sp.notes ? `<circle r="${fine ? .05 : .08}" class="nd"/>` : ''}`;
}
export const lotusSvg = (d, cls = '') => `<svg viewBox="-1.75 -1.75 3.5 3.5" class="lotus ${cls}" aria-hidden="true">${LOTUS_DEFS}${lotusDay(d)}</svg>`;
// The week's balance lotus: ten petals, one per base, the triad at the top. Pale petals are simply waiting.
export function balanceSvg(ws, cls = '') {
  const { c } = weekCounts(ws), rot = k => (ORDER.indexOf(k) - 1) * 36; // virtue at the top, giving to its left, meditation to its right
  const petals = ORDER.map(k => { const t = intensity(c, k), col = t ? petal(0.15 + t * 0.85) : '#f3ead6'; return `<use href="#lpb" transform="rotate(${rot(k)})" fill="${col}" class="bp${t ? '' : ' quiet'}" data-bp="${k}"><title>${BASE[k][1]}</title></use>`; }).join('');
  const inner = ORDER.map(k => { const t = intensity(c, k); return `<use href="#lp" transform="rotate(${rot(k) + 18}) scale(.56)" fill="${mix(t ? petal(0.15 + t * 0.85) : '#f3ead6', '#fffaf0', .5)}" class="bpi"/>`; }).join('');
  const veins = ORDER.map(k => `<use href="#lpv" transform="rotate(${rot(k)})" class="bv"/>`).join('');
  const seeds = `${ring(7, a => `<circle cx="0" cy="-.095" r=".022" class="seed" transform="rotate(${a})"/>`)}<circle r=".022" class="seed"/>`;
  if (!/float/.test(cls)) return `<svg viewBox="-1.25 -1.25 2.5 2.5" class="balance ${cls}" role="img" aria-label="This week's ten bases of merit">${LOTUS_DEFS}${petals}${veins}${inner}<circle r=".19" class="pod"/>${seeds}</svg>`;
  // On Today the lotus is drawn in full: a ring of sepals behind, a sheen down each petal, three veins,
  // a crown of stamens round the seed pod, and its reflection on the water beneath.
  const sepals = ring(10, a => `<use href="#lpb" transform="rotate(${a + 18}) scale(1.1 1.04)" class="sep"/>`);
  const sheen = ORDER.map(k => `<use href="#lpb" transform="rotate(${rot(k)})" fill="url(#lsheen)" class="sh"/>`).join('');
  const side = ORDER.map(k => `<use href="#lpv2" transform="rotate(${rot(k)})" class="bv s"/><use href="#lpv2" transform="rotate(${rot(k)}) scale(-1 1)" class="bv s"/>`).join('');
  const innerSheen = ORDER.map(k => `<use href="#lp" transform="rotate(${rot(k) + 18}) scale(.56)" fill="url(#lsheen)" class="sh"/>`).join('');
  const stamens = ring(24, a => `<g transform="rotate(${a})"><line y1="-.17" y2="-.29" class="stm"/><circle cy="-.3" r=".018" class="anth"/></g>`);
  return `<svg viewBox="-1.25 -1.25 2.5 2.5" class="balance rich ${cls}" role="img" aria-label="This week's ten bases of merit">${LOTUS_DEFS}<defs><linearGradient id="lsheen" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff8e6" stop-opacity=".18"/><stop offset="1" stop-color="#fffdf4" stop-opacity=".55"/></linearGradient><path id="lpv2" d="M.02-.18C.1-.36.13-.55.1-.76" vector-effect="non-scaling-stroke"/></defs><circle r="1.18" fill="url(#lhalo)" class="halo"/>${sepals}${petals}${sheen}${veins}${side}${inner}${innerSheen}${stamens}<circle r=".19" class="pod"/><circle r=".15" class="podring"/>${seeds}</svg>`;
}

// ---------- worship: sharing and rejoicing chips ----------
export const WCHIPS = [['patti', 'pattidana', 'Shared merit at worship', 'Shared merit'], ['anu', 'anumodana', 'Rejoiced at worship', 'Rejoiced']];
export function worshipChips(d, b) {
  const ds = deedsOf(d);
  return `<div class="wchips">${WCHIPS.map(([k, base, title, label]) => { const on = ds.some(x => x.src === `w:${b.k}:${k}`); return `<button type="button" class="wchip${on ? ' on' : ''}" data-wchip="${b.k}:${k}" aria-pressed="${on}">${BASE[base][4]}<span>${label}</span></button>`; }).join('')}</div>`;
}
export function wchipClick(d, key) {
  const [bk, k] = key.split(':'), def = WCHIPS.find(x => x[0] === k); if (!def) return;
  const src = `w:${bk}:${k}`, ex = deedsOf(d).find(x => x.src === src);
  if (ex) removeDeed(d, ex.id); else { addDeed(d, { base: def[1], title: def[2], src }); buzz(10); }
}

// ---------- the good deed sheet ----------
const DS = { d: null, view: 'home', base: null, draft: null, edit: null };
const CUR = ['LKR', 'GBP', 'USD', 'EUR', 'CHF', 'SGD', 'AED'];
const SAPP = ['Given with faith', 'Given respectfully', 'Given at the right time', 'Given with a generous heart', 'Given without harming anyone'];
export function openDeeds(d, { base = null, edit = null } = {}) {
  Object.assign(DS, { d, view: edit ? 'detail' : base ? 'base' : 'home', base, edit, draft: null });
  if (edit) { const x = deedsOf(d).find(z => z.id === edit); if (!x) return; DS.base = x.base; DS.draft = JSON.parse(JSON.stringify(x)); }
  sheet('A good deed', '<div id="dsh" class="dsh"></div>', { cls: 'deedsheet' });
  $('#dsh').addEventListener('click', deedClick);
  drawDeeds();
}
function drawDeeds(anim) {
  const el = $('#dsh'); if (!el) return; const d = DS.d;
  let h = '';
  if (DS.view === 'home') {
    const ws = weekStart(d), { c } = weekCounts(ws), ds = deedsOf(d);
    h = `${d !== today() ? `<p class="dsh-for">For ${esc(nice(d))}</p>` : ''}
      <p class="ne-lbl">Usual</p>
      <div class="pins">${pinnedDeeds().map(([b, t]) => `<button type="button" class="pin" data-pin="${esc(b)}|${esc(t)}">${BASE[b] ? BASE[b][4] : ''}<span>${esc(t)}</span></button>`).join('')}</div>
      <p class="ne-lbl">The ten bases of merit</p>
      <div class="bases">${BASES.map(([k, name]) => `<button type="button" class="base${c[k] ? '' : ' quiet'}" data-base="${k}">${BASE[k][4]}<b>${name}</b><small>${c[k] ? `${c[k]} this week` : 'Quiet this week'}</small></button>`).join('')}</div>
      ${ds.length ? `<p class="ne-lbl">${d === today() ? 'Today' : 'This day'}</p><div class="dlist">${ds.map(deedRow).join('')}</div>` : ''}`;
  } else if (DS.view === 'base') {
    const B = BASE[DS.base];
    h = `<button type="button" class="dback" data-dback="home">${sv('<path d="M15 5l-7 7 7 7"/>')}<span>All ten</span></button>
      <div class="bhead">${B[4]}<div><h3>${B[1]}</h3><span class="pali">${B[2]}</span></div></div><p class="bdesc">${esc(B[3])}</p>
      <div class="presets">${[...B[5].map(p => [p[0], p[1]]), ...myPresets(DS.base).map(p => [p.t, 'Your own'])].map(([t, note]) => `<div class="preset"><button type="button" class="pr-main" data-preset="${esc(t)}"><b>${esc(t)}</b>${note ? `<small>${esc(note)}</small>` : ''}</button><button type="button" class="pr-add" data-quick="${esc(t)}" aria-label="Add ${esc(t)} now">${sv('<path d="M12 5v14M5 12h14"/>')}</button></div>`).join('')}
        <div class="preset custom"><label class="tf"><input type="text" id="ds-custom" placeholder=" " autocomplete="off"><span>Something else…</span></label><button type="button" class="pr-add on" data-custom="1" aria-label="Add">${sv('<path d="M12 5v14M5 12h14"/>')}</button></div></div>`;
  } else {
    const x = DS.draft, B = BASE[x.base], cet = x.cet || [], deep = x.deep || {};
    h = `<button type="button" class="dback" data-dback="${DS.edit ? 'close' : 'base'}">${sv('<path d="M15 5l-7 7 7 7"/>')}<span>${DS.edit ? 'Close' : B[1]}</span></button>
      ${DS.edit ? `<div class="bhead small">${B[4]}<div><span class="pali">${B[1]}</span></div></div>` : ''}
      <input class="ne-title dtitle" type="text" id="ds-title" value="${esc(x.title || '')}" placeholder="What was done" aria-label="What was done" autocomplete="off">
      ${B[6].length ? `<p class="ne-lbl">To whom</p><div class="fchips wrap" id="ds-to">${B[6].map(w => `<button type="button" class="fchip" data-to="${esc(w)}" aria-pressed="${x.to === w}"><span>${esc(w)}</span></button>`).join('')}</div>` : ''}
      <div class="grid2 dmeta"><label class="tf"><input type="text" id="ds-where" value="${esc(x.where || '')}" placeholder=" " autocomplete="off"><span>Where</span></label><label class="tf"><input type="text" id="ds-who" value="${esc(B[6].includes(x.to) ? '' : (x.to || ''))}" placeholder=" " autocomplete="off"><span>${B[6].length ? 'Someone else' : 'With or for'}</span></label></div>
      <p class="ne-lbl">The intention</p>
      <div class="cet">${[['Glad before', 'Before'], [x.base === 'dana' ? 'Glad while giving' : 'Glad while doing', 'While'], ['Glad after', 'After']].map(([l, s], i) => `<button type="button" class="cetb" data-cet="${i}" aria-pressed="${!!cet[i]}">${sv('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>')}<span>${l}</span></button>`).join('')}</div>
      ${x.base === 'dana' ? `<details class="deep"${x.amt || Object.keys(deep).length ? ' open' : ''}><summary>Go deeper</summary>
        <div class="grid2"><label class="tf"><input type="number" min="0" step="any" inputmode="decimal" id="ds-amt" value="${esc(x.amt ?? '')}" placeholder=" "><span>Amount (private)</span></label><label class="tf sel"><select id="ds-cur">${CUR.map(k => `<option ${k === (x.cur || S.settings.cur || 'LKR') ? 'selected' : ''}>${k}</option>`).join('')}</select><span>Currency</span></label></div>
        <p class="ne-lbl">Kind of gift</p><div class="sgb plain" role="group">${[['material', 'Material'], ['dhamma', 'Dhamma'], ['abhaya', 'Fearlessness']].map(([k, l]) => `<button type="button" data-kind="${k}" aria-pressed="${deep.kind === k}"><span>${l}</span></button>`).join('')}</div>
        <p class="ne-lbl">The good person's gift (AN 5.148)</p><div class="fchips wrap">${SAPP.map((l, i) => `<button type="button" class="fchip" data-sapp="${i}" aria-pressed="${!!(deep.sapp || [])[i]}"><span>${l}</span></button>`).join('')}</div>
        <p class="mini">Amounts stay in your own records and never appear on the Wall or in totals.</p></details>` : ''}
      <label class="tf area"><textarea id="ds-note" rows="3" placeholder=" ">${esc(x.note || '')}</textarea><span>A note</span></label>
      <div class="dfoot">${DS.edit ? `<button type="button" class="tbtn danger" data-dremove="1">${sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}Remove</button>` : '<span></span>'}<button type="button" class="btn" data-dsave="1">${DS.edit ? 'Save' : 'Add to the day'}</button></div>`;
  }
  el.innerHTML = `<div class="dv${anim ? ' in-' + anim : ''}">${h}</div>`;
}
const deedRow = x => { const B = BASE[x.base] || BASE.dana; return `<button type="button" class="deed" data-deed="${esc(x.id)}">${B[4]}<span><b>${esc(x.title)}</b><small>${esc([B[1], x.to, x.where].filter(Boolean).join(' · '))}</small></span><i>${fmtTime(x.ts)}</i></button>`; };
function readDraft() {
  const x = DS.draft; if (!x) return;
  x.title = ($('#ds-title')?.value || '').trim() || x.title;
  const who = ($('#ds-who')?.value || '').trim(); if (who) x.to = who;
  x.where = ($('#ds-where')?.value || '').trim(); x.note = ($('#ds-note')?.value || '').trim();
  if ($('#ds-amt')) { const a = $('#ds-amt').value; x.amt = a === '' ? undefined : +a; x.cur = $('#ds-cur').value; }
}
function deedClick(e) {
  const t = e.target, d = DS.d;
  const pin = t.closest('[data-pin]'); if (pin) { const [b, ti] = pin.dataset.pin.split('|'); quickLog(d, b, ti); drawDeeds(); return; }
  const bs = t.closest('[data-base]'); if (bs) { DS.view = 'base'; DS.base = bs.dataset.base; drawDeeds('r'); return; }
  const bk = t.closest('[data-dback]'); if (bk) { const to = bk.dataset.dback; if (to === 'close') { closeSheet(); return; } DS.view = to; DS.draft = null; drawDeeds('l'); return; }
  const q = t.closest('[data-quick]'); if (q) { quickLog(d, DS.base, q.dataset.quick); q.classList.add('done'); setTimeout(() => q.classList.remove('done'), 900); return; }
  const pr = t.closest('[data-preset]'); if (pr) { DS.draft = { base: DS.base, title: pr.dataset.preset, cet: [] }; DS.view = 'detail'; drawDeeds('r'); return; }
  if (t.closest('[data-custom]')) { const v = ($('#ds-custom').value || '').trim(); if (!v) { $('#ds-custom').focus(); return; } rememberPreset(DS.base, v); quickLog(d, DS.base, v); drawDeeds(); return; }
  const dd = t.closest('[data-deed]'); if (dd) { const x = deedsOf(d).find(z => z.id === dd.dataset.deed); if (!x) return; DS.edit = x.id; DS.base = x.base; DS.draft = JSON.parse(JSON.stringify(x)); DS.view = 'detail'; drawDeeds('r'); return; }
  const to = t.closest('[data-to]'); if (to) { readDraft(); DS.draft.to = DS.draft.to === to.dataset.to ? '' : to.dataset.to; const w = $('#ds-who'); if (w) w.value = ''; $$('#ds-to .fchip').forEach(b => b.setAttribute('aria-pressed', b.dataset.to === DS.draft.to)); return; }
  const ce = t.closest('[data-cet]'); if (ce) { const c = DS.draft.cet = [...(DS.draft.cet || [])]; c[+ce.dataset.cet] = !c[+ce.dataset.cet]; ce.setAttribute('aria-pressed', !!c[+ce.dataset.cet]); buzz(8); return; }
  const kd = t.closest('[data-kind]'); if (kd) { const dp = DS.draft.deep = { ...(DS.draft.deep || {}) }; dp.kind = dp.kind === kd.dataset.kind ? undefined : kd.dataset.kind; $$('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === dp.kind)); return; }
  const sp = t.closest('[data-sapp]'); if (sp) { const dp = DS.draft.deep = { ...(DS.draft.deep || {}) }; const a = dp.sapp = [...(dp.sapp || [])]; a[+sp.dataset.sapp] = !a[+sp.dataset.sapp]; sp.setAttribute('aria-pressed', !!a[+sp.dataset.sapp]); return; }
  if (t.closest('[data-dremove]')) { const id = DS.edit, keep = deedsOf(d).find(z => z.id === id); removeDeed(d, id); closeSheet(); if (keep) toast('Deed removed', 4500, { label: 'Undo', fn: () => editDay(d, r => { r.deeds = [...(r.deeds || []), keep]; }) }); return; }
  if (t.closest('[data-dsave]')) {
    readDraft(); const x = DS.draft; if (!x.title) { $('#ds-title').focus(); return; }
    if (x.cur) saveSettings({ cur: x.cur });
    const clean = Object.fromEntries(Object.entries(x).filter(([k, v]) => v !== undefined && v !== '' && k !== 'id' && k !== 'ts'));
    if (DS.edit) { updateDeed(d, DS.edit, clean); closeSheet(); toast('Saved'); }
    else { if (!BASE[x.base][5].some(p => p[0] === x.title)) rememberPreset(x.base, x.title); addDeed(d, clean); buzz(12); toast(`${x.title} · Sādhu`); DS.view = 'home'; DS.draft = null; drawDeeds('l'); }
  }
}

// ---------- the close of the day ----------
export function openClose(d) {
  const c = basesOf(d), sp = special(d), x = day(d);
  const touched = ORDER.filter(k => c[k]);
  const b = sheet('Close the day', `<div class="closeday">
    <div class="cd-lotus">${lotusSvg(d, 'cd')}</div>
    <p class="cd-sum">${touched.length ? `Today touched ${touched.length} of the ten bases of merit.` : 'A quiet day. Sharing merit is itself a good deed.'}</p>
    <div class="cd-bases">${touched.map(k => `<span>${BASE[k][4]}${BASE[k][1]}</span>`).join('')}</div>
    ${(() => { const k = skillOfDay(d); if (!k) return ''; const done = deedsOf(d).some(x => x.src === 'carry:' + k.id); return `<div class="cd-carry"><small>Today's skill</small><b>${esc(k.t)}</b>${done ? '<span>Carried. Sādhu.</span>' : `<button type="button" class="btn sm" id="cd-carry">I carried it</button>`}</div>`; })()}
    <div class="verse"><p class="pali">Idaṃ me ñātīnaṃ hotu, sukhitā hontu ñātayo.</p><p>May this merit go to my relatives; may my relatives be happy.</p>
    <p class="pali">Ākāsaṭṭhā ca bhummaṭṭhā, devā nāgā mahiddhikā; puññaṃ taṃ anumoditvā, ciraṃ rakkhantu sāsanaṃ.</p><p>May the devas and nāgas of great power, in the sky and on the earth, rejoice in this merit and long protect the Teaching.</p></div>
    ${x.closed ? `<p class="cd-done">${silaMark('kept')}Merit shared at ${fmtTime(x.closed)}. Sādhu.</p>` : '<button type="button" class="btn big" id="cd-go">Share today\'s merit</button>'}
  </div>`, { cls: 'closesheet' });
  b.querySelector('#cd-carry')?.addEventListener('click', e => { const k = skillOfDay(d); addDeed(d, { base: k.base, title: k.t, src: 'carry:' + k.id }); buzz(12); e.target.outerHTML = '<span>Carried. Sādhu.</span>'; });
  b.querySelector('#cd-go')?.addEventListener('click', () => {
    addDeed(d, { base: 'pattidana', title: 'Shared the day\'s merit', src: 'close' }); editDay(d, r => { r.closed = Date.now(); });
    buzz([20, 60, 20, 60, 40]); closeSheet(); toast('Sādhu, sādhu, sādhu.');
  });
}

// ---------- the week: balance lotus and the look-back ----------
export function weekSummary(ws) {
  const td = today(), days = [...Array(7)].map((_, i) => addD(ws, i)).filter(d => d <= td);
  const active = days.filter(hasMerit), { c } = weekCounts(ws);
  const deeds = days.reduce((a, d) => a + deedsOf(d).length, 0), ruwan = days.filter(d => visitOf(d).ruwan).length;
  const kept = days.filter(d => silaState(d) === 'kept').length, mended = days.filter(d => silaState(d) === 'mended');
  const lapses = {}; for (const d of mended) for (const l of lapsesOf(d)) lapses[l.p] = (lapses[l.p] || 0) + 1;
  let full = null, fr = 0; for (const d of active) { const r = radiance(d); if (r > fr) { fr = r; full = d; } }
  const lines = days.flatMap(d => notesOn(d)).filter(n => ['reflection', 'kasina', 'free', 'checkin'].includes(n.tag)).map(n => { const div = document.createElement('div'); div.innerHTML = (n.html || '').replace(/<\/(div|p)>/g, '$& '); const s = div.textContent.replace(/\s+/g, ' ').trim(); return s ? { t: n.title, s: s.split(/(?<=[.!?])\s/)[0].slice(0, 160), id: n.id } : null; }).filter(Boolean).slice(0, 3);
  return { days, active, c, deeds, ruwan, kept, mended: mended.length, lapses, full, lines };
}
export function weekSummaryHtml(ws) {
  const w = weekSummary(ws), touched = ORDER.filter(k => w.c[k]);
  const p = [`${w.active.length} ${w.active.length === 1 ? 'day' : 'days'} of practice, ${w.deeds} good ${w.deeds === 1 ? 'deed' : 'deeds'}${w.ruwan ? `, ${w.ruwan} Ruwanwelisaya ${w.ruwan === 1 ? 'visit' : 'visits'}` : ''}.`];
  if (touched.length) p.push(`Bases of merit practised: ${touched.map(k => `${BASE[k][1]} (${w.c[k]})`).join(', ')}.`);
  const quiet = ORDER.filter(k => !w.c[k]); if (quiet.length && quiet.length < 10) p.push(`Quiet this week: ${quiet.map(k => BASE[k][1]).join(', ')}.`);
  p.push(`Sīla: ${w.kept} ${w.kept === 1 ? 'day' : 'days'} kept${w.mended ? `, ${w.mended} mended (${Object.entries(w.lapses).map(([k, n]) => n > 1 ? `${k} ×${n}` : k).join(', ')})` : ''}.`);
  if (w.full) p.push(`The fullest day: ${nice(w.full)}.`);
  return p.map(x => `<div>${esc(x)}</div>`).join('') + '<div><br></div><div>What went well, and what to carry into next week:</div>';
}
let WK = null;
export function openWeek(ws) {
  WK = { ws, sel: null };
  sheet('This week', '<div id="wks" class="wks"></div>', { cls: 'weeksheet' });
  $('#wks').addEventListener('click', weekClick); drawWeek();
}
function drawWeek() {
  const el = $('#wks'); if (!el) return; const ws = WK.ws, w = weekSummary(ws), we = addD(ws, 6), cur = weekStart(today());
  const pale = ORDER.map(k => [k, intensity(w.c, k)]).sort((a, b) => a[1] - b[1]);
  const line = pale.every(([, t]) => t >= 0.5) ? 'Every petal is opening this week.' : (ws === cur && w.days.length < 3) ? 'A fresh week: ten petals to open.' : w.c[pale[0][0]] ? `${BASE[pale[0][0]][1]} is the palest petal this week.` : `${BASE[pale[0][0]][1]} has been quiet this week.`;
  const sel = WK.sel;
  el.innerHTML = `<div class="wk-nav"><button type="button" class="ib" data-wk="-1" aria-label="Previous week">‹</button><b>${esc(nice(ws).replace(/^\w+ /, ''))} – ${esc(nice(we).replace(/^\w+ /, ''))}</b><button type="button" class="ib" data-wk="1" aria-label="Next week" ${ws >= cur ? 'disabled' : ''}>›</button></div>
    <div class="wk-lotus">${balanceSvg(ws, 'big')}</div>
    <p class="wk-line">${sel ? `<b>${BASE[sel][1]}</b> · ${w.c[sel] || 0} this week. <button type="button" class="linkbtn" data-wadd="${sel}">Add one</button>` : esc(line)}</p>
    <div class="wk-bases">${ORDER.map(k => `<button type="button" class="wkb${w.c[k] ? '' : ' quiet'}${sel === k ? ' sel' : ''}" data-wadd="${k}">${BASE[k][4]}<span>${BASE[k][1]}</span><i>${w.c[k] || ''}</i></button>`).join('')}</div>
    <div class="wk-facts"><div><b>${w.active.length}</b><span>${w.active.length === 1 ? 'day' : 'days'} of practice</span></div><div><b>${w.deeds}</b><span>good ${w.deeds === 1 ? 'deed' : 'deeds'}</span></div><div><b>${w.kept}${w.mended ? `<small> + ${w.mended}</small>` : ''}</b><span>sīla kept${w.mended ? ' + mended' : ''}</span></div><div><b>${w.ruwan}</b><span>Ruwanweli&shy;saya</span></div></div>
    ${w.full ? `<p class="mini wk-full">The fullest day was ${esc(nice(w.full))}.</p>` : ''}
    ${w.lines.length ? `<p class="ne-lbl">From the pin potha</p>${w.lines.map(l => `<blockquote class="wk-q" data-note="${esc(l.id)}">${esc(l.s)}<small>${esc(l.t || '')}</small></blockquote>`).join('')}` : ''}
    <div class="row-actions"><button type="button" class="btn" data-wwrite="1">Write the look-back</button></div>`;
}
function weekClick(e) {
  const t = e.target;
  const nv = t.closest('[data-wk]'); if (nv) { WK.ws = addD(WK.ws, 7 * +nv.dataset.wk); WK.sel = null; drawWeek(); return; }
  const bp = t.closest('[data-bp]'); if (bp) { WK.sel = WK.sel === bp.dataset.bp ? null : bp.dataset.bp; drawWeek(); return; }
  const wa = t.closest('[data-wadd]'); if (wa) { if (WK.sel === wa.dataset.wadd || t.closest('.linkbtn')) { closeSheet(); openDeeds(today(), { base: wa.dataset.wadd }); } else { WK.sel = wa.dataset.wadd; drawWeek(); } return; }
  const nq = t.closest('[data-note]'); if (nq) { const n = allNotes().find(x => x.id === nq.dataset.note); if (n && hooks.openNote) hooks.openNote(n); return; }
  if (t.closest('[data-wwrite]')) { const ws = WK.ws, end = addD(ws, 6) < today() ? addD(ws, 6) : today(); hooks.openNote?.(newNote(end, 'lookback', { title: `The week of ${nice(ws)}`, html: weekSummaryHtml(ws) })); }
}

// ---------- on this day ----------
export function onThisDay(d) {
  for (const [ago, label] of [[365, 'A year ago today'], [182, 'Six months ago today'], [30, 'A month ago today'], [7, 'A week ago today']]) {
    const x = addD(d, -ago), ns = notesOn(x).filter(n => n.title || n.html);
    if (ns.length) return { label, date: x, note: ns[ns.length - 1] };
    const ds = deedsOf(x).filter(z => z.src !== 'close'); if (ds.length) return { label, date: x, deed: ds[0] };
  }
  return null;
}
