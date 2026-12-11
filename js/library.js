// The Householder's Library: catalogue, essays, guidance index, and a parallel-text reader.
import { $, $$, esc, md } from './core.js';
import { S, saveSettings } from './store.js';
import { sheet, toast } from './ui.js';

let IDX = null; const TXT = {};
const loadIdx = async () => IDX || (IDX = await (await fetch('library/index.json')).json());
export const libraryIndex = loadIdx;
const loadTxt = async id => TXT[id] || (TXT[id] = await (await fetch(`library/t/${id}.json`)).json());
const MODES = [['en', 'English'], ['par', 'English + Pali'], ['pli', 'Pali'], ['bjtp', 'BJT පාළි'], ['bjts', 'BJT සිංහල'], ['apz', 'නූතන සිංහල'], ['attp', 'අටුවා පාළි'], ['atts', 'අටුවා සිංහල']];
const modesFor = (id, s) => MODES.filter(([k]) => s.bjtOnly ? ['bjtp', 'bjts'].includes(k) : !(id === 'ja534' && k === 'pli') && (s.atta || !k.startsWith('att')));
const R = { mode: localStorage.getItem('tp.mode') || 'en', tab: 'study', size: +(localStorage.getItem('tp.size') || 1) };
const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  mark: on => `<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z" ${on ? 'class="fill"' : ''}/></svg>`,
  aa: '<svg viewBox="0 0 24 24"><path d="M3 19l5-13 5 13M5 14h6M14 19l3.5-9 3.5 9M15.2 16h4.6"/></svg>',
};

export async function renderLibrary(route) {
  const el = $('#v-library'); await loadIdx();
  document.documentElement.style.setProperty('--rs', R.size);
  const [a, b] = (route || '').split('/');
  if (a === 'essay' && IDX.essays[b]) return essay(el, b);
  if (a && IDX.suttas[a]) return sutta(el, a, b ? decodeURIComponent(b) : null);
  return home(el);
}

