// Skills to carry: preset practices drawn from texts in the Library, chosen on Practice and carried into Today.
// Each preset names its source so a person can always read the teaching behind it.
import { $, esc, uid } from './core.js';
import { S, saveSettings, saveCards } from './store.js';
import { sheet, closeSheet, toast, buzz } from './ui.js';

export const AREAS = [
  ['body', 'Body', 'Conduct of the body'],
  ['speech', 'Speech', 'What we say, and how'],
  ['mind', 'Mind', 'Thoughts, views and moods'],
  ['wealth', 'Wealth and work', 'Earning, spending, employing'],
  ['family', 'Family and friends', 'Parents, partners, friends'],
  ['giving', 'Giving', 'Generosity done well'],
  ['meditation', 'Meditation', 'Recollections and protection'],
];
// [id, area, title, how, source, base of merit when carried]
const P = [
  ['b1', 'body', 'Harm no living being', 'Put down the stick and the knife; protect even the smallest creature.', 'MN 41', 'sila'],
  ['b2', 'body', 'Feed or care for an animal', 'A stray fed, a bird given water: every living being counts.', 'AN 3.57', 'dana'],
  ['b3', 'body', 'Reflect before, during and after acting', 'Will this harm me, others or both? Check before, while, and after, as Rāhula was taught.', 'MN 61', 'ditthujukamma'],
  ['b4', 'body', 'Keep the uposatha on Poya', 'Eight precepts from dawn to dawn, kept as the arahants keep them.', 'AN 8.41', 'sila'],
  ['s1', 'speech', 'Speak only what is true, helpful and timely', 'Before speaking: is it true, is it beneficial, is this the right time?', 'MN 58', 'sila'],
  ['s2', 'speech', 'Use well-spoken words', 'Timely, true, gentle, beneficial, and spoken with a mind of love.', 'AN 5.198', 'sila'],
  ['s3', 'speech', 'Meet anger without anger', 'Even under the saw, keep a mind of goodwill; anger harms the angry first.', 'MN 21', 'sila'],
  ['s4', 'speech', 'Speak to unite', 'Carry no tales from here to there; say what brings people together.', 'MN 41', 'sila'],
  ['m1', 'mind', 'Notice which way thoughts lean', 'Sort thoughts into two kinds: those that lead to harm, and those that don\'t.', 'MN 19', 'bhavana'],
  ['m2', 'mind', 'Replace an unwholesome thought', 'Swap it for a wholesome one, as a carpenter knocks out a peg with a finer peg.', 'MN 20', 'bhavana'],
  ['m3', 'mind', 'The five daily reflections', 'Ageing, illness, death, parting from the loved, and being the heir to my own deeds.', 'AN 5.57', 'ditthujukamma'],
  ['m4', 'mind', 'Let go of resentment', 'Five ways: goodwill, compassion, equanimity, not dwelling on it, and remembering they own their deeds.', 'AN 5.161', 'bhavana'],
  ['m5', 'mind', 'Judge teachings by their fruit', 'Not by hearsay, tradition or a teacher\'s standing: does it lead to welfare and happiness?', 'AN 3.65', 'ditthujukamma'],
  ['m6', 'mind', 'Recollect death', 'On waking and at nightfall: I might die today. What is still undone?', 'AN 6.19', 'bhavana'],
  ['w1', 'wealth', 'Avoid the five trades', 'No trade in weapons, living beings, meat, intoxicants or poisons.', 'AN 5.177', 'sila'],
  ['w2', 'wealth', 'The four joys of a householder', 'The joy of owning, of enjoying, of owing nothing, and of being blameless.', 'AN 4.62', 'ditthujukamma'],
  ['w3', 'wealth', 'Divide income in four', 'One part to live on, two to invest in work, one kept for hard times.', 'DN 31', 'sila'],
  ['w4', 'wealth', 'Diligence, protection, good friends, balanced living', 'The four conditions for welfare in this life.', 'AN 8.54', 'sila'],
  ['w5', 'wealth', 'Use wealth in the fitting ways', 'Joy for family and friends, protection against loss, offerings, and gifts to the worthy.', 'AN 4.61', 'dana'],
  ['w6', 'wealth', 'Be a fair employer', 'Fit work to ability, pay fairly, care for the sick, share good things, give rest.', 'DN 31', 'sila'],
  ['f1', 'family', 'Honour parents as Brahmā in the home', 'Mother and father are a home\'s first teachers and its first gods.', 'AN 4.63', 'apacayana'],
  ['f2', 'family', 'Be, and know, a true friend', 'Gives what is hard to give, does what is hard to do, bears what is hard to bear.', 'AN 7.36', 'ditthujukamma'],
  ['f3', 'family', 'Hold people together', 'Giving, kind words, helpfulness, and treating people alike.', 'AN 4.32', 'sila'],
  ['f4', 'family', 'Share faith, virtue, generosity and wisdom', 'The four that keep a couple together, in this life and the next.', 'AN 4.55', 'sila'],
  ['g1', 'giving', 'Give as a good person gives', 'With faith, respectfully, at the right time, with an open heart, harming no one.', 'AN 5.148', 'dana'],
  ['g2', 'giving', 'The five precepts as five great gifts', 'Freedom from fear, enmity and harm, given to countless beings.', 'AN 8.39', 'sila'],
  ['x1', 'meditation', 'The six recollections', 'Lord Buddha, the Dhamma, the Sangha, one\'s virtue, one\'s generosity, and the devas.', 'AN 6.10', 'bhavana'],
  ['x2', 'meditation', 'Mettā on waking', 'May all beings be happy and secure; may they be happy at heart.', 'Snp 1.8', 'bhavana'],
  ['x3', 'meditation', 'The snake-king protection verses', 'Goodwill to the four royal families of snakes, and to every being.', 'AN 4.67', 'bhavana'],
  ['x4', 'meditation', 'Know the body in its postures', 'Walking, standing, sitting, lying down: know each as it is.', 'MN 10', 'bhavana'],
];
export const SKILLS = P.map(([id, area, t, how, s, base]) => ({ id: 'p:' + id, area, t, how, s, base }));
const DOOR_AREA = { Body: 'body', Speech: 'speech', Mind: 'mind', Giving: 'giving', Meditation: 'meditation', Household: 'family' };
const AREA_BASE = { body: 'sila', speech: 'sila', mind: 'ditthujukamma', wealth: 'sila', family: 'sila', giving: 'dana', meditation: 'bhavana' };
// A person's own skills (written on Practice) can be carried too.
export function skillById(id) {
  const p = SKILLS.find(x => x.id === id); if (p) return p;
  const c = (S.cards || []).find(x => x.id === id); if (!c) return null;
  const area = DOOR_AREA[c.door] || 'mind';
  return { id: c.id, area, t: c.t, how: (c.do || [])[0] || c.def || '', s: c.s || '', base: AREA_BASE[area], own: true };
}
export const carried = () => (S.settings.carry || []).map(skillById).filter(Boolean);
export const isCarried = id => (S.settings.carry || []).includes(id);
export function toggleCarry(id) {
  const c = S.settings.carry || [], on = c.includes(id);
  saveSettings({ carry: on ? c.filter(x => x !== id) : [...c, id] }); buzz(10);
  return !on;
}
export const areaName = k => (AREAS.find(a => a[0] === k) || [k, k])[1];
// One carried skill comes forward each day, in turn.
export function skillOfDay(d) { const c = carried(); if (!c.length) return null; const n = Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5); return c[n % c.length]; }

