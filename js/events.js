// Upcoming events: a dāna, a pinkama, a temple trip, a sil day. Planned ahead, counted down on a card, prepared for
// with a checklist, shown on the day above the Daily round, and recorded as a good deed when done.
import { $, esc, uid, addD, nice, zNow, calendar, getTZ } from './core.js';
import { S, saveSettings, connect } from './store.js';
import { sheet, closeSheet, toast, buzz, confirmBox } from './ui.js';
import { addDeed, removeDeed, deedsOf, BASE } from './merit.js';

export const EVTYPES = [
  ['dana', 'Dāna', 'dana', 'An almsgiving, at home or at a temple'],
  ['pinkama', 'Pinkama', 'dana', 'A merit-making ceremony'],
  ['temple', 'Temple trip', 'apacayana', 'A visit or a pilgrimage'],
  ['sil', 'Sil', 'sila', 'A day of eight or ten precepts'],
  ['bana', 'Bana', 'dhammasavana', 'A sermon or a Dhamma talk'],
  ['other', 'Something else', null, 'Anything worth planning for'],
];
const TYPE = Object.fromEntries(EVTYPES.map(t => [t[0], t]));
// What usually needs doing, offered as a starting checklist the person can trim or add to.
const PREP = {
  dana: ['Invite the monks', 'Plan the meal', 'Order flowers and lamps', 'Arrange the seating and the shrine', 'Invite family and friends'],
  pinkama: ['Confirm with the temple', 'Order flowers and lamps', 'Arrange offerings', 'Invite family and friends'],
  temple: ['Plan the route', 'Pack white clothes', 'Flowers and oil for offering', 'Tell family the plan'],
  sil: ['Clear the day', 'White clothes ready', 'Arrange a ride to the temple', 'Settle any payments the evening before'],
  bana: ['Confirm the time', 'Invite family'],
  other: [],
};
const today = () => zNow().date;
export const events = () => (S.settings.events || []).slice().sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
const saveAll = list => saveSettings({ events: list });
const put = ev => saveAll([...(S.settings.events || []).filter(x => x.id !== ev.id), ev]);
export const eventsOn = d => events().filter(e => e.date === d);
export const upcoming = (from = today(), days = 60) => events().filter(e => e.date >= from && e.date <= addD(from, days) && !e.done);
const daysTo = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
const when = e => { const n = daysTo(e.date); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? nice(e.date) : `In ${n} days`; };
const ready = e => { const p = e.prep || []; return p.length ? `${p.filter(x => x.on).length} of ${p.length} ready` : ''; };

