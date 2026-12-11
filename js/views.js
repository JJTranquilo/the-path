// Today, Calendar, Pin Potha, Rubric and Settings views.
import { $, $$, esc, pad2, zNow, addD, nice, short, mins, DOW, MON, weekStart, dowOf, fmtStamp, fmtTime, deviceTZ, getTZ, uid } from './core.js';
import { S, blocksFor, blockByKey, day, editDay, isDone, setTick, notesOn, allNotes, saveNote, deleteNote, newNote, addPhoto, photoURL, saveSettings, saveCards, schedule, upo, MOON, connect, disconnect, pull, flush, loadCal, resyncDays, importSchedule, countOf, totalCount, clientId, calId, visitOf, toggleRuwan, setTemples, ruwanStreak, visitCount, daysSince, recentTemples, prosOf, notesForBlock, updateBlock, stepOn, toggleStep } from './store.js';
import { GCOL, GNAME, WSTEPS, FAMILIES, familyOf, displayName, silSet, DHUT, RUBRIC, DEFAULT_SCHEDULE, guidance, isWorship, stepList, hasSteps, stdSteps, descSplit } from './data.js';
import { libraryIndex } from './library.js';
import { sheet, closeSheet, toast, confirmBox, buzz, viewer } from './ui.js';
import { openTimer, openCounter, openCompass, timerRunning, openReader, descText, readRounds } from './tools.js';
import { openGuide, hasGuide } from './guide.js';
import { eventCard, eventStrip, openEvent, toggleDone, upcoming, eventsOn, EVTYPES } from './events.js';
import { carried, skillOfDay, areaName, skillById, openAddSkill, openSkill, isCarried, toggleCarry } from './skills.js';
import { CONFIG } from '../config.js';
import { hooks, BASE, BASES, openDeeds, deedsOf, addDeed, removeDeed, worshipChips, wchipClick, silaPanel, silaClick, silaState, silaLine, silaMark, lotusDay, lotusSvg, LOTUS_DEFS, balanceSvg, openWeek, openClose, onThisDay, weekSummaryHtml, basesOf, special, radiance, hasMerit, petal, nudgeFor, quietNudge } from './merit.js';