// ---------------- home ----------------
function home(el) {
  const openParts = new Set(JSON.parse(localStorage.getItem('tp.parts') || '["household","wealth"]'));
  const bm = S.settings.bookmarks || []; const last = JSON.parse(localStorage.getItem('tp.last') || 'null');
  const E = IDX.essays;
  el.innerHTML = `
  <header class="lib-hero"><h1>Library</h1><p class="si">ගිහි විනය · Lord Buddha's teaching for lay life, and the way of meditation</p></header>
  <div class="pad"><input type="search" id="l-q" class="search" placeholder="Search: debt, marriage, grief, kasiṇa, kings…"></div>
  <div id="l-res"></div>
  <div id="l-main">
    ${last && IDX.suttas[last.id] ? `<a class="continue" href="#library/${last.id}"><small>Continue reading</small><b>${esc(IDX.suttas[last.id].title)}</b><span>${esc(IDX.suttas[last.id].ref)}</span></a>` : ''}
    <a class="feature" href="#library/essay/money"><small>Start here</small><b>${esc(E.money.title)}</b><span>${esc(E.money.sub)}</span><i class="orn">❀</i></a>
    <div class="feat2"><a class="feature sm" href="#library/essay/family"><b>${esc(E.family.title)}</b><span>${esc(E.family.sub)}</span></a><a class="feature sm" href="#library/essay/state"><b>${esc(E.state.title)}</b><span>${esc(E.state.sub)}</span></a></div>
    <div class="sec"><h2>I need guidance on…</h2></div>
    <div class="ggs" id="l-gg">${guideGroups()}</div>
    ${bm.length ? `<div class="sec"><h2>Bookmarks</h2><span>${bm.length}</span></div><div class="slist pad">${bm.filter(id => IDX.suttas[id]).map(id => item(id)).join('')}</div>` : ''}
    <div class="sec"><h2>Browse the Library</h2><span>${Object.keys(IDX.suttas).length} texts</span></div>
    <div class="pad chips jump">${(IDX.groups || []).map(([g, ids]) => ids.map(pid => { const p = IDX.parts.find(x => x.id === pid); return p ? `<a class="chip" href="#library" data-jump="${p.id}">${esc(p.title.replace(/^Meditation: /, ''))}</a>` : ''; }).join('')).join('')}</div>
    ${(IDX.groups || [['', IDX.parts.map(p => p.id)]]).map(([g, ids]) => `${g ? `<div class="grp"><h2>${esc(g)}</h2><span>${ids.reduce((n, pid) => n + ((IDX.parts.find(x => x.id === pid) || {}).items || []).length, 0)} texts</span></div>` : ''}${ids.map(pid => IDX.parts.find(x => x.id === pid)).filter(Boolean).map(p => `<details class="part" id="part-${p.id}" ${openParts.has(p.id) ? 'open' : ''}><summary><span class="pt"><b>${esc(p.title.replace(/^Meditation: /, ''))}</b><small>${esc(p.intro)}</small></span><span class="pc">${p.items.length}<i>›</i></span></summary><p class="si mini">${esc(p.si)}</p><div class="slist">${p.items.map(id => item(id)).join('')}</div></details>`).join('')}`).join('')}
    <div class="sec"><h2>About</h2></div><div class="slist pad"><a class="litem" href="#library/essay/about"><span class="ref">Texts</span><span class="n"><b>${esc(E.about.title)}</b><small>${esc(E.about.sub)}</small></span></a></div>
    <p class="pad mini legal">Pali and Sinhala, including the aṭṭhakathā and the Visuddhimagga: Buddha Jayanti Tipiṭaka and pitaka.lk modern Sinhala, from tipitaka.lk under CC BY-ND 4.0, reproduced unaltered. English: Bhikkhu Sujato, SuttaCentral, public domain. Study notes by Claude.</p>
  </div>`;
  window.scrollTo(0, 0);
  const q = el.querySelector('#l-q'); let qt = 0;
  q.oninput = e => { clearTimeout(qt); qt = setTimeout(() => search(e.target.value), 120); };
  q.onkeydown = e => { if (e.key === 'Enter') { const a = $('#l-res a.litem'); if (a && SR.jump) location.hash = a.getAttribute('href'); q.blur(); } };
  $('#l-res').onclick = e => { const c = e.target.closest('[data-try]'); if (c) { q.value = c.dataset.try; search(q.value); } };
  if (SR.last) { q.value = SR.last; search(SR.last); }
  el.querySelectorAll('details.part').forEach(d => d.addEventListener('toggle', () => { const o = new Set(JSON.parse(localStorage.getItem('tp.parts') || '[]')); d.open ? o.add(d.id.slice(5)) : o.delete(d.id.slice(5)); localStorage.setItem('tp.parts', JSON.stringify([...o])); }));
  el.querySelectorAll('[data-jump]').forEach(a => a.onclick = e => { e.preventDefault(); const d = el.querySelector('#part-' + a.dataset.jump); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  el.querySelector('#l-gg').onclick = e => {
    const h = e.target.closest('[data-gg]'), c = e.target.closest('[data-guide]');
    if (c) { GG.topic = GG.topic === c.dataset.guide ? null : c.dataset.guide; GG.open.add(+c.closest('.gg').dataset.i); }
    else if (h) { const i = +h.dataset.gg; if (GG.open.has(i)) { GG.open.delete(i); if (GG.topic && GROUPS_OF[GG.topic] === i) GG.topic = null; } else GG.open.add(i); }
    else return;
    try { localStorage.setItem('tp.gg', JSON.stringify([...GG.open])); } catch { }
    el.querySelector('#l-gg').innerHTML = guideGroups();
    if (c && GG.topic) el.querySelector('.gg-list')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
}
// ---------------- guidance, grouped ----------------
// Topics sit in six areas of life. Folded, an area shows its first few topics; open, all of them, and a chosen topic's texts.
const GROUP_DEF = [
  ['Money and work', ['Earning a living', 'Budgeting and spending', 'Investing and business', 'Debt and borrowing', 'Protecting assets', 'Taxes and the state', 'Inheritance and succession', 'Losses and setbacks', 'Employing people']],
  ['Family and friends', ['Marriage', 'Parents', 'Ageing parents', 'Children and lineage', 'Friends and advisors']],
  ['Speech and conduct', ['Right speech', 'Anger and difficult people', 'Judging people', 'Virtue and blamelessness', 'Giving']],
  ['Leading', ['Leading and governing', 'Ambition and power']],
  ['Health, loss and death', ['Health and discipline', "Illness, ours or another's", 'Grief and loss', 'Fear', 'Death, our own', 'Death and what remains']],
  ['Practice and faith', ['Starting to meditate', 'Kasiṇa practice', 'Keeping the uposatha', 'Faith, not superstition']],
];
const MERGE = { 'Uposatha': 'Keeping the uposatha' }; // two lists for one subject become one
const GG = { open: new Set((() => { try { return JSON.parse(localStorage.getItem('tp.gg') || '[]'); } catch { return []; } })()), topic: null };
let GROUPS_OF = {};
function guideTopics() {
  const by = {}; for (const [t, list] of IDX.guide) { const k = MERGE[t] || t; const seen = new Set((by[k] || []).map(x => x[0])); by[k] = [...(by[k] || []), ...list.filter(x => !seen.has(x[0]) && IDX.suttas[x[0]])]; }
  return by;
}
function guideGroups() {
  const by = guideTopics(), placed = new Set(), groups = GROUP_DEF.map(([n, ts]) => [n, ts.filter(t => by[t] && placed.add(t))]);
  const rest = Object.keys(by).filter(t => !placed.has(t)); if (rest.length) groups.push(['More', rest]);
  GROUPS_OF = {}; groups.forEach(([, ts], i) => ts.forEach(t => GROUPS_OF[t] = i));
  return groups.map(([name, ts], i) => {
    const open = GG.open.has(i), shown = open ? ts : ts.slice(0, 3), sel = GG.topic && GROUPS_OF[GG.topic] === i ? GG.topic : null;
    return `<section class="gg${open ? ' open' : ''}" data-i="${i}"><div class="gg-h" data-gg="${i}" role="button" tabindex="0" aria-expanded="${open}"><b>${esc(name)}</b><span>${ts.length}<svg viewBox="0 0 24 24" class="chev" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></span></div>
      <div class="chips gg-c">${shown.map(t => `<button type="button" class="chip${sel === t ? ' on' : ''}" data-guide="${esc(t)}" aria-pressed="${sel === t}">${esc(t)}<small>${by[t].length}</small></button>`).join('')}${open ? '' : ts.length > 3 ? `<button type="button" class="chip gmore" data-gg="${i}">+${ts.length - 3} more</button>` : ''}</div>
      ${sel ? `<div class="slist gg-list">${by[sel].map(([id, why]) => item(id, why)).join('')}</div>` : ''}</section>`;
  }).join('');
}
const item = (id, why) => { const s = IDX.suttas[id]; return `<a class="litem" href="#library/${id}"><span class="ref">${esc(s.ref)}</span><span class="n"><b>${esc(s.title)}</b><small>${esc(why || s.known)}</small></span></a>`; };
// ---------------- search ----------------
// Forgiving by design: accents and capitals don't matter (kasina finds kasiṇa), Pāli, Sinhala and English names
// find each other, a reference like "mn 10" opens the text, close misspellings are corrected, and every word of the
// query must appear somewhere in a text. Passages inside the translations are searched too, loaded on first use.
const SR = { last: '', full: null, loading: null, jump: false };
export const fold = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ṃṁ]/g, 'm').toLowerCase();
const SYN = [
  ['metta', 'maitri', 'maithree', 'maitree', 'mettha', 'loving-kindness', 'loving kindness', 'goodwill', 'මෛත්‍රී', 'මෙත්තා'],
  ['anapanasati', 'anapana', 'breath', 'breathing', 'ආනාපාන'],
  ['kasina', 'kasin', 'කසිණ'],
  ['pirith', 'paritta', 'protection', 'පිරිත්'],
  ['maranasati', 'death', 'dying', 'maranassati', 'මරණ'],
  ['buddhanussati', 'recollection of the buddha', 'itipiso', 'arahang', 'බුද්ධානුස්සති'],
  ['dana', 'giving', 'generosity', 'alms', 'gift', 'දාන'],
  ['sila', 'virtue', 'precept', 'precepts', 'pansil', 'pancha sila', 'සීල'],
  ['uposatha', 'poya', 'sil', 'observance', 'atasil', 'eight precepts', 'පෝය'],
  ['bhavana', 'meditation', 'meditate', 'samadhi', 'concentration', 'භාවනා'],
  ['nibbana', 'nirvana', 'nivan', 'නිවන්'],
  ['kamma', 'karma', 'කර්ම'],
  ['dukkha', 'suffering', 'stress'],
  ['anger', 'hatred', 'resentment', 'dosa', 'ill will', 'irritation'],
  ['debt', 'loan', 'borrow', 'borrowing', 'creditor'],
  ['wealth', 'money', 'riches', 'finance', 'property', 'bhoga'],
  ['marriage', 'wife', 'husband', 'spouse', 'partner'],
  ['parents', 'mother', 'father'],
  ['grief', 'sorrow', 'mourning', 'bereavement', 'lamentation'],
  ['sickness', 'illness', 'ill', 'disease', 'gilana'],
  ['walking meditation', 'sakman', 'cankama', 'චංක්‍රමණ'],
  ['body contemplation', 'asubha', 'kayagatasati', 'foulness'],
  ['triple gem', 'tisarana', 'refuge', 'three refuges', 'තිසරණ'],
  ['sermon', 'bana', 'dhamma talk', 'බණ'],
  ['dhammacakka', 'first sermon', 'first discourse', 'first teaching', 'wheel of dhamma', 'dhammacakkappavattana', 'esala'],
  ['anatta', 'not-self', 'not self', 'non-self', 'anattalakkhana'],
  ['four noble truths', 'noble truths', 'catu ariya sacca', 'චතුරාර්ය සත්‍ය'],
  ['two arrows', 'second arrow', 'salla', 'dart'],
  ['fire sermon', 'aditta', 'adittapariyaya', 'burning'],
].map(g => g.map(fold));
const REFS = { dn: 'dn', mn: 'mn', sn: 'sn', an: 'an', snp: 'snp', kp: 'kp', khp: 'kp', dhp: 'dhp', iti: 'iti', ud: 'ud', thig: 'thig', thag: 'thag', ja: 'ja' };
function refJump(q) {
  const m = fold(q).replace(/\s+/g, ' ').match(/^(dn|mn|sn|an|snp|kp|khp|dhp|iti|ud|thig|thag|ja)\s?\.?\s?(\d+(?:\.\d+)?)$/); if (!m) return null;
  const c = REFS[m[1]], n = m[2];
  if (c === 'dhp') { const v = +n; return Object.keys(IDX.suttas).find(id => { const r = id.match(/^dhp(\d+)-(\d+)$/); return r && v >= +r[1] && v <= +r[2]; }) || null; }
  return IDX.suttas[c + n] ? c + n : Object.keys(IDX.suttas).find(id => id.startsWith(c + n) && /x$/.test(id)) || null;
}
const alts = w => { const g = SYN.find(x => x.some(a => a === w || (w.length > 4 && a.startsWith(w)))); return g ? [w, ...g.filter(a => a !== w)] : [w]; };
let VOCAB = null;
function vocab() { if (VOCAB) return VOCAB; const v = new Set(); for (const x of Object.values(IDX.suttas)) for (const w of fold([x.title, x.known, (x.topics || []).join(' '), (x.teaching || []).join(' ')].join(' ')).match(/[a-z]{5,}/g) || []) v.add(w); for (const g of SYN) for (const a of g) if (/^[a-z]{4,}$/.test(a)) v.add(a); return VOCAB = [...v]; }
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
function correct(words) { let changed = false; const out = words.map(w => { if (w.length < 5 || vocab().some(v => v.includes(w))) return w; let best = null, bd = 3; for (const v of vocab()) { const d = lev(w, v); if (d < bd) { bd = d; best = v; } } if (best && bd <= (w.length > 7 ? 2 : 1)) { changed = true; return best; } return w; }); return changed ? out : null; }
const FIELDS = [['title', 12], ['known', 9], ['ref', 9], ['topics', 6], ['teaching', 3], ['brief', 2], ['living', 1], ['setting', 1]];
function scoreText(x, groups) {
  let total = 0, snip = null;
  for (const g of groups) {
    let best = 0, n = 0;
    for (const [f, w] of FIELDS) { const raw = Array.isArray(x[f]) ? x[f].join(' · ') : x[f] || ''; const hay = fold(raw); const hit = g.find(a => hay.includes(a)); if (hit) { const v = hit === g[0] ? w : w * 0.6; n += v; if (v > best) best = v; if (!snip && w <= 3) snip = { raw, at: hay.indexOf(hit), len: hit.length }; } }
    if (!best) return null; total += best + (n - best) * 0.25;
  }
  return { total, snip };
}
const mark = (raw, at, len) => { const a = Math.max(0, at - 60), b = Math.min(raw.length, at + len + 80); const clean = t => esc(t.replace(/\*\*?/g, '')); return (a ? '…' : '') + clean(raw.slice(a, at)) + '<mark>' + clean(raw.slice(at, at + len)) + '</mark>' + clean(raw.slice(at + len, b)) + (b < raw.length ? '…' : ''); };
async function loadFull() { if (SR.full) return SR.full; if (!SR.loading) SR.loading = fetch('library/fulltext.json').then(r => r.json()).then(j => { SR.full = Object.fromEntries(Object.entries(j).map(([id, rows]) => [id, rows.map(([seg, t]) => [seg, t, fold(t)])])); return SR.full; }).catch(() => null); return SR.loading; }
async function search(q0) {
  const q = (q0 || '').trim(), res = $('#l-res'), main = $('#l-main'); SR.last = q; SR.jump = false;
  if (!q) { res.innerHTML = ''; main.hidden = false; return; }
  main.hidden = true;
  const jump = refJump(q), whole = fold(q).replace(/\s+/g, ' ').trim(); let words = whole.includes(' ') && SYN.some(g => g.includes(whole)) ? [whole] : fold(q).split(/[^a-z0-9඀-෿]+/).filter(w => w.length > 1 && !['the', 'and', 'of', 'to', 'a', 'in', 'on', 'for', 'how', 'what', 'my'].includes(w));
  if (!words.length && !jump) { res.innerHTML = ''; return; }
  const run = ws => { const groups = ws.map(alts); const out = []; for (const [id, x] of Object.entries(IDX.suttas)) { const r = scoreText(x, groups); if (r) out.push({ id, ...r }); } return { groups, out: out.sort((a, b) => b.total - a.total) }; };
  let { groups, out } = run(words), fixed = null;
  if (!out.length && !jump) { const c = correct(words); if (c) { fixed = c.join(' '); ({ groups, out } = run(c)); words = c; } }
  const topics = Object.entries(guideTopics()).filter(([t]) => groups.every(g => g.some(a => fold(t).includes(a)))).slice(0, 4);
  // Essays rank with the texts: a match in an essay's title counts like a text's title, one in its body like a passing mention.
  for (const [k, e] of Object.entries(IDX.essays)) { const r = scoreText({ title: e.title, known: e.sub, living: e.body }, groups); if (r) out.push({ essay: k, total: r.total + 0.5, snip: null }); }
  out.sort((a, b) => b.total - a.total);
  const essays = [];
  const head = (t, n) => `<div class="sr-h"><h3>${t}</h3>${n ? `<span>${n}</span>` : ''}</div>`;
  const draw = passages => {
    let h = fixed ? `<p class="sr-fix">Showing results for <b>${esc(fixed)}</b></p>` : '';
    if (jump) { SR.jump = true; h += head('Go to') + `<div class="slist">${item(jump)}</div>`; }
    if (topics.length) h += head('Guidance') + `<div class="chips sr-topics">${topics.map(([t, l]) => `<a class="chip" href="#library" data-topic="${esc(t)}">${esc(t)}<small>${l.length}</small></a>`).join('')}</div>`;
    const texts = out.filter(r => r.essay || r.id !== jump);
    if (texts.length || essays.length) h += head('Texts', texts.length + essays.length) + `<div class="slist">${texts.slice(0, 40).map(r => { if (r.essay) { const e = IDX.essays[r.essay]; return `<a class="litem" href="#library/essay/${r.essay}"><span class="ref">Essay</span><span class="n"><b>${esc(e.title)}</b><small>${esc(e.sub)}</small></span></a>`; } const x = IDX.suttas[r.id]; return `<a class="litem" href="#library/${r.id}"><span class="ref">${esc(x.ref)}</span><span class="n"><b>${esc(x.title)}</b><small>${r.snip ? mark(r.snip.raw, r.snip.at, r.snip.len) : esc(x.known)}</small></span></a>`; }).join('')}</div>`;
    if (passages === null) h += `<p class="sr-wait">Searching inside the texts…</p>`;
    else if (passages.length) h += head('In the texts', passages.length > 30 ? '30 of ' + passages.length : passages.length) + `<div class="slist">${passages.slice(0, 30).map(p => { const x = IDX.suttas[p.id]; return `<a class="litem psg" href="#library/${p.id}/${encodeURIComponent(p.seg)}"><span class="ref">${esc(x.ref)}</span><span class="n"><small>${mark(p.t, p.at, p.len)}</small></span></a>`; }).join('')}</div>`;
    if (!jump && !topics.length && !texts.length && !essays.length && passages && !passages.length) h += `<div class="empty"><p>Nothing found for “${esc(q)}”.</p><p class="mini">Try one of these:</p><div class="chips">${['debt', 'grief', 'mettā', 'parents', 'kasiṇa', 'anger', 'uposatha', 'MN 10'].map(t => `<button type="button" class="chip" data-try="${t}">${t}</button>`).join('')}</div></div>`;
    res.innerHTML = `<div class="pad sr">${h}</div>`;
    res.querySelectorAll('[data-topic]').forEach(a => a.onclick = e => { e.preventDefault(); const t = a.dataset.topic; GG.topic = t; GG.open.add(GROUPS_OF[t] ?? 0); $('#l-q').value = ''; search(''); $('#l-gg').innerHTML = guideGroups(); $('.gg-list')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  };
  const longEnough = words.some(w => w.length >= 3);
  draw(longEnough && !SR.full ? null : []);
  if (!longEnough) return;
  const full = await loadFull(); if (SR.last !== q || !full) { if (!full) draw([]); return; }
  const passages = [];
  for (const [id, rows] of Object.entries(full)) { if (!IDX.suttas[id]) continue; for (const [seg, t, f] of rows) { let at = -1, len = 0, ok = true; for (const g of groups) { const a = g.find(a => f.includes(a)); if (!a) { ok = false; break; } if (at < 0) { at = f.indexOf(a); len = a.length; } } if (ok) passages.push({ id, seg, t, at, len }); } }
  draw(passages);
}

// ---------------- essay ----------------
function essay(el, k) {
  const e = IDX.essays[k];
  el.innerHTML = `${bar(e.title, null)}<article class="reader essay"><header class="r-head"><small>Essay</small><h1>${esc(e.title)}</h1><p class="sub">${esc(e.sub)}</p></header><div class="prose">${md(e.body)}</div><p class="back-link"><a href="#library">← Library</a></p></article>`;
  window.scrollTo(0, 0); wireBar(el, null);
}

// ---------------- sutta ----------------
function bar(title, id) {
  const on = id && (S.settings.bookmarks || []).includes(id);
  return `<div class="rbar"><a class="ib" href="#library" aria-label="Back to library">${ICON.back}</a><span class="rt">${esc(title)}</span>${id ? `<button class="ib" id="rb-mark" aria-label="Bookmark">${ICON.mark(on)}</button>` : ''}<button class="ib" id="rb-aa" aria-label="Text size">${ICON.aa}</button></div>`;
}
function wireBar(el, id) {
  const m = el.querySelector('#rb-mark'); if (m) m.onclick = () => { const bm = new Set(S.settings.bookmarks || []); bm.has(id) ? bm.delete(id) : bm.add(id); saveSettings({ bookmarks: [...bm] }); m.innerHTML = ICON.mark(bm.has(id)); toast(bm.has(id) ? 'Bookmarked' : 'Bookmark removed'); };
  el.querySelector('#rb-aa').onclick = () => { R.size = R.size >= 1.3 ? 0.9 : Math.round((R.size + 0.1) * 10) / 10; localStorage.setItem('tp.size', R.size); document.documentElement.style.setProperty('--rs', R.size); toast('Text size ' + Math.round(R.size * 100) + '%', 1200); };
}
async function sutta(el, id, seg) {
  if (seg) R.tab = 'text';
  const s = IDX.suttas[id]; localStorage.setItem('tp.last', JSON.stringify({ id }));
  el.innerHTML = `${bar(s.ref, id)}<article class="reader"><header class="r-head"><small>${esc(s.ref)} · ${esc(partTitle(s.part))}</small><h1>${esc(s.title)}</h1><p class="known">${esc(s.known)}</p>${/[\u0D80-\u0DFF]/.test(s.known || '') ? '' : `<p class="si-title">${esc(s.titleSi || '')}</p>`}<p class="setting">${esc(s.setting || '')}</p></header>
    <div class="seg tabs2" id="lr-tabs"><button data-tab="study" class="${R.tab === 'study' ? 'on' : ''}">Study</button><button data-tab="text" class="${R.tab === 'text' ? 'on' : ''}">The text</button></div>
    <div id="lr-body"></div></article>`;
  window.scrollTo(0, 0); wireBar(el, id);
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { R.tab = b.dataset.tab; el.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); body(id); });
  body(id, seg || undefined);
}
const partTitle = p => (IDX.parts.find(x => x.id === p) || {}).title || '';
async function body(id, focusSeg) {
  const s = IDX.suttas[id], el = $('#lr-body');
  if (R.tab === 'study') {
    el.innerHTML = `<div class="prose study">
      <h3>In brief</h3>${md(s.brief)}
      ${s.teaching?.length ? `<h3>Key teachings</h3><ul class="keys">${s.teaching.map(t => `<li>${md(t).replace(/^<p>|<\/p>$/g, '')}</li>`).join('')}</ul>` : ''}
      ${s.living ? `<h3>Living it</h3>${md(s.living)}` : ''}
      ${s.notes?.length ? `<h3>On the translation</h3><div class="tnotes">${s.notes.map(n => `<div class="tnote"><button class="tn-term" data-seg="${esc(n.seg)}"><span class="pali">${esc(n.term)}</span><small>${esc(n.seg.includes(':') ? n.seg.split(':')[1] : '')} · see in text →</small></button><p>${md(n.text).replace(/^<p>|<\/p>$/g, '')}</p></div>`).join('')}</div>` : ''}
      ${s.related?.length ? `<h3>Read with</h3><div class="slist">${s.related.filter(r => IDX.suttas[r]).map(r => item(r)).join('')}</div>` : ''}
      <h3>Sources</h3><p class="mini">${s.sc ? `<a href="https://suttacentral.net/${s.sc}/en/sujato" target="_blank" rel="noopener">SuttaCentral: ${esc(s.ref)}</a> · ` : ''}<a href="https://tipitaka.lk/${esc(s.bjtKey)}" target="_blank" rel="noopener">tipitaka.lk: ${esc(s.titleSi || s.bjtKey)}</a></p>
    </div>`;
    el.querySelectorAll('.tn-term').forEach(b => b.onclick = () => { R.tab = 'text'; if (!['en', 'par'].includes(R.mode)) R.mode = 'par'; $$('#lr-tabs [data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === 'text')); body(id, b.dataset.seg); });
    return;
  }
  const ms = modesFor(id, s); if (!ms.some(([k]) => k === R.mode)) R.mode = ms[0][0];
  el.innerHTML = `<div class="modes" id="lr-modes">${ms.map(([k, l]) => `<button class="chip ${R.mode === k ? 'on' : ''}" data-mode="${k}">${l}</button>`).join('')}</div><div id="lr-text" class="loading">Opening the text…</div>`;
  el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { R.mode = b.dataset.mode; localStorage.setItem('tp.mode', R.mode); el.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); text(id); });
  await text(id, focusSeg);
}
const bjtHtml = t => esc(t || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.*?)__/g, '$1').replace(/\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\n/g, '<br>');
async function text(id, focusSeg) {
  const box = $('#lr-text'); let t;
  try { t = await loadTxt(id); } catch (_) { box.innerHTML = '<div class="empty"><p>This text is not available offline yet. Open it once while online.</p></div>'; return; }
  box.classList.remove('loading');
  const s = IDX.suttas[id]; const noted = Object.fromEntries((s.notes || []).map(n => [n.seg, n]));
  const m = R.mode;
  if (m === 'en' || m === 'par' || m === 'pli') {
    const useBjtPali = id === 'ja534';
    box.innerHTML = `<div class="text ${m}">` + t.blocks.map(([kind, segs], bi) => {
      if (kind === 'h') return `<h3 class="th">${segs.map(k => esc(m === 'pli' ? t.segs[k][0] : t.segs[k][1] || t.segs[k][0])).join(' ')}</h3>`;
      const inner = segs.map((k, j) => {
        const [p, e] = t.segs[k]; const n = noted[k]; const pp = useBjtPali ? (t.bjt.pali[bi] || [])[1] : p;
        const mk = n ? ` class="sg noted" data-note="${esc(k)}"` : ' class="sg"';
        if (m === 'en') return e ? `<span${mk} id="s-${esc(k)}">${esc(e)}${n ? '<sup class="nm">✻</sup>' : ''}</span>` : '';
        if (m === 'pli') return pp ? `<span class="sg" id="s-${esc(k)}">${useBjtPali ? bjtHtml(pp) : esc(pp)}</span>` : '';
        return `<span${mk} id="s-${esc(k)}">${pp ? `<span class="pl">${useBjtPali ? bjtHtml(pp) : esc(pp)}</span>` : ''}${e ? `<span class="en">${esc(e)}${n ? '<sup class="nm">✻</sup>' : ''}</span>` : ''}</span>`;
      }).join(m === 'par' ? '' : ' ');
      return kind === 'v' ? `<div class="vs">${inner}</div>` : `<p>${inner}</p>`;
    }).join('') + `</div><p class="credit">${m === 'pli' ? (id === 'ja534' ? 'Pali: Buddha Jayanti Tipiṭaka, tipitaka.lk (CC BY-ND 4.0), unaltered.' : 'Pali: Mahāsaṅgīti Tipiṭaka, via SuttaCentral (public domain).') : id === 'ja534' ? 'English: Claude, checked against the Buddha Jayanti Sinhala. Pali: Buddha Jayanti Tipiṭaka, tipitaka.lk (CC BY-ND 4.0).' : 'English: Bhikkhu Sujato, SuttaCentral (public domain). ✻ marks a translation note; tap it.'}</p>`;
    box.querySelectorAll('.noted').forEach(x => x.onclick = () => { const n = noted[x.dataset.note]; sheet(n.term, `<div class="prose"><p class="pali big">${esc(n.term)}</p>${md(n.text)}</div>`); });
  } else {
    const at = m === 'attp' || m === 'atts'; const A = at ? (t.atta || { pali: [], si: [], fn_pali: [], fn_si: [] }) : null;
    const src = at ? (m === 'attp' ? A.pali : A.si) : m === 'bjtp' ? t.bjt.pali : m === 'bjts' ? t.bjt.si : t.bjt.apz;
    const rows = src.map((e, i) => {
      if (!e) return ''; const ty = m === 'apz' ? (t.bjt.pali[i]?.[0] || 'paragraph') : e[0]; const tx = m === 'apz' ? e : e[1];
      if (!tx || !String(tx).trim()) return '';
      if (ty === 'heading') return `<h3 class="th">${bjtHtml(tx)}</h3>`; if (ty === 'centered') return `<p class="ctr">${bjtHtml(tx)}</p>`;
      if (String(ty).startsWith('gatha')) return `<div class="vs">${bjtHtml(tx)}</div>`;
      return `<p>${bjtHtml(tx)}</p>`;
    }).join('');
    const fn = at ? (m === 'attp' ? A.fn_pali : A.fn_si) : m === 'bjtp' ? t.bjt.fn_pali : m === 'bjts' ? t.bjt.fn_si : [];
    box.innerHTML = `<div class="text sinhala">${rows}</div>${fn.length ? `<details class="fns"><summary>Footnotes · variant readings</summary>${fn.map(f => `<p>${bjtHtml(f)}</p>`).join('')}</details>` : ''}${at ? `<p class="mini atta-note">${m === 'attp' ? 'The aṭṭhakathā: the classical commentary preserved at the Mahāvihāra and set down in Pali by Buddhaghosa and his successors.' : 'The aṭṭhakathā in Sinhala.'}</p>` : ''}<p class="credit">${m === 'apz' ? 'Modern Sinhala translation derived from A. P. de Zoysa, pitaka.lk' : at ? 'Aṭṭhakathā' : s.bjtOnly ? 'Visuddhimagga' : 'Buddha Jayanti Tipiṭaka'} · tipitaka.lk · CC BY-ND 4.0 · reproduced unaltered.${id === 'dn16x' ? ' Two excerpts.' : ''}</p>`;
  }
  if (focusSeg) { const t2 = document.getElementById('s-' + focusSeg); if (t2) { t2.scrollIntoView({ block: 'center' }); t2.classList.add('flash'); setTimeout(() => t2.classList.remove('flash'), 2200); } }
}