// The Add a skill sheet: areas first, then the presets in an area, each with its source; or write your own.
export function openAddSkill({ onOwn, onChange } = {}) {
  let area = null;
  const draw = () => {
    const c = S.settings.carry || [];
    const body = !area
      ? `<p class="mini">Choose a few to carry. Each morning one of them comes to Today, on the Practice of virtue card.</p>
        <div class="sk-areas">${AREAS.map(([k, n, sub]) => { const all = SKILLS.filter(x => x.area === k), on = all.filter(x => c.includes(x.id)).length; return `<button type="button" class="sk-area" data-area="${k}"><b>${n}</b><small>${sub}</small><span>${on ? `${on} carried` : `${all.length} skills`}</span></button>`; }).join('')}</div>
        <button type="button" class="btn ghost sk-own" data-own="1">Write your own skill</button>`
      : `<button type="button" class="linkbtn sk-back" data-back="1">‹ All areas</button>
        <div class="sk-list">${SKILLS.filter(x => x.area === area).map(x => { const on = c.includes(x.id); return `<div class="sk-item${on ? ' on' : ''}"><div><b>${esc(x.t)}</b><p>${esc(x.how)}</p><span class="src">${esc(x.s)}</span></div><button type="button" class="btn sm${on ? '' : ' ghost'}" data-carry="${x.id}" aria-pressed="${on}">${on ? 'Carrying' : 'Carry'}</button></div>`; }).join('')}</div>`;
    b.innerHTML = body;
    $('#s-title').textContent = area ? areaName(area) : 'Add a skill';
    import('./views.js').then(v => v.linkRefs(b));
  };
  const b = sheet('Add a skill', '<div class="sk-root"></div>').firstElementChild; // handlers live on our own element, not the shared sheet
  b.onclick = e => {
    const a = e.target.closest('[data-area]'); if (a) { area = a.dataset.area; draw(); return; }
    if (e.target.closest('[data-back]')) { area = null; draw(); return; }
    const k = e.target.closest('[data-carry]'); if (k) { const on = toggleCarry(k.dataset.carry); toast(on ? 'Carrying it. It will come to Today in turn.' : 'No longer carried'); draw(); onChange && onChange(); return; }
    if (e.target.closest('[data-own]')) { closeSheet(); onOwn && onOwn(); }
  };
  draw();
  return b;
}
export function openSkill(id, { onChange } = {}) {
  const x = skillById(id); if (!x) return;
  const on = isCarried(id);
  const b = sheet(x.t, `<div class="prose"><p class="pali">${esc(areaName(x.area))}</p><p>${esc(x.how)}</p>${x.s ? `<p class="src">Source: ${esc(x.s)}</p>` : ''}
    <div class="row-actions"><button class="btn sm${on ? ' ghost' : ''}" id="sk-tg">${on ? 'Stop carrying' : 'Carry this'}</button></div></div>`);
  import('./views.js').then(v => v.linkRefs(b));
  b.querySelector('#sk-tg').onclick = () => { toggleCarry(id); closeSheet(); onChange && onChange(); };
}