export const V = { date: zNow().date, open: null, sedit: null, dFilt: null, cMode: 'week', cRef: zNow().date, cFam: null, pDate: zNow().date, pMode: 'wall', q: '', pTag: '', wTag: '' };
const today = () => zNow().date;
// Long lists fold to a summary. The choice is remembered on this device; folded is the default.
const FOLD = (() => { try { return JSON.parse(localStorage.getItem('tp-fold') || '{}'); } catch { return {}; } })();
const folded = k => FOLD[k] !== false;
function setFold(k, v) { FOLD[k] = v; try { localStorage.setItem('tp-fold', JSON.stringify(FOLD)); } catch { } }
const CHEV = '<svg viewBox="0 0 24 24" class="chev" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>';
const DAY_FOLD = 6, DEED_FOLD = 4;
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ======================= TODAY =======================
export const ICON = {
  crown: '<svg viewBox="0 0 24 24" class="ico crown"><path d="M3.5 8.5l4.2 3.6L12 5.5l4.3 6.6 4.2-3.6-1.7 9.5H5.2z"/><rect x="5" y="19" width="14" height="1.8" rx=".9"/></svg>',
  wheel: '<svg viewBox="0 0 24 24" class="ico wheel"><circle cx="12" cy="12" r="8.2" fill="none" stroke-width="1.8"/><circle cx="12" cy="12" r="2.2"/>' + [0, 45, 90, 135].map(a => `<line x1="12" y1="12" x2="${12 + 8 * Math.sin(a * Math.PI / 180)}" y2="${12 - 8 * Math.cos(a * Math.PI / 180)}" stroke-width="1.5" transform="rotate(0)"/><line x1="12" y1="12" x2="${12 - 8 * Math.sin(a * Math.PI / 180)}" y2="${12 + 8 * Math.cos(a * Math.PI / 180)}" stroke-width="1.5"/>`).join('') + '</svg>',
  note: '<svg viewBox="0 0 24 24" class="ico"><path d="M5 4h10l4 4v12H5z" fill="none" stroke-width="1.6"/><path d="M8 12h8M8 16h5" stroke-width="1.6"/></svg>',
  cam: '<svg viewBox="0 0 24 24" class="ico"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" fill="none" stroke-width="1.6"/><circle cx="12" cy="13.5" r="3.4" fill="none" stroke-width="1.6"/></svg>',
};
const SKY = [[0, 'night', 50, 72], [180, 'predawn', 50, 64], [270, 'dawn-mist', 50, 40], [390, 'morning', 46, 44], [660, 'day', 50, 52], [960, 'golden', 56, 70], [1065, 'sunset', 46, 46], [1125, 'dusk', 56, 74], [1200, 'night', 50, 72]];
const skyFor = m => { let x = SKY[0]; for (const s of SKY) if (m >= s[0]) x = s; return x; };
const greet = m => m < 240 ? 'Peaceful night' : m < 720 ? 'Good morning' : m < 1020 ? 'Good afternoon' : m < 1260 ? 'Good evening' : 'Peaceful night';
let skyNow = null;
export function renderToday() {
  const s = V.date, isToday = s === today(), u = upo(s), tom = upo(addD(s, 1)), z = zNow();
  const sky = skyFor(z.min);
  if (skyNow !== sky[1]) { skyNow = sky[1]; const h = $('.hero'); h.style.setProperty('--img', `url(${new URL('img/sky/' + sky[1] + '.jpg', location.href).href})`); h.style.setProperty('--fx', sky[2] + '%'); h.style.setProperty('--fy', sky[3] + '%'); }
  $('#t-greet').textContent = isToday ? greet(z.min) : (s < today() ? 'Looking back' : 'Looking ahead');
  $('#t-date').textContent = nice(s);
  $('#t-back').hidden = isToday;
  $('#t-sub').textContent = deviceTZ() !== getTZ() ? `Times in ${getTZ().split('/').pop().replace('_', ' ')}` : '';
  const vis = visitOf(s);
  $('#t-badge').innerHTML = (u ? `<span class="badge">${MOON[u.kind] || '◌'} ${esc(u.label)}</span>` : '') + (vis.ruwan ? `<span class="badge gold">${ICON.crown} Ruwanwelisaya</span>` : '') + ((vis.temples || []).length ? `<span class="badge blue">${ICON.wheel} ${esc(vis.temples.join(', '))}</span>` : '');
  // Now card
  const bl = blocksFor(s);
  let cur = isToday ? bl.find(b => b.a && !isDone(s, b) && mins(b.t) + b.m >= z.min) || null : bl.find(b => b.a && !isDone(s, b));
  const lbl = !cur ? '' : isToday && mins(cur.t) <= z.min ? 'Now' : 'Next';
  const until = cur && isToday && mins(cur.t) > z.min ? (() => { const d = mins(cur.t) - z.min; return d >= 60 ? `in ${Math.floor(d / 60)} h ${d % 60} min` : `in ${d} min`; })() : '';
  // With every anchored practice kept, the card makes way for a gentle nudge, or for nothing at all.
  const ng = !cur && nudgeFor(s, z), nowEl = $('#t-now');
  nowEl.className = 'now' + (ng ? ' nudge' : '');
  nowEl.hidden = !cur && !ng;
  nowEl.innerHTML = cur ? `<div class="nc-l"><small>${lbl}${until ? ' · ' + until : ''}</small><b>${esc(cur.name)}</b></div><div class="nc-r"><span class="t">${cur.t}</span><button class="btn sm" data-open="${cur.k}">Open</button></div>`
    : ng ? `<span class="ng-ic" aria-hidden="true">${BASE[ng.base][4]}</span><div class="nc-l"><small>${esc(ng.label)}</small><b>${esc(ng.line)}</b></div><div class="nc-r"><button class="btn sm" data-nudge="${ng.base}">${ng.act}</button><button class="ng-x" data-nudgex="1" aria-label="Not now">${PI.x}</button></div>` : '';
  // banners
  let bn = '';
  if (S.sync.state === 'auth' && clientId()) bn += `<div class="banner"><span>${S.settings.consented ? 'Google sign-in needs a moment. Everything is saved on this device.' : 'Connect Google to keep your practice in your own Drive and Calendar.'}</span><button class="btn sm" data-act="connect">${S.settings.consented ? 'Resume' : 'Connect'}</button></div>`;
  else if (!clientId()) bn += `<div class="banner soft"><span>Practising on this device only. Connect Google in Settings to sync with Calendar and Drive.</span><button class="btn sm ghost" data-act="settings">Settings</button></div>`;
  if (S.calState === 'err') bn += `<div class="banner err"><span>${esc(S.calMsg)}</span><button class="btn sm" data-act="calretry">Retry</button></div>`;
  if (tom && isToday) bn += `<div class="banner gold"><span>${MOON[tom.kind] || '◌'} Uposatha tomorrow. If keeping ten precepts, settle any payments this evening.</span></div>`;
  if (timerRunning()) bn += `<div class="banner"><span>A sit is in progress.</span><button class="btn sm" data-act="timer">Return</button></div>`;
  $('#t-banners').innerHTML = bn;
  renderWidgets(s);
  $('#t-upo').innerHTML = u ? `<section class="card upo"><div class="card-h"><h3>Uposatha precepts</h3><span class="mini">${esc(u.label)}</span></div>${silaPanel(s, { list: true })}</section>` : '';
  $('#t-evt').innerHTML = eventStrip(s);
  renderDayPotha(s);
  renderMerit(s, isToday, z);
  $('#t-lotus').innerHTML = balanceSvg(weekStart(s), 'float');
  const done = bl.filter(b => isDone(s, b)).length;
  const canFold = bl.length > DAY_FOLD, fold = canFold && folded('day');
  const dh = $('#t-dayh'); dh.classList.toggle('foldh', canFold); dh.toggleAttribute('data-fold', canFold);
  if (canFold) { dh.setAttribute('role', 'button'); dh.tabIndex = 0; dh.setAttribute('aria-expanded', String(!fold)); } else { dh.removeAttribute('role'); dh.removeAttribute('tabindex'); dh.removeAttribute('aria-expanded'); }
  $('#t-count').innerHTML = `${done} of ${bl.length}${canFold ? CHEV : ''}`;
  $('#t-prog').style.setProperty('--p', bl.length ? done / bl.length : 0);
  $('#t-visits').innerHTML = visitRow(s);
  const pick = fold ? foldPick(s, bl, isToday, z) : null;
  $('#t-mala').innerHTML = fold ? malaHtml(s, bl, isToday, z, pick) : '';
  $('#t-list').innerHTML = bl.filter(b => !pick || pick.has(b.k)).map(b => rowHtml(s, b, isToday, z)).join('');
  $('#t-dayfoot').innerHTML = canFold ? `<button type="button" class="foldbtn${fold ? '' : ' up'}" data-fold="day" aria-expanded="${!fold}"><span>${fold ? `Show the whole day <small>${bl.length - (pick ? pick.size : 0)} more</small>` : 'Fold the day'}</span>${CHEV}</button>` : '';
  const sa = $('#t-list .sadd'); if (sa) { sa.onsubmit = e => { e.preventDefault(); addStep(sa.dataset.sadd, sa.querySelector('input').value); }; }
  linkRefs($('#t-list')); linkRefs($('#w-dos'));
}
// Folded, the day shows what matters next: the practice under way and the two or three after it.
// Anything that slipped by earlier is still there in the beads, one tap away.
function foldPick(s, bl, isToday, z) {
  const open = bl.filter(b => !isDone(s, b));
  const ahead = isToday ? open.filter(b => mins(b.t) + b.m > z.min) : open;
  let pick = ahead.slice(0, 3);
  if (pick.length < 3) pick = [...open.filter(b => !pick.includes(b)).slice(-(3 - pick.length)), ...pick];
  const set = new Set(pick.map(b => b.k)); if (V.open && bl.some(b => b.k === V.open)) set.add(V.open);
  return set;
}
// One bead per practice, in its Calendar colour, grouped into morning, afternoon and evening.
function malaHtml(s, bl, isToday, z, pick) {
  let seg = -1, kept = 0, slipped = 0, ahead = 0;
  const beads = bl.map(b => {
    const dn = isDone(s, b), st = mins(b.t), nowB = isToday && z.min >= st && z.min < st + b.m;
    const past = s < today() || (isToday && st + b.m <= z.min);
    const cls = dn ? 'kept' : nowB ? 'now' : past ? 'slip' : 'ahead';
    if (dn) kept++; else if (past) slipped++; else ahead++;
    const g = st < 720 ? 0 : st < 1020 ? 1 : 2, gap = seg !== -1 && g !== seg ? '<i class="gap"></i>' : ''; seg = g;
    return `${gap}<button type="button" class="bead ${cls}${pick.has(b.k) ? ' shown' : ''}" data-bead="${b.k}" style="--c:${GCOL[b.c] || '#888'}" aria-label="${esc(b.name)}, ${b.t}: ${dn ? 'kept' : past ? 'still open' : 'ahead'}"></button>`;
  }).join('');
  const parts = [kept ? `<b>${kept}</b> kept` : '', slipped ? `<b>${slipped}</b> still open` : '', ahead ? `<b>${ahead}</b> ahead` : ''].filter(Boolean);
  return `<div class="mala">${beads}</div><p class="mala-cap">${parts.join('<span class="dot"></span>')}</p>${pick.size ? '' : '<p class="mala-all">Every practice kept. Sādhu.</p>'}`;
}
function addStep(k, raw) {
  const t = String(raw || '').trim().slice(0, 80); if (!t) return;
  const b = blockByKey(k); const L = stepList(b);
  updateBlock(k, { sl: [...L, { id: uid('c'), t }] }); renderToday();
  setTimeout(() => $('#t-list .sadd input')?.focus(), 30);
}
function visitRow(s) {
  const v = visitOf(s), st = ruwanStreak(s);
  return `<button class="vchip gold ${v.ruwan ? 'on' : ''}" data-visit="ruwan" aria-pressed="${!!v.ruwan}">${ICON.crown}<span>Ruwanwelisaya${st > 1 && v.ruwan ? ` <small>${st} days in a row</small>` : ''}</span></button>
    ${(v.temples || []).map(t => `<button class="vchip blue on" data-untemple="${esc(t)}">${ICON.wheel}<span>${esc(t)}</span><i aria-label="Remove">×</i></button>`).join('')}
    <button class="vchip blue" data-visit="other">${ICON.wheel}<span>${(v.temples || []).length ? 'Another' : 'Temple visit'}</span></button>`;
}
function rowHtml(s, b, isToday, z) {
  const dn = isDone(s, b), isNow = isToday && z.min >= mins(b.t) && z.min < mins(b.t) + b.m;
  const st = (day(s).steps || {})[b.k] || []; const wor = isWorship(b); const pr = prosOf(s, b.k);
  let sub = b.m + ' min';
  const dsp = descSplit(descText(b.d)); // check boxes typed in Calendar become steps, never duplicated text
  const long = dsp.text.length > 220 || /sovereign/i.test(b.title || ''), cnt = countOf(s, b.k), tot = (b.tool === 'counter' || long || b.goal) ? totalCount(b) : 0;
  const L = hasSteps(b) ? stepList(b) : [], sd = L.filter(z => stepOn(s, b.k, z.id)).length;
  if (L.length) sub += ` · ${sd}/${L.length} steps`;
  else if (b.tool === 'counter') sub += ` · ${cnt ? `${cnt}/` : ''}${b.n || 21} rounds`;
  else if (long && readRounds(b) > 1) sub += ` · ${cnt ? `${Math.min(cnt, 99)}/` : ''}${readRounds(b)} readings`;
  else if (b.tool === 'timer') sub += ' · timer';
  if (tot && (b.goal || b.start || tot >= 1)) sub += ` · ${tot.toLocaleString('en-GB')}${b.goal ? ` of ${(+b.goal).toLocaleString('en-GB')}` : ' in all'}`;
  if (wor) sub += ` · ${pr}/7 prostrations`;
  const pre = familyOf(b) === 'precepts', mended = pre && silaState(s) === 'mended';
  if (pre) sub = (upo(s) ? 'Uposatha · ' : '') + silaLine(s);
  const linked = notesForBlock(s, b.k);
  const gd = dsp.text || guidance(b); // the practice's own text from Calendar first, the built-in guidance only when it has none
  let more = long ? `<p class="preview">${esc(gd.slice(0, 200)).replace(/\n/g, ' ')}…</p>` : `<p>${esc(gd).replace(/\n/g, "<br>")}</p>`;
  if (pre) more += upo(s) ? '<p class="mini">Recorded in the uposatha card above.</p>' : silaPanel(s);
  if (hasSteps(b)) more += stepsHtml(s, b, L);
  const tl = [];
  if (long) tl.push(`<button class="btn sm" data-read="${b.k}">Read</button>`);
  if (hasGuide(familyOf(b))) tl.push(`<button class="btn sm guidebtn" data-guide="${b.k}">Guided steps</button>`);
  if (b.tool === 'timer') tl.push(`<button class="btn sm" data-timer="${b.k}">Begin</button>`);
  if (b.tool === 'counter') tl.push(`<button class="btn sm" data-counter="${b.k}">Count</button>`);
  if (wor) tl.push(`<button class="btn sm" data-compass="${b.k}">Face Ruwanwelisaya</button>`);
  if (b.ci) tl.push(`<button class="btn sm ghost" data-ci="${b.k}">Write</button>`);
  if (b.ci && !long && gd.length > 120) tl.push(`<button class="btn sm ghost" data-read="${b.k}">Read</button>`);
  if (familyOf(b) === 'kasina') tl.push(`<button class="btn sm ghost" data-kas="${b.k}">Kasina log</button>`);
  if (familyOf(b) === 'dhamma') tl.push(`<button class="btn sm ghost" data-sermon="${b.k}">Take notes</button>`);
  if (tl.length) more += `<div class="tools-row">${tl.join('')}</div>`;
  if (linked.length) more += `<div class="linked">${linked.map(n => `<button class="lnote" data-note="${esc(n.id)}">${ICON.note}<span>${esc(n.title || 'Note')}</span></button>`).join('')}</div>`;
  return `<div class="row ${dn ? 'done' : ''} ${mended ? 'mended' : ''} ${b.a ? 'anch' : ''} ${isNow ? 'isnow' : ''} ${V.open === b.k ? 'open' : ''}" data-k="${b.k}">
    <div class="tm">${b.t}</div><div class="stripe" style="--c:${GCOL[b.c] || '#888'}"></div>
    <div class="body" data-tog="${b.k}"><div class="nm">${esc(b.name)}${linked.length ? `<span class="hasnote">${ICON.note}</span>` : ''}</div><div class="sub">${esc(sub)}</div>${wor && dn ? worshipChips(s, b) : ''}<div class="more">${more}</div></div>
    <div class="ck"><button class="tick" data-tick="${b.k}" aria-label="Mark ${esc(b.name)} done">${CHECK}</button></div></div>`;
}
// The checklist inside a practice. Edit turns it into a list to trim or add to; changes apply to every day.
function stepsHtml(s, b, L) {
  if (V.sedit === b.k) {
    const custom = Array.isArray(b.sl), std = !!b.steps;
    return `<div class="steps editing">${L.map(z => `<div class="step ed"><span>${esc(z.t)}</span><button type="button" class="sx" data-sdel="${b.k}|${esc(z.id)}" aria-label="Remove ${esc(z.t)}">${PI.x}</button></div>`).join('') || '<p class="mini">No steps yet. Add the first below.</p>'}
      <form class="sadd" data-sadd="${b.k}"><input type="text" maxlength="80" placeholder="Add a step" enterkeyhint="done" aria-label="New step"><button class="btn sm" type="submit">Add</button></form>
      <div class="sed-foot"><span class="mini">Changes apply to every day.</span><span>${custom && std ? `<button type="button" class="linkbtn" data-sreset="${b.k}">Restore the seven</button>` : ''}<button type="button" class="btn sm" data-sdone="${b.k}">Done</button></span></div></div>`;
  }
  return `<div class="steps">${L.map(z => { const on = stepOn(s, b.k, z.id); return `<button class="step ${on ? 'on' : ''}" data-step="${b.k}|${esc(z.id)}"><i>${on ? '✓' : ''}</i><span>${esc(z.t)}</span></button>`; }).join('')}<button type="button" class="linkbtn sedit" data-sedit="${b.k}">${L.length ? 'Edit steps' : 'Add steps'}</button></div>`;
}
function renderDayPotha(s) {
  const ns = notesOn(s); const photos = ns.flatMap(n => (n.photos || []).map((p, i) => ({ p, n, i })));
  $('#t-potha').innerHTML = `<div class="sec sm"><h2>Book of Merit</h2><span class="acts"><button class="chip" data-daynote="1">${ICON.note} Note</button><button class="chip" data-dayphoto="1">${ICON.cam} Photo</button></span></div>
    ${photos.length ? `<div class="mosaic n${Math.min(photos.length, 4)}">${photos.slice(0, 7).map((x, j) => `<img alt="" data-pid="${esc(x.p.id)}" data-ph="${esc(x.n.id)}|${x.i}" class="${j === 0 && photos.length > 2 ? 'big' : ''}">`).join('')}${photos.length > 7 ? `<span class="more-ph">+${photos.length - 7}</span>` : ''}</div>` : ''}
    ${ns.length ? `<div class="dnotes">${ns.map(n => `<button class="dnote" data-note="${esc(n.id)}"><span class="tg">${esc(TAGN[n.tag] || 'Note')} · ${fmtTime(n.ts)}</span><b>${esc(n.title || 'Untitled')}</b>${plain(n.html) ? `<span class="pv">${esc(plain(n.html).slice(0, 120))}</span>` : ''}</button>`).join('')}</div>` : `<p class="mini pad">Nothing written for this day yet.</p>`}`;
  hydrateImgs($('#t-potha'));
}
// ---------- good deeds on Today ----------
function renderMerit(s, isToday, z) {
  const ds = deedsOf(s).slice().sort((a, b) => a.ts - b.ts), closed = day(s).closed;
  const showClose = isToday && (z.min >= 19 * 60 + 30 || blocksFor(s).some(b => /check-in iii|review the course/i.test(b.title) && isDone(s, b)));
  const canFold = ds.length > DEED_FOLD, fold = canFold && folded('deeds');
  const cnt = {}; for (const x of ds) cnt[x.base] = (cnt[x.base] || 0) + 1;
  if (V.dFilt && !cnt[V.dFilt]) V.dFilt = null;
  const filt = fold ? null : V.dFilt;
  const list = filt ? ds.filter(x => x.base === filt) : fold ? ds.slice(-3).reverse() : ds;
  const row = x => { const B = BASE[x.base] || BASE.dana; return `<button type="button" class="deed" data-deed="${esc(x.id)}">${B[4]}<span><b>${esc(x.title)}</b><small>${esc([B[1], x.to].filter(Boolean).join(' · '))}</small></span><i>${fmtTime(x.ts)}</i></button>`; };
  const touched = Object.keys(cnt).length;
  // The ten bases of merit as a small grid: lit where something was done today, quiet where not.
  const seals = ds.length ? `<div class="seals" role="group" aria-label="Today's good deeds by base of merit">${BASES.map(([k, name]) => `<button type="button" class="seal${cnt[k] ? '' : ' quiet'}${filt === k ? ' on' : ''}" data-seal="${k}" aria-pressed="${filt === k}" aria-label="${name}: ${cnt[k] || 'none yet'}">${BASE[k][4]}<b>${cnt[k] || ''}</b><span>${name}</span></button>`).join('')}</div>
    <p class="seal-cap">${filt ? `${BASE[filt][1]}, ${cnt[filt]} today <button type="button" class="linkbtn" data-seal="">Show all</button>` : fold ? `${touched} of 10 bases today. The latest:` : `${touched} of 10 bases today.`}</p>` : '';
  $('#t-merit').innerHTML = `<div class="sec sm${canFold ? ' foldh' : ''}"${canFold ? ` data-fold="deeds" role="button" tabindex="0" aria-expanded="${!fold}"` : ''}><h2>Good deeds</h2><span>${ds.length ? ds.length : ''}${canFold ? CHEV : ''}</span></div>
    ${ds.length ? `${seals}<div class="tdeeds">${list.map(row).join('')}</div>${canFold ? `<button type="button" class="foldbtn${fold ? '' : ' up'}" data-fold="deeds" aria-expanded="${!fold}"><span>${fold ? `Show all ${ds.length} <small>${ds.length - list.length} more</small>` : 'Fold the deeds'}</span>${CHEV}</button>` : ''}` : `<p class="mini pad">Giving, service, sharing merit, rejoicing: each one counts. Tap Good deed to add one.</p>`}
    ${showClose || closed ? `<div class="closecard${closed ? ' done' : ''}" data-closeday="1" role="button" tabindex="0">${closed ? silaMark('kept') : `<svg viewBox="-1.75 -1.75 3.5 3.5" class="lotus mini">${LOTUS_DEFS}${lotusDay(s, { fine: false })}</svg>`}<div><b>${closed ? 'Merit shared' : 'Close the day'}</b><span>${closed ? `At ${fmtTime(closed)}. Sādhu.` : 'Gather today\'s merit and share it.'}</span></div>${closed ? '' : '<i>›</i>'}</div>` : ''}`;
}
// ---------- widgets ----------
const DOS = [
  ['Body', ['Kindness toward every living being', 'Take only what is freely given', 'Guard the senses; eat as nourishment']],
  ['Speech', ['One breath before every reply', 'Only what is true, helpful and timely', 'Gentle words that heal, never divide']],
  ['Mind', ['Notice which way each thought leans (MN 19)', 'Replace, don\'t wrestle, an unwholesome thought', 'I am the heir to what I do next (AN 5.57)']],
];
// The full card: the ten wholesome courses of action (MN 41), door by door, with everyday practice.
const DOS_FULL = [
  ['Body', 'කාය', [
    ['Protect life', 'pāṇātipātā veramaṇī', 'Put down the stick and the knife; live with kindness and compassion for every living being.'],
    ['Take only what is given', 'adinnādānā veramaṇī', 'Nothing taken by stealth, by trickery, or by the small dishonesties of work and trade.'],
    ['Keep faith in relationships', 'kāmesu micchācārā veramaṇī', 'Honour every person\'s bonds of family and marriage, and your own.'],
  ], ['Eat as nourishment, not as entertainment (MN 2)', 'Guard the senses: see, but don\'t grasp at the features (MN 27)', 'Walk, stand, sit and lie down knowing it (MN 10)', 'Keep clear of the six drains on wealth (DN 31)']],
  ['Speech', 'වචී', [
    ['Speak the truth', 'musāvādā veramaṇī', 'Never a deliberate lie, for your own sake, another\'s, or for any gain.'],
    ['Speak to unite', 'pisuṇāya vācāya veramaṇī', 'Don\'t carry tales from here to there; love harmony and say what brings people together.'],
    ['Speak gently', 'pharusāya vācāya veramaṇī', 'Words that are mellow, pleasing to the ear, going to the heart, polite.'],
    ['Speak what matters', 'samphappalāpā veramaṇī', 'At the right time, true, meaningful, in line with the Dhamma; words worth treasuring.'],
  ], ['Before speaking: is it true, is it helpful, is it the right time? (MN 58)', 'Say it with a mind of love, not inner hate (AN 5.198)', 'Praise what deserves praise, at the right time (AN 4.100)']],
  ['Mind', 'මනෝ', [
    ['Free of covetousness', 'anabhijjhā', 'Not coveting the wealth and belongings of others: "Oh, if only their things were mine!"'],
    ['Free of ill will', 'abyāpāda', '"May these beings live free of enmity and trouble, and look after themselves with ease."'],
    ['Right view', 'sammādiṭṭhi', 'There is meaning in giving and offering; good and bad deeds bear fruit; there are those who have realised this world and the next.'],
  ], ['Notice which way each thought leans, and let the unwholesome one go (MN 19)', 'Replace, don\'t wrestle: put a good thought in its place (MN 20)', 'Reflect daily: I am the owner and heir of my deeds (AN 5.57)', 'Recollect your own generosity and virtue, and be glad (AN 6.10)']],
];
export function openDos() {
  const b = sheet('Practice of virtue', `<div class="prose dosfull"><p class="mini">The ten wholesome courses of action, as Lord Buddha taught them to the householders of Sālā (MN 41), with a few everyday practices for each door.</p>
  ${DOS_FULL.map(([h, si, ten, daily]) => `<h3>${h} <span class="si">${si}</span></h3><ul class="ten">${ten.map(([t, p, x]) => `<li><b>${esc(t)}</b> <span class="pali">${esc(p)}</span><span>${esc(x)}</span></li>`).join('')}</ul><ul class="daily">${daily.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
  <p class="row-actions"><a class="btn sm" href="#library/mn41">Read MN 41</a><a class="btn sm ghost" href="#rubric">Open Practice</a></p></div>`);
  linkRefs(b);
  b.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeSheet()));
}
const LIB = { date: '', i: 0, until: 0 };
let libTimer = null;
function renderWidgets(s) {
  const el = $('#t-widgets'); const v = visitOf(s), st = ruwanStreak(s);
  const ym = s.slice(0, 7); const monthR = visitCount(ym + '-01', ym + '-31', x => x.ruwan), monthT = visitCount(ym + '-01', ym + '-31', x => (x.temples || []).length);
  const wb = blocksFor(s).filter(isWorship); const pt = wb.reduce((a, b) => a + prosOf(s, b.k), 0), goal = wb.length * 7;
  let nu = null; for (let i = 0; i <= 30; i++) { const d = addD(s, i); const x = upo(d); if (x) { nu = { d, i, ...x }; break; } }
  const ws = weekStart(s); const bars = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addD(ws, i); return { d, f: d <= today() ? frac(d) : 0, t: d === today() }; });
  const C = 2 * Math.PI * 26;
  const T = {
    lib: () => `<article class="w w-lib" id="w-lib"><small>From the Library</small><div class="lib-pager" id="lib-pager" aria-roledescription="carousel" aria-label="Teachings from the Library"><p class="q">Opening the Library…</p></div><div class="w-foot"><span class="ldots" role="tablist" aria-label="Choose a teaching"></span><a class="link" href="#library">Library →</a></div></article>`,
    otd: () => `${(() => { const o = onThisDay(s); if (!o) return ''; const n = o.note, dd = o.deed; return `<article class="w w-otd"${n ? ` data-note="${esc(n.id)}" role="button" tabindex="0"` : ''}><small>${esc(o.label)}</small><div class="otd">${n ? `<b>${esc(n.title || 'A note')}</b><p>${esc(plain(n.html).slice(0, 180))}</p>` : `<b>${esc(dd.title)}</b><p>${esc((BASE[dd.base] || BASE.dana)[1])}</p>`}</div><div class="w-foot"><span class="mini">${esc(nice(o.date))}</span>${n ? '<span class="link">Open ↗</span>' : ''}</div></article>`; })()}`,
    dos: () => `<article class="w w-dos" data-wopen="dos" role="button" tabindex="0" aria-label="Open the practice of virtue"><small>Practice of virtue · today <i class="open">Open ↗</i></small><div class="dos">${DOS.map(([h, l]) => `<div><b>${h}</b><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></article>`,
    visit: () => `<article class="w w-visit"><small>Pilgrimage</small><div class="w-big">${ICON.crown}<div><b>${st ? `${st} day${st > 1 ? 's' : ''} in a row` : 'Ruwanwelisaya'}</b><span>${monthR} visit${monthR === 1 ? '' : 's'} this month${monthT ? ` · ${monthT} other temple day${monthT === 1 ? '' : 's'}` : ''}</span>${(() => { if (v.ruwan) return ''; const dr = daysSince(s, x => x.ruwan), dt = daysSince(s, x => x.ruwan || (x.temples || []).length); const f = n => n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; return dr != null ? `<span class="since">Last visit ${f(dr)}${dt != null && dt < dr ? ` · a temple ${f(dt)}` : ''}</span>` : dt != null ? `<span class="since">Last temple visit ${f(dt)}</span>` : ''; })()}</div></div><div class="w-foot"><button class="chip ${v.ruwan ? 'on' : ''}" data-visit="ruwan">${v.ruwan ? 'Visited today ✓' : 'I visited today'}</button><button class="chip" data-visit="other">Another temple</button></div></article>`,
    pros: () => `${goal ? `<article class="w w-pros"><small>Vandana</small><div class="w-big"><svg viewBox="0 0 60 60" class="mring"><circle cx="30" cy="30" r="26" class="trk"/><circle cx="30" cy="30" r="26" class="arc" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pt / goal)).toFixed(1)}" transform="rotate(-90 30 30)"/><text x="30" y="35">${pt}</text></svg><div><b>${pt} of ${goal} prostrations</b><span>Seven at each worship, facing Ruwanwelisaya</span></div></div><div class="w-foot"><button class="chip" data-compass="${(wb.find(b => prosOf(s, b.k) < 7) || wb[0]).k}">Face Ruwanwelisaya</button></div></article>` : ''}`,
    upo: () => `${nu ? `<article class="w w-upo"><small>Uposatha</small><div class="w-big"><span class="moonbig">${MOON[nu.kind] || '◌'}</span><div><b>${nu.i === 0 ? 'Today' : nu.i === 1 ? 'Tomorrow' : `In ${nu.i} days`}</b><span>${esc(nu.label)} · ${nice(nu.d)}</span></div></div><div class="w-foot"><a class="link" href="#library/an3.70">The noble uposatha →</a></div></article>` : ''}`,
    week: () => `<article class="w w-week" data-wopen="week" role="button" tabindex="0"><small>This week</small><div class="bars">${bars.map(x => `<button type="button" class="${x.t ? 't' : ''}${x.d === s ? ' sel' : ''}" data-gday="${x.d}" aria-label="Open ${nice(x.d)}"><i style="--f:${x.f}"></i><span>${DOW[dowOf(x.d)].slice(0, 1)}</span>${upo(x.d) ? '<em class="bm"></em>' : visitOf(x.d).ruwan ? '<em class="bc"></em>' : ''}</button>`).join('')}</div><div class="w-foot"><span class="link">Lotus and look-back ↗</span><a class="link" href="#calendar">Calendar →</a></div></article>`,
    virtue: () => carryCard(s) || T.dos(),
    memories: () => memCard(s),
    // Shown by default only once something is planned; added on purpose, it also invites planning.
    event: () => upcoming(today(), 90).length || (S.settings.tiles || []).some(t => t.k === 'event') ? eventCard() : '',
    read: t => `<article class="w w-read"><small>Read next</small><a class="rd" href="#library/${esc(t.id)}"><b>${esc(t.t || '')}</b><span>${esc(t.ref || '')}</span>${t.q ? `<p class="q">${esc(t.q)}</p>` : ''}</a><div class="w-foot"><a class="link" href="#library/${esc(t.id)}">Open ↗</a></div></article>`,
    words: t => `<article class="w w-words"><small>${esc(t.t || 'Your own words')}</small><p class="q">${esc(t.x || '')}</p></article>`,
  };
  el.innerHTML = tiles().map(t => (T[t.k] ? T[t.k](t) : '')).join('') + `<article class="w w-add" data-tiles="1" role="button" tabindex="0" aria-label="Add or arrange cards"><span class="plus">+</span><b>Add or arrange cards</b><small>Skills, memories, a text to read next, or your own words</small></article>`;
  linkRefs(el.querySelector('.w-carry')); hydrateImgs(el.querySelector('.w-mem') || document.createElement('div')); memRun();
  $('#t-wdots').innerHTML = [...el.children].map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('');
  libTicker(s);
}
// ---------- the cards row: chosen, ordered, and added to by the person ----------
const TILE_DEF = [['lib', 'From the Library', 'A teaching each day, four to swipe through'], ['event', 'Upcoming', 'Your next dāna, pinkama or temple trip, counted down'], ['otd', 'On this day', 'What you wrote or did on this date before'], ['virtue', 'Practice of virtue', 'Your skill to carry today, or the ten wholesome ways'], ['memories', 'Memories', 'Photos from your Book of Merit, one after another'], ['visit', 'Pilgrimage', 'Ruwanwelisaya and temple days'], ['pros', 'Vandana', "Today's prostrations at worship"], ['upo', 'Uposatha', 'The next Poya, and how far away'], ['week', 'This week', 'Seven days at a glance; tap one to open it']];
const TILE_NAME = Object.fromEntries(TILE_DEF.map(x => [x[0], x[1]]));
const DEFAULT_TILES = ['lib', 'event', 'otd', 'virtue', 'memories', 'visit', 'pros', 'upo', 'week'].map(k => ({ k }));
const tiles = () => (Array.isArray(S.settings.tiles) && S.settings.tiles.length ? S.settings.tiles : DEFAULT_TILES).map(t => t.k === 'dos' ? { ...t, k: 'virtue' } : t);
const tileLabel = t => t.k === 'read' ? `Read next: ${t.t}` : t.k === 'words' ? (t.t || 'Your own words') : TILE_NAME[t.k] || t.k;
function openTiles() {
  const draw = () => {
    const L = tiles(), have = new Set(L.map(t => t.k));
    root.innerHTML = `<div class="tl-list">${L.map((t, i) => `<div class="tl-row"><span>${esc(tileLabel(t))}</span><span class="tl-b"><button type="button" class="ib sm" data-tup="${i}" aria-label="Move ${esc(tileLabel(t))} earlier" ${i ? '' : 'disabled'}>↑</button><button type="button" class="ib sm" data-tdn="${i}" aria-label="Move ${esc(tileLabel(t))} later" ${i < L.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="ib sm" data-tx="${i}" aria-label="Remove ${esc(tileLabel(t))}">×</button></span></div>`).join('')}</div>
      <h4 class="tl-h">Add a card</h4>
      <div class="tl-add">${TILE_DEF.filter(([k]) => !have.has(k)).map(([k, n, sub]) => `<button type="button" class="tl-p" data-tadd="${k}"><b>${n}</b><small>${sub}</small></button>`).join('')}
        <button type="button" class="tl-p" data-tread="1"><b>Read next</b><small>A text from the Library, kept in front of you</small></button>
        <button type="button" class="tl-p" data-twords="1"><b>Your own words</b><small>A verse, a reminder, a line from a teacher</small></button></div>
      <p class="mini">Swipe the cards row sideways to see them all. Removing a card hides it; nothing is lost.</p>`;
  };
  const save = L => { saveSettings({ tiles: L }); draw(); renderToday(); };
  const root = sheet('Your cards', '<div class="tl-root"></div>').firstElementChild;
  root.onclick = async e => {
    const L = [...tiles()], g = n => +e.target.closest(`[data-${n}]`)?.dataset[n];
    if (e.target.closest('[data-tup]')) { const i = g('tup'); [L[i - 1], L[i]] = [L[i], L[i - 1]]; save(L); }
    else if (e.target.closest('[data-tdn]')) { const i = g('tdn'); [L[i + 1], L[i]] = [L[i], L[i + 1]]; save(L); }
    else if (e.target.closest('[data-tx]')) { L.splice(g('tx'), 1); save(L); }
    else if (e.target.closest('[data-tadd]')) { L.push({ k: e.target.closest('[data-tadd]').dataset.tadd }); save(L); toast('Added at the end of the cards'); }
    else if (e.target.closest('[data-twords]')) {
      root.innerHTML = `<label class="f">Title<input type="text" id="tw-t" maxlength="40" placeholder="e.g. My teacher's words"></label><label class="f">Words<textarea id="tw-x" rows="4" maxlength="400"></textarea></label><div class="row-actions"><button type="button" class="btn" id="tw-s">Add the card</button><button type="button" class="btn ghost" id="tw-c">Back</button></div>`;
      root.querySelector('#tw-c').onclick = draw;
      root.querySelector('#tw-s').onclick = () => { const x = root.querySelector('#tw-x').value.trim(); if (!x) return toast('Write the words first'); save([...tiles(), { k: 'words', id: uid('w'), t: root.querySelector('#tw-t').value.trim(), x }]); };
    }
    else if (e.target.closest('[data-tread]')) {
      const idx = await libraryIndex(); const bm = S.settings.bookmarks || [];
      const f = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const list = q => Object.entries(idx.suttas).filter(([id, x]) => !q || f(x.title + ' ' + x.ref + ' ' + x.known).includes(f(q))).sort(([a], [b]) => (bm.includes(b) - bm.includes(a))).slice(0, 25);
      const rows = q => list(q).map(([id, x]) => `<button type="button" class="litem" data-rpick="${esc(id)}"><span class="ref">${esc(x.ref)}</span><span class="n"><b>${esc(x.title)}</b><small>${esc(x.known)}</small></span></button>`).join('');
      root.innerHTML = `<input type="search" class="search" id="tr-q" placeholder="Find a text: mettā, MN 10, debt…"><div class="slist" id="tr-l">${rows('')}</div><button type="button" class="btn ghost" id="tr-c">Back</button>`;
      root.querySelector('#tr-q').oninput = ev => { root.querySelector('#tr-l').innerHTML = rows(ev.target.value); };
      root.querySelector('#tr-c').onclick = draw;
      root.querySelector('#tr-l').onclick = ev => { const p = ev.target.closest('[data-rpick]'); if (!p) return; ev.stopPropagation(); const x = idx.suttas[p.dataset.rpick]; const q = (x.teaching || [])[0]; save([...tiles(), { k: 'read', id: p.dataset.rpick, t: x.title, ref: x.ref, q: q ? q.replace(/\*\*?/g, '').replace(/\[\[[^\]]+\]\]/g, '').slice(0, 220) : '' }]); };
    }
  };
  draw();
}
// ---------- Practice of virtue: the skill carried today ----------
function carryCard(s) {
  const k = skillOfDay(s); if (!k) return '';
  const n = carried().length, done = deedsOf(s).some(x => x.src === 'carry:' + k.id);
  return `<article class="w w-dos w-carry" data-wopen="dos" role="button" tabindex="0" aria-label="Open the practice of virtue"><small>Practice of virtue · carry today <i class="open">Open ↗</i></small>
    <div class="carry"><span class="ca">${esc(areaName(k.area))}</span><b>${esc(k.t)}</b><p>${esc(k.how)}</p>${k.s ? `<span class="src">${esc(k.s)}</span>` : ''}</div>
    <div class="w-foot"><button type="button" class="btn sm${done ? '' : ' ghost'}" data-carried="${esc(k.id)}" aria-pressed="${done}">${done ? '✓ Carried today' : 'I carried it'}</button><button type="button" class="linkbtn" data-skills="1">${n > 1 ? `${n} skills carried` : 'Add skills'}</button></div></article>`;
}
// ---------- memories: photos from earlier days ----------
let memTimer = 0;
function memPhotos(s) {
  const md = s.slice(5), dd = s.slice(8), hide = new Set(S.settings.memHide || []), out = [];
  for (const n of Object.values(S.notes)) { if (n.del || !n.date || n.date >= s) continue; (n.photos || []).forEach(p => { if (!hide.has(p.id)) out.push({ p, n, w: n.date.slice(5) === md ? 0 : n.date.slice(8) === dd ? 1 : 2 }); }); }
  const seed = parseInt(s.replace(/-/g, ''), 10);
  return out.sort((a, b) => a.w - b.w || ((parseInt(a.p.id.replace(/\D/g, '').slice(-5) || '0', 10) * 7 + seed) % 97) - ((parseInt(b.p.id.replace(/\D/g, '').slice(-5) || '0', 10) * 7 + seed) % 97)).slice(0, 8);
}
function memCard(s) {
  const ph = memPhotos(s);
  if (!ph.length) return `<article class="w w-mem empty"><small>Memories</small><p class="q">Photos you add to the Book of Merit come back here, one after another, on the days that follow.</p><div class="w-foot"><button type="button" class="btn sm ghost" data-dayphoto="1">Add a photo</button></div></article>`;
  return `<article class="w w-mem"><small>Memories</small><div class="mem">${ph.map((x, i) => `<figure class="${i ? '' : 'on'}" data-memday="${x.n.date}"><img alt="" data-pid="${esc(x.p.id)}"><figcaption><b>${esc(nice(x.n.date))}</b><span>${esc(x.n.title || TAGN[x.n.tag] || 'Book of Merit')}</span></figcaption></figure>`).join('')}<button type="button" class="mem-x" data-memhide="1" aria-label="Don't show this photo in memories">×</button></div></article>`;
}
function memRun() {
  clearInterval(memTimer); const m = document.querySelector('.w-mem .mem'); if (!m) return; const f = m.querySelectorAll('figure'); if (f.length < 2) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0; memTimer = setInterval(() => { if (document.visibilityState !== 'visible' || !document.body.contains(m)) return; f[i].classList.remove('on'); i = (i + 1) % f.length; f[i].classList.add('on'); }, 5500);
}
async function libTicker(s) {
  clearInterval(libTimer);
  let idx; try { idx = await libraryIndex(); } catch (_) { return; }
  const ids = Object.keys(idx.suttas).filter(id => idx.suttas[id].teaching?.length);
  const seed = parseInt(s.replace(/-/g, ''), 10); const picks = [0, 1, 2, 3].map(i => ids[(seed * 7 + i * 11) % ids.length]);
  const strip = t => t.replace(/\*\*/g, '').replace(/\*/g, '').replace(/\[\[[^\]]+\]\]/g, '');
  // The card is its own small pager: swipe it sideways without moving the row of cards; it drifts on by itself only when left alone.
  const pager = $('#lib-pager'), dots = $('#w-lib .ldots'); if (!pager) return;
  if (LIB.date !== s) { LIB.date = s; LIB.i = 0; }
  pager.innerHTML = picks.map((id, j) => { const m = idx.suttas[id]; const t = m.teaching[(seed + j) % m.teaching.length]; return `<a class="libq" href="#library/${id}" role="group" aria-roledescription="slide" aria-label="${j + 1} of ${picks.length}"><p class="q">${esc(strip(t))}</p><span class="src">${esc(m.ref)} · ${esc(m.title)}</span></a>`; }).join('');
  dots.innerHTML = picks.map((_, j) => `<button type="button" role="tab" data-libdot="${j}" aria-label="Teaching ${j + 1}" aria-selected="${j === LIB.i}"><i></i></button>`).join('');
  const w = () => pager.clientWidth || 1, mark = j => { LIB.i = j; dots.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', k === j)); };
  const go = (j, smooth = true) => { pager.scrollTo({ left: j * w(), behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }); mark(j); };
  requestAnimationFrame(() => go(LIB.i, false));
  let raf = 0; pager.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => mark(Math.round(pager.scrollLeft / w()))); }, { passive: true });
  const hold = () => { LIB.until = Date.now() + 25000; };
  ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach(ev => pager.addEventListener(ev, hold, { passive: true }));
  dots.onclick = e => { const d = e.target.closest('[data-libdot]'); if (!d) return; hold(); go(+d.dataset.libdot); };
  libTimer = setInterval(() => { if (document.visibilityState !== 'visible' || !document.getElementById('lib-pager') || Date.now() < LIB.until) return; go((LIB.i + 1) % picks.length); }, 9000);
}
function otherTemple(s) {
  const rec = recentTemples();
  const b = sheet('Temple visit', `<div class="visit-hero"></div><label class="f">Temple<input type="text" id="tv-name" placeholder="e.g. Sri Maha Bodhi, Kelaniya, Dalada Maligawa" autocomplete="off"></label>
    ${rec.length ? `<div class="chips">${rec.map(t => `<button class="chip" data-tv="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
    <div class="row-actions"><button class="btn" id="tv-add">Add visit</button></div><p class="mini">Ruwanwelisaya has its own golden crown on Today.</p>`);
  const add = name => { name = (name || '').trim(); if (!name) return; if (/ruwanwel/i.test(name)) { if (!visitOf(s).ruwan) toggleRuwan(s); } else setTemples(s, [...new Set([...(visitOf(s).temples || []), name])]); closeSheet(); toast('Visit recorded. Sādhu.'); };
  b.querySelector('#tv-add').onclick = () => add($('#tv-name').value);
  b.querySelector('#tv-name').onkeydown = e => { if (e.key === 'Enter') add(e.target.value); };
  b.querySelectorAll('[data-tv]').forEach(c => c.onclick = () => add(c.dataset.tv));
}
export function todayClick(e) {
  const t = e.target, s = V.date;
  if (t.closest('a.reflink')) return true;
  if (t.closest('#t-lotus')) { openWeek(weekStart(s)); return true; }
  const wc = t.closest('[data-wchip]'); if (wc) { wchipClick(s, wc.dataset.wchip); return true; }
  if (t.closest('.sila') && silaClick(e, s)) return true;
  const dd = t.closest('[data-deed]'); if (dd) { openDeeds(s, { edit: dd.dataset.deed }); return true; }
  if (t.closest('[data-adddeed]')) { openDeeds(s); return true; }
  const ng = t.closest('[data-nudge]'); if (ng) { quietNudge(s, zNow()); const k = ng.dataset.nudge; renderToday(); if (k === 'dhammasavana') location.hash = 'library'; else openDeeds(s, { base: k }); return true; }
  if (t.closest('[data-nudgex]')) { quietNudge(s, zNow()); const el = $('#t-now'); el.classList.add('going'); setTimeout(renderToday, 260); return true; }
  if (t.closest('[data-closeday]')) { openClose(s); return true; }
  if (t.closest('[data-tiles]')) { openTiles(); return true; }
  const evd = t.closest('[data-evdone]'); if (evd) { toggleDone(evd.dataset.evdone); renderToday(); return true; }
  const evo = t.closest('[data-ev]'); if (evo) { openEvent(evo.dataset.ev, { onChange: render }); return true; }
  if (t.closest('[data-evnew]')) { openEvent(null, { date: V.date, onChange: render }); return true; }
  const cr = t.closest('[data-carried]'); if (cr) { const k = skillById(cr.dataset.carried), src = 'carry:' + k.id, ex = deedsOf(s).find(x => x.src === src); if (ex) removeDeed(s, ex.id); else { addDeed(s, { base: k.base, title: k.t, src }); buzz(12); toast('Carried · Sādhu'); } renderToday(); return true; }
  if (t.closest('[data-skills]')) { location.hash = 'rubric'; return true; }
  const mh = t.closest('[data-memhide]'); if (mh) { const f = document.querySelector('.w-mem figure.on img'); if (f) { saveSettings({ memHide: [...(S.settings.memHide || []), f.dataset.pid] }); toast('That photo won\'t come back as a memory'); renderToday(); } return true; }
  const mday = t.closest('[data-memday]'); if (mday) { V.date = mday.dataset.memday; V.open = null; renderToday(); loadCal(V.date); document.querySelector('.hero')?.scrollIntoView({ behavior: 'smooth' }); return true; }
  const gd0 = t.closest('[data-gday]'); if (gd0) { V.date = gd0.dataset.gday; V.open = null; renderToday(); loadCal(V.date); document.querySelector('.hero')?.scrollIntoView({ behavior: 'smooth' }); return true; }
  const wo = t.closest('[data-wopen]'); if (wo && !t.closest('a,button')) { if (wo.dataset.wopen === 'dos') openDos(); else openWeek(weekStart(s)); return true; }
  const vs = t.closest('[data-visit]'); if (vs) { if (vs.dataset.visit === 'ruwan') { toggleRuwan(s); buzz(20); if (visitOf(s).ruwan) toast(`Ruwanwelisaya · ${ruwanStreak(s)} day${ruwanStreak(s) > 1 ? 's' : ''} in a row. Sādhu.`); } else otherTemple(s); return true; }
  const ut = t.closest('[data-untemple]'); if (ut) { setTemples(s, (visitOf(s).temples || []).filter(x => x !== ut.dataset.untemple)); return true; }
  const dn = t.closest('[data-daynote]'); if (dn) { openNote(newNote(s)); return true; }
  const dp = t.closest('[data-dayphoto]'); if (dp) { openNote(newNote(s, 'free', { title: '' })); setTimeout(() => $('#file').click(), 50); return true; }
  const tk = t.closest('[data-tick]'); if (tk) { const b = blockByKey(tk.dataset.tick); setTick(s, b, !isDone(s, b)); buzz(14); return true; }
  const sp = t.closest('[data-step]'); if (sp) {
    const [k, id] = sp.dataset.step.split('|'); const b = blockByKey(k);
    if (toggleStep(s, b, id) === true) toast(b.name + ' complete. Sādhu.'); buzz(10); return true;
  }
  const fd = t.closest('[data-fold]'); if (fd && !t.closest('[data-seal],[data-deed]')) {
    const k = fd.dataset.fold, was = folded(k); setFold(k, !was); if (k === 'deeds') V.dFilt = null;
    const anchor = k === 'day' ? $('#t-dayh') : $('#t-merit'); renderToday();
    if (!was) anchor?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true;
  }
  const bd = t.closest('[data-bead]'); if (bd) { setFold('day', false); V.open = bd.dataset.bead; renderToday(); document.querySelector(`.row[data-k="${bd.dataset.bead}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return true; }
  const se = t.closest('[data-seal]'); if (se) {
    const k = se.dataset.seal;
    if (k && !deedsOf(s).some(x => x.base === k)) { openDeeds(s, { base: k }); return true; }
    V.dFilt = k && V.dFilt !== k ? k : null; if (V.dFilt) setFold('deeds', false); renderToday(); return true;
  }
  const sed = t.closest('[data-sedit]'); if (sed) { V.sedit = sed.dataset.sedit; V.open = sed.dataset.sedit; renderToday(); return true; }
  const sdn = t.closest('[data-sdone]'); if (sdn) { V.sedit = null; renderToday(); return true; }
  const sdl = t.closest('[data-sdel]'); if (sdl) { const [k, id] = sdl.dataset.sdel.split('|'); const b = blockByKey(k); const L = stepList(b), gone = L.find(z => z.id === id); updateBlock(k, { sl: L.filter(z => z.id !== id) }); renderToday(); toast(`Removed “${gone ? gone.t : 'step'}”`, 4500, { label: 'Undo', fn: () => { updateBlock(k, { sl: L }); renderToday(); } }); return true; }
  const srs = t.closest('[data-sreset]'); if (srs) { updateBlock(srs.dataset.sreset, { sl: undefined }); renderToday(); toast('The seven steps are back'); return true; }
  const tg = t.closest('[data-tog]'); if (tg && !t.closest('button,input,select,textarea,a,label,summary,details,form,.sila,.wchips,.steps.editing')) { V.open = V.open === tg.dataset.tog ? null : tg.dataset.tog; renderToday(); return true; }
  const op = t.closest('[data-open]'); if (op) { V.open = op.dataset.open; renderToday(); document.querySelector(`.row[data-k="${op.dataset.open}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return true; }
  const tm = t.closest('[data-timer]'); if (tm) { openTimer(blockByKey(tm.dataset.timer), s); return true; }
  const ct = t.closest('[data-counter]'); if (ct) { openCounter(blockByKey(ct.dataset.counter), s); return true; }
  const rd = t.closest('[data-read]'); if (rd) { const b = blockByKey(rd.dataset.read); openReader(b, s, { text: descSplit(descText(b.d)).text || guidance(b), onWrite: b.ci ? () => { const ex = notesForBlock(s, b.k)[0]; const lb = /look back|review the week|week in review/i.test(b.title); openNote(ex || newNote(s, lb ? 'lookback' : 'checkin', { title: b.name, block: b.k, ...(lb ? { html: weekSummaryHtml(weekStart(s)) } : {}) })); } : null }); return true; }
  const cp = t.closest('[data-compass]'); if (cp) { openCompass(blockByKey(cp.dataset.compass), s); return true; }
  const ci = t.closest('[data-ci]'); if (ci) { const b = blockByKey(ci.dataset.ci); const ex = notesForBlock(s, b.k)[0]; const lb = /look back|review the week|week in review/i.test(b.title); openNote(ex || newNote(s, lb ? 'lookback' : 'checkin', { title: b.name, block: b.k, ...(lb ? { html: weekSummaryHtml(weekStart(s)) } : {}) })); return true; }
  const gd = t.closest('[data-guide]'); if (gd) { const b = blockByKey(gd.dataset.guide); openGuide(familyOf(b), { onBegin: () => openTimer(b, s) }); return true; }
  const ks = t.closest('[data-kas]'); if (ks) { const b = blockByKey(ks.dataset.kas); openNote(notesForBlock(s, b.k)[0] || newNote(s, 'kasina', { title: b.name, block: b.k })); return true; }
  const sm = t.closest('[data-sermon]'); if (sm) { openNote(newNote(s, 'sermon', { block: sm.dataset.sermon })); return true; }
  return false;
}

hooks.openNote = n => openNote(n);
// ======================= CALENDAR =======================
const famsDone = s => [...new Set(blocksFor(s).filter(b => isDone(s, b)).map(b => familyOf(b)))];
const frac = (s, fam) => { const bl = blocksFor(s).filter(b => !fam || familyOf(b) === fam); return bl.length ? bl.filter(b => isDone(s, b)).length / bl.length : 0; };
export function renderCal() {
  const m = V.cMode, ref = V.cRef, td = today();
  $$('#c-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  let h = '';
  if (m === 'week') {
    const ws = weekStart(ref), we = addD(ws, 6); $('#c-title').textContent = `${short(ws)} – ${short(we)}`;
    const days = [0, 1, 2, 3, 4, 5, 6].map(i => addD(ws, i));
    // One aligned row per practice across the whole week, so the same practice always sits on the same line.
    const rows = new Map();
    for (const s of days) for (const b of blocksFor(s)) if (!rows.has(b.k)) rows.set(b.k, b);
    const list = [...rows.values()].sort((x, y) => mins(x.t) - mins(y.t));
    let kept = 0, tot = 0; const per = days.map(s => { const bl = blocksFor(s); const dn = bl.filter(b => isDone(s, b)).length; if (s <= td) { kept += dn; tot += bl.length; } return [dn, bl.length]; });
    const head = days.map(s => { const u = upo(s); return `<button class="wh ${s === td ? 'td' : ''}" data-day="${s}"><span>${DOW[dowOf(s)].slice(0, 2)}</span><b>${new Date(s + 'T00:00:00Z').getUTCDate()}</b><i class="moon">${u ? MOON[u.kind] : eventsOn(s).length ? '◆' : ''}</i></button>`; }).join('');
    const vis = days.map(s => { const vv = visitOf(s); return `<span class="wv ${s === td ? 'td' : ''}">${vv.ruwan ? `<i class="gold">${ICON.crown}</i>` : ''}${(vv.temples || []).length ? `<i class="blue" title="${esc(vv.temples.join(', '))}">${ICON.wheel}</i>` : ''}</span>`; }).join('');
    const anyVisit = days.some(s => { const vv = visitOf(s); return vv.ruwan || (vv.temples || []).length; });
    const body = list.map(b => `<div class="wl" style="--c:${GCOL[b.c]}"><span class="wt">${esc(b.t)}</span><span class="wn">${esc(b.name)}</span></div>` + days.map(s => {
      const on = blocksFor(s).some(x => x.k === b.k); if (!on) return `<span class="wc none ${s === td ? 'td' : ''}"></span>`;
      const d = isDone(s, b); const fut = s > td;
      return `<button class="wc ${s === td ? 'td' : ''} ${fut ? 'fut' : ''}" data-wk="${s}|${b.k}" style="--c:${GCOL[b.c]}" data-on="${d ? 1 : 0}" aria-label="${esc(b.name)}, ${nice(s)}: ${d ? 'kept' : 'open'}"><i></i></button>`;
    }).join('')).join('');
    const foot = days.map((s, i) => `<span class="wf ${s === td ? 'td' : ''}">${s <= td ? `${per[i][0]}<small>/${per[i][1]}</small>` : ''}</span>`).join('');
    h = `<div class="wg"><span class="wl0"></span>${head}${anyVisit ? `<span class="wl0 lab">Temple</span>${vis}` : ''}${body}<span class="wl0 lab">Kept</span>${foot}</div>
      <p class="pad mini">Each line is one practice, across the week. Filled is kept, ringed is open, a faint dot means it isn't scheduled that day. Tap to tick; tap a date to open the day. This week so far: <b>${tot ? Math.round(kept / tot * 100) : 0}%</b> kept.</p>`;
  } else if (m === 'month') {
    const d = new Date(ref + 'T00:00:00Z'); const y = d.getUTCFullYear(), mo = d.getUTCMonth(); $('#c-title').textContent = `${MON[mo]} ${y}`;
    const first = `${y}-${pad2(mo + 1)}-01`; const start = weekStart(first);
    h = `<div class="mo">` + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<div class="dh">${x}</div>`).join('');
    const wks = [];
    for (let i = 0; i < 42; i++) { const s = addD(start, i); const dd = new Date(s + 'T00:00:00Z'); if (i >= 35 && dd.getUTCMonth() !== mo) break; if (i % 7 === 0) wks.push(s); const u = upo(s); const f = famsDone(s);
      h += `<button class="c ${dd.getUTCMonth() !== mo ? 'out' : ''} ${s === td ? 'td' : ''}" data-day="${s}" style="--p:${s <= td ? frac(s) : 0}"><b>${dd.getUTCDate()}</b>${u ? `<span class="mn">${MOON[u.kind]}</span>` : ''}${(() => { const vv = visitOf(s); return vv.ruwan || (vv.temples || []).length ? `<span class="mv">${vv.ruwan ? `<i class="gold">${ICON.crown}</i>` : ''}${(vv.temples || []).length ? `<i class="blue">${ICON.wheel}</i>` : ''}</span>` : ''; })()}<span class="dots">${f.map(x => `<i style="background:${FAMILIES[x][1]}"></i>`).join('')}</span>${notesOn(s).length ? '<span class="nt"></span>' : ''}${eventsOn(s).length ? '<span class="evm" title="Event">◆</span>' : ''}</button>`; }
    h += `</div>`;
    const cols = wks.map(w0 => ({ lab: `${new Date(w0 + 'T00:00:00Z').getUTCDate()}`, from: w0 < first ? first : w0, to: (() => { const e = addD(w0, 6), last = addD(`${mo === 11 ? y + 1 : y}-${pad2(mo === 11 ? 1 : mo + 2)}-01`, -1); return e > last ? last : e; })(), cur: td >= w0 && td <= addD(w0, 6) }));
    h += `<div class="sec sm cal-sub"><h2>By practice</h2><span>week by week</span></div>${famGrid(cols, 'Wk of')}<p class="pad mini">Each line is one kind of practice, each column a week of the month. The deeper the colour, the more of it was kept. The dates above are when each week begins.</p>`;
    h += monthNumbers(first, addD(`${mo === 11 ? y + 1 : y}-${pad2(mo === 11 ? 1 : mo + 2)}-01`, -1));
  } else {
    const y = new Date(ref + 'T00:00:00Z').getUTCFullYear(); $('#c-title').textContent = String(y);
    const cols = Array.from({ length: 12 }, (_, i) => { const a = `${y}-${pad2(i + 1)}-01`, b = addD(`${i === 11 ? y + 1 : y}-${pad2(i === 11 ? 1 : i + 2)}-01`, -1); return { lab: MON[i].slice(0, 1), from: a, to: b, cur: td >= a && td <= b, month: a }; });
    h = `<div class="sec sm cal-sub first"><h2>By practice</h2><span>month by month</span></div>${famGrid(cols, '')}`;
    h += `<div class="sec sm cal-sub"><h2>By day</h2><span>tap a month</span></div><div class="yrm">${cols.map(c => miniMonth(c.month, td)).join('')}</div>`;
    h += `<div class="sec sm cal-sub"><h2>The year</h2></div>${monthNumbers(`${y}-01-01`, `${y}-12-31`)}`;
  }
  if (m !== 'year') h += upcomingHtml();
  const nowIn = m === 'week' ? weekStart(td) === weekStart(ref) : m === 'month' ? td.slice(0, 7) === ref.slice(0, 7) : td.slice(0, 4) === ref.slice(0, 4);
  $('#c-now').hidden = nowIn;
  const cb = $('#c-body'); cb.innerHTML = h;
  if (V.cSlide) { cb.classList.remove('sl-l', 'sl-r'); void cb.offsetWidth; cb.classList.add(V.cSlide > 0 ? 'sl-l' : 'sl-r'); V.cSlide = 0; }
}
// Upcoming events, below the week or the month: each with its countdown, and a way to plan the next.
function upcomingHtml() {
  const L = upcoming(today(), 365), TY = Object.fromEntries(EVTYPES.map(t => [t[0], t[1]]));
  const n = d => { const k = Math.round((Date.parse(d) - Date.parse(today())) / 864e5); return k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : `In ${k} days`; };
  return `<div class="sec sm cal-sub"><h2>Upcoming</h2><span>${L.length || ''}</span></div><div class="slist pad ev-list">${L.map(e => `<button type="button" class="litem" data-ev="${esc(e.id)}"><span class="ref">${esc(n(e.date))}</span><span class="n"><b>${esc(e.t)}</b><small>${esc(TY[e.type] || '')} · ${esc(nice(e.date))}${e.time ? ' · ' + e.time : ''}${e.place ? ' · ' + esc(e.place) : ''}</small></span></button>`).join('')}<button type="button" class="btn ghost ev-plan" data-evnew="1">+ Plan an event</button></div>`;
}
// The first day with any record: before it there is nothing to show, so those cells stay faint rather than empty.
const firstDay = () => Object.keys(S.days).sort()[0] || today();
// Kept and scheduled, per family, over a span of days. One pass serves the whole grid.
function famSpan(from, to) {
  const out = {}, f0 = firstDay(), td = today(); let s = from < f0 ? f0 : from; const end = to > td ? td : to;
  for (; s <= end; s = addD(s, 1)) for (const b of blocksFor(s)) { const k = familyOf(b); const o = out[k] = out[k] || [0, 0]; o[1]++; if (isDone(s, b)) o[0]++; }
  return out;
}
// The week grid's language, zoomed out: one line per kind of practice, one column per week or month.
function famGrid(cols, lead) {
  const fams = [...new Set(schedule().map(b => familyOf(b)))].filter(k => FAMILIES[k]).sort((a, b) => Object.keys(FAMILIES).indexOf(a) - Object.keys(FAMILIES).indexOf(b));
  const f0 = firstDay(), td = today(), data = cols.map(c => c.from > td || c.to < f0 ? null : famSpan(c.from, c.to));
  const head = cols.map(c => `<span class="yh${c.cur ? ' td' : ''}"${c.month ? ` data-mon="${c.month}" role="button" tabindex="0"` : ''}>${c.lab}</span>`).join('');
  const body = fams.map(k => `<div class="wl" style="--c:${FAMILIES[k][1]}"><span class="wn">${esc(FAMILIES[k][0])}</span></div>` + cols.map((c, i) => {
    const o = data[i] && data[i][k]; if (!o || !o[1]) return `<span class="yc none${c.cur ? ' td' : ''}"></span>`;
    const r = o[0] / o[1]; return `<span class="yc${c.cur ? ' td' : ''}" style="--c:${FAMILIES[k][1]};--r:${r.toFixed(2)}" title="${esc(FAMILIES[k][0])}: ${o[0]} of ${o[1]}"><i class="${r === 0 ? 'zero' : ''}"></i></span>`;
  }).join('')).join('');
  const foot = data.map((d, i) => { if (!d) return `<span class="wf${cols[i].cur ? ' td' : ''}"></span>`; const t = Object.values(d).reduce((a, o) => [a[0] + o[0], a[1] + o[1]], [0, 0]); return `<span class="wf${cols[i].cur ? ' td' : ''}">${t[1] ? Math.round(t[0] / t[1] * 100) : ''}</span>`; }).join('');
  return `<div class="wg yg" style="--n:${cols.length}"><span class="wl0 lab">${lead}</span>${head}${body}<span class="wl0 lab">Kept %</span>${foot}</div>`;
}
function miniMonth(first, td) {
  const d0 = new Date(first + 'T00:00:00Z'), mo = d0.getUTCMonth(), f0 = firstDay(); let cells = '';
  const lead = (d0.getUTCDay() + 6) % 7; for (let i = 0; i < lead; i++) cells += '<i class="x"></i>';
  for (let s = first; new Date(s + 'T00:00:00Z').getUTCMonth() === mo; s = addD(s, 1)) {
    const live = s <= td && s >= f0, fr = live ? frac(s) : 0, v = visitOf(s);
    cells += `<i class="${s === td ? 'td ' : ''}${upo(s) ? 'u ' : ''}${v.ruwan ? 'r ' : ''}${!live ? 'fut' : ''}" style="--f:${fr.toFixed(2)}"></i>`;
  }
  return `<button type="button" class="mm${td.slice(0, 7) === first.slice(0, 7) ? ' cur' : ''}" data-mon="${first}"><b>${MON[mo].slice(0, 3)}</b><span class="mmg">${cells}</span></button>`;
}
function monthNumbers(from, to) {
  const f0 = firstDay(), td = today(); let s = from < f0 ? f0 : from; const end = to > td ? td : to;
  let days = 0, kept = 0, deeds = 0, ruwan = 0, temples = 0, notes = 0, upoK = 0;
  for (; s <= end; s = addD(s, 1)) { const bl = blocksFor(s), k = bl.filter(b => isDone(s, b)).length; if (k) days++; kept += k; deeds += deedsOf(s).length; const v = visitOf(s); if (v.ruwan) ruwan++; if ((v.temples || []).length) temples++; notes += notesOn(s).length; if (upo(s) && bl.some(b => familyOf(b) === 'precepts' && isDone(s, b))) upoK++; }
  const T = [[days, 'days practised'], [kept, 'practices kept'], [deeds, 'good deeds'], [upoK, 'uposathas kept'], [ruwan, 'Ruwanwelisaya days'], [notes, 'notes written']];
  return `<div class="ynum">${T.map(([n, l]) => `<div><b>${n.toLocaleString('en-GB')}</b><span>${l}</span></div>`).join('')}</div>${temples ? `<p class="pad mini">And ${temples} day${temples === 1 ? '' : 's'} at other temples.</p>` : ''}`;
}
export function calClick(e) {
  const t = e.target;
  const wk = t.closest('[data-wk]'); if (wk) { const [s, k] = wk.dataset.wk.split('|'); const b = blockByKey(k); setTick(s, b, !isDone(s, b)); return true; }
  const dy = t.closest('[data-day]'); if (dy && (V.cMode !== 'week' || t.closest('.wh'))) { V.date = dy.dataset.day; V.pDate = dy.dataset.day; location.hash = 'today'; loadCal(V.date); return true; }
  const evo = t.closest('[data-ev]'); if (evo) { openEvent(evo.dataset.ev, { onChange: render }); return true; }
  if (t.closest('[data-evnew]')) { openEvent(null, { date: V.cRef, onChange: render }); return true; }
  const mn = t.closest('[data-mon]'); if (mn) { V.cMode = 'month'; V.cRef = mn.dataset.mon; renderCal(); scrollTo({ top: 0, behavior: 'smooth' }); return true; }
  return false;
}

// ======================= PIN POTHA =======================
const TAGS = [['free', 'Note'], ['sermon', 'Sermon'], ['discussion', 'Discussion'], ['kasina', 'Kasina log'], ['reflection', 'Reflection'], ['checkin', 'Check-in'], ['lookback', 'Look-back']];
const TAGN = Object.fromEntries(TAGS);
const plain = h => { const d = document.createElement('div'); d.innerHTML = (h || '').replace(/<\/(div|p|h3|li|blockquote)>|<br\s*\/?>/gi, '$& '); return d.textContent.replace(/\s+/g, ' ').trim(); };
// Pin potha icons: 24px line glyphs, drawn to sit with the rest of the app's hairline style.
const sv = d => `<svg viewBox="0 0 24 24" class="ico" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PI = {
  free: sv('<path d="M5 19.5l1.2-4.4L15.8 5.5a2.1 2.1 0 0 1 3 3L9.2 18.1z"/><path d="M14 7.3l2.9 2.9"/>'),
  sermon: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>'),
  discussion: sv('<path d="M4 5.5h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 14 13.5H8.5L5 16.5v-3H4A1.5 1.5 0 0 1 2.5 12V7A1.5 1.5 0 0 1 4 5.5z"/><path d="M18 9.5h2a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 1-1.5 1.5h-.5v3l-3.5-3h-4"/>'),
  kasina: sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>'),
  reflection: sv('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>'),
  checkin: sv('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  lookback: sv('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5v3.8h3.8M12 8v4.2l2.8 1.8"/>'),
  h: sv('<path d="M6 5v14M16 5v14M6 12h10M19 19v-6l-1.5 1"/>'),
  bold: sv('<path d="M7 5h5.5a3.5 3.5 0 0 1 0 7H7zM7 12h6.5a3.5 3.5 0 0 1 0 7H7z" stroke-width="2"/>'),
  italic: sv('<path d="M11 5h7M6 19h7M15 5l-5 14"/>'),
  ul: sv('<circle cx="5" cy="7" r="1" fill="currentColor"/><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="5" cy="17" r="1" fill="currentColor"/><path d="M9.5 7h10M9.5 12h10M9.5 17h10"/>'),
  ol: sv('<path d="M10 7h10M10 12h10M10 17h10M4 5.5l1.5-1V9M3.6 13.3a1.2 1.2 0 1 1 2 1L3.6 16.5H6"/>'),
  chk: sv('<rect x="3.5" y="4.5" width="5.5" height="5.5" rx="1.4"/><path d="M4.9 7.4l1.1 1.1 1.8-2.2M12 7.3h8.5M3.5 14h5.5v5.5H3.5zM12 16.8h8.5"/>'),
  quote: sv('<path d="M5 18c2.5-1 4-3.2 4-6V7H5v5h4M14 18c2.5-1 4-3.2 4-6V7h-4v5h4"/>'),
  mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
  img: sv('<rect x="3" y="6" width="13.5" height="13.5" rx="2.5"/><path d="M3 16l3.8-3.8 3.7 3.7 1.8-1.8 4.2 4.2"/><circle cx="12.2" cy="10.2" r="1.2"/><path d="M19.5 2.5v6M16.5 5.5h6"/>'),
  trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  x: sv('<path d="M7 7l10 10M17 7L7 17"/>'),
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  search: sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/>'),
};
const KAS = [['Pathavī (earth)', 'Pathavī', 'earth'], ['Āpo (water)', 'Āpo', 'water'], ['Tejo (fire)', 'Tejo', 'fire'], ['Vāyo (air)', 'Vāyo', 'air'], ['Nīla (blue)', 'Nīla', 'blue'], ['Pīta (yellow)', 'Pīta', 'yellow'], ['Lohita (red)', 'Lohita', 'red'], ['Odāta (white)', 'Odāta', 'white'], ['Āloka (light)', 'Āloka', 'light'], ['Ākāsa (space)', 'Ākāsa', 'space']];
const SIGNS = [['Preliminary sign (parikamma)', 'Parikamma', 'preliminary'], ['Learning sign (uggaha)', 'Uggaha', 'learning'], ['Counterpart sign (paṭibhāga)', 'Paṭibhāga', 'counterpart']];
const PALI = ['ā', 'ī', 'ū', 'ṃ', 'ṅ', 'ñ', 'ṭ', 'ḍ', 'ṇ', 'ḷ'];
const tagPill = tag => `<span class="tagp t-${esc(tag || 'free')}">${PI[tag] || PI.free}${esc(TAGN[tag] || 'Note')}</span>`;
// ---------- sutta references in notes → the Library ----------
const PFX = { dn: 'dn', mn: 'mn', sn: 'sn', an: 'an', snp: 'snp', khp: 'kp', kp: 'kp', dhp: 'dhp', ud: 'ud', iti: 'iti', thig: 'thig', thag: 'thag' };
let LIBIX = null, LIBIX_P = null;
const libIx = () => LIBIX || (LIBIX_P || (LIBIX_P = libraryIndex().then(ix => { LIBIX = ix; renderPotha(); try { renderToday(); renderRubric(); } catch (_) {} return ix; }).catch(() => null)), null);
function refsOf(text) {
  const ix = libIx(); if (!ix || !text) return [];
  const ids = Object.keys(ix.suttas), out = new Map();
  for (const m of String(text).matchAll(/\b(DN|MN|SN|AN|Snp|Khp|Kp|Dhp|Ud|Iti|Thig|Thag)\s?(\d+(?:\.\d+){0,2})\b/gi)) {
    const c = PFX[m[1].toLowerCase()], n = m[2]; let id = c + n;
    if (c === 'dhp') { const v = parseInt(n, 10); id = ids.find(x => { const r = x.match(/^dhp(\d+)-(\d+)$/); return r && v >= +r[1] && v <= +r[2]; }); }
    if (id && ix.suttas[id] && !out.has(id)) out.set(id, `${m[1].toUpperCase() === 'KHP' ? 'Khp' : m[1]} ${n}`);
  }
  return [...out].map(([id, label]) => ({ id, label, title: ix.suttas[id].title }));
}
// Every sutta reference in running text becomes a link: into the Library when the text is there,
// otherwise to SuttaCentral, marked as coming to the Library.
const REF_RE = /\b(DN|MN|SN|AN|Snp|Khp|Kp|Dhp|Ud|Iti|Thig|Thag)\s?(\d+(?:\.\d+){0,2})\b/g;
function refTarget(code, n) {
  const ix = libIx(); if (!ix) return null;
  const c = PFX[code.toLowerCase()]; let id = c + n;
  if (c === 'dhp') { const v = parseInt(n, 10); id = Object.keys(ix.suttas).find(x => { const r = x.match(/^dhp(\d+)-(\d+)$/); return r && v >= +r[1] && v <= +r[2]; }) || id; }
  return ix.suttas[id] ? { href: '#library/' + id, title: ix.suttas[id].title, inLib: true } : { href: 'https://suttacentral.net/' + id + '/en/sujato', title: 'Opens on SuttaCentral. Coming to the Library.', inLib: false };
}
export function linkRefs(root) {
  if (!root || !libIx()) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('a, button, input, textarea, [contenteditable], .no-refs') ? NodeFilter.FILTER_REJECT : (REF_RE.lastIndex = 0, REF_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const txt = node.nodeValue, frag = document.createDocumentFragment(); let last = 0; REF_RE.lastIndex = 0; let m;
    while ((m = REF_RE.exec(txt))) {
      const t = refTarget(m[1], m[2]); if (!t) continue;
      frag.append(txt.slice(last, m.index));
      const a = document.createElement('a'); a.className = 'reflink' + (t.inLib ? '' : ' ext'); a.href = t.href; a.title = t.title; a.textContent = m[0];
      if (!t.inLib) { a.target = '_blank'; a.rel = 'noopener'; }
      frag.append(a); last = m.index + m[0].length;
    }
    frag.append(txt.slice(last)); node.replaceWith(frag);
  }
}
const refChips = (text, cls = '') => { const r = refsOf(text); return r.length ? `<div class="refs ${cls}">${r.map(x => `<a class="refchip" href="#library/${x.id}" title="${esc(x.title)}"><svg viewBox="0 0 24 24" class="ico" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg><span>${esc(x.label)}</span><small>${esc(x.title)}</small></a>`).join('')}</div>` : ''; };
function noteCard(n) {
  const meta = [n.speaker, n.place, n.tag === 'kasina' && n.kas ? n.kas.type : '', n.tag === 'kasina' && n.kas?.stage ? n.kas.stage : ''].filter(Boolean).map(esc).join(' · ');
  const txt = plain(n.html).slice(0, 220), ps = n.photos || [];
  const th = ps.slice(0, 4).map((p, i) => i === 3 && ps.length > 4 ? `<span class="th-more" data-ph="${esc(n.id)}|3"><img alt="" data-pid="${esc(p.id)}"><i>+${ps.length - 3}</i></span>` : `<img alt="" data-pid="${esc(p.id)}" data-ph="${esc(n.id)}|${i}">`).join('');
  return `<article class="note" data-note="${esc(n.id)}" tabindex="0"><div class="nh">${tagPill(n.tag)}<span class="stamp">${fmtStamp(n.ts)}</span></div><b>${esc(n.title || 'Untitled')}</b>${meta ? `<span class="nmeta">${meta}</span>` : ''}${txt ? `<p>${esc(txt)}</p>` : ''}${refChips(n.title + ' ' + plain(n.html))}${ps.length ? `<div class="thumbs">${th}</div>` : ''}</article>`;
}
async function hydrateImgs(root) { for (const img of root.querySelectorAll('img[data-pid]')) { if (img.src) continue; const id = img.dataset.pid; const n = Object.values(S.notes).find(x => x.photos?.some(p => p.id === id)); const p = n?.photos.find(p => p.id === id) || { id }; const u = await photoURL(p); if (u) img.src = u; else img.classList.add('missing'); } }
// ======================= THE WALL =======================
// Every day with something good on it, newest first, down a gold thread; a spiral of seeds above (oldest at the centre).
const W = { n: 14, list: [], io: null };
const ticksOf = d => Object.values(day(d).ticks || {}).filter(v => v === true).length;
const prosAll = d => Object.values(day(d).pros || {}).reduce((a, b) => a + (+b || 0), 0);
function wallDays(tag) {
  const td = today(), notes = allNotes(), byDay = {};
  for (const n of notes) if (!tag || (n.tag || 'free') === tag) (byDay[n.date] = byDay[n.date] || []).push(n);
  const set = new Set(Object.keys(byDay));
  if (!tag) for (const d of Object.keys(S.days)) if (hasMerit(d) || prosAll(d)) set.add(d);
  return [...set].filter(d => d <= td).sort().reverse().map(d => ({ d, notes: (byDay[d] || []).sort((a, b) => b.ts - a.ts), ticks: ticksOf(d), pros: prosAll(d), visit: visitOf(d), u: upo(d) }));
}
// One arm of an Archimedean spiral (r = θ in arm units), seeds spaced evenly along it: the first at the centre, the newest at the rim.
function spiralPts(N) {
  const gap = 2 * Math.PI * 0.92, pts = []; let th = 2 * Math.PI * 0.55;
  for (let i = 0; i < N; i++) { pts.push(th); th += gap / Math.sqrt(th * th + 1); }
  return pts;
}
function mandala(list) {
  const old = [...list].reverse(), N = old.length, R = 148, ths = spiralPts(Math.max(N, 2)), k = (R - 14) / ths[ths.length - 1];
  const P = th => [160 + k * th * Math.cos(th - Math.PI / 2), 160 + k * th * Math.sin(th - Math.PI / 2)];
  const base = Math.max(1.4, Math.min(13, k * 2 * Math.PI * 0.92 * 0.5)), fine = base >= 5.5;
  let path = ''; const t0 = ths[0], t1 = ths[Math.max(N, 2) - 1]; for (let t = t0 * 0.35; t <= t1 + 1e-6; t += 0.06) { const [x, y] = P(t); path += (path ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
  const lots = old.map((x, i) => {
    const [cx, cy] = P(ths[i]), r = base * (0.74 + 0.26 * radiance(x.d)), delay = Math.round(300 + i / Math.max(N, 1) * 1200);
    return `<g class="dl${i === N - 1 ? ' latest' : ''}" data-seed="${x.d}" data-x="${cx.toFixed(1)}" data-y="${cy.toFixed(1)}" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${Math.round(ths[i] * 57.2958 % 360)}) scale(${r.toFixed(2)})"><g class="bl" style="animation-delay:${delay}ms"><circle r="1.42" class="selr"/>${lotusDay(x.d, { fine })}</g></g>`;
  }).join('');
  return `<svg viewBox="0 0 320 320" class="mandala" role="img" aria-label="${N} ${N === 1 ? 'day' : 'days'} of practice, each a lotus on a spiral, the first at the centre">${LOTUS_DEFS}<path d="${path}" class="thread" pathLength="1"/>${lots}</svg>`;
}
function wallTotals(list) {
  if (!list.length) return '';
  const notes = list.reduce((a, x) => a + x.notes.length, 0), deeds = list.reduce((a, x) => a + deedsOf(x.d).length, 0), ruwan = list.filter(x => x.visit.ruwan).length;
  const pl = (n, one, many) => `<b>${n}</b> ${n === 1 ? one : many}`;
  const parts = [pl(list.length, 'day of practice', 'days of practice')]; if (deeds) parts.push(pl(deeds, 'good deed', 'good deeds')); parts.push(pl(notes, 'note', 'notes')); if (ruwan) parts.push(pl(ruwan, 'Ruwanwelisaya visit', 'Ruwanwelisaya visits'));
  return `${parts.slice(0, -1).join(', ')}${parts.length > 1 ? ' and ' : ''}${parts[parts.length - 1]}.`;
}
function wallCard(n) {
  const meta = [n.speaker, n.place, n.tag === 'kasina' && n.kas ? n.kas.type : '', n.tag === 'kasina' && n.kas?.stage ? n.kas.stage : ''].filter(Boolean).map(esc).join(' · ');
  const txt = plain(n.html), ps = n.photos || [], rest = ps.slice(1, 5);
  const strip = rest.map((p, j) => { const i = j + 1; return i === 4 && ps.length > 5 ? `<span class="th-more" data-ph="${esc(n.id)}|4"><img alt="" data-pid="${esc(p.id)}"><i>+${ps.length - 4}</i></span>` : `<img alt="" data-pid="${esc(p.id)}" data-ph="${esc(n.id)}|${i}">`; }).join('');
  return `<article class="note wcard" data-note="${esc(n.id)}" tabindex="0">${ps.length ? `<img class="wn-hero" alt="" data-pid="${esc(ps[0].id)}" data-ph="${esc(n.id)}|0">` : ''}<div class="wn-b"><div class="nh">${tagPill(n.tag)}<span class="stamp">${fmtTime(n.ts)}</span></div><b>${esc(n.title || 'Untitled')}</b>${meta ? `<span class="nmeta">${meta}</span>` : ''}${txt ? `<p>${esc(txt.slice(0, 420))}</p>` : ''}${refChips(n.title + ' ' + txt)}${rest.length ? `<div class="thumbs">${strip}</div>` : ''}</div></article>`;
}
function wallDay(x) {
  const chips = [];
  if (x.ticks) chips.push(`<span>${CHECK}${x.ticks} ${x.ticks === 1 ? 'practice' : 'practices'}</span>`);
  const ss = silaState(x.d); if (ss !== 'none') chips.push(`<span class="${ss === 'kept' ? 'g' : 'm'}">${silaMark(ss)}${esc(ss === 'kept' ? 'Sīla kept' : 'Sīla mended · ' + silaLine(x.d).split(' · ').slice(2).join(' · '))}</span>`);
  if (x.visit.ruwan) chips.push(`<span class="g">${ICON.crown}Ruwanwelisaya</span>`);
  for (const t of (x.visit.temples || [])) chips.push(`<span class="b">${ICON.wheel}${esc(t)}</span>`);
  if (x.pros) chips.push(`<span>${x.pros} prostrations</span>`);
  if (x.u) chips.push(`<span>${MOON[x.u.kind] || '◌'} ${esc(x.u.label)}</span>`);
  const dz = deedsOf(x.d); dz.slice(0, 3).forEach(z => { const B = BASE[z.base] || BASE.dana; chips.push(`<span class="dz">${B[4]}${esc(z.title)}</span>`); }); if (dz.length > 3) chips.push(`<span>+${dz.length - 3} more</span>`);
  return `<section class="wd" id="wd-${x.d}"><div class="wd-h"><svg viewBox="-1.75 -1.75 3.5 3.5" class="wd-lotus" aria-hidden="true">${LOTUS_DEFS}${lotusDay(x.d, { fine: false })}</svg><button class="wd-t" data-wday="${x.d}"><b>${esc(nice(x.d))}${x.d === today() ? ' · today' : ''}</b></button></div>${chips.length ? `<div class="wd-m">${chips.join('')}</div>` : ''}${x.notes.length ? `<div class="wd-n">${x.notes.map(wallCard).join('')}</div>` : ''}</section>`;
}
function wallFeed() {
  const list = W.list.slice(0, W.n); let h = '', mon = '';
  const mStats = {}; for (const x of W.list) { const k = x.d.slice(0, 7); const m = mStats[k] || (mStats[k] = { days: 0, notes: 0 }); m.days++; m.notes += x.notes.length; }
  for (const x of list) {
    const k = x.d.slice(0, 7);
    if (k !== mon) { if (mon) h += '</div>'; mon = k; const d = new Date(k + '-01T00:00:00Z'), m = mStats[k]; h += `<div class="wm"><header class="wm-h"><h3>${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}</h3><span>${m.days} ${m.days === 1 ? 'day' : 'days'} · ${m.notes} ${m.notes === 1 ? 'note' : 'notes'}</span></header>`; }
    h += wallDay(x);
  }
  if (mon) h += '</div>';
  const done = W.n >= W.list.length;
  $('#w-feed').innerHTML = h + (done && W.list.length ? `<p class="w-end"><i></i>The first entry · ${esc(nice(W.list[W.list.length - 1].d))}</p>` : '');
  $('#w-more').hidden = done;
  hydrateImgs($('#w-feed'));
}
function renderWall() {
  const tg = V.wTag || '';
  W.list = wallDays(tg);
  $('#w-tags').innerHTML = [['', 'All'], ...TAGS].map(([k, l]) => `<button type="button" class="fchip" data-wtag="${k}" aria-pressed="${k === tg}">${k ? PI[k] : ''}<span>${l}</span></button>`).join('');
  if (!W.list.length) {
    $('#w-hero').innerHTML = `<div class="w-empty">${tg ? `<p>No ${esc((TAGN[tg] || 'notes').toLowerCase())} entries yet.</p>` : `<p>Every day of practice and every note gathers here, one seed at a time.</p><button class="btn" data-wnew="1">Write the first note</button>`}</div>`;
    $('#w-feed').innerHTML = ''; $('#w-more').hidden = true; return;
  }
  const key = [tg, W.list.length, W.list.reduce((a, x) => a + radiance(x.d) + x.notes.length * 3, 0).toFixed(3), document.documentElement.dataset.theme || ''].join('|');
  if ($('#w-hero').dataset.k !== key || !$('#w-hero .mandala')) { $('#w-hero').dataset.k = key; $('#w-hero').innerHTML = `<div class="w-sp">${mandala(W.list)}</div><p class="w-tot">${wallTotals(W.list)}</p><button type="button" class="linkbtn w-book" data-meritbook="1">Print the merit book</button><div id="w-pv" class="w-pv"><p class="w-hint">Each lotus is a day, from the first at the centre. White lotuses are Ruwanwelisaya days, blue are other temples; fuller days bloom larger. Tap one to look closer.</p></div>`; }
  wallFeed();
  if (!W.io && 'IntersectionObserver' in window) { W.io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && V.pMode === 'wall' && W.n < W.list.length) { W.n += 14; wallFeed(); } }, { rootMargin: '900px 0px' }); W.io.observe($('#w-more')); }
}
// ---------- the merit book: a year, printed or saved as a PDF ----------
function openMeritBook() {
  const years = [...new Set(wallDays('').map(x => x.d.slice(0, 4)))].sort().reverse();
  if (!years.length) { toast('Nothing to print yet.'); return; }
  let yr = years[0];
  const b = sheet('The merit book', `<p class="bdesc">A year of practice as a book: the lotus, every day's merit, the notes and their first photographs. In the print dialog, choose Save as PDF to keep a copy.</p>
    <div class="chips" id="mb-y">${years.map((y, i) => `<button class="chip ${i ? '' : 'on'}" data-y="${y}">${y}</button>`).join('')}</div>
    <div class="row-actions"><button class="btn" id="mb-go">Prepare and print</button></div>`);
  b.querySelector('#mb-y').onclick = e => { const c = e.target.closest('[data-y]'); if (!c) return; yr = c.dataset.y; b.querySelectorAll('#mb-y .chip').forEach(x => x.classList.toggle('on', x === c)); };
  b.querySelector('#mb-go').onclick = async () => { const go = b.querySelector('#mb-go'); go.disabled = true; go.textContent = 'Preparing…'; await buildBook(yr); closeSheet(); setTimeout(() => window.print(), 150); };
}
async function buildBook(yr) {
  const list = wallDays('').filter(x => x.d.startsWith(yr)), asc = [...list].reverse();
  const merits = x => { const a = []; if (x.ticks) a.push(`${x.ticks} ${x.ticks === 1 ? 'practice' : 'practices'} kept`); const ss = silaState(x.d); if (ss !== 'none') a.push(ss === 'kept' ? 'sīla kept' : 'sīla mended (' + silaLine(x.d).split(' · ').slice(2).join(', ') + ')'); if (x.visit.ruwan) a.push('Ruwanwelisaya'); for (const t of (x.visit.temples || [])) a.push(t); if (x.pros) a.push(`${x.pros} prostrations`); if (x.u) a.push(x.u.label); for (const z of deedsOf(x.d)) a.push(z.title); return a; };
  let h = `<section class="pb-cover"><p class="pb-kicker">Book of Merit</p><h1>${yr}</h1><div class="pb-lotus">${mandala(list)}</div><p class="pb-tot">${wallTotals(list)}</p><p class="pb-colo">Made by the founder with Claude, an AI model by Anthropic, using Claude Code. May all beings share in whatever good it does.</p></section>`;
  let mon = '';
  for (const x of asc) {
    const k = x.d.slice(0, 7);
    if (k !== mon) { mon = k; const dd = new Date(k + '-01T00:00:00Z'); h += `<h2 class="pb-month">${MON[dd.getUTCMonth()]} ${dd.getUTCFullYear()}</h2>`; }
    h += `<article class="pb-day"><div class="pb-dh"><svg viewBox="-1.75 -1.75 3.5 3.5" class="lotus pb-l">${LOTUS_DEFS}${lotusDay(x.d, { fine: true })}</svg><div><h3>${esc(nice(x.d))}</h3><p class="pb-m">${esc(merits(x).join(' · '))}</p></div></div>`;
    for (const n of [...x.notes].reverse()) { const txt = plain(n.html); h += `<div class="pb-note"><h4>${esc(n.title || TAGN[n.tag] || 'Note')}</h4>${txt ? `<p>${esc(txt)}</p>` : ''}${(n.photos || [])[0] ? `<img alt="" data-pid="${esc(n.photos[0].id)}">` : ''}</div>`; }
    h += '</article>';
  }
  let pb = document.getElementById('printbook'); if (!pb) { pb = document.createElement('div'); pb.id = 'printbook'; document.body.append(pb); }
  pb.innerHTML = h; hydrateImgs(pb);
  const imgs = [...pb.querySelectorAll('img')];
  await Promise.race([new Promise(r => setTimeout(r, 4000)), Promise.all(imgs.map(im => im.complete && im.src ? 1 : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); })))]);
}
function seedAt(e) {
  const svg = e.target.closest('.mandala'); if (!svg) return null;
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  let best = null, bd = 1e9; for (const g of svg.querySelectorAll('[data-seed]')) { const dx = +g.dataset.x - p.x, dy = +g.dataset.y - p.y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = g; } }
  return best && bd < 40 * 40 ? best.dataset.seed : null;
}
function goWallDay(d) {
  const i = W.list.findIndex(x => x.d === d); if (i < 0) return;
  if (i >= W.n) { W.n = Math.ceil((i + 1) / 14) * 14; wallFeed(); }
  const el = $('#wd-' + d); if (!el) return;
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  el.classList.remove('wflash'); void el.offsetWidth; el.classList.add('wflash');
}
const KEY = [['ruwan', 'White lotus: Ruwanwelisaya'], ['temple', 'Blue lotus: a temple visit'], ['upoKept', 'Pearl tips: an uposatha kept'], ['dana', 'Jewel: a gift given'], ['mended', 'Gold seam: sīla mended']];
function previewWallDay(d) {
  $$('#w-hero .dl.sel').forEach(g => g.classList.remove('sel')); $(`#w-hero [data-seed="${d}"]`)?.classList.add('sel');
  const c = basesOf(d), n = Object.keys(c).length, sp = special(d), dz = deedsOf(d).length, ss = silaState(d), notes = notesOn(d).length;
  const bits = [`${n} of the ten bases`]; if (ss !== 'none') bits.push(ss === 'kept' ? 'sīla kept' : 'sīla mended'); if (dz) bits.push(`${dz} good ${dz === 1 ? 'deed' : 'deeds'}`); if (notes) bits.push(`${notes} ${notes === 1 ? 'note' : 'notes'}`);
  const keys = KEY.filter(([k]) => sp[k]).map(([, l]) => l);
  $('#w-pv').innerHTML = `<div class="wpv">${lotusSvg(d, 'pv')}<div class="wpv-r"><small>${esc(nice(d))}${d === today() ? ' · today' : ''}</small><b>${esc(bits.join(' · '))}</b>${keys.length ? `<span class="wpv-k">${esc(keys.join(' · '))}</span>` : ''}<button type="button" class="btn sm" data-wgo="${d}">Go to this day</button></div></div>`;
}
export function renderPotha() {
  $$('#p-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === V.pMode));
  $('#p-wall').hidden = V.pMode !== 'wall'; $('#p-day').hidden = V.pMode !== 'day'; $('#p-gallery').hidden = V.pMode !== 'gallery'; $('#p-search').hidden = V.pMode !== 'search';
  $('#p-new').hidden = !['wall', 'day'].includes(V.pMode);
  if (V.pMode === 'wall') renderWall();
  else if (V.pMode === 'day') {
    $('#p-title').textContent = nice(V.pDate) + (V.pDate === today() ? ' · today' : '');
    const ns = notesOn(V.pDate);
    $('#p-count').textContent = ns.length ? `${ns.length} ${ns.length === 1 ? 'note' : 'notes'}` : '';
    $('#p-notes').innerHTML = ns.length ? ns.map(noteCard).join('') : `<div class="empty"><p>Nothing written for this day yet. Tap New note to begin.</p></div>`;
    hydrateImgs($('#p-notes'));
  } else if (V.pMode === 'gallery') {
    const ph = allNotes().flatMap(n => (n.photos || []).map((p, i) => ({ p, n, i, ts: p.ts || n.ts }))).sort((a, b) => b.ts - a.ts);
    $('#p-gal').innerHTML = ph.length ? ph.map(x => `<figure data-ph="${esc(x.n.id)}|${x.i}" data-gal="1"><img alt="" data-pid="${esc(x.p.id)}"><figcaption>${fmtStamp(x.ts)}</figcaption></figure>`).join('') : '<div class="empty"><p>Photos you attach to notes gather here, by date and time.</p></div>';
    hydrateImgs($('#p-gal'));
  } else {
    const q = V.q.toLowerCase().trim(), tg = V.pTag || '';
    $('#p-tags').innerHTML = [['', 'All'], ...TAGS].map(([k, l]) => `<button type="button" class="fchip" data-ptag="${k}" aria-pressed="${k === tg}">${k ? PI[k] : ''}<span>${l}</span></button>`).join('');
    const hay = n => (n.title + ' ' + plain(n.html) + ' ' + (TAGN[n.tag] || '') + ' ' + (n.speaker || '') + ' ' + (n.place || '') + ' ' + (n.kas?.type || '') + ' ' + (n.kas?.stage || '')).toLowerCase();
    const on = q || tg; const res = on ? allNotes().filter(n => (!tg || (n.tag || 'free') === tg) && (!q || hay(n).includes(q))).sort((a, b) => b.ts - a.ts) : [];
    $('#p-res').innerHTML = on ? (res.length ? `<p class="mini rc">${res.length} ${res.length === 1 ? 'note' : 'notes'}</p>` + res.map(noteCard).join('') : '<div class="empty"><p>No notes match. Try another word or kind.</p></div>') : '<div class="empty"><p>Search every note, speaker, place and kasina, or pick a kind to see them all.</p></div>';
    hydrateImgs($('#p-res'));
  }
}
const clean = html => { const d = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html'); const ok = new Set(['DIV', 'P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'SPAN']); const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 1) { if (!ok.has(c.tagName)) { c.replaceWith(...c.childNodes); walk(n); return; } [...c.attributes].forEach(a => { if (!(a.name === 'class' && a.value === 'chk')) c.removeAttribute(a.name); }); walk(c); } else if (c.nodeType !== 3) c.remove(); }); }; walk(d.body.firstChild); return d.body.firstChild.innerHTML; };
const resize = file => new Promise(res => { const img = new Image(); const u = URL.createObjectURL(file); img.onload = () => { const s = Math.min(1, 2000 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => res(b || file), 'image/jpeg', 0.86); }; img.onerror = () => { URL.revokeObjectURL(u); res(file); }; img.src = u; });
let cur = null, saveT = null, dict = null, paliOpen = false, edK = { type: KAS[0][0], stage: '' };
const tf = (id, label, v) => `<label class="tf"><input type="text" id="${id}" value="${esc(v || '')}" placeholder=" " autocomplete="off"><span>${label}</span></label>`;
const blockOf = () => { try { return (document.queryCommandValue('formatBlock') || '').toLowerCase(); } catch (_) { return ''; } };
const inChk = () => { const a = getSelection()?.anchorNode; const el = a?.nodeType === 3 ? a.parentElement : a; return !!el?.closest?.('#ed .chk'); };
function syncTb() {
  const tb = $('#ed-tb'), ed = $('#ed'); if (!tb || !ed) return;
  const a = getSelection()?.anchorNode, inside = !!a && ed.contains(a), blk = inside ? blockOf() : '';
  const st = c => { try { return document.queryCommandState(c); } catch (_) { return false; } };
  tb.querySelectorAll('[data-cmd]').forEach(b => { const c = b.dataset.cmd; const on = inside && (c === 'h3' ? blk === 'h3' : c === 'quote' ? blk === 'blockquote' : c === 'chk' ? inChk() : st(c)); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
document.addEventListener('selectionchange', syncTb);
const setSt = s => { const el = $('#ed-st'); if (el) el.innerHTML = s === 'saving' ? '<i class="dot"></i>Saving…' : `${PI.check}Saved`; };
export function openNote(n) {
  cur = JSON.parse(JSON.stringify(n)); cur.tag = cur.tag || 'free';
  edK = { type: n.kas?.type || KAS[0][0], stage: n.kas?.stage || '' };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const tb = (cmd, icon, label) => `<button type="button" class="ib2" data-cmd="${cmd}" aria-label="${label}" title="${label}" aria-pressed="false">${icon}</button>`;
  sheet(nice(n.date), `<div class="ne">
    <input class="ne-title" type="text" id="ed-title" value="${esc(n.title || '')}" placeholder="Title" autocomplete="off" aria-label="Title">
    <p class="ne-lbl" id="ed-tag-l">Kind of note</p>
    <div class="fchips scroll" id="ed-tags" role="group" aria-labelledby="ed-tag-l">${TAGS.map(([k, l]) => `<button type="button" class="fchip" data-tag="${k}" aria-pressed="false">${PI[k] || PI.free}<span>${l}</span></button>`).join('')}</div>
    <div class="ne-more" id="ed-sm" hidden><div class="grid2">${tf('ed-sp', 'Speaker', n.speaker)}${tf('ed-pl', 'Place', n.place)}</div></div>
    <div class="ne-more" id="ed-kas" hidden>
      <p class="ne-lbl" id="ed-kt-l">Kasina</p>
      <div class="fchips wrap" id="ed-kt" role="group" aria-labelledby="ed-kt-l">${KAS.map(([v, a, b]) => `<button type="button" class="fchip" data-v="${esc(v)}" aria-pressed="${v === edK.type}"><span>${a}<small>${b}</small></span></button>`).join('')}</div>
      <p class="ne-lbl" id="ed-ks-l">Sign</p>
      <div class="sgb" id="ed-ks" role="group" aria-labelledby="ed-ks-l">${SIGNS.map(([v, a, b]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${v === edK.stage}"><span>${a}</span><small>${b}</small></button>`).join('')}</div>
    </div>
    <div class="ne-tb" id="ed-tb" role="toolbar" aria-label="Formatting">
      <div class="tbg">${tb('h3', PI.h, 'Heading')}${tb('bold', PI.bold, 'Bold')}${tb('italic', PI.italic, 'Italic')}</div>
      <div class="tbg">${tb('insertUnorderedList', PI.ul, 'Bulleted list')}${tb('insertOrderedList', PI.ol, 'Numbered list')}${tb('chk', PI.chk, 'Checkbox')}${tb('quote', PI.quote, 'Quote')}</div>
      <div class="tbg end"><button type="button" class="ib2 txt" id="ed-pk" aria-expanded="${paliOpen}" aria-controls="ed-pali" title="Pāli letters" aria-label="Pāli letters">ā</button>${SR ? `<button type="button" class="ib2" id="ed-mic" title="Dictate" aria-label="Dictate">${PI.mic}</button>` : ''}<button type="button" class="ib2" id="ed-ph" title="Add photos" aria-label="Add photos">${PI.img}</button></div>
    </div>
    <div class="ne-pali" id="ed-pali" ${paliOpen ? '' : 'hidden'}>${PALI.map(c => `<button type="button" data-ch="${c}" aria-label="Insert ${c}">${c}</button>`).join('')}</div>
    <div class="ed" id="ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note" data-ph="Write what happened, what was heard, what was noticed…">${clean(n.html || '')}</div>
    <div class="ne-photos" id="ed-thumbs"></div>
    <div id="ed-refs"></div>
    <div class="ed-foot"><span class="ne-save" id="ed-st" role="status">${PI.check}Saved as you write</span><button type="button" class="tbtn danger" id="ed-del">${PI.trash}Delete note</button></div>
  </div>`, { onClose: () => { clearTimeout(saveT); persist(); cur = null; if (dict) { try { dict.stop(); } catch (_) {} dict = null; } }, cls: 'editor' });
  const ed = $('#ed');
  const blank = () => ed.classList.toggle('blank', !ed.textContent.trim() && !ed.querySelector('li,h3,blockquote,.chk'));
  const thumbs = () => {
    const ps = cur.photos || [];
    $('#ed-thumbs').innerHTML = ps.map((p, i) => `<figure class="phtile"><img alt="Photo ${i + 1}" data-pid="${esc(p.id)}" data-edph="${i}"><button type="button" class="phtile-x" data-rm="${i}" aria-label="Remove photo ${i + 1} from this note">${PI.x}</button></figure>`).join('') + `<button type="button" class="phtile add" id="ed-add">${PI.img}<span>${ps.length ? 'Add more' : 'Add photos'}</span></button>`;
    hydrateImgs($('#ed-thumbs'));
  };
  const refs = () => { const el = $('#ed-refs'); if (el) el.innerHTML = refChips($('#ed-title').value + ' ' + plain(ed.innerHTML), 'ed'); };
  thumbs(); blank(); refs();
  $('#ed-refs').addEventListener('click', e => { const a = e.target.closest('a.refchip'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'); closeSheet(); location.hash = h.slice(1); });
  const sched = () => { clearTimeout(saveT); setSt('saving'); saveT = setTimeout(() => { persist(); setSt('saved'); refs(); }, 900); };
  const setTag = k => {
    cur.tag = k; $$('#ed-tags .fchip').forEach(b => b.setAttribute('aria-pressed', b.dataset.tag === k));
    $('#ed-sm').hidden = !['sermon', 'discussion'].includes(k); $('#ed-kas').hidden = k !== 'kasina';
  };
  setTag(cur.tag);
  const sel = $('#ed-tags [aria-pressed=true]'); if (sel) $('#ed-tags').scrollLeft = sel.offsetLeft - 20;
  ed.addEventListener('input', () => { blank(); sched(); }); $('#ed-title').addEventListener('input', sched);
  $('#ed-title').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ed.focus(); } });
  $('#ed-tags').onclick = e => { const b = e.target.closest('[data-tag]'); if (!b || b.dataset.tag === cur.tag) return; setTag(b.dataset.tag); sched(); };
  ['ed-sp', 'ed-pl'].forEach(i => $('#' + i).addEventListener('input', sched));
  $('#ed-kt').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; edK.type = b.dataset.v; $$('#ed-kt .fchip').forEach(x => x.setAttribute('aria-pressed', x === b)); sched(); };
  $('#ed-ks').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; edK.stage = edK.stage === b.dataset.v ? '' : b.dataset.v; $$('#ed-ks button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === edK.stage)); sched(); };
  ed.addEventListener('click', e => { const c = e.target.closest('.chk'); if (!c) return; const r = c.getBoundingClientRect(); if (e.clientX - r.left < 28) { c.textContent = c.textContent.startsWith('☐') ? '☑' + c.textContent.slice(1) : '☐' + c.textContent.slice(1); sched(); } });
  $('#ed-thumbs').addEventListener('click', e => {
    if (e.target.closest('#ed-add')) { $('#file').click(); return; }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const f = rm.closest('.phtile');
      if (!f.classList.contains('arm')) { $$('#ed-thumbs .arm').forEach(x => x.classList.remove('arm')); f.classList.add('arm'); rm.setAttribute('aria-label', 'Tap again to remove'); setTimeout(() => f.isConnected && f.classList.remove('arm'), 3200); return; }
      cur.photos.splice(+rm.dataset.rm, 1); thumbs(); persist(); setSt('saved'); toast('Photo removed from the note. It stays in your Drive.'); return;
    }
    const im = e.target.closest('[data-edph]'); if (!im) return;
    viewer(cur.photos.map(p => ({ url: () => photoURL(p), cap: fmtStamp(p.ts || cur.ts) })), +im.dataset.edph);
  });
  ['ed-tb', 'ed-pali'].forEach(id => $('#' + id).addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); }));
  $('#ed-pali').addEventListener('click', e => { const b = e.target.closest('[data-ch]'); if (!b) return; ed.focus(); document.execCommand('insertText', false, b.dataset.ch); });
  $('#ed-tb').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'ed-ph') { $('#file').click(); return; }
    if (t.id === 'ed-mic') { toggleDictation(t); return; }
    if (t.id === 'ed-pk') { paliOpen = !paliOpen; $('#ed-pali').hidden = !paliOpen; t.setAttribute('aria-expanded', paliOpen); return; }
    const cmd = t.dataset.cmd; if (!cmd) return;
    if (!ed.contains(getSelection()?.anchorNode)) { ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    const blk = blockOf();
    if (cmd === 'h3') document.execCommand('formatBlock', false, blk === 'h3' ? 'div' : 'h3');
    else if (cmd === 'quote') document.execCommand('formatBlock', false, blk === 'blockquote' ? 'div' : 'blockquote');
    else if (cmd === 'chk') document.execCommand('insertHTML', false, '<div class="chk">☐ </div>');
    else document.execCommand(cmd, false, null);
    blank(); syncTb(); sched();
  });
  $('#ed-del').onclick = async () => { clearTimeout(saveT); persist(); const keep = cur; if (await confirmBox('Delete this note?', 'The note will be removed from every device. Its photos stay in your Drive.', 'Delete', 'Keep')) { deleteNote(keep); cur = null; toast('Note deleted'); render(); } else openNote(keep); };
  openNote.thumbs = thumbs;
}
function persist() {
  if (!cur || !$('#ed')) return;
  cur.html = clean($('#ed').innerHTML); cur.title = $('#ed-title').value.trim();
  cur.speaker = $('#ed-sp')?.value || ''; cur.place = $('#ed-pl')?.value || '';
  if (cur.tag === 'kasina') cur.kas = { type: edK.type, stage: edK.stage };
  const empty = !cur.title && !plain(cur.html) && !(cur.photos || []).length; if (empty && !S.notes[cur.id]) return;
  saveNote(JSON.parse(JSON.stringify(cur)));
}
function toggleDictation(btn) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
  if (dict) { try { dict.stop(); } catch (_) {} dict = null; btn.classList.remove('on'); return; }
  dict = new SR(); dict.continuous = true; dict.interimResults = true; dict.lang = S.settings.dictLang || 'en-GB';
  dict.onresult = e => { let fin = ''; let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript; else interim += r[0].transcript; } if (interim) $('#ed-st').textContent = '… ' + interim; if (fin) { $('#ed').focus(); document.execCommand('insertText', false, fin.trim() + ' '); $('#ed').dispatchEvent(new Event('input')); } };
  dict.onend = () => { btn.classList.remove('on'); dict = null; };
  dict.onerror = e => { toast(e.error === 'not-allowed' ? 'Microphone permission declined' : 'Dictation stopped'); };
  try { dict.start(); btn.classList.add('on'); } catch (_) {}
}
export async function onFiles(files) {
  if (!cur) return;
  for (const f of files) { try { toast('Adding photo…'); const blob = await resize(f); const p = await addPhoto(blob); cur.photos = [...(cur.photos || []), p]; openNote.thumbs?.(); persist(); toast('Photo added'); } catch (e) { toast('Could not add photo'); } }
}
export function pothaClick(e) {
  const t = e.target;
  if (t.closest('a.refchip')) return false;
  if (t.closest('[data-meritbook]')) { openMeritBook(); return true; }
  if (t.closest('.mandala')) { const d = seedAt(e); if (d) { previewWallDay(d); buzz(8); } return true; }
  const wg = t.closest('[data-wgo]'); if (wg) { goWallDay(wg.dataset.wgo); return true; }
  const wt = t.closest('[data-wtag]'); if (wt) { V.wTag = wt.dataset.wtag; W.n = 14; renderPotha(); return true; }
  const wo = t.closest('[data-wday]'); if (wo) { V.pDate = wo.dataset.wday; V.pMode = 'day'; renderPotha(); window.scrollTo(0, 0); return true; }
  if (t.closest('[data-wnew]')) { openNote(newNote(today())); return true; }
  const ph = t.closest('[data-ph]'); if (ph) {
    const [id, i] = ph.dataset.ph.split('|'); const gal = !!t.closest('[data-gal]');
    const list = gal ? allNotes().flatMap(n => (n.photos || []).map(p => ({ p, n }))).sort((a, b) => (b.p.ts || b.n.ts) - (a.p.ts || a.n.ts)) : (S.notes[id].photos || []).map(p => ({ p, n: S.notes[id] }));
    const target = S.notes[id].photos[+i].id; const idx = Math.max(0, list.findIndex(x => x.p.id === target));
    viewer(list.map(x => ({ url: () => photoURL(x.p), cap: fmtStamp(x.p.ts || x.n.ts), note: x.n })), idx, n => openNote(n)); return true;
  }
  const nt = t.closest('[data-note]'); if (nt) { openNote(S.notes[nt.dataset.note]); return true; }
  return false;
}

// ======================= RUBRIC =======================
const tier = t => t === 's' ? '<span class="tier s">Sutta</span>' : t === 'c' ? '<span class="tier c">Commentary</span>' : '';
export function renderRubric() {
  const mine = S.cards.length ? `<div class="sec"><h2>Your skills</h2><span>${S.cards.length}</span></div><div class="rub">${S.cards.map(c => `<button class="rcard" data-card="${esc(c.id)}"><small>${esc(c.door || 'Skill')}</small><b>${esc(c.t)}</b><span>${esc(c.s || '')}</span></button>`).join('')}</div>` : '';
  const cs = carried();
  const carry = `<div class="sec"><h2>Carrying now</h2><span>${cs.length || ''}</span></div>${cs.length ? `<div class="rub">${cs.map(k => `<div class="rcard carry-c" role="button" tabindex="0" data-skill="${esc(k.id)}"><small>${esc(areaName(k.area))}</small><b>${esc(k.t)}</b><span>${esc(k.s || '')}</span></div>`).join('')}</div>` : `<div class="carry-intro"><p>Choose a few skills to carry. Each morning one comes to Today, on the Practice of virtue card, and a tap there records it in the Book of Merit.</p><button type="button" class="btn sm" data-addskill="1">Choose skills</button></div>`}`;
  $('#r-body').innerHTML = carry + RUBRIC.map(x => `<div class="sec"><h2>${esc(x.title)}</h2><span>${x.cards.length}</span></div><div class="rub">${x.cards.map(c => `<div class="rcard" role="button" tabindex="0" data-card="${esc(c.id)}"><small>${esc(c.k)} ${tier(c.tier)}</small><b>${esc(c.t)}</b><span>${esc(c.s)}</span></div>`).join('')}</div>`).join('') + mine;
  linkRefs($('#r-body'));
}
export const findCard = id => { for (const x of RUBRIC) { const c = x.cards.find(c => c.id === id); if (c) return c; } return S.cards.find(c => c.id === id); };
export function openCard(c) {
  const li = a => a && a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; const own = S.cards.includes(c);
  const sb = sheet(c.t, `<div class="prose">${c.k && c.k !== c.t ? `<p class="pali big">${esc(c.k)}</p>` : ''}${c.def ? `<p>${esc(c.def)}</p>` : ''}${c.dont?.length ? `<h4>Don't</h4>${li(c.dont)}` : ''}${c.do?.length ? `<h4>Do</h4>${li(c.do)}` : ''}${c.best?.length ? `<h4>Best practice</h4>${li(c.best)}` : ''}${c.anis ? `<h4>Anisansa</h4><p>${esc(c.anis)}</p>` : ''}${c.mine ? `<h4>Your notes</h4><p style="white-space:pre-line">${esc(c.mine)}</p>` : ''}<p class="src">Source: ${esc(c.s || '')} ${tier(c.tier)}</p>${own ? `<div class="row-actions"><button class="btn sm" data-carryown="${esc(c.id)}">${isCarried(c.id) ? 'Stop carrying' : 'Carry this'}</button><button class="btn sm ghost danger" data-delcard="${esc(c.id)}">Remove this skill</button></div>` : ''}</div>`);
  const co = sb.querySelector('[data-carryown]'); if (co) co.onclick = () => { toggleCarry(c.id); closeSheet(); renderRubric(); renderToday(); };
  linkRefs(sb); sb.querySelectorAll('a.reflink').forEach(a => a.addEventListener('click', () => { if (!a.classList.contains('ext')) closeSheet(); }))
}
export function addSkill() {
  const b = sheet('Add a skill', `<label class="f">Name<input type="text" id="sk-t" placeholder="e.g. Patience in traffic"></label><label class="f">Door<select id="sk-d"><option>Body</option><option>Speech</option><option>Mind</option><option>Giving</option><option>Meditation</option><option>Household</option></select></label><label class="f">Do (one per line)<textarea id="sk-do" rows="3"></textarea></label><label class="f">Don't (one per line)<textarea id="sk-dont" rows="3"></textarea></label><label class="f">Source<input type="text" id="sk-s" placeholder="e.g. MN 21, or a teacher's talk"></label><label class="f">Anisansa<textarea id="sk-a" rows="2"></textarea></label><label class="f">Your notes<textarea id="sk-m" rows="3"></textarea></label><button class="btn" id="sk-save">Save skill</button>`);
  b.querySelector('#sk-save').onclick = () => { const t = $('#sk-t').value.trim(); if (!t) return toast('Give the skill a name'); const L = v => v.split('\n').map(x => x.trim()).filter(Boolean); saveCards([...S.cards, { id: uid('c'), t, k: t, door: $('#sk-d').value, do: L($('#sk-do').value), dont: L($('#sk-dont').value), s: $('#sk-s').value.trim(), anis: $('#sk-a').value.trim(), mine: $('#sk-m').value.trim() }]); closeSheet(); renderRubric(); toast('Skill added to Practice'); };
}

// ======================= SETTINGS =======================
export function openSettings() {
  const sy = S.sync; const st = { local: 'This device only', paused: 'Resting · resumes on your next tap', auth: 'Disconnected', syncing: 'Syncing…', ok: 'Synced', error: 'Sync error' }[sy.state] || sy.state;
  const tzs = ['Asia/Colombo', 'Europe/London', 'Asia/Dubai', 'Asia/Singapore', 'America/New_York'];
  const b = sheet('Settings', `
    <section class="set abt"><div class="ab-rows"><button data-about="about"><b>About The Path</b><span>Giving, virtue and meditation, and what it will never be</span></button><button data-about="how"><b>How to use it</b><span>Every part of the app, step by step</span></button><button data-about="coming"><b>What's coming</b><span>The meditations tab, Ask the Sangha, the Wall and more</span></button></div></section>
    <section class="set"><h3>Google</h3>
      <p class="kv"><span>Status</span><b>${esc(st)}${sy.at ? ' · ' + fmtStamp(sy.at) : ''}</b></p>${sy.msg && sy.state !== 'ok' ? `<p class="mini">${esc(sy.msg)}</p>` : ''}
      <div class="row-actions">${google_ready() ? `<button class="btn sm" data-act="sync">Sync now</button><button class="btn sm ghost" data-act="resync">Resync Calendar</button><button class="btn sm ghost" data-act="signout">Sign out</button>` : `<button class="btn sm" data-act="connect" ${clientId() ? '' : 'disabled'}>Connect Google</button>`}</div>
      <p class="mini">Resync checks the last two weeks against your Calendar and sends any tick it missed.</p>
      <label class="f">OAuth client ID<input type="text" id="st-cid" value="${esc(S.settings.clientId || '')}" placeholder="${CONFIG.clientId ? 'Using the built-in ID' : '…apps.googleusercontent.com'}"></label>
      <label class="f">Practice calendar ID<input type="text" id="st-cal" value="${esc(S.settings.calId || '')}" placeholder="${CONFIG.calendarId ? 'Using the built-in calendar' : '…@group.calendar.google.com'}"></label>
      <p class="mini">Your notes, ticks, photos and schedule live in a folder called <b>The Path</b> in your Google Drive. The app can see only the files it creates there.</p>
    </section>
    <section class="set"><h3>Schedule</h3>
      <p class="mini">${S.settings.schedule?.length ? `Your own schedule: ${S.settings.schedule.length} practices.` : 'Using the starting template. Import your own from your practice calendar.'}</p>
      <div class="row-actions"><button class="btn sm" data-act="import" ${google_ready() && calId() ? '' : 'disabled'}>Import from Calendar</button><button class="btn sm ghost" data-act="editsched">Edit practices</button></div>
      <label class="f">Practice time zone<select id="st-tz">${[...new Set([getTZ(), ...tzs, deviceTZ()])].map(z => `<option ${z === getTZ() ? 'selected' : ''}>${z}</option>`).join('')}</select></label>
      <p class="mini">Times follow this zone wherever you are, like your Calendar. This device is set to ${esc(deviceTZ())}.</p>
    </section>
    <section class="set"><h3>Reading &amp; display</h3>
      <label class="f">Theme<select id="st-theme">${['system', 'light', 'dark'].map(x => `<option value="${x}" ${(S.settings.theme || 'system') === x ? 'selected' : ''}>${x[0].toUpperCase() + x.slice(1)}</option>`).join('')}</select></label>
      <label class="f">Dictation language<select id="st-dl">${[['en-GB', 'English (UK)'], ['en-US', 'English (US)'], ['si-LK', 'Sinhala']].map(([v, l]) => `<option value="${v}" ${(S.settings.dictLang || 'en-GB') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    </section>
    <section class="set"><h3>Your data</h3>
      <div class="row-actions"><button class="btn sm ghost" data-act="export">Download a backup</button><label class="btn sm ghost">Restore a backup<input type="file" id="st-imp" accept="application/json" hidden></label></div>
    </section>
    <section class="set colophon"><h3>About</h3>
      <div class="colo"><img src="icons/icon-192.png" alt="" width="72" height="72"><p class="colo-t">This merit book was made by the founder with Claude, an AI model by Anthropic, using Claude Code.<span>Anuradhapura, 2026.</span><span class="colo-w">May all beings share in whatever good it does.</span></p></div>
      <p class="mini">The Path · ${esc(CONFIG.version)}. Built with Claude Code. Made with care for lay practitioners of the Theravāda.</p>
      <p class="mini">Texts: Buddha Jayanti Tipiṭaka (tipitaka.lk, CC BY-ND 4.0, reproduced unaltered), pitaka.lk modern Sinhala, Bhikkhu Sujato's translations and the Mahāsaṅgīti Pali (SuttaCentral, CC0).</p></section>`);
  b.querySelectorAll('[data-about]').forEach(x => x.onclick = () => import('./about.js').then(m => m.openAbout(x.dataset.about)));
  b.querySelector('#st-cid').onchange = e => saveSettings({ clientId: e.target.value.trim() });
  b.querySelector('#st-cal').onchange = e => saveSettings({ calId: e.target.value.trim() });
  b.querySelector('#st-tz').onchange = e => { saveSettings({ tz: e.target.value }); V.date = today(); render(); };
  b.querySelector('#st-theme').onchange = e => { saveSettings({ theme: e.target.value }); applyTheme(); };
  b.querySelector('#st-dl').onchange = e => saveSettings({ dictLang: e.target.value });
  b.querySelector('#st-imp').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); restore(j); toast('Backup restored'); closeSheet(); render(); } catch (_) { toast('That file is not a backup from The Path'); } };
}
const google_ready = () => ['ok', 'syncing', 'error', 'paused'].includes(S.sync.state);
export function applyTheme() { const t = S.settings.theme || 'system'; if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }
export async function settingsAct(act) {
  if (act === 'connect') { const ok = await connect(true); toast(ok ? 'Connected to Google' : (S.sync.msg || 'Could not connect')); closeSheet(); render(); }
  if (act === 'sync') { await connect(true); toast(S.sync.state === 'ok' ? 'Synced' : 'Sync: ' + S.sync.msg); closeSheet(); render(); }
  if (act === 'signout') { disconnect(); toast('Signed out'); closeSheet(); render(); }
  if (act === 'import') { try { const n = await importSchedule(); toast(`Imported ${n} practices from your calendar`); closeSheet(); render(); } catch (e) { toast('Import failed: ' + e.message); } }
  if (act === 'editsched') editSchedule();
  if (act === 'export') exportBackup();
  if (act === 'calretry') loadCal(V.date);
  if (act === 'resync') { await connect(true); toast('Checking the last two weeks…'); const n = await resyncDays(14); toast(n ? `Calendar checked for ${n} days. Anything missed has been sent.` : 'Connect Google first, then resync.'); }
  if (act === 'settings') openSettings();
  if (act === 'timer') openTimer(null);
}
function editSchedule() {
  const list = schedule();
  const b = sheet('Practices', `<p class="mini">Tap a practice to edit it. Changes stay in your Drive; your Google Calendar is not changed.</p><div class="slist">${list.map(x => `<button class="sitem" data-ed="${esc(x.k)}"><span class="stripe" style="--c:${GCOL[x.c]}"></span><span class="t">${x.t}</span><span class="n">${esc(x.name)}${x.dow ? ` <small>${x.dow.map(d => DOW[d].slice(0, 3)).join(', ')}</small>` : ''}</span><span class="m">${x.m}′</span></button>`).join('')}</div><div class="row-actions"><button class="btn sm" data-ed="__new">Add a practice</button>${S.settings.schedule?.length ? '<button class="btn sm ghost" id="sc-reset">Use the template</button>' : ''}</div>`, { wide: true });
  b.querySelectorAll('[data-ed]').forEach(el => el.onclick = () => editBlock(el.dataset.ed === '__new' ? null : list.find(x => x.k === el.dataset.ed)));
  const r = b.querySelector('#sc-reset'); if (r) r.onclick = async () => { if (await confirmBox('Use the template?', 'Your edited schedule will be replaced by the starting template. You can import from Calendar again any time.', 'Replace')) { saveSettings({ schedule: [] }); toast('Template restored'); render(); } };
}
function editBlock(x) {
  const isNew = !x; x = x || { k: uid('b'), t: '07:00', m: 15, title: '', c: '7', tool: '', a: 0 };
  const b = sheet(isNew ? 'New practice' : x.name, `
    <label class="f">Title (as in your Calendar)<input type="text" id="eb-title" value="${esc(x.title)}"></label>
    <div class="grid2"><label class="f">Time<input type="time" id="eb-t" value="${x.t}"></label><label class="f">Minutes<input type="number" id="eb-m" min="1" max="600" value="${x.m}"></label></div>
    <div class="grid2"><label class="f">Colour<select id="eb-c">${Object.keys(GCOL).filter(k => k !== '8').map(k => `<option value="${k}" ${k === x.c ? 'selected' : ''}>${GNAME[k]}</option>`).join('')}</select></label><label class="f">Tool<select id="eb-tool">${[['', 'None'], ['timer', 'Timer'], ['counter', 'Counter'], ['compass', 'Compass']].map(([v, l]) => `<option value="${v}" ${(x.tool || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <label class="f">Days<div class="chips" id="eb-dow">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" class="chip ${!x.dow || x.dow.includes(d) ? 'on' : ''}" data-d="${d}">${DOW[d].slice(0, 3)}</button>`).join('')}</div></label>
    <label class="chk-row"><input type="checkbox" id="eb-a" ${x.a ? 'checked' : ''}> Anchored: keep to the exact time</label>
    <label class="chk-row"><input type="checkbox" id="eb-steps" ${x.steps || Array.isArray(x.sl) ? 'checked' : ''}> Steps, ticked one by one</label>
    <div class="grid2"><label class="f">Rounds per sitting<input type="number" id="eb-n" min="1" max="1000" value="${esc(x.n ?? '')}" placeholder="21"></label><label class="f">Readings per sitting<input type="number" id="eb-rounds" min="1" max="21" value="${esc(x.rounds ?? '')}" placeholder="${/sovereign/i.test(x.title || '') ? 3 : 1}"></label></div>
    <div class="grid2"><label class="f">Done before the app<input type="number" id="eb-start" min="0" value="${esc(x.start ?? '')}" placeholder="0"></label><label class="f">Lifetime goal<input type="number" id="eb-goal" min="0" value="${esc(x.goal ?? '')}" placeholder="none"></label></div>
    <p class="mini">Rounds are for the counter, readings for the reader. The running total adds every round to what was done before.</p>
    <label class="f">Guidance<textarea id="eb-d" rows="4">${esc(x.d || '')}</textarea></label>
    <div class="row-actions"><button class="btn" id="eb-save">Save</button>${isNew ? '' : '<button class="btn ghost danger" id="eb-del">Remove</button>'}</div>`);
  b.querySelector('#eb-dow').onclick = e => { const c = e.target.closest('[data-d]'); if (c) c.classList.toggle('on'); };
  b.querySelector('#eb-save').onclick = () => {
    const dow = [...b.querySelectorAll('#eb-dow .chip.on')].map(c => +c.dataset.d);
    const y = { ...x, title: $('#eb-title').value.trim() || 'Practice', t: $('#eb-t').value || '07:00', m: +$('#eb-m').value || 10, c: $('#eb-c').value, tool: $('#eb-tool').value || undefined, a: $('#eb-a').checked ? 1 : 0, d: $('#eb-d').value };
    if (dow.length && dow.length < 7) y.dow = dow.sort(); else delete y.dow;
    // Worship gets the seven steps; any other practice starts with an empty list to fill from Today.
    if ($('#eb-steps').checked) { if (y.steps || (!Array.isArray(y.sl) && isWorship(y))) y.steps = mins(y.t) < 720 ? 'I' : 'II'; else if (!Array.isArray(y.sl)) y.sl = []; }
    else { delete y.steps; delete y.sl; }
    for (const [f, id] of [['n', 'eb-n'], ['rounds', 'eb-rounds'], ['start', 'eb-start'], ['goal', 'eb-goal']]) { const v = $('#' + id).value; if (v === '') delete y[f]; else y[f] = +v; }
    if (y.tool === 'counter') y.n = y.n || 21;
    delete y.name; delete y.fam;
    const base = (S.settings.schedule?.length ? S.settings.schedule : DEFAULT_SCHEDULE).filter(z => z.k !== x.k);
    saveSettings({ schedule: [...base, y].sort((a, c) => mins(a.t) - mins(c.t)) }); toast('Saved'); editSchedule(); render();
  };
  const del = b.querySelector('#eb-del'); if (del) del.onclick = () => { const base = (S.settings.schedule?.length ? S.settings.schedule : DEFAULT_SCHEDULE).filter(z => z.k !== x.k); saveSettings({ schedule: base }); toast('Removed'); editSchedule(); render(); };
}
async function exportBackup() {
  const photos = 'Photos are kept in your Drive and are not included in this file.';
  const data = { app: 'The Path', v: 1, at: new Date().toISOString(), note: photos, settings: S.settings, days: S.days, notes: S.notes, cards: S.cards };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `the-path-backup-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function restore(j) {
  if (j.app !== 'The Path') throw new Error('not a backup');
  for (const [k, v] of Object.entries(j.days || {})) editDay(k, x => Object.assign(x, v));
  for (const v of Object.values(j.notes || {})) if (!v.del) saveNote(v);
  if (j.cards) saveCards(j.cards);
  if (j.settings) saveSettings({ ...j.settings, clientId: S.settings.clientId || j.settings.clientId });
}

// ======================= render all =======================
export function render() { renderToday(); renderCal(); renderPotha(); renderRubric(); }
