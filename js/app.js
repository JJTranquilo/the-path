// Boot, routing and global events.
import { $, $$, zNow, addD } from './core.js';
import { S, load, onChange, connect, loadCal, flush, clientId, resume } from './store.js';
import { V, render, renderToday, renderCal, renderPotha, renderRubric, todayClick, calClick, pothaClick, openNote, onFiles, findCard, openCard, addSkill, openSettings, settingsAct, applyTheme } from './views.js';
import { newNote, saveCards } from './store.js';
import { renderLibrary } from './library.js';
import { initViewer, closeSheet, toast } from './ui.js';
import { openTimer, openCounter, openCompass } from './tools.js';
import { openAddSkill, openSkill } from './skills.js';
const skillsChanged = () => { renderRubric(); renderToday(); };
const addSkills = () => openAddSkill({ onOwn: addSkill, onChange: skillsChanged });

const VIEWS = ['today', 'calendar', 'potha', 'rubric', 'library'];
function route() {
  const h = (location.hash || '#today').slice(1); const [v, ...rest] = h.split('/');
  const view = VIEWS.includes(v) ? v : 'today';
  $$('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + view));
  $$('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === view));
  document.body.dataset.view = view;
  if (view === 'library') renderLibrary(rest.join('/'));
  else window.scrollTo(0, 0);
}

async function boot() {
  await load(); applyTheme();
  V.date = zNow().date; V.pDate = V.date; V.cRef = V.date;
  render(); route(); initViewer();
  window.addEventListener('hashchange', route);
  onChange(what => { if (what === 'sync') { renderToday(); return; } render(); });
  if (clientId()) connect(false);
  // day rollover and the Now card
  // Roll over only when the calendar day actually changes, and only if the person was looking at the old today.
  // (Looking at yesterday on purpose must never snap back.)
  let lastToday = zNow().date;
  const rollover = () => { const t = zNow().date; if (t === lastToday) return; if (V.date === lastToday) { V.date = t; loadCal(t); } if (V.pDate === lastToday) V.pDate = t; lastToday = t; };
  setInterval(() => { if (document.visibilityState !== 'visible') return; rollover(); renderToday(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { rollover(); renderToday(); if (S.sync.state === 'ok') loadCal(V.date); } else flush(); });
  // shortcuts from the manifest (?tool=timer etc.)
  const p = new URLSearchParams(location.search).get('tool');
  if (p === 'timer') openTimer(null); if (p === 'counter') openCounter(null); if (p === 'compass') openCompass(null);
  if (p === 'note') { location.hash = 'potha'; openNote(newNote(V.date)); }
  document.addEventListener('keydown', e => { const c = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('div.rcard[data-card]'); if (c && e.target === c) { e.preventDefault(); c.click(); } });
  import('./about.js').then(m => m.maybeWelcome());
  window.addEventListener('online', () => { import('./store.js').then(m => m.kickCal()); });
  // The floating button reads what sits beneath it. Its label shows only over open space; over small controls
  // (a tick, a chip, Face Ruwanwelisaya) it tucks to its icon, and if even the icon would cover something to tap,
  // it steps down out of the way. Scrolling up always brings it back: that is the gesture for "show me my actions".
  const B = document.body, F = { base: null, revealed: false, dir: 0, t: 0, raf: 0 };
  const curFab = () => document.querySelector(`.fab[data-for="${B.dataset.view}"]`);
  const SMALL = 'button, a[href], input, select, textarea, [role=button], [data-tick]';
  function measure(fab) { if (B.classList.contains('fabaway')) return; const r = fab.getBoundingClientRect(); if (!r.height) return; F.base = { right: r.right, bottom: r.bottom, h: r.height }; if (!B.classList.contains('fabmini')) fab.dataset.fw = Math.round(r.width); }
  function covers(width) {
    const { right, bottom, h } = F.base, left = right - width, top = bottom - h;
    const xs = []; for (let x = left + 6; x < right - 4; x += 22) xs.push(x); xs.push(right - 6);
    for (const x of xs) for (const y of [top + 6, top + h / 2, bottom - 6]) {
      for (const el of document.elementsFromPoint(x, y)) {
        if (el.closest('.fab, nav.tabs')) continue;
        const c = el.closest(SMALL); if (c && c.getBoundingClientRect().width < innerWidth * 0.6) return true;
        break; // only the topmost thing under each point counts
      }
    }
    return false;
  }
  function fabLook(allowAway) {
    const fab = curFab(); if (!fab || document.getElementById('sheet').classList.contains('on')) return;
    measure(fab); if (!F.base) return;
    const wide = +fab.dataset.fw || 150, busyWide = covers(wide), away = allowAway && !F.revealed && scrollY >= 120 && busyWide && covers(F.base.h);
    B.classList.toggle('fabmini', busyWide || (scrollY >= 120 && F.dir > 0));
    B.classList.toggle('fabaway', away);
  }
  const later = (allowAway, ms = 140) => { clearTimeout(F.t); F.t = setTimeout(() => fabLook(allowAway), ms); };
  let lastY = scrollY, acc = 0;
  window.addEventListener('scroll', () => { const y = scrollY, dy = y - lastY; lastY = y; acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
    if (acc > 24 && y >= 120) { F.dir = 1; F.revealed = false; B.classList.add('fabmini'); }
    else if (acc < -24 || y < 120) { F.dir = -1; F.revealed = y >= 120; B.classList.remove('fabaway'); }
    later(true); }, { passive: true });
  // Opening a practice or adding a step changes what lies under the button without any scrolling.
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.fab')) F.revealed = false; }, true);
  const mo = new MutationObserver(() => { cancelAnimationFrame(F.raf); F.raf = requestAnimationFrame(() => later(true, 60)); });
  for (const id of ['v-today', 'v-potha']) { const el = document.getElementById(id); if (el) mo.observe(el, { childList: true, subtree: true }); }
  window.addEventListener('hashchange', () => { B.classList.remove('fabmini', 'fabaway'); F.dir = 0; F.revealed = false; F.base = null; later(true, 220); });
  window.addEventListener('resize', () => { B.classList.remove('fabaway'); F.base = null; later(true, 200); });
  later(true, 600);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

document.addEventListener('click', e => {
  if (!e.target.closest('[data-act]')) resume();
  const t = e.target;
  const act = t.closest('[data-act]'); if (act) { settingsAct(act.dataset.act); return; }
  if (t.closest('#v-today') && todayClick(e)) return;
  if (t.closest('#v-calendar') && calClick(e)) return;
  if ((t.closest('#v-potha') || t.closest('#v-today')) && pothaClick(e)) return;
  if (t.closest('a.reflink')) { if (!t.closest('a.reflink').classList.contains('ext')) import('./ui.js').then(u => u.closeSheet()); return; }
  const sk = t.closest('[data-skill]'); if (sk) { openSkill(sk.dataset.skill, { onChange: skillsChanged }); return; }
  if (t.closest('[data-addskill]')) { addSkills(); return; }
  const cd = t.closest('[data-card]'); if (cd) { const c = findCard(cd.dataset.card); if (c) openCard(c); return; }
  const dc = t.closest('[data-delcard]'); if (dc) { saveCards(S.cards.filter(c => c.id !== dc.dataset.delcard)); closeSheet(); renderRubric(); return; }
  if (t.closest('.xref') && $('#sheet').classList.contains('on')) closeSheet();
});
document.addEventListener('change', e => { const ng = e.target.closest('[data-night]'); if (ng) import('./store.js').then(m => m.editDay(V.date, x => { x.night = { ...(x.night || {}), [ng.dataset.night]: ng.value === '' ? null : +ng.value }; })); });
$('#t-prev').onclick = () => { V.date = addD(V.date, -1); V.open = null; renderToday(); loadCal(V.date); };
$('#t-next').onclick = () => { V.date = addD(V.date, 1); V.open = null; renderToday(); loadCal(V.date); };
$('#t-home').onclick = () => { V.date = zNow().date; V.open = null; renderToday(); loadCal(V.date); };
$('#t-set').onclick = openSettings;
$('#t-tools').onclick = () => import('./ui.js').then(({ sheet }) => { const b = sheet('Tools', `<div class="toolgrid"><button data-t="timer"><b>Timer</b><span>Temple bells, interval bells, settling time</span></button><button data-t="counter"><b>Counter</b><span>7, 21 or 100 rounds</span></button><button data-t="guide"><b>Ānāpānasati</b><span>Guided, step by step</span></button><button data-t="compass"><b>Compass</b><span>Face Ruwanwelisaya</span></button><button data-t="note"><b>New note</b><span>Pin potha</span></button></div>`); b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { const k = x.dataset.t; if (k === 'guide') import('./guide.js').then(g => g.openGuide('anapana', { onBegin: () => openTimer(null) })); if (k === 'timer') openTimer(null); if (k === 'counter') openCounter(null); if (k === 'compass') openCompass(null); if (k === 'note') { location.hash = 'potha'; openNote(newNote(V.pDate)); } }); });
$('#c-seg').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; V.cMode = b.dataset.m; renderCal(); };
const shift = n => { V.cSlide = n; const d = new Date(V.cRef + 'T00:00:00Z'); if (V.cMode === 'week') V.cRef = addD(V.cRef, 7 * n); else if (V.cMode === 'month') { d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); V.cRef = d.toISOString().slice(0, 10); } else { V.cRef = (d.getUTCFullYear() + n) + '-01-01'; } renderCal(); };
$('#c-prev').onclick = () => shift(-1); $('#c-next').onclick = () => shift(1);
$('#c-now').onclick = () => { V.cRef = zNow().date; V.cSlide = 0; renderCal(); };
$('#t-back').onclick = () => $('#t-home').click();
// Sideways swipes: the hero moves a day at a time, the Calendar a week, month or year. Swipes starting at the screen's
// edges are left to the phone's own back gesture, and anything that scrolls sideways keeps its swipe.
function swipe(el, fn) {
  let x0 = 0, y0 = 0, t0 = 0, ok = false;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); ok = e.touches.length === 1 && x0 > 28 && x0 < innerWidth - 28 && !e.target.closest('input,textarea,.lib-pager,.widgets,.chips.jump'); }, { passive: true });
  el.addEventListener('touchend', e => { if (!ok) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) > 64 && Math.abs(dx) > 1.6 * Math.abs(dy) && Date.now() - t0 < 700) fn(dx < 0 ? 1 : -1); }, { passive: true });
}
swipe($('#c-body'), n => shift(n));
swipe(document.querySelector('.hero'), n => $(n > 0 ? '#t-next' : '#t-prev').click());
$('#p-seg').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; V.pMode = b.dataset.m; renderPotha(); };
$('#p-prev').onclick = () => { V.pDate = addD(V.pDate, -1); renderPotha(); };
$('#p-next').onclick = () => { V.pDate = addD(V.pDate, 1); renderPotha(); };
$('#p-new').onclick = () => openNote(newNote(V.pMode === 'wall' ? zNow().date : V.pDate));
$('#p-q').addEventListener('input', e => { V.q = e.target.value; renderPotha(); });
$('#p-tags').addEventListener('click', e => { const b = e.target.closest('[data-ptag]'); if (!b) return; V.pTag = b.dataset.ptag; renderPotha(); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button]:not(button):not(svg)') && !e.target.closest('#v-potha')) { e.preventDefault(); e.target.click(); } });
$('#v-potha').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-note]')) { e.preventDefault(); e.target.click(); } });
$('#r-add').onclick = addSkills;
$('#t-widgets').addEventListener('scroll', e => { const el = e.target; const i = Math.round(el.scrollLeft / (el.firstElementChild?.offsetWidth + 10 || 1)); [...document.querySelectorAll('#t-wdots i')].forEach((d, j) => d.classList.toggle('on', j === i)); }, { passive: true });
$('#file').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; onFiles(f); });

boot().catch(e => { console.error(e); toast('Something went wrong starting the app: ' + e.message, 6000); });