// ---------- the card ----------
export function eventCard() {
  const u = upcoming(today(), 90), e = u[0];
  if (!e) return `<article class="w w-evt empty" data-evnew="1" role="button" tabindex="0"><small>Upcoming</small><div class="w-big"><span class="ev-ic">${evIcon()}</span><div><b>Plan an event</b><span>A dāna, a pinkama, a temple trip or a sil day, counted down here.</span></div></div></article>`;
  const p = e.prep || [], r = p.length ? p.filter(x => x.on).length / p.length : 0;
  return `<article class="w w-evt" data-ev="${esc(e.id)}" role="button" tabindex="0"><small>Upcoming${u.length > 1 ? ` · ${u.length} planned` : ''}</small>
    <div class="ev-c"><span class="ev-n">${daysTo(e.date) > 1 ? `<b>${daysTo(e.date)}</b><i>days</i>` : `<b class="w">${when(e)}</b>`}</span><div><b>${esc(e.t)}</b><span>${esc(TYPE[e.type]?.[1] || '')} · ${nice(e.date)}${e.time ? ' · ' + e.time : ''}</span>${e.place ? `<span>${esc(e.place)}</span>` : ''}</div></div>
    ${p.length ? `<div class="ev-prog"><i style="--r:${r.toFixed(2)}"></i></div><div class="w-foot"><span>${ready(e)}</span><span class="link">Open ↗</span></div>` : `<div class="w-foot"><span class="link">Open ↗</span></div>`}</article>`;
}
const evIcon = () => '<svg viewBox="0 0 24 24" class="ico" stroke-width="1.6"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M12 13.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/></svg>';
// ---------- on the day, above the Daily round ----------
export function eventStrip(d) {
  const L = eventsOn(d); if (!L.length) return '';
  return `<div class="ev-strip">${L.map(e => { const base = TYPE[e.type]?.[2]; const done = !!e.done; return `<div class="ev-row${done ? ' done' : ''}" data-ev="${esc(e.id)}" role="button" tabindex="0"><span class="ev-ic">${base ? BASE[base][4] : evIcon()}</span><div><b>${esc(e.t)}</b><span>${esc(TYPE[e.type]?.[1] || '')}${e.time ? ' · ' + e.time : ''}${e.place ? ' · ' + esc(e.place) : ''}${ready(e) ? ' · ' + ready(e) : ''}</span></div><button type="button" class="btn sm${done ? '' : ' ghost'}" data-evdone="${esc(e.id)}" aria-pressed="${done}">${done ? '✓ Done' : 'Done'}</button></div>`; }).join('')}</div>`;
}
export function toggleDone(id) {
  const e = (S.settings.events || []).find(x => x.id === id); if (!e) return;
  const base = TYPE[e.type]?.[2], src = 'event:' + e.id;
  if (e.done) { put({ ...e, done: 0 }); const ex = deedsOf(e.date).find(x => x.src === src); if (ex) removeDeed(e.date, ex.id); return false; }
  put({ ...e, done: Date.now() }); if (base) addDeed(e.date, { base, title: e.t, src, ...(e.place ? { where: e.place } : {}) });
  buzz([20, 60, 40]); toast(`${e.t} · Sādhu`); return true;
}
// ---------- plan or edit ----------
export function openEvent(id, { date, onChange } = {}) {
  const ex = id ? (S.settings.events || []).find(x => x.id === id) : null;
  let e = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid('e'), type: 'dana', t: '', date: date && date >= today() ? date : addD(today(), 7), time: '', place: '', who: '', prep: PREP.dana.map(t => ({ id: uid('p'), t })) };
  const changed = () => onChange && onChange();
  const draw = () => {
    root.innerHTML = `<div class="chips ev-types">${EVTYPES.map(([k, n]) => `<button type="button" class="chip${e.type === k ? ' on' : ''}" data-et="${k}">${n}</button>`).join('')}</div>
      <label class="f">Title<input type="text" id="ev-t" maxlength="60" value="${esc(e.t)}" placeholder="${esc(TYPE[e.type][3])}"></label>
      <div class="grid2"><label class="f">Date<input type="date" id="ev-d" value="${e.date}"></label><label class="f">Time<input type="time" id="ev-tm" value="${e.time || ''}"></label></div>
      <label class="f">Where<input type="text" id="ev-p" maxlength="80" value="${esc(e.place || '')}" placeholder="e.g. at home, Ruwanwelisaya, Nā Uyana"></label>
      <label class="f">Who's coming<input type="text" id="ev-w" maxlength="120" value="${esc(e.who || '')}" placeholder="e.g. family, ten monks"></label>
      <h4 class="ev-h">To prepare</h4>
      <div class="steps ev-prep">${(e.prep || []).map(x => `<div class="step ev-pi${x.on ? ' on' : ''}"><button type="button" class="ev-ck" data-pon="${x.id}" aria-pressed="${!!x.on}"><i>${x.on ? '✓' : ''}</i></button><span>${esc(x.t)}</span><button type="button" class="sx" data-pdel="${x.id}" aria-label="Remove ${esc(x.t)}">×</button></div>`).join('') || '<p class="mini">Nothing listed yet.</p>'}
        <form class="sadd" id="ev-add"><input type="text" maxlength="80" placeholder="Add something to prepare" enterkeyhint="done"><button class="btn sm" type="submit">Add</button></form></div>
      <div class="row-actions ev-acts"><button type="button" class="btn" id="ev-save">${ex ? 'Save' : 'Plan it'}</button>${ex ? `<button type="button" class="btn ghost" id="ev-cal">${e.cal ? 'Update in Google Calendar' : 'Add to Google Calendar'}</button><button type="button" class="btn ghost danger" id="ev-del">Remove</button>` : ''}</div>
      <p class="mini">${ex ? 'Adding it to Google Calendar puts it in your own calendar with reminders the day before and two hours before, so your phone reminds you even when this app is closed.' : 'Once planned, it counts down on the Upcoming card and appears above the Daily round on the day. Marking it done records it in your Book of Merit.'}</p>`;
    const add = root.querySelector('#ev-add'); add.onsubmit = ev => { ev.preventDefault(); read(); const t = add.querySelector('input').value.trim(); if (!t) return; e.prep = [...(e.prep || []), { id: uid('p'), t }]; if (ex) put(e); draw(); root.querySelector('#ev-add input').focus(); };
  };
  const read = () => { const v = id => root.querySelector(id)?.value ?? ''; e.t = v('#ev-t').trim(); e.date = v('#ev-d') || e.date; e.time = v('#ev-tm'); e.place = v('#ev-p').trim(); e.who = v('#ev-w').trim(); };
  const root = sheet(ex ? ex.t : 'Plan an event', '<div class="ev-root"></div>').firstElementChild;
  root.onclick = async ev => {
    const t = ev.target;
    const ty = t.closest('[data-et]'); if (ty) { read(); const old = e.type; e.type = ty.dataset.et; const untouched = (e.prep || []).every(x => !x.on) && JSON.stringify((e.prep || []).map(x => x.t)) === JSON.stringify(PREP[old]); if (untouched) e.prep = PREP[e.type].map(x => ({ id: uid('p'), t: x })); draw(); return; }
    const po = t.closest('[data-pon]'); if (po) { read(); e.prep = e.prep.map(x => x.id === po.dataset.pon ? { ...x, on: !x.on } : x); if (ex) { put(e); changed(); } buzz(8); draw(); return; }
    const pd = t.closest('[data-pdel]'); if (pd) { read(); e.prep = e.prep.filter(x => x.id !== pd.dataset.pdel); if (ex) put(e); draw(); return; }
    if (t.closest('#ev-save')) { read(); if (!e.t) e.t = TYPE[e.type][1]; put(e); closeSheet(); toast(ex ? 'Saved' : `Planned · ${when(e).toLowerCase()}`); changed(); return; }
    if (t.closest('#ev-del')) { if (await confirmBox('Remove this event?', 'It will be removed from the app. Anything already in Google Calendar stays there.', 'Remove')) { saveAll((S.settings.events || []).filter(x => x.id !== e.id)); closeSheet(); changed(); } return; }
    if (t.closest('#ev-cal')) { read(); put(e); await toCalendar(e); changed(); return; }
  };
  draw();
}
async function toCalendar(e) {
  try {
    await connect(true);
    const tz = getTZ(), prep = (e.prep || []).map(x => `${x.on ? '✓' : '☐'} ${x.t}`).join('\n');
    const end = e.time ? (() => { const [h, m] = e.time.split(':').map(Number), mm = h * 60 + m + 120; return mm >= 1440 ? null : `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`; })() : null;
    const body = {
      summary: `🪷 ${e.t}`, location: e.place || undefined,
      description: [TYPE[e.type]?.[1], e.who ? `With ${e.who}` : '', prep ? `To prepare:\n${prep}` : '', 'Planned in The Path.'].filter(Boolean).join('\n\n'),
      start: e.time ? { dateTime: `${e.date}T${e.time}:00`, timeZone: tz } : { date: e.date },
      end: e.time ? { dateTime: `${e.date}T${end || '23:59'}:00`, timeZone: tz } : { date: addD(e.date, 1) },
      reminders: { useDefault: false, overrides: e.time ? [{ method: 'popup', minutes: 1440 }, { method: 'popup', minutes: 120 }] : [{ method: 'popup', minutes: 900 }] },
    };
    const r = e.cal ? await calendar.patch('primary', e.cal, body) : await calendar.insert('primary', body);
    if (r && r.id) { put({ ...e, cal: r.id }); toast(e.cal ? 'Updated in Google Calendar' : 'Added to Google Calendar, with reminders'); closeSheet(); }
    else toast('Google Calendar didn\'t accept it. Try again in a moment.');
  } catch (_) { toast('Connect Google in Settings first, then try again.'); }
}
